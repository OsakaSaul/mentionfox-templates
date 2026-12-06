import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const src = fs.readFileSync(new URL("../Code.gs", import.meta.url), "utf8");
const ctx = vm.createContext({ JSON, Math, Number, String, Error, Date, console });
vm.runInContext(src, ctx);
const f = (n) => ctx[n];

const reply = (obj, code = 200) => ({ getResponseCode: () => code, getContentText: () => JSON.stringify(obj) });
const ok = (payload) => reply({ jsonrpc: "2.0", result: { isError: false, content: [{ type: "text", text: typeof payload === "string" ? payload : JSON.stringify(payload) }] } });
const props = (v) => ({ getProperty: () => v });

test("the call sends the key as a bearer token and the tool arguments, and reads the answer", () => {
  let seen;
  const fetchApp = { fetch: (url, o) => { seen = { url, o }; return ok({ mentions: [] }); } };
  const out = f("mfCall_")("scan_for_mentions", { topic: "A", hours_back: 24 }, fetchApp, props("mf_pat_X"));
  assert.deepEqual(out, { mentions: [] });
  assert.equal(seen.url, "https://mentionfox.com/mcp");
  assert.equal(seen.o.headers.Authorization, "Bearer mf_pat_X");
  assert.equal(JSON.parse(seen.o.payload).params.name, "scan_for_mentions");
});
test("no key, a bad key and a tool error each say what happened", () => {
  const none = { fetch: () => { throw new Error("must not be called"); } };
  assert.throws(() => f("mfCall_")("x", {}, none, props(null)), /Set my key/);
  assert.throws(() => f("mfCall_")("x", {}, { fetch: () => reply({ jsonrpc: "2.0", error: { code: -32001, message: "bad" } }) }, props("k")), /check the key/);
  assert.throws(() => f("mfCall_")("x", {}, { fetch: () => reply({ jsonrpc: "2.0", result: { isError: true, content: [{ text: "no credits" }] } }) }, props("k")), /no credits/);
  assert.throws(() => f("mfCall_")("x", {}, { fetch: () => reply({}, 500) }, props("k")), /HTTP 500/);
});
test("snapshot rows: blank cells are skipped and a failure is written as Not checked, never as nothing found", () => {
  const rows = f("mfSnapshotRows_")(["Acme", "", "Broken"], (n, a) => { if (a.subject === "Broken") throw new Error("boom"); return { text: "Short brief for " + a.subject }; });
  assert.deepEqual(JSON.parse(JSON.stringify(rows)), [["Acme", "Short brief for Acme"], ["Broken", "Not checked: boom"]]);
});
test("mention rows keep source, text, mood and link; an empty scan says it is not proof of silence", () => {
  const rows = f("mfMentionRows_")("Acme", 99, (n, a) => { assert.equal(a.hours_back, 24); return { mentions: [{ source: "reddit", title: "Hi", sentiment: "positive", url: "https://r/1" }] }; });
  assert.deepEqual(JSON.parse(JSON.stringify(rows)), [["Acme", "reddit", "Hi", "positive", "https://r/1"]]);
  const empty = f("mfMentionRows_")("Acme", 24, () => ({}));
  assert.match(empty[0][1], /not proof nobody said anything/);
});
