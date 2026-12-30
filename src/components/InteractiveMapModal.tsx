import React, { useState } from 'react';
import { Compass, MapPin, Navigation, Sparkles, X } from 'lucide-react';
import { DISCOVERY_POINTS } from '../data/discoveries';
import { HERITAGE_ZONES, HERITAGE_ZONE_MAP } from '../data/zones';
import { COLLECTIBLES_DATA } from '../game/GameplayActivities';
import { UI_COPY } from '../data/translations';
import { GpsTarget, HeritageZoneId, Language, PlayerTelemetry, SavedProgress } from '../data/types';

interface InteractiveMapModalProps {
  language: Language;
  progress: SavedProgress;
  telemetry: PlayerTelemetry;
  shrinePositions: Array<{ x: number; z: number; size: number }>;
  onSetGps: (target: GpsTarget | null) => void;
  onFastTravel: (x: number, z: number, labelEn: string, labelHi: string) => void;
  onToggleAutoDarshan: () => void;
  onClose: () => void;
}

interface SelectedLandmark {
  id: string;
  labelEn: string;
  labelHi: string;
  descEn: string;
  descHi: string;
  x: number;
  z: number;
  kind: 'discovery' | 'npc';
  zoneId?: HeritageZoneId;
}

export const InteractiveMapModal: React.FC<InteractiveMapModalProps> = ({
  language,
  progress,
  telemetry,
  shrinePositions,
  onSetGps,
  onFastTravel,
  onToggleAutoDarshan,
  onClose,
}) => {
  const copy = UI_COPY[language];
  const [zoneFilter, setZoneFilter] = useState<HeritageZoneId | 'all'>('all');
  const [selected, setSelected] = useState<SelectedLandmark>(() => {
    const firstUndiscovered =
      DISCOVERY_POINTS.find((dp) => !progress.discoveredIds.includes(dp.id)) ||
      DISCOVERY_POINTS[0];
    return {
      id: firstUndiscovered.id,
      labelEn: firstUndiscovered.title.en,
      labelHi: firstUndiscovered.title.hi,
      descEn: firstUndiscovered.shortDesc.en,
      descHi: firstUndiscovered.shortDesc.hi,
      x: firstUndiscovered.position.x,
      z: firstUndiscovered.position.z,
      kind: 'discovery',
      zoneId: firstUndiscovered.zoneId,
    };
  });

  const filteredDiscoveryPoints =
    zoneFilter === 'all'
      ? DISCOVERY_POINTS
      : DISCOVERY_POINTS.filter((dp) => dp.zoneId === zoneFilter);

  // World bounds x: [-52..64] (span 116), z: [-32..36] (span 68) -> SVG 540 x 340
  const mapX = (wx: number) => ((wx + 52) / 116) * 540;
  const mapY = (wz: number) => ((wz + 32) / 68) * 340;
  const playerX = Math.max(12, Math.min(528, mapX(telemetry.x)));
  const playerY = Math.max(12, Math.min(328, mapY(telemetry.z)));
  const playerHeadingDeg = (-telemetry.cameraYaw * 180) / Math.PI;

  const isPinned = telemetry.gpsTarget?.id === selected.id;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="interactive-map-title"
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="modal-card modal-card-wide">
        <div className="modal-header">
          <div>
            <p className="modal-kicker">
              <span className="tabular-nums">
                {progress.discoveredIds.length}/{DISCOVERY_POINTS.length} {copy.discovered}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {progress.collectedIds.length}/{COLLECTIBLES_DATA.length} {copy.collectiblesLabel}
              </span>
              {progress.parikramaCompleted && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{copy.parikramaComplete}</span>
                </>
              )}
            </p>
            <h2 id="interactive-map-title" className="modal-title">
              {copy.mapTitle}
            </h2>
          </div>

          <div className="modal-header-actions">
            <button
              type="button"
              className={telemetry.autoDarshanActive ? 'btn-primary' : 'btn-secondary'}
              onClick={() => {
                onToggleAutoDarshan();
                if (!telemetry.autoDarshanActive) {
                  onClose();
                }
              }}
            >
              <Sparkles size={15} />
              <span>
                {telemetry.autoDarshanActive ? copy.autoDarshanOn : copy.autoDarshanOff}
              </span>
            </button>
            <button
              type="button"
              className="icon-close-btn"
              onClick={onClose}
              aria-label={copy.close}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="modal-body modal-scroll">
          <p className="map-subtitle">{copy.mapSubtitle}</p>

          {/* 5 Heritage Zone Filter Chips */}
          <div className="zone-filter-strip map-zone-filter-strip" role="group" aria-label={copy.heritageZonesLabel}>
            <button
              type="button"
              className={`zone-filter-chip ${zoneFilter === 'all' ? 'is-active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                setZoneFilter('all');
              }}
            >
              <span>{copy.allZonesLabel}</span>
              <span className="tabular-nums zone-chip-count">{DISCOVERY_POINTS.length}</span>
            </button>
            {HERITAGE_ZONES.map((zone) => {
              const zCount = DISCOVERY_POINTS.filter((dp) => dp.zoneId === zone.id).length;
              return (
                <button
                  key={zone.id}
                  type="button"
                  className={`zone-filter-chip ${zoneFilter === zone.id ? 'is-active' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setZoneFilter(zone.id);
                    const firstInZone = DISCOVERY_POINTS.find((dp) => dp.zoneId === zone.id);
                    if (firstInZone) {
                      setSelected({
                        id: firstInZone.id,
                        labelEn: firstInZone.title.en,
                        labelHi: firstInZone.title.hi,
                        descEn: firstInZone.shortDesc.en,
                        descHi: firstInZone.shortDesc.hi,
                        x: firstInZone.position.x,
                        z: firstInZone.position.z,
                        kind: 'discovery',
                        zoneId: firstInZone.zoneId,
                      });
                    }
                  }}
                >
                  <i
                    className="discovery-zone-dot"
                    style={{ backgroundColor: zone.accentHex }}
                    aria-hidden="true"
                  />
                  <span>{zone.name[language]}</span>
                  <span className="tabular-nums zone-chip-count">{zCount}</span>
                </button>
              );
            })}
          </div>

          <div className="interactive-map-layout">
            {/* TOP-DOWN VECTOR VALLEY MAP */}
            <div className="interactive-map-canvas-wrap">
              <svg viewBox="0 0 540 340" className="interactive-map-svg">
                {/* Deodar Forest Valley Background */}
                <rect x="0" y="0" width="540" height="340" fill="#14211a" />

                {/* Subtle contour rings */}
                <ellipse cx="260" cy="160" rx="245" ry="152" fill="none" stroke="rgba(160,196,162,0.08)" strokeWidth="1.5" />
                <ellipse cx="260" cy="160" rx="195" ry="118" fill="none" stroke="rgba(160,196,162,0.08)" strokeWidth="1.5" />

                {/* Jataganga Mountain Stream */}
                <path
                  d={`M ${mapX(37)} 0 Q ${mapX(34)} 85 ${mapX(37)} 160 Q ${mapX(40)} 250 ${mapX(36)} 340`}
                  fill="none"
                  stroke="#367c8f"
                  strokeWidth="34"
                  opacity="0.82"
                />
                <text
                  x={mapX(37)}
                  y={32}
                  textAnchor="middle"
                  fill="#a6dce8"
                  fontSize="10"
                  fontWeight="600"
                >
                  Jataganga
                </text>

                {/* West Deodar Forest Path */}
                <line
                  x1={mapX(-43)}
                  y1={mapY(2)}
                  x2={mapX(-26)}
                  y2={mapY(2)}
                  stroke="#786953"
                  strokeWidth="12"
                  strokeLinecap="round"
                />
                <circle cx={mapX(-42.5)} cy={mapY(2)} r="14" fill="#5e5444" stroke="#9e8c70" strokeWidth="1.2" />
                <text
                  x={mapX(-31.0)}
                  y={mapY(6.2)}
                  textAnchor="middle"
                  fill="#e4b795"
                  fontSize="8"
                  fontWeight="600"
                >
                  {language === 'hi' ? 'दंडेश्वर मार्ग' : 'Dandeshwar Trail'}
                </text>
                <text
                  x={mapX(-42.5)}
                  y={mapY(-3.2)}
                  textAnchor="middle"
                  fill="#9ed8ac"
                  fontSize="8"
                  fontWeight="600"
                >
                  {language === 'hi' ? 'देवदार वन' : 'Deodar Forest'}
                </text>

                {/* South Entrance Approach */}
                <rect
                  x={mapX(-3.4)}
                  y={mapY(24)}
                  width={mapX(3.4) - mapX(-3.4)}
                  height={mapY(34) - mapY(24)}
                  fill="#524a3f"
                />

                {/* Courtyard Stone Enclosure */}
                <rect
                  x={mapX(-26)}
                  y={mapY(-24)}
                  width={mapX(26) - mapX(-26)}
                  height={mapY(24) - mapY(-24)}
                  fill="#3a352d"
                  stroke="#b8a17e"
                  strokeWidth="3"
                />

                {/* Red-and-White Footbridge */}
                <line
                  x1={mapX(26)}
                  y1={mapY(0)}
                  x2={mapX(48.5)}
                  y2={mapY(0)}
                  stroke="#d4453a"
                  strokeWidth="13"
                />
                <line
                  x1={mapX(26)}
                  y1={mapY(0)}
                  x2={mapX(48.5)}
                  y2={mapY(0)}
                  stroke="#f0ece3"
                  strokeWidth="3"
                  strokeDasharray="6 6"
                />

                {/* Main Jageshwar Temple (Center-Left Mandapa & Inner Sanctum) */}
                <rect
                  x={mapX(-10.0)}
                  y={mapY(-13.5)}
                  width={mapX(2.0) - mapX(-10.0)}
                  height={mapY(4) - mapY(-13.5)}
                  fill="#495b6c"
                  stroke="#d4c3a3"
                  strokeWidth="1.5"
                />

                {/* Left-Rear Mahamrityunjaya Temple & Attached Porch */}
                <rect x={mapX(-15.1)} y={mapY(-9.4)} width={mapX(-10.1) - mapX(-15.1)} height={mapY(-1.2) - mapY(-9.4)} fill="#c7a976" stroke="#1d1914" strokeWidth="1.2" />

                {/* Pushti Devi Temple (Southwest beside Main Temple) */}
                <rect x={mapX(-12.4)} y={mapY(7.0)} width={mapX(-9.2) - mapX(-12.4)} height={mapY(10.2) - mapY(7.0)} fill="#b65b4a" stroke="#1d1914" strokeWidth="1.1" />

                {/* Right Terracotta-Stone Mandapa */}
                <rect x={mapX(6.5)} y={mapY(-2.5)} width={mapX(13.9) - mapX(6.5)} height={mapY(3.3) - mapY(-2.5)} fill="#9b6c54" stroke="#d4c3a3" strokeWidth="1.3" />

                {/* Tall Right Kedarnath Temple behind Right Mandapa */}
                <rect x={mapX(11.3)} y={mapY(-10.1)} width={mapX(15.9) - mapX(11.3)} height={mapY(-5.5) - mapY(-10.1)} fill="#5087b5" stroke="#1d1914" strokeWidth="1.2" />

                {/* Foreground Sunken Stepped Kamal Kund with Blooming Lotuses */}
                <rect
                  x={mapX(-0.8)}
                  y={mapY(9.2)}
                  width={mapX(6.0) - mapX(-0.8)}
                  height={mapY(16.0) - mapY(9.2)}
                  fill="#295962"
                  stroke="#d9c6a3"
                  strokeWidth="2"
                />
                <circle cx={mapX(1.3)} cy={mapY(11.3)} r="2.2" fill="#f6a8c6" />
                <circle cx={mapX(3.8)} cy={mapY(13.8)} r="2.2" fill="#fff4f8" />
                <circle cx={mapX(1.7)} cy={mapY(14.0)} r="1.9" fill="#f39ec0" />

                {/* Dedicated Havan Kund (Southeastern Courtyard) */}
                <rect
                  x={mapX(9.4)}
                  y={mapY(10.6)}
                  width={mapX(13.4) - mapX(9.4)}
                  height={mapY(14.6) - mapY(10.6)}
                  fill="#7c3e26"
                  stroke="#f5ba57"
                  strokeWidth="1.6"
                />
                <circle cx={mapX(11.4)} cy={mapY(12.6)} r="3.4" fill="#ff9a2e" opacity="0.92" />

                {/* East Bank Stone Ghat Promenade */}
                <rect
                  x={mapX(46.2)}
                  y={mapY(-2.0)}
                  width={mapX(60.4) - mapX(46.2)}
                  height={mapY(21.6) - mapY(-2.0)}
                  fill="#3e3931"
                  stroke="#9c8c72"
                  strokeWidth="1.1"
                  opacity="0.88"
                />

                {/* Riverside Bramhkund / Barmkund */}
                <rect
                  x={mapX(48.1)}
                  y={mapY(5.1)}
                  width={mapX(52.3) - mapX(48.1)}
                  height={mapY(8.5) - mapY(5.1)}
                  fill="#2c6f7c"
                  stroke="#d9c6a3"
                  strokeWidth="1.5"
                />

                {/* Large Stepped Snan Kund (Bathing Pond) */}
                <rect
                  x={mapX(50.2)}
                  y={mapY(12.7)}
                  width={mapX(58.6) - mapX(50.2)}
                  height={mapY(19.3) - mapY(12.7)}
                  fill="#246c7a"
                  stroke="#dfcca8"
                  strokeWidth="2"
                />
                <rect
                  x={mapX(51.4)}
                  y={mapY(13.8)}
                  width={mapX(57.4) - mapX(51.4)}
                  height={mapY(18.2) - mapY(13.8)}
                  fill="none"
                  stroke="#82c9d4"
                  strokeWidth="0.9"
                  opacity="0.7"
                />

                {/* Small Nagara Shrines */}
                {shrinePositions.map((s, idx) => (
                  <rect
                    key={idx}
                    x={mapX(s.x) - 3}
                    y={mapY(s.z) - 3}
                    width="6"
                    height="6"
                    fill="#9e8e76"
                    opacity="0.7"
                  />
                ))}

                {/* Active GPS Dashed Line Preview */}
                {telemetry.gpsTarget && (
                  <line
                    x1={playerX}
                    y1={playerY}
                    x2={mapX(telemetry.gpsTarget.x)}
                    y2={mapY(telemetry.gpsTarget.z)}
                    stroke="#ffa630"
                    strokeWidth="2.5"
                    strokeDasharray="6 5"
                  />
                )}

                {/* Uncollected Brahmakamal / Rudraksha Markers */}
                {COLLECTIBLES_DATA.map((item) => {
                  if (progress.collectedIds.includes(item.id)) return null;
                  return (
                    <circle
                      key={item.id}
                      cx={mapX(item.x)}
                      cy={mapY(item.z)}
                      r="3.2"
                      fill={item.kind === 'brahmakamal' ? '#fff0a6' : '#f09143'}
                      opacity="0.88"
                    />
                  );
                })}

                {/* 5 Live Walking NPCs (clickable) */}
                {telemetry.npcPositions.map((npc) => (
                  <g
                    key={npc.id}
                    className="map-clickable"
                    onClick={() =>
                      setSelected({
                        id: npc.id,
                        labelEn: npc.nameEn,
                        labelHi: npc.nameHi,
                        descEn: 'Peaceful pilgrim currently walking through the temple valley.',
                        descHi: 'वर्तमान में मंदिर घाटी में भ्रमण कर रहे सहयात्री।',
                        x: npc.x,
                        z: npc.z,
                        kind: 'npc',
                      })
                    }
                  >
                    <circle
                      cx={mapX(npc.x)}
                      cy={mapY(npc.z)}
                      r="5.5"
                      fill="#5bc0de"
                      stroke="#141210"
                      strokeWidth="1.5"
                    />
                  </g>
                ))}

                {/* Clickable Discovery Points (filtered highlight by heritage zone) */}
                {DISCOVERY_POINTS.map((dp) => {
                  const isDone = progress.discoveredIds.includes(dp.id);
                  const isSel = selected.id === dp.id;
                  const inFilter = zoneFilter === 'all' || dp.zoneId === zoneFilter;
                  const zoneAccent = HERITAGE_ZONE_MAP[dp.zoneId].accentHex;
                  const cx = mapX(dp.position.x);
                  const cy = mapY(dp.position.z);
                  return (
                    <g
                      key={dp.id}
                      className="map-clickable"
                      opacity={inFilter ? 1 : 0.24}
                      onClick={() =>
                        setSelected({
                          id: dp.id,
                          labelEn: dp.title.en,
                          labelHi: dp.title.hi,
                          descEn: dp.shortDesc.en,
                          descHi: dp.shortDesc.hi,
                          x: dp.position.x,
                          z: dp.position.z,
                          kind: 'discovery',
                          zoneId: dp.zoneId,
                        })
                      }
                    >
                      {isSel && (
                        <circle
                          cx={cx}
                          cy={cy}
                          r="13"
                          fill="none"
                          stroke="#ffbf59"
                          strokeWidth="2"
                        />
                      )}
                      <circle
                        cx={cx}
                        cy={cy}
                        r="8.5"
                        fill={isDone ? '#58a873' : zoneAccent}
                        stroke="#141210"
                        strokeWidth="1.8"
                      />
                      <text
                        x={cx}
                        y={cy + 3.5}
                        textAnchor="middle"
                        fill="#141210"
                        fontSize="9.5"
                        fontWeight="700"
                      >
                        {dp.order}
                      </text>
                    </g>
                  );
                })}

                {/* Live Player Marker */}
                <g transform={`translate(${playerX}, ${playerY}) rotate(${playerHeadingDeg})`}>
                  <path d="M 0 0 L -10 -22 L 10 -22 Z" fill="rgba(255, 224, 152, 0.35)" />
                  <circle cx="0" cy="0" r="6.5" fill="#fff8e8" stroke="#181512" strokeWidth="2" />
                </g>

                {/* Compass Rose N */}
                <text x="20" y="24" fill="#d9c6a3" fontSize="12" fontWeight="700">
                  N ↑
                </text>
              </svg>

              <div className="map-legend">
                <span>
                  <i className="legend-dot is-undiscovered" /> {copy.discovered} (1–{DISCOVERY_POINTS.length})
                </span>
                <span>
                  <i className="legend-dot is-npc" /> Pilgrims (5)
                </span>
                <span>
                  <i className="legend-dot is-collectible" /> {copy.collectiblesLabel}
                </span>
                <span>
                  <i className="legend-dot is-player" /> You
                </span>
              </div>
            </div>

            {/* RIGHT SIDEBAR: SELECTED LANDMARK + QUICK LIST */}
            <div className="interactive-map-sidebar">
              <div className="map-selected-box">
                <p className="modal-kicker">
                  {selected.zoneId ? (
                    <span className="discovery-zone-badge">
                      <i
                        className="discovery-zone-dot"
                        style={{ backgroundColor: HERITAGE_ZONE_MAP[selected.zoneId].accentHex }}
                        aria-hidden="true"
                      />
                      <span>{HERITAGE_ZONE_MAP[selected.zoneId].name[language]}</span>
                    </span>
                  ) : (
                    <span>{selected.kind === 'discovery' ? copy.discoveryList : 'Pilgrim'}</span>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {Math.round(Math.hypot(selected.x - telemetry.x, selected.z - telemetry.z))}{' '}
                    {copy.metersUnit}
                  </span>
                </p>
                <h3 className="map-selected-title">
                  {language === 'hi' ? selected.labelHi : selected.labelEn}
                </h3>
                <p className="map-selected-desc">
                  {language === 'hi' ? selected.descHi : selected.descEn}
                </p>

                <div className="map-action-stack">
                  <button
                    type="button"
                    className="btn-primary btn-block"
                    onClick={() => {
                      if (isPinned) {
                        onSetGps(null);
                      } else {
                        onSetGps({
                          id: selected.id,
                          labelEn: selected.labelEn,
                          labelHi: selected.labelHi,
                          x: selected.x,
                          z: selected.z,
                        });
                        onClose();
                      }
                    }}
                  >
                    <MapPin size={15} />
                    <span>{isPinned ? copy.clearGpsPin : copy.setGpsPin}</span>
                  </button>

                  <button
                    type="button"
                    className="btn-secondary btn-block"
                    onClick={() => {
                      onFastTravel(selected.x, selected.z, selected.labelEn, selected.labelHi);
                      onClose();
                    }}
                  >
                    <Navigation size={15} />
                    <span>{copy.fastTravel}</span>
                  </button>
                </div>
              </div>

              <div className="map-quick-list">
                {filteredDiscoveryPoints.map((dp) => {
                  const isDone = progress.discoveredIds.includes(dp.id);
                  const active = selected.id === dp.id;
                  return (
                    <button
                      key={dp.id}
                      type="button"
                      className={`map-quick-item ${active ? 'is-selected' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelected({
                          id: dp.id,
                          labelEn: dp.title.en,
                          labelHi: dp.title.hi,
                          descEn: dp.shortDesc.en,
                          descHi: dp.shortDesc.hi,
                          x: dp.position.x,
                          z: dp.position.z,
                          kind: 'discovery',
                          zoneId: dp.zoneId,
                        });
                      }}
                    >
                      <span className="tabular-nums map-quick-num">{dp.order}.</span>
                      <span className="map-quick-name">{dp.title[language]}</span>
                      <span className={`map-quick-state ${isDone ? 'is-done' : ''}`}>
                        {isDone ? '✓' : '·'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer modal-footer-split">
          {telemetry.gpsTarget ? (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => onSetGps(null)}
            >
              <Compass size={14} />
              <span>{copy.clearGpsPin}</span>
            </button>
          ) : (
            <span className="footer-muted">{copy.approximationNotice}</span>
          )}
          <button type="button" className="btn-secondary" onClick={onClose}>
            {copy.close}
          </button>
        </div>
      </div>
    </div>
  );
};
