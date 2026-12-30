import React from 'react';
import { CalendarDays, CheckCircle2, Flame, Sparkles, X } from 'lucide-react';
import { Language } from '../data/types';
import { DailyMissionState } from '../data/simulationTypes';

interface DailyMissionModalProps {
  language: Language;
  daily: DailyMissionState;
  onClaimMission: (dailyMissionId: string) => void;
  onClose: () => void;
}

const stopEvt = (e: React.SyntheticEvent) => {
  e.stopPropagation();
};

export const DailyMissionModal: React.FC<DailyMissionModalProps> = ({
  language,
  daily,
  onClaimMission,
  onClose,
}) => {
  const isHi = language === 'hi';
  const claimedCount = daily.missions.filter((m) => m.claimed).length;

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
              <CalendarDays size={14} />
              <span>{daily.dateKey}</span>
            </div>
            <h2 className="sim-modal-title">
              {isHi ? 'दैनिक दर्शन कार्य' : 'Daily Darshan Missions'}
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

        <div className="sim-daily-summary-bar">
          <div className="sim-streak-readout">
            <Flame size={16} />
            <span>
              {isHi
                ? `दैनिक शृंखला: ${daily.streakCount} दिन`
                : `Daily Streak: ${daily.streakCount} ${daily.streakCount === 1 ? 'day' : 'days'}`}
            </span>
          </div>
          <div className="sim-daily-count">
            {isHi
              ? `${claimedCount} / ${daily.missions.length} पूर्ण`
              : `${claimedCount} / ${daily.missions.length} Claimed`}
          </div>
        </div>

        <div className="sim-modal-scroll">
          <div className="sim-card-list">
            {daily.missions.map((m) => {
              const pct = Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100));
              return (
                <div
                  key={m.id}
                  className={`sim-mission-card ${m.claimed ? 'is-completed' : m.completed ? 'is-highlighted' : ''}`}
                >
                  <div className="sim-mission-card-head">
                    <div>
                      <h3 className="sim-card-title">{isHi ? m.title.hi : m.title.en}</h3>
                      <p className="sim-body-copy">{isHi ? m.description.hi : m.description.en}</p>
                    </div>
                    <span className="sim-xp-tag">+{m.xpReward} XP</span>
                  </div>

                  <div className="sim-progress-row">
                    <div className="sim-progress-track">
                      <div className="sim-progress-fill" style={{ width: `${pct}%` }} />
                    </div>
                    <span className="sim-progress-nums">
                      {m.progress}/{m.target}
                    </span>
                  </div>

                  <div className="sim-card-actions">
                    {m.claimed ? (
                      <span className="sim-done-mark">
                        <CheckCircle2 size={15} />
                        <span>{isHi ? 'पुरस्कार प्राप्त' : 'XP Claimed'}</span>
                      </span>
                    ) : m.completed ? (
                      <button
                        type="button"
                        className="sim-btn-success"
                        onClick={() => onClaimMission(m.id)}
                      >
                        <Sparkles size={15} />
                        <span>
                          {isHi ? `पुरस्कार लें (+${m.xpReward} XP)` : `Claim +${m.xpReward} XP`}
                        </span>
                      </button>
                    ) : (
                      <span className="sim-status-muted">
                        {isHi ? 'प्रगति में' : 'In Progress'}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="sim-modal-footer-note">
          {isHi
            ? 'प्रतिदिन स्थानीय तिथि के अनुसार 4 नए शांत दर्शन कार्य स्वतः नवीनीकृत होते हैं।'
            : 'Four peaceful daily tasks refresh automatically each local calendar day. Complete and claim all four to extend your streak.'}
        </div>
      </div>
    </div>
  );
};
