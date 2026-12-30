import React, { useState } from 'react';
import { Check, Compass, Lock, X } from 'lucide-react';
import { DISCOVERY_POINTS } from '../data/discoveries';
import { HERITAGE_ZONES } from '../data/zones';
import { COLLECTIBLES_DATA } from '../game/GameplayActivities';
import { UI_COPY } from '../data/translations';
import { HeritageZoneId, Language, SavedProgress } from '../data/types';

interface DiscoveryListModalProps {
  language: Language;
  progress: SavedProgress;
  onSelectRead: (pointId: string) => void;
  onSelectGuide: (pointId: string) => void;
  onOpenCompletion: () => void;
  onClose: () => void;
}

export const DiscoveryListModal: React.FC<DiscoveryListModalProps> = ({
  language,
  progress,
  onSelectRead,
  onSelectGuide,
  onOpenCompletion,
  onClose,
}) => {
  const copy = UI_COPY[language];
  const [selectedZone, setSelectedZone] = useState<HeritageZoneId | 'all'>('all');
  const count = progress.discoveredIds.length;
  const total = DISCOVERY_POINTS.length;
  const collectedCount = progress.collectedIds.length;
  const totalCollectibles = COLLECTIBLES_DATA.length;
  const litDiyaCount = progress.litDiyaIds.length;

  const milestones = [
    { id: 'm1', label: copy.milestoneFirst, earned: count >= 1 },
    { id: 'm2', label: copy.milestoneHalf, earned: count >= 4 },
    { id: 'm3', label: copy.milestoneAll, earned: count >= total },
    { id: 'm4', label: copy.milestoneScholar, earned: progress.quiz.bestScore >= 4 },
    { id: 'm5', label: copy.milestoneCollector, earned: collectedCount >= totalCollectibles },
    { id: 'm6', label: copy.milestoneParikrama, earned: progress.parikramaCompleted },
    { id: 'm7', label: copy.milestoneAarti, earned: progress.aartiPerformed },
    { id: 'm8', label: copy.milestoneCairn, earned: progress.cairnCompleted },
    { id: 'm9', label: copy.milestoneRubbing, earned: progress.rubbingCompleted },
    { id: 'm10', label: copy.milestoneMeditation, earned: progress.meditationCompleted },
    { id: 'm11', label: copy.milestoneRiddle, earned: progress.riddleStep >= 5 },
  ];

  const visibleZones =
    selectedZone === 'all'
      ? HERITAGE_ZONES
      : HERITAGE_ZONES.filter((z) => z.id === selectedZone);

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="list-modal-title"
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="modal-card modal-card-large">
        <div className="modal-header">
          <div>
            <p className="modal-kicker">
              <span className="tabular-nums">
                {count}/{total} {copy.discovered}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {collectedCount}/{totalCollectibles} {copy.collectiblesLabel}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {litDiyaCount}/2 {copy.diyaLitBadge}
              </span>
            </p>
            <h2 id="list-modal-title" className="modal-title">
              {copy.discoveryList}
            </h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label={copy.close}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body modal-scroll">
          {/* Milestones Strip */}
          <section className="milestones-section" aria-label={copy.milestonesTitle}>
            <h3 className="section-label">{copy.milestonesTitle}</h3>
            <div className="milestones-grid">
              {milestones.map((m) => (
                <div key={m.id} className={`milestone-item ${m.earned ? 'is-earned' : ''}`}>
                  <span className="milestone-mark" aria-hidden="true">
                    {m.earned ? <Check size={14} /> : <Lock size={13} />}
                  </span>
                  <span>{m.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* 5 Heritage Zone Filter Chips */}
          <section className="zone-filter-section" aria-label={copy.heritageZonesLabel}>
            <div className="zone-filter-meta">
              <h3 className="section-label" style={{ marginBottom: 0 }}>
                {copy.heritageZonesLabel}
              </h3>
              <span className="zone-unlocked-note">{copy.freeExploreUnlockedNote}</span>
            </div>
            <div className="zone-filter-strip" role="group" aria-label={copy.heritageZonesLabel}>
              <button
                type="button"
                className={`zone-filter-chip ${selectedZone === 'all' ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedZone('all');
                }}
              >
                <span>{copy.allZonesLabel}</span>
                <span className="tabular-nums zone-chip-count">
                  {count}/{total}
                </span>
              </button>
              {HERITAGE_ZONES.map((zone) => {
                const zPoints = DISCOVERY_POINTS.filter((dp) => dp.zoneId === zone.id);
                const zDone = zPoints.filter((dp) => progress.discoveredIds.includes(dp.id)).length;
                return (
                  <button
                    key={zone.id}
                    type="button"
                    className={`zone-filter-chip ${selectedZone === zone.id ? 'is-active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedZone(zone.id);
                    }}
                  >
                    <i
                      className="discovery-zone-dot"
                      style={{ backgroundColor: zone.accentHex }}
                      aria-hidden="true"
                    />
                    <span>{zone.name[language]}</span>
                    <span className="tabular-nums zone-chip-count">
                      {zDone}/{zPoints.length}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Grouped Discovery Points List */}
          <div className="zone-groups-stack">
            {visibleZones.map((zone) => {
              const zPoints = DISCOVERY_POINTS.filter((dp) => dp.zoneId === zone.id);
              const zDone = zPoints.filter((dp) => progress.discoveredIds.includes(dp.id)).length;
              return (
                <section key={zone.id} className="zone-group">
                  <header className="zone-group-header">
                    <div className="zone-group-title-row">
                      <i
                        className="discovery-zone-dot"
                        style={{ backgroundColor: zone.accentHex }}
                        aria-hidden="true"
                      />
                      <h3 className="zone-group-title">{zone.name[language]}</h3>
                      <span className="tabular-nums zone-group-count">
                        {zDone}/{zPoints.length}
                      </span>
                    </div>
                    <p className="zone-group-desc">{zone.shortDesc[language]}</p>
                  </header>

                  <div className="discovery-rows">
                    {zPoints.map((dp) => {
                      const isDone = progress.discoveredIds.includes(dp.id);
                      return (
                        <div key={dp.id} className={`discovery-row ${isDone ? 'is-done' : ''}`}>
                          <div className="discovery-row-info">
                            <div className="discovery-row-kicker">
                              <span className="tabular-nums">{String(dp.order).padStart(2, '0')}</span>
                              <span aria-hidden="true">·</span>
                              <span>{dp.category[language]}</span>
                            </div>
                            <h4 className="discovery-row-title">{dp.title[language]}</h4>
                            <p className="discovery-row-desc">
                              {isDone ? dp.shortDesc[language] : copy.undiscoveredHint}
                            </p>
                          </div>
                          <div className="discovery-row-actions">
                            {isDone ? (
                              <button
                                type="button"
                                className="btn-secondary"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectRead(dp.id);
                                }}
                              >
                                {copy.readAgain}
                              </button>
                            ) : (
                              <button
                                type="button"
                                className="btn-secondary"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectGuide(dp.id);
                                }}
                              >
                                <Compass size={14} />
                                <span>{copy.focusCompass}</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </div>

        <div className="modal-footer modal-footer-split">
          <button
            type="button"
            className="btn-primary"
            onClick={(e) => {
              e.stopPropagation();
              onOpenCompletion();
            }}
          >
            {count >= total ? copy.completionLabel : copy.certificateTitle}
          </button>
          <button
            type="button"
            className="btn-secondary"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
          >
            {copy.close}
          </button>
        </div>
      </div>
    </div>
  );
};
