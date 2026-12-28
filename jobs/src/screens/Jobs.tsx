import React, { useState } from 'react';
import { Caption, Closing, Group, Header, TextField } from '@instinct/files';
import { jobs, searchJobs } from '../data';
import { families } from '../data/types';
import type { FamilyId } from '../data/types';
import { JobCard, jobTaskCount } from '../components';

export function Jobs() {
    const [query, setQuery] = useState('');
    const [family, setFamily] = useState<FamilyId | 'all'>('all');

    const searched = query.trim() ? searchJobs(query) : jobs;
    const list = family === 'all' ? searched : searched.filter(job => job.family === family);

    return <>
        <Header title="كل الشغلانات" fact={`${jobs.length} شغلانة`} intro="اختار مجال أو اكتب اسم شغلانة. كل شغلانة فيها مهامها كلها، مواعيدها، أدواتها، وشروطها." />
        <Group label="بحث وفلتر" heading>
            <div className="shg-field">
                <TextField label="اكتب اسم شغلانة أو حرفة" value={query} onChange={setQuery} />
            </div>
            <div className="shg-chips">
                <button type="button" className="shg-chip" data-on={family === 'all'} onClick={() => setFamily('all')}>كل المجالات</button>
                {families.map(item => (
                    <button key={item.id} type="button" className="shg-chip" data-on={family === item.id} onClick={() => setFamily(item.id)}>{item.name}</button>
                ))}
            </div>
            <Caption>{list.length} شغلانة معروضة</Caption>
        </Group>
        <div className="shg-list">
            {list.map(job => <JobCard key={job.id} job={job} note={`${jobTaskCount(job)} مهمة مفصّلة`} />)}
        </div>
        {list.length === 0 ? <Caption>مفيش شغلانة بالاسم ده في الموسوعة. جرّب كلمة تانية أو اسأل المساعد.</Caption> : null}
        <Closing>الموسوعة بتتوسّع شغلانة شغلانة، والتفاصيل بتتكتب كاملة مش مختصرة.</Closing>
    </>;
}