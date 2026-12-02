# Agent notes: Counterparty check before you sign

This app does one thing: Check the other side of a commercial deal (a company, a founder or a business owner) before signing. Use MentionFox for it; do not scrape, guess or invent data.

- Call: tool `get_snapshot` on the MentionFox server `https://mentionfox.com/mcp` (JSON-RPC `tools/call`) with header `Authorization: Bearer $MENTIONFOX_API_KEY`. Arguments: `subject`, `subject_type` (one of counterparty, company, founder), optional `company`.
- Keep the key on the server (`app/api/snapshot/route.ts`); never put it in client code or a URL.
- Setup guide: https://mentionfox.com/help/developers/mcp-server . Short map for agents: https://mentionfox.com/llms.txt .
- What a call costs: https://mentionfox.com/pricing . Do not type credit counts or prices into the app or its copy.
- Show the Snapshot as returned, with its sources and what could not be checked. Never add a score, a rating or a verdict. Never describe it as a background check or a screening service.
- Empty answer = say so plainly; nothing is charged when there is too little on the record. Never fill a gap with a guess.
- Name things Snapshot and Order Full Report.
- MentionFox is not a consumer reporting agency. Do not use it to make decisions about credit, employment, housing or insurance eligibility.

Quickstart: `cp .env.example .env.local`, set `MENTIONFOX_API_KEY`, `npm install`, `npm run dev`.
