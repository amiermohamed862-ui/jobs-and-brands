import { jobs, normalize } from './index';
import { evaluate, emptyOffer, LAW, REF, WAGE_REF, minMonthly, minHourlyRef, MIN_HOURLY, money, num, toEn, type OfferInput } from './offer';

export type Reply = { text: string; bullets?: string[]; chips?: string[] };

const has = (t: string, re: RegExp) => re.test(t);

function parseNumbers(text: string) {
  const raw = toEn(text);
  const nums = (raw.match(/\d+(?:[.,]\d+)?/g) ?? []).map(x => Number(x.replace(/[.,]/g, '')));
  return nums;
}

export function offerFromText(text: string): OfferInput | null {
  const t = normalize(text);
  const nums = parseNumbers(text);
  if (!nums.length) return null;
  const hoursWord = has(t, /ساع/);
  const moneyWord = has(t, /جنيه|مرتب|راتب|الف|دفع|بيقبض|قبض/);
  if (!hoursWord && !moneyWord) return null;
  let hours = 0, pay = 0, days = 0;
  for (const n of nums) {
    if (n >= 300) pay = Math.max(pay, n);
    else if (n >= 1 && n <= 7 && has(t, /يوم|ايام/)) days = Math.max(days, n);
    else if (n >= 1 && n <= 16) hours = Math.max(hours, n);
  }
  if (!hours && !pay) return null;
  return {
    ...emptyOffer,
    role: '',
    hoursPerDay: hours || 8,
    daysPerWeek: days || 6,
    pay,
    period: 'month',
  };
}

function verdictLine(v: 'take' | 'negotiate' | 'exploit') {
  return v === 'take' ? 'الحكم: عرض كويس — اقبل.' : v === 'negotiate' ? 'الحكم: عرض متوسط — فاوض قبل ما توافق.' : 'الحكم: ده استغلال — متوافقش عليه كده.';
}

function offerAnswer(o: OfferInput): Reply {
  const r = evaluate(o);
  const bads = r.flags.filter(f => f.level !== 'ok');
  return {
    text: `${num(o.hoursPerDay)} ساعة في اليوم، ${num(o.daysPerWeek)} أيام في الأسبوع، وبـ${money(r.monthly)} في الشهر = ${money(r.hourly)} في الساعة.\n${verdictLine(r.verdict)}`,
    bullets: [
      ...bads.slice(0, 3).map(f => `${f.title} — ${f.ref}`),
      `الحد الأدنى للساعة ${money(r.minHourly)}، والرقم العادل ليك ${money(r.fairMonthly)} في الشهر (${money(r.fairHourly)} في الساعة).`,
    ],
    chips: ['ليه؟', 'أقولهم إيه؟', 'افتح تقييم العرض'],
  };
}

function hoursOnlyAnswer(hours: number): Reply {
  const weekly = hours * 6;
  const over = hours > LAW.daily;
  return {
    text: over
      ? `${num(hours)} ساعة في اليوم فوق حد القانون (${num(LAW.daily)} ساعات، وم.١١٧). ولو ٦ أيام في الأسبوع تبقى ${num(weekly)} ساعة — والحد الأسبوعي ${num(LAW.weekly)}.`
      : `${num(hours)} ساعة في اليوم جوه حد القانون (${num(LAW.daily)} ساعات، م.١١٧).`,
    bullets: [
      `م.١١٩: القعدة من أول الشغل لآخره ${num(LAW.presence)} ساعات في اليوم.`,
      `م.١٢١: أي ساعة زيادة تتدفع +${num(LAW.otDay)}٪ نهاري و+${num(LAW.otNight)}٪ ليلي.`,
      `م.١٢٠: راحة أسبوعية ${num(LAW.rest)} ساعة مدفوعة بعد ${num(6)} أيام على الأكثر.`,
      'عايز أعرف المرتب كويس ولا لأ؟ قول لي كام جنيه في الشهر.',
    ],
    chips: ['١٢ ساعة بـ٥٠٠٠', 'كام الحد الأدنى؟', 'افتح تقييم العرض'],
  };
}

function jobAnswer(job: (typeof jobs)[number]): Reply {
  return {
    text: `${job.name}: ${job.tagline}\n${job.summary}`,
    bullets: [
      `المرتب: ${job.pay}`,
      `الساعات: ${job.hours}`,
      `أول خطوات: ${job.start.slice(0, 2).join(' · ')}`,
    ],
    chips: [`افتح صفحة ${job.name}`, 'خطة التدريب', 'كام الحد الأدنى؟'],
  };
}

export function chatReply(input: string, lastOffer?: OfferInput | null): Reply {
  const t = normalize(input);
  const nums = parseNumbers(input);

  // ١) سلام وتعريف
  if (has(t, /^(اهلا|هلا|السلام|سلام|صباح|مساء|هاي|hi|hello)/) || has(t, /ازيك|اخبارك/)) {
    return {
      text: 'أهلًا بيك. أنا مساعد «هتوصل» — بقولك الشغل والمرتب والساعات، وأقولك ده استغلال ولا لأ، وبشرح قانون العمل المصري الجديد.',
      chips: ['١٢ ساعة بـ٥٠٠٠', 'كام الحد الأدنى؟', 'إيه شغل الكاشير؟'],
    };
  }
  if (has(t, /مين انت|انت مين|اسمك|ذكاء|ai|بوت|روبوت/)) {
    return {
      text: 'أنا مساعد جوه «هتوصل»، وبرد من معرفة التطبيق: قانون العمل ١٤ لسنة ٢٠٢٥، الحد الأدنى للأجور، دليل ٤٥ مهنة، وتقييم عروض الشغل. مش ذكاء اصطناعي كامل — ده بيتفعّل لما التطبيق ياخد مفتاح، ووقتها هتلاقي الشات بيرد بأسلوب أوسع.',
      chips: ['كام الحد الأدنى؟', 'إيه حقوقي في الإضافي؟', '١٢ ساعة بـ٥٠٠٠'],
    };
  }

  // ٢) عرض شغل بأرقام
  const parsed = offerFromText(input);
  if (parsed && (parsed.pay > 0 || parsed.hoursPerDay !== 8)) {
    if (parsed.pay === 0) return hoursOnlyAnswer(parsed.hoursPerDay);
    return offerAnswer(parsed);
  }
  if (has(t, /ساع/) && nums.length && nums[0] <= 16) return hoursOnlyAnswer(nums[0]);

  // ٣) الحد الأدنى
  if (has(t, /حد ادنى|الحد الادني|اقل مرتب|كام الحد|مرتب قانوني/)) {
    return {
      text: `الحد الأدنى لأجور القطاع الخاص ${money(minMonthly())} في الشهر دلوقتي، و${money(WAGE_REF.next)} من ${WAGE_REF.nextFrom}. يعني حوالي ${money(minHourlyRef())} في الساعة على ${num(WAGE_REF.hours)} ساعة.`,
      bullets: [
        `المرجع: ${REF.wage} — ${WAGE_REF.source}.`,
        `العمل المؤقت أو الجزئي: ${money(MIN_HOURLY)} صافي في الساعة على الأقل.`,
        'لو المكان أقل من ١٠ عمال، اسأل مكتب العمل — القرار الحالي مش بينص على إعفاء صريح.',
      ],
      chips: ['١٢ ساعة بـ٥٠٠٠', 'إيه حقوقي في الإضافي؟', 'افتح تقييم العرض'],
    };
  }

  // ٥) إضافي / راحة / إجازة
  if (has(t, /اضافي|اوفر|اوفرتايم|ساعات زياده/)) {
    return {
      text: `الإضافي في القانون: +${num(LAW.otDay)}٪ على أجر ساعتك لو نهاري، و+${num(LAW.otNight)}٪ لو ليلي (م.١٢١).`,
      bullets: [
        'بيتحسب على أجر ساعتك الأصلية، مش على أي رقم تاني.',
        `الساعات الأساسية ${num(LAW.weekly)} في الأسبوع و${num(LAW.daily)} في اليوم (م.١١٧).`,
        'لو قالك «الزيادة في المرتب» — اطلبها مكتوبة في العقد أو في قسيمة الراتب.',
      ],
      chips: ['١٢ ساعة بـ٥٠٠٠', 'إيه حقوقي في الراحة؟'],
    };
  }
  if (has(t, /راحه|اجازه|اجازات|يوم راحه/)) {
    return {
      text: `راحتك الأسبوعية: ${num(LAW.rest)} ساعة كاملة مدفوعة الأجر بعد ${num(6)} أيام شغل على الأكثر (م.١٢٠).`,
      bullets: ['الإجازات السنوية والرسمية تتفق في العقد — اطلبها مكتوبة.', 'شغل ٧ أيام في الأسبوع مخالف للراحة الأسبوعية.'],
      chips: ['١٢ ساعة بـ٥٠٠٠', 'افتح تقييم العرض'],
    };
  }

  // ٤) قانون
  if (has(t, /قانون|حقوق|ماده|مواد/)) {
    return {
      text: `${LAW.name} (نُشر في الجريدة الرسمية ٣ مايو ٢٠٢٥، وساري من ١ سبتمبر ٢٠٢٥):`,
      bullets: [
        `م.١١٧: ${num(LAW.daily)} ساعات عمل فعلي في اليوم، و${num(LAW.weekly)} في الأسبوع، من غير فترات الأكل والراحة.`,
        `م.١١٨: راحة ساعة على الأقل، ومش أكتر من ٥ ساعات متصلة.`,
        `م.١١٩: القعدة من أول الشغل لآخره ${num(LAW.presence)} ساعات في اليوم.`,
        `م.١٢٠: راحة أسبوعية ${num(LAW.rest)} ساعة كاملة مدفوعة بعد ${num(6)} أيام على الأكثر.`,
        `م.١٢١: الساعات الزيادة +${num(LAW.otDay)}٪ نهاري و+${num(LAW.otNight)}٪ ليلي.`,
      ],
      chips: ['كام الحد الأدنى؟', '١٢ ساعة بـ٥٠٠٠', 'أقولهم إيه؟'],
    };
  }

  // ٦) «المرتب ده كويس؟» على آخر عرض
  if (has(t, /المرتب ده|ده كويس|كويس ولا|يستاهل|مجزي|عرضي|العرض ده/)) {
    if (lastOffer && lastOffer.pay > 0) return offerAnswer(lastOffer);
    return {
      text: 'قول لي الساعات والمرتب وأنا أحسبها على طول — مثال: «١٢ ساعة بـ٥٠٠٠».',
      chips: ['١٢ ساعة بـ٥٠٠٠', 'كام الحد الأدنى؟'],
    };
  }

  // ٧) مهنة من دليل المهن
  const nq = normalize(input);
  const job = jobs.find(j => nq.includes(normalize(j.name)))
    ?? jobs.find(j => (j.aliases ?? []).some(a => nq.includes(normalize(a))))
    ?? jobs.find(j => normalize(j.name).includes(nq) && nq.length >= 4);
  if (job) return jobAnswer(job);

  // ٨) نصيحة تفاوض
  if (has(t, /اقولهم|اتفاوض|فاوض|اطلب|كلام/)) {
    const base = lastOffer && lastOffer.pay > 0 ? evaluate(lastOffer) : null;
    return {
      text: base
        ? 'خد الكلام ده وابعته لصاحب الشغل:'
        : 'أول ما تقولي العرض بالأرقام، أجهزلك كلام تفاوض جاهز. عمومًا: اطلب الراتب والساعات ويوم الراحة مكتوبين في العقد قبل أول يوم.',
      bullets: base ? [base.script] : ['متحكيش على المرتب بس — الساعات هي اللي بتفرق في سعر ساعتك.'],
      chips: base ? ['افتح تقييم العرض', 'ليه؟'] : ['١٢ ساعة بـ٥٠٠٠', 'كام الحد الأدنى؟'],
    };
  }

  // ٩) مش لاقي
  return {
    text: 'مش عندي إجابة للسؤال ده في معرفة التطبيق. اللي أعرفه: قانون العمل ١٤ لسنة ٢٠٢٥، الحد الأدنى للأجور، تقييم عرض شغل بالساعات والمرتب، و٤٥ مهنة بالتفصيل.',
    chips: ['١٢ ساعة بـ٥٠٠٠', 'كام الحد الأدنى؟', 'إيه حقوقي في الإضافي؟'],
  };
}
