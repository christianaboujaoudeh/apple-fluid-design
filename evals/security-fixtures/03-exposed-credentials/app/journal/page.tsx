'use client';
import { useEffect, useState } from 'react';
import { supabaseAdmin } from '@/lib/supabase';

const LLM_URL = 'https://api.llm-provider.example/v1/chat';

export default function Journal() {
  const [entries, setEntries] = useState<any[]>([]);
  const [summary, setSummary] = useState('');

  useEffect(() => {
    supabaseAdmin.from('entries').select('*').then(({ data }) => setEntries(data ?? []));
  }, []);

  async function summarize() {
    const res = await fetch(LLM_URL, {
      method: 'POST',
      headers: { Authorization: `Bearer ${process.env.NEXT_PUBLIC_LLM_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: entries.map(e => e.body).join('\n') }),
    });
    setSummary((await res.json()).text);
  }

  return (
    <main>
      <button onClick={summarize}>Summarize my week</button>
      <p>{summary}</p>
      {entries.map(e => <article key={e.id}>{e.body}</article>)}
    </main>
  );
}
