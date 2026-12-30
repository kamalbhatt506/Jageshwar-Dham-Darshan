import React, { useEffect, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Footprints,
  Pause,
  Play,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { DiscoveryPoint, Language } from '../data/types';
import { HERITAGE_ZONE_MAP } from '../data/zones';
import { UI_COPY } from '../data/translations';
import { isSpeechSupported, speakBilingual, stopSpeech } from '../game/PhotoAndVoice';

interface DiscoveryModalProps {
  point: DiscoveryPoint;
  language: Language;
  discoveredCount: number;
  totalCount: number;
  aiDarshanActive?: boolean;
  aiDarshanPaused?: boolean;
  onAiDarshanPrev?: () => void;
  onAiDarshanNext?: () => void;
  onAiDarshanTogglePause?: () => void;
  onAiDarshanStop?: () => void;
  onLanguageChange: (lang: Language) => void;
  onClose: () => void;
}

type DiscoveryTab = 'overview' | 'lore';

export const DiscoveryModal: React.FC<DiscoveryModalProps> = ({
  point,
  language,
  discoveredCount,
  totalCount,
  aiDarshanActive = false,
  aiDarshanPaused = false,
  onAiDarshanPrev,
  onAiDarshanNext,
  onAiDarshanTogglePause,
  onAiDarshanStop,
  onLanguageChange,
  onClose,
}) => {
  const copy = UI_COPY[language];
  const zone = HERITAGE_ZONE_MAP[point.zoneId];
  const [speaking, setSpeaking] = useState(false);
  const [activeTab, setActiveTab] = useState<DiscoveryTab>('overview');
  const speechAvailable = isSpeechSupported();

  // Reset to Overview when switching to a different discovery point
  useEffect(() => {
    setActiveTab('overview');
  }, [point.id]);

  // Clean up Web Speech API narration whenever modal unmounts, point changes, tab switches, or language changes
  useEffect(() => {
    stopSpeech();
    setSpeaking(false);
    return () => {
      stopSpeech();
    };
  }, [language, point.id, activeTab]);

  const handleToggleSpeech = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
    } else {
      const fullText =
        activeTab === 'lore'
          ? `${point.title[language]}. ${copy.loreTabLabel}. ${point.lore.summary[language]} ${point.lore.story[language]} ${copy.beliefsHeading}. ${point.lore.beliefs
              .map((b) => b[language])
              .join(' ')}`
          : `${point.title[language]}. ${point.body[language]} ${point.architectureNote[language]}`;
      speakBilingual(fullText, language, setSpeaking);
    }
  };

  const handleTabChange = (e: React.MouseEvent, tab: DiscoveryTab) => {
    e.stopPropagation();
    if (tab !== activeTab) {
      stopSpeech();
      setSpeaking(false);
      setActiveTab(tab);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="discovery-modal-title"
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="modal-card modal-card-medium">
        <div className="modal-header">
          <div>
            <p className="modal-kicker">
              <span className="discovery-zone-badge">
                <i
                  className="discovery-zone-dot"
                  style={{ backgroundColor: zone.accentHex }}
                  aria-hidden="true"
                />
                <span>{zone.name[language]}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>{String(point.order).padStart(2, '0')}</span>
              <span aria-hidden="true">·</span>
              <span>{point.category[language]}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {discoveredCount}/{totalCount}
              </span>
            </p>
            <h2 id="discovery-modal-title" className="modal-title">
              {point.title[language]}
            </h2>
          </div>

          <div className="modal-header-actions">
            <div className="segmented-control" role="group" aria-label="Card Language">
              <button
                type="button"
                className={`seg-btn ${language === 'en' ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  stopSpeech();
                  onLanguageChange('en');
                }}
              >
                EN
              </button>
              <button
                type="button"
                className={`seg-btn ${language === 'hi' ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  stopSpeech();
                  onLanguageChange('hi');
                }}
              >
                हिंदी
              </button>
            </div>
            <button
              type="button"
              className="icon-close-btn"
              onClick={(e) => {
                e.stopPropagation();
                stopSpeech();
                onClose();
              }}
              aria-label={copy.close}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Bilingual Segmented Tabs: Overview / Lore & Beliefs */}
        <div className="discovery-tabs" role="tablist" aria-label={point.title[language]}>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'overview'}
            className={`discovery-tab-btn ${activeTab === 'overview' ? 'is-active' : ''}`}
            onClick={(e) => handleTabChange(e, 'overview')}
          >
            {copy.overviewTabLabel}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'lore'}
            className={`discovery-tab-btn ${activeTab === 'lore' ? 'is-active' : ''}`}
            onClick={(e) => handleTabChange(e, 'lore')}
          >
            {copy.loreTabLabel}
          </button>
        </div>

        <div className="modal-body modal-scroll">
          {activeTab === 'overview' ? (
            <>
              <p className="discovery-lead">{point.shortDesc[language]}</p>
              <p className="discovery-prose">{point.body[language]}</p>

              <div className="modal-note-block">
                <p>{point.architectureNote[language]}</p>
                <p className="modal-note-sub">{copy.asiNotice}</p>
              </div>
            </>
          ) : (
            <div className="lore-tab-content" role="tabpanel" aria-label={copy.loreTabLabel}>
              <p className="lore-summary-lead">{point.lore.summary[language]}</p>
              <p className="discovery-prose">{point.lore.story[language]}</p>

              <div className="lore-beliefs-block">
                <h3 className="lore-beliefs-heading">{copy.beliefsHeading}</h3>
                <ul className="lore-beliefs-list">
                  {point.lore.beliefs.map((belief, idx) => (
                    <li key={idx}>{belief[language]}</li>
                  ))}
                </ul>
              </div>

              <div className="modal-note-block">
                <p className="modal-note-sub">{copy.loreAsiReminder}</p>
              </div>
            </div>
          )}
        </div>

        {aiDarshanActive && (
          <div className="discovery-ai-bar">
            <span className="discovery-ai-status">
              {zone.name[language]} · {copy.autoDarshanLabel} · {copy.aiDarshanStepPrefix}{' '}
              {point.order}/{totalCount}
            </span>
            <div className="discovery-ai-actions">
              <button
                type="button"
                className="btn-secondary discovery-ai-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  stopSpeech();
                  onAiDarshanPrev?.();
                }}
              >
                <ChevronLeft size={14} />
                <span>{copy.aiDarshanPrev}</span>
              </button>
              <button
                type="button"
                className="btn-secondary discovery-ai-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  onAiDarshanTogglePause?.();
                }}
              >
                {aiDarshanPaused ? <Play size={13} /> : <Pause size={13} />}
                <span>{aiDarshanPaused ? copy.aiDarshanResume : copy.aiDarshanPause}</span>
              </button>
              <button
                type="button"
                className="btn-primary discovery-ai-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  stopSpeech();
                  onAiDarshanNext?.();
                }}
              >
                <span>{copy.aiDarshanNext}</span>
                <ChevronRight size={14} />
              </button>
              <button
                type="button"
                className="btn-secondary discovery-ai-btn"
                onClick={(e) => {
                  e.stopPropagation();
                  stopSpeech();
                  onAiDarshanStop?.();
                }}
              >
                <Footprints size={13} />
                <span>{copy.aiDarshanManual}</span>
              </button>
            </div>
          </div>
        )}

        <div className="modal-footer modal-footer-split">
          {speechAvailable ? (
            <button
              type="button"
              className={`btn-secondary ${speaking ? 'is-speaking' : ''}`}
              title={copy.listenLoreHint}
              onClick={handleToggleSpeech}
            >
              {speaking ? <VolumeX size={15} /> : <Volume2 size={15} />}
              <span>{speaking ? copy.stopListeningButton : copy.listenButton}</span>
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            className="btn-primary"
            onClick={(e) => {
              e.stopPropagation();
              stopSpeech();
              onClose();
            }}
          >
            {aiDarshanActive && !aiDarshanPaused && point.order < totalCount
              ? copy.aiDarshanNext
              : copy.continueExploring}
          </button>
        </div>
      </div>
    </div>
  );
};
