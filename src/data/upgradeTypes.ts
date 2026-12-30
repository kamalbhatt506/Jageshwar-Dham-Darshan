import { BilingualText, TimeOfDay, WeatherType } from './types';

// =========================================================================
// NEXT-LEVEL UPGRADE TYPES (Additive — zero breaking changes to types.ts)
// =========================================================================

export type DronePresetId = 'free' | 'valley-orbit' | 'shikhara-glide' | 'river-flyover' | 'kund-reveal';

export interface MysteryLocation {
  id: string;
  order: number;
  position: { x: number; y: number; z: number };
  radius: number;
  title: BilingualText;
  clue: BilingualText;
  region: BilingualText;
  lore: BilingualText;
  architecturalSecret: BilingualText;
}

export interface PhotoChallenge {
  id: string;
  order: number;
  title: BilingualText;
  objective: BilingualText;
  hint: BilingualText;
  targetPos: { x: number; y: number; z: number };
  maxDistance: number;
  minAlignmentDot: number; // cosine of angle between camera forward & target direction
  preferredTime?: TimeOfDay;
  requiresDrone?: boolean;
}

export interface PhotoChallengeResult {
  challengeId: string;
  stars: 1 | 2 | 3;
  completedAt: number;
}

export type MuseumCategory = 'architecture' | 'sculpture' | 'epigraphy' | 'ecology';

export interface MuseumExhibit {
  id: string;
  accessionNo: string;
  category: MuseumCategory;
  artworkKey:
    | 'nagara-elevation'
    | 'katyuri-relief'
    | 'epigraphy-tablet'
    | 'sanctum-vessels'
    | 'valley-topography'
    | 'deodar-botany';
  era: BilingualText;
  dimensions: string;
  title: BilingualText;
  subtitle: BilingualText;
  summary: BilingualText;
  essay: BilingualText;
  curatorialNote: BilingualText;
  worldTarget: { x: number; z: number };
}

export type RewardId = 'golden-aura' | 'petal-trail' | 'festive-bells';

export interface AchievementDef {
  id: string;
  category: 'exploration' | 'devotion' | 'discovery' | 'mastery';
  title: BilingualText;
  description: BilingualText;
  rewardLabel?: BilingualText;
  rewardId?: RewardId;
  targetCount?: number;
}

export interface StoryChapter {
  id: string;
  number: number;
  title: BilingualText;
  subtitle: BilingualText;
  narration: BilingualText;
  reflection: BilingualText;
  timeOfDay: TimeOfDay;
  weather: WeatherType;
  cameraStart: [number, number, number];
  cameraEnd: [number, number, number];
  lookAt: [number, number, number];
  durationSec: number;
  interactiveCue?: {
    kind: 'bell' | 'shankh' | 'aarti' | 'diya';
    label: BilingualText;
  };
}

export interface UpgradeSavedProgress {
  introWatched: boolean;
  discoveredMysteryIds: string[];
  completedPhotoChallenges: Record<string, PhotoChallengeResult>;
  viewedMuseumIds: string[];
  completedStoryChapters: string[];
  unlockedAchievementIds: string[];
  enabledRewards: Record<RewardId, boolean>;
  bellsRungCount: number;
  droneFlightsCount: number;
  liveAartiSessions: number;
}

export interface UpgradeTelemetry {
  introActive: boolean;
  introProgress: number; // 0..1
  introStageIndex: number; // 0..3
  droneActive: boolean;
  dronePreset: DronePresetId;
  droneAltitude: number;
  liveAartiActive: boolean;
  storyActive: boolean;
  storyChapterIndex: number;
  storyProgress: number; // 0..1
  nearbyMysteryId: string | null;
  nearestMysteryDist: number | null;
  mysterySignalStrength: number; // 0..1 proximity resonance
}

export type UpgradeModal =
  | null
  | 'museum'
  | 'photo-challenges'
  | 'mysteries'
  | 'achievements'
  | 'mystery-detail';
