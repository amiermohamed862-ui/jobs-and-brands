import type { ReactNode } from 'react';
import { back, go } from './store';

export const ar = (n: number | string) => String(n).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]);

export function Chevron({ dir = 'back' }: { dir?: 'back' | 'next' }) {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      {dir === 'back'
        ? <path d="M6 3.5l5 4.5-5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        : <path d="M10 3.5L5 8l5 4.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}

export function Top({ title, sub, right }: { title: string; sub?: string; right?: ReactNode }) {
  return (
    <div className="top">
      <button className="ibtn" onClick={() => back()} aria-label="رجوع"><Chevron /></button>
      <div className="grow">
        <div className="ttl">{title}</div>
        {sub ? <div className="sub">{sub}</div> : null}
      </div>
      {right}
    </div>
  );
}

export function Mark() {
  return (
    <span className="brandmark" aria-hidden>
      <svg width="13" height="13" viewBox="0 0 13 13" fill="none"><path d="M6.5 1L12 6.5 6.5 12 1 6.5z" fill="#0D0E10" /></svg>
    </span>
  );
}

export function Head({ title, sub, backBtn = true, right }: { title: string; sub?: string; backBtn?: boolean; right?: ReactNode }) {
  return (
    <div className="top">
      {backBtn ? <button className="ibtn" onClick={() => back()} aria-label="رجوع"><Chevron /></button> : <Mark />}
      <div className="grow">
        <div className="ttl">{title}</div>
        {sub ? <div className="sub">{sub}</div> : null}
      </div>
      {right}
    </div>
  );
}

export function Sec({ title, action }: { title: string; action?: ReactNode }) {
  return <div className="sec"><h2>{title}</h2>{action}</div>;
}

export function Note({ children }: { children: ReactNode }) {
  return <div className="note">{children}</div>;
}

export function Arrow() {
  return (
    <svg width="17" height="17" viewBox="0 0 17 17" fill="none" aria-hidden>
      <path d="M11 4L6 8.5l5 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Stars({ value, onPick, size = 18 }: { value: number; onPick?: (n: number) => void; size?: number }) {
  return (
    <div className="stars" role={onPick ? 'radiogroup' : undefined} aria-label="تقييم">
      {[1, 2, 3, 4, 5].map(n => (
        <button
          key={n}
          className="star"
          data-on={n <= Math.round(value)}
          style={{ width: size, height: size }}
          onClick={onPick ? () => onPick(n) : undefined}
          disabled={!onPick}
          aria-label={`${n} من ٥`}
        >
          <svg viewBox="0 0 20 20" fill={n <= Math.round(value) ? 'currentColor' : 'none'} width={size} height={size}>
            <path d="M10 2.6l2.3 4.8 5.2.7-3.8 3.7 1 5.2L10 14.5l-4.7 2.5 1-5.2L2.5 8.1l5.2-.7z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          </svg>
        </button>
      ))}
    </div>
  );
}

export function Tabs({ route }: { route: string }) {
  const items = [
    { to: '/', label: 'الرئيسية', icon: <path d="M3 7.5L9 3l6 4.5V15H3z" /> },
    { to: '/chat', label: 'الشات', icon: <path d="M3 4.2h12v8H8.2L5 15v-2.8H3z" /> },
    { to: '/jobs', label: 'شغل', icon: <><rect x="2.5" y="6" width="13" height="9" rx="2" /><path d="M6.5 6V4.6a1.4 1.4 0 011.4-1.4h2.2a1.4 1.4 0 011.4 1.4V6" /></> },
    { to: '/brand', label: 'براند', icon: <path d="M9 2.5l2.1 4.4 4.8.7-3.5 3.4.9 4.8L9 13.5l-4.3 2.3.9-4.8L2.1 7.6l4.8-.7z" /> },
    { to: '/me', label: 'حسابي', icon: <><circle cx="9" cy="6.2" r="2.9" /><path d="M3.2 15.2c.6-3 2.9-4.7 5.8-4.7s5.2 1.7 5.8 4.7" /></> },
  ];
  const active = (to: string) => (to === '/' ? route === '/' : route.startsWith(to));
  return (
    <div className="tabbar">
      <div className="in">
        {items.map(item => (
          <button key={item.to} data-on={active(item.to)} onClick={() => go(item.to)} aria-label={item.label}>
            <svg width="19" height="19" viewBox="0 0 18 18" fill="none" strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">{item.icon}</svg>
            <span>{item.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
