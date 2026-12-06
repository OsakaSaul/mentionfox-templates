# MentionFox starter apps

Two small, forkable apps that read a MentionFox Snapshot on an investor or on the other side of a commercial deal. Each is a Next.js + TypeScript app you can deploy to Vercel in a few clicks. The key stays on the server.

| App | What it does |
| --- | --- |
| [investor-check](./investor-check) | Check an investor before you pitch. Read what the public record says about the person or firm you are about to pitch. |
| [counterparty-check](./counterparty-check) | Counterparty check before you sign. Read what the public record says about the business or owner on the other side of a commercial deal. |

Two small tools that need no deploy sit beside them:

| Tool | What it does |
| --- | --- |
| [alerts-to-slack-discord](./alerts-to-slack-discord) | A daily post to Slack or Discord of what people said about your topic, each with its link. One file, GitHub Actions workflow included. |
| [google-sheets](./google-sheets) | A MentionFox menu in your own Google Sheet: a short brief for each company you list, or a topic scan as rows. |

Both starter apps call the MentionFox server at https://mentionfox.com/mcp with your own key, so the credits are yours and the apps cost the maker nothing per run. A Snapshot is the short read. When you want the long, fixed written version, use **Order Full Report** on https://mentionfox.com/?utm_source=github&utm_medium=readme&utm_campaign=mentionfox-templates .

What a call costs: https://mentionfox.com/pricing?utm_source=github&utm_medium=readme&utm_campaign=mentionfox-templates . No price is written into these apps.

## Get a key

Sign in at https://mentionfox.com/?utm_source=github&utm_medium=readme&utm_campaign=mentionfox-templates and create a personal key at https://mentionfox.com/dashboard/mcp-token?utm_source=github&utm_medium=readme&utm_campaign=mentionfox-templates . Put it in `MENTIONFOX_API_KEY` on the server (never in browser code, never in a URL).

## Deploy

- investor-check: [Deploy on Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FOsakaSaul%2Fmentionfox-templates&root-directory=investor-check&env=MENTIONFOX_API_KEY&envDescription=Your%20MentionFox%20key&envLink=https%3A%2F%2Fmentionfox.com%2Fdashboard%2Fmcp-token) (asks for your key)
- counterparty-check: [Deploy on Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FOsakaSaul%2Fmentionfox-templates&root-directory=counterparty-check&env=MENTIONFOX_API_KEY&envDescription=Your%20MentionFox%20key&envLink=https%3A%2F%2Fmentionfox.com%2Fdashboard%2Fmcp-token) (asks for your key)

## Use it responsibly

MentionFox is not a consumer reporting agency. Do not use it to make decisions about credit, employment, housing or insurance eligibility.

These apps show what is on the public record, with its sources and what could not be checked. They give no score and no verdict. They are for investor and counterparty diligence, journalism and your own preparation. Terms: https://mentionfox.com/legal?utm_source=github&utm_medium=readme&utm_campaign=mentionfox-templates

## For coding agents

Read `AGENTS.md` here and in each app folder.

---

Part of the Fox family, made by one developer: [FoxAPIs](https://foxapis.com), [FoxPlug](https://foxplug.com/?utm_source=github&utm_medium=readme&utm_campaign=mentionfox-templates), [GetFoxChat](https://getfoxchat.com/?utm_source=github&utm_medium=readme&utm_campaign=mentionfox-templates) and [MentionFox](https://mentionfox.com/?utm_source=github&utm_medium=readme&utm_campaign=mentionfox-templates). Every product is listed at https://github.com/OsakaSaul/OsakaSaul .
