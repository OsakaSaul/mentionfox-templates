#!/usr/bin/env node
// MentionFox -> Slack or Discord: post what people said about a topic in the last day, each with its link.
// Zero dependencies (Node 18 or newer). Reads the key from the environment only; never prints it.
//   MENTIONFOX_API_KEY  your personal key (mf_pat_...) from https://mentionfox.com/dashboard/mcp-token
//   WEBHOOK_URL         a Slack incoming-webhook URL or a Discord webhook URL
//   TOPIC               what to look for (a brand, product, topic or person)
//   HOURS_BACK          1 to 24, default 24
//   SOURCES             optional, comma separated platform names
//   MAX_ITEMS           how many mentions to post, default 10
//   ENDPOINT            default https://mentionfox.com/mcp (tests point it at a local server)
// One run is one scan and spends the account's MentionFox credits: schedule it once a day.

const SLACK_LIMIT = 3000, DISCORD_LIMIT = 2000;

export function pickList(payload) {
  if (!payload || typeof payload !== "object") return [];
  for (const k of ["mentions", "results", "items", "posts", "data"]) if (Array.isArray(payload[k])) return payload[k];
  return Array.isArray(payload) ? payload : [];
}

const str = (v) => (v == null ? "" : String(v).replace(/\s+/g, " ").trim());
const pick = (o, keys) => { for (const k of keys) if (o && str(o[k])) return str(o[k]); return ""; };

/** One mention as one line: where, what, sentiment, link. Nothing is added that the record did not say. */
export function lineFor(m) {
  const where = pick(m, ["source", "platform", "site", "where"]);
  const what = pick(m, ["title", "text", "snippet", "excerpt", "summary", "content"]).slice(0, 180);
  const mood = pick(m, ["sentiment", "tone"]);
  const link = pick(m, ["url", "link", "permalink"]);
  const bits = [where && `[${where}]`, what, mood && `(${mood})`, link].filter(Boolean);
  return bits.join(" ");
}

export function buildMessage({ topic, payload, hoursBack, maxItems = 10, limit = SLACK_LIMIT }) {
  const list = pickList(payload);
  const head = `MentionFox: what people said about "${topic}" in the last ${hoursBack} hours`;
  let body;
  if (list.length) {
    const shown = list.slice(0, maxItems).map((m) => "- " + lineFor(m));
    const more = list.length > shown.length ? [`...and ${list.length - shown.length} more in MentionFox`] : [];
    body = [`${list.length} found.`, ...shown, ...more].join("\n");
  } else if (payload && str(payload.text)) {
    body = str(payload.text).slice(0, 1200);
  } else {
    body = "Nothing came back for this topic in this window. That is not a sign that nobody said anything: the scan reads some places, not all.";
  }
  let msg = `${head}\n${body}`;
  if (msg.length > limit) msg = msg.slice(0, limit - 40).replace(/\n[^\n]*$/, "") + "\n...(shortened)";
  return msg;
}

export function webhookBody(url, text) {
  const host = new URL(url).hostname;
  if (/(^|\.)discord(app)?\.com$/.test(host)) return { content: text.slice(0, DISCORD_LIMIT), allowed_mentions: { parse: [] } };
  return { text };
}

export async function callTool({ endpoint, key, name, args, fetchImpl = fetch }) {
  const r = await fetchImpl(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ jsonrpc: "2.0", id: `alert-${Date.now()}`, method: "tools/call", params: { name, arguments: args } }),
  });
  if (!r.ok) throw new Error(`MentionFox answered HTTP ${r.status}`);
  const j = await r.json();
  if (j.error) throw new Error(`MentionFox refused the call: ${j.error.message || "unknown"}${j.error.code === -32001 ? " (check the key)" : ""}`);
  const text = j.result?.content?.[0]?.text || "";
  if (j.result?.isError) throw new Error(`MentionFox could not run the scan: ${str(text).slice(0, 200)}`);
  try { return JSON.parse(text); } catch { return { text }; }
}

export async function run(env = process.env, fetchImpl = fetch) {
  const key = env.MENTIONFOX_API_KEY, hook = env.WEBHOOK_URL, topic = str(env.TOPIC);
  if (!key || !hook || !topic) throw new Error("Set MENTIONFOX_API_KEY, WEBHOOK_URL and TOPIC.");
  const hoursBack = Math.min(24, Math.max(1, Number(env.HOURS_BACK) || 24));
  const sources = str(env.SOURCES).split(",").map((s) => s.trim()).filter(Boolean);
  const args = { topic, hours_back: hoursBack, ...(sources.length ? { sources } : {}) };
  const payload = await callTool({ endpoint: env.ENDPOINT || "https://mentionfox.com/mcp", key, name: "scan_for_mentions", args, fetchImpl });
  const isDiscord = /discord/.test(new URL(hook).hostname);
  const text = buildMessage({ topic, payload, hoursBack, maxItems: Number(env.MAX_ITEMS) || 10, limit: isDiscord ? DISCORD_LIMIT : SLACK_LIMIT });
  const r = await fetchImpl(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(webhookBody(hook, text)) });
  if (!r.ok) throw new Error(`The webhook answered HTTP ${r.status}`);
  return { posted: true, mentions: pickList(payload).length };
}

import { fileURLToPath } from "node:url";
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  run().then((r) => console.log(`Posted. Mentions: ${r.mentions}`)).catch((e) => { console.error(e.message); process.exit(1); });
}
