# MentionFox for Google Sheets

A menu in your own sheet: list companies in a column, select them, and get a short brief for each in the next column; or scan a topic and get one row per mention with its link. Apps Script, one file, no add-on to install and no review needed: it runs in your own spreadsheet.

Part of [MentionFox](https://mentionfox.com/?utm_source=github&utm_medium=template&utm_campaign=google-sheets). Every call spends credits from the account the key belongs to; the plans are at https://mentionfox.com/pricing?utm_source=github&utm_medium=template&utm_campaign=google-sheets .

## Set up

1. Create a personal key at https://mentionfox.com/dashboard/mcp-token?utm_source=github&utm_medium=template&utm_campaign=google-sheets (starts with `mf_pat_`).
2. In your sheet: Extensions, Apps Script. Paste the contents of `Code.gs`, save, reload the sheet.
3. Use the new MentionFox menu: Set my key (stored in this script's properties, never in a cell). Google asks once to allow external requests.
4. Type company names down a column, select them, and choose Snapshot for selected companies. Each answer lands in the cell to the right.

## What it does and does not do

- The brief is written as the server returned it, with its sources. The sheet adds nothing and gives no score or verdict.
- A company that could not be checked says "Not checked" with the reason. That is not the same as nothing found.
- An empty topic scan says so and adds that a scan reads some places, not all.
- Select only the names you want checked: each one is a paid call.

## Test

```
node --test test/    # 4 tests: the Apps Script file is loaded with fake Google services and a fake server
```

Not yet run inside Google Sheets: the menu and prompts need a real sheet and a real key. The request and answer handling is tested; please open an issue if the first run looks wrong.
