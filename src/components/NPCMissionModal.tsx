import React from 'react';
import { CheckCircle2, MapPin, Navigation, ScrollText, X } from 'lucide-react';
import { Language } from '../data/types';
import { ActiveMissionState, NPCMissionDef } from '../data/simulationTypes';

interface NPCMissionModalProps {
  language: Language;
  mission: NPCMissionDef;
  activeMission: ActiveMissionState | null;
  isCompleted: boolean;
  onAcceptMission: (missionId: string) => void;
  onCancelMission: () => void;
  onGuideToNpc: (mission: NPCMissionDef) => void;
  onGuideToObjective: (mission: NPCMissionDef) => void;
  onClose: () => void;
}

const stopEvt = (e: React.SyntheticEvent) => {
  e.stopPropagation();
};

const MISSION_TYPE_LABELS: Record<NPCMissionDef['type'], { en: string; hi: string }> = {
  'lost-item': { en: 'Lost Item Recovery', hi: 'खोई वस्तु खोज' },
  'temple-direction': { en: 'Temple Guidance', hi: 'मंदिर दिशा मार्गदर्शन' },
  'guided-visitor': { en: 'Guided Escort', hi: 'यात्री सह-भ्रमण' },
  'heritage-discovery': { en: 'Heritage Study', hi: 'विरासत अन्वेषण' },
  'pilgrim-assistance': { en: 'Pilgrim Assistance', hi: 'तीर्थयात्री सहायता' },
};

export const NPCMissionModal: React.FC<NPCMissionModalProps> = ({
  language,
  mission,
  activeMission,
  isCompleted,
  onAcceptMission,
  onCancelMission,
  onGuideToNpc,
  onGuideToObjective,
  onClose,
}) => {
  const isHi = language === 'hi';
  const isThisActive = activeMission?.missionId === mission.id;
  const hasOtherActive = Boolean(activeMission) && !isThisActive;
  const isReady = isThisActive && activeMission?.stage === 'ready-to-turn-in';
  const typeLabel = MISSION_TYPE_LABELS[mission.type];

  return (
    <div
      className="sim-modal-backdrop"
      onPointerDown={stopEvt}
      onTouchStart={stopEvt}
      onWheel={stopEvt}
      onClick={onClose}
    >
      <div
        className="sim-modal-card sim-mission-detail-card"
        role="dialog"
        aria-modal="true"
        onClick={stopEvt}
      >
        <div className="sim-modal-header">
          <div>
            <div className="sim-modal-kicker">
              <ScrollText size={14} />
              <span>{isHi ? typeLabel.hi : typeLabel.en}</span>
            </div>
            <h2 className="sim-modal-title">{isHi ? mission.title.hi : mission.title.en}</h2>
          </div>
          <button
            type="button"
            className="sim-modal-close"
            onClick={onClose}
            aria-label={isHi ? 'बंद करें' : 'Close'}
          >
            <X size={18} />
          </button>
        </div>

        <div className="sim-detail-meta-row">
          <span>
            {isHi ? 'तीर्थयात्री:' : 'Pilgrim:'}{' '}
            <strong>{isHi ? mission.npcName.hi : mission.npcName.en}</strong>
          </span>
          <span className="sim-xp-tag">+{mission.xpReward} XP</span>
        </div>

        <p className="sim-body-copy">{isHi ? mission.summary.hi : mission.summary.en}</p>

        <div className="sim-checklist">
          <div className={`sim-check-item ${isCompleted || isReady ? 'is-done' : ''}`}>
            <CheckCircle2 size={15} />
            <span>{isHi ? mission.objectiveText.hi : mission.objectiveText.en}</span>
          </div>
          {mission.returnObjectiveText && (
            <div className={`sim-check-item ${isCompleted ? 'is-done' : ''}`}>
              <CheckCircle2 size={15} />
              <span>
                {isHi ? mission.returnObjectiveText.hi : mission.returnObjectiveText.en}
              </span>
            </div>
          )}
        </div>

        <div className="sim-modal-actions">
          {!isCompleted && !isThisActive && (
            <>
              <button
                type="button"
                className="sim-btn-primary"
                onClick={() => {
                  onGuideToNpc(mission);
                  onClose();
                }}
              >
                <MapPin size={15} />
                <span>{isHi ? 'तीर्थयात्री तक मार्ग' : 'Guide to Pilgrim'}</span>
              </button>
              {!hasOtherActive && (
                <button
                  type="button"
                  className="sim-btn-secondary"
                  onClick={() => onAcceptMission(mission.id)}
                >
                  <span>{isHi ? 'अभी स्वीकार करें' : 'Accept Directly'}</span>
                </button>
              )}
            </>
          )}

          {isThisActive && (
            <>
              <button
                type="button"
                className="sim-btn-primary"
                onClick={() => {
                  onGuideToObjective(mission);
                  onClose();
                }}
              >
                <Navigation size={15} />
                <span>
                  {isReady
                    ? isHi
                      ? 'तीर्थयात्री के पास लौटें'
                      : 'Guide Back to Pilgrim'
                    : isHi
                      ? 'लक्ष्य तक मार्ग'
                      : 'Guide to Objective'}
                </span>
              </button>
              <button type="button" className="sim-btn-danger" onClick={onCancelMission}>
                {isHi ? 'निरस्त करें' : 'Cancel Mission'}
              </button>
            </>
          )}

          <button type="button" className="sim-btn-secondary" onClick={onClose}>
            {isHi ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
