import { useMemo, useState } from 'react';
import { emptyProfile, matchJobs, matchLabel, skillOptions, eduOptionList, type Profile } from '../data/match';
import { useStored, go } from '../store';
import {Head, Sec, ar } from '../ui';

const preferList = [
  { v: 'any', l: 'أي حاجة' }, { v: 'hands', l: 'شغل بإيديّا' }, { v: 'office', l: 'شغل مكتبي' },
  { v: 'people', l: 'مع الناس' }, { v: 'field', l: 'شغل بره المكتب' },
];
const shiftList = [{ v: 'any', l: 'أي شيفت' }, { v: 'morning', l: 'صباحي' }, { v: 'evening', l: 'مسائي' }, { v: 'night', l: 'ليلي' }];

const sample: Profile = {
  age: '23', edu: 'high', field: 'تجارة',
  exp: [{ what: 'كاشير', years: '2' }],
  skills: ['people', 'numbers', 'team'], license: 'none', english: 'ok', prefer: 'people', shift: 'any',
};

export function MyProfile() {
  const [profile, setProfile] = useStored<Profile>('profile', emptyProfile);
  const [show, setShow] = useState(false);
  const results = useMemo(() => matchJobs(profile), [profile, show]);
  const ready = Boolean(profile.edu) || profile.skills.length > 0;
  const patch = (p: Partial<Profile>) => setProfile({ ...profile, ...p });

  return (
    <div>
      <Head title="مؤهلي" sub="قول مؤهلك، ونقولك الشغل اللي يناسبه" />

      <div className="field">
        <label>السن</label>
        <input inputMode="numeric" value={profile.age} onChange={e => patch({ age: e.target.value.replace(/[^\d]/g, '') })} placeholder="مثال: 22" />
      </div>
      <div className="field">
        <label>المؤهل</label>
        <select value={profile.edu} onChange={e => patch({ edu: e.target.value as any })}>
          <option value="">اختار مؤهلك</option>
          {eduOptionList.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>
      <div className="field">
        <label>مجال الدراسة أو اللي بتحبه</label>
        <input value={profile.field} onChange={e => patch({ field: e.target.value })} placeholder="مثال: تجارة، حاسبات، فني كهربا" />
      </div>

      <div className="field">
        <label>المهارات</label>
        <div className="chips" style={{ flexWrap: 'wrap', overflow: 'visible' }}>
          {skillOptions.map(o => {
            const on = profile.skills.includes(o.tag);
            return (
              <button key={o.tag} className="chip" data-on={on} onClick={() => patch({ skills: on ? profile.skills.filter(t => t !== o.tag) : [...profile.skills, o.tag] })}>
                {o.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="field two">
        <div>
          <label>رخصة</label>
          <select value={profile.license} onChange={e => patch({ license: e.target.value as any })}>
            <option value="none">مفيش</option><option value="car">سواقة</option><option value="pro">مهنية</option>
          </select>
        </div>
        <div>
          <label>الإنجليزي</label>
          <select value={profile.english} onChange={e => patch({ english: e.target.value as any })}>
            <option value="weak">ضعيف</option><option value="ok">متوسط</option><option value="good">كويس</option>
          </select>
        </div>
      </div>

      <div className="field">
        <label>الخبرة</label>
        {profile.exp.map((entry, i) => (
          <div key={i} style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
            <input value={entry.what} onChange={e => {
              const exp = profile.exp.map((x, ix) => ix === i ? { ...x, what: e.target.value } : x);
              patch({ exp });
            }} placeholder="اشتغلت إيه؟" />
            <input style={{ width: 84 }} value={entry.years} inputMode="numeric" onChange={e => {
              const exp = profile.exp.map((x, ix) => ix === i ? { ...x, years: e.target.value } : x);
              patch({ exp });
            }} placeholder="سنين" />
          </div>
        ))}
        <div className="btnrow">
          <button className="btn ghost sm" onClick={() => patch({ exp: [...profile.exp, { what: '', years: '' }] })}>+ خبرة تانية</button>
          {profile.exp.length > 1 ? <button className="btn ghost sm" onClick={() => patch({ exp: profile.exp.slice(0, -1) })}>امسح الأخيرة</button> : null}
        </div>
      </div>

      <div className="field">
        <label>بتحب أي نوع شغل</label>
        <div className="chips" style={{ flexWrap: 'wrap', overflow: 'visible' }}>
          {preferList.map(o => <button key={o.v} className="chip" data-on={profile.prefer === o.v} onClick={() => patch({ prefer: o.v as any })}>{o.l}</button>)}
        </div>
      </div>
      <div className="field">
        <label>الشيفت</label>
        <div className="chips" style={{ flexWrap: 'wrap', overflow: 'visible' }}>
          {shiftList.map(o => <button key={o.v} className="chip" data-on={profile.shift === o.v} onClick={() => patch({ shift: o.v as any })}>{o.l}</button>)}
        </div>
      </div>

      <div className="btnrow">
        <button className="btn" onClick={() => setShow(true)} disabled={!ready}>وريني الشغل اللي يناسبني</button>
      </div>
      <button className="btn ghost sm" style={{ marginTop: 8 }} onClick={() => { setProfile(sample); setShow(true); }}>شوف مثال جاهز</button>

      {show && ready ? (
        <>
          <Sec title="شغل يناسب مؤهلك" action={<span className="tiny muted">{ar(results.filter(r => r.blockers.length === 0).length)} مناسب</span>} />
          {results.filter(r => r.blockers.length === 0).slice(0, 6).map(r => (
            <div className="card" key={r.job.id} style={{ marginTop: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
                <button className="link" onClick={() => go(`/job/${r.job.id}`)}><h3 style={{ fontFamily: 'var(--kufi)' }}>{r.job.name}</h3></button>
                <span className="pill o">{matchLabel(r.score, r.blockers.length)}</span>
              </div>
              <div className="small muted" style={{ marginTop: 6 }}>{r.job.tagline}</div>
              <div className="list" style={{ marginTop: 6 }}>
                {r.reasons.map((reason, i) => <div className="li" key={i}><span className="b">✓</span><span>{reason}</span></div>)}
              </div>
            </div>
          ))}

          <Sec title="ممكن تجرب كمان" />
          <div className="grid">
            {results.slice(6, 12).map(r => (
              <button key={r.job.id} className="card jobcard" onClick={() => go(`/job/${r.job.id}`)}>
                <div className="ic">{r.job.name.slice(0, 1)}</div>
                <div><h3>{r.job.name}</h3><div className="mt">{r.reasons[0] ?? r.job.tagline}</div></div>
              </button>
            ))}
          </div>

          {results.some(r => r.blockers.length) ? (
            <>
              <Sec title="محتاج حاجة الأول" />
              {results.filter(r => r.blockers.length).slice(0, 3).map(r => (
                <div className="card" key={r.job.id} style={{ marginTop: 10 }}>
                  <h3 style={{ fontSize: 14 }}>{r.job.name}</h3>
                  <div className="list" style={{ marginTop: 4 }}>
                    {r.blockers.map((b, i) => <div className="li" key={i}><span className="b" style={{ color: '#FF9B85' }}>!</span><span>{b}</span></div>)}
                  </div>
                </div>
              ))}
            </>
          ) : null}
          <div className="note">الترشيح مبني على مؤهلك ومهاراتك وخبرتك اللي كتبتها، مش على بيانات حقيقية من سوق العمل. لو غيّرت أي حاجة، النتايج بتتغير على طول.</div>
        </>
      ) : null}
    </div>
  );
}
