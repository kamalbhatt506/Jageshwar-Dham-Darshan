import { BilingualText } from './types';

// =========================================================================
// TEMPLE LIFE SIMULATION TYPES (100% Additive — zero impact on types.ts)
// =========================================================================

export type TreasureCategory = 'rudraksha' | 'brahmakamal' | 'heritage-token';

export interface TreasureCollectibleDef {
  id: string;
  order: number;
  category: TreasureCategory;
  x: number;
  z: number;
  xpReward: number;
  region: BilingualText;
  title: BilingualText;
  clue: BilingualText;
  description: BilingualText;
}

export type NPCMissionType =
  | 'lost-item'
  | 'temple-direction'
  | 'guided-visitor'
  | 'heritage-discovery'
  | 'pilgrim-assistance';

export interface DirectionChoiceOption {
  id: string;
  label: BilingualText;
  isCorrect: boolean;
  response: BilingualText;
}

export interface NPCMissionDef {
  id: string;
  order: number;
  type: NPCMissionType;
  npcId: string;
  npcName: BilingualText;
  npcRole: BilingualText;
  npcHome: { x: number; z: number; lookX: number; lookZ: number };
  npcAppearance: {
    kurtaColor: number;
    pantColor: number;
    shawlColor: number;
    skinColor: number;
    hairColor: number;
    scale: number;
    hasCap: boolean;
  };
  title: BilingualText;
  summary: BilingualText;
  objectiveText: BilingualText;
  returnObjectiveText?: BilingualText;
  dialogueIntro: BilingualText;
  dialogueActive: BilingualText;
  dialogueReady: BilingualText;
  dialogueComplete: BilingualText;
  xpReward: number;
  /** For lost-item missions: world position & name of the lost virtual object */
  lostItem?: {
    id: string;
    x: number;
    z: number;
    kind: 'mala' | 'kalash';
    name: BilingualText;
  };
  /** For guided-visitor & pilgrim-assistance: destination coordinate to escort the NPC to */
  destination?: {
    x: number;
    z: number;
    radius: number;
    label: BilingualText;
  };
  /** For heritage-discovery: discovery point ID that must be visited/discovered */
  targetDiscoveryId?: string;
  /** For temple-direction: question & directional choices + target temple confirmation */
  directionPrompt?: {
    question: BilingualText;
    choices: DirectionChoiceOption[];
    confirmTargetX: number;
    confirmTargetZ: number;
    confirmLabel: BilingualText;
  };
}

export type ActiveMissionStage = 'in-progress' | 'ready-to-turn-in';

export interface ActiveMissionState {
  missionId: string;
  startedAt: number;
  stage: ActiveMissionStage;
  lostItemFound: boolean;
  directionAnswered: boolean;
  escortArrived: boolean;
  heritageVisited: boolean;
}

export type DailyMissionKind =
  | 'visit-temples'
  | 'discover-locations'
  | 'help-pilgrim'
  | 'find-treasure'
  | 'guided-darshan'
  | 'ring-bells'
  | 'light-diya';

export interface DailyMissionItem {
  id: string;
  kind: DailyMissionKind;
  title: BilingualText;
  description: BilingualText;
  target: number;
  progress: number;
  xpReward: number;
  completed: boolean;
  claimed: boolean;
}

export interface DailyMissionState {
  dateKey: string; // Local YYYY-MM-DD
  missions: DailyMissionItem[];
  streakCount: number;
  lastFullCompletionDate: string | null;
  visitedTemplesToday: string[];
}

export interface PlayerLevelDef {
  level: number;
  minXp: number;
  title: BilingualText;
  subtitle: BilingualText;
  unlockNote: BilingualText;
}

export interface SimAchievementDef {
  id: string;
  category: 'treasure' | 'missions' | 'daily' | 'mastery';
  badgeIcon: 'gem' | 'heart' | 'sun' | 'crown' | 'compass' | 'scroll';
  title: BilingualText;
  description: BilingualText;
  xpReward: number;
  rewardId?: string;
  target?: number;
}

export interface SimRewardDef {
  id: string;
  kind: 'title-crest' | 'lore-scroll' | 'aura-emblem';
  title: BilingualText;
  description: BilingualText;
  unlockSource: BilingualText;
  loreContent?: BilingualText;
}

export interface LifetimeStats {
  totalXpEarned: number;
  treasuresCollected: number;
  missionsCompleted: number;
  dailyMissionsCompleted: number;
  templesVisitedCount: number;
  bellsRungSim: number;
  guidedDarshansCompleted: number;
  bestStreak: number;
}

export interface RewardHistoryEntry {
  id: string;
  labelEn: string;
  labelHi: string;
  xp: number;
  timestamp: number;
}

export interface SimulationSaveData {
  version: number;
  hudVisible: boolean;
  xp: number;
  level: number;
  collectedTreasureIds: string[];
  activeMission: ActiveMissionState | null;
  completedMissionIds: string[];
  daily: DailyMissionState;
  unlockedAchievementIds: string[];
  unlockedRewardIds: string[];
  equippedTitleRewardId: string | null;
  claimedRewardIds: string[];
  rewardHistory: RewardHistoryEntry[];
  stats: LifetimeStats;
}

export interface SimulationWorldTelemetry {
  nearbyTreasureId: string | null;
  nearestTreasureDist: number | null;
  nearbyMissionNpcId: string | null;
  nearbyLostItemId: string | null;
  escortDistanceToGoal: number | null;
  escortArrived: boolean;
}

export type SimModalKind =
  | null
  | 'npc-dialogue'
  | 'npc-mission'
  | 'mission-journal'
  | 'daily-missions'
  | 'treasure-album'
  | 'achievement-gallery';

export interface SimCelebrationPayload {
  kind: 'mission-complete' | 'level-up' | 'treasure-found' | 'daily-claimed';
  titleEn: string;
  titleHi: string;
  subtitleEn: string;
  subtitleHi: string;
  xpGained: number;
  newLevel?: number;
  newLevelTitleEn?: string;
  newLevelTitleHi?: string;
}
