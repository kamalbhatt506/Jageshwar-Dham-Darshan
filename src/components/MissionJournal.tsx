import React, { useState } from 'react';
import { CheckCircle2, ChevronRight, MapPin, Navigation, ScrollText, X } from 'lucide-react';
import { Language } from '../data/types';
import { NPCMissionDef, SimulationSaveData } from '../data/simulationTypes';
import { NPC_MISSIONS } from '../data/NPCMissionData';
import { TREASURE_COLLECTIBLES } from '../data/collectibles';
import { PlayerProgressManager } from '../game/PlayerProgressManager';

interface MissionJournalProps {
  language: Language;
  sim: SimulationSaveData;
  onSelectMission: (mission: NPCMissionDef) => void;
  onGuideToMission: (mission: NPCMissionDef) => void;
  onCancelActiveMission: () => void;
  onClose: () => void;
}

type JournalTab = 'active' | 'available' | 'completed' | 'stats';

const stopEvt = (e: React.SyntheticEvent) => {
  e.stopPropagation();
};

export const MissionJournal: React.FC<MissionJournalProps> = ({
  language,
  sim,
  onSelectMission,
  onGuideToMission,
  onCancelActiveMission,
  onClose,
}) => {
  const isHi = language === 'hi';
  const [tab, setTab] = useState<JournalTab>(sim.activeMission ? 'active' : 'available');

  const activeDef = sim.activeMission
    ? NPC_MISSIONS.find((m) => m.id === sim.activeMission?.missionId) ?? null
    : null;
  const availableMissions = NPC_MISSIONS.filter(
    (m) => m.id !== sim.activeMission?.missionId && !sim.completedMissionIds.includes(m.id)
  );
  const completedMissions = NPC_MISSIONS.filter((m) => sim.completedMissionIds.includes(m.id));
  const levelSnap = PlayerProgressManager.getProgressSnapshot(sim.xp);

  return (
    <div
      className="sim-modal-backdrop"
      onPointerDown={stopEvt}
      onTouchStart={stopEvt}
      onWheel={stopEvt}
      onClick={onClose}
    >
      <div
        className="sim-modal-card sim-wide-card"
        role="dialog"
        aria-modal="true"
        onClick={stopEvt}
      >
        <div className="sim-modal-header">
          <div>
            <div className="sim-modal-kicker">
              <ScrollText size={14} />
              <span>{isHi ? 'मंदिर जीवन अनुकरण' : 'Temple Life Simulation'}</span>
            </div>
            <h2 className="sim-modal-title">
              {isHi ? 'यात्रा एवं मिशन पुस्तिका' : 'Pilgrim Mission Journal'}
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

        <div className="sim-tabs">
          <button
            type="button"
            className={`sim-tab ${tab === 'active' ? 'is-active' : ''}`}
            onClick={() => setTab('active')}
          >
            {isHi ? 'सक्रिय' : 'Active'} ({activeDef ? 1 : 0})
          </button>
          <button
            type="button"
            className={`sim-tab ${tab === 'available' ? 'is-active' : ''}`}
            onClick={() => setTab('available')}
          >
            {isHi ? 'उपलब्ध' : 'Available'} ({availableMissions.length})
          </button>
          <button
            type="button"
            className={`sim-tab ${tab === 'completed' ? 'is-active' : ''}`}
            onClick={() => setTab('completed')}
          >
            {isHi ? 'पूर्ण' : 'Completed'} ({completedMissions.length})
          </button>
          <button
            type="button"
            className={`sim-tab ${tab === 'stats' ? 'is-active' : ''}`}
            onClick={() => setTab('stats')}
          >
            {isHi ? 'आँकड़े' : 'Statistics'}
          </button>
        </div>

        <div className="sim-modal-scroll">
          {tab === 'active' && (
            <div>
              {!activeDef || !sim.activeMission ? (
                <div className="sim-empty-state">
                  <p>
                    {isHi
                      ? 'अभी कोई मिशन सक्रिय नहीं है। प्रांगण में सुनहरे चिह्न वाले तीर्थयात्रियों से मिलें या "उपलब्ध" टैब से किसी यात्री तक मार्ग चुनें।'
                      : 'No active mission right now. Speak with any pilgrim marked with a golden emblem in the temple complex, or guide to one from the Available tab.'}
                  </p>
                  <button
                    type="button"
                    className="sim-btn-primary"
                    onClick={() => setTab('available')}
                  >
                    {isHi ? 'उपलब्ध मिशन देखें' : 'Browse Available Missions'}
                  </button>
                </div>
              ) : (
                <div className="sim-mission-card is-highlighted">
                  <div className="sim-mission-card-head">
                    <div>
                      <div className="sim-card-sub">
                        {isHi ? activeDef.npcName.hi : activeDef.npcName.en}
                      </div>
                      <h3 className="sim-card-title">
                        {isHi ? activeDef.title.hi : activeDef.title.en}
                      </h3>
                    </div>
                    <span className="sim-xp-tag">+{activeDef.xpReward} XP</span>
                  </div>

                  <p className="sim-body-copy">
                    {sim.activeMission.stage === 'ready-to-turn-in' &&
                    activeDef.returnObjectiveText
                      ? isHi
                        ? activeDef.returnObjectiveText.hi
                        : activeDef.returnObjectiveText.en
                      : isHi
                        ? activeDef.objectiveText.hi
                        : activeDef.objectiveText.en}
                  </p>

                  <div className="sim-card-actions">
                    <button
                      type="button"
                      className="sim-btn-primary"
                      onClick={() => {
                        onGuideToMission(activeDef);
                        onClose();
                      }}
                    >
                      <Navigation size={14} />
                      <span>{isHi ? 'कम्पास दिशा सेट करें' : 'Set Compass Waypoint'}</span>
                    </button>
                    <button
                      type="button"
                      className="sim-btn-secondary"
                      onClick={() => onSelectMission(activeDef)}
                    >
                      {isHi ? 'पूर्ण विवरण' : 'Full Briefing'}
                    </button>
                    <button
                      type="button"
                      className="sim-btn-danger"
                      onClick={onCancelActiveMission}
                    >
                      {isHi ? 'निरस्त करें' : 'Cancel'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {tab === 'available' && (
            <div className="sim-card-list">
              {availableMissions.length === 0 ? (
                <div className="sim-empty-state">
                  <CheckCircle2 size={24} />
                  <p>
                    {isHi
                      ? 'सभी उपलब्ध तीर्थयात्री मिशन या तो सक्रिय हैं या पूर्ण हो चुके हैं!'
                      : 'All pilgrim missions are either active or completed!'}
                  </p>
                </div>
              ) : (
                availableMissions.map((m) => (
                  <div key={m.id} className="sim-mission-card">
                    <div className="sim-mission-card-head">
                      <div>
                        <div className="sim-card-sub">
                          {isHi ? m.npcName.hi : m.npcName.en}
                        </div>
                        <h3 className="sim-card-title">{isHi ? m.title.hi : m.title.en}</h3>
                      </div>
                      <span className="sim-xp-tag">+{m.xpReward} XP</span>
                    </div>
                    <p className="sim-body-copy">{isHi ? m.summary.hi : m.summary.en}</p>
                    <div className="sim-card-actions">
                      <button
                        type="button"
                        className="sim-btn-primary"
                        onClick={() => {
                          onGuideToMission(m);
                          onClose();
                        }}
                      >
                        <MapPin size={14} />
                        <span>{isHi ? 'तीर्थयात्री तक मार्ग' : 'Guide to Pilgrim'}</span>
                      </button>
                      <button
                        type="button"
                        className="sim-btn-secondary"
                        onClick={() => onSelectMission(m)}
                      >
                        <span>{isHi ? 'विवरण' : 'Details'}</span>
                        <ChevronRight size={14} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'completed' && (
            <div className="sim-card-list">
              {completedMissions.length === 0 ? (
                <div className="sim-empty-state">
                  <p>
                    {isHi
                      ? 'अभी तक कोई मिशन पूर्ण नहीं हुआ है। किसी तीर्थयात्री की सहायता कर अपनी यात्रा प्रारंभ करें।'
                      : 'No completed missions yet. Assist a pilgrim in the courtyard to begin.'}
                  </p>
                </div>
              ) : (
                completedMissions.map((m) => (
                  <div key={m.id} className="sim-mission-card is-completed">
                    <div className="sim-mission-card-head">
                      <div>
                        <div className="sim-card-sub">
                          {isHi ? m.npcName.hi : m.npcName.en}
                        </div>
                        <h3 className="sim-card-title">{isHi ? m.title.hi : m.title.en}</h3>
                      </div>
                      <span className="sim-done-mark">
                        <CheckCircle2 size={15} />
                        <span>{isHi ? 'पूर्ण' : 'Done'}</span>
                      </span>
                    </div>
                    <p className="sim-body-copy">{isHi ? m.summary.hi : m.summary.en}</p>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'stats' && (
            <div className="sim-stats-grid">
              <div className="sim-stat-tile">
                <span>{isHi ? 'वर्तमान स्तर' : 'Current Level'}</span>
                <strong>
                  {levelSnap.levelDef.level} ·{' '}
                  {isHi ? levelSnap.levelDef.title.hi : levelSnap.levelDef.title.en}
                </strong>
              </div>
              <div className="sim-stat-tile">
                <span>{isHi ? 'कुल अर्जित XP' : 'Total XP Earned'}</span>
                <strong>{sim.stats.totalXpEarned} XP</strong>
              </div>
              <div className="sim-stat-tile">
                <span>{isHi ? 'संग्रहित पावन वस्तुएँ' : 'Treasures Collected'}</span>
                <strong>
                  {sim.collectedTreasureIds.length} / {TREASURE_COLLECTIBLES.length}
                </strong>
              </div>
              <div className="sim-stat-tile">
                <span>{isHi ? 'पूर्ण तीर्थयात्री मिशन' : 'Pilgrim Missions Done'}</span>
                <strong>
                  {sim.completedMissionIds.length} / {NPC_MISSIONS.length}
                </strong>
              </div>
              <div className="sim-stat-tile">
                <span>{isHi ? 'दैनिक मिशन पूर्ण' : 'Daily Missions Claimed'}</span>
                <strong>{sim.stats.dailyMissionsCompleted}</strong>
              </div>
              <div className="sim-stat-tile">
                <span>{isHi ? 'सर्वश्रेष्ठ दैनिक शृंखला' : 'Best Daily Streak'}</span>
                <strong>
                  {Math.max(sim.daily.streakCount, sim.stats.bestStreak)}{' '}
                  {isHi ? 'दिन' : 'days'}
                </strong>
              </div>
              <div className="sim-stat-tile">
                <span>{isHi ? 'मंदिर दर्शन गणना' : 'Temples Visited'}</span>
                <strong>{sim.stats.templesVisitedCount}</strong>
              </div>
              <div className="sim-stat-tile">
                <span>{isHi ? 'अनलॉक उपलब्धियाँ' : 'Achievements Unlocked'}</span>
                <strong>{sim.unlockedAchievementIds.length} / 12</strong>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
