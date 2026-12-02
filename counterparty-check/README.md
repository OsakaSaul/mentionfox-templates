# Counterparty check before you sign

Type the name of a company, a founder or a business owner you are about to do a deal with and read a Snapshot: who they are, what the record shows, red flags with their sources and what could not be checked.

Built on [MentionFox](https://mentionfox.com). One call to the MentionFox server (`get_snapshot`). What a call costs: https://mentionfox.com/pricing .

## Run it

```bash
cp .env.example .env.local   # put your MentionFox key in MENTIONFOX_API_KEY
npm install
npm run dev            # http://localhost:3000
```

Get a key: sign in at https://mentionfox.com and create a personal key at https://mentionfox.com/dashboard/mcp-token . The key is read on the server only (`app/api/snapshot/route.ts`). Asking for the same subject twice hands you the Snapshot you already have.

## Deploy

[Deploy on Vercel](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FOsakaSaul%2Fmentionfox-templates&root-directory=counterparty-check&env=MENTIONFOX_API_KEY&envDescription=Your%20MentionFox%20key&envLink=https%3A%2F%2Fmentionfox.com%2Fdashboard%2Fmcp-token) (asks for your key)

## What it shows

A Snapshot: who the subject is, what the record shows, what stands out and what to be careful of, with sources and what could not be checked. No score, no verdict. For the long, fixed written version use **Order Full Report** on https://mentionfox.com .

## Use it responsibly

MentionFox is not a consumer reporting agency. Do not use it to make decisions about credit, employment, housing or insurance eligibility.

This app is for a buyer, seller or partner doing diligence on the other side of a commercial deal. Terms: https://mentionfox.com/legal

## For coding agents

Read `AGENTS.md` in this folder.
