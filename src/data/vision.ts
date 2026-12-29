// قراءة الصور في الشات: إعلان شغل، عقد، أو قسيمة مرتب.
// الموديل بيقرا الأرقام من الصورة، والحكم بيتحسب بأرقام التطبيق نفسه (evaluate) —
// مش بأرقام الموديل — عشان القانون والحد الأدنى يفضلوا من مصدر واحد.
import { evaluate, emptyOffer, REF, WAGE_REF, money, num, toEn, type OfferInput, type Period, type Tri } from './offer';
import type { Reply } from './chat';

export type VisionFields = {
  job: boolean;
  role: string;
  hoursPerDay: number;
  daysPerWeek: number;
  pay: number;
  period: Period;
  contract: Tri;
  insurance: Tri;
  read: string;
};

export const visionInstruction = () => [
  'اقرا الصورة دي. يتيمه تكون: إعلان وظيفة، أو عقد شغل، أو قسيمة مرتب (إيصال قبض)، أو حاجة مش عن الشغل.',
  'لو مش عن شغل، رد بـ JSON بس: {"job":false}',
  'لو عن شغل: استخرج الأرقام من الصورة نفسها. متخمنش ومتخترعش — أي رقم مش مكتوب في الصورة خليه 0.',
  'رد بـ JSON بس، من غير أي كلام قبله أو بعده:',
  '{"job":true,"role":"اسم الوظيفة زي ما مكتوب","hoursPerDay":8,"daysPerWeek":6,"pay":4500,"period":"month","contract":"unknown","insurance":"unknown","read":"سطر من الصورة يثبت الأرقام"}',
  'period واحدة من: month أو day أو hour (الراتب الشهري = month، اليومية = day، بالساعة = hour).',
  'contract و insurance: yes لو مكتوب صريح إن فيه عقد/تأمين، no لو مكتوب إن مفيش، unknown لو مش مذكور.',
  'مثال: إعلان مكتوب فيه «١٢ ساعة يوميًا، ٤٥٠٠ جنيه شهريًا» → hoursPerDay=12، daysPerWeek=6، pay=4500، period="month".',
].join('\n');

const digits = (v: unknown) => {
  const n = Number(toEn(String(v ?? '')).replace(/[^\d.]/g, ''));
  return Number.isFinite(n) ? n : 0;
};

export function parseVision(raw: string): VisionFields | null {
  const t = raw.replace(/```json/gi, '').replace(/```/g, '');
  const a = t.indexOf('{');
  const b = t.lastIndexOf('}');
  if (a < 0 || b <= a) return null;
  let j: Record<string, unknown>;
  try { j = JSON.parse(t.slice(a, b + 1)); } catch { return null; }
  const period = String(j.period ?? 'month').toLowerCase();
  const tri = (v: unknown): Tri => (v === 'yes' || v === 'no' ? v : 'unknown');
  return {
    job: j.job !== false,
    role: String(j.role ?? '').trim(),
    hoursPerDay: digits(j.hoursPerDay),
    daysPerWeek: digits(j.daysPerWeek),
    pay: digits(j.pay),
    period: (period === 'day' || period === 'hour' ? period : 'month') as Period,
    contract: tri(j.contract),
    insurance: tri(j.insurance),
    read: String(j.read ?? '').trim(),
  };
}

export function offerFromVision(f: VisionFields): OfferInput {
  return {
    ...emptyOffer,
    role: f.role,
    hoursPerDay: f.hoursPerDay > 0 ? f.hoursPerDay : 8,
    daysPerWeek: f.daysPerWeek > 0 ? f.daysPerWeek : 6,
    pay: f.pay,
    period: f.period,
    contract: f.contract,
    insurance: f.insurance,
  };
}

const stamp = (model: string, ms: number) => `اتقرأت بموديل ${model} في ${(ms / 1000).toFixed(1)} ثانية`;

function verdictLine(v: 'take' | 'negotiate' | 'exploit') {
  return v === 'take' ? 'الحكم: عرض كويس — اقبل.' : v === 'negotiate' ? 'الحكم: عرض متوسط — فاوض قبل ما توافق.' : 'الحكم: ده استغلال — متوافقش عليه كده.';
}

export function visionReply(f: VisionFields, model: string, ms: number): Reply {
  const mark = stamp(model, ms);
  if (!f.job) {
    return {
      text: `الصورة دي مش إعلان شغل ولا عقد ولا قسيمة مرتب، فمفيش حاجة أقيّمها.\n${mark}`,
      chips: ['قيّم عرض', 'كام الحد الأدنى؟'],
    };
  }
  if (!f.pay && !f.hoursPerDay) {
    return {
      text: `فتحت الصورة بس مش قادر أقرا منها أرقام واضحة (ساعات أو راتب). قرّب الكاميرا على الأرقام أو ابعتها أوضح، أو اكتبها لي هنا وأنا أقيّمها.\n${mark}`,
      chips: ['قيّم عرض', 'كام الحد الأدنى؟'],
    };
  }
  const o = offerFromVision(f);
  const r = evaluate(o);
  const bads = r.flags.filter(x => x.level !== 'ok');
  const head = [
    f.role ? `الوظيفة: ${f.role}` : 'الوظيفة: مش مكتوبة في الصورة',
    `${num(o.hoursPerDay)} ساعة في اليوم · ${num(o.daysPerWeek)} أيام في الأسبوع`,
    f.pay ? `الراتب: ${money(r.monthly)} في الشهر = ${money(r.hourly)} في الساعة` : 'الراتب: مش مكتوب في الصورة',
  ].join('\n');
  return {
    text: `قرأت من الصورة:\n${head}\n${verdictLine(r.verdict)}`,
    bullets: [
      ...bads.slice(0, 3).map(x => `${x.title} — ${x.ref}`),
      `الحد الأدنى دلوقتي ${money(WAGE_REF.now)} في الشهر (${REF.wage})، و${money(WAGE_REF.next)} من ${WAGE_REF.nextFrom}.`,
      f.read ? `اللي في الصورة: ${f.read}` : '',
      mark,
    ].filter(Boolean),
    chips: ['ليه؟', 'أقولهم إيه؟', 'افتح تقييم العرض'],
  };
}
