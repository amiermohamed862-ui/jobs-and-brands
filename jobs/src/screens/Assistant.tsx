import React, { useState } from 'react';
import { Caption, Closing, Group, Header, Link, useParams } from '@instinct/files';
import { ask } from '../data/assistant';
import type { Answer } from '../data/assistant';
import { jobs } from '../data';

type Message = { who: 'me' | 'bot'; text: string; answer?: Answer };

const seedQuestion = 'إيه مهام الويتر كلها؟';
const seedAnswer = ask(seedQuestion);

export function Assistant({ demo }: { demo?: boolean }) {
    const [log, setLog] = useState<Message[]>(demo ? [{ who: 'me', text: seedQuestion }, { who: 'bot', text: '', answer: seedAnswer }] : []);
    const [input, setInput] = useState('');

    const send = (question?: string) => {
        const text = (question ?? input).trim();
        if (!text) return;
        const answer = ask(text);
        setLog(current => [...current, { who: 'me', text }, { who: 'bot', text: '', answer }]);
        setInput('');
    };

    const lastSuggestions = (() => {
        const lastBot = [...log].reverse().find(message => message.who === 'bot');
        return lastBot?.answer?.suggestions ?? ['إيه مهام الويتر كلها؟', 'مرتب الكاشير كام؟', 'شغل مش منتشر إيه؟'];
    })();

    return <>
        <Header
            title="المساعد"
            fact={`${jobs.length} شغلانة في الموسوعة`}
            intro="اسأل أي سؤال عن أي شغلانة: مهامها كلها، مرتبها، شروطها، إزاي تبدأ، أو أصعب حاجة فيها. المساعد بيجاوب من الموسوعة اللي جوه التطبيق."
        />

        <Group label="اسأل" heading>
            <div className="shg-field">
                <input
                    className="shg-input"
                    value={input}
                    placeholder="مثال: الويتر بيعمل إيه في الشيفت؟"
                    onChange={event => setInput(event.target.value)}
                    onKeyDown={event => { if (event.key === 'Enter') send(); }}
                />
            </div>
            <div className="shg-row" style={{ gap: 10, flexWrap: 'wrap' }}>
                <button type="button" className="shg-btn" onClick={() => send()}>اسأل</button>
            </div>
            <div className="shg-chips">
                {lastSuggestions.slice(0, 4).map(suggestion => (
                    <button key={suggestion} type="button" className="shg-chip" onClick={() => send(suggestion)}>{suggestion}</button>
                ))}
            </div>
        </Group>

        <div className="shg-list">
            {log.map((message, index) => (
                message.who === 'me' ? (
                    <div className="shg-bubble" data-who="me" key={index}>
                        <span className="shg-bubble-text">{message.text}</span>
                    </div>
                ) : (
                    <div className="shg-bubble" key={index}>
                        <span className="shg-bubble-text">{message.answer?.text}</span>
                        {message.answer?.bullets?.length ? (
                            <ul className="shg-bullets">
                                {message.answer.bullets.map((bullet, position) => <li key={position}>{bullet}</li>)}
                            </ul>
                        ) : null}
                        {message.answer?.honest ? <span className="shg-honest">{message.answer.honest}</span> : null}
                        {message.answer?.jobId ? (
                            <Link className="shg-btn" data-variant="ghost" to={`/jobs/${message.answer.jobId}`}>افتح صفحة {message.answer.jobName}</Link>
                        ) : null}
                    </div>
                )
            ))}
        </div>

        {log.length === 0 ? (
            <Group label="أمثلة" heading>
                <Caption>جرّب واحد من الأسئلة دي، أو اكتب سؤالك بنفسك.</Caption>
                <div className="shg-chips">
                    {['إيه مهام الويتر كلها؟', 'مرتب فني التكييف كام؟', 'محتاج إيه عشان أشتغل كول سنتر؟', 'أبدأ في صيانة الموبايل إزاي؟', 'شغل مش منتشر إيه؟'].map(sample => (
                        <button key={sample} type="button" className="shg-chip" onClick={() => send(sample)}>{sample}</button>
                    ))}
                </div>
            </Group>
        ) : null}

        <Closing>المساعد بيجاوب من الموسوعة اللي جوه التطبيق، ومش متصل بالإنترنت. لو الشغلانة مش موجودة، بيقولك إنها مش موجودة ويديك أقرب شغلانات.</Closing>
    </>;
}

export function AssistantDemo() {
    return <Assistant demo />;
}