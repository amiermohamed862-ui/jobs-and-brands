export type Tag =
    | 'hands' | 'people' | 'sales' | 'numbers' | 'office' | 'drive' | 'tech'
    | 'care' | 'creative' | 'physical' | 'night' | 'food' | 'machine' | 'health'
    | 'team' | 'alone' | 'english' | 'detail';

export type EduLevel = 'none' | 'read' | 'prep' | 'high' | 'diploma' | 'institute' | 'degree';

export type FamilyId =
    | 'restaurants' | 'sales' | 'craft' | 'logistics' | 'tech'
    | 'office' | 'health' | 'teach' | 'services' | 'factory';

export type Job = {
    id: string;
    name: string;
    aliases: string[];
    family: FamilyId;
    tagline: string;
    summary: string;
    common: boolean;
    shift: { time: string; text: string }[];
    phases: { label: string; tasks: string[] }[];
    tools: string[];
    skills: string[];
    hard: string[];
    req: { edu: EduLevel; license?: 'none' | 'car' | 'pro'; minAge?: number; english?: 'none' | 'basic' | 'good'; exp?: string };
    pay: string;
    hours: string;
    demand: string;
    career: string[];
    start: string[];
    tags: Tag[];
    related: string[];
};

export type Family = { id: FamilyId; name: string; glyph: string; hint: string };

export const families: Family[] = [
    { id: 'restaurants', name: 'مطاعم وكافيهات', glyph: 'م', hint: 'خدمة، مطبخ، كاشير' },
    { id: 'sales', name: 'بيع وتواصل', glyph: 'ب', hint: 'محلات، مبيعات، كول سنتر' },
    { id: 'craft', name: 'صيانة وحرف', glyph: 'ح', hint: 'كهربا، سباكة، تكييف، ورش' },
    { id: 'logistics', name: 'نقل ومخازن', glyph: 'ن', hint: 'سواقة، مخازن، شحن' },
    { id: 'tech', name: 'تقنية', glyph: 'ت', hint: 'موبايل، شبكات، تصميم، محتوى' },
    { id: 'office', name: 'مكتب وإدارة', glyph: 'إ', hint: 'سكرتارية، حسابات، مشتريات' },
    { id: 'health', name: 'صحة', glyph: 'ص', hint: 'صيدلية، تمريض، معمل' },
    { id: 'teach', name: 'تعليم ورعاية', glyph: 'ع', hint: 'دروس، أطفال، جيم' },
    { id: 'services', name: 'خدمات', glyph: 'خ', hint: 'أمن، نظافة، حلاقة، إيفنت' },
    { id: 'factory', name: 'مصانع', glyph: 'ف', hint: 'خط إنتاج، لحام، خراطة' },
];

export const eduLabels: Record<EduLevel, string> = {
    none: 'مفيش شرط مؤهل',
    read: 'يقرأ ويكتب',
    prep: 'إعدادية',
    high: 'ثانوية عامة',
    diploma: 'دبلوم فني',
    institute: 'معهد',
    degree: 'بكالوريوس',
};

export const eduOrder: EduLevel[] = ['none', 'read', 'prep', 'high', 'diploma', 'institute', 'degree'];