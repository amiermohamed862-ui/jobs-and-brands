// ============================================================================
// مكان واحد للذكاء الاصطناعي الكامل في «هتوصل»
// ----------------------------------------------------------------------------
// ١) المفتاح بيتحفظ على جهاز المستخدم (localStorage) — مش في الكود المنشور.
// ٢) السلسلة بتجرب الأقوى الأول، ولو رد ٥٠٣/٤٢٩/٤٠٤ بتنزل للي بعده لوحدها.
// ٣) الموديل اللي رد فعلًا بيتسجل ويظهر في الشات.
//
// ملاحظة أمنية: أي مفتاح في تطبيق ويب بيبان للي بيفتح جهازك. الطريقة الآمنة إن
// المفتاح يفضل على سيرفر صغير (Cloudflare Worker) والتطبيق يكلم الوسيط.
// ============================================================================
export const AI_API_KEY = ''; // ← سيبها فاضية: المفتاح بيتحفظ على جهاز المستخدم مش في الكود
export const AI_ALLOWED_ORIGIN = 'https://amiermohamed862-ui.github.io'; // ← دومين موقعك

// النصوص: اللي بيرد فعلًا الأول (سرعة الشات الحالية متتغيرش)، والموديلات القوية كبدائل
// لو الـlite وقع. اتجرب ٢٩ ديسمبر: 3.8-flash و3.5-flash معلقين على المفتاح ده حاليًا.
export const AI_MODELS = ['gemini-3.1-flash-lite', 'gemini-flash-lite-latest', 'gemini-3.5-flash-lite', 'gemini-3.8-flash'];

// الصور: نفس الترتيب. أقوى موديل رؤية متاح فعليًا بالمفتاح ده في اختبار ٢٩ ديسمبر ٢٠٢٦:
// gemini-3.5-flash-lite (٣٫٧ ثانية) وgemini-flash-lite-latest (١٫٧ ثانية).
// اللي فوقه (3.8/3.7/3.6/3.5-flash) بيرد ٥٠٣ «ضغط عالي» أو بيعلّق، و4.x/helium مش متاح للمفتاح ده.
// فالسلسلة بتبدأ بالأقوى (لو رجع شغال)، وتنزل بسرعة على اللي بيرد فعلًا.
export const VISION_MODELS = ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-3.5-flash', 'gemini-flash-lite-latest'];

// مهلة كل موديل: القوي بنستناه شوية، والـlite بنستناه أكتر لأنه هو اللي بيرد
const TIMEOUT_MS: Record<string, number> = { 'gemini-3.8-flash': 8000, 'gemini-3.5-flash': 6000, 'gemini-3.6-flash': 6000, 'gemini-3.7-flash': 6000 };
const COOL_MS = 5 * 60 * 1000; // موديل رد ٥٠٣/٤٢٩ بنسيبه ٥ دقايق بدل ما نستناه كل مرة
const COOL_STORE = 'app.aiCool';

export const AI_ENDPOINT = (model: string) => `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

const KEY_STORE = 'app.geminiKey';
// لو المستخدم حط المفتاح في تطبيق فانتزي (نفس الدومين) من قبل، بنستخدمه هنا كمان
// وننقله لمفتاح «هتوصل» نفسه — عشان مايحتاجش يلزق المفتاح تاني.
const KEY_FALLBACK = 'fantasy-arab.geminikey.v1';
const MODEL_STORE = 'app.aiModel';

// المفتاح بياخده التطبيق من جهاز المستخدم (localStorage) — عشان ميتحطّش في الكود المنشور
export function getKey(): string {
  if (AI_API_KEY.trim()) return AI_API_KEY.trim();
  try {
    const own = (localStorage.getItem(KEY_STORE) || '').trim();
    if (own) return own;
    const shared = (localStorage.getItem(KEY_FALLBACK) || '').trim();
    if (shared) { localStorage.setItem(KEY_STORE, shared); return shared; }
    return '';
  } catch { return ''; }
}
export function setKey(k: string) {
  try { localStorage.setItem(KEY_STORE, k.trim()); } catch { /* التخزين مقفول */ }
}
export const aiReady = () => getKey().length > 0;

// آخر موديل رد فعلًا — بيتسجل عشان يظهر للمستخدم ويتفتكر للطلبات اللي بعدها
export function lastModel(): string {
  try { return localStorage.getItem(MODEL_STORE) || ''; } catch { return ''; }
}
function rememberModel(m: string) {
  try { localStorage.setItem(MODEL_STORE, m); } catch { /* التخزين مقفول */ }
}

export const AI_SYSTEM = [
  'انت مساعد تطبيق «هتوصل» (شغل وبراند) لشباب مصر، بتكلم بالمصري البسيط.',
  'بتنصح على أساس قانون العمل المصري ١٤ لسنة ٢٠٢٥: م.١١٧ (٨ ساعات في اليوم و٤٨ في الأسبوع)، م.١١٩ (١٠ ساعات قعدة)، م.١٢٠ (راحة أسبوعية ٢٤ ساعة مدفوعة)، م.١٢١ (الإضافي +٣٥٪ نهاري و+٧٠٪ ليلي).',
  'الحد الأدنى لأجور القطاع الخاص ٧٠٠٠ جنيه لحد ٣١ ديسمبر ٢٠٢٦، و٨٥٠٠ جنيه من ١ يناير ٢٠٢٧ (قرار وزاري ١٠٤ لسنة ٢٠٢٦).',
  'لو العرض مخالف، قول بصراحة إنه استغلال ومتوافقش عليه كده، واشرح بالأرقام.',
  'متخترعش أرقام أو مواد قانون مش موجودة، ولو مش متأكد قول إنك مش متأكد.',
  'خليك مختصر: ٤ لخمس سطور كتير. من غير نجوم ماركداون ولا عناوين ولا شرح زيادة.',
  'ابدأ بالإجابة على طول، وبعدها سبب واحد أو اتنين بالرقم والمادة.',
].join('\n');

// قارئ الصور: شخصية مختلفة عن مساعد الشات — مهمته يطلع JSON بس، من غير كلام
export const VISION_SYSTEM = 'انت قارئ مستندات في تطبيق شغل مصري. مهمتك تقرا الصورة وتطلع JSON بس، من غير أي كلام أو شرح.';

export type ChatTurn = { role: 'user' | 'model'; text: string };
export type AiAnswer = { text: string; model: string; ms: number };

function cooldowns(): Record<string, number> {
  try { return JSON.parse(localStorage.getItem(COOL_STORE) || '{}') as Record<string, number>; } catch { return {}; }
}
function cool(model: string) {
  try {
    const c = cooldowns();
    c[model] = Date.now() + COOL_MS;
    localStorage.setItem(COOL_STORE, JSON.stringify(c));
  } catch { /* التخزين مقفول */ }
}

// بترتيب: اللي رد قبل كده الأول (أسرع)، وبعده السلسلة، واللي في فترة تبريد بيتأجل
function chain(list: string[]): string[] {
  const good = lastModel();
  const cool_ = cooldowns();
  const now = Date.now();
  const base = good && list.includes(good) ? [good, ...list.filter(m => m !== good)] : [...list];
  const warm = base.filter(m => !(cool_[m] && cool_[m] > now));
  return warm.length ? warm : base; // لو كله مبرد، جرّب زي ما هو بدل ما نرد فاضي
}

async function callModel(model: string, body: unknown): Promise<{ text: string; model: string; ms: number } | null> {
  const t0 = Date.now();
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = ctrl ? setTimeout(() => ctrl.abort(), TIMEOUT_MS[model] ?? 25000) : null;
  try {
    const res = await fetch(AI_ENDPOINT(model), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': getKey() },
      body: JSON.stringify(body),
      signal: ctrl ? ctrl.signal : undefined,
    });
    if (!res.ok) { cool(model); return null; } // ٤٠٤ / ٥٠٣ / ٤٢٩ → جرّب اللي بعده
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
    if (!text.trim()) return null;
    const answered = String(data?.modelVersion || model);
    rememberModel(answered);
    return { text: text.trim(), model: answered, ms: Date.now() - t0 };
  } catch { cool(model); return null; } finally { if (timer) clearTimeout(timer); }
}

// الرد النصي الكامل من Gemini — بيشتغل بس لو فيه مفتاح. من غيره التطبيق بيرد من معرفته.
export async function aiReply(turns: ChatTurn[], question: string, grounding?: string): Promise<AiAnswer | null> {
  if (!aiReady()) return null;
  const grounded = grounding
    ? `معلومة التطبيق (مرجع الأرقام — استخدمها زي ما هي):\n${grounding}\n\nسؤال المستخدم: ${question}`
    : question;
  const body = {
    systemInstruction: { parts: [{ text: AI_SYSTEM }] },
    contents: [
      ...turns.slice(-10).map(t => ({ role: t.role, parts: [{ text: t.text }] })),
      { role: 'user', parts: [{ text: grounded }] },
    ],
    generationConfig: { temperature: 0.5, maxOutputTokens: 600 },
  };
  for (const model of chain(AI_MODELS)) {
    const got = await callModel(model, body);
    if (got) return got;
  }
  return null;
}

// قراءة صورة: إعلان شغل، عقد، أو قسيمة مرتب. بيرجع نص الموديل + اسمه + الزمن.
export async function aiVision(imageDataUrl: string, instruction: string): Promise<AiAnswer | null> {
  if (!aiReady()) return null;
  const m = /^data:(image\/[a-z0-9.+-]+);base64,(.+)$/i.exec(imageDataUrl);
  if (!m) return null;
  const body = {
    systemInstruction: { parts: [{ text: VISION_SYSTEM }] },
    contents: [{
      role: 'user',
      parts: [
        { text: instruction },
        { inline_data: { mime_type: m[1], data: m[2] } },
      ],
    }],
    // responseMimeType: لازم — من غيره الموديل بيرد كلام عادي بدل JSON (اتجرب ٢٩ ديسمبر)
    generationConfig: { temperature: 0.1, maxOutputTokens: 700, responseMimeType: 'application/json' },
  };
  for (const model of chain(VISION_MODELS)) {
    const got = await callModel(model, body);
    if (got) return got;
  }
  return null;
}
