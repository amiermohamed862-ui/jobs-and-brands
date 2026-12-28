import React from 'react';
import { Link } from '@instinct/files';
import { jobs } from './data';
import { families } from './data/types';
import type { Job } from './data/types';

export function LookSwitcher({ look, onPick, message }: { look: string; onPick: (value: string) => void; message: string }) {
    const options = [
        { value: 'a', label: 'جرافيت وليموني' },
        { value: 'b', label: 'ساند وتركواز' },
        { value: 'c', label: 'كحلي وذهبي' },
    ];
    return <div className="shg-field">
        <span className="shg-label">شكل التطبيق</span>
        <div className="shg-chips">
            {options.map(option => (
                <button key={option.value} type="button" className="shg-chip" data-on={look === option.value} onClick={() => onPick(option.value)}>
                    {option.label}
                </button>
            ))}
        </div>
        <span className="shg-msg">الشكل بيغيّر الألوان بس، والمحتوى نفسه في التلاتة. {message}</span>
    </div>;
}

export function JobCard({ job, note }: { job: Job; note?: string }) {
    const family = families.find(item => item.id === job.family);
    return <Link className="shg-card" to={`/jobs/${job.id}`}>
        <div className="shg-row shg-spread">
            <span className="shg-glyph">{family?.glyph ?? 'ش'}</span>
            {job.common ? null : <span className="shg-badge">مش منتشرة</span>}
        </div>
        <span className="shg-card-title">{job.name}</span>
        <span className="shg-card-sub">{job.tagline}</span>
        {note ? <span className="shg-pay">{note}</span> : null}
    </Link>;
}

export function jobTaskCount(job: Job) {
    return job.phases.reduce((sum, phase) => sum + phase.tasks.length, 0);
}

export const totalTasks = jobs.reduce((sum, job) => sum + jobTaskCount(job), 0);