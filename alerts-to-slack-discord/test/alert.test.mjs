import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { buildMessage, lineFor, pickList, webhookBody, run } from "../mentionfox-alert.mjs";

const serve = (handler) => new Promise((res) => { const s = http.createServer(handler); s.listen(0, "127.0.0.1", () => res(s)); });
const url = (s) => `http://127.0.0.1:${s.address().port}`;
const readBody = (req) => new Promise((r) => { let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => r(b)); });

test("a mention becomes one line with where, what, mood and link, and nothing else", () => {
  assert.equal(lineFor({ source: "reddit", title: "Fox is neat", sentiment: "positive", url: "https://r/1" }), "[reddit] Fox is neat (positive) https://r/1");
  assert.equal(lineFor({ text: "only text" }), "only text");
});
test("the list is found under any of the usual keys, and an empty answer says it is not proof of silence", () => {
  assert.equal(pickList({ mentions: [1, 2] }).length, 2);
  assert.equal(pickList({ results: [1] }).length, 1);
  assert.equal(pickList({}).length, 0);
  assert.match(buildMessage({ topic: "X", payload: {}, hoursBack: 24 }), /not a sign that nobody said anything/);
});
test("a long result is cut to the platform limit and says so", () => {
  const payload = { mentions: Array.from({ length: 50 }, (_, i) => ({ source: "web", title: "x".repeat(170), url: "https://e/" + i })) };
  const m = buildMessage({ topic: "X", payload, hoursBack: 24, maxItems: 50, limit: 2000 });
  assert.ok(m.length <= 2000); assert.match(m, /shortened/);
  assert.match(buildMessage({ topic: "X", payload, hoursBack: 24, maxItems: 3 }), /and 47 more in MentionFox/);
});
test("Discord and Slack get their own body, and Discord pings nobody", () => {
  assert.deepEqual(webhookBody("https://discord.com/api/webhooks/1/x", "hi"), { content: "hi", allowed_mentions: { parse: [] } });
  assert.deepEqual(webhookBody("https://hooks.slack.com/services/T/B/x", "hi"), { text: "hi" });
});
test("a full run: one scan call with the key as a bearer token, one post to the webhook, key never in the post", async () => {
  const seen = { mcp: null, hook: null };
  const mcp = await serve(async (req, res) => { seen.mcp = { auth: req.headers.authorization, body: JSON.parse(await readBody(req)) };
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ jsonrpc: "2.0", id: 1, result: { isError: false, content: [{ type: "text", text: JSON.stringify({ mentions: [{ source: "hn", title: "Seen", sentiment: "neutral", url: "https://hn/1" }] }) }] } })); });
  const hook = await serve(async (req, res) => { seen.hook = JSON.parse(await readBody(req)); res.end("ok"); });
  const out = await run({ MENTIONFOX_API_KEY: "mf_pat_TESTKEY", WEBHOOK_URL: url(hook) + "/hook", TOPIC: "Acme", HOURS_BACK: "99", SOURCES: "hn, reddit", ENDPOINT: url(mcp) });
  assert.deepEqual(out, { posted: true, mentions: 1 });
  assert.equal(seen.mcp.auth, "Bearer mf_pat_TESTKEY");
  assert.equal(seen.mcp.body.params.name, "scan_for_mentions");
  assert.deepEqual(seen.mcp.body.params.arguments, { topic: "Acme", hours_back: 24, sources: ["hn", "reddit"] });
  assert.match(seen.hook.text, /\[hn\] Seen \(neutral\) https:\/\/hn\/1/);
  assert.ok(!JSON.stringify(seen.hook).includes("TESTKEY"));
  mcp.close(); hook.close();
});
test("errors are plain: a bad key, a tool error, a missing setting, a dead webhook", async () => {
  const bad = await serve(async (req, res) => { await readBody(req); res.end(JSON.stringify({ jsonrpc: "2.0", error: { code: -32001, message: "bad token" } })); });
  await assert.rejects(run({ MENTIONFOX_API_KEY: "k", WEBHOOK_URL: "https://hooks.slack.com/x", TOPIC: "A", ENDPOINT: url(bad) }), /check the key/);
  bad.close();
  const tool = await serve(async (req, res) => { await readBody(req); res.end(JSON.stringify({ jsonrpc: "2.0", result: { isError: true, content: [{ type: "text", text: "not enough credits" }] } })); });
  await assert.rejects(run({ MENTIONFOX_API_KEY: "k", WEBHOOK_URL: "https://hooks.slack.com/x", TOPIC: "A", ENDPOINT: url(tool) }), /not enough credits/);
  tool.close();
  await assert.rejects(run({ TOPIC: "A" }), /Set MENTIONFOX_API_KEY/);
  const ok = await serve(async (req, res) => { await readBody(req); res.end(JSON.stringify({ jsonrpc: "2.0", result: { content: [{ type: "text", text: "{}" }] } })); });
  const dead = await serve((req, res) => { res.statusCode = 404; res.end(); });
  await assert.rejects(run({ MENTIONFOX_API_KEY: "k", WEBHOOK_URL: url(dead) + "/h", TOPIC: "A", ENDPOINT: url(ok) }), /webhook answered HTTP 404/);
  ok.close(); dead.close();
});
