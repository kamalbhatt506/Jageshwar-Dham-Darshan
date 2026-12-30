import React, { useEffect, useRef, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Box,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clapperboard,
  CloudFog,
  CloudRain,
  Compass,
  Eye,
  Flame,
  Flower2,
  Footprints,
  Gem,
  HelpCircle,
  Landmark,
  Layers,
  List,
  Map as MapIcon,
  Maximize2,
  Menu,
  MessageCircle,
  Mountain,
  Music,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  ScrollText,
  Search,
  Settings,
  Snowflake,
  Sparkles,
  Square,
  Sun,
  UserCheck,
  Video,
  Volume2,
  VolumeX,
  Wind,
  X,
} from 'lucide-react';
import { DISCOVERY_POINTS } from '../data/discoveries';
import { HERITAGE_ZONE_MAP } from '../data/zones';
import { KUMAONI_RIDDLES } from '../data/riddles';
import { MYSTERY_LOCATIONS } from '../data/mysteries';
import { PHOTO_CHALLENGES } from '../data/photoChallenges';
import { ACHIEVEMENTS_LIST } from '../data/achievements';
import { COLLECTIBLES_DATA } from '../game/GameplayActivities';
import { isSpeechSupported, speakBilingual, stopSpeech } from '../game/PhotoAndVoice';
import { UI_COPY } from '../data/translations';
import {
  AartiTrackId,
  ExplorationMode,
  PlayerTelemetry,
  SavedProgress,
  SeasonType,
  TimeOfDay,
  ToastMessage,
  UserSettings,
  WeatherType,
} from '../data/types';
import { UpgradeSavedProgress, UpgradeTelemetry } from '../data/upgradeTypes';
import { ActiveMissionState, SimulationWorldTelemetry } from '../data/simulationTypes';
import { TREASURE_COLLECTIBLES } from '../data/collectibles';
import { NPC_MISSIONS } from '../data/NPCMissionData';

interface GameHudProps {
  settings: UserSettings;
  progress: SavedProgress;
  shrinePositions: Array<{ x: number; z: number; size: number }>;
  telemetry: PlayerTelemetry;
  toast: ToastMessage | null;
  mobileRun: boolean;
  aartiPlaying: boolean;
  onUpdateSettings: (patch: Partial<UserSettings>) => void;
  onRingBell: () => void;
  onPlayShankh: () => void;
  onPlayDamaru: () => void;
  onSelectAartiTrack: (track: AartiTrackId) => void;
  onToggleAartiMusic: () => void;
  onOpenAarti: () => void;
  onToggleCutaway: () => void;
  onReleaseKundDiya: () => void;
  onOpenDiscoveries: () => void;
  onOpenMap: () => void;
  onOpenQuiz: () => void;
  onOpenPause: () => void;
  onOpenSettings: () => void;
  onOpenCompletion: () => void;
  onToggleAutoDarshan: () => void;
  onToggleAutoDarshanPause: () => void;
  onStepAutoDarshan: (delta: -1 | 1) => void;
  onCapturePostcard: () => void;
  onInteract: () => void;
  onMobileJoyMove: (x: number, y: number) => void;
  onToggleMobileRun: () => void;
  onToggleFullscreen: () => void;
  upgradeTelemetry?: UpgradeTelemetry;
  upgradeProgress?: UpgradeSavedProgress;
  onStartStoryMode?: () => void;
  onStartDroneMode?: () => void;
  onStartLiveAarti?: () => void;
  onOpenMuseum?: () => void;
  onOpenPhotoChallenges?: () => void;
  onOpenMysteries?: () => void;
  onOpenAchievements?: () => void;
  onReplayIntro?: () => void;
  onInteractMystery?: (id: string) => void;
  simTelemetry?: SimulationWorldTelemetry;
  simActiveMission?: ActiveMissionState | null;
  onReturnToSafePath?: () => void;
  fps?: number | null;
}

const TIME_OPTIONS: TimeOfDay[] = ['morning', 'day', 'evening', 'night'];
const WEATHER_OPTIONS: WeatherType[] = ['clear', 'mist', 'drizzle', 'snow'];
const SEASON_OPTIONS: SeasonType[] = ['spring', 'monsoon', 'winter'];
const MODE_CYCLE: ExplorationMode[] = ['guided', 'free', 'riddle'];

function stopAll(e: React.SyntheticEvent) {
  e.stopPropagation();
}

function WeatherIcon({ weather }: { weather: WeatherType }) {
  if (weather === 'mist') return <CloudFog size={13} />;
  if (weather === 'drizzle') return <CloudRain size={13} />;
  if (weather === 'snow') return <Snowflake size={13} />;
  return <Sun size={13} />;
}

function SeasonIcon({ season }: { season: SeasonType }) {
  if (season === 'monsoon') return <CloudRain size={13} />;
  if (season === 'winter') return <Snowflake size={13} />;
  return <Flower2 size={13} />;
}

export const GameHud: React.FC<GameHudProps> = ({
  settings,
  progress,
  shrinePositions,
  telemetry,
  toast,
  mobileRun,
  aartiPlaying,
  onUpdateSettings,
  onRingBell,
  onPlayShankh,
  onPlayDamaru,
  onSelectAartiTrack,
  onToggleAartiMusic,
  onOpenAarti,
  onToggleCutaway,
  onReleaseKundDiya,
  onOpenDiscoveries,
  onOpenMap,
  onOpenQuiz,
  onOpenPause,
  onOpenSettings,
  onOpenCompletion,
  onToggleAutoDarshan,
  onToggleAutoDarshanPause,
  onStepAutoDarshan,
  onCapturePostcard,
  onInteract,
  onMobileJoyMove,
  onToggleMobileRun,
  onToggleFullscreen,
  upgradeTelemetry,
  upgradeProgress,
  onStartStoryMode,
  onStartDroneMode,
  onStartLiveAarti,
  onOpenMuseum,
  onOpenPhotoChallenges,
  onOpenMysteries,
  onOpenAchievements,
  onReplayIntro,
  onInteractMystery,
  simTelemetry,
  simActiveMission,
  onReturnToSafePath,
  fps,
}) => {
  const copy = UI_COPY[settings.language];
  const isHi = settings.language === 'hi';

  const [bellFlash, setBellFlash] = useState(false);
  const [shankhFlash, setShankhFlash] = useState(false);
  const [damaruFlash, setDamaruFlash] = useState(false);
  const [audioPanelOpen, setAudioPanelOpen] = useState(false);
  const [atmoPopoverOpen, setAtmoPopoverOpen] = useState(false);
  const [exploreMenuOpen, setExploreMenuOpen] = useState(false);
  const [showRiddleHint, setShowRiddleHint] = useState(false);
  const [riddleSpeaking, setRiddleSpeaking] = useState(false);

  // Reset hint & speech when advancing to the next Kumaoni Riddle
  useEffect(() => {
    setShowRiddleHint(false);
    stopSpeech();
    setRiddleSpeaking(false);
  }, [progress.riddleStep, settings.explorationMode]);

  // Virtual joystick touch state
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const joyPointerId = useRef<number | null>(null);
  const [joyKnob, setJoyKnob] = useState({ x: 0, y: 0 });

  const discoveredIds = progress.discoveredIds;
  const discoveredCount = discoveredIds.length;
  const totalCount = DISCOVERY_POINTS.length;
  const progressPct = Math.round((discoveredCount / totalCount) * 100);
  const collectedCount = progress.collectedIds.length;
  const totalCollectibles = COLLECTIBLES_DATA.length;

  const nearbyPoint = telemetry.nearbyPointId
    ? DISCOVERY_POINTS.find((p) => p.id === telemetry.nearbyPointId) || null
    : null;
  const nearbyPointUndiscovered = Boolean(
    nearbyPoint && !discoveredIds.includes(nearbyPoint.id)
  );

  // Highest-priority contextual interaction prompt (mirrors WorldController.triggerInteract)
  const activePrompt = (() => {
    if (simTelemetry?.nearbyLostItemId) {
      const mDef = NPC_MISSIONS.find((m) => m.lostItem?.id === simTelemetry.nearbyLostItemId);
      if (mDef?.lostItem) {
        return {
          kind: 'treasure' as const,
          title: isHi ? mDef.lostItem.name.hi : mDef.lostItem.name.en,
          keyHint: isHi ? 'E दबाएँ · उठाएँ' : 'Press E · Pick Up Item',
          tapLabel: isHi ? 'उठाएँ' : 'Pick Up',
        };
      }
    }
    if (telemetry.nearbyDiya && !telemetry.nearbyDiya.lit) {
      return {
        kind: 'diya' as const,
        title: isHi ? telemetry.nearbyDiya.nameHi : telemetry.nearbyDiya.nameEn,
        keyHint: copy.lightDiyaPrompt,
        tapLabel: copy.lightDiyaTap,
      };
    }
    if (nearbyPoint && nearbyPointUndiscovered) {
      return {
        kind: 'discovery' as const,
        title: nearbyPoint.title[settings.language],
        keyHint: copy.interactPrompt,
        tapLabel: copy.interactTap,
      };
    }
    if (telemetry.nearbyActivity) {
      return {
        kind: 'activity' as const,
        title: isHi ? telemetry.nearbyActivity.titleHi : telemetry.nearbyActivity.titleEn,
        keyHint: isHi ? telemetry.nearbyActivity.promptHi : telemetry.nearbyActivity.promptEn,
        tapLabel: isHi ? telemetry.nearbyActivity.tapHi : telemetry.nearbyActivity.tapEn,
      };
    }
    if (simTelemetry?.nearbyTreasureId) {
      const item = TREASURE_COLLECTIBLES.find((t) => t.id === simTelemetry.nearbyTreasureId);
      if (item) {
        return {
          kind: 'treasure' as const,
          title: isHi ? item.title.hi : item.title.en,
          keyHint: isHi ? `E दबाएँ · संकलित करें (+${item.xpReward} XP)` : `Press E · Collect (+${item.xpReward} XP)`,
          tapLabel: isHi ? 'संकलित' : 'Collect',
        };
      }
    }
    if (simTelemetry?.nearbyMissionNpcId) {
      const mDef = NPC_MISSIONS.find((m) => m.id === simTelemetry.nearbyMissionNpcId);
      if (mDef) {
        const isReady =
          simActiveMission?.missionId === mDef.id && simActiveMission.stage === 'ready-to-turn-in';
        return {
          kind: 'sim-npc' as const,
          title: isHi ? mDef.npcName.hi : mDef.npcName.en,
          keyHint: isReady
            ? isHi
              ? 'E दबाएँ · मिशन पूर्ण करें'
              : 'Press E · Complete Mission'
            : isHi
              ? 'E दबाएँ · तीर्थयात्री से बात करें'
              : 'Press E · Speak with Pilgrim',
          tapLabel: isReady ? (isHi ? 'पूर्ण' : 'Complete') : isHi ? 'बात' : 'Talk',
        };
      }
    }
    if (nearbyPoint) {
      return {
        kind: 'discovery' as const,
        title: nearbyPoint.title[settings.language],
        keyHint: copy.interactPrompt,
        tapLabel: copy.interactTap,
      };
    }
    if (telemetry.nearbyNpc) {
      return {
        kind: 'npc' as const,
        title: isHi ? telemetry.nearbyNpc.nameHi : telemetry.nearbyNpc.nameEn,
        keyHint: copy.speakPrompt,
        tapLabel: copy.speakTap,
      };
    }
    if (upgradeTelemetry?.nearbyMysteryId) {
      const m = MYSTERY_LOCATIONS.find((x) => x.id === upgradeTelemetry.nearbyMysteryId);
      if (m) {
        const already = upgradeProgress?.discoveredMysteryIds.includes(m.id);
        return {
          kind: 'mystery' as const,
          mysteryId: m.id,
          title: already
            ? m.title[settings.language]
            : isHi
              ? 'अज्ञात प्राचीन रहस्य'
              : 'Hidden Ancient Mystery',
          keyHint: isHi ? 'E दबाएँ · रहस्य देखें' : 'Press E · Inspect Mystery',
          tapLabel: isHi ? 'रहस्य' : 'Inspect',
        };
      }
    }
    return null;
  })();

  // Compass / Active Objective target
  const compassTarget = (() => {
    if (telemetry.gpsTarget) {
      const dx = telemetry.gpsTarget.x - telemetry.x;
      const dz = telemetry.gpsTarget.z - telemetry.z;
      const dist = Math.round(Math.hypot(dx, dz));
      const worldAngle = Math.atan2(dx, -dz);
      let rel = worldAngle - telemetry.cameraYaw;
      while (rel > Math.PI) rel -= Math.PI * 2;
      while (rel < -Math.PI) rel += Math.PI * 2;
      return {
        label: isHi ? telemetry.gpsTarget.labelHi : telemetry.gpsTarget.labelEn,
        dist,
        angle: rel,
        isGps: true,
      };
    }
    if (
      settings.explorationMode === 'guided' &&
      telemetry.nearestUndiscoveredId &&
      telemetry.nearestUndiscoveredDist !== null &&
      telemetry.nearestUndiscoveredAngle !== null
    ) {
      const targetPoint = DISCOVERY_POINTS.find(
        (p) => p.id === telemetry.nearestUndiscoveredId
      );
      if (targetPoint) {
        return {
          label: targetPoint.title[settings.language],
          dist: telemetry.nearestUndiscoveredDist,
          angle: telemetry.nearestUndiscoveredAngle,
          isGps: false,
        };
      }
    }
    return null;
  })();

  const handleBellClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onRingBell();
    setBellFlash(true);
    window.setTimeout(() => setBellFlash(false), 450);
  };

  const handleShankhClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPlayShankh();
    setShankhFlash(true);
    window.setTimeout(() => setShankhFlash(false), 650);
  };

  const handleDamaruClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onPlayDamaru();
    setDamaruFlash(true);
    window.setTimeout(() => setDamaruFlash(false), 650);
  };

  const activeRiddle =
    settings.explorationMode === 'riddle' && progress.riddleStep < KUMAONI_RIDDLES.length
      ? KUMAONI_RIDDLES[progress.riddleStep]
      : null;

  const currentModeLabel =
    settings.explorationMode === 'guided'
      ? copy.guidedMode
      : settings.explorationMode === 'riddle'
        ? copy.riddleMode
        : copy.freeMode;

  // Virtual Joystick Pointer Handlers (strictly isolated via stopPropagation)
  const updateJoystickFromEvent = (clientX: number, clientY: number) => {
    const el = joyBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.5;
    const maxR = rect.width * 0.38;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setJoyKnob({ x: dx, y: dy });
    onMobileJoyMove(dx / maxR, -dy / maxR);
  };

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    joyPointerId.current = e.pointerId;
    updateJoystickFromEvent(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateJoystickFromEvent(e.clientX, e.clientY);
  };

  const handleJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== e.pointerId) return;
    e.stopPropagation();
    joyPointerId.current = null;
    setJoyKnob({ x: 0, y: 0 });
    onMobileJoyMove(0, 0);
  };

  // Circular Radar coordinate mapping: world x [-52..54], z [-36..40] -> SVG [0..120] x [0..120]
  const radarX = (wx: number) => ((wx + 52) / 106) * 120;
  const radarY = (wz: number) => ((wz + 36) / 76) * 120;
  const playerMapX = Math.max(8, Math.min(112, radarX(telemetry.x)));
  const playerMapY = Math.max(8, Math.min(112, radarY(telemetry.z)));
  const playerHeadingDeg = (-telemetry.cameraYaw * 180) / Math.PI;
  const parikramaPct = progress.parikramaCompleted
    ? 100
    : Math.round(telemetry.parikramaProgress * 100);

  const objectiveKicker = telemetry.autoDarshanActive
    ? copy.autoDarshanLabel
    : settings.explorationMode === 'riddle'
      ? copy.riddleMode
      : compassTarget?.isGps
        ? isHi
          ? 'मार्गदर्शन'
          : 'GPS Waypoint'
        : isHi
          ? 'वर्तमान उद्देश्य'
          : 'Active Objective';

  const objectiveTitle = compassTarget
    ? compassTarget.label
    : isHi
      ? 'जागेश्वर धाम दर्शन'
      : 'Explore Jageshwar Dham';

  return (
    <div className="hud-layer" aria-label="Game HUD">
      {/* =====================================================================
          TOP-LEFT: CIRCULAR RADAR MINIMAP + COMPACT ACTIVE OBJECTIVE GLASS CARD
          ===================================================================== */}
      <div
        className="hud-tl-cluster"
        onPointerDown={stopAll}
        onTouchStart={stopAll}
        onMouseDown={stopAll}
        onWheel={stopAll}
      >
        {settings.showMinimap && (
          <div
            className="hud-radar-wrap"
            onClick={(e) => {
              e.stopPropagation();
              onOpenMap();
            }}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenMap();
              }
            }}
            aria-label={copy.mapTitle}
            title={copy.minimapLabel}
          >
            <span className="hud-radar-north" aria-hidden="true">
              N
            </span>
            <svg viewBox="0 0 120 120" className="hud-radar-svg">
              <defs>
                <clipPath id="jageshwar-radar-clip">
                  <circle cx="60" cy="60" r="56" />
                </clipPath>
              </defs>
              <g clipPath="url(#jageshwar-radar-clip)">
                {/* Forest valley backdrop */}
                <rect x="0" y="0" width="120" height="120" fill="#131f19" />
                {/* Subtle circular radar range rings */}
                <circle
                  cx="60"
                  cy="60"
                  r="42"
                  fill="none"
                  stroke="rgba(244, 214, 152, 0.1)"
                  strokeWidth="0.7"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="24"
                  fill="none"
                  stroke="rgba(244, 214, 152, 0.08)"
                  strokeWidth="0.7"
                />
                {/* Jataganga mountain stream */}
                <path
                  d={`M ${radarX(37)} 0 Q ${radarX(35)} 34 ${radarX(37)} 60 Q ${radarX(40)} 90 ${radarX(36)} 120`}
                  fill="none"
                  stroke="#3f8fa3"
                  strokeWidth="7.5"
                  opacity="0.82"
                />
                {/* West forest path */}
                <line
                  x1={radarX(-42)}
                  y1={radarY(2)}
                  x2={radarX(-26)}
                  y2={radarY(2)}
                  stroke="#7f715a"
                  strokeWidth="3.5"
                />
                {/* Courtyard stone enclosure */}
                <rect
                  x={radarX(-26)}
                  y={radarY(-24)}
                  width={radarX(26) - radarX(-26)}
                  height={radarY(24) - radarY(-24)}
                  fill="#37322a"
                  stroke="#b39c79"
                  strokeWidth="1.4"
                  rx="2"
                />
                {/* East Footbridge */}
                <line
                  x1={radarX(26)}
                  y1={radarY(0)}
                  x2={radarX(48)}
                  y2={radarY(0)}
                  stroke="#d95348"
                  strokeWidth="3.6"
                />
                {/* Main Hall & Sanctum */}
                <rect
                  x={radarX(-6)}
                  y={radarY(-13.5)}
                  width={radarX(6) - radarX(-6)}
                  height={radarY(4) - radarY(-13.5)}
                  fill="#6e8ca1"
                />
                {/* Tall Shikhara Temples */}
                <rect x={radarX(-16)} y={radarY(-12)} width="6" height="6" fill="#d1b179" />
                <rect x={radarX(11)} y={radarY(-12)} width="6" height="6" fill="#5e93bd" />
                {/* Stepped Kund Water Basin */}
                <rect
                  x={radarX(10)}
                  y={radarY(8)}
                  width="7.5"
                  height="7.5"
                  fill="#4ea6b8"
                  stroke="#cfc0a3"
                  strokeWidth="0.8"
                />
                {/* Small Shrines */}
                {shrinePositions.map((s, idx) => (
                  <rect
                    key={idx}
                    x={radarX(s.x) - 0.9}
                    y={radarY(s.z) - 0.9}
                    width="1.8"
                    height="1.8"
                    fill="#a8987e"
                    opacity="0.72"
                  />
                ))}
                {/* Active GPS dashed route */}
                {telemetry.gpsTarget && (
                  <line
                    x1={playerMapX}
                    y1={playerMapY}
                    x2={radarX(telemetry.gpsTarget.x)}
                    y2={radarY(telemetry.gpsTarget.z)}
                    stroke="#ffb33d"
                    strokeWidth="1.3"
                    strokeDasharray="3 2.2"
                  />
                )}
                {/* Live Ambient Walking Pilgrims */}
                {telemetry.npcPositions.map((npc) => (
                  <circle
                    key={npc.id}
                    cx={radarX(npc.x)}
                    cy={radarY(npc.z)}
                    r="1.9"
                    fill="#67cbe6"
                    stroke="#111"
                    strokeWidth="0.5"
                  />
                ))}
                {/* Discovery Point Markers */}
                {DISCOVERY_POINTS.map((dp) => {
                  const isDone = discoveredIds.includes(dp.id);
                  const showMarker = isDone || settings.explorationMode === 'guided';
                  if (!showMarker) return null;
                  return (
                    <circle
                      key={dp.id}
                      cx={radarX(dp.position.x)}
                      cy={radarY(dp.position.z)}
                      r={isDone ? 2.2 : 2.9}
                      fill={isDone ? '#74c48e' : '#f4c266'}
                      stroke="#141210"
                      strokeWidth="0.7"
                    />
                  );
                })}
                {/* Player viewing frustum & dot */}
                <g transform={`translate(${playerMapX}, ${playerMapY}) rotate(${playerHeadingDeg})`}>
                  <path d="M 0 0 L -5 -12 L 5 -12 Z" fill="rgba(255, 224, 152, 0.36)" />
                  <circle cx="0" cy="0" r="2.9" fill="#fff8e6" stroke="#181512" strokeWidth="1" />
                </g>
              </g>
            </svg>
          </div>
        )}

        {/* Active Objective Glass Card */}
        <div className="hud-objective-card glass-surface" aria-live="polite">
          <div className="hud-objective-head">
            <span className="hud-objective-kicker">{objectiveKicker}</span>
            <button
              type="button"
              className={`hud-mode-chip ${settings.explorationMode === 'riddle' ? 'is-gold' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                const idx = MODE_CYCLE.indexOf(settings.explorationMode);
                const nextMode = MODE_CYCLE[(idx + 1) % MODE_CYCLE.length];
                onUpdateSettings({ explorationMode: nextMode });
              }}
              title={currentModeLabel}
            >
              {settings.explorationMode === 'riddle' ? (
                <ScrollText size={11} />
              ) : (
                <Compass size={11} />
              )}
              <span>{currentModeLabel}</span>
            </button>
          </div>

          {settings.explorationMode === 'riddle' ? (
            activeRiddle ? (
              <div className="hud-riddle-inline">
                <div className="hud-riddle-inline-row">
                  <span className="hud-objective-title">
                    {activeRiddle.title[settings.language]}{' '}
                    <span className="tabular-nums hud-objective-dist">
                      {activeRiddle.order}/{KUMAONI_RIDDLES.length}
                    </span>
                  </span>
                  <div className="hud-riddle-actions">
                    {isSpeechSupported() && (
                      <button
                        type="button"
                        className="hud-riddle-mini-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (riddleSpeaking) {
                            stopSpeech();
                            setRiddleSpeaking(false);
                          } else {
                            speakBilingual(
                              activeRiddle.clue[settings.language],
                              settings.language,
                              setRiddleSpeaking
                            );
                          }
                        }}
                      >
                        {riddleSpeaking ? copy.stopListeningButton : copy.listenButton}
                      </button>
                    )}
                    <button
                      type="button"
                      className="hud-riddle-mini-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setShowRiddleHint((v) => !v);
                      }}
                    >
                      {copy.riddleHintBtn}
                    </button>
                  </div>
                </div>
                <p className="hud-riddle-clue">{activeRiddle.clue[settings.language]}</p>
                {showRiddleHint && (
                  <p className="hud-riddle-hint">{activeRiddle.hint[settings.language]}</p>
                )}
              </div>
            ) : (
              <div className="hud-riddle-complete">
                <Sparkles size={13} />
                <span>{copy.riddleComplete}</span>
              </div>
            )
          ) : (
            <div className="hud-objective-main">
              {compassTarget && (
                <span
                  className="compass-arrow"
                  style={{
                    transform: `rotate(${(compassTarget.angle * 180) / Math.PI}deg)`,
                  }}
                  aria-hidden="true"
                >
                  ▲
                </span>
              )}
              <span className="hud-objective-title">{objectiveTitle}</span>
              {compassTarget && (
                <span className="hud-objective-dist tabular-nums">
                  {compassTarget.dist}
                  {copy.metersUnit}
                </span>
              )}
            </div>
          )}

          {telemetry.autoDarshanActive && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '6px',
                marginTop: '6px',
                paddingTop: '6px',
                borderTop: '1px solid rgba(255, 224, 168, 0.16)',
              }}
            >
              <span
                className="tabular-nums hud-zone-step-text"
              >
                {(() => {
                  const activeStepPoint = DISCOVERY_POINTS[telemetry.autoDarshanStepIndex];
                  const activeZoneName = activeStepPoint
                    ? HERITAGE_ZONE_MAP[activeStepPoint.zoneId]?.name[settings.language]
                    : '';
                  return `${activeZoneName ? `${activeZoneName} · ` : ''}${copy.aiDarshanStepPrefix} ${telemetry.autoDarshanStepIndex + 1}/${DISCOVERY_POINTS.length}`;
                })()}
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                <button
                  type="button"
                  className="hud-riddle-mini-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStepAutoDarshan(-1);
                  }}
                  title={copy.aiDarshanPrev}
                  aria-label={copy.aiDarshanPrev}
                >
                  <ChevronLeft size={12} />
                </button>
                <button
                  type="button"
                  className="hud-riddle-mini-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleAutoDarshanPause();
                  }}
                  title={telemetry.autoDarshanPaused ? copy.aiDarshanResume : copy.aiDarshanPause}
                  aria-label={
                    telemetry.autoDarshanPaused ? copy.aiDarshanResume : copy.aiDarshanPause
                  }
                >
                  {telemetry.autoDarshanPaused ? <Play size={11} /> : <Pause size={11} />}
                </button>
                <button
                  type="button"
                  className="hud-riddle-mini-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onStepAutoDarshan(1);
                  }}
                  title={copy.aiDarshanNext}
                  aria-label={copy.aiDarshanNext}
                >
                  <ChevronRight size={12} />
                </button>
                <button
                  type="button"
                  className="hud-riddle-mini-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleAutoDarshan();
                  }}
                  title={copy.aiDarshanManual}
                  aria-label={copy.aiDarshanManual}
                >
                  <X size={11} />
                </button>
              </div>
            </div>
          )}

          <div className="hud-objective-stats">
            <button
              type="button"
              className="hud-mini-stat-btn"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDiscoveries();
              }}
              title={`${copy.collectiblesLabel} & ${copy.parikramaLabel}`}
            >
              <span className={`hud-stat-item ${collectedCount >= totalCollectibles ? 'is-complete' : ''}`}>
                <Flower2 size={12} />
                <span className="tabular-nums">
                  {collectedCount}/{totalCollectibles}
                </span>
              </span>
              <span className="hud-stat-sep" aria-hidden="true">
                ·
              </span>
              <span className={`hud-stat-item ${progress.parikramaCompleted ? 'is-complete' : ''}`}>
                <RotateCw size={11} />
                <span className="tabular-nums">
                  {progress.parikramaCompleted ? '✓' : `${parikramaPct}%`}
                </span>
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* =====================================================================
          TOP-RIGHT: CIRCULAR GLASS ICON PILLS + LANDMARK PREVIEW CARD
          ===================================================================== */}
      <div
        className="hud-tr-cluster"
        onPointerDown={stopAll}
        onTouchStart={stopAll}
        onMouseDown={stopAll}
        onWheel={stopAll}
      >
        <div className="hud-tr-icons">
          <button
            type="button"
            className={`hud-glass-circle ${telemetry.autoDarshanActive ? 'is-active-gold' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleAutoDarshan();
            }}
            title={telemetry.autoDarshanActive ? copy.autoDarshanOn : copy.autoDarshanOff}
            aria-label={copy.autoDarshanLabel}
          >
            <Sparkles size={16} />
          </button>

          <button
            type="button"
            className={`hud-glass-circle ${bellFlash ? 'is-ringing' : ''}`}
            onClick={handleBellClick}
            title={copy.bellLabel}
            aria-label={copy.bellLabel}
          >
            <Bell size={16} />
          </button>

          <button
            type="button"
            className={`hud-glass-circle hide-xs ${shankhFlash ? 'is-ringing' : ''}`}
            onClick={handleShankhClick}
            title={copy.shankhLabel}
            aria-label={copy.shankhLabel}
          >
            <Wind size={16} />
          </button>

          <button
            type="button"
            className={`hud-glass-pill upg-explore-trigger ${exploreMenuOpen ? 'is-open' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              setExploreMenuOpen((o) => !o);
              setAudioPanelOpen(false);
              setAtmoPopoverOpen(false);
            }}
            aria-expanded={exploreMenuOpen}
            title={isHi ? 'अतिरिक्त दर्शन व अनुभव' : 'Explore+ Experiences'}
          >
            <Clapperboard size={14} />
            <span>{isHi ? 'अनुभव+' : 'Explore+'}</span>
            {exploreMenuOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
          </button>

          <button
            type="button"
            className={`hud-glass-circle ${audioPanelOpen || aartiPlaying ? 'is-active-gold' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              setAudioPanelOpen((o) => !o);
              setAtmoPopoverOpen(false);
              setExploreMenuOpen(false);
            }}
            title={copy.audioPanelLabel}
            aria-label={copy.audioPanelLabel}
            aria-expanded={audioPanelOpen}
          >
            <Music size={16} />
          </button>

          <button
            type="button"
            className="hud-glass-circle"
            onClick={(e) => {
              e.stopPropagation();
              onOpenMap();
            }}
            title={copy.minimapLabel}
            aria-label={copy.minimapLabel}
          >
            <MapIcon size={16} />
          </button>

          <button
            type="button"
            className="hud-glass-circle"
            onClick={(e) => {
              e.stopPropagation();
              onOpenDiscoveries();
            }}
            title={copy.discoveryList}
            aria-label={copy.discoveryList}
          >
            <List size={16} />
          </button>

          <button
            type="button"
            className="hud-glass-circle hide-xs"
            onClick={(e) => {
              e.stopPropagation();
              onOpenQuiz();
            }}
            title={copy.quizLabel}
            aria-label={copy.quizLabel}
          >
            <HelpCircle size={16} />
          </button>

          <button
            type="button"
            className="hud-glass-circle hide-xs"
            onClick={(e) => {
              e.stopPropagation();
              onOpenSettings();
            }}
            title={copy.settingsLabel}
            aria-label={copy.settingsLabel}
          >
            <Settings size={16} />
          </button>

          <button
            type="button"
            className="hud-glass-pill hud-lang-pill"
            onClick={(e) => {
              e.stopPropagation();
              onUpdateSettings({ language: settings.language === 'en' ? 'hi' : 'en' });
            }}
            aria-label="Toggle Language"
          >
            {settings.language === 'en' ? 'हिंदी' : 'EN'}
          </button>

          {onReturnToSafePath && (
            <button
              type="button"
              className="hud-glass-circle"
              onClick={(e) => {
                e.stopPropagation();
                onReturnToSafePath();
              }}
              title={copy.returnToSafePath}
              aria-label={copy.returnToSafePath}
            >
              <RotateCcw size={15} />
            </button>
          )}

          <button
            type="button"
            className="hud-glass-circle"
            onClick={(e) => {
              e.stopPropagation();
              onOpenPause();
            }}
            title={copy.pauseLabel}
            aria-label={copy.pauseLabel}
          >
            <Menu size={16} />
          </button>
        </div>

        {settings.showFpsCounter && fps != null && (
          <div className="hud-dev-fps-badge tabular-nums" aria-label="FPS readout">
            {fps} FPS
          </div>
        )}

        {/* COLLAPSIBLE GLASS AUDIO & AARTI MELODY PANEL */}
        {audioPanelOpen && (
          <aside className="hud-audio-panel glass-surface" aria-label={copy.audioPanelLabel}>
            <div className="hud-audio-panel-head">
              <span className="hud-audio-panel-title">
                <Music size={14} />
                <span>{copy.aartiMusicTitle}</span>
              </span>
              <button
                type="button"
                className="hud-audio-close"
                onClick={(e) => {
                  e.stopPropagation();
                  setAudioPanelOpen(false);
                }}
                aria-label={copy.close}
              >
                <X size={15} />
              </button>
            </div>

            <div className="hud-aarti-track-list">
              <button
                type="button"
                className={`hud-track-btn ${settings.aartiTrack === 'jagdish' ? 'is-selected' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectAartiTrack('jagdish');
                }}
              >
                <span>1. {copy.aartiTrackJagdish}</span>
              </button>
              <button
                type="button"
                className={`hud-track-btn ${settings.aartiTrack === 'shiv' ? 'is-selected' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectAartiTrack('shiv');
                }}
              >
                <span>2. {copy.aartiTrackShiv}</span>
              </button>
            </div>

            <div className="hud-audio-play-row">
              <button
                type="button"
                className={`btn-primary hud-audio-play-btn ${aartiPlaying ? 'is-stop' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleAartiMusic();
                }}
              >
                {aartiPlaying ? <Square size={13} /> : <Play size={13} />}
                <span>{aartiPlaying ? copy.aartiStop : copy.aartiPlay}</span>
              </button>

              <button
                type="button"
                className={`hud-glass-circle ${settings.muted ? 'is-active-gold' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onUpdateSettings({ muted: !settings.muted });
                }}
                title={settings.muted ? copy.unmuteLabel : copy.muteLabel}
                aria-label={settings.muted ? copy.unmuteLabel : copy.muteLabel}
              >
                {settings.muted ? <VolumeX size={15} /> : <Volume2 size={15} />}
              </button>
            </div>

            <label className="hud-audio-slider">
              <div className="hud-audio-slider-meta">
                <span>{copy.aartiVolumeLabel}</span>
                <span className="tabular-nums">
                  {Math.round((settings.volumes.aarti ?? 0.75) * 100)}%
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={1}
                step={0.01}
                value={settings.volumes.aarti ?? 0.75}
                onChange={(e) =>
                  onUpdateSettings({
                    volumes: { ...settings.volumes, aarti: parseFloat(e.target.value) },
                  })
                }
              />
            </label>

            <div className="hud-audio-instruments">
              <button
                type="button"
                className={`hud-inst-btn ${bellFlash ? 'is-ringing' : ''}`}
                onClick={handleBellClick}
              >
                <Bell size={13} />
                <span>{copy.bellLabel}</span>
              </button>
              <button
                type="button"
                className={`hud-inst-btn ${shankhFlash ? 'is-ringing' : ''}`}
                onClick={handleShankhClick}
              >
                <Wind size={13} />
                <span>{copy.shankhLabel}</span>
              </button>
              <button
                type="button"
                className={`hud-inst-btn ${damaruFlash ? 'is-ringing' : ''}`}
                onClick={handleDamaruClick}
              >
                <Music size={13} />
                <span>{copy.damaruLabel}</span>
              </button>
            </div>
          </aside>
        )}

        {/* COLLAPSIBLE EXPLORE+ NEXT-LEVEL EXPERIENCES DRAWER */}
        {exploreMenuOpen && (
          <aside
            className="upg-explore-drawer glass-surface"
            aria-label={isHi ? 'अनुभव+ मेनू' : 'Explore+ Menu'}
          >
            <div className="upg-drawer-head">
              <span>{isHi ? 'जागेश्वर विशेष अनुभव' : 'Jageshwar Experiences'}</span>
              <button
                type="button"
                className="hud-audio-close"
                onClick={(e) => {
                  e.stopPropagation();
                  setExploreMenuOpen(false);
                }}
                aria-label={copy.close}
              >
                <X size={14} />
              </button>
            </div>
            <div className="upg-drawer-grid">
              {onStartStoryMode && (
                <button
                  type="button"
                  className="upg-drawer-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExploreMenuOpen(false);
                    onStartStoryMode();
                  }}
                >
                  <Clapperboard size={15} />
                  <span>{isHi ? 'सिनेमैटिक कथा मोड' : 'Cinematic Story Mode'}</span>
                </button>
              )}
              {onStartDroneMode && (
                <button
                  type="button"
                  className="upg-drawer-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExploreMenuOpen(false);
                    onStartDroneMode();
                  }}
                >
                  <Video size={15} />
                  <span>{isHi ? 'ड्रोन कैमरा दर्शन' : 'Drone Camera Mode'}</span>
                </button>
              )}
              {onStartLiveAarti && (
                <button
                  type="button"
                  className="upg-drawer-btn is-accent"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExploreMenuOpen(false);
                    onStartLiveAarti();
                  }}
                >
                  <Flame size={15} />
                  <span>{isHi ? 'लाइव महाआरती' : 'Live Maha Aarti'}</span>
                </button>
              )}
              {onOpenMuseum && (
                <button
                  type="button"
                  className="upg-drawer-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExploreMenuOpen(false);
                    onOpenMuseum();
                  }}
                >
                  <Landmark size={15} />
                  <span>{isHi ? 'विरासत संग्रहालय' : 'Heritage Museum'}</span>
                </button>
              )}
              {onOpenPhotoChallenges && (
                <button
                  type="button"
                  className="upg-drawer-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExploreMenuOpen(false);
                    onOpenPhotoChallenges();
                  }}
                >
                  <Camera size={15} />
                  <span>
                    {isHi ? 'फ़ोटो चुनौतियाँ' : 'Photo Challenges'}
                    {upgradeProgress && (
                      <em className="upg-drawer-count tabular-nums">
                        {' '}
                        {Object.keys(upgradeProgress.completedPhotoChallenges).length}/
                        {PHOTO_CHALLENGES.length}
                      </em>
                    )}
                  </span>
                </button>
              )}
              {onOpenMysteries && (
                <button
                  type="button"
                  className="upg-drawer-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExploreMenuOpen(false);
                    onOpenMysteries();
                  }}
                >
                  <Search size={15} />
                  <span>
                    {isHi ? 'गुप्त रहस्य खोज' : 'Hidden Mysteries'}
                    {upgradeProgress && (
                      <em className="upg-drawer-count tabular-nums">
                        {' '}
                        {upgradeProgress.discoveredMysteryIds.length}/{MYSTERY_LOCATIONS.length}
                      </em>
                    )}
                  </span>
                </button>
              )}
              {onOpenAchievements && (
                <button
                  type="button"
                  className="upg-drawer-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExploreMenuOpen(false);
                    onOpenAchievements();
                  }}
                >
                  <Award size={15} />
                  <span>
                    {isHi ? 'उपलब्धियाँ व पुरस्कार' : 'Achievements & Rewards'}
                    {upgradeProgress && (
                      <em className="upg-drawer-count tabular-nums">
                        {' '}
                        {upgradeProgress.unlockedAchievementIds.length}/{ACHIEVEMENTS_LIST.length}
                      </em>
                    )}
                  </span>
                </button>
              )}
              {onReplayIntro && (
                <button
                  type="button"
                  className="upg-drawer-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExploreMenuOpen(false);
                    onReplayIntro();
                  }}
                >
                  <Play size={15} />
                  <span>{isHi ? 'सिनेमैटिक परिचय देखें' : 'Replay Cinematic Intro'}</span>
                </button>
              )}
            </div>
          </aside>
        )}

        {/* COMPACT TRANSLUCENT LANDMARK PREVIEW CARD WHEN NEAR A DISCOVERY POINT */}
        {nearbyPoint && !audioPanelOpen && !exploreMenuOpen && (
          <aside className="hud-landmark-preview glass-surface" aria-live="polite">
            <div className="hud-landmark-head">
              <span className="hud-landmark-cat hud-zone-inline">
                <i
                  className="discovery-zone-dot"
                  style={{ backgroundColor: HERITAGE_ZONE_MAP[nearbyPoint.zoneId].accentHex }}
                  aria-hidden="true"
                />
                <span>{HERITAGE_ZONE_MAP[nearbyPoint.zoneId].name[settings.language]}</span>
                <span aria-hidden="true">·</span>
                <span>{nearbyPoint.category[settings.language]}</span>
              </span>
              <span
                className={`hud-landmark-status ${nearbyPointUndiscovered ? 'is-new' : 'is-visited'}`}
              >
                {nearbyPointUndiscovered
                  ? isHi
                    ? 'नया स्थल'
                    : 'New'
                  : isHi
                    ? 'देखा गया'
                    : 'Visited'}
              </span>
            </div>
            <h3 className="hud-landmark-title">{nearbyPoint.title[settings.language]}</h3>
            <p className="hud-landmark-desc">{nearbyPoint.shortDesc[settings.language]}</p>
            <button
              type="button"
              className="hud-landmark-cta"
              onClick={(e) => {
                e.stopPropagation();
                onInteract();
              }}
            >
              <BookOpen size={13} />
              <span>{copy.interactPrompt}</span>
            </button>
          </aside>
        )}
      </div>

      {/* =====================================================================
          ARCHITECTURE CUTAWAY 3D PROJECTED BILINGUAL CALLOUT LABELS
          ===================================================================== */}
      {telemetry.cutawayActive && (
        <div className="cutaway-labels-layer" aria-label="Architecture Cutaway Labels">
          {telemetry.cutawayLabels.map((lbl) =>
            lbl.visible ? (
              <div
                key={lbl.id}
                className="cutaway-callout"
                style={{
                  transform: `translate3d(${Math.round(lbl.x)}px, ${Math.round(lbl.y)}px, 0)`,
                }}
              >
                <div className="cutaway-callout-title">
                  <span>{lbl.en}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lbl.hi}</span>
                </div>
                <div className="cutaway-callout-desc">
                  {isHi ? lbl.descHi : lbl.descEn}
                </div>
              </div>
            ) : null
          )}
        </div>
      )}

      {/* PEACEFUL CELEBRATION / ACTIVITY TOAST */}
      {toast && (
        <div className="hud-toast glass-surface" role="status" aria-live="polite">
          <div className="hud-toast-title">{isHi ? toast.titleHi : toast.titleEn}</div>
          {(toast.subEn || toast.subHi) && (
            <div className="hud-toast-sub">{isHi ? toast.subHi : toast.subEn}</div>
          )}
        </div>
      )}

      {/* =====================================================================
          BOTTOM-CENTER: CONTEXTUAL ACTIONS, PROXIMITY PROMPT & DISCOVERY BAR
          ===================================================================== */}
      <div
        className="hud-bc-cluster"
        onPointerDown={stopAll}
        onTouchStart={stopAll}
        onMouseDown={stopAll}
        onWheel={stopAll}
      >
        {/* Contextual Sanctum Aarti / Kund Deepdaan / Architecture Cutaway Quick Bar */}
        {(telemetry.inSanctum ||
          telemetry.nearShikhara ||
          telemetry.cutawayActive ||
          telemetry.nearKund) && (
          <div className="hud-context-inline">
            {telemetry.inSanctum && (
              <button
                type="button"
                className="hud-context-btn is-saffron glass-surface"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenAarti();
                }}
              >
                <Flame size={15} />
                <span>{copy.performAartiLabel}</span>
              </button>
            )}

            {telemetry.nearKund && (
              <button
                type="button"
                className="hud-context-btn is-saffron glass-surface"
                onClick={(e) => {
                  e.stopPropagation();
                  onReleaseKundDiya();
                }}
              >
                <Flame size={15} />
                <span>
                  {copy.deepdaanLabel}
                  {telemetry.kundDiyaCount > 0 ? ` · ${telemetry.kundDiyaCount}` : ''}
                </span>
              </button>
            )}

            {(telemetry.nearShikhara || telemetry.cutawayActive) && (
              <button
                type="button"
                className={`hud-context-btn glass-surface ${telemetry.cutawayActive ? 'is-cyan' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleCutaway();
                }}
              >
                <Layers size={15} />
                <span>
                  {telemetry.cutawayActive ? copy.cutawayOnLabel : copy.cutawayOffLabel}
                </span>
              </button>
            )}
          </div>
        )}

        {/* Proximity Interaction Prompt */}
        {activePrompt && (
          <button
            type="button"
            className="hud-interact-btn glass-surface"
            onClick={(e) => {
              e.stopPropagation();
              if (activePrompt.kind === 'mystery' && activePrompt.mysteryId && onInteractMystery) {
                onInteractMystery(activePrompt.mysteryId);
              } else {
                onInteract();
              }
            }}
          >
            {activePrompt.kind === 'diya' ? (
              <Flame size={16} />
            ) : activePrompt.kind === 'activity' ? (
              <Box size={16} />
            ) : activePrompt.kind === 'npc' ? (
              <MessageCircle size={16} />
            ) : activePrompt.kind === 'sim-npc' ? (
              <UserCheck size={16} />
            ) : activePrompt.kind === 'treasure' ? (
              <Gem size={16} />
            ) : activePrompt.kind === 'mystery' ? (
              <Sparkles size={16} />
            ) : (
              <BookOpen size={16} />
            )}
            <span className="hud-interact-title">{activePrompt.title}</span>
            <span className="hud-interact-key">{activePrompt.keyHint}</span>
          </button>
        )}

        {/* Sleek Bottom-Center Discovery Progress Bar */}
        <button
          type="button"
          className="hud-discovery-pill glass-surface"
          onClick={(e) => {
            e.stopPropagation();
            if (discoveredCount >= totalCount) {
              onOpenCompletion();
            } else {
              onOpenDiscoveries();
            }
          }}
          title={copy.discoveryList}
        >
          <div className="hud-discovery-row">
            <span className="hud-discovery-label">
              {discoveredCount >= totalCount ? copy.allDiscovered : copy.discovered}
            </span>
            <span className="hud-discovery-count tabular-nums">
              {discoveredCount}/{totalCount}
            </span>
          </div>
          <div className="hud-progress-track">
            <div className="hud-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </button>
      </div>

      {/* =====================================================================
          BOTTOM-LEFT: MOBILE TRANSLUCENT CIRCULAR VIRTUAL JOYSTICK
          ===================================================================== */}
      <div
        ref={joyBaseRef}
        className="mobile-joystick glass-surface"
        onPointerDown={handleJoyDown}
        onPointerMove={handleJoyMove}
        onPointerUp={handleJoyUp}
        onPointerCancel={handleJoyUp}
        aria-label="Movement Joystick"
      >
        <div className="mobile-joystick-ring" />
        <div
          className="mobile-joystick-knob"
          style={{
            transform: `translate(${joyKnob.x}px, ${joyKnob.y}px)`,
          }}
        />
      </div>

      {/* =====================================================================
          BOTTOM-RIGHT: ELEVATION / TIME / WEATHER / SEASON GLASS PILL + ACTIONS
          ===================================================================== */}
      <div
        className="hud-br-cluster"
        onPointerDown={stopAll}
        onTouchStart={stopAll}
        onMouseDown={stopAll}
        onWheel={stopAll}
      >
        {/* Sleek Upward Atmosphere Switcher Popover (Time of Day, Weather, Season) */}
        {atmoPopoverOpen && (
          <aside className="hud-atmo-popover glass-surface" aria-label="Atmosphere Controls">
            <div className="hud-atmo-section">
              <span className="hud-atmo-label">
                {isHi ? 'मंदिर दिनचर्या (24 घंटे चक्र)' : 'Temple Schedule (24h Cycle)'}
              </span>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '8px',
                  padding: '6px 10px',
                  borderRadius: '10px',
                  background: 'rgba(255, 224, 168, 0.1)',
                  border: '1px solid rgba(255, 214, 150, 0.2)',
                  fontSize: '0.78rem',
                  color: '#f5e6cc',
                }}
              >
                <span>
                  {telemetry.templeActivityPhase === 'morning-abhishek'
                    ? isHi
                      ? 'प्रातः अभिषेक'
                      : 'Morning Abhishek'
                    : telemetry.templeActivityPhase === 'afternoon-bhog'
                      ? isHi
                        ? 'मध्याह्न भोग'
                        : 'Afternoon Bhog'
                      : telemetry.templeActivityPhase === 'evening-aarti'
                        ? isHi
                          ? 'संध्या आरती'
                          : 'Evening Aarti'
                        : isHi
                          ? 'रात्रि शयन'
                          : 'Night Shayan'}
                </span>
                <span className="tabular-nums" style={{ opacity: 0.8 }}>
                  {`${String(Math.floor(telemetry.templeCycleHour)).padStart(2, '0')}:${String(
                    Math.floor((telemetry.templeCycleHour % 1) * 60)
                  ).padStart(2, '0')}`}
                </span>
              </div>
            </div>

            <div className="hud-atmo-section">
              <span className="hud-atmo-label">{isHi ? 'समय' : 'Time of Day'}</span>
              <div className="hud-atmo-grid-4">
                {TIME_OPTIONS.map((tod) => (
                  <button
                    key={tod}
                    type="button"
                    className={`hud-atmo-chip ${settings.timeOfDay === tod ? 'is-active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateSettings({ timeOfDay: tod });
                    }}
                  >
                    {copy.timeOfDay[tod]}
                  </button>
                ))}
              </div>
            </div>

            <div className="hud-atmo-section">
              <span className="hud-atmo-label">{isHi ? 'मौसम' : 'Weather'}</span>
              <div className="hud-atmo-grid-4">
                {WEATHER_OPTIONS.map((w) => (
                  <button
                    key={w}
                    type="button"
                    className={`hud-atmo-chip ${settings.weather === w ? 'is-active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateSettings({ weather: w });
                    }}
                  >
                    <WeatherIcon weather={w} />
                    <span>{copy.weatherLabels[w]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="hud-atmo-section">
              <span className="hud-atmo-label">{copy.seasonLabel}</span>
              <div className="hud-atmo-grid-3">
                {SEASON_OPTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    className={`hud-atmo-chip ${settings.season === s ? 'is-active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateSettings({ season: s });
                    }}
                  >
                    <SeasonIcon season={s} />
                    <span>{copy.seasonLabels[s]}</span>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        )}

        {/* Mobile Circular Translucent Action Rings (Interact, Sprint, Camera/Photo) */}
        <div className="mobile-action-rings">
          {activePrompt && (
            <button
              type="button"
              className="mobile-ring-btn is-primary"
              onClick={(e) => {
                e.stopPropagation();
                if (activePrompt.kind === 'mystery' && activePrompt.mysteryId && onInteractMystery) {
                  onInteractMystery(activePrompt.mysteryId);
                } else {
                  onInteract();
                }
              }}
              aria-label={activePrompt.tapLabel}
            >
              {activePrompt.kind === 'diya' ? (
                <Flame size={19} />
              ) : activePrompt.kind === 'activity' ? (
                <Box size={19} />
              ) : activePrompt.kind === 'npc' ? (
                <MessageCircle size={19} />
              ) : activePrompt.kind === 'sim-npc' ? (
                <UserCheck size={19} />
              ) : activePrompt.kind === 'treasure' ? (
                <Gem size={19} />
              ) : activePrompt.kind === 'mystery' ? (
                <Sparkles size={19} />
              ) : (
                <BookOpen size={19} />
              )}
              <span>{activePrompt.tapLabel}</span>
            </button>
          )}

          <button
            type="button"
            className={`mobile-ring-btn ${mobileRun ? 'is-active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleMobileRun();
            }}
            aria-label={mobileRun ? copy.runLabel : copy.walkLabel}
          >
            <Footprints size={18} />
            <span>{mobileRun ? copy.runLabel : copy.walkLabel}</span>
          </button>

          <button
            type="button"
            className="mobile-ring-btn"
            onClick={(e) => {
              e.stopPropagation();
              onCapturePostcard();
            }}
            aria-label={copy.photoModeLabel}
          >
            <Camera size={18} />
            <span>{isHi ? 'फ़ोटो' : 'Photo'}</span>
          </button>
        </div>

        {/* Desktop Utility Pills + Elevation / Time / Weather / Season Status Pill */}
        <div className="hud-br-row">
          <button
            type="button"
            className={`hud-glass-circle desktop-only-util ${mobileRun ? 'is-active-gold' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              onToggleMobileRun();
            }}
            title={mobileRun ? copy.runLabel : copy.walkLabel}
            aria-label={mobileRun ? copy.runLabel : copy.walkLabel}
          >
            <Footprints size={16} />
          </button>

          <button
            type="button"
            className="hud-glass-circle"
            onClick={(e) => {
              e.stopPropagation();
              onUpdateSettings({
                cameraMode:
                  settings.cameraMode === 'third-person' ? 'first-person' : 'third-person',
              });
            }}
            title={
              settings.cameraMode === 'third-person' ? copy.cameraThird : copy.cameraFirst
            }
            aria-label={copy.cameraView}
          >
            <Eye size={16} />
          </button>

          <button
            type="button"
            className="hud-glass-circle desktop-only-util"
            onClick={(e) => {
              e.stopPropagation();
              onCapturePostcard();
            }}
            title={copy.photoModeLabel}
            aria-label={copy.photoModeLabel}
          >
            <Camera size={16} />
          </button>

          <button
            type="button"
            className="hud-glass-circle hide-xs"
            onClick={(e) => {
              e.stopPropagation();
              onToggleFullscreen();
            }}
            title={copy.fullscreenLabel}
            aria-label={copy.fullscreenLabel}
          >
            <Maximize2 size={15} />
          </button>

          <button
            type="button"
            className={`hud-elevation-pill glass-surface ${atmoPopoverOpen ? 'is-open' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              setAtmoPopoverOpen((v) => !v);
              setAudioPanelOpen(false);
            }}
            aria-expanded={atmoPopoverOpen}
            title={isHi ? 'समय, मौसम और ऋतु बदलें' : 'Change Time, Weather & Season'}
          >
            <Mountain size={14} className="hud-elev-icon" />
            <span className="hud-elev-text">
              {isHi ? 'हिमालयी घाटी' : 'Himalayan Valley'}
            </span>
            <span className="hud-elev-sep" aria-hidden="true">
              ·
            </span>
            <span className="hud-elev-num tabular-nums">1,870m</span>
            <span className="hud-elev-sep" aria-hidden="true">
              ·
            </span>
            <span className="hud-elev-tod">
              {telemetry.templeActivityPhase === 'morning-abhishek'
                ? isHi
                  ? 'अभिषेक'
                  : 'Abhishek'
                : telemetry.templeActivityPhase === 'afternoon-bhog'
                  ? isHi
                    ? 'भोग'
                    : 'Bhog'
                  : telemetry.templeActivityPhase === 'evening-aarti'
                    ? isHi
                      ? 'आरती'
                      : 'Aarti'
                    : isHi
                      ? 'शयन'
                      : 'Shayan'}
            </span>
            <span className="hud-elev-badge hide-xs">
              <WeatherIcon weather={settings.weather} />
              <SeasonIcon season={settings.season} />
            </span>
            {atmoPopoverOpen ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
          </button>
        </div>
      </div>
    </div>
  );
};
