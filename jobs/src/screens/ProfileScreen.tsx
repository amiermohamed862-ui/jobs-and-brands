import React, { useState } from 'react';
import { Caption, ChoiceRow, Closing, Group, Header, Link, Paragraph, TextField, useLocalState } from '@instinct/files';
import { emptyProfile, eduOptionList, matchJobs, matchLabel, skillLabel, skillOptions } from '../data/match';
import type { Match, Profile } from '../data/match';
import type { Tag } from '../data/types';

export function ProfileScreen() {
    const [profile, setProfile, saved] = useLocalState<Profile>('shaghala.profile.v1', emptyProfile);
    const [results, setResults] = useState<Match[] | null>(null);

    const update = (patch: Partial<Profile>) => {
        if (!saved.ready) return;
        setProfile({ ...profile, ...patch });
    };

    const toggleSkill = (tag: Tag) => {
        const has = profile.skills.includes(tag);
        update({ skills: has ? profile.skills.filter(item => item !== tag) : [...profile.skills, tag] });
    };

    const updateExp = (index: number, patch: Partial<{ what: string; years: string }>) => {
        const next = profile.exp.map((entry, position) => (position === index ? { ...entry, ...patch } : entry));
        update({ exp: next });
    };

    const addExp = () => update({ exp: [...profile.exp, { what: '', years: '' }] });
    const removeExp = (index: number) => update({ exp: profile.exp.filter((_, position) => position !== index) });

    const run = () => setResults(matchJobs(profile));
    const best = results?.filter(match => match.blockers.length === 0).slice(0, 6) ?? [];
    const blocked = results?.filter(match => match.blockers.length > 0 && match.score > 0).slice(0, 3) ?? [];

    return <>
        <Header
            title="بروفايلي"
            fact={profile.skills.length ? `${profile.skills.length} مهارة مختارة` : 'اكتب بياناتك'}
            intro="اكتب مؤهلك وخبرتك والمهارات اللي عندك، والتطبيق يرتّبلك الشغلانات اللي تناسبك ويقولك سبب الترشيح. البيانات بتتسجل على جهازك إنت بس."
        />

        <Group label="البيانات الأساسية" heading>
            <div className="shg-field">
                <TextField label="السن" value={profile.age} onChange={value => update({ age: value.replace(/[^0-9]/g, '') })} />
            </div>
            <ChoiceRow
                label="المؤهل"
                options={eduOptionList}
                value={profile.edu || 'none'}
                onChange={value => update({ edu: value })}
            />
            <div className="shg-field">
                <TextField label="التخصص أو القسم (اختياري)" value={profile.field} onChange={value => update({ field: value })} />
            </div>
            <ChoiceRow
                label="رخصة السواقة"
                options={[{ value: 'none', label: 'مفيش' }, { value: 'car', label: 'عادية' }, { value: 'pro', label: 'مهنية' }]}
                value={profile.license}
                onChange={value => update({ license: value as Profile['license'] })}
            />
            <ChoiceRow
                label="مستوى الإنجليزي"
                options={[{ value: 'weak', label: 'ضعيف' }, { value: 'ok', label: 'متوسط' }, { value: 'good', label: 'كويس' }]}
                value={profile.english}
                onChange={value => update({ english: value as Profile['english'] })}
            />
        </Group>

        <Group label="الخبرة" heading>
            <Paragraph>اكتب أي شغل اشتغلته أو أي حرفة اتعلمتها، حتى لو مش مسجلة في ورق. ده بيحدد الترشيحات أكتر من أي حاجة.</Paragraph>
            {profile.exp.map((entry, index) => (
                <div className="shg-card" key={index}>
                    <div className="shg-field">
                        <TextField label="الشغل أو المجال" value={entry.what} onChange={value => updateExp(index, { what: value })} />
                    </div>
                    <div className="shg-field">
                        <TextField label="المدة (مثال: سنة)" value={entry.years} onChange={value => updateExp(index, { years: value })} />
                    </div>
                    {profile.exp.length > 1 ? (
                        <button type="button" className="shg-chip" onClick={() => removeExp(index)}>امسح الخبرة دي</button>
                    ) : null}
                </div>
            ))}
            <button type="button" className="shg-chip" onClick={addExp}>+ زوّد خبرة تانية</button>
        </Group>

        <Group label="المهارات" heading>
            <Paragraph>اختار كل اللي بتعرفه، مش أحسن حاجة بس:</Paragraph>
            <div className="shg-chips">
                {skillOptions.map(option => (
                    <button
                        key={option.tag}
                        type="button"
                        className="shg-chip"
                        data-on={profile.skills.includes(option.tag)}
                        onClick={() => toggleSkill(option.tag)}
                    >
                        {option.label}
                    </button>
                ))}
            </div>
            <Caption>{profile.skills.length ? profile.skills.map(skillLabel).join('، ') : 'لسه مختارتش مهارات'}</Caption>
        </Group>

        <Group label="الشغل اللي بتحبه" heading>
            <ChoiceRow
                label="نوع الشغل المفضل"
                options={[
                    { value: 'any', label: 'مفيش تفضيل' },
                    { value: 'hands', label: 'بإيديّا' },
                    { value: 'office', label: 'مكتبي' },
                    { value: 'people', label: 'مع الناس' },
                    { value: 'field', label: 'ميداني' },
                ]}
                value={profile.prefer}
                onChange={value => update({ prefer: value as Profile['prefer'] })}
            />
            <ChoiceRow
                label="الوردية المناسبة"
                options={[
                    { value: 'any', label: 'أي وقت' },
                    { value: 'morning', label: 'صباحي' },
                    { value: 'evening', label: 'مسائي' },
                    { value: 'night', label: 'ليلي' },
                ]}
                value={profile.shift}
                onChange={value => update({ shift: value as Profile['shift'] })}
            />
        </Group>

        <button type="button" className="shg-btn" onClick={run}>وريني الشغل اللي يناسبني</button>
        <span className="shg-msg">{saved.message}</span>

        {results ? (
            <Group label="الترشيح" heading>
                <Paragraph>الترتيب ده تقريبي، مبني على اللي كتبته إنت. كل ترشيح جنبه السبب:</Paragraph>
                <div className="shg-list">
                    {best.map(match => (
                        <Link className="shg-card" to={`/jobs/${match.job.id}`} key={match.job.id}>
                            <div className="shg-row shg-spread">
                                <span className="shg-card-title">{match.job.name}</span>
                                <span className="shg-badge" data-tone="accent">{matchLabel(match.score, match.blockers.length)}</span>
                            </div>
                            <span className="shg-card-sub">{match.job.tagline}</span>
                            <ul className="shg-bullets">
                                {match.reasons.map((reason, index) => <li key={index}>{reason}</li>)}
                            </ul>
                        </Link>
                    ))}
                </div>
                {best.length === 0 ? <Caption>مفيش ترشيح واضح. زوّد مهارات أو خبرة، أو جرّب المساعد يسألك ويقولك إيه اللي يناسبك.</Caption> : null}
                {blocked.length ? <>
                    <Paragraph>شغلانات مناسبة ليك بس محتاجة حاجة الأول:</Paragraph>
                    <div className="shg-list">
                        {blocked.map(match => (
                            <Link className="shg-card" to={`/jobs/${match.job.id}`} key={match.job.id}>
                                <span className="shg-card-title">{match.job.name}</span>
                                <ul className="shg-bullets">
                                    {match.blockers.map((blocker, index) => <li key={index}>{blocker}</li>)}
                                </ul>
                            </Link>
                        ))}
                    </div>
                </> : null}
            </Group>
        ) : null}

        <Closing>بيانات البروفايل بتتسجل على جهازك إنت، ومش بتتبعت لأي حد. الترشيح تقريبي ومش قرار نهائي.</Closing>
    </>;
}