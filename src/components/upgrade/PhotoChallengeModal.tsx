import React from 'react';
import { Camera, CheckCircle2, Compass, Star, Video, X } from 'lucide-react';
import { PHOTO_CHALLENGES } from '../../data/photoChallenges';
import { Language } from '../../data/types';
import { PhotoChallengeResult } from '../../data/upgradeTypes';

interface PhotoChallengeModalProps {
  language: Language;
  completedMap: Record<string, PhotoChallengeResult>;
  onFastTravelNear: (x: number, z: number, labelEn: string, labelHi: string) => void;
  onLaunchDrone: () => void;
  onCaptureNow: () => void;
  onClose: () => void;
}

function stopAll(e: React.SyntheticEvent) {
  e.stopPropagation();
}

export const PhotoChallengeModal: React.FC<PhotoChallengeModalProps> = ({
  language,
  completedMap,
  onFastTravelNear,
  onLaunchDrone,
  onCaptureNow,
  onClose,
}) => {
  const isHi = language === 'hi';
  const completedCount = Object.keys(completedMap).length;
  const totalStars = Object.values(completedMap).reduce((sum, r) => sum + r.stars, 0);
  const maxStars = PHOTO_CHALLENGES.length * 3;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isHi ? 'फ़ोटोग्राफ़ी चुनौतियाँ' : 'Photography Challenges'}
      onPointerDown={stopAll}
      onTouchStart={stopAll}
      onMouseDown={stopAll}
      onWheel={stopAll}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-card-large upg-modal-card">
        <div className="modal-header">
          <div>
            <p className="upg-modal-kicker">
              {isHi ? 'स्थान-आधारित 3D फ्रेमिंग मूल्यांकन' : 'Location-Based 3D Framing Objectives'}
              <span className="upg-sep">·</span>
              <span className="tabular-nums">
                {completedCount}/{PHOTO_CHALLENGES.length}
              </span>
              <span className="upg-sep">·</span>
              <span className="tabular-nums">
                ★ {totalStars}/{maxStars}
              </span>
            </p>
            <h2 className="modal-title">
              {isHi ? 'विरासत फ़ोटोग्राफ़ी चुनौतियाँ' : 'Heritage Photography Challenges'}
            </h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label={isHi ? 'बंद करें' : 'Close'}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body upg-list-body">
          <p className="upg-intro-note">
            {isHi
              ? 'प्रत्येक पावन स्थल के पास जाएँ, कैमरे से स्पष्ट फ्रेम बनाएँ और HUD या ड्रोन मोड में फ़ोटो कैप्चर बटन दबाएँ। आपका वास्तविक 3D कैमरा कोण और दूरी स्वतः 1–3 स्टार स्कोर प्रदान करेगी।'
              : 'Walk near each landmark, frame it clearly in your camera view, and press the Capture Postcard button in the HUD or Drone Camera. Your live 3D camera alignment and distance earn 1 to 3 stars automatically.'}
          </p>

          <div className="upg-card-grid">
            {PHOTO_CHALLENGES.map((ch) => {
              const result = completedMap[ch.id];
              const stars = result?.stars ?? 0;
              // Compute a friendly nearby vantage point facing the target
              const vantageX = ch.targetPos.x * 0.6;
              const vantageZ = Math.min(20, ch.targetPos.z + 9.5);

              return (
                <div
                  key={ch.id}
                  className={`upg-challenge-card ${result ? 'is-complete' : ''}`}
                >
                  <div className="upg-challenge-head">
                    <div className="upg-challenge-num tabular-nums">
                      {result ? (
                        <CheckCircle2 size={15} className="upg-done-icon" />
                      ) : (
                        <span>0{ch.order}</span>
                      )}
                      <span>{ch.title[language]}</span>
                    </div>
                    <div className="upg-stars" aria-label={`${stars} of 3 stars`}>
                      {[1, 2, 3].map((n) => (
                        <Star
                          key={n}
                          size={14}
                          className={n <= stars ? 'upg-star-filled' : 'upg-star-empty'}
                          fill={n <= stars ? 'currentColor' : 'none'}
                        />
                      ))}
                    </div>
                  </div>

                  <p className="upg-challenge-obj">{ch.objective[language]}</p>
                  <p className="upg-challenge-hint">{ch.hint[language]}</p>

                  <div className="upg-challenge-actions">
                    {ch.requiresDrone ? (
                      <button
                        type="button"
                        className="upg-mini-cta is-gold"
                        onClick={() => {
                          onClose();
                          onLaunchDrone();
                        }}
                      >
                        <Video size={13} />
                        <span>{isHi ? 'ड्रोन मोड खोलें' : 'Launch Drone'}</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="upg-mini-cta"
                        onClick={() => {
                          onFastTravelNear(vantageX, vantageZ, ch.title.en, ch.title.hi);
                          onClose();
                        }}
                      >
                        <Compass size={13} />
                        <span>{isHi ? 'निकट जाएँ' : 'Go Near Spot'}</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn-primary"
            onClick={() => {
              onClose();
              onCaptureNow();
            }}
          >
            <Camera size={15} />
            <span>{isHi ? 'वर्तमान दृश्य की फ़ोटो लें' : 'Capture Current View'}</span>
          </button>
          <button type="button" className="btn-secondary" onClick={onClose}>
            {isHi ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
