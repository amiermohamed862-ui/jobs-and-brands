import React, { useState } from 'react';
import { Caption, ChoiceRow, Group, Header, Paragraph, TextField, useLocalState } from '@instinct/files';
import { jobs, getJob } from '../data';
import { feedback, jokes, trainingPlan } from '../data/companion';

type Entry = { id: string; date: string; jobId: string; mood: string; did: string; incident: string; reply: { moodLine: string; incidentLine: string; advice: string[] } };

const popular = ['waiter', 'cashier', 'call-center', 'delivery', 'electrician', 'ac-technician']
    .map(id => getJob(id))
    .filter(Boolean) as { id: string; name: string }[];

const demoEntry: Entry = {
    id: 'demo-1',
    date: 'النهاردة',
    jobId: 'waiter',
    mood: 'hard',
    did: 'شيلت ٤ ترابيزات لوحدي، وواحد من الزباين زعلان إن الأكل اتأخر',
    incident: 'الزبون زعق قدام الناس واتأخرت أقدمله حاجة',
    reply: feedback(getJob('waiter')!, 'hard', 'شيلت ٤ ترابيزات لوحدي، وواحد من الزباين زعلان إن الأكل اتأخر', 'الزبون زعق قدام الناس واتأخرت أقدمله حاجة'),
};

function today() {
    const now = new Date();
    return `${now.getDate()}/${now.getMonth() + 1}`;
}

export function Companion({ demo }: { demo?: boolean }) {
    const [storedJob, setStoredJob, jobSaved] = useLocalState<string>('shaghala.companion.job.v1', 'waiter');
    const [storedEntries, setStoredEntries, entriesSaved] = useLocalState<Entry[]>('shaghala.companion.entries.v1', []);
    const [storedPlan, setStoredPlan, planSaved] = useLocalState<Record<string, string[]>>('shaghala.companion.plan.v1', {});

    const [demoEntries, setDemoEntries] = useState<Entry[]>([demoEntry]);
    const [search, setSearch] = useState('');
    const [did, setDid] = useState(demo ? demoEntry.did : '');
    const [incident, setIncident] = useState(demo ? demoEntry.incident : '');
    const [mood, setMood] = useState(demo ? 'hard' : 'ok');
    const [reply, setReply] = useState<Entry['reply'] | null>(demo ? demoEntry.reply : null);
    const [jokeIndex, setJokeIndex] = useState(demo ? 2 : 0);
    const [funny, setFunny] = useState('');

    const jobId = typeof storedJob === 'string' ? storedJob : 'waiter';
    const job = getJob(jobId) ?? getJob('waiter')!;
    const entries = demo ? demoEntries : storedEntries;
    const plan = storedPlan ?? {};
    const doneSteps = plan[jobId] ?? [];
    const stages = trainingPlan(job);
    const totalSteps = stages.reduce((sum, stage) => sum + stage.steps.length, 0);

    const canWrite = demo || (jobSaved?.ready && entriesSaved?.ready && planSaved?.ready);

    const pickJob = (id: string) => {
        if (!canWrite) return;
        setStoredJob(id);
        setReply(null);
    };

    const matches = search.trim()
        ? jobs.filter(item => `${item.name} ${item.tagline}`.includes(search.trim())).slice(0, 5)
        : [];

    const submit = () => {
        if (!did.trim() && !incident.trim()) return;
        const next = feedback(job, mood, did, incident);
        setReply(next);
        if (!canWrite) return;
        const entry: Entry = { id: `${Date.now()}`, date: today(), jobId, mood, did, incident, reply: next };
        setStoredEntries([entry, ...entries].slice(0, 20));
    };

    const toggleStep = (step: string) => {
        if (!canWrite) return;
        const has = doneSteps.includes(step);
        setStoredPlan({ ...plan, [jobId]: has ? doneSteps.filter(item => item !== step) : [...doneSteps, step] });
    };

    return <>
        <Header
            title="صاحب الشغل"
            fact={`${job.name} · ${doneSteps.length}/${totalSteps} خطوة`}
            intro="بعد ما تشتغل، التطبيق يبقى معاك كل يوم: تحكي له عملت إيه ويومك كان عامل إزاي، يقولك غلطتك وإيه اللي كان المفروض، ويمشي معاك في خطة تدريب، ويهزر معاك في حدود الشغل."
        />
        {demo ? <Caption>دي صفحة مثال بمدخل يوم واحد جاهز، عشان تشوف الرد وهي بتبان إزاي. صفحتك إنت في «صاحب الشغل».</Caption> : null}

        <Group label="شغلانتك الحالية" heading>
            <Paragraph>اختار الشغلانة اللي بتشتغلها (أو اللي بتستعد ليها). خطة التدريب والردود بتتغير على حسبها.</Paragraph>
            <div className="shg-chips">
                {popular.map(item => (
                    <button key={item.id} type="button" className="shg-chip" data-on={item.id === jobId} onClick={() => pickJob(item.id)}>{item.name}</button>
                ))}
            </div>
            <div className="shg-field">
                <TextField label="أو دوّر على شغلانة تانية" value={search} onChange={setSearch} />
            </div>
            {matches.length ? <div className="shg-chips">
                {matches.map(item => (
                    <button key={item.id} type="button" className="shg-chip" data-on={item.id === jobId} onClick={() => pickJob(item.id)}>{item.name}</button>
                ))}
            </div> : null}
            <Caption>مختار دلوقتي: {job.name} — {job.tagline}</Caption>
        </Group>

        <Group label="يومك النهاردة" heading>
            <Paragraph>اكتب بالعامية زي ما بتحكي لصاحبك. اللي بتقوله بيتسجل على جهازك إنت بس.</Paragraph>
            <div className="shg-field">
                <TextField label="عملت إيه النهاردة؟" value={did} onChange={setDid} />
            </div>
            <ChoiceRow
                label="يومك كان عامل إزاي؟"
                options={[{ value: 'good', label: 'يوم تمام' }, { value: 'ok', label: 'عادي' }, { value: 'hard', label: 'يوم صعب' }]}
                value={mood}
                onChange={setMood}
            />
            <div className="shg-field">
                <TextField label="حصل موقف؟ اكتبه (اختياري)" value={incident} onChange={setIncident} />
            </div>
            <button type="button" className="shg-btn" onClick={submit}>احكيلي عن يومي</button>

            {reply ? <div className="shg-card">
                <span className="shg-card-title">{reply.moodLine}</span>
                <Paragraph>{reply.incidentLine}</Paragraph>
                <div className="shg-field">
                    <span className="shg-label">كنت المفروض:</span>
                    {reply.advice.map((line, index) => <span className="shg-item-sub" key={index}>• {line}</span>)}
                </div>
            </div> : <Caption>لسه محكتليش. اكتب سطرين واضغط «احكيلي عن يومي».</Caption>}

            {entries.length ? <div className="shg-field">
                <span className="shg-label">آخر أيامك</span>
                {entries.slice(0, 3).map(entry => <span className="shg-item-sub" key={entry.id}>{entry.date} · {getJob(entry.jobId)?.name ?? 'شغل'} · {entry.mood === 'good' ? 'يوم تمام' : entry.mood === 'hard' ? 'يوم صعب' : 'عادي'} · {entry.did.slice(0, 60)}</span>)}
            </div> : null}
        </Group>

        <Group label="خطة التدريب" heading>
            <Paragraph>الخطة ماشية معاك من أول أسبوع لحد أول ٣ شهور، مبنية على مهام {job.name} نفسها. علّم على اللي خلصته.</Paragraph>
            <Caption>خلصت {doneSteps.length} من {totalSteps} خطوة في {job.name}.</Caption>
            {stages.map(stage => <div className="shg-card" key={stage.title}>
                <div className="shg-row shg-spread">
                    <span className="shg-card-title">{stage.title}</span>
                    <span className="shg-badge">{stage.when}</span>
                </div>
                {stage.steps.map((step, index) => {
                    const done = doneSteps.includes(step);
                    return <button key={`${index}-${step}`} type="button" className="shg-chip" data-on={done} onClick={() => toggleStep(step)} style={{ display: 'block', width: '100%', textAlign: 'right', marginBottom: 6 }}>
                        {done ? '✓ ' : ''}{step}
                    </button>;
                })}
            </div>)}
        </Group>

        <Group label="هزار الشغل" heading>
            <Paragraph>صاحب شغل بس، مش صاحب على كل حاجة: الهزار في حدود المهنة والمواقف اللي بتحصل فيها.</Paragraph>
            <div className="shg-card">
                <Paragraph>{jokes[jokeIndex % jokes.length]}</Paragraph>
                <button type="button" className="shg-chip" onClick={() => setJokeIndex(jokeIndex + 1)}>هات هزار تاني</button>
            </div>
            <div className="shg-field">
                <TextField label="قولّي موقف مضحك حصل معاك في الشغل" value={funny} onChange={setFunny} />
            </div>
            {funny.trim() ? <Caption>الموقف محفوظ عندك. لما نوصل مساعد ذكي حقيقي هيرد عليه ويضحك معاك، دلوقتي بيتسجل بس.</Caption> : null}
        </Group>

        <Caption>الردود دلوقتي مبنية على قواعد جوه التطبيق (كلمات الموقف + مهام الشغلانة + خطة التدريب)، مش على ذكاء اصطناعي حقيقي. لما نوصّل مفتاح ذكاء اصطناعي، الرد يبقى شخصي على يومك بالظبط.</Caption>
    </>;
}