import { NextResponse } from 'next/server';

// The key stays here, on the server. The browser only ever sees the Snapshot text.
const MCP_URL = process.env.MENTIONFOX_MCP_URL || 'https://mentionfox.com/mcp';
const ALLOWED = new Set<string>(["investor","vc_firm","pe_firm","specific_fund"]);

// A reply from the server is plain JSON or an event stream carrying one JSON message.
function readMessage(raw: string, contentType: string): any {
  if (contentType.includes('text/event-stream')) {
    const lines = raw.split('\n').filter((l) => l.startsWith('data:'));
    for (const l of lines.reverse()) { try { return JSON.parse(l.slice(5).trim()); } catch { /* next line */ } }
    return null;
  }
  try { return JSON.parse(raw); } catch { return null; }
}

export async function POST(req: Request) {
  const key = process.env.MENTIONFOX_API_KEY;
  if (!key) return NextResponse.json({ error: 'The server has no MentionFox key yet. Set MENTIONFOX_API_KEY (see the README).' }, { status: 500 });

  let body: any;
  try { body = await req.json(); } catch { return NextResponse.json({ error: 'Send a name to look up.' }, { status: 400 }); }
  const subject = String(body.subject || '').trim().slice(0, 200);
  const company = String(body.company || '').trim().slice(0, 200);
  const type = String(body.subject_type || "investor");
  if (!subject) return NextResponse.json({ error: 'Type a name first.' }, { status: 400 });
  if (!ALLOWED.has(type)) return NextResponse.json({ error: 'That kind of subject is not offered here.' }, { status: 400 });

  const args: Record<string, unknown> = { subject, subject_type: type };
  if (company) args.company = company;

  let up: Response;
  try {
    up = await fetch(MCP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json, text/event-stream', Authorization: 'Bearer ' + key },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'get_snapshot', arguments: args } }),
      cache: 'no-store',
    });
  } catch {
    return NextResponse.json({ error: 'Could not reach MentionFox. Try again in a minute.' }, { status: 502 });
  }
  if (up.status === 401 || up.status === 403) return NextResponse.json({ error: 'MentionFox did not accept the key. Check MENTIONFOX_API_KEY.' }, { status: 502 });
  if (!up.ok) return NextResponse.json({ error: 'MentionFox answered with an error (' + up.status + '). Try again.' }, { status: 502 });

  const msg = readMessage(await up.text(), up.headers.get('content-type') || '');
  if (!msg) return NextResponse.json({ error: 'The answer could not be read.' }, { status: 502 });
  if (msg.error) return NextResponse.json({ error: String(msg.error.message || 'MentionFox could not do that.') }, { status: 502 });

  const result = msg.result || {};
  const sc = result.structuredContent || {};
  const text = (Array.isArray(result.content) ? result.content : []).map((c: any) => (c && c.type === 'text' ? c.text : '')).join('\n').trim();
  if (result.isError || sc.error) return NextResponse.json({ error: String(sc.error || text || 'MentionFox could not do that.') }, { status: 502 });
  if (!text && !sc.message) return NextResponse.json({ error: 'There is too little on the record to say anything useful, and nothing was charged.' }, { status: 200 });

  // The formatted page, when the answer carries one: the first mentionfox.com link in the answer.
  const link = (text.match(/https:\/\/(?:www\.)?mentionfox\.com\/[^\s)>\]"']+/) || [null])[0];
  return NextResponse.json({ brief: text || String(sc.message), link, note: typeof sc.message === 'string' && text ? sc.message : null });
}
