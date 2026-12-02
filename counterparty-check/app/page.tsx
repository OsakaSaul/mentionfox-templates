'use client';
import { useState } from 'react';

const TYPES: [string, string][] = [["counterparty","The other side of a deal"],["company","A company"],["founder","A founder"]];

type Result = { brief: string; link: string | null; note: string | null };

export default function Page() {
  const [subject, setSubject] = useState('');
  const [company, setCompany] = useState('');
  const [type, setType] = useState("counterparty");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [res, setRes] = useState<Result | null>(null);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setErr(null); setRes(null);
    try {
      const r = await fetch('/api/snapshot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ subject, company, subject_type: type }) });
      const j = await r.json();
      if (!r.ok) setErr(j.error || 'The request did not work. Try again.');
      else setRes(j);
    } catch {
      setErr('Could not reach the server. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <main>
      <h1>Counterparty check before you sign</h1>
      <p className="lede">Read what the public record says about the business or owner on the other side of a commercial deal.</p>
      <form onSubmit={run}>
        <label htmlFor="subject">Company or person name</label>
        <input id="subject" value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="For example: Example Industries, or Alex Sample" required maxLength={200} />
        <label htmlFor="company">Company or website (optional, helps when the name is common)</label>
        <input id="company" value={company} onChange={(e) => setCompany(e.target.value)} maxLength={200} />
        <label htmlFor="type">What kind of subject</label>
        <select id="type" value={type} onChange={(e) => setType(e.target.value)}>
          {TYPES.map(([v, l]) => (<option key={v} value={v}>{l}</option>))}
        </select>
        <button type="submit" disabled={busy}>{busy ? 'Reading the record...' : 'Get the Snapshot'}</button>
      </form>
      {err && <div className="card err" role="alert">{err}</div>}
      {res && (
        <div className="card">
          <div className="brief">{res.brief}</div>
          {res.note && <p className="note">{res.note}</p>}
          <p className="note">
            {res.link && (<><a href={res.link} target="_blank" rel="noopener noreferrer">Open the formatted Snapshot</a> · </>)}
            <a href="https://mentionfox.com" target="_blank" rel="noopener noreferrer">Order Full Report</a>
          </p>
        </div>
      )}
      <footer>
        <p>MentionFox is not a consumer reporting agency. Do not use it to make decisions about credit, employment, housing or insurance eligibility. It shows what is on the public record, with its sources. It gives no score and no verdict.</p>
        <p>Built on <a href="https://mentionfox.com" target="_blank" rel="noopener noreferrer">MentionFox</a>.</p>
      </footer>
    </main>
  );
}
