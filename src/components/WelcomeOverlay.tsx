import React, { useEffect } from 'react';
import { AvatarConfig, ExplorationMode, Language } from '../data/types';
import { UI_COPY } from '../data/translations';

interface WelcomeOverlayProps {
  ready: boolean;
  language: Language;
  explorationMode: ExplorationMode;
  avatar: AvatarConfig;
  discoveredCount: number;
  onLanguageChange: (lang: Language) => void;
  onModeChange: (mode: ExplorationMode) => void;
  onAvatarChange: (patch: Partial<AvatarConfig>) => void;
  onStart: () => void;
  onStartCinematicIntro?: () => void;
}

export const WelcomeOverlay: React.FC<WelcomeOverlayProps> = ({
  ready,
  language,
  explorationMode,
  avatar,
  discoveredCount,
  onLanguageChange,
  onModeChange,
  onAvatarChange,
  onStart,
  onStartCinematicIntro,
}) => {
  const copy = UI_COPY[language];
  const isTouch =
    typeof window !== 'undefined' &&
    ('ontouchstart' in window || navigator.maxTouchPoints > 0);

  useEffect(() => {
    if (!ready) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'INPUT') return;
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ready, onStart]);

  return (
    <div
      className="welcome-overlay"
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="welcome-scrim" />

      <div className="welcome-content">
        <div className="welcome-top-row">
          <div className="segmented-control" role="group" aria-label="Language">
            <button
              type="button"
              className={`seg-btn ${language === 'en' ? 'is-active' : ''}`}
              onClick={() => onLanguageChange('en')}
            >
              English
            </button>
            <button
              type="button"
              className={`seg-btn ${language === 'hi' ? 'is-active' : ''}`}
              onClick={() => onLanguageChange('hi')}
            >
              हिंदी
            </button>
          </div>
        </div>

        <div className="welcome-brand">
          <svg
            className="welcome-emblem"
            viewBox="0 0 72 72"
            width="54"
            height="54"
            aria-hidden="true"
          >
            <circle cx="36" cy="9" r="3" fill="currentColor" />
            <path d="M36 12 L39 17 H33 Z" fill="currentColor" />
            <ellipse
              cx="36"
              cy="20"
              rx="7.5"
              ry="2.6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <path
              d="M28 24 H44 L47 36 H25 Z M23 38 H49 L52 46 H20 Z M18 48 H54 V62 H18 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path
              d="M31 62 V51 C31 48 41 48 41 51 V62"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            />
            <line x1="11" y1="62" x2="61" y2="62" stroke="currentColor" strokeWidth="2" />
          </svg>

          <p className="welcome-kicker">{copy.locationLine}</p>
          <h1 className="welcome-title">{copy.title}</h1>
          <p className="welcome-subtitle">{copy.subtitle}</p>
        </div>

        <div className="welcome-mode-grid welcome-mode-grid-3" role="radiogroup" aria-label="Exploration Mode">
          <button
            type="button"
            className={`mode-choice ${explorationMode === 'guided' ? 'is-selected' : ''}`}
            onClick={() => onModeChange('guided')}
          >
            <span className="mode-choice-title">{copy.guidedMode}</span>
            <span className="mode-choice-desc">{copy.guidedDesc}</span>
          </button>
          <button
            type="button"
            className={`mode-choice ${explorationMode === 'free' ? 'is-selected' : ''}`}
            onClick={() => onModeChange('free')}
          >
            <span className="mode-choice-title">{copy.freeMode}</span>
            <span className="mode-choice-desc">{copy.freeDesc}</span>
          </button>
          <button
            type="button"
            className={`mode-choice ${explorationMode === 'riddle' ? 'is-selected' : ''}`}
            onClick={() => onModeChange('riddle')}
          >
            <span className="mode-choice-title">{copy.riddleMode}</span>
            <span className="mode-choice-desc">{copy.riddleDesc}</span>
          </button>
        </div>

        {/* Traditional Pilgrim Attire Toggles */}
        <div className="welcome-avatar-box" aria-label={copy.avatarSection}>
          <div className="welcome-avatar-toggles">
            <button
              type="button"
              className={`avatar-opt-btn ${avatar.kumaoniCap ? 'is-on' : ''}`}
              onClick={() => onAvatarChange({ kumaoniCap: !avatar.kumaoniCap })}
            >
              <span>{copy.kumaoniCapLabel}</span>
              <span className="avatar-opt-state">{avatar.kumaoniCap ? 'ON' : 'OFF'}</span>
            </button>
            <button
              type="button"
              className={`avatar-opt-btn ${avatar.saffronShawl ? 'is-on' : ''}`}
              onClick={() => onAvatarChange({ saffronShawl: !avatar.saffronShawl })}
            >
              <span>{copy.saffronShawlLabel}</span>
              <span className="avatar-opt-state">{avatar.saffronShawl ? 'ON' : 'OFF'}</span>
            </button>
          </div>
        </div>

        <div className="welcome-actions upg-welcome-actions">
          <button
            type="button"
            className="btn-primary btn-lg"
            disabled={!ready}
            onClick={onStart}
          >
            {!ready
              ? copy.preparingWorld
              : discoveredCount > 0
                ? copy.resumeDarshan
                : copy.beginDarshan}
          </button>
          {onStartCinematicIntro && ready && (
            <button
              type="button"
              className="btn-secondary btn-lg upg-welcome-intro-btn"
              onClick={onStartCinematicIntro}
            >
              {language === 'hi' ? 'सिनेमैटिक परिचय' : 'Cinematic Intro'}
            </button>
          )}
        </div>

        <p className="welcome-hint">
          {isTouch ? copy.controlsHintMobile : copy.controlsHintDesktop}
        </p>
        <p className="welcome-disclaimer">{copy.approximationNotice}</p>
      </div>
    </div>
  );
};
