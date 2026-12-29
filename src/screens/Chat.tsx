import { useRef, useState } from 'react';
import { chatReply, offerFromText, type Reply } from '../data/chat';
import { jobs } from '../data';
import { aiReady, aiReply, aiVision, getKey, setKey, lastModel, type ChatTurn } from '../data/ai';
import { visionInstruction, parseVision, visionReply, offerFromVision } from '../data/vision';
import { go, useStored } from '../store';
import { Arrow, Head, Note } from '../ui';
import type { OfferInput } from '../data/offer';

type Turn = { q: string; a: Reply; ai?: boolean; img?: string; model?: string };

const starters = ['١٢ ساعة بـ٥٠٠٠', 'كام الحد الأدنى؟', 'إيه حقوقي في الإضافي؟', 'إيه شغل الكاشير؟'];

// الصورة بتتصغر قبل ما تتبعت: أقصى ضلع ١٠٢٤ بكسل، جودة ٠٫٨٥ — أسرع وأرخص للسؤال
function shrink(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const max = 1024;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const c = document.createElement('canvas');
      c.width = w; c.height = h;
      const x = c.getContext('2d');
      if (!x) { URL.revokeObjectURL(url); reject(new Error('canvas')); return; }
      x.drawImage(img, 0, 0, w, h);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('image')); };
    img.src = url;
  });
}

export function Chat() {
  const [offer, setOffer] = useStored<OfferInput | null>('offer', null);
  const [q, setQ] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [aiUsed, setAiUsed] = useState(false);
  const [img, setImg] = useState<string | null>(null);
  const [keyOpen, setKeyOpen] = useState(false);
  const [keyDraft, setKeyDraft] = useState(getKey());
  const [, bumpKey] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const push = (t: Turn) => setTurns(prev => [t, ...prev].slice(0, 20));

  const onFile = async (file?: File | null) => {
    if (!file) return;
    try {
      const small = await shrink(file);
      setImg(small);
    } catch {
      setImg(null);
    }
    if (fileRef.current) fileRef.current.value = '';
  };

  const sendImage = async (caption: string) => {
    const data = img;
    if (!data || busy) return;
    setImg(null);
    setQ('');
    const label = caption || 'صورة';
    if (!aiReady()) {
      push({ q: label, img: data, a: {
        text: 'قراءة الصور محتاجة مفتاح Gemini. حطه تحت في «الذكاء الاصطناعي» وبعدها ابعت الصورة تاني.\nمن غير مفتاح، الشات بيرد من معرفة التطبيق بس — ومعرفش يفتح الصور.',
        chips: ['كام الحد الأدنى؟', 'قيّم عرض'],
      } });
      return;
    }
    setBusy(true);
    const v = await aiVision(data, visionInstruction());
    setBusy(false);
    if (!v) {
      push({ q: label, img: data, a: {
        text: 'حاولت أقرا الصورة ومقدرتش. اتأكد إن النت شغال وإن مفتاح Gemini صح، وجرب تاني — أو اكتب الساعات والراتب هنا وأنا أقيّمهم.',
        chips: ['قيّم عرض'],
      } });
      return;
    }
    const f = parseVision(v.text);
    if (f) {
      if (f.job && (f.pay > 0 || f.hoursPerDay > 0)) setOffer(offerFromVision(f));
      setAiUsed(true);
      push({ q: label, img: data, a: visionReply(f, v.model, v.ms), ai: true, model: v.model });
      boxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    // الموديل رد بكلام مش JSON — بنعرض ردّه زي ما هو، ومنحسبش حكم بأرقام مخترعة
    setAiUsed(true);
    push({ q: label, img: data, a: {
      text: `${v.text}\n\n(مقدرتش أطلع الأرقام من الصورة في الشكل المطلوب — اكتب الساعات والراتب هنا لو عايز تقييم بالأرقام.)`,
      chips: ['قيّم عرض', 'كام الحد الأدنى؟'],
    }, ai: true, model: v.model });
  };

  const send = async (text: string) => {
    const clean = text.trim();
    if (busy) return;
    if (img) { await sendImage(clean); return; }
    if (!clean) return;
    setQ('');
    const parsed = offerFromText(clean);
    if (parsed && parsed.pay > 0) setOffer(parsed);

    const local = chatReply(clean, parsed && parsed.pay > 0 ? parsed : offer);
    // لو فيه مفتاح، بنجرب الذكاء الكامل الأول؛ لو مش موجود أو فشل، بنرد من معرفة التطبيق
    if (aiReady()) {
      setBusy(true);
      const history: ChatTurn[] = turns.slice(0, 6).reverse().flatMap(t => ([{ role: 'user' as const, text: t.q }, { role: 'model' as const, text: t.a.text }]));
      const grounding = [local.text, ...(local.bullets ?? [])].join('\n- ');
      const full = await aiReply(history, clean, grounding);
      setBusy(false);
      if (full) { setAiUsed(true); push({ q: clean, a: { text: full.text }, ai: true, model: full.model }); return; }
    }
    push({ q: clean, a: local });
    boxRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const tapChip = (chip: string) => {
    if (chip.startsWith('افتح')) { go('/offer'); return; }
    if (chip.startsWith('خطة')) { go('/plan'); return; }
    if (chip.startsWith('افتح صفحة')) {
      const name = chip.replace('افتح صفحة', '').trim();
      const job = jobs.find(j => j.name === name);
      go(job ? `/job/${job.id}` : '/jobs');
      return;
    }
    send(chip);
  };

  return (
    <div>
      <Head title="كلمني" sub="مساعد هتوصل · شغل ومرتب وقانون وصور" backBtn={false} />

      <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <span className="avatar">ه</span>
        <div className="grow">
          <h3>أهلاً، أنا مساعد هتوصل</h3>
          <div className="tiny muted" style={{ marginTop: 2 }}>
            {aiUsed || aiReady() ? 'شات ذكي كامل · يقرا الصور ويرد بأرقام التطبيق وقانون العمل' : 'برد من معرفة التطبيق: قانون العمل، الحد الأدنى، ٤٥ مهنة، وتقييم العروض'}
          </div>
        </div>
      </div>

      <div className="chips" style={{ marginTop: 12 }}>
        {starters.map(s => <button key={s} className="chip orange" onClick={() => send(s)}>{s}</button>)}
      </div>

      {turns.length === 0 ? (
        <div className="empty" style={{ marginTop: 14 }}>
          اكتب سؤالك، أو ابعت صورة إعلان شغل أو عقد أو قسيمة مرتب — وأنا أقرا الوظيفة والساعات والراتب وأقولك رأيي بالأرقام.
        </div>
      ) : null}

      <div ref={boxRef} />
      {turns.map((t, i) => (
        <div key={i} style={{ marginTop: 14 }}>
          <div className="bubble me">
            {t.img ? <img src={t.img} alt="الصورة اللي اتبعتت" style={{ display: 'block', maxWidth: '100%', borderRadius: 10, marginBottom: t.q && t.q !== 'صورة' ? 6 : 0 }} /> : null}
            {t.q && t.q !== 'صورة' ? t.q : null}
          </div>
          <div className="bubble them">
            {t.ai ? <div className="tiny" style={{ color: '#71727A', marginBottom: 4 }}>ذكاء اصطناعي{t.model ? ` · ${t.model}` : ''} · على أرقام التطبيق</div> : null}
            <div style={{ fontWeight: 500, whiteSpace: 'pre-wrap' }}>{t.a.text.replace(/\*\*/g, '').replace(/^#{1,6}\s*/gm, '').replace(/^\*\s+/gm, '• ')}</div>
            {t.a.bullets?.length ? (
              <div className="list" style={{ marginTop: 6 }}>
                {t.a.bullets.map((b, ix) => <div className="li" key={ix} style={{ fontSize: 11.5, borderColor: '#26282D' }}><span className="b">•</span><span>{b}</span></div>)}
              </div>
            ) : null}
            {t.a.chips?.length ? (
              <div className="chips" style={{ marginTop: 8 }}>
                {t.a.chips.map(c => <button key={c} className="chip" onClick={() => tapChip(c)}>{c}</button>)}
              </div>
            ) : null}
          </div>
        </div>
      ))}

      {busy ? <div className="bubble them" style={{ marginTop: 10 }}>{img ? 'بقرا الصورة…' : 'بفكر…'}</div> : null}

      {img ? (
        <div className="card" style={{ marginTop: 10, display: 'flex', gap: 10, alignItems: 'center' }}>
          <img src={img} alt="معاينة الصورة" style={{ width: 56, height: 56, objectFit: 'cover', borderRadius: 8 }} />
          <div className="grow tiny muted">الصورة جاهزة — اكتب سؤال لو عايز، أو دوس «ابعت» على طول.</div>
          <button className="btn ghost sm" onClick={() => setImg(null)}>شيل</button>
        </div>
      ) : null}

      <div className="chatbox">
        <button className="pic" onClick={() => fileRef.current?.click()} aria-label="ابعت صورة" title="ابعت صورة">صورة</button>
        <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} aria-label="صورة من الكاميرا أو المعرض" onChange={e => onFile(e.target.files?.[0])} />
        <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(q); }} placeholder="اكتب سؤالك" aria-label="رسالة" />
        <button onClick={() => send(q)} aria-label="ابعت"><Arrow /></button>
      </div>
      <div className="tiny muted" style={{ marginTop: 6 }}>الصورة بتتصغر على جهازك (أقصى ١٠٢٤ بكسل) قبل ما تتبعت، وبتتبعت لجوجل (Gemini) عشان تتحلل — مش بنحفظها إحنا، وجوجل بتعالجها حسب سياستها.</div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="k">الذكاء الاصطناعي</div>
        <div className="tiny muted" style={{ marginTop: 4, lineHeight: 1.8 }}>
          {aiReady()
            ? `متوصل بمفتاح Gemini على الجهاز ده${lastModel() ? ` — آخر موديل رد: ${lastModel()}` : ''}. الشات بيستخدمه في النص وفي قراءة الصور، والأرقام بتيجي من معرفة التطبيق.`
            : 'الشات شغال بمعرفة التطبيق، وقراءة الصور مقفولة. حط مفتاح Gemini هنا ويشتغل الذكاء الكامل — المفتاح بيتحفظ على جهازك بس، مش في كود التطبيق.'}
        </div>
        <button className="btn ghost sm" style={{ marginTop: 10 }} onClick={() => setKeyOpen(v => !v)}>
          {aiReady() ? 'تغيير المفتاح' : 'حط مفتاح Gemini'}
        </button>
        {keyOpen ? (
          <>
            <div className="field">
              <label>مفتاح Gemini</label>
              <input value={keyDraft} onChange={e => setKeyDraft(e.target.value)} placeholder="AIza..." aria-label="مفتاح Gemini" />
            </div>
            <button className="btn sm" style={{ marginTop: 8 }} onClick={() => { setKey(keyDraft); setKeyOpen(false); bumpKey(v => v + 1); }}>
              حفظ المفتاح
            </button>
            <div className="tiny muted" style={{ marginTop: 6 }}>المفتاح بيتحفظ في المتصفح على الجهاز ده. مسح بيانات المتصفح بيمسحه.</div>
          </>
        ) : null}
      </div>

      <Note>
        <b>بصراحة:</b> {aiReady()
          ? 'الشات متوصل بموديل ذكاء اصطناعي بيقرا النص والصور، وبرد كذلك من معرفة التطبيق.'
          : 'الشات ده بيرد من معرفة التطبيق بس: قانون العمل ١٤ لسنة ٢٠٢٥، الحد الأدنى للأجور، دليل ٤٥ مهنة، وتقييم عروض الشغل. الذكاء الاصطناعي وقراءة الصور بيتفعّلوا بمفتاح، ومش بيشتغلوا قبل كده.'}
        {' '}التقييم مبني على قواعد وأرقام، مش استشارة قانونية. الصورة بتتصغر على جهازك قبل ما تتبعت، وبتتبعت لجوجل (Gemini) عشان تتحلل — مش بنحفظها إحنا، وجوجل بتعالجها حسب سياستها.
      </Note>
    </div>
  );
}
