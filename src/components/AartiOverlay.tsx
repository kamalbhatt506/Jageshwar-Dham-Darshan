import React, { useRef, useState } from 'react';
import { Bell, Check, Flower2, Music, Play, Sparkles, Square, Wind, X } from 'lucide-react';
import { UI_COPY } from '../data/translations';
import { AartiTrackId, Language } from '../data/types';

interface AartiOverlayProps {
  language: Language;
  aartiTrack: AartiTrackId;
  aartiPlaying: boolean;
  onSelectAartiTrack: (track: AartiTrackId) => void;
  onToggleAartiMusic: () => void;
  onRingBell: () => void;
  onPlayShankh: () => void;
  onPlayDamaru: () => void;
  onFlowerBurst: () => void;
  onComplete: () => void;
  onClose: () => void;
}

interface TrailPoint {
  x: number;
  y: number;
  id: number;
}

export const AartiOverlay: React.FC<AartiOverlayProps> = ({
  language,
  aartiTrack,
  aartiPlaying,
  onSelectAartiTrack,
  onToggleAartiMusic,
  onRingBell,
  onPlayShankh,
  onPlayDamaru,
  onFlowerBurst,
  onComplete,
  onClose,
}) => {
  const copy = UI_COPY[language];
  const stageRef = useRef<HTMLDivElement | null>(null);
  const lastAngleRef = useRef<number | null>(null);
  const accumAngleRef = useRef<number>(0);
  const trailSeqRef = useRef<number>(1);
  const completedNotifiedRef = useRef<boolean>(false);

  const [pos, setPos] = useState<{ x: number; y: number }>(() => ({
    x: typeof window !== 'undefined' ? window.innerWidth * 0.5 : 420,
    y: typeof window !== 'undefined' ? window.innerHeight * 0.56 : 360,
  }));
  const [circles, setCircles] = useState<number>(0);
  const [trail, setTrail] = useState<TrailPoint[]>([]);

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = e.clientX;
    const y = e.clientY;
    setPos({ x, y });

    // Append glowing warm trail point
    const nextId = trailSeqRef.current++;
    setTrail((prev) => [...prev.slice(-16), { x, y, id: nextId }]);

    // Track gentle clockwise/counter-clockwise circular motion around sanctum center
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.48;
    const dist = Math.hypot(x - cx, y - cy);
    if (dist > 34) {
      const ang = Math.atan2(y - cy, x - cx);
      if (lastAngleRef.current !== null) {
        let delta = ang - lastAngleRef.current;
        while (delta > Math.PI) delta -= Math.PI * 2;
        while (delta < -Math.PI) delta += Math.PI * 2;
        if (Math.abs(delta) < 0.75) {
          accumAngleRef.current += Math.abs(delta);
          if (accumAngleRef.current >= Math.PI * 1.95) {
            accumAngleRef.current = 0;
            setCircles((c) => c + 1);
            if (!completedNotifiedRef.current) {
              completedNotifiedRef.current = true;
              onComplete();
            }
            onFlowerBurst();
            onRingBell();
          }
        }
      }
      lastAngleRef.current = ang;
    }
  };

  const stop = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  const handleDone = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!completedNotifiedRef.current) {
      completedNotifiedRef.current = true;
      onComplete();
    }
    onClose();
  };

  return (
    <div
      ref={stageRef}
      className="aarti-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={copy.performAartiLabel}
      onPointerDown={handleStagePointerMove}
      onPointerMove={handleStagePointerMove}
    >
      {/* Top minimalist header over live 3D sanctum */}
      <div className="aarti-top-bar" onPointerDown={stop} onMouseDown={stop} onTouchStart={stop}>
        <div className="aarti-heading">
          <span className="aarti-kicker">
            {language === 'hi'
              ? 'गर्भगृह संध्या एवं प्रातः आरती'
              : 'Inner Sanctum Ritual · Live 3D View'}
          </span>
          <h2 className="aarti-title">
            {language === 'hi'
              ? 'माउस या स्पर्श से पीतल की आरती थाली को गोल घुमाएँ'
              : 'Glide your pointer or finger in slow circles to offer Aarti'}
          </h2>
        </div>

        <div className="aarti-top-right">
          <div className="aarti-counter tabular-nums">
            <Sparkles size={14} />
            <span>
              {language === 'hi' ? `परिक्रमा चक्र: ${circles}` : `Aarti Circles: ${circles}`}
            </span>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label={copy.close}
          >
            <X size={18} />
          </button>
        </div>
      </div>

      {/* Subtle golden arc trail following the brass diya thali */}
      <svg className="aarti-trail-svg" aria-hidden="true">
        {trail.map((pt, idx) => {
          const frac = (idx + 1) / Math.max(1, trail.length);
          return (
            <circle
              key={pt.id}
              cx={pt.x}
              cy={pt.y - 16}
              r={4 + frac * 11}
              fill={`rgba(255, 198, 92, ${(frac * 0.28).toFixed(2)})`}
            />
          );
        })}
      </svg>

      {/* Procedural Brass Aarti Thali & Flickering Diya Flame */}
      <div
        className="aarti-thali-cursor"
        style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
        aria-hidden="true"
      >
        <svg viewBox="0 0 120 120" width="108" height="108">
          <defs>
            <radialGradient id="aartiGlow" cx="50%" cy="40%" r="50%">
              <stop offset="0%" stopColor="#fff2b8" stopOpacity="0.95" />
              <stop offset="45%" stopColor="#ff9f2e" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#ff7b00" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="brassRim" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f3cf7a" />
              <stop offset="50%" stopColor="#c58a34" />
              <stop offset="100%" stopColor="#855618" />
            </linearGradient>
          </defs>
          {/* Warm flame halo */}
          <circle cx="60" cy="46" r="48" fill="url(#aartiGlow)" />
          {/* Brass Thali Plate */}
          <ellipse cx="60" cy="74" rx="44" ry="20" fill="url(#brassRim)" stroke="#fce29c" strokeWidth="1.6" />
          <ellipse cx="60" cy="73" rx="35" ry="14" fill="#a87022" stroke="#f0c86d" strokeWidth="1" />
          {/* Marigold petals & kumkum bowls on plate */}
          <circle cx="38" cy="73" r="5" fill="#f58a1f" />
          <circle cx="44" cy="78" r="4.5" fill="#f5b324" />
          <circle cx="80" cy="74" r="5" fill="#d93b2b" stroke="#f0c86d" strokeWidth="1" />
          {/* Central Brass Diya Lamp */}
          <path d="M48 68 Q60 77 72 68 L69 62 Q60 66 51 62 Z" fill="#e6b450" stroke="#7d4f12" strokeWidth="1" />
          {/* Flickering Sacred Flame */}
          <path
            className="aarti-flame-path"
            d="M60 32 C66 44 68 54 60 62 C52 54 54 44 60 32 Z"
            fill="#ff9e24"
          />
          <path
            className="aarti-flame-core"
            d="M60 41 C63.5 48 64 54 60 59 C56 54 56.5 48 60 41 Z"
            fill="#fff8d6"
          />
        </svg>
      </div>

      {/* Bottom Sacred Controls Bar */}
      <div className="aarti-bottom-bar" onPointerDown={stop} onMouseDown={stop} onTouchStart={stop}>
        <div className="aarti-music-row">
          <button
            type="button"
            className={`aarti-track-chip ${aartiTrack === 'jagdish' ? 'is-selected' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectAartiTrack('jagdish');
            }}
          >
            {copy.aartiTrackJagdish}
          </button>
          <button
            type="button"
            className={`aarti-track-chip ${aartiTrack === 'shiv' ? 'is-selected' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectAartiTrack('shiv');
            }}
          >
            {copy.aartiTrackShiv}
          </button>
          <button
            type="button"
            className={`btn-secondary aarti-play-btn ${aartiPlaying ? 'is-speaking' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleAartiMusic();
            }}
          >
            {aartiPlaying ? <Square size={13} /> : <Play size={13} />}
            <span>{aartiPlaying ? copy.aartiStop : copy.aartiPlay}</span>
          </button>
        </div>

        <div className="aarti-actions-row">
          <button
            type="button"
            className="btn-secondary"
            onClick={(e) => {
              e.stopPropagation();
              onFlowerBurst();
            }}
          >
            <Flower2 size={15} />
            <span>{language === 'hi' ? 'पुष्प वर्षा' : 'Marigold Shower'}</span>
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={(e) => {
              e.stopPropagation();
              onRingBell();
            }}
          >
            <Bell size={15} />
            <span>{copy.bellLabel}</span>
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={(e) => {
              e.stopPropagation();
              onPlayShankh();
            }}
          >
            <Wind size={15} />
            <span>{copy.shankhLabel}</span>
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={(e) => {
              e.stopPropagation();
              onPlayDamaru();
            }}
          >
            <Music size={15} />
            <span>{copy.damaruLabel}</span>
          </button>

          <button type="button" className="btn-primary" onClick={handleDone}>
            <Check size={15} />
            <span>{language === 'hi' ? 'आरती पूर्ण करें' : 'Complete Aarti'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
