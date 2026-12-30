import React from 'react';
import {
  Award,
  CalendarDays,
  Compass,
  Eye,
  EyeOff,
  Gem,
  Navigation,
  ScrollText,
} from 'lucide-react';
import { Language } from '../data/types';
import {
  SimModalKind,
  SimulationSaveData,
  SimulationWorldTelemetry,
} from '../data/simulationTypes';
import { PlayerProgressManager } from '../game/PlayerProgressManager';
import { RewardManager } from '../game/RewardManager';
import { NPC_MISSIONS } from '../data/NPCMissionData';
import { TREASURE_COLLECTIBLES } from '../data/collectibles';

interface PlayerProgressHUDProps {
  language: Language;
  sim: SimulationSaveData;
  simTelemetry: SimulationWorldTelemetry;
  onToggleHudVisible: (visible: boolean) => void;
  onOpenModal: (modal: SimModalKind) => void;
  onOpenActiveMissionDetail: (missionId: string) => void;
  onGuideToActiveMission: () => void;
}

const stopEvt = (e: React.SyntheticEvent) => {
  e.stopPropagation();
};

export const PlayerProgressHUD: React.FC<PlayerProgressHUDProps> = ({
  language,
  sim,
  simTelemetry,
  onToggleHudVisible,
  onOpenModal,
  onOpenActiveMissionDetail,
  onGuideToActiveMission,
}) => {
  const isHi = language === 'hi';
  const progress = PlayerProgressManager.getProgressSnapshot(sim.xp);
  const equippedCrest = RewardManager.getRewardById(sim.equippedTitleRewardId);

  const activeDef = sim.activeMission
    ? NPC_MISSIONS.find((m) => m.id === sim.activeMission?.missionId) ?? null
    : null;

  const dailyReadyToClaim = sim.daily.missions.filter((m) => m.completed && !m.claimed).length;
  const dailyDoneCount = sim.daily.missions.filter((m) => m.completed).length;

  if (!sim.hudVisible) {
    return (
      <div
        className="sim-hud-collapsed"
        onPointerDown={stopEvt}
        onTouchStart={stopEvt}
        onWheel={stopEvt}
      >
        <button
          type="button"
          className="sim-hud-restore-btn"
          onClick={() => onToggleHudVisible(true)}
          title={isHi ? 'सिमुलेशन HUD दिखाएँ' : 'Show Life Simulation HUD'}
        >
          <Eye size={14} />
          <span>
            {isHi
              ? `स्तर ${progress.levelDef.level} · सिमुलेशन`
              : `Lv.${progress.levelDef.level} · Life Sim`}
          </span>
        </button>
      </div>
    );
  }

  const activeObjective =
    activeDef && sim.activeMission
      ? sim.activeMission.stage === 'ready-to-turn-in' && activeDef.returnObjectiveText
        ? isHi
          ? activeDef.returnObjectiveText.hi
          : activeDef.returnObjectiveText.en
        : isHi
          ? activeDef.objectiveText.hi
          : activeDef.objectiveText.en
      : null;

  return (
    <aside
      className="sim-hud-dock"
      onPointerDown={stopEvt}
      onTouchStart={stopEvt}
      onWheel={stopEvt}
      aria-label={isHi ? 'मंदिर जीवन अनुकरण प्रगति' : 'Temple Life Simulation Progress'}
    >
      <div className="sim-hud-top-row">
        <div className="sim-level-summary">
          <div className="sim-level-line">
            <span className="sim-level-num">
              {isHi ? `स्तर ${progress.levelDef.level}` : `Lv.${progress.levelDef.level}`}
            </span>
            <strong className="sim-level-title">
              {isHi ? progress.levelDef.title.hi : progress.levelDef.title.en}
            </strong>
          </div>
          {equippedCrest && (
            <div className="sim-crest-line">
              {isHi ? equippedCrest.title.hi : equippedCrest.title.en}
            </div>
          )}
        </div>

        <button
          type="button"
          className="sim-hud-hide-btn"
          onClick={() => onToggleHudVisible(false)}
          title={isHi ? 'सिमुलेशन HUD छिपाएँ' : 'Hide Simulation HUD'}
          aria-label={isHi ? 'सिमुलेशन HUD छिपाएँ' : 'Hide Simulation HUD'}
        >
          <EyeOff size={13} />
        </button>
      </div>

      <div className="sim-xp-block">
        <div className="sim-xp-meta">
          <span>{sim.xp} XP</span>
          <span>
            {progress.isMaxLevel
              ? isHi
                ? 'सर्वोच्च स्तर'
                : 'Max Level'
              : isHi
                ? `अगला स्तर: ${progress.xpNeededForNext} XP`
                : `${progress.xpNeededForNext} XP to Lv.${progress.nextLevelDef?.level}`}
          </span>
        </div>
        <div className="sim-xp-track" role="progressbar" aria-valuenow={progress.progressPct} aria-valuemin={0} aria-valuemax={100}>
          <div className="sim-xp-fill" style={{ width: `${progress.progressPct}%` }} />
        </div>
      </div>

      {activeDef && activeObjective && (
        <div className="sim-active-mission-strip">
          <div className="sim-active-mission-head">
            <span className="sim-active-label">
              {sim.activeMission?.stage === 'ready-to-turn-in'
                ? isHi
                  ? 'पूर्ण करने हेतु तैयार'
                  : 'Ready to Complete'
                : isHi
                  ? 'सक्रिय मिशन'
                  : 'Active Mission'}
            </span>
            <div className="sim-active-mini-actions">
              <button
                type="button"
                className="sim-mini-link"
                onClick={onGuideToActiveMission}
                title={isHi ? 'कम्पास दिशा सेट करें' : 'Set Compass Waypoint'}
              >
                <Navigation size={12} />
                <span>{isHi ? 'मार्ग' : 'Guide'}</span>
              </button>
              <button
                type="button"
                className="sim-mini-link"
                onClick={() => onOpenActiveMissionDetail(activeDef.id)}
              >
                <span>{isHi ? 'विवरण' : 'Details'}</span>
              </button>
            </div>
          </div>
          <div className="sim-active-mission-title">
            {isHi ? activeDef.title.hi : activeDef.title.en}
          </div>
          <div className="sim-active-mission-obj">
            {activeObjective}
            {simTelemetry.escortDistanceToGoal !== null &&
              sim.activeMission?.stage === 'in-progress' && (
                <span className="sim-escort-dist">
                  {' '}
                  · {simTelemetry.escortDistanceToGoal}m
                </span>
              )}
          </div>
        </div>
      )}

      <div className="sim-hud-nav-grid">
        <button
          type="button"
          className="sim-hud-btn"
          onClick={() => onOpenModal('mission-journal')}
        >
          <ScrollText size={14} />
          <span>{isHi ? 'मिशन' : 'Journal'}</span>
          <small>
            {sim.completedMissionIds.length}/{NPC_MISSIONS.length}
          </small>
        </button>

        <button
          type="button"
          className={`sim-hud-btn ${dailyReadyToClaim > 0 ? 'sim-hud-btn-accent' : ''}`}
          onClick={() => onOpenModal('daily-missions')}
        >
          <CalendarDays size={14} />
          <span>{isHi ? 'दैनिक' : 'Daily'}</span>
          <small>
            {dailyReadyToClaim > 0
              ? `+${dailyReadyToClaim}`
              : `${dailyDoneCount}/${sim.daily.missions.length}`}
          </small>
        </button>

        <button
          type="button"
          className="sim-hud-btn"
          onClick={() => onOpenModal('treasure-album')}
        >
          <Gem size={14} />
          <span>{isHi ? 'संग्रह' : 'Treasures'}</span>
          <small>
            {sim.collectedTreasureIds.length}/{TREASURE_COLLECTIBLES.length}
          </small>
        </button>

        <button
          type="button"
          className="sim-hud-btn"
          onClick={() => onOpenModal('achievement-gallery')}
        >
          <Award size={14} />
          <span>{isHi ? 'उपलब्धि' : 'Rewards'}</span>
          <small>{sim.unlockedAchievementIds.length}</small>
        </button>
      </div>

      {simTelemetry.nearestTreasureDist !== null &&
        simTelemetry.nearestTreasureDist <= 16 &&
        !simTelemetry.nearbyTreasureId && (
          <div className="sim-nearby-hint">
            <Compass size={12} />
            <span>
              {isHi
                ? `समीप पावन संग्रह · ${simTelemetry.nearestTreasureDist} मीटर`
                : `Hidden collectible nearby · ~${simTelemetry.nearestTreasureDist}m`}
            </span>
          </div>
        )}
    </aside>
  );
};
