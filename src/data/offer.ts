import { jobs, normalize } from './index';
import { egp } from '../brand/data';

export type Period = 'month' | 'day' | 'hour';
export type Tri = 'yes' | 'no' | 'unknown';
export type Size = 'big' | 'small' | 'unknown';

export type OfferInput = {
  role: string;
  hoursPerDay: number;
  daysPerWeek: number;
  pay: number;
  period: Period;
  contract: Tri;
  insurance: Tri;
  size: Size;
};

export const emptyOffer: OfferInput = {
  role: '', hoursPerDay: 8, daysPerWeek: 6, pay: 0, period: 'month', contract: 'unknown', insurance: 'unknown', size: 'unknown',
};

const AR = '٠١٢٣٤٥٦٧٨٩';
export const toEn = (s: string) => String(s).replace(/[٠-٩]/g, d => String(AR.indexOf(d)));
export const num = (n: number) => String(Math.round(n)).replace(/\d/g, d => AR[+d]);
export const money = (n: number) => egp(Math.max(0, Math.round(n)));

// الحد الأدنى لأجور القطاع الخاص — المجلس القومي للأجور:
// ٧٠٠٠ جنيه من ١ مارس ٢٠٢٥، و٨٥٠٠ جنيه من ١ يناير ٢٠٢٧.
const RAISE_AT = new Date('2027-01-01T00:00:00+02:00').getTime();
export const minMonthly = () => (Date.now() >= RAISE_AT ? 8500 : 7000);
// الحد الأدنى لأجر الساعة في العمل المؤقت/الجزئي (قرار المجلس القومي للأجور، نوفمبر ٢٠٢٦)
export const MIN_HOURLY = 34;

// المرجع الرسمي للحد الأدنى لأجور القطاع الخاص + مصدره وتاريخه
export const WAGE_REF = {
  now: 7000,
  next: 8500,
  nextFrom: '١ يناير ٢٠٢٧',
  since: '١ مارس ٢٠٢٥',
  source: 'المجلس القومي للأجور — إعلان مجلس الوزراء ١٥ نوفمبر ٢٠٢٦، ونُشر في الجريدة الرسمية ٢٧ ديسمبر ٢٠٢٦',
  hours: 208, // ٨ ساعات × ٢٦ يوم
};
export const minHourlyRef = () => Math.round(minMonthly() / WAGE_REF.hours);

// أرقام المواد اللي كل قاعدة مبنية عليها — من قانون العمل ١٤ لسنة ٢٠٢٥
export const REF = {
  law: 'قانون العمل ١٤ لسنة ٢٠٢٥',
  hours: 'م.١١٧',
  rest: 'م.١٢٠',
  overtime: 'م.١٢١',
  span: 'م.١١٩',
  wage: 'قرار وزاري ١٠٤ لسنة ٢٠٢٦',
  insurance: 'قانون التأمينات ١٤٨ لسنة ٢٠١٩',
};

export const LAW = {
  name: 'قانون العمل ١٤ لسنة ٢٠٢٥',
  daily: 8,
  weekly: 48,
  presence: 10,
  rest: 24,
  otDay: 35,
  otNight: 70,
};

export const WEEKS = 4.33;

export type Flag = { level: 'bad' | 'warn' | 'ok'; area: 'law' | 'money' | 'paper'; ref: string; title: string; detail: string };

export type Eval = {
  verdict: 'take' | 'negotiate' | 'exploit';
  headline: string;
  sub: string;
  flags: Flag[];
  weeklyHours: number;
  monthlyHours: number;
  monthly: number;
  hourly: number;
  fairMonthly: number;
  fairHourly: number;
  gap: number;
  min: number;
  minHourly: number;
  bench: { min: number; max: number } | null;
  jobName: string | null;
  overtimeMonthly: number;
  script: string;
  hoursPerDay: number;
  daysPerWeek: number;
};

export function payRange(pay: string): { min: number; max: number } | null {
  const t = toEn(pay);
  const nums = (t.match(/\d+(?:[.,]\d+)?/g) ?? []).map(x => Number(x.replace(',', '')));
  if (!nums.length) return null;
  const thousand = /ألف|آلاف|الف/.test(pay) && Math.max(...nums) < 100;
  const vals = nums.map(x => (thousand ? x * 1000 : x)).filter(x => x >= 500);
  if (!vals.length) return null;
  return { min: Math.min(...vals), max: Math.max(...vals) };
}

export function findJob(role: string) {
  const q = role.trim();
  if (q.length < 2) return undefined;
  const nq = normalize(q);
  return jobs.find(j => normalize(j.name) === nq)
    ?? jobs.find(j => (j.aliases ?? []).some(a => normalize(a) === nq))
    ?? jobs.find(j => nq.includes(normalize(j.name)) || normalize(j.name).includes(nq));
}

export function evaluate(o: OfferInput): Eval {
  const weeklyHours = o.hoursPerDay * o.daysPerWeek;
  const monthlyHours = weeklyHours * WEEKS;
  const monthly = o.period === 'month' ? o.pay : o.period === 'day' ? o.pay * o.daysPerWeek * WEEKS : o.pay * monthlyHours;
  const hourly = monthlyHours > 0 ? monthly / monthlyHours : 0;
  const min = minMonthly();
  const job = findJob(o.role);
  const bench = job ? payRange(job.pay) : null;
  const flags: Flag[] = [];

  const extraWeekly = Math.max(0, weeklyHours - LAW.weekly);
  const overtimeMonthly = extraWeekly * WEEKS * hourly * (1 + LAW.otDay / 100);
  const belowMin = monthly < min;

  if (belowMin) {
    const small = o.size === 'small';
    flags.push({
      level: small ? 'warn' : 'bad', area: 'money', ref: REF.wage,
      title: small ? 'الراتب أقل من الحد الأدنى (والمكان أقل من ١٠ عمال)' : 'الراتب أقل من الحد الأدنى للأجور',
      detail: small
        ? `الحد الأدنى ${money(min)} في الشهر، وإنت بتقبض ${money(monthly)} — ناقص ${money(min - monthly)}. المكان أقل من ١٠ عمال، وقرارات الحد الأدنى القديمة كانت بتعفي المشروعات متناهية الصغر، لكن القرار الحالي ${REF.wage} مش بينص على الإعفاء في نصه — فاسأل مكتب العمل، وبرضه المرتب ده أقل من الحد الأدنى ومؤشر استغلال.`
        : `الحد الأدنى لأجور القطاع الخاص ${money(min)} في الشهر، وإنت بتقبض ${money(monthly)}. ناقص ${money(min - monthly)} في الشهر.${o.size === 'unknown' ? ' (لو المكان أقل من ١٠ عمال ممكن يكون فيه إعفاء — اسأل مكتب العمل.)' : ''}`,
    });
  }

  if (extraWeekly > 0) {
    flags.push({
      level: 'bad', area: 'law', ref: `${REF.hours} و${REF.overtime}`,
      title: `${num(weeklyHours)} ساعة في الأسبوع — أكتر من حد القانون`,
      detail: `أقصى حد ${num(LAW.weekly)} ساعة في الأسبوع و${num(LAW.daily)} ساعات في اليوم. الساعات الزيادة (${num(extraWeekly)} ساعة في الأسبوع) لازم تتدفع بزيادة ${num(LAW.otDay)}٪ على الأقل، و${num(LAW.otNight)}٪ لو شغل ليلي.`,
    });
  }

  if (o.daysPerWeek >= 7) {
    flags.push({
      level: 'bad', area: 'law', ref: REF.rest,
      title: 'مفيش يوم راحة في الأسبوع',
      detail: `القانون بيدي راحة أسبوعية ${num(LAW.rest)} ساعة كاملة مدفوعة الأجر بعد ${num(6)} أيام شغل على الأكثر.`,
    });
  }

  if (o.hoursPerDay > LAW.presence) {
    flags.push({
      level: 'bad', area: 'law', ref: REF.span,
      title: 'قعدتك في الشغل أطول من القانون',
      detail: `أقصى مدة بين بداية الشغل ونهايته ${num(LAW.presence)} ساعات في اليوم، وإنت داخل على ${num(o.hoursPerDay)} ساعة.`,
    });
  } else if (o.hoursPerDay > LAW.daily) {
    flags.push({
      level: 'warn', area: 'law', ref: `${REF.hours} و${REF.overtime}`,
      title: 'فيه ساعات زيادة على الـ٨',
      detail: `الحد القانوني ${num(LAW.daily)} ساعات في اليوم. الساعات الزيادة تتدفع +${num(LAW.otDay)}٪ نهاري أو +${num(LAW.otNight)}٪ ليلي، يعني حوالي ${money(overtimeMonthly)} زيادة في الشهر لو اتدفعت صح.`,
    });
  }

  if (weeklyHours < LAW.weekly && hourly < MIN_HOURLY) {
    flags.push({
      level: 'bad', area: 'money', ref: REF.wage,
      title: 'أجر الساعة أقل من الحد الأدنى',
      detail: `الحد الأدنى لأجر الساعة في العمل المؤقت أو الجزئي ${money(MIN_HOURLY)} صافي، وإنت على ${money(hourly)} في الساعة.`,
    });
  }

  const refHourly = minHourlyRef();
  if (hourly > 0 && hourly < refHourly * 0.5) {
    flags.push({
      level: 'bad', area: 'money', ref: REF.wage,
      title: 'أجر ساعتك أقل من نص الحد الأدنى',
      detail: `سعر ساعتك ${money(hourly)}، والحد الأدنى للساعة ${money(refHourly)} (${money(min)} ÷ ${num(WAGE_REF.hours)} ساعة). أقل من النص يعني الشغل مش مجزي أصلًا ومش هتقدر تعيش منه.`,
    });
  } else if (hourly > 0 && hourly < refHourly) {
    flags.push({
      level: 'warn', area: 'money', ref: REF.wage,
      title: 'أجر ساعتك أقل من الحد الأدنى للساعة',
      detail: `سعر ساعتك ${money(hourly)}، والحد الأدنى للساعة ${money(refHourly)} (${money(min)} ÷ ${num(WAGE_REF.hours)} ساعة في الشهر).`,
    });
  }

  if (bench && monthly < bench.min) {
    flags.push({
      level: 'warn', area: 'money', ref: 'سوق المهنة',
      title: `سوق ${job?.name} بيدفع أكتر`,
      detail: `مرتب ${job?.name} في السوق المصري من حوالي ${money(bench.min)} لـ ${money(bench.max)} في الشهر. عرضك أقل من أول الرينج.`,
    });
  }

  if (o.contract === 'no') {
    flags.push({
      level: 'warn', area: 'paper', ref: 'نصيحة عملية',
      title: 'مفيش عقد مكتوب',
      detail: 'من غير عقد مفيش حاجة تثبت اتفقتم عليه: الساعات، الراتب، الإجازات، وشغل إيه بالظبط. اطلب عقد قبل أول يوم.',
    });
  }

  if (o.insurance === 'no') {
    flags.push({
      level: 'warn', area: 'paper', ref: REF.insurance,
      title: 'مفيش تأمين اجتماعي',
      detail: 'لو المكان مسجل، التأمين حق عليك مش منّة. من غيره مفيش معاش ولا تأمين مرض ولا حماية من الفصل.',
    });
  }

  if (!flags.length) {
    flags.push({
      level: 'ok', area: 'money', ref: '—',
      title: 'الأرقام ماشية',
      detail: `الراتب فوق الحد الأدنى (${money(min)})، والساعات جوه حد القانون، وسعر ساعتك ${money(hourly)}.`,
    });
  }

  const bads = flags.filter(f => f.level === 'bad');
  const warns = flags.filter(f => f.level === 'warn');
  const verdict: Eval['verdict'] = bads.length ? 'exploit' : warns.length ? 'negotiate' : 'take';

  const headline = verdict === 'take' ? 'عرض كويس' : verdict === 'negotiate' ? 'عرض متوسط' : 'ده استغلال';
  const sub = verdict === 'take'
    ? 'اقبل — مفيش حاجة مخالفة، والعرض قريب من السوق.'
    : verdict === 'negotiate'
      ? `فاوض قبل ما توافق — مفيش حاجة مخالفة، بس فيه ${num(warns.length)} نقط محتاجة تتفق عليها.`
      : `متوافقش كده — فيه ${num(bads.length)} حاجة مخالفة للقانون. فكّر كويس قبل ما تقول أيوه.`;

  // الرقم العادل: الحد الأدنى أو أول السوق، وزايد عليه الإضافي لو الساعات فوق ٤٨
  const fairBase = Math.max(min, bench ? bench.min : 0);
  const fairMonthly = Math.round(
    weeklyHours > LAW.weekly
      ? fairBase * (1 + (extraWeekly * (1 + LAW.otDay / 100)) / LAW.weekly)
      : weeklyHours < LAW.weekly
        ? Math.max(MIN_HOURLY * monthlyHours, bench ? bench.min * (monthlyHours / (LAW.weekly * WEEKS)) : 0)
        : fairBase,
  );
  const fairHourly = monthlyHours > 0 ? fairMonthly / monthlyHours : 0;
  const gap = Math.max(0, fairMonthly - monthly);

  const script = [
    'مساء الخير، شكرًا على العرض، أنا مهتم بالشغل.',
    `عايز أتفق على التفاصيل قبل ما أبدأ: ${num(o.hoursPerDay)} ساعة في اليوم، ${num(o.daysPerWeek)} أيام في الأسبوع (${num(weeklyHours)} ساعة أسبوعيًا)، والراتب ${money(monthly)} في الشهر.`,
    `سعر ساعة الشغل كده ${money(hourly)}${belowMin ? `، والحد الأدنى لأجور القطاع الخاص ${money(min)} في الشهر` : ''}${extraWeekly > 0 ? '، وساعات الشغل في القانون ٤٨ ساعة في الأسبوع' : ''}.`,
    extraWeekly > 0
      ? `أقدر أبدأ بـ ${money(fairMonthly)} في الشهر على ${num(weeklyHours)} ساعة (فيها ${num(extraWeekly)} ساعة إضافي بزيادة ٣٥٪)، أو ${money(fairBase)} على ٤٨ ساعة في الأسبوع.`
      : `أقدر أبدأ بـ ${money(fairMonthly)} في الشهر على نفس الساعات.`,
    o.contract === 'no' ? 'وياريت عقد مكتوب يوضّح الساعات والراتب ويوم الراحة.' : '',
    'إيه رأيكم؟',
  ].filter(Boolean).join(' ');

  return {
    verdict, headline, sub, flags,
    weeklyHours, monthlyHours, monthly, hourly,
    fairMonthly, fairHourly, gap, min, minHourly: refHourly, bench,
    jobName: job ? job.name : null,
    overtimeMonthly, script,
    hoursPerDay: o.hoursPerDay, daysPerWeek: o.daysPerWeek,
  };
}

export type Answer = { text: string; bullets?: string[]; script?: string };

const verdictWord = (v: Eval['verdict']) => (v === 'take' ? 'اقبل' : v === 'negotiate' ? 'فاوض' : 'ده استغلال');

export function reply(q: string, o: OfferInput, r: Eval): Answer {
  const t = normalize(toEn(q));
  const nums = (toEn(q).match(/\d+(?:[.,]\d+)?/g) ?? []).map(x => Number(x.replace(',', '')));
  const n = nums.length ? nums[0] : 0;

  if (/ليه|ازاي|حسبت|منين|الحسبه|الرياضيات/.test(t)) {
    return {
      text: 'الحسبة كلها بأرقامك:',
      bullets: [
        `${num(o.hoursPerDay)} ساعة × ${num(o.daysPerWeek)} أيام = ${num(r.weeklyHours)} ساعة في الأسبوع، ونحو ${num(r.monthlyHours)} ساعة في الشهر.`,
        `الراتب ${money(r.monthly)} في الشهر ÷ ${num(r.monthlyHours)} ساعة = ${money(r.hourly)} في الساعة.`,
        `الحد الأدنى لأجور القطاع الخاص ${money(r.min)} في الشهر، وأقصى حد في القانون ${num(LAW.weekly)} ساعة في الأسبوع.`,
      ],
    };
  }

  if (/اقول|كلام|رد|اتفاوض|فاوض|اطلب/.test(t)) {
    return { text: 'خد الكلام ده وابعته لصاحب الشغل زي ما هو:', script: r.script };
  }

  if (/(زود|زاد|رفع|بقى|خلي|خلو|لو خدو)/.test(t) && n) {
    if (/ساع/.test(t) && n <= 16) {
      const alt = evaluate({ ...o, hoursPerDay: n });
      return {
        text: `لو خليتها ${num(n)} ساعة في اليوم: ${num(alt.weeklyHours)} ساعة في الأسبوع، والراتب كده ${money(alt.monthly)} — يعني ${money(alt.hourly)} في الساعة. الحكم: ${verdictWord(alt.verdict)}.`,
        bullets: alt.flags.filter(f => f.level !== 'ok').map(f => f.title),
      };
    }
    const alt = evaluate({ ...o, pay: o.pay + n });
    return {
      text: `لو زادوا ${money(n)} ${o.period === 'month' ? 'في الشهر' : o.period === 'day' ? 'في اليوم' : 'في الساعة'}: الراتب يبقى ${money(alt.monthly)} في الشهر، وسعر ساعتك ${money(alt.hourly)}. الحكم: ${verdictWord(alt.verdict)}.`,
      bullets: alt.flags.filter(f => f.level !== 'ok').map(f => f.title),
    };
  }

  if (/ساعات|كام ساعه|ساعه/.test(t)) {
    return {
      text: `${num(r.weeklyHours)} ساعة في الأسبوع (${num(o.hoursPerDay)} في اليوم × ${num(o.daysPerWeek)} أيام)، ونحو ${num(r.monthlyHours)} ساعة في الشهر.`,
      bullets: [
        `حد القانون ${num(LAW.daily)} ساعات في اليوم و${num(LAW.weekly)} في الأسبوع.`,
        r.weeklyHours > LAW.weekly ? `إنت فوق الحد بـ ${num(r.weeklyHours - LAW.weekly)} ساعة في الأسبوع.` : 'إنت جوه الحد.',
      ],
    };
  }

  if (/اضافي|اوفر|إضافي|اوفرتايم/.test(t)) {
    return {
      text: r.weeklyHours > LAW.weekly
        ? `عندك ${num(r.weeklyHours - LAW.weekly)} ساعة زيادة في الأسبوع. لو اتدفعت قانوني: +${num(LAW.otDay)}٪ نهاري، يعني حوالي ${money(r.overtimeMonthly)} في الشهر فوق الراتب.`
        : `مفيش ساعات زيادة عندك. لو طلبوا منك زيادة، كل ساعة تتدفع +${num(LAW.otDay)}٪ نهاري أو +${num(LAW.otNight)}٪ لو ليلي.`,
      bullets: [`سعر ساعتك الحالي ${money(r.hourly)}، يعني ساعة الإضافي النهاري المفروض تبقى ${money(r.hourly * 1.35)} على الأقل.`],
    };
  }

  if (/تامين|تأمين|تامينات|تأمينات/.test(t)) {
    return {
      text: o.insurance === 'yes'
        ? 'المكان قال إن فيه تأمين — اطلب تشوف المبلغ في قسيمة الراتب، لأن التأمين بيبان في الورق مش في الكلام.'
        : 'مفيش تأمين في العرض. لو المكان مسجل، التأمين حق عليك، ومن غيره مفيش معاش ولا تأمين مرض. اطلبه في العقد.',
    };
  }

  if (/عقد|ورق|تعاقد/.test(t)) {
    return {
      text: o.contract === 'yes'
        ? 'كويس إن فيه عقد. اتأكد إنه مكتوب فيه: الراتب، الساعات، يوم الراحة، الإجازات، ومدة التجربة، وخد نسخة موقعة.'
        : 'مفيش عقد. متبدأش من غير ورق: الراتب والساعات ويوم الراحة والإجازات لازم يكونوا مكتوبين وموقّعين، وخد نسخة ليك.',
    };
  }

  if (/اجازه|اجازة|راحه|راحة/.test(t)) {
    return {
      text: o.daysPerWeek >= 7
        ? 'إنت شغال ٧ أيام في الأسبوع — ده مخالف. القانون بيدي راحة أسبوعية ٢٤ ساعة كاملة مدفوعة بعد ٦ أيام على الأكثر.'
        : `عندك ${num(7 - o.daysPerWeek)} يوم راحة في الأسبوع، وده جوه القانون (راحة أسبوعية ٢٤ ساعة مدفوعة).`,
      bullets: ['الإجازة السنوية والرسمية حاجة تانية، وخليها مكتوبة في العقد.'],
    };
  }

  if (/اعفاء|استثناء|منشاه صغيره|متناهي|اقل من ١٠|عشره عمال|صغير/.test(t)) {
    return {
      text: o.size === 'small'
        ? 'المكان أقل من ١٠ عمال. قرارات الحد الأدنى القديمة كانت بتعفي المشروعات متناهية الصغر، لكن القرار الحالي ١٠٤ لسنة ٢٠٢٦ مش بينص على الإعفاء في نصه. عشان كده مش بقول «مخالف» على المرتب، بقول إنه أقل من الحد الأدنى ومؤشر استغلال — واسأل مكتب العمل قبل ما توقّع.'
        : 'قرارات الحد الأدنى القديمة كانت بتعفي المشروعات اللي أقل من ١٠ عمال، لكن القرار الحالي ١٠٤ لسنة ٢٠٢٦ مش فيه نص إعفاء. لو المكان أقل من ١٠ عمال، علّم على كده في الفورم عشان الحكم يبقى أدق.',
      bullets: ['الاستثناء ده بيتعلق بالحد الأدنى للأجور بس — ساعات العمل والراحة والإضافي في قانون العمل ١٤ لسنة ٢٠٢٥ سارية على الكل.'],
    };
  }

  if (/قانون/.test(t)) {
    return {
      text: `${LAW.name} بيقول:`,
      bullets: [
        `م.١١٧: أقصى ${num(LAW.daily)} ساعات عمل فعلي في اليوم، و${num(LAW.weekly)} ساعة في الأسبوع، من غير فترات الأكل والراحة.`,
        `م.١١٨: راحة ساعة على الأقل، ومش أكتر من ${num(5)} ساعات متصلة.`,
        `م.١١٩: القعدة من أول الشغل لآخره ${num(LAW.presence)} ساعات في اليوم.`,
        `م.١٢٠: راحة أسبوعية ${num(LAW.rest)} ساعة كاملة مدفوعة بعد ${num(6)} أيام على الأكثر.`,
        `م.١٢١: الساعات الزيادة +${num(LAW.otDay)}٪ نهاري و+${num(LAW.otNight)}٪ ليلي.`,
        `الحد الأدنى لأجور القطاع الخاص ${money(r.min)} في الشهر — ${money(WAGE_REF.now)} لحد ٣١ ديسمبر ٢٠٢٦، و${money(WAGE_REF.next)} من ${WAGE_REF.nextFrom} — يعني حوالي ${money(r.minHourly)} جنيه في الساعة.`,
        `المصدر: ${WAGE_REF.source}.`,
      ],
    };
  }

  if (/اقبل|اوافق|اشتغل|اخد|أخد/.test(t)) {
    return {
      text: r.verdict === 'take'
        ? 'من ناحية الأرقام: اقبل. مفيش حاجة مخالفة، وسعر ساعتك قريب من السوق.'
        : r.verdict === 'negotiate'
          ? 'من ناحية الأرقام: متقولش أيوه على كده. مفيش مخالفة، بس اطلب تحسين أو توضيح الأول.'
          : 'من ناحية الأرقام: متوافقش على العرض ده زي ما هو. فيه حاجة مخالفة للقانون، وده اللي المفروض يتصلح قبل أي حاجة.',
      bullets: r.flags.filter(f => f.level !== 'ok').map(f => f.title),
    };
  }

  if (/مرتب|راتب|فلوس|جنيه|كام/.test(t)) {
    return {
      text: `الراتب ${money(r.monthly)} في الشهر، يعني ${money(r.hourly)} في الساعة على ${num(r.monthlyHours)} ساعة شغل في الشهر.`,
      bullets: [
        `الحد الأدنى ${money(r.min)} في الشهر، يعني ${money(r.minHourly)} جنيه في الساعة على ${num(WAGE_REF.hours)} ساعة.`,
        `سوق ${r.jobName ?? 'الشغل ده'}: ${r.bench ? `${money(r.bench.min)} لـ ${money(r.bench.max)} في الشهر` : 'مش مسجل عندي'}.`,
        r.gap > 0 ? `الفرق بين عرضك والرقم المفروض ${money(r.gap)} في الشهر.` : 'عرضك عند الرقم المفروض أو فوقه.',
      ],
    };
  }

  return {
    text: 'مش متأكد إني فهمت. جرّب تسألني: «ليه؟» أو «أقولهم إيه؟» أو «لو زودوني ١٠٠٠» أو «الإضافي بيتحسب إزاي؟»',
  };
}
