import React from 'react';
import { CheckCircle2, Compass, Eye, Lock, Sparkles, X } from 'lucide-react';
import { MYSTERY_LOCATIONS } from '../../data/mysteries';
import { Language } from '../../data/types';
import { MysteryLocation } from '../../data/upgradeTypes';

interface MysteryModalProps {
  language: Language;
  discoveredIds: string[];
  signalStrength: number; // 0..1
  nearestDist: number | null;
  focusedMystery: MysteryLocation | null;
  onSelectMystery: (mystery: MysteryLocation | null) => void;
  onGuideToRegion: (x: number, z: number, labelEn: string, labelHi: string) => void;
  onClose: () => void;
}

function stopAll(e: React.SyntheticEvent) {
  e.stopPropagation();
}

export const MysteryModal: React.FC<MysteryModalProps> = ({
  language,
  discoveredIds,
  signalStrength,
  nearestDist,
  focusedMystery,
  onSelectMystery,
  onGuideToRegion,
  onClose,
}) => {
  const isHi = language === 'hi';
  const signalPct = Math.round(signalStrength * 100);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isHi ? 'जागेश्वर के गुप्त रहस्य' : 'Hidden Mysteries of Jageshwar'}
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
              {isHi ? 'अन्वेषण एवं प्राचीन रहस्य' : 'Hidden Lore & Architectural Secrets'}
              <span className="upg-sep">·</span>
              <span className="tabular-nums">
                {discoveredIds.length}/{MYSTERY_LOCATIONS.length}{' '}
                {isHi ? 'अनावरित' : 'Uncovered'}
              </span>
            </p>
            <h2 className="modal-title">
              {focusedMystery
                ? focusedMystery.title[language]
                : isHi
                  ? 'जागेश्वर के 5 गुप्त रहस्य'
                  : '5 Hidden Mysteries of Jageshwar'}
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
          {focusedMystery ? (
            <div className="upg-mystery-detail">
              <div className="upg-mystery-region">
                <Sparkles size={14} />
                <span>{focusedMystery.region[language]}</span>
              </div>

              <p className="upg-mystery-lore">{focusedMystery.lore[language]}</p>

              <div className="upg-secret-box">
                <span className="upg-secret-label">
                  {isHi ? 'स्थापत्य एवं प्राकृतिक रहस्य' : 'Architectural & Natural Secret'}
                </span>
                <p>{focusedMystery.architecturalSecret[language]}</p>
              </div>

              <div className="upg-mystery-detail-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => onSelectMystery(null)}
                >
                  {isHi ? 'सभी रहस्य देखें' : 'All Mysteries'}
                </button>
                <button type="button" className="btn-primary" onClick={onClose}>
                  {isHi ? 'अन्वेषण जारी रखें' : 'Continue Exploring'}
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Live proximity resonance strip */}
              <div className="upg-resonance-bar">
                <div className="upg-resonance-row">
                  <span>
                    {isHi ? 'निकटतम अज्ञात रहस्य संकेत' : 'Nearest Undiscovered Relic Resonance'}
                  </span>
                  <span className="tabular-nums">
                    {nearestDist !== null
                      ? `${Math.round(nearestDist)}m`
                      : isHi
                        ? 'सभी पूर्ण'
                        : 'All Found'}
                  </span>
                </div>
                <div className="upg-resonance-track">
                  <div className="upg-resonance-fill" style={{ width: `${signalPct}%` }} />
                </div>
              </div>

              <div className="upg-card-grid">
                {MYSTERY_LOCATIONS.map((m) => {
                  const found = discoveredIds.includes(m.id);
                  return (
                    <div
                      key={m.id}
                      className={`upg-challenge-card ${found ? 'is-complete' : ''}`}
                    >
                      <div className="upg-challenge-head">
                        <div className="upg-challenge-num">
                          {found ? (
                            <CheckCircle2 size={15} className="upg-done-icon" />
                          ) : (
                            <Lock size={14} className="upg-lock-icon" />
                          )}
                          <span>
                            {found
                              ? m.title[language]
                              : isHi
                                ? `गुप्त रहस्य #${m.order}`
                                : `Hidden Mystery #${m.order}`}
                          </span>
                        </div>
                        <span className="upg-region-tag">{m.region[language]}</span>
                      </div>

                      <p className="upg-challenge-obj">
                        {found ? m.lore[language] : m.clue[language]}
                      </p>

                      <div className="upg-challenge-actions">
                        {found ? (
                          <button
                            type="button"
                            className="upg-mini-cta is-gold"
                            onClick={() => onSelectMystery(m)}
                          >
                            <Eye size={13} />
                            <span>{isHi ? 'पूर्ण विवरण पढ़ें' : 'Read Full Lore'}</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="upg-mini-cta"
                            onClick={() => {
                              onGuideToRegion(
                                m.position.x,
                                m.position.z,
                                m.region.en,
                                m.region.hi
                              );
                              onClose();
                            }}
                          >
                            <Compass size={13} />
                            <span>{isHi ? 'दिशा संकेत सेट करें' : 'Set Compass Hint'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {!focusedMystery && (
          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              {isHi ? 'बंद करें' : 'Close'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
