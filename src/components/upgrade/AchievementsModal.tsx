import React from 'react';
import { Award, CheckCircle2, Lock, Sparkles, X } from 'lucide-react';
import { ACHIEVEMENTS_LIST } from '../../data/achievements';
import { DISCOVERY_POINTS } from '../../data/discoveries';
import { Language, SavedProgress } from '../../data/types';
import { RewardId, UpgradeSavedProgress } from '../../data/upgradeTypes';
import { COLLECTIBLES_DATA } from '../../game/GameplayActivities';

interface AchievementsModalProps {
  language: Language;
  progress: SavedProgress;
  upgradeProgress: UpgradeSavedProgress;
  onToggleReward: (rewardId: RewardId) => void;
  onClose: () => void;
}

const REWARD_INFO: Record<
  RewardId,
  { titleEn: string; titleHi: string; descEn: string; descHi: string; achievementId: string }
> = {
  'festive-bells': {
    titleEn: 'Festive Bell Shimmer',
    titleHi: 'उत्सव घंटा झंकार',
    descEn: 'Adds an auspicious harmonic shimmer chime whenever you ring the temple bells.',
    descHi: 'मंदिर की घंटी बजाने पर मंगलमय अतिरिक्त कांस्य स्वर झंकार जोड़ता है।',
    achievementId: 'ach-bell-harmony',
  },
  'petal-trail': {
    titleEn: 'Sacred Petal Trail',
    titleHi: 'पावन पुष्प-दल प्रवाह',
    descEn: 'Soft marigold blossoms float gracefully around your pilgrim avatar in the 3D world.',
    descHi: '3D परिसर में आपके श्रद्धालु स्वरूप के चारों ओर कोमल गेंदा पुष्प-दल प्रवाहित होते हैं।',
    achievementId: 'ach-live-aarti',
  },
  'golden-aura': {
    titleEn: 'Pilgrim Golden Aura',
    titleHi: 'श्रद्धालु स्वर्णिम आभा',
    descEn: 'Surrounds your pilgrim footsteps with a gentle serene ring of warm golden light.',
    descHi: 'आपके चरणों के चारों ओर शांत स्वर्णिम आभा का कोमल प्रकाश वलय प्रकट करता है।',
    achievementId: 'ach-mystery-master',
  },
};

function stopAll(e: React.SyntheticEvent) {
  e.stopPropagation();
}

function getProgressHint(
  id: string,
  progress: SavedProgress,
  up: UpgradeSavedProgress
): string | null {
  switch (id) {
    case 'ach-first-darshan':
      return `${Math.min(1, progress.discoveredIds.length)}/1`;
    case 'ach-bell-harmony':
      return `${Math.min(5, up.bellsRungCount)}/5`;
    case 'ach-mystery-seeker':
      return `${Math.min(3, up.discoveredMysteryIds.length)}/3`;
    case 'ach-mystery-master':
      return `${Math.min(5, up.discoveredMysteryIds.length)}/5`;
    case 'ach-valley-photographer':
      return `${Math.min(3, Object.keys(up.completedPhotoChallenges).length)}/3`;
    case 'ach-museum-curator':
      return `${Math.min(4, up.viewedMuseumIds.length)}/4`;
    case 'ach-story-pilgrim':
      return `${Math.min(5, up.completedStoryChapters.length)}/5`;
    case 'ach-floral-seeker':
      return `${progress.collectedIds.length}/${COLLECTIBLES_DATA.length}`;
    case 'ach-complete-darshan':
      return `${progress.discoveredIds.length}/${DISCOVERY_POINTS.length}`;
    default:
      return null;
  }
}

export const AchievementsModal: React.FC<AchievementsModalProps> = ({
  language,
  progress,
  upgradeProgress,
  onToggleReward,
  onClose,
}) => {
  const isHi = language === 'hi';
  const unlockedSet = new Set(upgradeProgress.unlockedAchievementIds);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isHi ? 'उपलब्धियाँ एवं सम्मान' : 'Achievements & Rewards'}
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
              {isHi ? 'तीर्थयात्रा की उपलब्धियाँ एवं 3D पुरस्कार' : 'Pilgrimage Milestones & 3D Rewards'}
              <span className="upg-sep">·</span>
              <span className="tabular-nums">
                {unlockedSet.size}/{ACHIEVEMENTS_LIST.length} {isHi ? 'अनलॉक' : 'Unlocked'}
              </span>
            </p>
            <h2 className="modal-title">
              {isHi ? 'उपलब्धियाँ एवं विशेष पुरस्कार' : 'Achievements & Rewards'}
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
          {/* Interactive 3D & Audio Rewards Strip */}
          <section className="upg-rewards-section" aria-label="Unlockable Rewards">
            <h3 className="upg-section-heading">
              <Sparkles size={15} />
              <span>{isHi ? 'विशेष 3D एवं ध्वनि पुरस्कार' : 'Unlockable 3D & Audio Rewards'}</span>
            </h3>
            <div className="upg-rewards-grid">
              {(Object.keys(REWARD_INFO) as RewardId[]).map((rewardId) => {
                const info = REWARD_INFO[rewardId];
                const isUnlocked = unlockedSet.has(info.achievementId);
                const isEnabled = Boolean(upgradeProgress.enabledRewards[rewardId]);
                return (
                  <div
                    key={rewardId}
                    className={`upg-reward-card ${isUnlocked ? 'is-unlocked' : 'is-locked'}`}
                  >
                    <div className="upg-reward-top">
                      <span className="upg-reward-title">
                        {isHi ? info.titleHi : info.titleEn}
                      </span>
                      <button
                        type="button"
                        disabled={!isUnlocked}
                        className={`upg-toggle-btn ${isEnabled && isUnlocked ? 'is-on' : ''}`}
                        onClick={() => onToggleReward(rewardId)}
                      >
                        {!isUnlocked
                          ? isHi
                            ? 'लॉक'
                            : 'Locked'
                          : isEnabled
                            ? 'ON'
                            : 'OFF'}
                      </button>
                    </div>
                    <p className="upg-reward-desc">{isHi ? info.descHi : info.descEn}</p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* All 12 Achievements */}
          <section aria-label="Achievement List">
            <h3 className="upg-section-heading">
              <Award size={15} />
              <span>{isHi ? 'सभी उपलब्धियाँ' : 'All Milestones'}</span>
            </h3>
            <div className="upg-card-grid">
              {ACHIEVEMENTS_LIST.map((ach) => {
                const unlocked = unlockedSet.has(ach.id);
                const hint = getProgressHint(ach.id, progress, upgradeProgress);
                return (
                  <div
                    key={ach.id}
                    className={`upg-challenge-card ${unlocked ? 'is-complete' : ''}`}
                  >
                    <div className="upg-challenge-head">
                      <div className="upg-challenge-num">
                        {unlocked ? (
                          <CheckCircle2 size={15} className="upg-done-icon" />
                        ) : (
                          <Lock size={14} className="upg-lock-icon" />
                        )}
                        <span>{ach.title[language]}</span>
                      </div>
                      {hint && <span className="upg-ach-count tabular-nums">{hint}</span>}
                    </div>
                    <p className="upg-challenge-obj">{ach.description[language]}</p>
                    {ach.rewardLabel && (
                      <p className="upg-reward-note">{ach.rewardLabel[language]}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-secondary" onClick={onClose}>
            {isHi ? 'बंद करें' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
};
