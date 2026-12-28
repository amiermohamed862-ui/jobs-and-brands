import { jobs } from '../data';
import { families } from '../data/types';
import { go } from '../store';
import {Arrow, Mark, Sec, ar } from '../ui';
import { brandList } from '../brand/data';

const uncommon = jobs.filter(job => !job.common).slice(0, 4);

export function Home() {
  const brands = brandList().slice(0, 4);
  return (
    <div>
      <div className="top">
        <Mark />
        <div className="grow">
          <div className="wordmark">هتوصل<i>شغل وبراند في مكان واحد</i></div>
        </div>
        <button className="ibtn" onClick={() => go('/about')} aria-label="عن التطبيق">
          <svg width="17" height="17" viewBox="0 0 17 17" fill="none"><circle cx="8.5" cy="8.5" r="6.4" stroke="currentColor" strokeWidth="1.4" /><path d="M8.5 7.6v4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /><circle cx="8.5" cy="5.3" r=".9" fill="currentColor" /></svg>
        </button>
      </div>

      <div className="hero">
        <div className="eyebrow"><b />تطبيق واحد · مسارين</div>
        <h1>طريقك<br /><span>يبدأ هنا</span></h1>
        <p>شغل يليق بيك، أو براند يبدأ منك. اختار المسار وامشي.</p>
      </div>

      <div className="paths">
        <button className="path o" onClick={() => go('/jobs')}>
          <div>
            <div className="lab">المسار ٠١</div>
            <h2>أدوّر على شغل</h2>
            <p>{ar(jobs.length)} مهنة مشروحة بالتفصيل + خطة تدريب</p>
          </div>
          <div className="go"><Arrow /></div>
        </button>
        <button className="path i" onClick={() => go('/brand')}>
          <div>
            <div className="lab">المسار ٠٢</div>
            <h2>عندي فكرة براند</h2>
            <p>ملف براند · مستثمرين وشركا · طلبات</p>
          </div>
          <div className="go"><Arrow /></div>
        </button>
      </div>

      <div className="ticker">
        <span className="dot" />
        <b>جوه التطبيق</b>
        <span>{ar(jobs.length)} مهنة · {ar(brandList().length)} براند · مسارين</span>
      </div>

      <div className="stats">
        <div className="stat"><b>{ar(jobs.length)}</b><span>مهنة</span></div>
        <div className="stat"><b>{ar(brandList().length)}</b><span>براند</span></div>
        <div className="stat"><b>{ar(families.length)}</b><span>مجال</span></div>
      </div>

      <button className="card ivory" style={{ marginTop: 14, width: '100%', textAlign: 'right', cursor: 'pointer', display: 'block' }} onClick={() => go('/offer')}>
        <div className="k">جديد · قبل ما تقول أيوه</div>
        <h3 style={{ marginTop: 6 }}>معروض عليك شغل؟ قيّم العرض</h3>
        <p className="small" style={{ marginTop: 6, opacity: .8 }}>قول الشغل وكام ساعة والراتب، وهقولك اقبل ولا لأ، ولو ده استغلال، وإيه اللي تقوله لصاحب الشغل.</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 10, fontFamily: 'var(--kufi)', fontWeight: 800, fontSize: 12 }}>
          اسأل قبل ما توافق <Arrow />
        </div>
      </button>

      <Sec title="شغلانات مش منتشرة" action={<button className="link" onClick={() => go('/jobs')}>كل المهن</button>} />
      <div className="hero-strip">
        {uncommon.map(job => (
          <button key={job.id} className="mini" onClick={() => go(`/job/${job.id}`)}>
            <b>{job.name}</b>
            <span>{job.tagline}</span>
          </button>
        ))}
      </div>

      <Sec title="براندات على الخريطة" action={<button className="link" onClick={() => go('/brand')}>استكشف</button>} />
      <div className="hero-strip">
        {brands.map(brand => (
          <button key={brand.id} className="mini" onClick={() => go(`/brand/${brand.id}`)}>
            <b>{brand.name}</b>
            <span>{brand.category} · {brand.area}</span>
          </button>
        ))}
      </div>

      <div className="note">
        <b>النسخة دي تجريبية.</b> المهن مكتوبة بالتفصيل من السوق المصري، لكن بيانات البراند (البراندات، الطلبات، الشات) محفوظة على الجهاز ده بس، مش على سيرفر. يعني مفيش مستثمر حقيقي بيشوفها لحد ما نوصل باك إند.
      </div>
    </div>
  );
}
