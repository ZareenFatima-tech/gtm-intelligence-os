'use client';
import { useState } from 'react';
export default function DemoPanel() {
  const [steps, setSteps] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ name:'', email:'', title:'', companyName:'' });
  const [msg, setMsg] = useState('');
  async function runDemo() {
    setBusy(true);
    const r = await fetch('/api/demo', { method:'POST' }); const j = await r.json();
    setSteps(j.steps ?? []); setBusy(false);
  }
  async function addLead(e: React.FormEvent) {
    e.preventDefault();
    const r = await fetch('/api/leads', { method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({ ...form, source:'Manual', consent:true }) });
    const j = await r.json();
    setMsg(r.ok ? (j.duplicate ? 'Duplicate detected — existing lead returned.' : `Lead created: ${j.lead.name} (refresh to see pipeline)`) : 'Validation failed — check fields.');
  }
  return (
    <section className="bg-gradient-to-r from-blue-600 to-violet-600 text-white rounded-2xl p-5 shadow">
      <h3 className="font-bold text-lg">End-to-End Demo Scenario (simulation)</h3>
      <p className="text-sm text-blue-100">Synthetic prospect → enrichment → ICP score → outreach draft → approval → simulated reply → meeting brief → buying signal. No real messages are sent.</p>
      <button onClick={runDemo} disabled={busy} className="mt-3 bg-white text-blue-700 font-semibold px-4 py-2 rounded-xl disabled:opacity-60">{busy ? 'Running…' : 'Run demo scenario'}</button>
      {steps.length > 0 && <ol className="mt-4 space-y-1 text-sm bg-white/10 rounded-xl p-4">{steps.map(s => <li key={s}>{s}</li>)}</ol>}
      <form onSubmit={addLead} className="mt-5 grid md:grid-cols-5 gap-2">
        {(['name','email','title','companyName'] as const).map(k => (
          <input key={k} required placeholder={k} value={form[k]} onChange={e => setForm({ ...form, [k]: e.target.value })} className="rounded-lg px-3 py-2 text-slate-900 text-sm" />
        ))}
        <button className="bg-slate-900 rounded-lg px-3 py-2 text-sm font-semibold">Add lead</button>
      </form>
      {msg && <p className="text-sm mt-2">{msg}</p>}
    </section>
  );
}
