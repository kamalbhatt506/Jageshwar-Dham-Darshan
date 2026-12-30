import { useState, useCallback, useEffect, useRef } from 'react';
import {
  AartiTrackId,
  AvatarPreset,
  CameraMode,
  ExplorationMode,
  Language,
  PerformancePreset,
  SavedProgress,
  SeasonType,
  TimeOfDay,
  UserSettings,
  WeatherType,
} from '../data/types';
import {
  DailyMissionItem,
  DailyMissionKind,
  RewardHistoryEntry,
  SimCelebrationPayload,
  SimulationSaveData,
} from '../data/simulationTypes';
import { TREASURE_COLLECTIBLES } from '../data/collectibles';
import { NPC_MISSIONS } from '../data/NPCMissionData';
import { PlayerProgressManager } from '../game/PlayerProgressManager';
import { DailyMissionManager } from '../game/DailyMissionManager';
import { AchievementManager } from '../game/AchievementManager';
import { RewardManager } from '../game/RewardManager';

export const DEFAULT_SETTINGS: UserSettings = {
  language: 'en',
  timeOfDay: 'morning',
  weather: 'clear',
  season: 'spring',
  explorationMode: 'guided',
  performancePreset: 'auto',
  cameraMode: 'third-person',
  lookSensitivity: 1.0,
  walkSpeed: 1.0,
  muted: false,
  droneEnabled: false,
  aartiTrack: 'shiv',
  volumes: {
    master: 0.78,
    ambient: 0.65,
    bell: 0.85,
    drone: 0.35,
    aarti: 0.75,
  },
  showMinimap: true,
  swapTouchControls: false,
  largeHudText: false,
  showFpsCounter: false,
  avatar: {
    preset: 'youth',
    kumaoniCap: false,
    saffronShawl: true,
  },
};

export const DEFAULT_PROGRESS: SavedProgress = {
  discoveredIds: [],
  collectedIds: [],
  litDiyaIds: [],
  parikramaCompleted: false,
  riddleStep: 0,
  aartiPerformed: false,
  cairnCompleted: false,
  rubbingCompleted: false,
  meditationCompleted: false,
  pilgrimName: '',
  quiz: {
    completed: false,
    bestScore: 0,
    lastAnswers: {},
  },
  completionSeen: false,
};

const SETTINGS_KEY = 'jageshwar_darshan_settings_v2';
const PROGRESS_KEY = 'jageshwar_darshan_progress_v2';

const VALID_LANGUAGES: readonly Language[] = ['en', 'hi'];
const VALID_TIMES: readonly TimeOfDay[] = ['morning', 'day', 'evening', 'night'];
const VALID_WEATHERS: readonly WeatherType[] = ['clear', 'mist', 'drizzle', 'snow'];
const VALID_SEASONS: readonly SeasonType[] = ['spring', 'monsoon', 'winter'];
const VALID_MODES: readonly ExplorationMode[] = ['guided', 'free', 'riddle'];
const VALID_PERFS: readonly PerformancePreset[] = ['auto', 'low', 'balanced', 'high'];
const VALID_CAMERAS: readonly CameraMode[] = ['third-person', 'first-person'];
const VALID_AARTI_TRACKS: readonly AartiTrackId[] = ['jagdish', 'shiv'];
const VALID_AVATAR_PRESETS: readonly AvatarPreset[] = ['youth', 'elder', 'child'];
const VALID_DAILY_KINDS: readonly DailyMissionKind[] = [
  'visit-temples',
  'discover-locations',
  'help-pilgrim',
  'find-treasure',
  'guided-darshan',
  'ring-bells',
  'light-diya',
];

function safeEnum<T extends string>(val: unknown, allowed: readonly T[], fallback: T): T {
  return typeof val === 'string' && (allowed as readonly string[]).includes(val)
    ? (val as T)
    : fallback;
}

function safeFiniteNumber(val: unknown, fallback: number, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.max(min, Math.min(max, val));
}

function uniqueStringArray(val: unknown): string[] {
  if (!Array.isArray(val)) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (let i = 0; i < val.length; i++) {
    const item = val[i];
    if (typeof item === 'string' && item.length > 0 && !seen.has(item)) {
      seen.add(item);
      out.push(item);
    }
  }
  return out;
}

function safeRead<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return { ...fallback, ...parsed };
    }
    return fallback;
  } catch {
    return fallback;
  }
}

function sanitizeLoadedVolume(val: unknown, fallback: number, recoverZero: boolean): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  const clamped = Math.max(0, Math.min(1, val));
  if (recoverZero && clamped <= 0.01) return fallback;
  return clamped;
}

export function usePersistedSettings() {
  const [settings, setSettings] = useState<UserSettings>(() => {
    const loaded = safeRead<UserSettings>(SETTINGS_KEY, DEFAULT_SETTINGS);
    const loadedVol =
      loaded.volumes && typeof loaded.volumes === 'object'
        ? (loaded.volumes as Partial<UserSettings['volumes']>)
        : {};
    const loadedAvatar =
      loaded.avatar && typeof loaded.avatar === 'object'
        ? (loaded.avatar as Partial<UserSettings['avatar']>)
        : {};
    return {
      language: safeEnum(loaded.language, VALID_LANGUAGES, DEFAULT_SETTINGS.language),
      timeOfDay: safeEnum(loaded.timeOfDay, VALID_TIMES, DEFAULT_SETTINGS.timeOfDay),
      weather: safeEnum(loaded.weather, VALID_WEATHERS, DEFAULT_SETTINGS.weather),
      season: safeEnum(loaded.season, VALID_SEASONS, DEFAULT_SETTINGS.season),
      explorationMode: safeEnum(
        loaded.explorationMode,
        VALID_MODES,
        DEFAULT_SETTINGS.explorationMode
      ),
      performancePreset: safeEnum(
        loaded.performancePreset,
        VALID_PERFS,
        DEFAULT_SETTINGS.performancePreset
      ),
      cameraMode: safeEnum(loaded.cameraMode, VALID_CAMERAS, DEFAULT_SETTINGS.cameraMode),
      lookSensitivity: safeFiniteNumber(
        loaded.lookSensitivity,
        DEFAULT_SETTINGS.lookSensitivity,
        0.3,
        2.5
      ),
      walkSpeed: safeFiniteNumber(loaded.walkSpeed, DEFAULT_SETTINGS.walkSpeed, 0.5, 2.0),
      muted: typeof loaded.muted === 'boolean' ? loaded.muted : DEFAULT_SETTINGS.muted,
      droneEnabled:
        typeof loaded.droneEnabled === 'boolean'
          ? loaded.droneEnabled
          : DEFAULT_SETTINGS.droneEnabled,
      aartiTrack: safeEnum(loaded.aartiTrack, VALID_AARTI_TRACKS, DEFAULT_SETTINGS.aartiTrack),
      showMinimap:
        typeof loaded.showMinimap === 'boolean'
          ? loaded.showMinimap
          : DEFAULT_SETTINGS.showMinimap,
      swapTouchControls:
        typeof loaded.swapTouchControls === 'boolean'
          ? loaded.swapTouchControls
          : DEFAULT_SETTINGS.swapTouchControls,
      largeHudText:
        typeof loaded.largeHudText === 'boolean'
          ? loaded.largeHudText
          : DEFAULT_SETTINGS.largeHudText,
      showFpsCounter:
        typeof loaded.showFpsCounter === 'boolean'
          ? loaded.showFpsCounter
          : DEFAULT_SETTINGS.showFpsCounter,
      volumes: {
        master: sanitizeLoadedVolume(loadedVol.master, DEFAULT_SETTINGS.volumes.master, true),
        ambient: sanitizeLoadedVolume(loadedVol.ambient, DEFAULT_SETTINGS.volumes.ambient, false),
        bell: sanitizeLoadedVolume(loadedVol.bell, DEFAULT_SETTINGS.volumes.bell, true),
        drone: sanitizeLoadedVolume(loadedVol.drone, DEFAULT_SETTINGS.volumes.drone, false),
        aarti: sanitizeLoadedVolume(loadedVol.aarti, DEFAULT_SETTINGS.volumes.aarti, true),
      },
      avatar: {
        preset: safeEnum(loadedAvatar.preset, VALID_AVATAR_PRESETS, DEFAULT_SETTINGS.avatar.preset),
        kumaoniCap:
          typeof loadedAvatar.kumaoniCap === 'boolean'
            ? loadedAvatar.kumaoniCap
            : DEFAULT_SETTINGS.avatar.kumaoniCap,
        saffronShawl:
          typeof loadedAvatar.saffronShawl === 'boolean'
            ? loadedAvatar.saffronShawl
            : DEFAULT_SETTINGS.avatar.saffronShawl,
      },
    };
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => {
      const mergedVolumes = patch.volumes
        ? { ...prev.volumes, ...patch.volumes }
        : { ...prev.volumes };

      // When explicitly unmuting, ensure master/bell/aarti are not stuck at 0
      if (prev.muted && patch.muted === false) {
        if (mergedVolumes.master <= 0.01) mergedVolumes.master = DEFAULT_SETTINGS.volumes.master;
        if (mergedVolumes.bell <= 0.01) mergedVolumes.bell = DEFAULT_SETTINGS.volumes.bell;
        if (mergedVolumes.aarti <= 0.01) mergedVolumes.aarti = DEFAULT_SETTINGS.volumes.aarti;
      }

      return {
        ...prev,
        ...patch,
        volumes: mergedVolumes,
        avatar: patch.avatar ? { ...prev.avatar, ...patch.avatar } : prev.avatar,
      };
    });
  }, []);

  return { settings, updateSettings };
}

export function usePersistedProgress() {
  const [progress, setProgress] = useState<SavedProgress>(() => {
    const loaded = safeRead<SavedProgress>(PROGRESS_KEY, DEFAULT_PROGRESS);
    const quizRaw =
      loaded.quiz && typeof loaded.quiz === 'object' ? (loaded.quiz as Partial<SavedProgress['quiz']>) : {};
    const sanitizedAnswers: Record<string, number> = {};
    if (quizRaw.lastAnswers && typeof quizRaw.lastAnswers === 'object' && !Array.isArray(quizRaw.lastAnswers)) {
      for (const [k, v] of Object.entries(quizRaw.lastAnswers)) {
        if (typeof v === 'number' && Number.isFinite(v)) {
          sanitizedAnswers[k] = Math.floor(v);
        }
      }
    }
    return {
      discoveredIds: uniqueStringArray(loaded.discoveredIds),
      collectedIds: uniqueStringArray(loaded.collectedIds),
      litDiyaIds: uniqueStringArray(loaded.litDiyaIds),
      parikramaCompleted: Boolean(loaded.parikramaCompleted),
      riddleStep: Math.floor(safeFiniteNumber(loaded.riddleStep, 0, 0, 5)),
      aartiPerformed: Boolean(loaded.aartiPerformed),
      cairnCompleted: Boolean(loaded.cairnCompleted),
      rubbingCompleted: Boolean(loaded.rubbingCompleted),
      meditationCompleted: Boolean(loaded.meditationCompleted),
      pilgrimName: typeof loaded.pilgrimName === 'string' ? loaded.pilgrimName.slice(0, 48) : '',
      quiz: {
        completed: Boolean(quizRaw.completed),
        bestScore: Math.floor(safeFiniteNumber(quizRaw.bestScore, 0, 0, 100)),
        lastAnswers: sanitizedAnswers,
      },
      completionSeen: Boolean(loaded.completionSeen),
    };
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [progress]);

  const markDiscovered = useCallback((id: string): boolean => {
    let newlyDiscovered = false;
    setProgress((prev) => {
      if (prev.discoveredIds.includes(id)) return prev;
      newlyDiscovered = true;
      return {
        ...prev,
        discoveredIds: [...prev.discoveredIds, id],
      };
    });
    return newlyDiscovered;
  }, []);

  const markCollected = useCallback((id: string): boolean => {
    let isNew = false;
    setProgress((prev) => {
      if (prev.collectedIds.includes(id)) return prev;
      isNew = true;
      return {
        ...prev,
        collectedIds: [...prev.collectedIds, id],
      };
    });
    return isNew;
  }, []);

  const markDiyaLit = useCallback((id: string): boolean => {
    let isNew = false;
    setProgress((prev) => {
      if (prev.litDiyaIds.includes(id)) return prev;
      isNew = true;
      return {
        ...prev,
        litDiyaIds: [...prev.litDiyaIds, id],
      };
    });
    return isNew;
  }, []);

  const markParikramaCompleted = useCallback((): boolean => {
    let isNew = false;
    setProgress((prev) => {
      if (prev.parikramaCompleted) return prev;
      isNew = true;
      return {
        ...prev,
        parikramaCompleted: true,
      };
    });
    return isNew;
  }, []);

  const advanceRiddleStep = useCallback((nextStep: number) => {
    setProgress((prev) => ({
      ...prev,
      riddleStep: Math.max(prev.riddleStep, Math.min(5, nextStep)),
    }));
  }, []);

  const markActivityDone = useCallback(
    (key: 'aartiPerformed' | 'cairnCompleted' | 'rubbingCompleted' | 'meditationCompleted') => {
      setProgress((prev) => (prev[key] ? prev : { ...prev, [key]: true }));
    },
    []
  );

  const setPilgrimName = useCallback((name: string) => {
    setProgress((prev) => ({ ...prev, pilgrimName: name.slice(0, 48) }));
  }, []);

  const saveQuizResult = useCallback((score: number, answers: Record<string, number>) => {
    setProgress((prev) => ({
      ...prev,
      quiz: {
        completed: true,
        bestScore: Math.max(prev.quiz.bestScore, score),
        lastAnswers: answers,
      },
    }));
  }, []);

  const markCompletionSeen = useCallback(() => {
    setProgress((prev) => ({ ...prev, completionSeen: true }));
  }, []);

  const resetQuiz = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      quiz: {
        completed: false,
        bestScore: 0,
        lastAnswers: {},
      },
    }));
  }, []);

  const resetCollectibles = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      collectedIds: [],
    }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return {
    progress,
    markDiscovered,
    markCollected,
    markDiyaLit,
    markParikramaCompleted,
    advanceRiddleStep,
    markActivityDone,
    setPilgrimName,
    saveQuizResult,
    markCompletionSeen,
    resetQuiz,
    resetCollectibles,
    resetProgress,
  };
}

// =========================================================================
// ADDITIVE TEMPLE LIFE SIMULATION PERSISTENCE (Versioned & Isolated Key)
// =========================================================================
const SIM_SAVE_KEY = 'jageshwar_darshan_life_sim_v1';
const SIM_SAVE_VERSION = 1;

export function createDefaultSimulationState(): SimulationSaveData {
  return {
    version: SIM_SAVE_VERSION,
    hudVisible: true,
    xp: 0,
    level: 1,
    collectedTreasureIds: [],
    activeMission: null,
    completedMissionIds: [],
    daily: DailyMissionManager.createInitialState(),
    unlockedAchievementIds: [],
    unlockedRewardIds: [],
    equippedTitleRewardId: null,
    claimedRewardIds: [],
    rewardHistory: [],
    stats: {
      totalXpEarned: 0,
      treasuresCollected: 0,
      missionsCompleted: 0,
      dailyMissionsCompleted: 0,
      templesVisitedCount: 0,
      bellsRungSim: 0,
      guidedDarshansCompleted: 0,
      bestStreak: 0,
    },
  };
}

function sanitizeDailyMissions(raw: unknown, fallback: DailyMissionItem[]): DailyMissionItem[] {
  if (!Array.isArray(raw)) return fallback;
  const valid: DailyMissionItem[] = [];
  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const kind = safeEnum<DailyMissionKind>(obj.kind, VALID_DAILY_KINDS, 'visit-temples');
    const title = obj.title as Record<string, unknown> | undefined;
    const desc = obj.description as Record<string, unknown> | undefined;
    if (
      typeof obj.id !== 'string' ||
      !obj.id ||
      typeof obj.kind !== 'string' ||
      !(VALID_DAILY_KINDS as readonly string[]).includes(obj.kind) ||
      !title ||
      typeof title.en !== 'string' ||
      typeof title.hi !== 'string' ||
      !desc ||
      typeof desc.en !== 'string' ||
      typeof desc.hi !== 'string'
    ) {
      continue;
    }
    const target = Math.max(1, Math.floor(safeFiniteNumber(obj.target, 1, 1, 999)));
    const progress = Math.floor(safeFiniteNumber(obj.progress, 0, 0, target));
    const xpReward = Math.floor(safeFiniteNumber(obj.xpReward, 25, 0, 5000));
    const completed = Boolean(obj.completed) || progress >= target;
    valid.push({
      id: obj.id,
      kind,
      title: { en: title.en, hi: title.hi },
      description: { en: desc.en, hi: desc.hi },
      target,
      progress,
      xpReward,
      completed,
      claimed: completed && Boolean(obj.claimed),
    });
  }
  return valid.length > 0 ? valid : fallback;
}

function sanitizeRewardHistory(raw: unknown): RewardHistoryEntry[] {
  if (!Array.isArray(raw)) return [];
  const out: RewardHistoryEntry[] = [];
  for (let i = 0; i < raw.length && out.length < 40; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if (
      typeof obj.id !== 'string' ||
      typeof obj.labelEn !== 'string' ||
      typeof obj.labelHi !== 'string'
    ) {
      continue;
    }
    out.push({
      id: obj.id,
      labelEn: obj.labelEn,
      labelHi: obj.labelHi,
      xp: Math.floor(safeFiniteNumber(obj.xp, 0, 0, 100000)),
      timestamp: safeFiniteNumber(obj.timestamp, Date.now(), 0),
    });
  }
  return out;
}

function loadSimulationState(): SimulationSaveData {
  const fallback = createDefaultSimulationState();
  try {
    const raw = window.localStorage.getItem(SIM_SAVE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return fallback;

    const xp = Math.floor(safeFiniteNumber(parsed.xp, 0, 0, 10_000_000));
    const levelDef = PlayerProgressManager.getLevelForXp(xp);
    const dailyRaw = parsed.daily && typeof parsed.daily === 'object' ? parsed.daily : fallback.daily;
    const syncedDaily = DailyMissionManager.syncForToday({
      dateKey: typeof dailyRaw.dateKey === 'string' ? dailyRaw.dateKey : fallback.daily.dateKey,
      missions: sanitizeDailyMissions(dailyRaw.missions, fallback.daily.missions),
      streakCount: Math.floor(safeFiniteNumber(dailyRaw.streakCount, 0, 0, 10000)),
      lastFullCompletionDate:
        typeof dailyRaw.lastFullCompletionDate === 'string' ? dailyRaw.lastFullCompletionDate : null,
      visitedTemplesToday: uniqueStringArray(dailyRaw.visitedTemplesToday),
    });

    const statsRaw = parsed.stats && typeof parsed.stats === 'object' ? parsed.stats : {};
    const collectedTreasureIds = uniqueStringArray(parsed.collectedTreasureIds);
    const completedMissionIds = uniqueStringArray(parsed.completedMissionIds);
    const unlockedAchievementIds = uniqueStringArray(parsed.unlockedAchievementIds);
    const unlockedRewardIds = uniqueStringArray(parsed.unlockedRewardIds);
    const claimedRewardIds = uniqueStringArray(parsed.claimedRewardIds);

    return {
      version: SIM_SAVE_VERSION,
      hudVisible: typeof parsed.hudVisible === 'boolean' ? parsed.hudVisible : true,
      xp,
      level: levelDef.level,
      collectedTreasureIds,
      activeMission:
        parsed.activeMission &&
        typeof parsed.activeMission === 'object' &&
        typeof parsed.activeMission.missionId === 'string'
          ? {
              missionId: parsed.activeMission.missionId,
              startedAt: safeFiniteNumber(parsed.activeMission.startedAt, Date.now(), 0),
              stage:
                parsed.activeMission.stage === 'ready-to-turn-in'
                  ? 'ready-to-turn-in'
                  : 'in-progress',
              lostItemFound: Boolean(parsed.activeMission.lostItemFound),
              directionAnswered: Boolean(parsed.activeMission.directionAnswered),
              escortArrived: Boolean(parsed.activeMission.escortArrived),
              heritageVisited: Boolean(parsed.activeMission.heritageVisited),
            }
          : null,
      completedMissionIds,
      daily: syncedDaily,
      unlockedAchievementIds,
      unlockedRewardIds,
      equippedTitleRewardId:
        typeof parsed.equippedTitleRewardId === 'string' &&
        unlockedRewardIds.includes(parsed.equippedTitleRewardId)
          ? parsed.equippedTitleRewardId
          : null,
      claimedRewardIds,
      rewardHistory: sanitizeRewardHistory(parsed.rewardHistory),
      stats: {
        ...fallback.stats,
        totalXpEarned: Math.max(xp, Math.floor(safeFiniteNumber(statsRaw.totalXpEarned, xp, 0))),
        treasuresCollected: Math.max(
          collectedTreasureIds.length,
          Math.floor(safeFiniteNumber(statsRaw.treasuresCollected, 0, 0))
        ),
        missionsCompleted: Math.max(
          completedMissionIds.length,
          Math.floor(safeFiniteNumber(statsRaw.missionsCompleted, 0, 0))
        ),
        dailyMissionsCompleted: Math.floor(safeFiniteNumber(statsRaw.dailyMissionsCompleted, 0, 0)),
        templesVisitedCount: Math.floor(safeFiniteNumber(statsRaw.templesVisitedCount, 0, 0)),
        bellsRungSim: Math.floor(safeFiniteNumber(statsRaw.bellsRungSim, 0, 0)),
        guidedDarshansCompleted: Math.floor(safeFiniteNumber(statsRaw.guidedDarshansCompleted, 0, 0)),
        bestStreak: Math.max(
          syncedDaily.streakCount,
          Math.floor(safeFiniteNumber(statsRaw.bestStreak, 0, 0))
        ),
      },
    };
  } catch {
    return fallback;
  }
}

function evaluateAchievementsAndRewards(baseState: SimulationSaveData): {
  nextState: SimulationSaveData;
  leveledUpFromAchievements: boolean;
  bonusXp: number;
} {
  let state = baseState;
  let bonusXp = 0;
  let leveledUpFromAchievements = false;

  // Run up to 2 passes so level-6 achievement unlocks immediately if an earlier achievement hits Lv.6
  for (let pass = 0; pass < 2; pass++) {
    const newlyEarned = AchievementManager.findNewlyUnlocked(state);
    if (newlyEarned.length === 0) break;

    const newIds = newlyEarned.map((a) => a.id);
    const rewardIds = newlyEarned
      .map((a) => a.rewardId)
      .filter((id): id is string => Boolean(id));

    state = {
      ...state,
      unlockedAchievementIds: [...state.unlockedAchievementIds, ...newIds],
    };
    state = RewardManager.unlockRewards(state, rewardIds);

    for (const ach of newlyEarned) {
      const awardRes = PlayerProgressManager.awardXp(
        state,
        `sim_ach_${ach.id}`,
        ach.xpReward,
        `Badge: ${ach.title.en}`,
        `उपलब्धि: ${ach.title.hi}`
      );
      state = awardRes.nextState;
      if (awardRes.awarded) bonusXp += ach.xpReward;
      if (awardRes.leveledUp) leveledUpFromAchievements = true;
    }
  }

  return { nextState: state, leveledUpFromAchievements, bonusXp };
}

export function usePersistedSimulation() {
  const [sim, setSim] = useState<SimulationSaveData>(() => loadSimulationState());
  const simRef = useRef<SimulationSaveData>(sim);
  simRef.current = sim;

  const commit = useCallback((next: SimulationSaveData) => {
    simRef.current = next;
    setSim(next);
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(SIM_SAVE_KEY, JSON.stringify(sim));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [sim]);

  // Keep daily calendar synced cleanly across midnight / tab focus without resetting same-day progress
  useEffect(() => {
    const syncCalendar = () => {
      const cur = simRef.current;
      const synced = DailyMissionManager.syncForToday(cur.daily);
      if (synced !== cur.daily) {
        commit({ ...cur, daily: synced });
      }
    };
    const timer = window.setInterval(syncCalendar, 60_000);
    window.addEventListener('focus', syncCalendar);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', syncCalendar);
    };
  }, [commit]);

  const setHudVisible = useCallback(
    (visible: boolean) => {
      const cur = simRef.current;
      if (cur.hudVisible === visible) return;
      commit({ ...cur, hudVisible: visible });
    },
    [commit]
  );

  const collectTreasure = useCallback(
    (treasureId: string): SimCelebrationPayload | null => {
      const cur = simRef.current;
      if (cur.collectedTreasureIds.includes(treasureId)) return null;
      const def = TREASURE_COLLECTIBLES.find((t) => t.id === treasureId);
      if (!def) return null;

      const prevLevel = cur.level;
      let next: SimulationSaveData = {
        ...cur,
        collectedTreasureIds: [...cur.collectedTreasureIds, treasureId],
        stats: {
          ...cur.stats,
          treasuresCollected: cur.collectedTreasureIds.length + 1,
        },
      };

      const award = PlayerProgressManager.awardXp(
        next,
        `treasure_${def.id}`,
        def.xpReward,
        `Found ${def.title.en}`,
        `प्राप्त: ${def.title.hi}`
      );
      next = award.nextState;

      const dailyRes = DailyMissionManager.recordEvent(next.daily, 'find-treasure', 1);
      next = { ...next, daily: dailyRes.nextState };

      const achRes = evaluateAchievementsAndRewards(next);
      next = achRes.nextState;
      commit(next);

      const finalLevelDef = PlayerProgressManager.getLevelForXp(next.xp);
      const didLevelUp = finalLevelDef.level > prevLevel;

      return {
        kind: didLevelUp ? 'level-up' : 'treasure-found',
        titleEn: didLevelUp ? `Level ${finalLevelDef.level} Reached!` : def.title.en,
        titleHi: didLevelUp ? `स्तर ${finalLevelDef.level} प्राप्त!` : def.title.hi,
        subtitleEn: didLevelUp
          ? `Found ${def.title.en} · You are now ${finalLevelDef.title.en}`
          : `${def.region.en} · ${next.collectedTreasureIds.length}/${TREASURE_COLLECTIBLES.length} Album Items`,
        subtitleHi: didLevelUp
          ? `${def.title.hi} प्राप्त · अब आप ${finalLevelDef.title.hi} हैं`
          : `${def.region.hi} · ${next.collectedTreasureIds.length}/${TREASURE_COLLECTIBLES.length} संग्रह पूर्ण`,
        xpGained: def.xpReward + achRes.bonusXp,
        newLevel: didLevelUp ? finalLevelDef.level : undefined,
        newLevelTitleEn: didLevelUp ? finalLevelDef.title.en : undefined,
        newLevelTitleHi: didLevelUp ? finalLevelDef.title.hi : undefined,
      };
    },
    [commit]
  );

  const acceptMission = useCallback(
    (missionId: string): boolean => {
      const cur = simRef.current;
      if (cur.activeMission || cur.completedMissionIds.includes(missionId)) return false;
      const def = NPC_MISSIONS.find((m) => m.id === missionId);
      if (!def) return false;

      commit({
        ...cur,
        activeMission: {
          missionId: def.id,
          startedAt: Date.now(),
          stage: 'in-progress',
          lostItemFound: false,
          directionAnswered: false,
          escortArrived: false,
          heritageVisited: false,
        },
      });
      return true;
    },
    [commit]
  );

  const cancelActiveMission = useCallback(() => {
    const cur = simRef.current;
    if (!cur.activeMission) return;
    commit({ ...cur, activeMission: null });
  }, [commit]);

  const markLostItemFound = useCallback(
    (lostItemId: string): boolean => {
      const cur = simRef.current;
      if (!cur.activeMission || cur.activeMission.lostItemFound) return false;
      const def = NPC_MISSIONS.find((m) => m.id === cur.activeMission?.missionId);
      if (!def || def.lostItem?.id !== lostItemId) return false;

      commit({
        ...cur,
        activeMission: {
          ...cur.activeMission,
          lostItemFound: true,
          stage: 'ready-to-turn-in',
        },
      });
      return true;
    },
    [commit]
  );

  const markDirectionAnswered = useCallback(
    (missionId: string): boolean => {
      const cur = simRef.current;
      if (!cur.activeMission || cur.activeMission.missionId !== missionId) return false;
      if (cur.activeMission.directionAnswered) return true;
      commit({
        ...cur,
        activeMission: {
          ...cur.activeMission,
          directionAnswered: true,
        },
      });
      return true;
    },
    [commit]
  );

  const markDirectionConfirmed = useCallback((): boolean => {
    const cur = simRef.current;
    if (!cur.activeMission || cur.activeMission.stage === 'ready-to-turn-in') return false;
    const def = NPC_MISSIONS.find((m) => m.id === cur.activeMission?.missionId);
    if (!def || def.type !== 'temple-direction' || !cur.activeMission.directionAnswered) {
      return false;
    }
    commit({
      ...cur,
      activeMission: {
        ...cur.activeMission,
        stage: 'ready-to-turn-in',
      },
    });
    return true;
  }, [commit]);

  const markEscortArrived = useCallback((): boolean => {
    const cur = simRef.current;
    if (!cur.activeMission || cur.activeMission.escortArrived) return false;
    const def = NPC_MISSIONS.find((m) => m.id === cur.activeMission?.missionId);
    if (!def || (def.type !== 'guided-visitor' && def.type !== 'pilgrim-assistance')) return false;

    commit({
      ...cur,
      activeMission: {
        ...cur.activeMission,
        escortArrived: true,
        stage: 'ready-to-turn-in',
      },
    });
    return true;
  }, [commit]);

  const markHeritageVisited = useCallback(
    (discoveryId: string): boolean => {
      const cur = simRef.current;
      if (!cur.activeMission || cur.activeMission.heritageVisited) return false;
      const def = NPC_MISSIONS.find((m) => m.id === cur.activeMission?.missionId);
      if (!def || def.type !== 'heritage-discovery' || def.targetDiscoveryId !== discoveryId) {
        return false;
      }

      commit({
        ...cur,
        activeMission: {
          ...cur.activeMission,
          heritageVisited: true,
          stage: 'ready-to-turn-in',
        },
      });
      return true;
    },
    [commit]
  );

  const completeActiveMission = useCallback((): SimCelebrationPayload | null => {
    const cur = simRef.current;
    if (!cur.activeMission || cur.activeMission.stage !== 'ready-to-turn-in') return null;
    const def = NPC_MISSIONS.find((m) => m.id === cur.activeMission?.missionId);
    if (!def || cur.completedMissionIds.includes(def.id)) return null;

    const prevLevel = cur.level;
    const nextCompleted = [...cur.completedMissionIds, def.id];
    let next: SimulationSaveData = {
      ...cur,
      activeMission: null,
      completedMissionIds: nextCompleted,
      stats: {
        ...cur.stats,
        missionsCompleted: nextCompleted.length,
      },
    };

    const award = PlayerProgressManager.awardXp(
      next,
      `npc_mission_${def.id}`,
      def.xpReward,
      `Mission: ${def.title.en}`,
      `मिशन पूर्ण: ${def.title.hi}`
    );
    next = award.nextState;

    const dailyRes = DailyMissionManager.recordEvent(next.daily, 'help-pilgrim', 1);
    next = { ...next, daily: dailyRes.nextState };

    const achRes = evaluateAchievementsAndRewards(next);
    next = achRes.nextState;
    commit(next);

    const finalLevelDef = PlayerProgressManager.getLevelForXp(next.xp);
    const didLevelUp = finalLevelDef.level > prevLevel;

    return {
      kind: didLevelUp ? 'level-up' : 'mission-complete',
      titleEn: didLevelUp ? `Level ${finalLevelDef.level} Reached!` : def.title.en,
      titleHi: didLevelUp ? `स्तर ${finalLevelDef.level} प्राप्त!` : def.title.hi,
      subtitleEn: didLevelUp
        ? `Helped ${def.npcName.en} · Now ${finalLevelDef.title.en}`
        : `Completed for ${def.npcName.en} (${nextCompleted.length}/${NPC_MISSIONS.length} Missions)`,
      subtitleHi: didLevelUp
        ? `${def.npcName.hi} की सहायता पूर्ण · अब आप ${finalLevelDef.title.hi} हैं`
        : `${def.npcName.hi} की सहायता पूर्ण (${nextCompleted.length}/${NPC_MISSIONS.length} मिशन)`,
      xpGained: def.xpReward + achRes.bonusXp,
      newLevel: didLevelUp ? finalLevelDef.level : undefined,
      newLevelTitleEn: didLevelUp ? finalLevelDef.title.en : undefined,
      newLevelTitleHi: didLevelUp ? finalLevelDef.title.hi : undefined,
    };
  }, [commit]);

  const recordDailyEvent = useCallback(
    (kind: DailyMissionKind, amount = 1, uniqueTempleId?: string) => {
      const cur = simRef.current;
      const res = DailyMissionManager.recordEvent(cur.daily, kind, amount, uniqueTempleId);

      const nextStats = { ...cur.stats };
      if (kind === 'visit-temples' && res.nextState.visitedTemplesToday.length > cur.daily.visitedTemplesToday.length) {
        nextStats.templesVisitedCount += 1;
      } else if (kind === 'ring-bells') {
        nextStats.bellsRungSim += amount;
      } else if (kind === 'guided-darshan') {
        nextStats.guidedDarshansCompleted += amount;
      }

      if (res.nextState === cur.daily && nextStats.bellsRungSim === cur.stats.bellsRungSim && nextStats.guidedDarshansCompleted === cur.stats.guidedDarshansCompleted) {
        return;
      }

      commit({
        ...cur,
        daily: res.nextState,
        stats: nextStats,
      });
    },
    [commit]
  );

  const claimDailyMission = useCallback(
    (dailyMissionId: string): SimCelebrationPayload | null => {
      const cur = simRef.current;
      const claimRes = DailyMissionManager.claimMission(cur.daily, dailyMissionId);
      if (!claimRes.claimedMission) return null;

      const prevLevel = cur.level;
      let next: SimulationSaveData = {
        ...cur,
        daily: claimRes.nextState,
        stats: {
          ...cur.stats,
          dailyMissionsCompleted: cur.stats.dailyMissionsCompleted + 1,
          bestStreak: Math.max(cur.stats.bestStreak, claimRes.nextState.streakCount),
        },
      };

      const award = PlayerProgressManager.awardXp(
        next,
        `daily_claim_${claimRes.claimedMission.id}`,
        claimRes.claimedMission.xpReward,
        `Daily: ${claimRes.claimedMission.title.en}`,
        `दैनिक कार्य: ${claimRes.claimedMission.title.hi}`
      );
      next = award.nextState;

      const achRes = evaluateAchievementsAndRewards(next);
      next = achRes.nextState;
      commit(next);

      const finalLevelDef = PlayerProgressManager.getLevelForXp(next.xp);
      const didLevelUp = finalLevelDef.level > prevLevel;

      return {
        kind: didLevelUp ? 'level-up' : 'daily-claimed',
        titleEn: didLevelUp ? `Level ${finalLevelDef.level} Reached!` : claimRes.claimedMission.title.en,
        titleHi: didLevelUp ? `स्तर ${finalLevelDef.level} प्राप्त!` : claimRes.claimedMission.title.hi,
        subtitleEn: didLevelUp
          ? `Daily mission claimed · You are now ${finalLevelDef.title.en}`
          : claimRes.streakIncremented
            ? `All daily tasks complete · ${claimRes.nextState.streakCount}-day streak!`
            : 'Daily Darshan reward claimed',
        subtitleHi: didLevelUp
          ? `दैनिक पुरस्कार प्राप्त · अब आप ${finalLevelDef.title.hi} हैं`
          : claimRes.streakIncremented
            ? `आज के सभी दैनिक कार्य पूर्ण · ${claimRes.nextState.streakCount} दिन की शृंखला!`
            : 'दैनिक दर्शन पुरस्कार प्राप्त हुआ',
        xpGained: claimRes.claimedMission.xpReward + achRes.bonusXp,
        newLevel: didLevelUp ? finalLevelDef.level : undefined,
        newLevelTitleEn: didLevelUp ? finalLevelDef.title.en : undefined,
        newLevelTitleHi: didLevelUp ? finalLevelDef.title.hi : undefined,
      };
    },
    [commit]
  );

  const equipTitleReward = useCallback(
    (rewardId: string | null) => {
      const cur = simRef.current;
      if (rewardId && !cur.unlockedRewardIds.includes(rewardId)) return;
      commit({ ...cur, equippedTitleRewardId: rewardId });
    },
    [commit]
  );

  const resetSimCollectibles = useCallback(() => {
    const cur = simRef.current;
    commit({
      ...cur,
      collectedTreasureIds: [],
      stats: {
        ...cur.stats,
        treasuresCollected: 0,
      },
    });
  }, [commit]);

  const resetSimMissions = useCallback(() => {
    const cur = simRef.current;
    commit({
      ...cur,
      activeMission: null,
      completedMissionIds: [],
      daily: DailyMissionManager.createInitialState(),
      stats: {
        ...cur.stats,
        missionsCompleted: 0,
        dailyMissionsCompleted: 0,
      },
    });
  }, [commit]);

  const resetSimulation = useCallback(() => {
    commit(createDefaultSimulationState());
  }, [commit]);

  return {
    sim,
    setHudVisible,
    collectTreasure,
    acceptMission,
    cancelActiveMission,
    markLostItemFound,
    markDirectionAnswered,
    markDirectionConfirmed,
    markEscortArrived,
    markHeritageVisited,
    completeActiveMission,
    recordDailyEvent,
    claimDailyMission,
    equipTitleReward,
    resetSimCollectibles,
    resetSimMissions,
    resetSimulation,
  };
}
