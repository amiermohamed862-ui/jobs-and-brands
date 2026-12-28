import { useState } from 'react';
import { jobs, jobById } from '../data';
import { read, write, useStored } from '../store';
import {Head, ar } from '../ui';

export type Step = { text: string; hint?: string };

export function planFor(job: any): Step[] {
  const firstPhase = job.phases?.[0]?.tasks ?? [];
  const steps: Step[] = [
    { text: `اتعلم الأدوات: ${(job.tools ?? []).slice(0, 3).join('، ')}`, hint: 'الأدوات هي أول حاجة بتفرق' },
    { text: `ابدأ بأول مهمتين: ${firstPhase.slice(0, 2).join(' — ')}`, hint: 'من غير ما تستعجل على الباقي' },
    { text: `اتقن مهارة: ${job.skills?.[0] ?? 'الالتزام بالمواعيد'}`, hint: 'المهارة دي هي اللي بتخليك مطلوب' },
    { text: `اتجنب: ${(job.mistakes ?? [])[0] ?? 'تسيب مكانك من غير ما تراجع شغلك'}`, hint: 'أشهر غلطة في الشغلانة' },
    { text: `اعرف اللي محدش بيقوله: ${(job.insider ?? [])[0] ?? 'اسأل زميل قديم عن شغله'}` },
    { text: `الخطوة اللي بعدها: ${job.career?.[0] ?? 'مسؤولية أكبر في نفس المكان'}`, hint: 'ده طريق الترقية' },
  ];
  return steps;
}

const key = (id: string) => `plan.${id}`;

export function PlanSteps({ job, compact = false }: { job: any; compact?: boolean }) {
  const [done, setDone] = useState<string[]>(() => read<string[]>(key(job.id), []));
  const steps = planFor(job);
  const toggle = (i: number) => {
    const tag = String(i);
    const next = done.includes(tag) ? done.filter(x => x !== tag) : [...done, tag];
    setDone(next);
    write(key(job.id), next);
  };
  const count = done.length;
  return (
    <div>
      <div className="kv" style={{ borderBottom: 0, paddingTop: 0 }}>
        <span>خلصت {ar(count)} من {ar(steps.length)}</span>
        <span className="pill">{Math.round((count / steps.length) * 100)}٪</span>
      </div>
      <div className="bar" style={{ marginBottom: 10 }}><i style={{ width: `${(count / steps.length) * 100}%` }} /></div>
      {steps.map((step, i) => (
        <div className="step" key={i}>
          <button className="tick" data-on={done.includes(String(i))} onClick={() => toggle(i)} aria-label={`علّم على الخطوة ${i + 1}`}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 6.4l2.6 2.6L10 3.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div className="grow">
            <div className="sn">الخطوة {i + 1}</div>
            <div className="st">{step.text}</div>
            {!compact && step.hint ? <div className="tiny muted" style={{ marginTop: 2 }}>{step.hint}</div> : null}
          </div>
        </div>
      ))}
    </div>
  );
}

export function PlanScreen() {
  const [jobId, setJobId] = useStored<string>('plan.job', jobs[0].id);
  const job: any = jobById(jobId) ?? jobs[0];
  return (
    <div>
      <Head title="خطة التدريب" sub="٦ خطوات لكل مهنة" />
      <div className="chips" style={{ marginBottom: 12 }}>
        {jobs.slice(0, 14).map((j: any) => (
          <button key={j.id} className="chip" data-on={j.id === job.id} onClick={() => setJobId(j.id)}>{j.name}</button>
        ))}
      </div>
      <div className="card">
        <h3>{job.name}</h3>
        <div className="small muted" style={{ marginBottom: 8 }}>الخطة مبنية على مهام {job.name} نفسها، مش كلام عام.</div>
        <PlanSteps job={job} />
      </div>
      <div className="note">الخطة بتتغيّر مع كل مهنة، ومبنية على أدواتها ومهامها وأشهر غلطة فيها. علّم على اللي خلصته، والعداد بيتحفظ على جهازك.</div>
    </div>
  );
}
