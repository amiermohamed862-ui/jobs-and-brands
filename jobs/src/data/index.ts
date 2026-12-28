import { jobs as base } from './jobs';
import { extras } from './extras';
import type { Job } from './types';

export const jobs: Job[] = base.map(job => ({ ...job, ...(extras[job.id] ?? {}) }));

export const jobById = (id: string) => jobs.find(job => job.id === id);

export function normalize(text: string): string {
    return text
        .toLowerCase()
        .replace(/[\u064B-\u0652\u0670]/g, '')
        .replace(/[أإآٱ]/g, 'ا')
        .replace(/ى/g, 'ي')
        .replace(/ة/g, 'ه')
        .replace(/ؤ/g, 'و')
        .replace(/ئ/g, 'ي')
        .replace(/[^\p{L}\p{N}\s]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

export function searchJobs(query: string): Job[] {
    const q = normalize(query);
    if (!q) return jobs;
    const words = q.split(' ').filter(word => word.length > 1);
    const scored = jobs.map(job => {
        const haystack = normalize(
            [job.name, ...job.aliases, job.family, job.tagline, ...job.tools, ...job.skills, ...job.tags].join(' ')
        );
        let score = 0;
        if (normalize(job.name).includes(q)) score += 12;
        for (const alias of job.aliases) {
            if (normalize(alias).includes(q)) score += 10;
        }
        for (const word of words) {
            if (haystack.includes(word)) score += 2;
        }
        return { job, score };
    });
    return scored
        .filter(entry => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .map(entry => entry.job);
}