import React, { useEffect } from 'react';
import { FileCard, NavLink, Route, Routes, useLocalState } from '@instinct/files';
import { Home } from './screens/Home';
import { Jobs } from './screens/Jobs';
import { JobScreen } from './screens/JobScreen';
import { ProfileScreen } from './screens/ProfileScreen';
import { Assistant, AssistantDemo } from './screens/Assistant';

export function App() {
    const [look, setLook, saved] = useLocalState('shaghala.look.v1', 'a');
    const currentLook = typeof look === 'string' ? look : 'a';

    useEffect(() => {
        document.documentElement.setAttribute('data-look', currentLook);
    }, [currentLook]);

    const pickLook = (value: string) => {
        if (saved && !saved.ready) return;
        setLook(value);
    };

    return <FileCard lang="ar" dir="rtl">
        <div className="shg-app">
            <nav className="shg-tabs" aria-label="أقسام التطبيق">
                <NavLink className="shg-tab" to="/" end>الرئيسية</NavLink>
                <NavLink className="shg-tab" to="/jobs">الشغلانات</NavLink>
                <NavLink className="shg-tab" to="/profile">بروفايلي</NavLink>
                <NavLink className="shg-tab" to="/assistant">المساعد</NavLink>
            </nav>
            <Routes>
                <Route path="/" element={<Home look={currentLook} setLook={pickLook} savedMessage={saved?.message ?? ''} />} />
                <Route path="/jobs" element={<Jobs />} />
                <Route path="/jobs/:id" element={<JobScreen />} />
                <Route path="/profile" element={<ProfileScreen />} />
                <Route path="/assistant" element={<Assistant />} />
                <Route path="/assistant/demo" element={<AssistantDemo />} />
            </Routes>
        </div>
    </FileCard>;
}