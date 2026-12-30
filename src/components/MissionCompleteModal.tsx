import React from 'react';
import { Award, CheckCircle2, Gem, Sparkles, X } from 'lucide-react';
import { Language } from '../data/types';
import { SimCelebrationPayload } from '../data/simulationTypes';

interface MissionCompleteModalProps {
  language: Language;
  payload: SimCelebrationPayload;
  onClose: () => void;
}

const stopEvt = (e: React.SyntheticEvent) => {
  e.stopPropagation();
};

export const MissionCompleteModal: React.FC<MissionCompleteModalProps> = ({
  language,
  payload,
  onClose,
}) => {
  const isHi = language === 'hi';

  const kicker =
    payload.kind === 'level-up'
      ? isHi
        ? 'स्तर उन्नति'
        : 'Level Up Milestone'
      : payload.kind === 'treasure-found'
        ? isHi
          ? 'पावन संग्रह प्राप्त'
          : 'Treasure Discovered'
        : payload.kind === 'daily-claimed'
          ? isHi
            ? 'दैनिक कार्य पूर्ण'
            : 'Daily Mission Reward'
          : isHi
            ? 'तीर्थयात्री मिशन पूर्ण'
            : 'Pilgrim Mission Complete';

  return (
    <div
      className="sim-modal-backdrop"
      onPointerDown={stopEvt}
      onTouchStart={stopEvt}
      onWheel={stopEvt}
      onClick={onClose}
    >
      <div
        className="sim-modal-card sim-celebration-card"
        role="dialog"
        aria-modal="true"
        onClick={stopEvt}
      >
        <button
          type="button"
          className="sim-modal-close sim-celeb-close"
          onClick={onClose}
          aria-label={isHi ? 'बंद करें' : 'Close'}
        >
          <X size={18} />
        </button>

        <div className="sim-celeb-emblem">
          {payload.kind === 'level-up' ? (
            <Award size={28} />
          ) : payload.kind === 'treasure-found' ? (
            <Gem size={26} />
          ) : payload.kind === 'daily-claimed' ? (
            <Sparkles size={26} />
          ) : (
            <CheckCircle2 size={28} />
          )}
        </div>

        <div className="sim-celeb-kicker">{kicker}</div>
        <h2 className="sim-celeb-title">{isHi ? payload.titleHi : payload.titleEn}</h2>
        <p className="sim-celeb-subtitle">{isHi ? payload.subtitleHi : payload.subtitleEn}</p>

        {payload.xpGained > 0 && (
          <div className="sim-celeb-xp">+{payload.xpGained} XP</div>
        )}

        {payload.newLevel && (
          <div className="sim-celeb-level-note">
            {isHi
              ? `नई उपाधि: स्तर ${payload.newLevel} · ${payload.newLevelTitleHi}`
              : `New Title: Level ${payload.newLevel} · ${payload.newLevelTitleEn}`}
          </div>
        )}

        <button type="button" className="sim-btn-primary sim-celeb-cta" onClick={onClose}>
          {isHi ? 'दर्शन जारी रखें' : 'Continue Darshan'}
        </button>
      </div>
    </div>
  );
};
