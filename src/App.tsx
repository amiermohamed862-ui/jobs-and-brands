import { useEffect } from 'react';
import { go, useHashRoute } from './store';
import {Head, Tabs, ar } from './ui';
import { Home } from './screens/Home';
import { Jobs } from './screens/Jobs';
import { JobScreen } from './screens/JobScreen';
import { MyProfile } from './screens/MyProfile';
import { Ask } from './screens/Ask';
import { OfferScreen } from './screens/Offer';
import { Chat } from './screens/Chat';
import { Buddy } from './screens/Buddy';
import { PlanScreen } from './screens/Plan';
import { BrandHome, BrandFile } from './brand/Brand';
import { BrandNew, BrandMine, BrandChat, InvestorPage } from './brand/BrandFlow';
import { jobs } from './data';
import { myBrands } from './brand/data';
import { Note, Sec } from './ui';

function Account() {
  const rows = [
    { t: 'مؤهلي', s: 'مؤهلك وخبرتك، والشغل اللي يناسبك', to: '/profile' },
    { t: 'خطة التدريب', s: '٦ خطوات لكل مهنة وعلّم على اللي خلصته', to: '/plan' },
    { t: 'صاحبك', s: 'احكي يومك، ويقولك المفروض كان إيه', to: '/buddy' },
    { t: 'اسأل', s: 'أي سؤال عن أي مهنة', to: '/ask' },
    { t: 'اسأل قبل ما توافق', s: 'معروض عليك شغل؟ قيّم العرض الأول', to: '/offer' },
    { t: 'براندي', s: 'برانداتك وطلبات المستثمرين', to: '/brand/mine' },
    { t: 'صفحة المستثمر', s: 'بروفايل المستثمر وتقييمه', to: '/investor' },
    { t: 'حدود التطبيق', s: 'إيه اللي شغال وإيه اللي محتاج سيرفر', to: '/about' },
  ];
  return (
    <div>
      <Head title="حسابي" sub="كل حاجة عنك في مكان واحد" backBtn={false} />
      <div className="card">
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span className="avatar">أ</span>
          <div style={{ flex: 1 }}>
            <h3>أهلاً</h3>
            <div className="tiny muted">{ar(jobs.length)} مهنة · {ar(myBrands().length)} براند ليك</div>
          </div>
        </div>
      </div>
      <div className="card" style={{ marginTop: 10 }}>
        {rows.map(r => (
          <button key={r.to} className="row" style={{ width: '100%', background: 'none', border: 0, borderBottom: '1px solid #1F2126', textAlign: 'right', cursor: 'pointer' }} onClick={() => go(r.to)}>
            <div className="grow"><div className="t">{r.t}</div><div className="s">{r.s}</div></div>
            <span className="muted">‹</span>
          </button>
        ))}
      </div>
      <Note>البيانات كلها محفوظة على جهازك: بروفايلك، خططك، يومياتك، وبرانداتك. مسح بيانات المتصفح بيمسحها.</Note>
    </div>
  );
}

function About() {
  return (
    <div>
      <Head title="حدود التطبيق" sub="إيه اللي شغال فعلًا، وإيه اللي محتاج سيرفر" />
      <Sec title="شغال في النسخة دي" />
      <div className="card">
        {[
          `${ar(jobs.length)} مهنة مشروحة بالتفصيل: تعريف، مهام كاملة، تايم لاين، أدوات، مهارات، أصعب حاجة، مرتب تقريبي، ترقية، وبداية.`,
          'خطة تدريب ٦ خطوات لكل مهنة، وبتتحفظ.',
          'مؤهلي: ترشيح شغل على مؤهلك ومهاراتك وخبرتك.',
          'اسأل: مساعد بيرد من الموسوعة.',
          'اسأل قبل ما توافق: بتقول الشغل والساعات والراتب، والتطبيق يقوّم العرض على قانون العمل والحد الأدنى للأجور ويقولك اقبل ولا فاوض ولا ده استغلال، ويجهزلك كلام التفاوض.',
          'صاحبك: يومياتك وردود على المواقف.',
          'براند: ملف براند، فحص الاسم في المنطقة، طلبات، موافقة/رفض، شات، تقييم.',
        ].map(t => <div className="li" key={t}><span className="b">✓</span><span>{t}</span></div>)}
      </div>
      <Sec title="محتاج سيرفر" />
      <div className="card">
        {[
          'السجل المشترك: براند مسجل على تليفونك مش بيبان على تليفون حد تاني.',
          'الطلبات اللي بتوصل تليفون صاحب البراند، والشات الحقيقي بين اتنين.',
          'رفع الصور والفويس التعريفي.',
          'التقييمات والإشعارات بين الأجهزة.',
          'تسجيل الدخول بجوجل أو فيسبوك.',
        ].map(t => <div className="li" key={t}><span className="b" style={{ color: '#FF9B85' }}>!</span><span>{t}</span></div>)}
      </div>
      <Sec title="حاجات لازم تعرفها" />
      <div className="card">
        {[
          'مفيش فلوس بتتحرك جوه التطبيق: الشراكة أو أخذ الفكرة اتفاق بيتنفذ بعقد بره.',
          'التطبيق مش بيضمن إن الاسم فاضي في السوق الحقيقي؛ اللي بيفحصه سجل التطبيق بس، والعلامة التجارية محتاجة بحث رسمي.',
          'النسبة لازم عقد حقيقي عشان تتنفذ؛ التطبيق بيسجل الاتفاق ومش بيحصّله.',
          'المرتبات أرقام تقريبية من السوق المصري.',
          'تقييم عرض الشغل مبني على قواعد وأرقام القانون (٤٨ ساعة/أسبوع، ٨ ساعات/يوم، إضافي +٣٥٪/+٧٠٪، حد أدنى ٧٠٠٠ جنيه لحد ديسمبر ٢٠٢٦ و٨٥٠٠ من يناير ٢٠٢٧)؛ مش استشارة قانونية ولا بديل عن محامي.',
          'المساعد وردود صاحبك مبنيين على قواعد، مش ذكاء اصطناعي حقيقي.',
        ].map(t => <div className="li" key={t}><span className="b">•</span><span>{t}</span></div>)}
      </div>
    </div>
  );
}

export function App() {
  const route = useHashRoute();

  useEffect(() => {
    if (!window.location.hash) window.location.hash = '/';
  }, []);

  const seg = route.split('/').filter(Boolean);
  let screen: JSX.Element;
  if (route === '/' || route === '') screen = <Home />;
  else if (seg[0] === 'jobs') screen = <Jobs />;
  else if (seg[0] === 'job' && seg[1]) screen = <JobScreen id={seg[1]} />;
  else if (seg[0] === 'plan') screen = <PlanScreen />;
  else if (seg[0] === 'profile') screen = <MyProfile />;
  else if (seg[0] === 'ask') screen = <Ask />;
  else if (seg[0] === 'offer') screen = <OfferScreen jobId={seg[1]} />;
  else if (seg[0] === 'chat') screen = <Chat />;
  else if (seg[0] === 'buddy') screen = <Buddy />;
  else if (seg[0] === 'account') screen = <Account />;
  else if (seg[0] === 'about') screen = <About />;
  else if (seg[0] === 'investor') screen = <InvestorPage />;
  else if (seg[0] === 'brand' && seg[1] === 'new') screen = <BrandNew />;
  else if (seg[0] === 'brand' && seg[1] === 'mine') screen = <BrandMine />;
  else if (seg[0] === 'brand' && seg[1] === 'chat' && seg[2]) screen = <BrandChat id={seg[2]} />;
  else if (seg[0] === 'brand' && seg[1]) screen = <BrandFile id={seg[1]} />;
  else if (seg[0] === 'brand') screen = <BrandHome />;
  else screen = <Home />;

  return (
    <div className="app">
      {screen}
      <Tabs route={route} />
    </div>
  );
}
