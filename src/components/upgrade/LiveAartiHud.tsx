import React from 'react';
import { Bell, Flame, Flower2, Music, Play, Square, Wind, X } from 'lucide-react';
import { AartiTrackId, Language } from '../../data/types';

interface LiveAartiHudProps {
  language: Language;
  aartiTrack: AartiTrackId;
  aartiPlaying: boolean;
  onSelectTrack: (track: AartiTrackId) => void;
  onToggleMusic: () => void;
  onRingBell: () => void;
  onPlayShankh: () => void;
  onPlayDamaru: () => void;
  onShowerPetals: () => void;
  onOpenInteractiveThali: () => void;
  onExit: () => void;
}

function stopAll(e: React.SyntheticEvent) {
  e.stopPropagation();
}

export const LiveAartiHud: React.FC<LiveAartiHudProps> = ({
  language,
  aartiTrack,
  aartiPlaying,
  onSelectTrack,
  onToggleMusic,
  onRingBell,
  onPlayShankh,
  onPlayDamaru,
  onShowerPetals,
  onOpenInteractiveThali,
  onExit,
}) => {
  const isHi = language === 'hi';

  return (
    <div
      className="upg-live-aarti-layer"
      aria-label={isHi ? 'लाइव महाआरती अनुभव' : 'Live Maha Aarti Experience'}
    >
      <div
        className="upg-live-aarti-top"
        onPointerDown={stopAll}
        onTouchStart={stopAll}
        onMouseDown={stopAll}
      >
        <div className="upg-live-aarti-heading">
          <span className="upg-live-aarti-kicker">
            {isHi ? 'संध्या महाआरती · जागेश्वर प्रांगण' : 'Sandhya Maha Aarti · Jageshwar Courtyard'}
          </span>
          <h2 className="upg-live-aarti-title">
            {isHi ? 'श्री जागेश्वर महादेव लाइव आरती' : 'Shri Jageshwar Mahadev Live Aarti'}
          </h2>
        </div>

        <button
          type="button"
          className="upg-action-btn"
          onClick={(e) => {
            e.stopPropagation();
            onExit();
          }}
        >
          <X size={14} />
          <span>{isHi ? 'वापस चलें' : 'Exit Aarti'}</span>
        </button>
      </div>

      <div
        className="upg-live-aarti-dock"
        onPointerDown={stopAll}
        onTouchStart={stopAll}
        onMouseDown={stopAll}
      >
        <div className="upg-live-aarti-tracks">
          <button
            type="button"
            className={`upg-track-chip ${aartiTrack === 'shiv' ? 'is-active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectTrack('shiv');
            }}
          >
            {isHi ? 'ॐ जय शिव ओंकारा' : 'Om Jai Shiv Omkara'}
          </button>
          <button
            type="button"
            className={`upg-track-chip ${aartiTrack === 'jagdish' ? 'is-active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onSelectTrack('jagdish');
            }}
          >
            {isHi ? 'ॐ जय जगदीश हरे' : 'Om Jai Jagdish Hare'}
          </button>
          <button
            type="button"
            className={`upg-action-btn ${aartiPlaying ? 'is-gold' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleMusic();
            }}
          >
            {aartiPlaying ? <Square size={13} /> : <Play size={13} />}
            <span>{aartiPlaying ? (isHi ? 'रोकें' : 'Stop') : isHi ? 'आरती सुनें' : 'Play'}</span>
          </button>
        </div>

        <div className="upg-live-aarti-controls">
          <button
            type="button"
            className="upg-ritual-btn"
            onClick={(e) => {
              e.stopPropagation();
              onRingBell();
            }}
          >
            <Bell size={15} />
            <span>{isHi ? 'घंटी' : 'Bell'}</span>
          </button>
          <button
            type="button"
            className="upg-ritual-btn"
            onClick={(e) => {
              e.stopPropagation();
              onPlayShankh();
            }}
          >
            <Wind size={15} />
            <span>{isHi ? 'शंख' : 'Shankh'}</span>
          </button>
          <button
            type="button"
            className="upg-ritual-btn"
            onClick={(e) => {
              e.stopPropagation();
              onPlayDamaru();
            }}
          >
            <Music size={15} />
            <span>{isHi ? 'डमरू' : 'Damaru'}</span>
          </button>
          <button
            type="button"
            className="upg-ritual-btn"
            onClick={(e) => {
              e.stopPropagation();
              onShowerPetals();
            }}
          >
            <Flower2 size={15} />
            <span>{isHi ? 'पुष्प वर्षा' : 'Petals'}</span>
          </button>
          <button
            type="button"
            className="upg-ritual-btn is-gold"
            onClick={(e) => {
              e.stopPropagation();
              onOpenInteractiveThali();
            }}
          >
            <Flame size={15} />
            <span>{isHi ? 'आरती थाली घुमाएँ' : 'Swirl Aarti Thali'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
