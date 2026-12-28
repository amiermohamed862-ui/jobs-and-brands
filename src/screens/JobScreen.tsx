import { jobById, jobs } from '../data';
import { families } from '../data/types';
import { go } from '../store';
import {Head, Note, Sec, ar } from '../ui';
import { PlanSteps } from './Plan';

const eduText = (edu: string) => {
  const map: Record<string, string> = { none: 'مفيش شرط مؤهل', read: 'يقرأ ويكتب', prep: 'إعدادية', high: 'ثانوية عامة', diploma: 'دبلوم فني', institute: 'معهد', degree: 'بكالوريوس' };
  return map[edu] ?? edu;
};

export function JobScreen({ id }: { id: string }) {
  const job: any = jobById(id) ?? jobs[0];
  const family = families.find(f => f.id === job.family);
  const tasks = job.phases.reduce((sum: number, p: any) => sum + p.tasks.length, 0);
  const keyTasks = job.phases.flatMap((p: any) => p.tasks).slice(0, 6);
  const related = (job.related ?? []).map((rid: string) => jobById(rid)).filter(Boolean);

  return (
    <div>
      <Head title={job.name} sub={`${ar(tasks)} مهمة في ${ar(job.phases.length)} مراحل`} />

      <div className="chips" style={{ marginBottom: 12 }}>
        <span className="pill o">{family?.name}</span>
        <span className="pill">{job.common ? 'شغلانة منتشرة' : 'شغلانة مش منتشرة'}</span>
        <span className="pill">{job.hours}</span>
      </div>

      <p className="small" style={{ color: '#CFCFC8', marginTop: 4, fontSize: 13.5 }}>{job.summary}</p>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="kv"><span>المرتب</span><b>{job.pay}</b></div>
        <div className="kv"><span>ساعات الشغل</span><b>{job.hours}</b></div>
        <div className="kv"><span>المؤهل</span><b>{eduText(job.req.edu)}</b></div>
        <div className="kv"><span>الخبرة</span><b>{job.req.exp ?? 'مش لازم خبرة'}</b></div>
        <div className="kv"><span>الطلب في السوق</span><b>{job.demand}</b></div>
      </div>
      <Note>المرتب رقم تقريبي من السوق المصري، وبيختلف من مكان لمكان ومن مدينة لمدينة. المبلغ النهائي بيتفق عليه في الإنترفيو.</Note>
      <button className="btn ghost sm" style={{ marginTop: 10 }} onClick={() => go(`/offer/${job.id}`)}>معروض عليك الشغل ده؟ قيّم العرض قبل ما توافق</button>

      <Sec title="أهم ٦ مهام" />
      <div className="card">
        {keyTasks.map((task: string, i: number) => (
          <div className="row" key={i}><span className="num">{i + 1}</span><div className="grow"><div className="t" style={{ fontSize: 12.5, lineHeight: 1.7 }}>{task}</div></div></div>
        ))}
      </div>

      <Sec title="خطة التدريب" action={<span className="tiny muted">٦ خطوات</span>} />
      <div className="card"><PlanSteps job={job} /></div>

      <Sec title="يوم الشغل" />
      <div className="card">
        <div className="tl">
          {job.shift.map((step: any, i: number) => (
            <div className="it" key={i}><div className="time">{step.time}</div><div className="tx">{step.text}</div></div>
          ))}
        </div>
      </div>

      <Sec title="كل المهام بالتفصيل" action={<span className="tiny muted">{tasks} مهمة</span>} />
      {job.phases.map((phase: any) => (
        <div className="card" key={phase.label} style={{ marginTop: 10 }}>
          <div className="k" style={{ marginBottom: 6 }}>{phase.label}</div>
          {phase.tasks.map((task: string, i: number) => (
            <div className="li" key={i}><span className="b">{i + 1}</span><span>{task}</span></div>
          ))}
        </div>
      ))}

      <Sec title="محدش بيقولها" />
      <div className="card">
        {(job.insider ?? []).map((item: string, i: number) => (
          <div className="li" key={i}><span className="b">•</span><span>{item}</span></div>
        ))}
      </div>

      <Sec title="أخطاء شائعة" />
      <div className="card">
        {(job.mistakes ?? []).map((item: string, i: number) => (
          <div className="li" key={i}><span className="b">×</span><span>{item}</span></div>
        ))}
      </div>

      <Sec title="الأدوات" />
      <div className="chips">{job.tools.map((tool: string) => <span className="chip" key={tool}>{tool}</span>)}</div>

      <Sec title="المهارات اللي بتفرق" />
      <div className="chips">{job.skills.map((skill: string) => <span className="chip" key={skill}>{skill}</span>)}</div>

      <Sec title="أصعب حاجة في الشغلانة" />
      <div className="card ivory">
        {job.hard.map((item: string, i: number) => (
          <div className="li" key={i} style={{ borderColor: 'rgba(18,19,22,.12)' }}><span className="b" style={{ color: '#B3401F' }}>!</span><span>{item}</span></div>
        ))}
      </div>

      <Sec title="طريق الترقية" />
      <div className="card">
        {job.career.map((item: string, i: number) => (
          <div className="row" key={i}><span className="num">{i + 1}</span><div className="grow"><div className="t" style={{ fontSize: 12.5 }}>{item}</div></div></div>
        ))}
      </div>

      <Sec title="إزاي تبدأ" />
      <div className="card">
        {job.start.map((item: string, i: number) => (
          <div className="row" key={i}><span className="num">{i + 1}</span><div className="grow"><div className="t" style={{ fontSize: 12.5, lineHeight: 1.7 }}>{item}</div></div></div>
        ))}
      </div>

      {related.length ? (
        <>
          <Sec title="شغلانات قريبة" />
          <div className="grid">
            {related.map((item: any) => (
              <button key={item.id} className="card jobcard" onClick={() => go(`/job/${item.id}`)}>
                <div className="ic">{families.find(f => f.id === item.family)?.glyph ?? 'ش'}</div>
                <div><h3>{item.name}</h3><div className="mt">{item.tagline}</div></div>
              </button>
            ))}
          </div>
        </>
      ) : null}

      <div className="btnrow">
        <button className="btn ghost" onClick={() => go('/jobs')}>كل المهن</button>
        <button className="btn" onClick={() => go('/buddy')}>صاحبك في الشغل</button>
      </div>
    </div>
  );
}
