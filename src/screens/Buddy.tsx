import { useState } from 'react';
import { jobs, jobById } from '../data';
import { feedback, jokes } from '../data/companion';
import { useStored, uid } from '../store';
import {Head, Sec, ar } from '../ui';
import { PlanSteps } from './Plan';

type Day = { id: string; jobId: string; mood: string; did: string; incident: string; at: string };

export function Buddy() {
  const [jobId, setJobId] = useStored<string>('buddy.job', jobs[0].id);
  const [days, setDays] = useStored<Day[]>('buddy.days', []);
  const [mood, setMood] = useState('good');
  const [did, setDid] = useState('');
  const [incident, setIncident] = useState('');
  const [reply, setReply] = useState<null | ReturnType<typeof feedback>>(null);
  const [joke, setJoke] = useState<string | null>(null);
  const job: any = jobById(jobId) ?? jobs[0];

  const submit = () => {
    if (!did.trim() && !incident.trim()) return;
    const res = feedback(job, mood, did, incident);
    setReply(res);
    setDays([{ id: uid('day'), jobId, mood, did, incident, at: new Date().toLocaleDateString('ar-EG') }, ...days].slice(0, 20));
  };

  return (
    <div>
      <Head title="صاحبك" sub="من أول يوم شغل، ابقى احكيلي" />

      <div className="chips" style={{ marginBottom: 10 }}>
        {jobs.slice(0, 14).map((j: any) => (
          <button key={j.id} className="chip" data-on={j.id === job.id} onClick={() => setJobId(j.id)}>{j.name}</button>
        ))}
      </div>

      <div className="card">
        <div className="k">شغلانتك دلوقتي</div>
        <h3 style={{ marginTop: 4 }}>{job.name}</h3>
        <div className="small muted">{job.tagline}</div>
      </div>

      <Sec title="احكيلي عن يومك" />
      <div className="card">
        <div className="field" style={{ marginTop: 0 }}>
          <label>يومك كان عامل إزاي؟</label>
          <div className="chips" style={{ flexWrap: 'wrap', overflow: 'visible' }}>
            {[['good', 'كويس'], ['ok', 'عادي'], ['hard', 'صعب']].map(([v, l]) => (
              <button key={v} className="chip" data-on={mood === v} onClick={() => setMood(v)}>{l}</button>
            ))}
          </div>
        </div>
        <div className="field">
          <label>عملت إيه النهاردة؟</label>
          <textarea value={did} onChange={e => setDid(e.target.value)} placeholder="مثال: مسكت ٤ طاولات، وواحد زبون اتأخر عليه الأكل" />
        </div>
        <div className="field">
          <label>حصل موقف؟ (اختياري)</label>
          <input value={incident} onChange={e => setIncident(e.target.value)} placeholder="مثال: عميل زعلان، اتأخرت، نسيت أوردر" />
        </div>
        <button className="btn" onClick={submit} style={{ marginTop: 12 }}>احكيلي عن يومي</button>
      </div>

      {reply ? (
        <div className="card ivory" style={{ marginTop: 12 }}>
          <div className="k">رد صاحبك</div>
          <div style={{ fontWeight: 500, marginTop: 6, fontSize: 13.5 }}>{reply.moodLine}</div>
          <div className="list" style={{ marginTop: 6 }}>
            <div className="li" style={{ borderColor: 'rgba(18,19,22,.12)' }}><span className="b" style={{ color: '#B3401F' }}>كنت المفروض:</span><span>{reply.incidentLine}</span></div>
            {reply.advice.map((a, i) => <div className="li" key={i} style={{ borderColor: 'rgba(18,19,22,.12)' }}><span className="b" style={{ color: '#B3401F' }}>•</span><span>{a}</span></div>)}
          </div>
          <button className="btn dark sm" style={{ marginTop: 10 }} onClick={() => setJoke(jokes[Math.floor(Math.random() * jokes.length)])}>هات هزار تاني</button>
          {joke ? <div className="small" style={{ marginTop: 8 }}>{joke}</div> : null}
        </div>
      ) : null}

      <Sec title="خطة التدريب" />
      <div className="card"><PlanSteps job={job} /></div>

      <Sec title="آخر أيامك" action={days.length ? <span className="tiny muted">{ar(days.length)} يوم</span> : undefined} />
      {days.length === 0 ? <div className="empty">لسه محكيتش عن يوم. أول ما تحكي، هيتسجل هنا.</div> : (
        days.slice(0, 6).map(d => (
          <div className="card" key={d.id} style={{ marginTop: 10 }}>
            <div className="k">{d.at} · {jobById(d.jobId)?.name ?? ''}</div>
            <div className="small" style={{ marginTop: 4 }}>{d.did || 'من غير تفاصيل'}</div>
            {d.incident ? <div className="tiny muted" style={{ marginTop: 2 }}>موقف: {d.incident}</div> : null}
          </div>
        ))
      )}

      <div className="note">ردود صاحبك دلوقتي مبنية على قواعد جوه التطبيق: كلمات الموقف + مهام الشغلانة + خطة التدريب، مش ذكاء اصطناعي حقيقي. لما نوصّل مفتاح AI، الرد يبقى شخصي على يومك بالظبط. ويومياتك محفوظة على جهازك بس.</div>
    </div>
  );
}
