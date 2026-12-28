import React, { useState } from 'react';
import { Caption, Closing, Group, Header, Link, Paragraph, TextField } from '@instinct/files';
import { jobs, searchJobs } from '../data';
import { families } from '../data/types';
import { JobCard, LookSwitcher, totalTasks } from '../components';

export function Home({ look, setLook, savedMessage }: { look: string; setLook: (value: string) => void; savedMessage: string }) {
    const [query, setQuery] = useState('');
    const results = query.trim() ? searchJobs(query).slice(0, 5) : [];
    const uncommon = jobs.filter(job => !job.common);

    return <>
        <Header
            title="كل شغل تقدر تشتغله"
            fact={`${jobs.length} شغلانة، ${totalTasks} مهمة مكتوبة بالتفصيل`}
            intro="الموسوعة دي بتقولك كل شغلانة فيها إيه بالظبط: المهام كلها من أول اليوم لآخره، والحاجات الصغيرة اللي محدش بيقولها في الوصف الرسمي. وفي بروفايل بيقولك إيه اللي يناسب مؤهلك وخبرتك، ومساعد تجاوبه على أي سؤال."
        />

        <div className="shg-hero">
            <div className="shg-hero-stat">
                <span><b>{jobs.length}</b>شغلانة</span>
                <span><b>{totalTasks}</b>مهمة مفصّلة</span>
                <span><b>{uncommon.length}</b>شغلانة مش منتشرة</span>
                <span><b>{families.length}</b>مجال</span>
            </div>
            <Paragraph>اكتب اسم شغلانة أو حرفة، أو ابدأ من بروفايلك عشان تعرف إيه اللي يناسبك.</Paragraph>
        </div>

        <Group label="دوّر بسرعة" heading>
            <div className="shg-field">
                <TextField label="اسم الشغلانة أو الحرفة" value={query} onChange={setQuery} />
            </div>
            {query.trim() ? (
                results.length ? (
                    <div className="shg-list">
                        {results.map(job => <JobCard key={job.id} job={job} />)}
                        <Link className="shg-btn" data-variant="ghost" to="/jobs">شوف نتايج البحث كلها</Link>
                    </div>
                ) : (
                    <Caption>مفيش شغلانة بالاسم ده. جرّب كلمة أبسط زي «سواق» أو «مطبخ»، أو اسأل المساعد.</Caption>
                )
            ) : (
                <Caption>أمثلة: ويتر، كهربائي، كول سنتر، فني مصاعد، داتا إنتري.</Caption>
            )}
        </Group>

        <Group label="ابدأ من هنا" heading>
            <div className="shg-grid">
                <Link className="shg-card" to="/profile">
                    <span className="shg-glyph">ب</span>
                    <span className="shg-card-title">بروفايلي</span>
                    <span className="shg-card-sub">اكتب مؤهلك وخبرتك والمهارات، والتطبيق يقولك الشغل اللي يناسبك وليه.</span>
                </Link>
                <Link className="shg-card" to="/assistant">
                    <span className="shg-glyph">م</span>
                    <span className="shg-card-title">المساعد</span>
                    <span className="shg-card-sub">اسأل عن أي شغلانة: مهامها، مرتبها، شروطها، وإزاي تبدأ.</span>
                </Link>
                <Link className="shg-card" to="/jobs">
                    <span className="shg-glyph">ش</span>
                    <span className="shg-card-title">كل الشغلانات</span>
                    <span className="shg-card-sub">الموسوعة كاملة، مقسّمة على مجالات، وفيها بحث.</span>
                </Link>
            </div>
        </Group>

        <Group label="المجالات" heading>
            <div className="shg-grid">
                {families.map(family => (
                    <Link key={family.id} className="shg-card" to="/jobs">
                        <div className="shg-row shg-spread">
                            <span className="shg-glyph">{family.glyph}</span>
                            <span className="shg-badge">{jobs.filter(job => job.family === family.id).length}</span>
                        </div>
                        <span className="shg-card-title">{family.name}</span>
                        <span className="shg-card-sub">{family.hint}</span>
                    </Link>
                ))}
            </div>
        </Group>

        <Group label="شغلانات مش منتشرة" heading>
            <Paragraph>شغلانات مطلوبة وفنيينها قليلين، وكل واحدة فيهم مكتوبة بنفس التفصيل:</Paragraph>
            <div className="shg-list">
                {uncommon.slice(0, 5).map(job => <JobCard key={job.id} job={job} />)}
            </div>
        </Group>

        <Group label="الشكل" heading>
            <LookSwitcher look={look} onPick={setLook} message={savedMessage} />
        </Group>

        <Closing>
            {jobs.length} شغلانة و{totalTasks} مهمة. المرتبات أرقام تقريبية من السوق المصري، والتفاصيل بتتكتب شغلانة شغلانة؛ اللي ناقصها تفاصيل بنقول عليه.
        </Closing>
    </>;
}