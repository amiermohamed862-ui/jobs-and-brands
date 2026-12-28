import { jobs, normalize } from './index';
import type { Job } from './types';

export type Answer = {
    text: string;
    bullets: string[];
    jobId?: string;
    jobName?: string;
    suggestions: string[];
    honest?: string;
};

const has = (text: string, words: string[]) => words.some(word => text.includes(word));

const intents = {
    tasks: ['بيعمل ايه', 'بيعمل ايه', 'مهام', 'مهمته', 'مسؤوليات', 'شغل ايه', 'بيفضل', 'يومه', 'بيفعل ايه', 'بشتغل ايه', 'شغلته'],
    pay: ['مرتب', 'كام', 'بياخد', 'راتب', 'فلوس', 'دخل', 'بيقبض', 'اجر'],
    req: ['مؤهل', 'محتاج', 'شروط', 'خبره', 'خبرة', 'سن', 'رخصه', 'رخصة', 'مطلوب', 'ازاي اقدم', 'اقدم'],
    start: ['ابدأ', 'ابدا', 'ازاي', 'ازاى', 'طريقه', 'اتعلم', 'دخل الشغلانة', 'ابتدائي'],
    career: ['ترقي', 'بعد كده', 'مستقبل', 'اقدم منها', 'بيوصل', 'كارير'],
    hard: ['صعب', 'تعب', 'مشكله', 'عيوب', 'سلبيات', 'وحش'],
    tools: ['ادوات', 'معدات', 'بيستخدم', 'برامج'],
    insider: ['محدش بيقول', 'نصايح', 'اسرار', 'خبره يقولها', 'نصيحه'],
    mistakes: ['اخطاء', 'غلط', 'غلطات', 'يتجنب'],
    hours: ['ساعات', 'شيفت', 'مواعيد', 'وقت الشغل'],
};

function intentOf(text: string): keyof typeof intents | 'all' {
    for (const key of Object.keys(intents) as (keyof typeof intents)[]) {
        if (has(text, intents[key])) return key;
    }
    return 'all';
}

function findJob(text: string): Job | undefined {
    let best: { job: Job; length: number } | undefined;
    for (const job of jobs) {
        const names = [job.name, ...job.aliases].map(normalize);
        for (const name of names) {
            if (name.length > 2 && text.includes(name)) {
                if (!best || name.length > best.length) best = { job, length: name.length };
            }
        }
    }
    return best?.job;
}

const familyWords: { key: string; words: string[] }[] = [
    { key: 'restaurants', words: ['مطاعم', 'كافيه', 'مطبخ', 'صاله', 'اكل'] },
    { key: 'sales', words: ['بيع', 'محل', 'مبيعات', 'كول سنتر', 'استقبال'] },
    { key: 'craft', words: ['صيانه', 'حرفه', 'ورشه', 'فني'] },
    { key: 'logistics', words: ['سواقه', 'نقل', 'مخزن', 'شحن', 'دليفري'] },
    { key: 'tech', words: ['تقنيه', 'كمبيوتر', 'تصميم', 'مونتاج', 'موبايل'] },
    { key: 'office', words: ['مكتب', 'اداره', 'حسابات', 'سكرتير'] },
    { key: 'health', words: ['صحه', 'طب', 'مستشفي', 'صيدليه', 'تمريض'] },
    { key: 'teach', words: ['تعليم', 'دروس', 'اطفال', 'جيم'] },
    { key: 'services', words: ['امن', 'نظافه', 'حلاق', 'فعاليات'] },
    { key: 'factory', words: ['مصنع', 'انتاج', 'خط', 'خبز', 'لحوم'] },
];

const suggestFor = (job: Job) => [
    `إيه مهام ${job.name} كلها؟`,
    `مرتب ${job.name} كام؟`,
    `محتاج إيه عشان أشتغل ${job.name}؟`,
    `أبدأ ${job.name} إزاي؟`,
];

export function ask(raw: string): Answer {
    const text = normalize(raw);
    if (!text) {
        return { text: 'اكتب سؤالك وأنا أجاوب من الموسوعة.', bullets: [], suggestions: ['إيه مهام الويتر؟', 'مرتب فني التكييف كام؟', 'شغل مش منتشر إيه؟'] };
    }

    if (has(text, ['ازيك', 'اهلا', 'هاي', 'صباح', 'مساء', 'سلام'])) {
        return {
            text: 'أهلاً. أنا مساعد شغلانة. اسألني عن أي شغلانة في الموسوعة: مهامها، مرتبها، شروطها، وإزاي تبدأ فيها.',
            bullets: [],
            suggestions: ['إيه مهام الويتر كلها؟', 'مرتب الكول سنتر كام؟', 'شغل مش منتشر إيه؟'],
        };
    }

    if (has(text, ['مش منتشر', 'مش منتشره', 'غريب', 'مش معروف', 'قليل', 'نادر', 'مش مشهور'])) {
        const uncommon = jobs.filter(job => !job.common);
        return {
            text: `في الموسوعة ${uncommon.length} شغلانة مش منتشرة، ونفس التفصيل بالظبط زي المشهورة:`,
            bullets: uncommon.map(job => `${job.name}: ${job.tagline}`),
            suggestions: uncommon.slice(0, 3).map(job => `إيه مهام ${job.name}؟`),
        };
    }

    const job = findJob(text);
    if (job) {
        const intent = intentOf(text);
        if (intent === 'tasks') {
            const total = job.phases.reduce((sum, phase) => sum + phase.tasks.length, 0);
            return {
                text: `${job.name}: ${total} مهمة موزعة على ${job.phases.length} مراحل. دي أهمها، والتفصيل الكامل في صفحة الشغلانة:`,
                bullets: job.phases.flatMap(phase => [
                    `— ${phase.label} —`,
                    ...phase.tasks.slice(0, 4),
                ]),
                jobId: job.id,
                jobName: job.name,
                suggestions: suggestFor(job),
            };
        }
        if (intent === 'pay') {
            return {
                text: `مرتب ${job.name}: ${job.pay}`,
                bullets: [`ساعات الشغل: ${job.hours}`, `الطلب في السوق: ${job.demand}`],
                jobId: job.id,
                jobName: job.name,
                suggestions: suggestFor(job),
                honest: 'الأرقام تقريبية من السوق، والمرتب النهائي بيتفق عليه مع صاحب العمل.',
            };
        }
        if (intent === 'req') {
            const parts: string[] = [];
            parts.push(`المؤهل: ${job.req.edu === 'none' ? 'مفيش شرط' : job.req.edu === 'degree' ? 'بكالوريوس' : job.req.edu === 'diploma' ? 'دبلوم فني' : job.req.edu === 'high' ? 'ثانوية عامة' : job.req.edu === 'prep' ? 'إعدادية' : 'يقرأ ويكتب'}`);
            if (job.req.minAge) parts.push(`السن: من ${job.req.minAge} سنة`);
            if (job.req.license === 'pro') parts.push('محتاج رخصة مهنية');
            if (job.req.license === 'car') parts.push('محتاج رخصة سواقة');
            if (job.req.english === 'good') parts.push('إنجليزي كويس');
            parts.push(`الخبرة: ${job.req.exp ?? 'مش لازم'}`);
            return {
                text: `شروط ${job.name}:`,
                bullets: parts,
                jobId: job.id,
                jobName: job.name,
                suggestions: suggestFor(job),
            };
        }
        if (intent === 'start') {
            return {
                text: `إزاي تبدأ في ${job.name}:`,
                bullets: job.start,
                jobId: job.id,
                jobName: job.name,
                suggestions: suggestFor(job),
            };
        }
        if (intent === 'career') {
            return {
                text: `طريق الترقية في ${job.name}:`,
                bullets: job.career,
                jobId: job.id,
                jobName: job.name,
                suggestions: suggestFor(job),
            };
        }
        if (intent === 'hard') {
            return {
                text: `أصعب حاجة في ${job.name}:`,
                bullets: job.hard,
                jobId: job.id,
                jobName: job.name,
                suggestions: suggestFor(job),
            };
        }
        if (intent === 'tools') {
            return {
                text: `أدوات ${job.name}:`,
                bullets: job.tools,
                jobId: job.id,
                jobName: job.name,
                suggestions: suggestFor(job),
            };
        }
        if (intent === 'insider') {
            return {
                text: `حاجات في ${job.name} محدش بيقولها في الوصف الرسمي:`,
                bullets: job.insider ?? ['الشغلانة دي لسه محتاجة تفاصيل زيادة في الموسوعة.'],
                jobId: job.id,
                jobName: job.name,
                suggestions: suggestFor(job),
            };
        }
        if (intent === 'mistakes') {
            return {
                text: `أخطاء شائعة في ${job.name}:`,
                bullets: job.mistakes ?? ['الشغلانة دي لسه محتاجة تفاصيل زيادة في الموسوعة.'],
                jobId: job.id,
                jobName: job.name,
                suggestions: suggestFor(job),
            };
        }
        if (intent === 'hours') {
            return {
                text: `مواعيد ${job.name}: ${job.hours}`,
                bullets: job.shift.map(step => `${step.time}: ${step.text}`),
                jobId: job.id,
                jobName: job.name,
                suggestions: suggestFor(job),
            };
        }
        return {
            text: `${job.name}: ${job.tagline}. ${job.summary}`,
            bullets: [
                `المهام: ${job.phases.reduce((sum, phase) => sum + phase.tasks.length, 0)} مهمة في ${job.phases.length} مراحل`,
                `المرتب: ${job.pay}`,
                `الشروط: ${job.req.exp ?? 'مش لازم خبرة'}`,
                `الترقي: ${job.career[0]}`,
            ],
            jobId: job.id,
            jobName: job.name,
            suggestions: suggestFor(job),
        };
    }

    for (const family of familyWords) {
        if (has(text, family.words)) {
            const list = jobs.filter(job => job.family === family.key);
            if (list.length) {
                return {
                    text: `في الموسوعة ${list.length} شغلانة في المجال ده:`,
                    bullets: list.map(job => `${job.name}: ${job.tagline}`),
                    suggestions: list.slice(0, 3).map(job => `إيه مهام ${job.name}؟`),
                };
            }
        }
    }

    const words = text.split(' ').filter(word => word.length > 3);
    const hits = jobs
        .map(job => {
            const body = normalize([...job.phases.flatMap(phase => phase.tasks), ...job.tools, ...job.skills].join(' '));
            const score = words.filter(word => body.includes(word)).length;
            return { job, score };
        })
        .filter(entry => entry.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3);

    if (hits.length) {
        return {
            text: 'الشغلانة دي مش في الموسوعة بالاسم ده، بس دي أقرب شغلانات ليها:',
            bullets: hits.map(entry => `${entry.job.name}: ${entry.job.tagline}`),
            suggestions: hits.map(entry => `إيه مهام ${entry.job.name}؟`),
            honest: 'لو الشغلانة مش موجودة، قولّي اسمها وأنا أضيفها بالتفصيل.',
        };
    }

    return {
        text: `الشغلانة دي مش موجودة في الموسوعة لسه (${jobs.length} شغلانة لحد دلوقتي). وعشان تعرف أي شغلانة جديدة، دي ٧ أسئلة بتكشف مهامها كلها:`,
        bullets: [
            'مين بيشتغل معاك، وإنت مسؤول عن إيه بالظبط؟',
            'إيه أول حاجة بتعملها في اليوم وآخر حاجة؟',
            'إيه المهارة اللي من غيرها مش هتقدر تشتغل؟',
            'إيه الأدوات أو البرامج اللي بتستخدمها؟',
            'إيه أصعب جزء في الشغلانة؟',
            'إيه اللي بيتقاس عليه نجاحك (رقم، شكاوى، مبيعات)؟',
            'إيه الطريق للترقي من الشغلانة دي؟',
        ],
        suggestions: ['شغل مش منتشر إيه؟', 'إيه مهام الويتر كلها؟', 'مرتب الكاشير كام؟'],
        honest: 'المساعد بيجاوب من الموسوعة اللي جوه التطبيق بس، مش من الإنترنت.',
    };
}