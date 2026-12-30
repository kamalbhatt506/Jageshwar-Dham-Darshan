import React, { useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Compass,
  Crown,
  Gem,
  Heart,
  ScrollText,
  Sun,
  X,
} from 'lucide-react';
import { Language } from '../data/types';
import { SimAchievementDef, SimulationSaveData } from '../data/simulationTypes';
import { AchievementManager } from '../game/AchievementManager';
import { RewardManager } from '../game/RewardManager';
import { PLAYER_LEVELS, PlayerProgressManager } from '../game/PlayerProgressManager';

interface AchievementGalleryProps {
  language: Language;
  sim: SimulationSaveData;
  onEquipTitleReward: (rewardId: string | null) => void;
  onClose: () => void;
}

type GalleryTab = 'badges' | 'rewards' | 'levels' | 'history';

const stopEvt = (e: React.SyntheticEvent) => {
  e.stopPropagation();
};

function renderBadgeIcon(icon: SimAchievementDef['badgeIcon']) {
  switch (icon) {
    case 'gem':
      return <Gem size={17} />;
    case 'heart':
      return <Heart size={17} />;
    case 'sun':
      return <Sun size={17} />;
    case 'crown':
      return <Crown size={17} />;
    case 'compass':
      return <Compass size={17} />;
    default:
      return <ScrollText size={17} />;
  }
}

export const AchievementGallery: React.FC<AchievementGalleryProps> = ({
  language,
  sim,
  onEquipTitleReward,
  onClose,
}) => {
  const isHi = language === 'hi';
  const [tab, setTab] = useState<GalleryTab>('badges');
  const [openScrollId, setOpenScrollId] = useState<string | null>(null);

  const allProgress = AchievementManager.getAllProgress(sim);
  const allRewards = RewardManager.getAllRewards();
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
              <Award size={14} />
              <span>
                {isHi
                  ? `स्तर ${levelSnap.levelDef.level} · ${levelSnap.levelDef.title.hi}`
                  : `Level ${levelSnap.levelDef.level} · ${levelSnap.levelDef.title.en}`}
              </span>
            </div>
            <h2 className="sim-modal-title">
              {isHi ? 'उपलब्धियाँ एवं विरासत पुरस्कार' : 'Achievements & Heritage Rewards'}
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
            className={`sim-tab ${tab === 'badges' ? 'is-active' : ''}`}
            onClick={() => setTab('badges')}
          >
            {isHi ? 'उपलब्धियाँ' : 'Achievements'} ({sim.unlockedAchievementIds.length}/
            {allProgress.length})
          </button>
          <button
            type="button"
            className={`sim-tab ${tab === 'rewards' ? 'is-active' : ''}`}
            onClick={() => setTab('rewards')}
          >
            {isHi ? 'पुरस्कार व पत्र' : 'Crests & Lore'} ({sim.unlockedRewardIds.length}/
            {allRewards.length})
          </button>
          <button
            type="button"
            className={`sim-tab ${tab === 'levels' ? 'is-active' : ''}`}
            onClick={() => setTab('levels')}
          >
            {isHi ? 'स्तर मार्ग' : 'Levels 1–6'}
          </button>
          <button
            type="button"
            className={`sim-tab ${tab === 'history' ? 'is-active' : ''}`}
            onClick={() => setTab('history')}
          >
            {isHi ? 'XP इतिहास' : 'XP Log'}
          </button>
        </div>

        <div className="sim-modal-scroll">
          {tab === 'badges' && (
            <div className="sim-treasure-grid">
              {allProgress.map(({ def, unlocked, current, target }) => {
                const pct = Math.min(100, Math.round((current / Math.max(1, target)) * 100));
                return (
                  <div
                    key={def.id}
                    className={`sim-achievement-card ${unlocked ? 'is-unlocked' : ''}`}
                  >
                    <div className="sim-ach-head">
                      <div className="sim-ach-icon">{renderBadgeIcon(def.badgeIcon)}</div>
                      <div className="sim-ach-meta">
                        <h3 className="sim-card-title">{isHi ? def.title.hi : def.title.en}</h3>
                        <span className="sim-xp-tag">+{def.xpReward} XP</span>
                      </div>
                    </div>
                    <p className="sim-body-copy">
                      {isHi ? def.description.hi : def.description.en}
                    </p>
                    <div className="sim-progress-row">
                      <div className="sim-progress-track">
                        <div className="sim-progress-fill" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="sim-progress-nums">
                        {unlocked ? (isHi ? 'पूर्ण' : 'Unlocked') : `${current}/${target}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'rewards' && (
            <div className="sim-card-list">
              {allRewards.map((rw) => {
                const unlocked = sim.unlockedRewardIds.includes(rw.id);
                const equipped = sim.equippedTitleRewardId === rw.id;
                const scrollOpen = openScrollId === rw.id;
                return (
                  <div
                    key={rw.id}
                    className={`sim-mission-card ${unlocked ? 'is-highlighted' : 'is-locked'}`}
                  >
                    <div className="sim-mission-card-head">
                      <div>
                        <div className="sim-card-sub">
                          {rw.kind === 'title-crest'
                            ? isHi
                              ? 'प्रोफ़ाइल अलंकरण (सौंदर्य)'
                              : 'Cosmetic Title Crest'
                            : isHi
                              ? 'अतिरिक्त विरासत लेख'
                              : 'Heritage Lore Scroll'}
                        </div>
                        <h3 className="sim-card-title">{isHi ? rw.title.hi : rw.title.en}</h3>
                      </div>
                      {unlocked && (
                        <span className="sim-done-mark">
                          <CheckCircle2 size={14} />
                          <span>{isHi ? 'अनलॉक' : 'Unlocked'}</span>
                        </span>
                      )}
                    </div>

                    <p className="sim-body-copy">
                      {unlocked
                        ? isHi
                          ? rw.description.hi
                          : rw.description.en
                        : `${isHi ? 'अनलॉक शर्त: ' : 'Unlock: '}${isHi ? rw.unlockSource.hi : rw.unlockSource.en}`}
                    </p>

                    {unlocked && rw.kind === 'title-crest' && (
                      <div className="sim-card-actions">
                        <button
                          type="button"
                          className={equipped ? 'sim-btn-secondary' : 'sim-btn-primary'}
                          onClick={() => onEquipTitleReward(equipped ? null : rw.id)}
                        >
                          {equipped
                            ? isHi
                              ? 'सक्रिय अलंकरण हटाएँ'
                              : 'Unequip Crest'
                            : isHi
                              ? 'HUD पर प्रदर्शित करें'
                              : 'Display Crest on HUD'}
                        </button>
                      </div>
                    )}

                    {unlocked && rw.kind === 'lore-scroll' && rw.loreContent && (
                      <div className="sim-lore-box">
                        <button
                          type="button"
                          className="sim-btn-secondary"
                          onClick={() => setOpenScrollId(scrollOpen ? null : rw.id)}
                        >
                          <ScrollText size={14} />
                          <span>
                            {scrollOpen
                              ? isHi
                                ? 'विरासत लेख छिपाएँ'
                                : 'Hide Lore Scroll'
                              : isHi
                                ? 'विरासत लेख पढ़ें'
                                : 'Read Heritage Scroll'}
                          </span>
                        </button>
                        {scrollOpen && (
                          <p className="sim-lore-text">
                            {isHi ? rw.loreContent.hi : rw.loreContent.en}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'levels' && (
            <div className="sim-card-list">
              {PLAYER_LEVELS.map((lv) => {
                const reached = sim.xp >= lv.minXp;
                const current = levelSnap.levelDef.level === lv.level;
                return (
                  <div
                    key={lv.level}
                    className={`sim-mission-card ${current ? 'is-highlighted' : reached ? 'is-completed' : 'is-locked'}`}
                  >
                    <div className="sim-mission-card-head">
                      <div>
                        <div className="sim-card-sub">
                          {isHi ? `स्तर ${lv.level} · ${lv.minXp} XP` : `Level ${lv.level} · ${lv.minXp} XP`}
                        </div>
                        <h3 className="sim-card-title">{isHi ? lv.title.hi : lv.title.en}</h3>
                      </div>
                      {reached && (
                        <span className="sim-done-mark">
                          <CheckCircle2 size={14} />
                          <span>{current ? (isHi ? 'वर्तमान' : 'Current') : isHi ? 'प्राप्त' : 'Reached'}</span>
                        </span>
                      )}
                    </div>
                    <p className="sim-body-copy">
                      {isHi ? lv.subtitle.hi : lv.subtitle.en} — {isHi ? lv.unlockNote.hi : lv.unlockNote.en}
                    </p>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'history' && (
            <div className="sim-card-list">
              {sim.rewardHistory.length === 0 ? (
                <div className="sim-empty-state">
                  <Clock size={22} />
                  <p>
                    {isHi
                      ? 'अभी तक कोई XP गतिविधि दर्ज नहीं हुई है। पावन वस्तुएँ खोजें या तीर्थयात्रियों की सहायता करें।'
                      : 'No XP history recorded yet. Discover hidden treasures, help pilgrims, or claim daily tasks.'}
                  </p>
                </div>
              ) : (
                sim.rewardHistory.map((entry) => (
                  <div key={entry.id} className="sim-history-row">
                    <span>{isHi ? entry.labelHi : entry.labelEn}</span>
                    <strong className="sim-xp-tag">+{entry.xp} XP</strong>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
