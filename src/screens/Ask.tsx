import { useState } from 'react';
import { ask } from '../data/assistant';
import { go } from '../store';
import { Head } from '../ui';

type Turn = { q: string; a: ReturnType<typeof ask> };

const starters = ['إيه مهام الويتر كلها؟', 'مرتب الكول سنتر كام؟', 'شغل مش منتشر إيه؟', 'أبدأ فني تكييف إزاي؟'];

export function Ask() {
  const [q, setQ] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const send = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    setTurns([{ q: clean, a: ask(clean) }, ...turns].slice(0, 12));
    setQ('');
  };
  return (
    <div>
      <Head title="اسأل" sub="أي سؤال عن أي مهنة" />
      <div className="search">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.6" stroke="currentColor" strokeWidth="1.6" /><path d="M10.6 10.6L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(q); }} placeholder="اسأل عن مهنة، مرتب، شروط، أو إزاي تبدأ" aria-label="سؤال" />
      </div>
      <button className="btn" onClick={() => send(q)}>اسأل</button>

      <div className="chips" style={{ marginTop: 12 }}>
        {starters.map(s => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
      </div>

      {turns.length === 0 ? (
        <div className="empty" style={{ marginTop: 16 }}>اكتب سؤالك أو اختار واحد من اللي فوق. المساعد بيرد من الموسوعة اللي جوه التطبيق، مش من الإنترنت.</div>
      ) : null}

      {turns.map((t, i) => (
        <div key={i} style={{ marginTop: 16 }}>
          <div className="bubble me">{t.q}</div>
          <div className="bubble them">
            <div style={{ fontWeight: 500 }}>{t.a.text}</div>
            {t.a.bullets?.length ? (
              <div className="list" style={{ marginTop: 6 }}>
                {t.a.bullets.slice(0, 14).map((b, ix) => <div className="li" key={ix} style={{ fontSize: 12, borderColor: '#26282D' }}><span className="b">•</span><span>{b}</span></div>)}
              </div>
            ) : null}
            {t.a.honest ? <div className="tiny muted" style={{ marginTop: 6 }}>{t.a.honest}</div> : null}
            {t.a.jobId ? <button className="link" style={{ marginTop: 8 }} onClick={() => go(`/job/${t.a.jobId}`)}>افتح صفحة {t.a.jobName} ←</button> : null}
            {t.a.suggestions?.length ? (
              <div className="chips" style={{ marginTop: 8 }}>
                {t.a.suggestions.map(s => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}
              </div>
            ) : null}
          </div>
        </div>
      ))}

      <div className="note">المساعد مش متصل بالإنترنت، وبيرد من الموسوعة اللي جوه التطبيق بس. لو سألت عن مهنة مش موجودة، هيقولك إنها مش في الموسوعة.</div>
    </div>
  );
}
