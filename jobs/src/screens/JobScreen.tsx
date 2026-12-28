import React from 'react';
import { Callout, Caption, Closing, Facts, Group, Header, Link, Paragraph, useParams } from '@instinct/files';
import { jobById, jobs } from '../data';
import { families } from '../data/types';
import { JobCard, jobTaskCount } from '../components';

const eduText = (edu: string) => {
    if (edu === 'none') return 'مفيش شرط مؤهل';
    if (edu === 'read') return 'يقرأ ويكتب';
    if (edu === 'prep') return 'إعدادية';
    if (edu === 'high') return 'ثانوية عامة';
    if (edu === 'diploma') return 'دبلوم فني';
    if (edu === 'institute') return 'معهد';
    return 'بكالوريوس';
};

export function JobScreen() {
    const params = useParams() as { id?: string };
    const job = jobById(params?.id ?? '') ?? jobs[0];
    const family = families.find(item => item.id === job.family);
    const related = job.related.map(id => jobById(id)).filter(Boolean);

    return <>
        <Header
            title={job.name}
            fact={`${jobTaskCount(job)} مهمة في ${job.phases.length} مراحل`}
            intro={job.summary}
        />
        <div className="shg-row" style={{ flexWrap: 'wrap', gap: 8 }}>
            <span className="shg-badge" data-tone="accent">{family?.name}</span>
            <span className="shg-badge">{job.common ? 'شغلانة منتشرة' : 'شغلانة مش منتشرة'}</span>
            <span className="shg-badge">{job.hours}</span>
        </div>

        <Group label="الملخص السريع" heading>
            <Facts items={[
                { label: 'المرتب', value: job.pay },
                { label: 'ساعات الشغل', value: job.hours },
                { label: 'المؤهل', value: eduText(job.req.edu) },
                { label: 'الخبرة', value: job.req.exp ?? 'مش لازم خبرة' },
                { label: 'الطلب في السوق', value: job.demand },
            ]} />
            <Callout title="المرتب رقم تقريبي" tone="note">
                الأرقام دي من السوق المصري وبتختلف من مكان لمكان، ومن مدينة لمدينة، ومن سنة لسنة. المبلغ النهائي بيتفق عليه في الإنترفيو.
            </Callout>
        </Group>

        <Group label="يوم الشغل" heading>
            <Paragraph>ده شكل اليوم من أول ما توصل لآخر ما تمشي، بالوقت التقريبي:</Paragraph>
            <div className="shg-timeline">
                {job.shift.map((step, index) => (
                    <div className="shg-tl-item" key={index}>
                        <div className="shg-time">{step.time}</div>
                        <div className="shg-tl-text">{step.text}</div>
                    </div>
                ))}
            </div>
        </Group>

        <Group label="المهام كلها" heading>
            <Paragraph>كل مرحلة فيها مهامها بالتفصيل. دي المهام اللي بتتعمل فعلاً في الشغلانة، مش وصف عام:</Paragraph>
            <div className="shg-list">
                {job.phases.map(phase => (
                    <div className="shg-card shg-phase" key={phase.label}>
                        <span className="shg-phase-label">{phase.label}</span>
                        {phase.tasks.map((task, index) => (
                            <div className="shg-task" key={index}>
                                <span className="shg-task-n">{index + 1}</span>
                                <span>{task}</span>
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </Group>

        <Group label="حاجات محدش بيقولها" heading>
            <div className="shg-bullets">
                {(job.insider ?? []).map((item, index) => <div key={index} className="shg-task"><span className="shg-task-n">•</span><span>{item}</span></div>)}
            </div>
        </Group>

        <Group label="أخطاء شائعة" heading>
            <div className="shg-bullets">
                {(job.mistakes ?? []).map((item, index) => <div key={index} className="shg-task"><span className="shg-task-n">•</span><span>{item}</span></div>)}
            </div>
        </Group>

        <Group label="الأدوات" heading>
            <div className="shg-chips">
                {job.tools.map(tool => <span className="shg-chip" key={tool}>{tool}</span>)}
            </div>
        </Group>

        <Group label="المهارات اللي بتفرق" heading>
            <div className="shg-chips">
                {job.skills.map(skill => <span className="shg-chip" key={skill}>{skill}</span>)}
            </div>
        </Group>

        <Group label="أصعب حاجة في الشغلانة" heading>
            <Callout title="اعرفها قبل ما تبدأ" tone="warning">
                <ul className="shg-bullets">
                    {job.hard.map((item, index) => <li key={index}>{item}</li>)}
                </ul>
            </Callout>
        </Group>

        <Group label="طريق الترقية" heading>
            <div className="shg-bullets">
                {job.career.map((item, index) => <div key={index} className="shg-task"><span className="shg-task-n">{index + 1}</span><span>{item}</span></div>)}
            </div>
        </Group>

        <Group label="إزاي تبدأ" heading>
            <div className="shg-bullets">
                {job.start.map((item, index) => <div key={index} className="shg-task"><span className="shg-task-n">{index + 1}</span><span>{item}</span></div>)}
            </div>
        </Group>

        {related.length ? <Group label="شغلانات قريبة" heading>
            <div className="shg-list">
                {related.map(item => item ? <JobCard key={item.id} job={item} /> : null)}
            </div>
        </Group> : null}

        <div className="shg-row" style={{ gap: 10, flexWrap: 'wrap' }}>
            <Link className="shg-btn" to="/jobs">كل الشغلانات</Link>
            <Link className="shg-btn" data-variant="ghost" to="/assistant">اسأل المساعد</Link>
            <Link className="shg-btn" data-variant="ghost" to="/profile">شوف الشغل اللي يناسبك</Link>
        </div>

        <Closing>المهام مكتوبة من طبيعة الشغل في السوق المصري، والمرتب رقم تقريبي.</Closing>
    </>;
}