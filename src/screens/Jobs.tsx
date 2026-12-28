import { useMemo, useState } from 'react';
import { jobs, searchJobs } from '../data';
import { families } from '../data/types';
import { go } from '../store';
import {Head, Sec, ar } from '../ui';

export function Jobs() {
  const [query, setQuery] = useState('');
  const [family, setFamily] = useState<string>('all');
  const list = useMemo(() => {
    const base = query.trim() ? searchJobs(query) : jobs;
    return family === 'all' ? base : base.filter(job => job.family === family);
  }, [query, family]);

  return (
    <div>
      <Head title="دليل المهن" sub={`${ar(jobs.length)} مهنة · ${ar(families.length)} مجال`} right={<span className="pill o">{ar(jobs.length)} مهنة</span>} />

      <div className="search">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><circle cx="7" cy="7" r="4.6" stroke="currentColor" strokeWidth="1.6" /><path d="M10.6 10.6L14 14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
        <input value={query} onChange={e => setQuery(e.target.value)} placeholder="اكتب مهنة أو مهارة…" aria-label="بحث" />
      </div>

      <div className="chips">
        <button className="chip" data-on={family === 'all'} onClick={() => setFamily('all')}>الكل</button>
        {families.map(f => (
          <button key={f.id} className="chip" data-on={family === f.id} onClick={() => setFamily(f.id)}>{f.name}</button>
        ))}
      </div>

      <div className="grid" style={{ marginTop: 14 }}>
        <button className="card shortcut" onClick={() => go('/me')}>
          <div className="ic">م</div>
          <div><h3>مؤهلي</h3><div className="mt">قول مؤهلك وخبرتك، نقولك الشغل اللي يناسبك</div></div>
        </button>
        <button className="card shortcut" onClick={() => go('/ask')}>
          <div className="ic">س</div>
          <div><h3>اسأل</h3><div className="mt">أي سؤال عن أي مهنة، من الموسوعة</div></div>
        </button>
        <button className="card shortcut" onClick={() => go('/buddy')}>
          <div className="ic">ص</div>
          <div><h3>صاحبك</h3><div className="mt">احكي يومك، ويقولك المفروض كان إيه</div></div>
        </button>
        <button className="card shortcut" onClick={() => go('/plan')}>
          <div className="ic">خ</div>
          <div><h3>خطة التدريب</h3><div className="mt">٦ خطوات لكل مهنة، علّم على اللي خلصته</div></div>
        </button>
      </div>

      <Sec title={query || family !== 'all' ? `النتايج (${ar(list.length)})` : 'كل المهن'} />
      {list.length === 0 ? (
        <div className="empty">مفيش مهنة بالاسم ده. جرّب كلمة أبسط زي «سواق» أو «مطبخ».</div>
      ) : (
        <div className="grid">
          {list.map(job => (
            <button key={job.id} className="card jobcard" onClick={() => go(`/job/${job.id}`)}>
              <div className="ic">{families.find(f => f.id === job.family)?.glyph ?? 'ش'}</div>
              <div>
                <h3>{job.name}</h3>
                <div className="mt">{job.tagline}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
