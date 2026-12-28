import { read, write, uid } from '../store';

export type Category = 'ملابس' | 'عطور' | 'مطاعم' | 'منتجات' | 'أحذية' | 'كافيهات';
export const categories: Category[] = ['ملابس', 'عطور', 'مطاعم', 'منتجات', 'أحذية', 'كافيهات'];

export type Stage = 'فكرة' | 'نموذج' | 'جاهز';
export const stages: Stage[] = ['فكرة', 'نموذج', 'جاهز'];

export type Brand = {
  id: string;
  name: string;
  category: Category;
  gov: string;
  area: string;
  stage: Stage;
  ownerName: string;
  ownerExp: string;
  teaser: string;
  percent: number;
  palette: [string, string, string];
  items: { name: string; price: number }[];
  scenarios: { low: number; mid: number; high: number };
  unit: { price: number; cost: number };
  fixed: number;
  regNo: string;
  registeredAt: string;
  mine?: boolean;
};

export type ReqStatus = 'pending' | 'approved' | 'rejected';
export type BrandRequest = {
  id: string;
  brandId: string;
  kind: 'شراكة' | 'خد الفكرة';
  investorName: string;
  investorLine: string;
  investorFrom: string;
  investorRating: number;
  percent: number;
  at: string;
  status: ReqStatus;
  reason?: string;
};

export type LogRow = { id: string; brandId: string; who: string; what: string; at: string };
export type Msg = { id: string; brandId: string; from: 'me' | 'them'; text: string; at: string };

export const govs: Record<string, string[]> = {
  'القاهرة': ['المعادي', 'مدينة نصر', 'مصر الجديدة', 'وسط البلد'],
  'الجيزة': ['الدقي', 'المهندسين', 'الشيخ زايد', '٦ أكتوبر'],
  'الإسكندرية': ['سموحة', 'سيدي جابر', 'العجمي'],
};

const paletteByCategory: Record<Category, [string, string, string]> = {
  'كافيهات': ['#7A4A2B', '#E8CBA8', '#231A14'],
  'ملابس': ['#1F3A5F', '#E9E4D6', '#C9A227'],
  'عطور': ['#4B2E6B', '#E4D4F2', '#C9A227'],
  'مطاعم': ['#8C2F1D', '#F2D7A0', '#1B1B1B'],
  'منتجات': ['#2E5D4B', '#EDE7D6', '#B5651D'],
  'أحذية': ['#2A2A2E', '#D9D2C5', '#FF4D1C'],
};

export const paletteFor = (c: Category) => paletteByCategory[c] ?? ['#2A2A2E', '#EFE9DC', '#FF4D1C'];

const seeds: Brand[] = [
  {
    id: 'b-hara', name: 'قهوة الحارة', category: 'كافيهات', gov: 'الجيزة', area: 'الدقي', stage: 'فكرة',
    ownerName: 'محمود سامي', ownerExp: '٤ سنين باريستا ومسؤول شيفت في كافيهين',
    teaser: 'كافيه صغير على قد الحارة، بيبيع قهوة سريعة لطلبة وناس الشغل في نص اليوم، من غير ما يطلب منك تقعد ساعتين.',
    percent: 18,
    palette: paletteByCategory['كافيهات'],
    items: [{ name: 'كوباية قهوة سادة', price: 25 }, { name: 'آيس لاتيه', price: 45 }, { name: 'ساندويتش فطار', price: 40 }],
    scenarios: { low: 18000, mid: 32000, high: 55000 },
    unit: { price: 35, cost: 13 }, fixed: 22000, regNo: 'BR-24-1042', registeredAt: '١٤ ديسمبر',
  },
  {
    id: 'b-kottan', name: 'كُتّان', category: 'ملابس', gov: 'القاهرة', area: 'المعادي', stage: 'نموذج',
    ownerName: 'سلمى فؤاد', ownerExp: '٣ سنين تصميم ملابس، وباعت أول كوليكشن أونلاين',
    teaser: 'قمصان كتان بسيطة بتتفصل في مصر، على مقاس الشباب اللي بيحب اللبس الهادي من غير لوجو كبير.',
    percent: 15,
    palette: paletteByCategory['ملابس'],
    items: [{ name: 'قميص كتان', price: 850 }, { name: 'تيشيرت قطن', price: 350 }, { name: 'بنطلون واسع', price: 700 }],
    scenarios: { low: 24000, mid: 46000, high: 78000 },
    unit: { price: 650, cost: 280 }, fixed: 31000, regNo: 'BR-24-1077', registeredAt: '١٦ ديسمبر',
  },
  {
    id: 'b-mesk', name: 'مسك الغيط', category: 'عطور', gov: 'الجيزة', area: 'الشيخ زايد', stage: 'جاهز',
    ownerName: 'أحمد الغيطي', ownerExp: '٦ سنين في تركيب العطور، وبيع في بازارين',
    teaser: 'عطور شرقية بتتركّب في مصر بتركيز عالي، وبسعر نص المستورد، للشباب اللي بيحب ريحة مميزة مش منتشرة.',
    percent: 22,
    palette: paletteByCategory['عطور'],
    items: [{ name: 'عطر ٥٠ مل', price: 650 }, { name: 'عطر ١٠٠ مل', price: 1100 }, { name: 'سيت هدايا', price: 900 }],
    scenarios: { low: 30000, mid: 60000, high: 110000 },
    unit: { price: 700, cost: 260 }, fixed: 38000, regNo: 'BR-24-1103', registeredAt: '١٨ ديسمبر',
  },
  {
    id: 'b-forsha', name: 'فرشة', category: 'أحذية', gov: 'الإسكندرية', area: 'سموحة', stage: 'فكرة',
    ownerName: 'يوسف عادل', ownerExp: 'سنة في محل أحذية، ودورات تصوير منتجات',
    teaser: 'شوز خفيف بيتعمل بكميات صغيرة، شكله رياضي وبسيط، وبسعر أقل من البراندات المستوردة.',
    percent: 12,
    palette: paletteByCategory['أحذية'],
    items: [{ name: 'شوز خفيف', price: 950 }, { name: 'شبشب', price: 300 }],
    scenarios: { low: 15000, mid: 28000, high: 47000 },
    unit: { price: 800, cost: 420 }, fixed: 20000, regNo: 'BR-24-1119', registeredAt: '١٩ ديسمبر',
  },
];

export const investorDemo = {
  name: 'كريم عبد الله',
  line: 'مستثمر صغير بيدور على فكرة كافيه أو مطعم في الجيزة',
  from: 'من القاهرة',
  rating: 4,
};

const KEY = {
  mine: 'brands.mine',
  requests: 'brands.requests',
  logs: 'brands.logs',
  chats: 'brands.chats',
  investor: 'brands.investor',
};

export function myBrands(): Brand[] {
  return read<Brand[]>(KEY.mine, []);
}

export function saveMyBrand(brand: Brand) {
  const list = myBrands();
  write(KEY.mine, [{ ...brand, mine: true }, ...list]);
}

export function brandList(): Brand[] {
  return [...myBrands(), ...seeds];
}

export function brandById(id: string): Brand | undefined {
  return brandList().find(b => b.id === id);
}

export function requests(): BrandRequest[] {
  return read<BrandRequest[]>(KEY.requests, []);
}

export function addRequest(req: BrandRequest) {
  write(KEY.requests, [req, ...requests()]);
}

export function updateRequest(id: string, patch: Partial<BrandRequest>) {
  write(KEY.requests, requests().map(r => (r.id === id ? { ...r, ...patch } : r)));
}

export function logs(): LogRow[] {
  return read<LogRow[]>(KEY.logs, []);
}

export function addLog(brandId: string, who: string, what: string) {
  write(KEY.logs, [{ id: uid('log'), brandId, who, what, at: new Date().toLocaleString('ar-EG') }, ...logs()].slice(0, 80));
}

export function messages(brandId: string): Msg[] {
  return read<Msg[]>(KEY.chats, []).filter(m => m.brandId === brandId);
}

export function addMessage(brandId: string, from: 'me' | 'them', text: string) {
  const all = read<Msg[]>(KEY.chats, []);
  write(KEY.chats, [...all, { id: uid('msg'), brandId, from, text, at: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }) }]);
}

export function myInvestor() {
  return read(KEY.investor, { name: '', line: '', from: 'من القاهرة', rating: 0, approved: false });
}

export function saveInvestor(v: ReturnType<typeof myInvestor>) {
  write(KEY.investor, v);
}

export function normalizeName(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u0652]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, ' ');
}

export function nameConflict(name: string, gov: string, area: string) {
  const n = normalizeName(name);
  if (!n) return undefined;
  return brandList().find(b => b.gov === gov && b.area === area && normalizeName(b.name) === n);
}

export function similarNames(name: string, gov: string, area: string) {
  const n = normalizeName(name);
  const used = new Set(brandList().filter(b => b.gov === gov && b.area === area).map(b => normalizeName(b.name)));
  const pool = ['قهوة الحارة', 'حارة كوفي', 'بن الحارة', 'كشك القهوة', 'دكان الحارة'];
  return pool.filter(p => !used.has(normalizeName(p)) && normalizeName(p) !== n).slice(0, 2);
}

export function ratingFor(name: string) {
  const saved = read<Record<string, number>>('brands.ratings', {});
  return saved[name] ?? investorDemo.rating;
}

export function rateInvestor(name: string, value: number) {
  const saved = read<Record<string, number>>('brands.ratings', {});
  write('brands.ratings', { ...saved, [name]: value });
}

// isolate the number so the bidi run keeps its digits together and never clips
const iso = (n: number) => `\u2066${n.toLocaleString('ar-EG')}\u2069`;
export const egp = (n: number) => `${iso(n)} جنيه`;
