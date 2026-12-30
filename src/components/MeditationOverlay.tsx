import React, { useEffect, useRef, useState } from 'react';
import { Check, X } from 'lucide-react';
import { UI_COPY } from '../data/translations';
import { Language } from '../data/types';

interface MeditationOverlayProps {
  language: Language;
  anchor: 'forest' | 'river';
  onBreathPhase: (phase: 'inhale' | 'hold' | 'exhale') => void;
  onComplete: () => void;
  onExit: () => void;
}

const DURATION_OPTIONS = [1, 3, 5] as const;

// 4s Inhale -> 4s Hold -> 6s Exhale (14s total cycle)
const INHALE_S = 4;
const HOLD_S = 4;
const EXHALE_S = 6;
const CYCLE_S = INHALE_S + HOLD_S + EXHALE_S;

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = s % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export const MeditationOverlay: React.FC<MeditationOverlayProps> = ({
  language,
  anchor,
  onBreathPhase,
  onComplete,
  onExit,
}) => {
  const copy = UI_COPY[language];
  const [durationMin, setDurationMin] = useState<1 | 3 | 5>(1);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [sessionDone, setSessionDone] = useState(false);

  const lastPhaseRef = useRef<'inhale' | 'hold' | 'exhale' | null>(null);
  const milestoneDoneRef = useRef(false);

  const totalSec = durationMin * 60;
  const remainingSec = Math.max(0, totalSec - elapsedSec);

  // Smooth 20fps meditation timer & breathing phase tracker
  useEffect(() => {
    let lastMs = performance.now();
    let accumSec = 0;
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastMs) / 1000;
      lastMs = now;
      accumSec = Math.min(totalSec, accumSec + dt);
      setElapsedSec(accumSec);
      if (accumSec >= 14 && !milestoneDoneRef.current) {
        milestoneDoneRef.current = true;
        onComplete();
      }
      if (accumSec >= totalSec) {
        setSessionDone(true);
      }
    }, 50);

    return () => window.clearInterval(timer);
  }, [totalSec, onComplete]);

  // Compute current breathing phase & circle scale
  const cyclePos = elapsedSec % CYCLE_S;
  let phase: 'inhale' | 'hold' | 'exhale' = 'inhale';
  let scale = 0.72;
  if (cyclePos < INHALE_S) {
    phase = 'inhale';
    const t = cyclePos / INHALE_S;
    const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);
    scale = 0.72 + eased * 0.48;
  } else if (cyclePos < INHALE_S + HOLD_S) {
    phase = 'hold';
    scale = 1.2;
  } else {
    phase = 'exhale';
    const t = (cyclePos - INHALE_S - HOLD_S) / EXHALE_S;
    const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);
    scale = 1.2 - eased * 0.48;
  }

  useEffect(() => {
    if (sessionDone) return;
    if (lastPhaseRef.current !== phase) {
      lastPhaseRef.current = phase;
      onBreathPhase(phase);
    }
  }, [phase, sessionDone, onBreathPhase]);

  const phaseLabel = (() => {
    if (sessionDone) {
      return language === 'hi' ? 'ध्यान सत्र पूर्ण · शांति' : 'Session Complete · Peace';
    }
    if (phase === 'inhale') return language === 'hi' ? 'श्वास लें' : 'Inhale';
    if (phase === 'hold') return language === 'hi' ? 'शांत ठहरें' : 'Hold';
    return language === 'hi' ? 'श्वास छोड़ें' : 'Exhale';
  })();

  const phaseSub = (() => {
    if (sessionDone) {
      return language === 'hi'
        ? 'जब तैयार हों, शांत मन से प्रांगण में लौटें।'
        : 'Return to the temple valley whenever you feel ready.';
    }
    if (phase === 'inhale') {
      return language === 'hi' ? 'देवदार की शीतल वायु भीतर लें' : 'Draw in cool Himalayan deodar air';
    }
    if (phase === 'hold') {
      return language === 'hi' ? 'मौन में स्थिर रहें' : 'Rest gently in stillness';
    }
    return language === 'hi' ? 'जटागंगा की धारा संग तनाव छोड़ें' : 'Release tension with the flowing stream';
  })();

  const locationTitle =
    anchor === 'forest'
      ? language === 'hi'
        ? 'देवदार वन ध्यान आसन'
        : 'Deodar Forest Sanctuary'
      : language === 'hi'
        ? 'जटागंगा तट ध्यान आसन'
        : 'Jataganga Riverbank Sanctuary';

  const stop = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  return (
    <div
      className="meditation-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={copy.meditationTitle}
      onPointerDown={stop}
      onTouchStart={stop}
      onWheel={stop}
    >
      {/* Discreet Top Bar: Location, 1/3/5 min selector, Remaining Clock */}
      <div className="meditation-top-bar">
        <div className="meditation-meta">
          <span className="meditation-kicker">{locationTitle}</span>
          <span aria-hidden="true">·</span>
          <span className="meditation-clock tabular-nums">{formatClock(remainingSec)}</span>
        </div>

        <div className="meditation-durations" role="group" aria-label="Meditation Duration">
          {DURATION_OPTIONS.map((m) => (
            <button
              key={m}
              type="button"
              className={`seg-btn ${durationMin === m ? 'is-active' : ''}`}
              onClick={() => {
                setDurationMin(m);
                setElapsedSec(0);
                setSessionDone(false);
              }}
            >
              {m} {language === 'hi' ? 'मिनट' : 'min'}
            </button>
          ))}
        </div>
      </div>

      {/* Center Minimalist Breathing Circle over Slow-Orbiting 3D Valley */}
      <div className="meditation-center">
        <div className="breath-ring-outer" style={{ transform: `scale(${scale.toFixed(3)})` }}>
          <div className="breath-ring-inner" />
        </div>
        <div className="breath-text-stack">
          <div className="breath-phase-label">{phaseLabel}</div>
          <div className="breath-phase-sub">{phaseSub}</div>
        </div>
      </div>

      {/* Discreet Bottom Exit */}
      <div className="meditation-bottom-bar">
        <button type="button" className="btn-secondary" onClick={onExit}>
          {sessionDone ? <Check size={15} /> : <X size={15} />}
          <span>
            {sessionDone
              ? copy.continueExploring
              : language === 'hi'
                ? 'ध्यान समाप्त करें'
                : 'End Meditation'}
          </span>
        </button>
      </div>
    </div>
  );
};
