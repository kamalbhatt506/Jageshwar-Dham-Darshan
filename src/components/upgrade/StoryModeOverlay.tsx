import React, { useEffect, useState } from 'react';
import {
  Bell,
  ChevronLeft,
  ChevronRight,
  Flame,
  Flower2,
  Pause,
  Play,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { STORY_CHAPTERS } from '../../data/storyChapters';
import { Language } from '../../data/types';
import { isSpeechSupported, speakBilingual, stopSpeech } from '../../game/PhotoAndVoice';

interface StoryModeOverlayProps {
  language: Language;
  chapterIndex: number;
  progress: number; // 0..1
  paused: boolean;
  onTogglePause: () => void;
  onGoToChapter: (idx: number) => void;
  onInteractiveCue: (kind: 'bell' | 'shankh' | 'aarti' | 'diya') => void;
  onExit: () => void;
}

function stopAll(e: React.SyntheticEvent) {
  e.stopPropagation();
}

export const StoryModeOverlay: React.FC<StoryModeOverlayProps> = ({
  language,
  chapterIndex,
  progress,
  paused,
  onTogglePause,
  onGoToChapter,
  onInteractiveCue,
  onExit,
}) => {
  const isHi = language === 'hi';
  const clampedIdx = Math.max(0, Math.min(STORY_CHAPTERS.length - 1, chapterIndex));
  const chapter = STORY_CHAPTERS[clampedIdx];
  const [speaking, setSpeaking] = useState(false);
  const [cueDone, setCueDone] = useState(false);

  useEffect(() => {
    setCueDone(false);
    stopSpeech();
    setSpeaking(false);
  }, [clampedIdx, language]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const handleToggleVoice = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
    } else {
      speakBilingual(chapter.narration[language], language, setSpeaking);
    }
  };

  const renderCueIcon = (kind: 'bell' | 'shankh' | 'aarti' | 'diya') => {
    if (kind === 'bell') return <Bell size={14} />;
    if (kind === 'shankh') return <Wind size={14} />;
    if (kind === 'aarti') return <Flower2 size={14} />;
    return <Flame size={14} />;
  };

  const pct = Math.max(0, Math.min(100, Math.round(progress * 100)));

  return (
    <div
      className="upg-story-layer"
      aria-label={isHi ? 'सिनेमैटिक कथा मोड' : 'Cinematic Story Mode'}
    >
      <div className="upg-letterbox-bar upg-letterbox-top is-slim" aria-hidden="true" />

      <div
        className="upg-story-top"
        onPointerDown={stopAll}
        onTouchStart={stopAll}
        onMouseDown={stopAll}
      >
        <div className="upg-story-chapters" role="tablist" aria-label="Story Chapters">
          {STORY_CHAPTERS.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              role="tab"
              aria-selected={idx === clampedIdx}
              className={`upg-chapter-step ${idx === clampedIdx ? 'is-active' : ''} ${
                idx < clampedIdx ? 'is-done' : ''
              }`}
              onClick={(e) => {
                e.stopPropagation();
                onGoToChapter(idx);
              }}
              title={ch.title[language]}
            >
              <span className="tabular-nums">{ch.number}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="upg-action-btn"
          onClick={(e) => {
            e.stopPropagation();
            stopSpeech();
            onExit();
          }}
        >
          <X size={14} />
          <span>{isHi ? 'कथा समाप्त करें' : 'Exit Story'}</span>
        </button>
      </div>

      <div
        className="upg-story-card"
        onPointerDown={stopAll}
        onTouchStart={stopAll}
        onMouseDown={stopAll}
      >
        <div className="upg-story-head">
          <div>
            <p className="upg-story-sub">{chapter.subtitle[language]}</p>
            <h2 className="upg-story-title">{chapter.title[language]}</h2>
          </div>

          <div className="upg-story-transport">
            {isSpeechSupported() && (
              <button
                type="button"
                className={`upg-icon-btn ${speaking ? 'is-gold' : ''}`}
                onClick={handleToggleVoice}
                title={speaking ? (isHi ? 'वाचन रोकें' : 'Stop Voice') : isHi ? 'कथा सुनें' : 'Listen'}
                aria-label={speaking ? 'Stop narration' : 'Listen to narration'}
              >
                {speaking ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
            )}
            <button
              type="button"
              className="upg-icon-btn"
              disabled={clampedIdx === 0}
              onClick={(e) => {
                e.stopPropagation();
                onGoToChapter(clampedIdx - 1);
              }}
              aria-label={isHi ? 'पिछला अध्याय' : 'Previous Chapter'}
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="upg-icon-btn is-gold"
              onClick={(e) => {
                e.stopPropagation();
                onTogglePause();
              }}
              aria-label={paused ? (isHi ? 'जारी रखें' : 'Resume') : isHi ? 'विराम' : 'Pause'}
            >
              {paused ? <Play size={15} /> : <Pause size={15} />}
            </button>
            <button
              type="button"
              className="upg-icon-btn"
              disabled={clampedIdx >= STORY_CHAPTERS.length - 1}
              onClick={(e) => {
                e.stopPropagation();
                onGoToChapter(clampedIdx + 1);
              }}
              aria-label={isHi ? 'अगला अध्याय' : 'Next Chapter'}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>

        <p className="upg-story-narration">{chapter.narration[language]}</p>

        <div className="upg-story-footer">
          <span className="upg-story-reflection">{chapter.reflection[language]}</span>
          {chapter.interactiveCue && (
            <button
              type="button"
              className={`upg-action-btn ${cueDone ? 'is-done' : 'is-gold'}`}
              onClick={(e) => {
                e.stopPropagation();
                onInteractiveCue(chapter.interactiveCue!.kind);
                setCueDone(true);
              }}
            >
              {renderCueIcon(chapter.interactiveCue.kind)}
              <span>{chapter.interactiveCue.label[language]}</span>
            </button>
          )}
        </div>

        <div className="upg-story-progress-track">
          <div className="upg-story-progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
};
