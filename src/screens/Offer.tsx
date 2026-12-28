import { useState } from 'react';
import { jobById } from '../data';
import { emptyOffer, evaluate, money, num, reply, toEn, minMonthly, minHourlyRef, MIN_HOURLY, LAW, WAGE_REF, REF, type Answer, type OfferInput, type Period, type Size, type Tri } from '../data/offer';
import { useStored } from '../store';
import { Arrow, Head, Note, Sec, ar } from '../ui';

const periods: { id: Period; label: string }[] = [
  { id: 'month', label: 'في الشهر' },
  { id: 'day', label: 'في اليوم' },
  { id: 'hour', label: 'في الساعة' },
];

const tris: { id: Tri; label: string }[] = [
  { id: 'yes', label: 'أيوه' },
  { id: 'no', label: 'لأ' },
  { id: 'unknown', label: 'مش عارف' },
];

const starters = ['ليه؟', 'أقولهم إيه؟', 'لو زودوني ١٠٠٠', 'الإضافي بيتحسب إزاي؟', 'التأمين؟', 'أقبل؟'];

const examples: { label: string; offer: OfferInput }[] = [
  { label: '١٢ ساعة بـ٥٠٠٠', offer: { role: 'شغل ١٢ ساعة', hoursPerDay: 12, daysPerWeek: 6, pay: 5000, period: 'month', contract: 'unknown', insurance: 'unknown' } },
  { label: 'ويتر ٦٠٠٠ على ١٠ ساعات', offer: { role: 'ويتر', hoursPerDay: 10, daysPerWeek: 6, pay: 6000, period: 'month', contract: 'no', insurance: 'no' } },
  { label: 'كاشير ٧٠٠٠ ٨ ساعات', offer: { role: 'كاشير', hoursPerDay: 8, daysPerWeek: 6, pay: 7000, period: 'month', contract: 'yes', insurance: 'unknown' } },
  { label: 'سيلز ١٢ ألف على ١٢ ساعة', offer: { role: 'سيلز', hoursPerDay: 12, daysPerWeek: 6, pay: 12000, period: 'month', contract: 'yes', insurance: 'yes' } },
];

function Stepper({ value, min, max, unit, onChange }: { value: number; min: number; max: number; unit: string; onChange: (n: number) => void }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <button className="ibtn" style={{ width: 32, height: 32, flex: '0 0 32px' }} onClick={() => onChange(Math.max(min, value - 1))} aria-label="أقل">−</button>
      <div style={{ flex: 1, textAlign: 'center' }}>
        <div style={{ fontFamily: 'var(--kufi)', fontWeight: 800, fontSize: 17 }}>{ar(value)}</div>
        <div className="tiny muted" style={{ marginTop: -2 }}>{unit}</div>
      </div>
      <button className="ibtn" style={{ width: 32, height: 32, flex: '0 0 32px' }} onClick={() => onChange(Math.min(max, value + 1))} aria-label="أكتر">+</button>
    </div>
  );
}

export function OfferScreen({ jobId }: { jobId?: string }) {
  const job = jobId ? jobById(jobId) : undefined;
  const [offer, setOffer] = useStored<OfferInput>('offer', job ? { ...emptyOffer, role: job.name } : emptyOffer);
  const [sent, setSent] = useState(false);
  const [q, setQ] = useState('');
  const [turns, setTurns] = useState<{ q: string; a: Answer }[]>([]);
  const [copied, setCopied] = useState('');

  const set = (patch: Partial<OfferInput>) => setOffer({ ...offer, ...patch });
  const ready = offer.pay > 0 && offer.hoursPerDay > 0 && offer.daysPerWeek > 0;
  const res = ready && sent ? evaluate(offer) : null;

  const copy = async (text: string, tag: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(tag);
      setTimeout(() => setCopied(''), 1800);
    } catch { /* المتصفح رفض النسخ */ }
  };

  const send = (text: string) => {
    const clean = text.trim();
    if (!clean || !res) return;
    setTurns([{ q: clean, a: reply(clean, offer, res) }, ...turns].slice(0, 10));
    setQ('');
  };

  const tone = !res ? null
    : res.verdict === 'exploit' ? { bg: '#2A0F09', border: '#FF4D1C', ink: '#FFB39F', tag: '#FF4D1C' }
      : res.verdict === 'negotiate' ? { bg: '#141519', border: '#EFE9DC', ink: '#EFE9DC', tag: '#EFE9DC' }
        : { bg: '#0F241C', border: '#1E4A38', ink: '#8FE3BE', tag: '#8FE3BE' };

  return (
    <div>
      <Head title="اسأل قبل ما توافق" sub="قول العرض، وهقولك اقبل ولا لأ" />

      {job ? <div className="chips" style={{ marginBottom: 10 }}><span className="pill o">من صفحة {job.name}</span><span className="pill">{job.pay.split('،')[0]}</span></div> : null}

      <div className="card">
        <div className="k">العرض اللي معروض عليك</div>
        <div className="field">
          <label>الشغل إيه؟</label>
          <input value={offer.role} onChange={e => set({ role: e.target.value })} placeholder="ويتر، كاشير، سيلز، كول سنتر..." aria-label="نوع الشغل" />
        </div>

        <div className="field two">
          <div>
            <label>كام ساعة في اليوم؟</label>
            <Stepper value={offer.hoursPerDay} min={1} max={16} unit="ساعة" onChange={n => set({ hoursPerDay: n })} />
          </div>
          <div>
            <label>كام يوم في الأسبوع؟</label>
            <Stepper value={offer.daysPerWeek} min={1} max={7} unit="يوم" onChange={n => set({ daysPerWeek: n })} />
          </div>
        </div>

        <div className="field">
          <label>الراتب كام؟</label>
          <input type="text" inputMode="numeric" value={offer.pay ? ar(offer.pay) : ''} onChange={e => set({ pay: Number(toEn(e.target.value).replace(/[^0-9]/g, '')) || 0 })} placeholder="٧٠٠٠" aria-label="الراتب" />
        </div>
        <div className="chips" style={{ marginTop: 8 }}>
          {periods.map(p => <button key={p.id} className="chip" data-on={offer.period === p.id} onClick={() => set({ period: p.id })}>{p.label}</button>)}
        </div>
        <div className="tiny muted" style={{ marginTop: 8, lineHeight: 1.8 }}>
          المرجع الرسمي: الحد الأدنى لأجور القطاع الخاص {money(WAGE_REF.now)} في الشهر (من {WAGE_REF.since})، و{money(WAGE_REF.next)} من {WAGE_REF.nextFrom} — يعني حوالي {money(minHourlyRef())} في الساعة دلوقتي.
        </div>

        <div className="field">
          <label>فيه عقد مكتوب؟</label>
          <div className="chips">{tris.map(t => <button key={t.id} className="chip" data-on={offer.contract === t.id} onClick={() => set({ contract: t.id })}>{t.label}</button>)}</div>
        </div>
        <div className="field">
          <label>فيه تأمين اجتماعي؟</label>
          <div className="chips">{tris.map(t => <button key={t.id} className="chip" data-on={offer.insurance === t.id} onClick={() => set({ insurance: t.id })}>{t.label}</button>)}</div>
        </div>
        <div className="field">
          <label>المكان اللي هتشتغل فيه؟</label>
          <div className="chips">
            {([{ id: 'big', label: '١٠ عمال أو أكتر' }, { id: 'small', label: 'أقل من ١٠ عمال' }, { id: 'unknown', label: 'مش عارف' }] as { id: Size; label: string }[]).map(x => (
              <button key={x.id} className="chip" data-on={offer.size === x.id} onClick={() => set({ size: x.id })}>{x.label}</button>
            ))}
          </div>
        </div>

        <button className="btn" style={{ marginTop: 16 }} onClick={() => setSent(true)} disabled={!ready}>
          {res ? 'حدّث التقييم' : 'قيّم العرض'}
        </button>
        {!ready ? <div className="tiny muted center" style={{ marginTop: 8 }}>اكتب الراتب الأول، وبعدها أقدر أقيّم.</div> : null}
      </div>

      <div className="chips" style={{ marginTop: 10 }}>
        {examples.map(ex => (
          <button key={ex.label} className="chip" onClick={() => { setOffer(ex.offer); setSent(true); }}>جرّب: {ex.label}</button>
        ))}
      </div>

      {res && tone ? (
        <>
          <div style={{ marginTop: 18, background: tone.bg, border: `1px solid ${tone.border}`, borderRadius: 22, padding: 18 }}>
            <div className="sticker" style={{ color: tone.tag, borderColor: tone.tag, background: 'transparent' }}>الحكم</div>
            <h2 style={{ color: tone.ink, marginTop: 10, fontSize: 26 }}>{res.headline}</h2>
            <p style={{ color: tone.ink, opacity: .8, fontSize: 12.5, marginTop: 6 }}>{res.sub}</p>
            <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
              <div style={{ flex: 1, background: 'rgba(0,0,0,.25)', borderRadius: 14, padding: 10 }}>
                <div className="tiny" style={{ color: tone.ink, opacity: .7 }}>سعر ساعتك</div>
                <div style={{ fontFamily: 'var(--kufi)', fontWeight: 800, fontSize: 15, color: tone.ink, marginTop: 2 }}>{money(res.hourly)}</div>
              </div>
              <div style={{ flex: 1, background: 'rgba(0,0,0,.25)', borderRadius: 14, padding: 10 }}>
                <div className="tiny" style={{ color: tone.ink, opacity: .7 }}>الرقم العادل ليك</div>
                <div style={{ fontFamily: 'var(--kufi)', fontWeight: 800, fontSize: 15, color: tone.ink, marginTop: 2 }}>{money(res.fairHourly)}</div>
              </div>
            </div>
            <div style={{ marginTop: 12, borderTop: `1px solid ${tone.border}`, paddingTop: 10 }}>
              <div className="tiny" style={{ color: tone.ink, opacity: .6, letterSpacing: '.4px' }}>المرجع القانوني للحكم ده</div>
              <div className="tiny" style={{ color: tone.ink, opacity: .9, lineHeight: 2, marginTop: 2 }}>
                {REF.law} — {REF.hours} الساعات · {REF.span} القعدة · {REF.rest} الراحة الأسبوعية · {REF.overtime} الإضافي (+٣٥٪ نهاري / +٧٠٪ ليلي)
                <br />
                الحد الأدنى: {REF.wage} — {money(WAGE_REF.next)} من {WAGE_REF.nextFrom}
                <br />
                المصدر: {WAGE_REF.source}
              </div>
            </div>
          </div>

          <Sec title="إيه الحكاية بالظبط" action={<span className="tiny muted">{ar(res.flags.length)} نقط</span>} />
          <div className="card">
            {res.flags.map((f, i) => (
              <div className="row" key={i} style={{ alignItems: 'flex-start' }}>
                <span className="num" style={{ background: f.level === 'bad' ? '#3A1712' : f.level === 'warn' ? '#2A2113' : '#16352A', borderColor: f.level === 'bad' ? '#5A241B' : f.level === 'warn' ? '#4A3A1B' : '#1E4A38', color: f.level === 'bad' ? '#FF9B85' : f.level === 'warn' ? '#EFD59B' : '#8FE3BE' }}>
                  {f.level === 'bad' ? '!' : f.level === 'warn' ? '!' : '✓'}
                </span>
                <div className="grow">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span className="pill" style={{ fontSize: 9, padding: '2px 7px', color: '#C9C9C2' }}>{f.ref}</span>
                    <div className="t" style={{ fontFamily: 'var(--kufi)', fontWeight: 700, fontSize: 12.5 }}>{f.title}</div>
                  </div>
                  <div className="s" style={{ fontSize: 11.5, lineHeight: 1.8, marginTop: 4 }}>{f.detail}</div>
                </div>
              </div>
            ))}
          </div>

          <Sec title="الأرقام" />
          <div className="card">
            <div className="kv"><span>ساعاتك في الأسبوع</span><b>{num(res.weeklyHours)} ساعة · نحو {num(res.monthlyHours)} ساعة في الشهر</b></div>
            <div className="kv"><span>الراتب في الشهر</span><b>{money(res.monthly)}</b></div>
            <div className="kv"><span>سعر ساعتك</span><b>{money(res.hourly)} في الساعة</b></div>
            <div className="kv"><span>الحد الأدنى للساعة (المرجع)</span><b>{money(res.minHourly)} في الساعة · {money(res.min)} ÷ ٢٠٨ ساعة</b></div>
            <div className="kv"><span>الرقم العادل (حد أدنى + إضافي أو سوق)</span><b>{money(res.fairMonthly)} في الشهر</b></div>
            <div className="kv"><span>الفرق</span><b style={{ color: res.gap > 0 ? '#FF9B85' : '#8FE3BE' }}>{res.gap > 0 ? `ناقص ${money(res.gap)}` : 'مفيش فرق، إنت فوق الحد'}</b></div>
            <div style={{ marginTop: 12 }}>
              <div className="tiny muted" style={{ marginBottom: 6 }}>سعر ساعتك مقابل الرقم العادل</div>
              <div className="bar"><i style={{ width: `${Math.min(100, Math.round((res.hourly / Math.max(1, res.fairHourly)) * 100))}%` }} /></div>
            </div>
          </div>

          <Sec title="الكلام اللي تقوله" action={<button className="link" onClick={() => copy(res.script, 'script')}>{copied === 'script' ? 'اتنسخ ✓' : 'انسخ'}</button>} />
          <div className="card ivory">
            <p style={{ fontSize: 12.5, lineHeight: 1.9 }}>{res.script}</p>
            <button className="btn dark sm" style={{ marginTop: 12 }} onClick={() => copy(res.script, 'script2')}>{copied === 'script2' ? 'اتنسخ ✓' : 'انسخ الكلام'}</button>
          </div>

          <Sec title="اسألني عن العرض ده" />
          <div className="chips">
            {starters.map(s => <button key={s} className="chip orange" onClick={() => send(s)}>{s}</button>)}
          </div>
          {turns.length === 0 ? <div className="empty" style={{ marginTop: 12 }}>اسألني «ليه؟» أشوفك الحسبة، أو «أقولهم إيه؟» أجهزلك كلام تفاوض، أو «لو زودوني ١٠٠٠» أحسبها على طول.</div> : null}
          {turns.map((t, i) => (
            <div key={i} style={{ marginTop: 14 }}>
              <div className="bubble me">{t.q}</div>
              <div className="bubble them">
                <div style={{ fontWeight: 500 }}>{t.a.text}</div>
                {t.a.bullets?.length ? (
                  <div className="list" style={{ marginTop: 6 }}>
                    {t.a.bullets.map((b, ix) => <div className="li" key={ix} style={{ fontSize: 11.5, borderColor: '#26282D' }}><span className="b">•</span><span>{b}</span></div>)}
                  </div>
                ) : null}
                {t.a.script ? <button className="btn ghost sm" style={{ marginTop: 10 }} onClick={() => copy(t.a.script!, 'chat')}>{copied === 'chat' ? 'اتنسخ ✓' : 'انسخ الكلام'}</button> : null}
              </div>
            </div>
          ))}
          <div className="chatbox">
            <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(q); }} placeholder="اكتب سؤالك عن العرض" aria-label="سؤال عن العرض" />
            <button onClick={() => send(q)} aria-label="ابعت"><Arrow /></button>
          </div>

          <Note>
            <b>المرجع فوق في كارت الحكم:</b> {LAW.name} ({REF.hours} الساعات، {REF.span} القعدة، {REF.rest} الراحة الأسبوعية، {REF.overtime} الإضافي) و{REF.wage} للحد الأدنى ({money(minMonthly())} في الشهر دلوقتي، و{money(WAGE_REF.next)} من {WAGE_REF.nextFrom})، و{money(MIN_HOURLY)} في الساعة للعمل المؤقت. التقييم مبني على قواعد وأرقام، مش استشارة قانونية، والقرار في الآخر ليك.
          </Note>
        </>
      ) : (
        <Note>
          <b>إزاي بيشتغل:</b> بتقول الشغل وكام ساعة والراتب، والتطبيق يحوّلهم لسعر ساعة ويقارنه بالحد الأدنى للأجور وبسوق المهنة، ويشوف الساعات جوه القانون ولا لأ، ويقولك اقبل ولا فاوض ولا ده استغلال. كل حاجة بتتحفظ على جهازك.
        </Note>
      )}
    </div>
  );
}
