import React, { useState, useEffect } from 'react';
import { CheckCircle2, Compass, Navigation, UserCheck, X } from 'lucide-react';
import { Language } from '../data/types';
import { ActiveMissionState, DirectionChoiceOption, NPCMissionDef } from '../data/simulationTypes';

interface NPCDialogueModalProps {
  language: Language;
  mission: NPCMissionDef;
  activeMission: ActiveMissionState | null;
  isCompleted: boolean;
  onAcceptMission: (missionId: string) => void;
  onCancelMission: () => void;
  onCorrectDirection: (missionId: string) => void;
  onCompleteMission: () => void;
  onGuideToTarget: (mission: NPCMissionDef) => void;
  onClose: () => void;
}

const stopEvt = (e: React.SyntheticEvent) => {
  e.stopPropagation();
};

export const NPCDialogueModal: React.FC<NPCDialogueModalProps> = ({
  language,
  mission,
  activeMission,
  isCompleted,
  onAcceptMission,
  onCancelMission,
  onCorrectDirection,
  onCompleteMission,
  onGuideToTarget,
  onClose,
}) => {
  const isHi = language === 'hi';
  const [selectedChoice, setSelectedChoice] = useState<DirectionChoiceOption | null>(null);

  useEffect(() => {
    setSelectedChoice(null);
  }, [mission.id]);

  const isThisActive = activeMission?.missionId === mission.id;
  const hasOtherActive = Boolean(activeMission) && !isThisActive;
  const isReadyToComplete = isThisActive && activeMission?.stage === 'ready-to-turn-in';
  const needsDirectionAnswer =
    isThisActive &&
    mission.type === 'temple-direction' &&
    !activeMission?.directionAnswered &&
    Boolean(mission.directionPrompt);

  let dialogueText = isHi ? mission.dialogueIntro.hi : mission.dialogueIntro.en;
  if (isCompleted) {
    dialogueText = isHi ? mission.dialogueComplete.hi : mission.dialogueComplete.en;
  } else if (isReadyToComplete) {
    dialogueText = isHi ? mission.dialogueReady.hi : mission.dialogueReady.en;
  } else if (isThisActive) {
    dialogueText = isHi ? mission.dialogueActive.hi : mission.dialogueActive.en;
  }

  const handleChooseDirection = (choice: DirectionChoiceOption) => {
    setSelectedChoice(choice);
    if (choice.isCorrect) {
      onCorrectDirection(mission.id);
    }
  };

  return (
    <div
      className="sim-modal-backdrop"
      onPointerDown={stopEvt}
      onTouchStart={stopEvt}
      onWheel={stopEvt}
      onClick={onClose}
    >
      <div
        className="sim-modal-card sim-dialogue-card"
        role="dialog"
        aria-modal="true"
        onClick={stopEvt}
      >
        <div className="sim-modal-header">
          <div>
            <div className="sim-modal-kicker">
              <UserCheck size={14} />
              <span>{isHi ? mission.npcRole.hi : mission.npcRole.en}</span>
            </div>
            <h2 className="sim-modal-title">
              {isHi ? mission.npcName.hi : mission.npcName.en}
            </h2>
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

        <div className="sim-dialogue-quote">“{dialogueText}”</div>

        <div className="sim-mission-box">
          <div className="sim-mission-box-head">
            <strong>{isHi ? mission.title.hi : mission.title.en}</strong>
            <span className="sim-xp-tag">+{mission.xpReward} XP</span>
          </div>
          <p className="sim-mission-box-text">
            {isCompleted
              ? isHi
                ? 'आपने यह तीर्थयात्री सहायता मिशन सफलतापूर्वक पूर्ण कर लिया है।'
                : 'You have already completed this pilgrim mission.'
              : isReadyToComplete && mission.returnObjectiveText
                ? isHi
                  ? mission.returnObjectiveText.hi
                  : mission.returnObjectiveText.en
                : isHi
                  ? mission.objectiveText.hi
                  : mission.objectiveText.en}
          </p>
        </div>

        {needsDirectionAnswer && mission.directionPrompt && (
          <div className="sim-direction-quiz">
            <div className="sim-direction-question">
              <Compass size={15} />
              <span>
                {isHi
                  ? mission.directionPrompt.question.hi
                  : mission.directionPrompt.question.en}
              </span>
            </div>
            <div className="sim-direction-options">
              {mission.directionPrompt.choices.map((choice) => {
                const picked = selectedChoice?.id === choice.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    className={`sim-direction-opt ${
                      picked
                        ? choice.isCorrect
                          ? 'sim-opt-correct'
                          : 'sim-opt-wrong'
                        : ''
                    }`}
                    onClick={() => handleChooseDirection(choice)}
                  >
                    {isHi ? choice.label.hi : choice.label.en}
                  </button>
                );
              })}
            </div>
            {selectedChoice && (
              <div
                className={`sim-direction-feedback ${
                  selectedChoice.isCorrect ? 'is-ok' : 'is-warn'
                }`}
              >
                {isHi ? selectedChoice.response.hi : selectedChoice.response.en}
              </div>
            )}
          </div>
        )}

        {hasOtherActive && !isCompleted && (
          <div className="sim-inline-notice">
            {isHi
              ? 'आपका एक अन्य मिशन पहले से सक्रिय है। नया मिशन लेने से पहले उसे पूर्ण या निरस्त करें।'
              : 'You already have another active mission. Complete or cancel it in your Journal before accepting a new one.'}
          </div>
        )}

        <div className="sim-modal-actions">
          {!isCompleted && !isThisActive && !hasOtherActive && (
            <button
              type="button"
              className="sim-btn-primary"
              onClick={() => onAcceptMission(mission.id)}
            >
              <span>{isHi ? 'मिशन स्वीकार करें' : 'Accept Mission'}</span>
            </button>
          )}

          {isThisActive && !isReadyToComplete && (
            <>
              <button
                type="button"
                className="sim-btn-primary"
                onClick={() => {
                  onGuideToTarget(mission);
                  onClose();
                }}
              >
                <Navigation size={15} />
                <span>{isHi ? 'कम्पास मार्गदर्शन' : 'Set Compass Guide'}</span>
              </button>
              <button type="button" className="sim-btn-danger" onClick={onCancelMission}>
                <span>{isHi ? 'मिशन निरस्त करें' : 'Cancel Mission'}</span>
              </button>
            </>
          )}

          {isReadyToComplete && (
            <button type="button" className="sim-btn-success" onClick={onCompleteMission}>
              <CheckCircle2 size={16} />
              <span>
                {isHi
                  ? `पूर्ण करें (+${mission.xpReward} XP)`
                  : `Complete Mission (+${mission.xpReward} XP)`}
              </span>
            </button>
          )}

          <button type="button" className="sim-btn-secondary" onClick={onClose}>
            {isHi ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
