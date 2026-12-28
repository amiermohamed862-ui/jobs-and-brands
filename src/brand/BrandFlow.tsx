import { useState } from 'react';
import { go } from '../store';
import {Head, Note, Sec, Stars, ar } from '../ui';
import {
  addLog, addMessage, addRequest, brandById, categories, egp, govs, investorDemo, logs,
  messages, myBrands, myInvestor, nameConflict, paletteFor, rateInvestor, ratingFor,
  requests, saveInvestor, saveMyBrand, similarNames, stages, updateRequest,
  type Brand, type Category, type Stage,
} from './data';

export function BrandNew() {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<Category>('كافيهات');
  const [gov, setGov] = useState('الجيزة');
  const [area, setArea] = useState('الدقي');
  const [stage, setStage] = useState<Stage>('فكرة');
  const [ownerExp, setOwnerExp] = useState('');
  const [teaser, setTeaser] = useState('');
  const [percent, setPercent] = useState('18');
  const [low, setLow] = useState('15000');
  const [mid, setMid] = useState('30000');
  const [high, setHigh] = useState('50000');
  const [checked, setChecked] = useState<null | { ok: boolean; conflictName?: string; conflictAt?: string; similar?: string[] }>(null);
  const [saved, setSaved] = useState<null | Brand>(null);

  const check = () => {
    if (!name.trim()) return;
    const conflict = nameConflict(name, gov, area);
    if (conflict) {
      setChecked({ ok: false, conflictName: conflict.name, conflictAt: conflict.registeredAt, similar: similarNames(name, gov, area) });
    } else {
      setChecked({ ok: true, similar: [] });
    }
  };

  const register = () => {
    const brand: Brand = {
      id: `b-${Math.random().toString(36).slice(2, 7)}`,
      name: name.trim(),
      category, gov, area, stage,
      ownerName: 'أنا',
      ownerExp: ownerExp || 'مكتوبة بالتفصيل في الملف',
      teaser: teaser || 'فكرة براند جديدة، والملف الكامل بيتفتح بعد الموافقة.',
      percent: Number(percent) || 15,
      palette: paletteFor(category),
      items: [
        { name: 'المنتج الأساسي', price: 100 },
        { name: 'المنتج التاني', price: 60 },
      ],
      scenarios: { low: Number(low) || 0, mid: Number(mid) || 0, high: Number(high) || 0 },
      unit: { price: 100, cost: 40 },
      fixed: 20000,
      regNo: `BR-26-${Math.floor(1000 + Math.random() * 8999)}`,
      registeredAt: new Date().toLocaleDateString('ar-EG'),
      mine: true,
    };
    saveMyBrand(brand);
    addLog(brand.id, 'أنا', 'سجّلت البراند');
    setSaved(brand);
  };

  if (saved) {
    return (
      <div>
        <Head title="تم التسجيل" sub={saved.regNo} />
        <div className="card ivory">
          <div className="k">شهادة تسجيل</div>
          <h2 style={{ marginTop: 6 }}>{saved.name}</h2>
          <div className="small" style={{ marginTop: 4 }}>{saved.category} · {saved.gov} · {saved.area}</div>
          <div className="kv" style={{ borderColor: 'rgba(18,19,22,.12)' }}><span>رقم التسجيل</span><b>{saved.regNo}</b></div>
          <div className="kv" style={{ borderColor: 'rgba(18,19,22,.12)' }}><span>التاريخ</span><b>{saved.registeredAt}</b></div>
          <div className="tiny" style={{ marginTop: 8 }}>الشهادة دي من سجل التطبيق، مش علامة تجارية مسجّلة رسميًا.</div>
        </div>
        <div className="btnrow">
          <button className="btn" onClick={() => go(`/brand/${saved.id}`)}>افتح ملف البراند</button>
          <button className="btn ghost" onClick={() => go('/brand/mine')}>براندي</button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <Head title="براند جديد" sub="المنطقة الأول، وبعدها فحص الاسم" />

      <div className="field">
        <label>اسم البراند</label>
        <input value={name} onChange={e => { setName(e.target.value); setChecked(null); }} placeholder="مثال: قهوة الحارة" />
      </div>

      <div className="field">
        <label>الفئة</label>
        <div className="chips" style={{ flexWrap: 'wrap', overflow: 'visible' }}>
          {categories.map(c => <button key={c} className="chip" data-on={category === c} onClick={() => { setCategory(c); setChecked(null); }}>{c}</button>)}
        </div>
      </div>

      <div className="field two">
        <div>
          <label>المحافظة</label>
          <select value={gov} onChange={e => { setGov(e.target.value); setArea(govs[e.target.value][0]); setChecked(null); }}>
            {Object.keys(govs).map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label>الحي / المنطقة</label>
          <select value={area} onChange={e => { setArea(e.target.value); setChecked(null); }}>
            {govs[gov].map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
      </div>

      <div className="field">
        <label>المرحلة</label>
        <div className="chips" style={{ flexWrap: 'wrap', overflow: 'visible' }}>
          {stages.map(s => <button key={s} className="chip" data-on={stage === s} onClick={() => setStage(s)}>{s}</button>)}
        </div>
      </div>

      <button className="btn ghost" onClick={check} disabled={!name.trim()}>افحص الاسم في المنطقة دي</button>

      {checked ? (
        <div className="card" style={{ marginTop: 12, borderColor: checked.ok ? '#1E4A38' : '#5A241B' }}>
          {checked.ok ? (
            <>
              <span className="pill g">الاسم متاح في {area}</span>
              <div className="small" style={{ marginTop: 8, lineHeight: 1.8 }}>
                مفيش براند بنفس الاسم في {gov} · {area}. نفس الاسم في محافظة تانية مسموح.
              </div>
            </>
          ) : (
            <>
              <span className="pill r">الاسم محجوز في {area}</span>
              <div className="small" style={{ marginTop: 8, lineHeight: 1.8 }}>
                «{checked.conflictName}» مسجّل في نفس المنطقة من {checked.conflictAt}. جرّب اسم تاني، أو اختار منطقة تانية.
              </div>
              {checked.similar?.length ? (
                <div className="chips" style={{ marginTop: 8 }}>
                  {checked.similar.map(s => <button key={s} className="chip" onClick={() => { setName(s); setChecked(null); }}>{s}</button>)}
                </div>
              ) : null}
            </>
          )}
          <div className="tiny muted" style={{ marginTop: 8 }}>الفحص على سجل التطبيق بس، مش بحث علامات تجارية رسمي.</div>
        </div>
      ) : null}

      <div className="field">
        <label>نبذة تشجيعية للمستثمر (من غير أرقام)</label>
        <textarea value={teaser} onChange={e => setTeaser(e.target.value)} placeholder="جملة أو اتنين تشجّع المستثمر، من غير ما تكشف الفكرة كلها" />
      </div>

      <div className="field">
        <label>خبرتك</label>
        <input value={ownerExp} onChange={e => setOwnerExp(e.target.value)} placeholder="مثال: ٤ سنين في مجال الكافيهات" />
      </div>

      <div className="field two">
        <div>
          <label>نسبتك من الأرباح ٪</label>
          <input inputMode="numeric" value={percent} onChange={e => setPercent(e.target.value.replace(/[^\d]/g, ''))} />
        </div>
        <div>
          <label>توقعات الربح الشهري</label>
          <input value={mid} onChange={e => setMid(e.target.value.replace(/[^\d]/g, ''))} placeholder="متوسط" />
        </div>
      </div>
      <div className="field two">
        <div><label>متحفظ</label><input inputMode="numeric" value={low} onChange={e => setLow(e.target.value.replace(/[^\d]/g, ''))} /></div>
        <div><label>متفائل</label><input inputMode="numeric" value={high} onChange={e => setHigh(e.target.value.replace(/[^\d]/g, ''))} /></div>
      </div>

      <button className="btn" style={{ marginTop: 14 }} onClick={register} disabled={!checked?.ok}>سجّل البراند</button>
      <Note>التسجيل في النسخة دي على جهازك بس. عشان السجل يبقى مشترك بين الأجهزة، والمستثمر يشوف براندك على تليفونه، محتاج باك إند.</Note>
    </div>
  );
}

export function BrandMine() {
  const mine = myBrands();
  const all = requests();
  const incoming = all.filter(r => mine.some(b => b.id === r.brandId));
  const sent = all.filter(r => !mine.some(b => b.id === r.brandId));
  const [reason, setReason] = useState<Record<string, string>>({});
  const [, force] = useState(0);
  const refresh = () => force(n => n + 1);
  const [rated, setRated] = useState<Record<string, number>>({});

  return (
    <div>
      <Head title="براندي" sub="برانداتك والطلبات اللي عليها" right={<button className="pill o" onClick={() => go('/brand/new')}>+ جديد</button>} />

      {mine.length === 0 ? (
        <>
          <div className="empty">لسه مسجلتش براند. أول ما تسجل، هتلاقي هنا ملفاتك وطلبات المستثمرين.</div>
          <div className="btnrow"><button className="btn" onClick={() => go('/brand/new')}>سجّل براندك الأول</button></div>
        </>
      ) : mine.map(b => (
        <button key={b.id} className="card" style={{ textAlign: 'right', width: '100%', marginBottom: 10 }} onClick={() => go(`/brand/${b.id}`)}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span className="mono" style={{ background: b.palette[0], color: b.palette[1] }}>{b.name.slice(0, 1)}</span>
            <div style={{ flex: 1 }}>
              <h3>{b.name}</h3>
              <div className="tiny muted">{b.regNo} · {b.area}</div>
            </div>
            <span className="pill">{ar(all.filter(r => r.brandId === b.id && r.status === 'pending').length)} طلب</span>
          </div>
        </button>
      ))}

      <Sec title={`الطلبات الجاية (${ar(incoming.length)})`} />
      {incoming.length === 0 ? <div className="empty">مفيش طلبات لسه. افتح ملف براندك واضغط «جرّب كأنك مستثمر» عشان تشوف الشكل.</div> : incoming.map(r => {
        const brand = brandById(r.brandId);
        return (
          <div className="card" key={r.id} style={{ marginTop: 10 }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
              <span className="avatar">{r.investorName.slice(0, 1)}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'var(--kufi)', fontSize: 14 }}>{r.investorName}</div>
                <div className="tiny muted">{r.investorFrom} · {brand?.name}</div>
              </div>
              <span className={`pill ${r.status === 'approved' ? 'g' : r.status === 'rejected' ? 'r' : 'o'}`}>
                {r.status === 'approved' ? 'اتقبل' : r.status === 'rejected' ? 'اترفض' : 'جديد'}
              </span>
            </div>
            <div className="small" style={{ marginTop: 8 }}>{r.investorLine}</div>
            <div className="kv" style={{ marginTop: 6 }}><span>نوع الطلب</span><b>{r.kind} · نسبة {ar(r.percent)}٪</b></div>
            {r.status === 'pending' ? (
              <>
                <input value={reason[r.id] ?? ''} onChange={e => setReason({ ...reason, [r.id]: e.target.value })} placeholder="سبب الرفض (اختياري)" style={{ width: '100%', marginTop: 10, background: 'var(--ivory)', color: '#121316', border: 0, borderRadius: 12, padding: '11px 12px', fontSize: 12.5 }} />
                <div className="btnrow">
                  <button className="btn sm" onClick={() => { updateRequest(r.id, { status: 'approved' }); addLog(r.brandId, r.investorName, `اتقبل طلب ${r.kind}`); refresh(); }}>موافقة وافتح الملف</button>
                  <button className="btn ghost sm" onClick={() => { updateRequest(r.id, { status: 'rejected', reason: reason[r.id] || 'من غير سبب مكتوب' }); addLog(r.brandId, r.investorName, `اترفض طلب ${r.kind}`); refresh(); }}>رفض</button>
                </div>
              </>
            ) : null}
            {r.status === 'approved' ? (
              <>
                <div className="small muted" style={{ marginTop: 8 }}>قيّم المستثمر بعد ما قبلته:</div>
                <div style={{ marginTop: 6 }}>
                  <Stars value={rated[r.id] ?? r.investorRating} onPick={n => { setRated({ ...rated, [r.id]: n }); rateInvestor(r.investorName, n); refresh(); }} />
                </div>
                <div className="btnrow"><button className="btn sm" onClick={() => go(`/brand/chat/${r.brandId}`)}>افتح الشات</button></div>
              </>
            ) : null}
            {r.status === 'rejected' && r.reason ? <div className="tiny muted" style={{ marginTop: 6 }}>سبب الرفض: {r.reason}</div> : null}
          </div>
        );
      })}

      <Sec title={`طلباتي أنا (${ar(sent.length)})`} />
      {sent.length === 0 ? <div className="empty">مفيش طلبات بعتها. افتح أي براند من «استكشف» وابعت طلب شراكة.</div> : sent.map(r => {
        const brand = brandById(r.brandId);
        return (
          <div className="card" key={r.id} style={{ marginTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
              <div>
                <div style={{ fontFamily: 'var(--kufi)', fontSize: 14 }}>{brand?.name}</div>
                <div className="tiny muted">{r.kind} · {r.at}</div>
              </div>
              <span className={`pill ${r.status === 'approved' ? 'g' : r.status === 'rejected' ? 'r' : ''}`}>
                {r.status === 'approved' ? 'اتقبل' : r.status === 'rejected' ? 'اترفض' : 'مستني الرد'}
              </span>
            </div>
          </div>
        );
      })}

      <Note>مفيش سيرفر، فالطلب مش بيوصل تليفون صاحب البراند الحقيقي. الطلبات اللي بتقبلها هنا هي اللي المستثمر التجريبي بعتها من ملف براندك.</Note>
    </div>
  );
}

export function BrandChat({ id }: { id: string }) {
  const brand = brandById(id);
  const [text, setText] = useState('');
  const [tick, setTick] = useState(0);
  const list = messages(id);
  const send = () => {
    const clean = text.trim();
    if (!clean) return;
    addMessage(id, 'me', clean);
    setText('');
    setTick(tick + 1);
    setTimeout(() => {
      addMessage(id, 'them', 'تمام، شفت طلبك. خلينا نتفق على التفاصيل ونشوف المكان الأسبوع الجاي.');
      setTick(t => t + 1);
    }, 900);
  };
  return (
    <div>
      <Head title={brand?.name ?? 'شات'} sub="بيفتح بعد موافقة صاحب البراند" />
      <div className="card" style={{ minHeight: 220 }}>
        {list.length === 0 ? <div className="empty">لسه مفيش رسايل. ابعت أول رسالة.</div> : list.map(m => (
          <div key={m.id} className={`bubble ${m.from === 'me' ? 'me' : 'them'}`}>{m.text}<div className="tiny" style={{ opacity: .6, marginTop: 3 }}>{m.at}</div></div>
        ))}
      </div>
      <div className="chatbox">
        <input value={text} onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') send(); }} placeholder="اكتب رسالة…" aria-label="رسالة" />
        <button onClick={send} aria-label="ابعت">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M16 9L2 3l2.4 6L2 15z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
        </button>
      </div>
      <Note>الشات ده على جهازك بس، والرد اللي بييجي تلقائي رد تجريبي عشان تشوف الشكل. الشات الحقيقي بين اتنين محتاج سيرفر.</Note>
    </div>
  );
}

export function InvestorPage() {
  const saved = myInvestor();
  const [name, setName] = useState(saved.name || '');
  const [line, setLine] = useState(saved.line || '');
  const [from, setFrom] = useState(saved.from || 'من القاهرة');
  const [done, setDone] = useState(false);
  const rating = ratingFor(name || 'أنا');

  return (
    <div>
      <Head title="صفحة المستثمر" sub="صفحة مختلفة عن صفحة صاحب الفكرة" />
      <div className="card">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span className="avatar" style={{ width: 54, height: 54, flex: '0 0 54px', fontSize: 20 }}>{(name || 'أ').slice(0, 1)}</span>
          <div style={{ flex: 1 }}>
            <h3>{name || 'اسمك هنا'}</h3>
            <div className="tiny muted">{from}</div>
          </div>
          <span className={`pill ${saved.approved ? 'g' : ''}`}>{saved.approved ? 'مقبول' : 'قيد المراجعة'}</span>
        </div>
        <div className="field">
          <label>جملة تعرّف بيك</label>
          <input value={line} onChange={e => setLine(e.target.value)} placeholder="مثال: مستثمر صغير بيدور على فكرة كافيه" />
        </div>
        <div className="field">
          <label>منين</label>
          <div className="chips" style={{ flexWrap: 'wrap', overflow: 'visible' }}>
            {['من القاهرة', 'من الجيزة', 'من برا مصر'].map(v => <button key={v} className="chip" data-on={from === v} onClick={() => setFrom(v)}>{v}</button>)}
          </div>
        </div>
        <div className="field">
          <label>تقييمك من أصحاب الأفكار</label>
          <Stars value={rating} />
          <div className="tiny muted" style={{ marginTop: 4 }}>{rating} من ٥ · التقييم بيظهر لصاحب الفكرة اللي بتقبل طلبك.</div>
        </div>
        <div className="btnrow">
          <button className="btn" onClick={() => { saveInvestor({ name, line, from, rating, approved: true }); setDone(true); }}>حفظ واعتماد (أنا الأدمن)</button>
        </div>
        {done ? <div className="small" style={{ marginTop: 8, color: '#8FE3BE' }}>اتحفظ. في النسخة الحقيقية الاعتماد بيبقى من الإدارة على سيرفر.</div> : null}
      </div>
      <Note>التسجيل بالطلب مش مفتوح للكل: البروفايل بيفضل «قيد المراجعة» لحد ما يتم اعتماده. الفويس التعريفي ورفع الصور محتاجين سيرفر وميكروفون، ومش في النسخة دي.</Note>
    </div>
  );
}
