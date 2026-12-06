# MentionFox alerts to Slack or Discord

Once a day, post what people said about your brand, product, topic or person in the last day: where it was said, what it said, whether it read as positive or negative, and the link. One file, no dependencies.

Part of [MentionFox](https://mentionfox.com/?utm_source=github&utm_medium=template&utm_campaign=alerts-slack-discord). Each run is one scan and spends credits from the account the key belongs to; what a scan costs and the plans are at https://mentionfox.com/pricing?utm_source=github&utm_medium=template&utm_campaign=alerts-slack-discord .

## Set up (about five minutes)

1. Create a personal key at https://mentionfox.com/dashboard/mcp-token?utm_source=github&utm_medium=template&utm_campaign=alerts-slack-discord (it starts with `mf_pat_`).
2. Make a webhook: in Slack, an incoming webhook for one channel; in Discord, Channel settings, Integrations, Webhooks.
3. Put the two values in your repository's secrets as `MENTIONFOX_API_KEY` and `WEBHOOK_URL`. Never paste them into a file or a chat.
4. Copy `.github-workflow-example/mentionfox-daily-alert.yml` to `.github/workflows/` in your own repository and set `TOPIC`.
5. Run it once from the Actions tab (Run workflow) to see the first post.

Or run it anywhere with Node 18 or newer:

```
MENTIONFOX_API_KEY=... WEBHOOK_URL=... TOPIC="Acme" node mentionfox-alert.mjs
```

## Settings

| Name | Meaning |
|---|---|
| `TOPIC` | what to look for (required) |
| `HOURS_BACK` | 1 to 24, default 24 |
| `SOURCES` | optional, comma separated platform names to narrow the scan (fewer platforms cost less) |
| `MAX_ITEMS` | how many mentions to post, default 10 |

## What it says and does not say

- The post lists what the scan returned, each with its link. It adds nothing the record did not say and gives no score or verdict.
- An empty answer is posted as "nothing came back", with the note that a scan reads some places and not all: it is not proof that nobody said anything.
- The key goes only in the request header to MentionFox. It is never written to the post or the log.
- Run it once a day. Running it every few minutes spends credits for little new.

## Test

```
node --test test/      # 6 tests against a fake MentionFox server and a fake webhook; no key and no network needed
```

Not yet run against the live MentionFox server with a real key and a real Slack or Discord channel: the code reads the list of mentions defensively (under `mentions`, `results`, `items`, `posts` or `data`) and falls back to the tool's own text, so a different field name shows up as text rather than failing. Open an issue if your first post looks wrong.

MIT licence (see the repository's LICENSE).
