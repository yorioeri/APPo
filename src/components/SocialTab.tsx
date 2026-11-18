import React, {useEffect, useMemo, useRef, useState} from 'react';
import {AppIcon, AppoLogoSvg, SocialDemoSvg} from './Icons';
import {SOCIAL_QA, type QaItem, type TabId} from '../data/appoData';
import {orderMessagesChronological, type SocialAiAnswer} from '../utils/appoHelpers';

export interface ChatMessage {
  id: number;
  sender: 'me' | 'ap';
  text?: string;
  qa?: QaItem;
  aiAnswer?: SocialAiAnswer;
  loading?: boolean;
}

interface SocialTabProps {
  active: boolean;
  chatOpen: boolean;
  messages: ChatMessage[];
  askedOnce: boolean;
  onOpenChat: () => void;
  onBackToIntro: () => void;
  onSelectQa: (index: number) => void;
  onAskText: (text: string) => void;
  onOpenVoice: () => void;
  onSpeak: (text: string) => void;
  onStopSpeech: () => void;
  onTab: (id: TabId) => void;
  t: (s: string) => string;
}

export const SocialTab: React.FC<SocialTabProps> = ({
  active,
  chatOpen,
  messages,
  onOpenChat,
  onBackToIntro,
  onSelectQa,
  onAskText,
  onOpenVoice,
  onSpeak,
  onStopSpeech,
  onTab,
  t,
}) => {
  const [inputValue, setInputValue] = useState('');
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const orderedMessages = useMemo(() => orderMessagesChronological(messages), [messages]);
  const lastMsg = orderedMessages[orderedMessages.length - 1];
  const lastMsgSig = `${orderedMessages.length}-${lastMsg?.id ?? 0}-${lastMsg?.loading ? '1' : '0'}`;

  useEffect(() => {
    if (!chatOpen) return;
    const raf = window.requestAnimationFrame(() => {
      const el = chatScrollRef.current;
      if (el) {
        el.scrollTop = el.scrollHeight;
      }
    });
    return () => window.cancelAnimationFrame(raf);
  }, [chatOpen, lastMsgSig]);

  const submit = () => {
    onAskText(inputValue);
    setInputValue('');
  };

  return (
    <div className={`tab${active ? ' on' : ''}`} id="t-social">
      {!chatOpen ? (
        <div className="card social-intro">
          <SocialDemoSvg t={t} />
          <h2>{t('APPo Social Guide')}</h2>
          <p className="note">{t('Pumili ng paksa o itanong kahit ano kay APPo.')}</p>
          <button
            type="button"
            className="btn p full-btn talk-appo-btn"
            onClick={onOpenChat}
          >
            <AppIcon name="chat" size={24} />
            {t('Kausapin si APPo')}
          </button>
        </div>
      ) : (
        <div className="card chatbot-card">
          <div className="chatbot chatbot-full" aria-label={t('Kausapin si APPo')}>
            <div className="chat-hdr">
              <button
                type="button"
                className="icb chat-back-btn"
                onClick={onBackToIntro}
                aria-label={t('Bumalik')}
              >
                <AppIcon name="back" size={22} />
              </button>
              <span className="chat-bot-av" aria-hidden="true">
                <AppoLogoSvg />
              </span>
              <div className="chat-hdr-meta">
                <h2>{t('Kausapin si APPo')}</h2>
                <p className="chat-status">
                  <span className="chat-dot" aria-hidden="true" />
                  {t('Handang tumulong sa inyo')}
                </p>
              </div>
            </div>

            <div
              id="chat"
              ref={chatScrollRef}
              className="chat-thread"
              role="log"
              aria-live="polite"
              aria-label={t('Usapan kay APPo')}
            >
              {orderedMessages.map(msg => {
                if (msg.sender === 'me') {
                  return (
                    <div key={msg.id} className="chat-msg me-row">
                      <span className="chat-sender">{t('Ikaw')}</span>
                      <div className="bub me">{msg.text}</div>
                    </div>
                  );
                }
                if (msg.loading) {
                  return (
                    <div key={msg.id} className="chat-msg ap-row">
                      <span className="chat-mini-av" aria-hidden="true">
                        <AppoLogoSvg />
                      </span>
                      <div className="bub ap">
                        <div className="scan-loading">
                          <span className="spin-dot" aria-hidden="true"></span>
                          <span>{t('Sinusuri ang tanong ninyo…')}</span>
                        </div>
                      </div>
                    </div>
                  );
                }
                if (msg.aiAnswer) {
                  const ans = msg.aiAnswer;
                  const spoken =
                    `${ans.title}. ` +
                    ans.steps.map((s, j) => `${j + 1}. ${s}`).join(' ') +
                    (ans.note ? ` ${ans.note}` : '');
                  return (
                    <div key={msg.id} className="chat-msg ap-row">
                      <span className="chat-mini-av" aria-hidden="true">
                        <AppoLogoSvg />
                      </span>
                      <div className="bub ap">
                        <b>{ans.title}</b>
                        {ans.steps.length > 0 && (
                          <ol>
                            {ans.steps.map((s, idx) => (
                              <li key={idx}>{s}</li>
                            ))}
                          </ol>
                        )}
                        {ans.note && <p className="nt">{ans.note}</p>}
                        <div className="row" style={{margin: '6px 0 0'}}>
                          <button type="button" className="btn sm" onClick={() => onSpeak(spoken)}>
                            <AppIcon name="vol" /> {t('Pakinggan')}
                          </button>
                          <button type="button" className="btn sm" onClick={onStopSpeech}>
                            <AppIcon name="stop" /> {t('Itigil')}
                          </button>
                          {ans.suggestSafeCheck && (
                            <button type="button" className="btn sm p" onClick={() => onTab('safe')}>
                              <AppIcon name="shield" /> {t('Suriin sa Safe Ba ’To?')}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }
                if (msg.qa) {
                  const x = msg.qa;
                  const spoken = x.a.map((s, j) => `${j + 1}. ${t(s)}`).join(' ') + (x.n ? ` ${t(x.n)}` : '');
                  return (
                    <div key={msg.id} className="chat-msg ap-row">
                      <span className="chat-mini-av" aria-hidden="true">
                        <AppoLogoSvg />
                      </span>
                      <div className="bub ap">
                        <b>{t(x.l)}</b>
                        <ol>
                          {x.a.map((s, idx) => (
                            <li key={idx}>{t(s)}</li>
                          ))}
                        </ol>
                        {x.n && <p className="nt">{t(x.n)}</p>}
                        <div className="row" style={{margin: '6px 0 0'}}>
                          <button type="button" className="btn sm" onClick={() => onSpeak(spoken)}>
                            <AppIcon name="vol" /> {t('Pakinggan')}
                          </button>
                          <button type="button" className="btn sm" onClick={onStopSpeech}>
                            <AppIcon name="stop" /> {t('Itigil')}
                          </button>
                          {x.go && (
                            <button type="button" className="btn sm p" onClick={() => onTab(x.go!)}>
                              <AppIcon name="shield" /> {t('Suriin sa Safe Ba ’To?')}
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }
                return (
                  <div key={msg.id} className="chat-msg ap-row">
                    <span className="chat-mini-av" aria-hidden="true">
                      <AppoLogoSvg />
                    </span>
                    <div className="bub ap">{t(msg.text || '')}</div>
                  </div>
                );
              })}
            </div>

            <div id="qp" className="chips chat-chips" aria-label={t('Mga karaniwang tanong')}>
              {SOCIAL_QA.map((x, i) => (
                <button key={x.l} type="button" className="btn sm" onClick={() => onSelectQa(i)}>
                  <AppIcon name={x.i} size={18} />
                  {t(x.l)}
                </button>
              ))}
            </div>

            <div className="ask-row chat-composer">
              <input
                className="in"
                id="q"
                value={inputValue}
                onChange={e => setInputValue(e.target.value)}
                placeholder={t('Magtanong…')}
                aria-label={t('Magtanong')}
                onKeyDown={e => {
                  if (e.key === 'Enter') submit();
                }}
              />
              <button type="button" className="icb p" onClick={submit} aria-label={t('Ipadala')}>
                <AppIcon name="next" />
              </button>
              <button type="button" className="icb" onClick={onOpenVoice} aria-label={t('Mikropono')}>
                <AppIcon name="mic" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

