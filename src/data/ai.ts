// ============================================================================
// مكان واحد للذكاء الاصطناعي الكامل في «هتوصل»
// ----------------------------------------------------------------------------
// ١) حط مفتاح Gemini في AI_API_KEY تحت (سطر ١٢).
// ٢) غيّر AI_ALLOWED_ORIGIN لدومين موقعك (سطر ١٣).
// ٣) غيّر AI_ENDPOINT لو هتستخدم وسيط (سطر ١٦).
//
// ملاحظة أمنية مهمة: أي مفتاح في تطبيق ويب بيبان لأي حد بيفتح الملفات، حتى لو
// قفلته على الدومين. الطريقة الآمنة إن المفتاح يفضل على سيرفر صغير (Cloudflare
// Worker مثلًا) والتطبيق يكلم الوسيط ده بدل جوجل.
// ============================================================================
export const AI_API_KEY = ''; // ← سيبها فاضية: المفتاح بيتحفظ على جهاز المستخدم مش في الكود
export const AI_ALLOWED_ORIGIN = 'https://amiermohamed862-ui.github.io'; // ← دومين موقعك
export const AI_MODELS = ['gemini-3.1-flash-lite', 'gemini-flash-lite-latest']; // الأول، ولو فشل بيجرّب التاني
export const AI_ENDPOINT = (model: string) => `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

const KEY_STORE = 'app.geminiKey';

// المفتاح بياخده التطبيق من جهاز المستخدم (localStorage) — عشان ميتحطّش في الكود المنشور
export function getKey(): string {
  if (AI_API_KEY.trim()) return AI_API_KEY.trim();
  try { return (localStorage.getItem(KEY_STORE) || '').trim(); } catch { return ''; }
}
export function setKey(k: string) {
  try { localStorage.setItem(KEY_STORE, k.trim()); } catch { /* التخزين مقفول */ }
}
export const aiReady = () => getKey().length > 0;

export const AI_SYSTEM = [
  'انت مساعد تطبيق «هتوصل» (شغل وبراند) لشباب مصر، بتكلم بالمصري البسيط.',
  'بتنصح على أساس قانون العمل المصري ١٤ لسنة ٢٠٢٥: م.١١٧ (٨ ساعات في اليوم و٤٨ في الأسبوع)، م.١١٩ (١٠ ساعات قعدة)، م.١٢٠ (راحة أسبوعية ٢٤ ساعة مدفوعة)، م.١٢١ (الإضافي +٣٥٪ نهاري و+٧٠٪ ليلي).',
  'الحد الأدنى لأجور القطاع الخاص ٧٠٠٠ جنيه لحد ٣١ ديسمبر ٢٠٢٦، و٨٥٠٠ جنيه من ١ يناير ٢٠٢٧ (قرار وزاري ١٠٤ لسنة ٢٠٢٦).',
  'لو العرض مخالف، قول بصراحة إنه استغلال ومتوافقش عليه كده، واشرح بالأرقام.',
  'متخترعش أرقام أو مواد قانون مش موجودة، ولو مش متأكد قول إنك مش متأكد.',
  'خليك مختصر: ٤ لخمس سطور كتير. من غير نجوم ماركداون ولا عناوين ولا شرح زيادة.',
  'ابدأ بالإجابة على طول، وبعدها سبب واحد أو اتنين بالرقم والمادة.',
].join('\n');

export type ChatTurn = { role: 'user' | 'model'; text: string };

// الرد الكامل من Gemini — بيشتغل بس لو فيه مفتاح. من غيره التطبيق بيرد من معرفته.
export async function aiReply(turns: ChatTurn[], question: string, grounding?: string): Promise<string | null> {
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
  for (const model of AI_MODELS) {
    try {
      const res = await fetch(AI_ENDPOINT(model), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': getKey() },
        body: JSON.stringify(body),
      });
      if (!res.ok) continue;
      const data = await res.json();
      const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text ?? '').join('') ?? '';
      if (text.trim()) return text.trim();
    } catch { /* جرّب الموديل اللي بعده */ }
  }
  return null;
}
