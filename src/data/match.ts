import type { EduLevel, Job, Tag } from './types';
import { eduOrder } from './types';
import { jobs } from './index';

export type Profile = {
    age: string;
    edu: EduLevel | '';
    field: string;
    exp: { what: string; years: string }[];
    skills: Tag[];
    license: 'none' | 'car' | 'pro';
    english: 'weak' | 'ok' | 'good';
    prefer: 'any' | 'hands' | 'office' | 'people' | 'field';
    shift: 'any' | 'morning' | 'evening' | 'night';
};

export const emptyProfile: Profile = {
    age: '',
    edu: '',
    field: '',
    exp: [{ what: '', years: '' }],
    skills: [],
    license: 'none',
    english: 'ok',
    prefer: 'any',
    shift: 'any',
};

export const skillOptions: { tag: Tag; label: string }[] = [
    { tag: 'hands', label: 'شغل بإيديّا' },
    { tag: 'people', label: 'كلام مع الناس' },
    { tag: 'sales', label: 'بيع وإقناع' },
    { tag: 'numbers', label: 'أرقام وحساب' },
    { tag: 'office', label: 'كمبيوتر وإكسل' },
    { tag: 'tech', label: 'كهربا وصيانة' },
    { tag: 'drive', label: 'سواقة ورخصة' },
    { tag: 'care', label: 'رعاية أطفال أو مرضى' },
    { tag: 'creative', label: 'تصميم أو مونتاج' },
    { tag: 'physical', label: 'مجهود بدني' },
    { tag: 'food', label: 'مطبخ وأكل' },
    { tag: 'machine', label: 'تشغيل ماكينات' },
    { tag: 'health', label: 'مجال طبي' },
    { tag: 'english', label: 'إنجليزي' },
    { tag: 'detail', label: 'تركيز في التفاصيل' },
    { tag: 'team', label: 'شغل في فريق' },
];

export const skillLabel = (tag: Tag) => skillOptions.find(option => option.tag === tag)?.label ?? tag;

export const eduOptionList: { value: EduLevel; label: string }[] = [
    { value: 'none', label: 'مفيش' },
    { value: 'read', label: 'يقرأ ويكتب' },
    { value: 'prep', label: 'إعدادية' },
    { value: 'high', label: 'ثانوية' },
    { value: 'diploma', label: 'دبلوم فني' },
    { value: 'institute', label: 'معهد' },
    { value: 'degree', label: 'بكالوريوس' },
];

export type Match = { job: Job; score: number; reasons: string[]; blockers: string[] };

export function matchJobs(profile: Profile): Match[] {
    const age = Number(profile.age);
    const eduRank = profile.edu ? eduOrder.indexOf(profile.edu) : -1;
    const results: Match[] = jobs.map(job => {
        let score = 0;
        const reasons: string[] = [];
        const blockers: string[] = [];

        for (const tag of profile.skills) {
            if (job.tags.includes(tag)) {
                score += 3;
                reasons.push(`بتعرف ${skillLabel(tag)} ودي حاجة أساسية في الشغلانة`);
            }
        }

        if (profile.prefer !== 'any') {
            const preferTags: Record<string, Tag[]> = {
                hands: ['hands', 'tech', 'machine'],
                office: ['office', 'numbers', 'english'],
                people: ['people', 'sales', 'care'],
                field: ['physical', 'drive', 'food'],
            };
            if (preferTags[profile.prefer].some(tag => job.tags.includes(tag))) {
                score += 3;
                reasons.push('نوع الشغل ده قريب من اللي إنت عايزه');
            }
        }

        for (const entry of profile.exp) {
            const what = entry.what.trim();
            if (what.length < 3) continue;
            const haystack = [job.name, ...job.aliases, job.family, job.tagline].join(' ');
            if (haystack.includes(what) || what.includes(job.name)) {
                score += 4;
                reasons.push(`عندك خبرة في ${what} وده بيدخلك الشغلانة على طول`);
                break;
            }
        }

        if (job.req.license === 'pro' && profile.license !== 'pro') {
            blockers.push('محتاج رخصة مهنية (درجة أولى أو ثانية)');
        }
        if (job.req.license === 'car' && profile.license === 'none') {
            blockers.push('محتاج رخصة سواقة');
        }

        const needRank = eduOrder.indexOf(job.req.edu);
        if (needRank > 2 && eduRank >= 0 && eduRank < needRank) {
            blockers.push(`محتاج مؤهل ${job.req.edu === 'degree' ? 'بكالوريوس' : 'دبلوم فني أو أعلى'}`);
        }

        if (job.req.english === 'good' && profile.english === 'weak') {
            blockers.push('محتاج إنجليزي كويس، وده بياخد تدريب شهرين لـ تلاتة');
        }

        if (job.req.minAge && age > 0 && age < job.req.minAge) {
            blockers.push(`السن المطلوب من ${job.req.minAge} سنة`);
        }

        if (profile.shift === 'night' && job.tags.includes('night')) score += 1;
        if (profile.shift === 'morning' && job.tags.includes('night')) score -= 1;

        if (reasons.length === 0 && blockers.length === 0) {
            reasons.push('مفيش حاجة مشتركة واضحة، بس ممكن تجربها لو حابب');
        }

        return { job, score, reasons: reasons.slice(0, 3), blockers };
    });

    return results.sort((a, b) => b.score - a.score);
}

export function matchLabel(score: number, blockers: number): string {
    if (blockers > 0) return 'محتاج حاجة الأول';
    if (score >= 8) return 'مناسب جدًا';
    if (score >= 5) return 'مناسب';
    if (score >= 2) return 'ممكن تجربه';
    return 'بعيد عن خبرتك';
}