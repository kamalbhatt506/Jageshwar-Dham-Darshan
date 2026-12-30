import React, { useRef } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Camera,
  ChevronDown,
  ChevronUp,
  Compass,
  Video,
  X,
} from 'lucide-react';
import { Language } from '../../data/types';
import { DronePresetId } from '../../data/upgradeTypes';

interface DroneCameraHudProps {
  language: Language;
  preset: DronePresetId;
  altitude: number;
  onSelectPreset: (preset: DronePresetId) => void;
  onMobileFlight: (x: number, z: number, climb: number) => void;
  onCapturePhoto: () => void;
  onExit: () => void;
}

const DRONE_PRESETS: Array<{ id: DronePresetId; en: string; hi: string }> = [
  { id: 'free', en: 'Free Flight', hi: 'मुक्त उड़ान' },
  { id: 'valley-orbit', en: 'Valley Orbit', hi: 'घाटी परिक्रमा' },
  { id: 'shikhara-glide', en: 'Shikhara Glide', hi: 'शिखर दर्शन' },
  { id: 'river-flyover', en: 'Jataganga', hi: 'जटागंगा तट' },
  { id: 'kund-reveal', en: 'Kamal Kund', hi: 'कमल कुंड' },
];

function stopAll(e: React.SyntheticEvent) {
  e.stopPropagation();
}

export const DroneCameraHud: React.FC<DroneCameraHudProps> = ({
  language,
  preset,
  altitude,
  onSelectPreset,
  onMobileFlight,
  onCapturePhoto,
  onExit,
}) => {
  const isHi = language === 'hi';
  const flightStateRef = useRef({ x: 0, z: 0, climb: 0 });

  const setAxis = (patch: Partial<{ x: number; z: number; climb: number }>) => {
    const next = { ...flightStateRef.current, ...patch };
    flightStateRef.current = next;
    onMobileFlight(next.x, next.z, next.climb);
  };

  const resetAxis = () => {
    flightStateRef.current = { x: 0, z: 0, climb: 0 };
    onMobileFlight(0, 0, 0);
  };

  const holdBind = (patch: Partial<{ x: number; z: number; climb: number }>) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.stopPropagation();
      e.currentTarget.setPointerCapture(e.pointerId);
      setAxis(patch);
    },
    onPointerUp: (e: React.PointerEvent) => {
      e.stopPropagation();
      resetAxis();
    },
    onPointerCancel: (e: React.PointerEvent) => {
      e.stopPropagation();
      resetAxis();
    },
    onPointerLeave: () => {
      // Captured pointer handles release cleanly
    },
  });

  return (
    <div className="upg-drone-layer" aria-label={isHi ? 'ड्रोन कैमरा नियंत्रण' : 'Drone Camera HUD'}>
      {/* Subtle aerial viewfinder corners */}
      <div className="upg-drone-reticle" aria-hidden="true">
        <span className="upg-corner tl" />
        <span className="upg-corner tr" />
        <span className="upg-corner bl" />
        <span className="upg-corner br" />
      </div>

      {/* Top telemetry bar */}
      <div
        className="upg-drone-top"
        onPointerDown={stopAll}
        onTouchStart={stopAll}
        onMouseDown={stopAll}
      >
        <div className="upg-drone-status">
          <Video size={14} />
          <span>{isHi ? 'ड्रोन कैमरा' : 'Aerial Drone'}</span>
          <span className="upg-sep" aria-hidden="true">
            ·
          </span>
          <span className="tabular-nums">
            {isHi ? 'ऊँचाई' : 'ALT'} {altitude.toFixed(1)}m
          </span>
          <span className="upg-sep upg-hide-sm" aria-hidden="true">
            ·
          </span>
          <span className="upg-drone-keys upg-hide-sm">
            {preset === 'free'
              ? isHi
                ? 'WASD उड़ान · E/Q ऊपर-नीचे · ड्रैग दृश्य'
                : 'WASD Fly · E/Q Ascend/Descend · Drag Look'
              : isHi
                ? 'सिनेमैटिक पथ सक्रिय · ड्रैग कर मुक्त उड़ान लें'
                : 'Cinematic path active · Drag or press WASD for Free Flight'}
          </span>
        </div>

        <div className="upg-drone-top-btns">
          <button
            type="button"
            className="upg-action-btn is-gold"
            onClick={(e) => {
              e.stopPropagation();
              onCapturePhoto();
            }}
          >
            <Camera size={14} />
            <span>{isHi ? 'फ़ोटो लें' : 'Capture'}</span>
          </button>
          <button
            type="button"
            className="upg-action-btn"
            onClick={(e) => {
              e.stopPropagation();
              onExit();
            }}
          >
            <X size={14} />
            <span>{isHi ? 'बाहर निकलें' : 'Exit Drone'}</span>
          </button>
        </div>
      </div>

      {/* Mobile touch flight controls (shown cleanly on touch/compact screens) */}
      {preset === 'free' && (
        <div
          className="upg-drone-mobile-pads"
          onPointerDown={stopAll}
          onTouchStart={stopAll}
          onMouseDown={stopAll}
        >
          <div className="upg-drone-dpad" aria-label="Horizontal flight controls">
            <button
              type="button"
              className="upg-pad-btn up"
              aria-label="Fly Forward"
              {...holdBind({ z: 1 })}
            >
              <ArrowUp size={16} />
            </button>
            <button
              type="button"
              className="upg-pad-btn left"
              aria-label="Strafe Left"
              {...holdBind({ x: -1 })}
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              className="upg-pad-btn right"
              aria-label="Strafe Right"
              {...holdBind({ x: 1 })}
            >
              <ArrowRight size={16} />
            </button>
            <button
              type="button"
              className="upg-pad-btn down"
              aria-label="Fly Backward"
              {...holdBind({ z: -1 })}
            >
              <ArrowDown size={16} />
            </button>
          </div>

          <div className="upg-drone-altpad" aria-label="Altitude flight controls">
            <button
              type="button"
              className="upg-pad-btn"
              aria-label="Ascend"
              {...holdBind({ climb: 1 })}
            >
              <ChevronUp size={17} />
            </button>
            <span className="upg-pad-label">{isHi ? 'ऊँचाई' : 'ALT'}</span>
            <button
              type="button"
              className="upg-pad-btn"
              aria-label="Descend"
              {...holdBind({ climb: -1 })}
            >
              <ChevronDown size={17} />
            </button>
          </div>
        </div>
      )}

      {/* Bottom preset selector */}
      <div
        className="upg-drone-bottom"
        onPointerDown={stopAll}
        onTouchStart={stopAll}
        onMouseDown={stopAll}
      >
        <div className="upg-drone-preset-bar" role="tablist" aria-label="Drone Camera Presets">
          <Compass size={14} className="upg-preset-icon" aria-hidden="true" />
          {DRONE_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              role="tab"
              aria-selected={preset === p.id}
              className={`upg-preset-btn ${preset === p.id ? 'is-active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                onSelectPreset(p.id);
              }}
            >
              {isHi ? p.hi : p.en}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
