export type Language = 'en' | 'hi';

export type TimeOfDay = 'morning' | 'day' | 'evening' | 'night';

export type TempleActivityPhase =
  | 'morning-abhishek'
  | 'afternoon-bhog'
  | 'evening-aarti'
  | 'night-shayan';

export type WeatherType = 'clear' | 'mist' | 'drizzle' | 'snow';

export type SeasonType = 'spring' | 'monsoon' | 'winter';

export type PerformancePreset = 'auto' | 'low' | 'balanced' | 'high';

export type ResolvedQuality = 'low' | 'balanced' | 'high';

export type CameraMode = 'third-person' | 'first-person';

export type ExplorationMode = 'guided' | 'free' | 'riddle';

export type AvatarPreset = 'youth' | 'elder' | 'child';

export type FootstepSurface = 'stone' | 'bridge' | 'forest';

export type AartiTrackId = 'jagdish' | 'shiv';

export type PhotoFilterId = 'natural' | 'golden-dawn' | 'himalayan-mist' | 'classic-warmth';

export type SpecialActivityId =
  | 'aarti'
  | 'deepdaan'
  | 'cairn'
  | 'cutaway'
  | 'rubbing'
  | 'meditation-forest'
  | 'meditation-river';

export interface AvatarConfig {
  preset: AvatarPreset;
  kumaoniCap: boolean;
  saffronShawl: boolean;
}

export interface BilingualText {
  en: string;
  hi: string;
}

export type HeritageZoneId =
  | 'ancient-jageshwar'
  | 'main-temple-complex'
  | 'dandeshwar-temple'
  | 'jata-ganga'
  | 'deodar-forest';

export interface HeritageZoneMeta {
  id: HeritageZoneId;
  order: number;
  name: BilingualText;
  shortDesc: BilingualText;
  accentHex: string;
  focusCoords: { x: number; z: number };
}

export interface DiscoveryLore {
  summary: BilingualText;
  story: BilingualText;
  beliefs: BilingualText[];
}

export interface DiscoveryPoint {
  id: string;
  order: number;
  zoneId: HeritageZoneId;
  position: { x: number; y: number; z: number };
  radius: number;
  cameraLookAt?: { x: number; y: number; z: number };
  darshanCue?: 'bell' | 'aarti' | 'chime' | 'havan';
  category: BilingualText;
  title: BilingualText;
  shortDesc: BilingualText;
  body: BilingualText;
  architectureNote: BilingualText;
  lore: DiscoveryLore;
}

export interface QuizQuestion {
  id: string;
  question: BilingualText;
  options: BilingualText[];
  correctIndex: number;
  explanation: BilingualText;
}

export interface AudioVolumes {
  master: number;
  ambient: number;
  bell: number;
  drone: number;
  aarti: number;
}

export type AudioSourceMode = 'local' | 'procedural' | 'checking' | 'unknown';

export interface AudioRoleDiagnostic {
  role: 'bell' | 'shankh' | 'aarti';
  source: AudioSourceMode;
  fileUrl: string;
}

export interface AudioDiagnosticsSnapshot {
  bell: AudioRoleDiagnostic;
  shankh: AudioRoleDiagnostic;
  aarti: AudioRoleDiagnostic;
  aartiTrack: AartiTrackId;
  contextState: string;
}

export interface UserSettings {
  language: Language;
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  season: SeasonType;
  explorationMode: ExplorationMode;
  performancePreset: PerformancePreset;
  cameraMode: CameraMode;
  lookSensitivity: number;
  walkSpeed: number;
  muted: boolean;
  droneEnabled: boolean;
  aartiTrack: AartiTrackId;
  volumes: AudioVolumes;
  showMinimap: boolean;
  swapTouchControls: boolean;
  largeHudText: boolean;
  showFpsCounter: boolean;
  avatar: AvatarConfig;
}

export interface QuizProgress {
  completed: boolean;
  bestScore: number;
  lastAnswers: Record<string, number>;
}

export interface SavedProgress {
  discoveredIds: string[];
  collectedIds: string[];
  litDiyaIds: string[];
  parikramaCompleted: boolean;
  riddleStep: number; // 0..5 (5 = all 5 riddles solved)
  aartiPerformed: boolean;
  cairnCompleted: boolean;
  rubbingCompleted: boolean;
  meditationCompleted: boolean;
  pilgrimName: string;
  quiz: QuizProgress;
  completionSeen: boolean;
}

export interface NpcDialogSummary {
  id: string;
  nameEn: string;
  nameHi: string;
  textEn: string;
  textHi: string;
  weatherRemarkEn?: string;
  weatherRemarkHi?: string;
}

export interface CollectibleSummary {
  id: string;
  kind: 'brahmakamal' | 'rudraksha';
  x: number;
  z: number;
  nameEn: string;
  nameHi: string;
}

export interface DiyaSpotSummary {
  id: 'sanctum-diyas' | 'kund-diyas';
  nameEn: string;
  nameHi: string;
  lit: boolean;
}

export interface SpecialActivityPrompt {
  id: SpecialActivityId;
  titleEn: string;
  titleHi: string;
  promptEn: string;
  promptHi: string;
  tapEn: string;
  tapHi: string;
}

export interface CutawayLabelScreenPos {
  id: string;
  en: string;
  hi: string;
  descEn: string;
  descHi: string;
  x: number;
  y: number;
  visible: boolean;
}

export interface GpsTarget {
  id: string;
  labelEn: string;
  labelHi: string;
  x: number;
  z: number;
}

export interface PlayerTelemetry {
  x: number;
  y: number;
  z: number;
  yaw: number;
  cameraYaw: number;
  isMoving: boolean;
  isRunning: boolean;
  nearbyPointId: string | null;
  nearbyNpc: NpcDialogSummary | null;
  nearbyDiya: DiyaSpotSummary | null;
  nearbyActivity: SpecialActivityPrompt | null;
  inSanctum: boolean;
  nearShikhara: boolean;
  nearKund: boolean;
  kundDiyaCount: number;
  cutawayActive: boolean;
  cutawayLabels: CutawayLabelScreenPos[];
  meditationActive: boolean;
  npcPositions: Array<{ id: string; nameEn: string; nameHi: string; x: number; z: number }>;
  nearestUndiscoveredId: string | null;
  nearestUndiscoveredDist: number | null;
  nearestUndiscoveredAngle: number | null;
  parikramaProgress: number; // 0..1 clockwise progress
  autoDarshanActive: boolean;
  autoDarshanPaused: boolean;
  autoDarshanStepIndex: number;
  gpsTarget: GpsTarget | null;
  templeCycleHour: number; // 0..24 continuous recurring temple schedule clock
  templeActivityPhase: TempleActivityPhase;
}

export interface ToastMessage {
  id: number;
  titleEn: string;
  titleHi: string;
  subEn?: string;
  subHi?: string;
}

export type ActiveModal =
  | null
  | 'discovery'
  | 'npc'
  | 'map'
  | 'photo'
  | 'aarti'
  | 'cairn'
  | 'rubbing'
  | 'list'
  | 'quiz'
  | 'pause'
  | 'settings'
  | 'help'
  | 'about'
  | 'completion';
