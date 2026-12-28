import { useMemo, useState } from 'react';
import { go } from '../store';
import {Head, Note, Sec, ar } from '../ui';
import {
  addLog, addRequest, brandById, brandList, categories, egp, govs, investorDemo,
  requests, type Brand, type Category,
} from './data';

function BrandCard({ brand, onOpen }: { brand: Brand; onOpen: () => void }) {
  return (
    <button className="card" style={{ textAlign: 'right', width: '100%', cursor: 'pointer' }} onClick={onOpen}>
      <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
        <span className="mono" style={{ background: brand.palette[0], color: brand.palette[1] }}>{brand.name.slice(0, 1)}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h3>{brand.name}</h3>
          <div className="tiny muted">{brand.category} · {brand.area} · {brand.stage}</div>
        </div>
        <span className="pill o">{ar(brand.percent)}٪</span>
      </div>
      <div className="small" style={{ marginTop: 10, color: '#CFCFC8', lineHeight: 1.7 }}>{brand.teaser}</div>
      <div style={{ display: 'flex', gap: 6, marginTop: 10, flexWrap: 'wrap' }}>
        <span className="pill">{brand.ownerName}</span>
        <span className="pill">مسجّل {brand.registeredAt}</span>
        {brand.mine ? <span className="pill g">براندك</span> : null}
      </div>
    </button>
  );
}

export function BrandHome() {
  const [category, setCategory] = useState<Category | 'الكل'>('الكل');
  const [gov, setGov] = useState('الكل');
  const [area, setArea] = useState('الكل');
  const list = brandList();
  const filtered = useMemo(() => list.filter(b =>
    (category === 'الكل' || b.category === category) &&
    (gov === 'الكل' || b.gov === gov) &&
    (area === 'الكل' || b.area === area)
  ), [list, category, gov, area]);

  return (
    <div>
      <Head title="براند" sub="أفكار براندات على الخريطة" right={<button className="pill o" onClick={() => go('/brand/new')}>+ براند جديد</button>} />

      <div className="card orange">
        <div className="k" style={{ color: 'rgba(22,13,8,.6)' }}>المسار التاني</div>
        <h2 style={{ marginTop: 4 }}>عندك فكرة؟ حطها في ملف</h2>
        <div className="small" style={{ marginTop: 4 }}>ملف براند + نبذة تشجيعية + توقعات ربح + طلبات من مستثمرين.</div>
        <div className="btnrow">
          <button className="btn dark sm" onClick={() => go('/brand/new')}>سجّل براندك</button>
          <button className="btn dark sm" onClick={() => go('/brand/mine')}>براندي والطلبات</button>
        </div>
      </div>

      <div className="chips" style={{ marginTop: 14 }}>
        <button className="chip" data-on={category === 'الكل'} onClick={() => setCategory('الكل')}>الكل</button>
        {categories.map(c => <button key={c} className="chip" data-on={category === c} onClick={() => setCategory(c)}>{c}</button>)}
      </div>

      <div className="field two">
        <div>
          <label>المحافظة</label>
          <select value={gov} onChange={e => { setGov(e.target.value); setArea('الكل'); }}>
            <option value="الكل">كل المحافظات</option>
            {Object.keys(govs).map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
        <div>
          <label>الحي / المنطقة</label>
          <select value={area} onChange={e => setArea(e.target.value)}>
            <option value="الكل">كل المناطق</option>
            {(gov === 'الكل' ? Object.values(govs).flat() : govs[gov]).map(a => <option key={a} value={a}>{a}</option>)}
          </select>
        </div>
      </div>

      <Sec title={`البراندات (${ar(filtered.length)})`} action={<span className="tiny muted">المنطقة الأول</span>} />
      {filtered.length === 0 ? (
        <div className="empty">مفيش براند في المنطقة دي. جرّب محافظة تانية، أو سجّل فكرتك أنت.</div>
      ) : filtered.map(b => <BrandCard key={b.id} brand={b} onOpen={() => go(`/brand/${b.id}`)} />)}

      <Note>
        <b>مهم:</b> ده سجل التطبيق بس، مش بحث علامات تجارية. التطبيق مش بيعرف المحلات اللي مش عليه، ومش بيمنع حد يفتح بنفس الاسم في السوق الحقيقي. ومفيش فلوس بتتحرك جوه التطبيق: الشراكة أو أخذ الفكرة اتفاق بيتنفذ بعقد بره.
      </Note>
    </div>
  );
}

export function BrandFile({ id }: { id: string }) {
  const brand = brandById(id);
  const [toast, setToast] = useState('');
  const [, force] = useState(0);
  const refresh = () => force(n => n + 1);
  const [confirmKind, setConfirmKind] = useState<null | 'شراكة' | 'خد الفكرة'>(null);
  if (!brand) return <div className="empty">البراند ده مش موجود.</div>;

  const brandRequests = requests().filter(r => r.brandId === brand.id);
  const approved = brandRequests.find(r => r.status === 'approved');
  const open = Boolean(approved) || brand.mine;
  const log = (() => {
    try { return JSON.parse(localStorage.getItem('app.brands.logs') || '[]').filter((l: any) => l.brandId === brand.id); } catch { return []; }
  })();

  const send = (kind: 'شراكة' | 'خد الفكرة') => {
    addRequest({
      id: `req-${Math.random().toString(36).slice(2, 7)}`,
      brandId: brand.id,
      kind,
      investorName: investorDemo.name,
      investorLine: investorDemo.line,
      investorFrom: investorDemo.from,
      investorRating: investorDemo.rating,
      percent: brand.percent,
      at: new Date().toLocaleString('ar-EG'),
      status: 'pending',
    });
    addLog(brand.id, investorDemo.name, kind === 'شراكة' ? 'طلب ملف كامل (شراكة)' : 'طلب أخذ الفكرة');
    setConfirmKind(null);
    refresh();
    setToast(kind === 'شراكة' ? 'الطلب اتبعت لصاحب البراند' : 'الطلب اتبعت، ومحتاج موافقة صاحب البراند');
    setTimeout(() => setToast(''), 2600);
  };

  const demoRequest = () => {
    addRequest({
      id: `req-${Math.random().toString(36).slice(2, 7)}`,
      brandId: brand.id,
      kind: 'شراكة',
      investorName: investorDemo.name,
      investorLine: investorDemo.line,
      investorFrom: investorDemo.from,
      investorRating: investorDemo.rating,
      percent: brand.percent,
      at: new Date().toLocaleString('ar-EG'),
      status: 'pending',
    });
    addLog(brand.id, investorDemo.name, 'طلب ملف كامل (شراكة)');
    refresh();
    setToast('وصل طلب جديد في «براندي»');
    setTimeout(() => setToast(''), 2600);
  };

  const max = Math.max(brand.scenarios.low, brand.scenarios.mid, brand.scenarios.high);

  return (
    <div>
      <Head title={brand.name} sub={`${brand.category} · ${brand.area}`} right={<span className="pill o">{ar(brand.percent)}٪</span>} />

      <div className="card" style={{ background: brand.palette[0], borderColor: 'rgba(255,255,255,.12)' }}>
        <div style={{ display: 'flex', gap: 13, alignItems: 'center' }}>
          <span className="mono" style={{ background: brand.palette[1], color: brand.palette[0] }}>{brand.name.slice(0, 1)}</span>
          <div style={{ flex: 1 }}>
            <h2 style={{ color: brand.palette[1] }}>{brand.name}</h2>
            <div className="tiny" style={{ color: brand.palette[1], opacity: .8 }}>{brand.category} · {brand.gov} · {brand.area}</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 12, flexWrap: 'wrap' }}>
          <span className="pill">{brand.stage}</span>
          <span className="pill">{brand.ownerName}</span>
          <span className="pill">{brand.regNo}</span>
        </div>
        <div className="small" style={{ marginTop: 12, color: brand.palette[1], lineHeight: 1.8 }}>{brand.teaser}</div>
      </div>

      <Sec title="حزمة الهوية" action={<span className="tiny muted">٤ عناصر</span>} />
      <div className="grid">
        <div className="card" style={{ background: brand.palette[1], color: brand.palette[0] }}>
          <div className="k" style={{ color: brand.palette[0], opacity: .6 }}>اللوجو</div>
          <div style={{ fontFamily: 'var(--kufi)', fontWeight: 800, fontSize: 34, marginTop: 6 }}>{brand.name.slice(0, 2)}</div>
        </div>
        <div className="card">
          <div className="k">الألوان</div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            {brand.palette.map(c => <span key={c} className="swatch" style={{ background: c }} />)}
          </div>
        </div>
        <div className="card" style={{ background: brand.palette[0] }}>
          <div className="k" style={{ color: 'rgba(255,255,255,.6)' }}>اليونيفورم</div>
          <svg width="40" height="44" viewBox="0 0 30 34" fill="none" style={{ marginTop: 6 }}>
            <path d="M8 6l7-3 7 3 4 9-4 2v16H8V17l-4-2 4-9z" stroke={brand.palette[1]} strokeWidth="1.3" />
            <path d="M15 3v9" stroke={brand.palette[1]} strokeWidth="1.3" />
          </svg>
        </div>
        <div className="card" style={{ background: `linear-gradient(150deg, ${brand.palette[2]}, ${brand.palette[0]})` }}>
          <div className="k" style={{ color: 'rgba(255,255,255,.7)' }}>بوستر</div>
          <div style={{ fontFamily: 'var(--kufi)', fontWeight: 800, color: brand.palette[1], fontSize: 15, marginTop: 8, lineHeight: 1.5 }}>{brand.name}<br />{brand.category}</div>
        </div>
      </div>

      <Sec title="توقعات الربح" action={<span className="tiny muted">شهريًا</span>} />
      <div className="card">
        {([['متحفظ', brand.scenarios.low], ['متوسط', brand.scenarios.mid], ['متفائل', brand.scenarios.high]] as const).map(([label, value]) => (
          <div key={label} style={{ marginTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
              <span className="muted">{label}</span><b>{egp(value)}</b>
            </div>
            <div className="bar" style={{ marginTop: 5 }}><i style={{ width: `${(value / max) * 100}%` }} /></div>
          </div>
        ))}
        <div className="tiny muted" style={{ marginTop: 10 }}>أرقام تقديرية كتبها صاحب البراند، مش مضمونة.</div>
      </div>

      <Sec title="قائمة الأسعار التقديرية" />
      <div className="card">
        {brand.items.map(item => (
          <div className="kv" key={item.name}><span>{item.name}</span><b>{egp(item.price)}</b></div>
        ))}
      </div>

      <Sec title="دراسة الجدوى" action={<span className={`pill ${open ? 'g' : ''}`}>{open ? 'مفتوحة' : 'مقفولة'}</span>} />
      {open ? (
        <div className="card">
          <div className="kv"><span>سعر الوحدة</span><b>{egp(brand.unit.price)}</b></div>
          <div className="kv"><span>تكلفة الوحدة</span><b>{egp(brand.unit.cost)}</b></div>
          <div className="kv"><span>مصروف ثابت شهري</span><b>{egp(brand.fixed)}</b></div>
          <div className="kv"><span>الربح المتوقع (متوسط)</span><b>{egp(brand.scenarios.mid)}</b></div>
          <div className="kv"><span>مدة استرداد التكلفة</span><b>{Math.max(1, Math.round(brand.fixed / Math.max(1, brand.scenarios.mid / 30)))} شهر تقريبًا</b></div>
          <div className="tiny muted" style={{ marginTop: 8 }}>الحساب مبني على الأرقام اللي كتبها صاحب البراند. مش نصيحة مالية.</div>
        </div>
      ) : (
        <div className="card">
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <span className="seal"><span>مقفولة</span></span>
            <div>
              <h3 style={{ fontSize: 14 }}>الفكرة ملك صاحبها</h3>
              <div className="small muted">الدراسة الكاملة بتتفتح بعد موافقة صاحب البراند على طلبك.</div>
            </div>
          </div>
        </div>
      )}

      {brand.mine ? (
        <div className="btnrow">
          <button className="btn ghost" onClick={demoRequest}>جرّب كأنك مستثمر (طلب تجريبي)</button>
          <button className="btn" onClick={() => go('/brand/mine')}>براندي والطلبات</button>
        </div>
      ) : (
        <div className="btnrow">
          <button className="btn" onClick={() => setConfirmKind('شراكة')}>طلب شراكة</button>
          <button className="btn ghost" onClick={() => setConfirmKind('خد الفكرة')}>خد الفكرة</button>
        </div>
      )}

      {confirmKind ? (
        <div className="card" style={{ marginTop: 12, borderColor: '#3A2A22' }}>
          <h3 style={{ fontSize: 15 }}>{confirmKind === 'شراكة' ? 'طلب شراكة' : 'أخذ الفكرة'}</h3>
          <div className="small" style={{ marginTop: 6, lineHeight: 1.8 }}>
            {confirmKind === 'شراكة'
              ? 'الطلب بيروح لصاحب البراند، ولو وافق بيفتحلك الملف الكامل ودراسة الجدوى، والشات بينكم بيفتح.'
              : `قبل ما تشوف الفكرة، لازم توافق على نسبة ${ar(brand.percent)}٪ لصاحب الفكرة من الأرباح. النسبة دي اتفاق بيتنفذ بعقد حقيقي، والتطبيق بيسجل الاتفاق بس ومش بيحصّله.`}
          </div>
          <div className="btnrow">
            <button className="btn" onClick={() => send(confirmKind)}>أيوة، ابعت الطلب</button>
            <button className="btn ghost" onClick={() => setConfirmKind(null)}>إلغاء</button>
          </div>
        </div>
      ) : null}

      {brandRequests.length ? (
        <>
          <Sec title="طلباتك على البراند" />
          <div className="card">
            {brandRequests.map(r => (
              <div className="row" key={r.id}>
                <div className="grow">
                  <div className="t">{r.kind} · {ar(r.percent)}٪</div>
                  <div className="s">{r.at}</div>
                </div>
                <span className={`pill ${r.status === 'approved' ? 'g' : r.status === 'rejected' ? 'r' : ''}`}>
                  {r.status === 'approved' ? 'اتقبل' : r.status === 'rejected' ? 'اترفض' : 'مستني الرد'}
                </span>
              </div>
            ))}
          </div>
        </>
      ) : null}

      {log.length ? (
        <>
          <Sec title="سجل الوصول" />
          <div className="card">
            {log.slice(0, 6).map((l: any) => (
              <div className="row" key={l.id}><div className="grow"><div className="t">{l.who}</div><div className="s">{l.what}</div></div><span className="tiny muted">{l.at}</span></div>
            ))}
          </div>
        </>
      ) : null}

      {approved ? (
        <div className="btnrow"><button className="btn" onClick={() => go(`/brand/chat/${brand.id}`)}>افتح الشات</button></div>
      ) : null}

      <Note>البراندات والطلبات هنا على الجهاز ده بس، فمفيش صاحب براند حقيقي بيرد عليك. لما يبقى في سيرفر، الطلب يروح لتليفون صاحب البراند فعلًا.</Note>
      {toast ? <div className="toast">{toast}</div> : null}
    </div>
  );
}
