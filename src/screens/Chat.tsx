import { useRef, useState } from 'react';
import { chatReply, offerFromText, type Reply } from '../data/chat';
import { jobs } from '../data';
import { aiReady, aiReply, getKey, setKey, type ChatTurn } from '../data/ai';
import { go, useStored } from '../store';
import { Arrow, Head, Note } from '../ui';
import type { OfferInput } from '../data/offer';

type Turn = { q: string; a: Reply; ai?: boolean };

const starters = ['١٢ ساعة بـ٥٠٠٠', 'كام الحد الأدنى؟', 'إيه حقوقي في الإضافي؟', 'إيه شغل الكاشير؟'];

export function Chat() {
  const [offer, setOffer] = useStored<OfferInput | null>('offer', null);
  const [q, setQ] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);
  const [busy, setBusy] = useState(false);
  const [aiUsed, setAiUsed] = useState(false);
  const [keyOpen, setKeyOpen] = useState(false);
  const [keyDraft, setKeyDraft] = useState(getKey());
  const [, bumpKey] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);

  const push = (question: string, a: Reply, ai = false) => {
    setTurns(prev => [{ q: question, a, ai }, ...prev].slice(0, 20));
  };

  const send = async (text: string) => {
    const clean = text.trim();
    if (!clean || busy) return;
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
      if (full) { setAiUsed(true); push(clean, { text: full }, true); return; }
    }
    push(clean, local);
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
      <Head title="كلمني" sub="مساعد هتوصل · شغل ومرتب وقانون" backBtn={false} />

      <div className="card" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <span className="avatar">ه</span>
        <div className="grow">
          <h3>أهلاً، أنا مساعد هتوصل</h3>
          <div className="tiny muted" style={{ marginTop: 2 }}>
            {aiUsed || aiReady() ? 'شات ذكي كامل · بيرد من معرفة التطبيق وقانون العمل' : 'برد من معرفة التطبيق: قانون العمل، الحد الأدنى، ٤٥ مهنة، وتقييم العروض'}
          </div>
        </div>
      </div>

      <div className="chips" style={{ marginTop: 12 }}>
        {starters.map(s => <button key={s} className="chip orange" onClick={() => send(s)}>{s}</button>)}
      </div>

      {turns.length === 0 ? (
        <div className="empty" style={{ marginTop: 14 }}>
          اكتب أي حاجة عن الشغل: «١٢ ساعة بـ٥٠٠٠»، «كام الحد الأدنى؟»، «إيه حقوقي في الإضافي؟»، أو اسم مهنة زي «كاشير».
        </div>
      ) : null}

      <div ref={boxRef} />
      {turns.map((t, i) => (
        <div key={i} style={{ marginTop: 14 }}>
          <div className="bubble me">{t.q}</div>
          <div className="bubble them">
            {t.ai ? <div className="tiny" style={{ color: '#71727A', marginBottom: 4 }}>ذكاء اصطناعي · على أرقام التطبيق</div> : null}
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

      {busy ? <div className="bubble them" style={{ marginTop: 10 }}>بفكر…</div> : null}

      <div className="chatbox">
        <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(q); }} placeholder="اكتب سؤالك" aria-label="رسالة" />
        <button onClick={() => send(q)} aria-label="ابعت"><Arrow /></button>
      </div>

      <div className="card" style={{ marginTop: 12 }}>
        <div className="k">الذكاء الاصطناعي</div>
        <div className="tiny muted" style={{ marginTop: 4, lineHeight: 1.8 }}>
          {aiReady()
            ? 'متوصل بمفتاح Gemini على الجهاز ده. الشات بيستخدمه، والأرقام بتيجي من معرفة التطبيق.'
            : 'الشات شغال بمعرفة التطبيق. لو عندك مفتاح Gemini، حطه هنا ويشتغل الذكاء الكامل — المفتاح بيتحفظ على جهازك بس، مش في كود التطبيق.'}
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
          ? 'الشات متوصل بموديل ذكاء اصطناعي، وبرد كذلك من معرفة التطبيق.'
          : 'الشات ده بيرد من معرفة التطبيق بس: قانون العمل ١٤ لسنة ٢٠٢٥، الحد الأدنى للأجور، دليل ٤٥ مهنة، وتقييم عروض الشغل. الذكاء الاصطناعي الكامل بيتفعّل بمفتاح، ومش بيشتغل قبل كده.'}
        {' '}التقييم مبني على قواعد وأرقام، مش استشارة قانونية.
      </Note>
    </div>
  );
}
