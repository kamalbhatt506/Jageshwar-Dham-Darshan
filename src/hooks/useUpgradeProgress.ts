import { useCallback, useEffect, useState } from 'react';
import { PhotoChallengeResult, RewardId, UpgradeSavedProgress } from '../data/upgradeTypes';

const UPGRADE_STORAGE_KEY = 'jageshwar_darshan_upgrade_v1';

export const DEFAULT_UPGRADE_PROGRESS: UpgradeSavedProgress = {
  introWatched: false,
  discoveredMysteryIds: [],
  completedPhotoChallenges: {},
  viewedMuseumIds: [],
  completedStoryChapters: [],
  unlockedAchievementIds: [],
  enabledRewards: {
    'golden-aura': false,
    'petal-trail': false,
    'festive-bells': false,
  },
  bellsRungCount: 0,
  droneFlightsCount: 0,
  liveAartiSessions: 0,
};

function uniqueStringList(val: unknown): string[] {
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

function safeNonNegInt(val: unknown): number {
  return typeof val === 'number' && Number.isFinite(val) ? Math.max(0, Math.floor(val)) : 0;
}

function readUpgradeStorage(): UpgradeSavedProgress {
  try {
    const raw = window.localStorage.getItem(UPGRADE_STORAGE_KEY);
    if (!raw) return DEFAULT_UPGRADE_PROGRESS;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return DEFAULT_UPGRADE_PROGRESS;
    }

    const sanitizedPhotos: Record<string, PhotoChallengeResult> = {};
    if (
      parsed.completedPhotoChallenges &&
      typeof parsed.completedPhotoChallenges === 'object' &&
      !Array.isArray(parsed.completedPhotoChallenges)
    ) {
      for (const [key, val] of Object.entries(parsed.completedPhotoChallenges)) {
        if (val && typeof val === 'object') {
          const v = val as Record<string, unknown>;
          if (typeof v.challengeId === 'string' && typeof v.stars === 'number' && Number.isFinite(v.stars)) {
            sanitizedPhotos[key] = {
              challengeId: v.challengeId,
              stars: Math.max(1, Math.min(3, Math.floor(v.stars))) as 1 | 2 | 3,
              completedAt:
                typeof v.completedAt === 'number' && Number.isFinite(v.completedAt)
                  ? v.completedAt
                  : Date.now(),
            };
          }
        }
      }
    }

    const rawRewards =
      parsed.enabledRewards && typeof parsed.enabledRewards === 'object'
        ? (parsed.enabledRewards as Record<string, unknown>)
        : {};

    return {
      introWatched: Boolean(parsed.introWatched),
      discoveredMysteryIds: uniqueStringList(parsed.discoveredMysteryIds),
      completedPhotoChallenges: sanitizedPhotos,
      viewedMuseumIds: uniqueStringList(parsed.viewedMuseumIds),
      completedStoryChapters: uniqueStringList(parsed.completedStoryChapters),
      unlockedAchievementIds: uniqueStringList(parsed.unlockedAchievementIds),
      enabledRewards: {
        'golden-aura': Boolean(rawRewards['golden-aura']),
        'petal-trail': Boolean(rawRewards['petal-trail']),
        'festive-bells': Boolean(rawRewards['festive-bells']),
      },
      bellsRungCount: safeNonNegInt(parsed.bellsRungCount),
      droneFlightsCount: safeNonNegInt(parsed.droneFlightsCount),
      liveAartiSessions: safeNonNegInt(parsed.liveAartiSessions),
    };
  } catch {
    return DEFAULT_UPGRADE_PROGRESS;
  }
}

export function useUpgradeProgress() {
  const [upgradeProgress, setUpgradeProgress] = useState<UpgradeSavedProgress>(readUpgradeStorage);

  useEffect(() => {
    try {
      window.localStorage.setItem(UPGRADE_STORAGE_KEY, JSON.stringify(upgradeProgress));
    } catch {
      // Gracefully ignore storage quota/privacy restrictions
    }
  }, [upgradeProgress]);

  const markIntroWatched = useCallback(() => {
    setUpgradeProgress((prev) => (prev.introWatched ? prev : { ...prev, introWatched: true }));
  }, []);

  const markMysteryDiscovered = useCallback((id: string) => {
    setUpgradeProgress((prev) =>
      prev.discoveredMysteryIds.includes(id)
        ? prev
        : { ...prev, discoveredMysteryIds: [...prev.discoveredMysteryIds, id] }
    );
  }, []);

  const recordPhotoChallenge = useCallback((result: PhotoChallengeResult) => {
    setUpgradeProgress((prev) => {
      const existing = prev.completedPhotoChallenges[result.challengeId];
      if (existing && existing.stars >= result.stars) return prev;
      return {
        ...prev,
        completedPhotoChallenges: {
          ...prev.completedPhotoChallenges,
          [result.challengeId]: result,
        },
      };
    });
  }, []);

  const markMuseumExhibitViewed = useCallback((id: string) => {
    setUpgradeProgress((prev) =>
      prev.viewedMuseumIds.includes(id)
        ? prev
        : { ...prev, viewedMuseumIds: [...prev.viewedMuseumIds, id] }
    );
  }, []);

  const markStoryChapterDone = useCallback((id: string) => {
    setUpgradeProgress((prev) =>
      prev.completedStoryChapters.includes(id)
        ? prev
        : { ...prev, completedStoryChapters: [...prev.completedStoryChapters, id] }
    );
  }, []);

  const unlockAchievements = useCallback((ids: string[]) => {
    if (ids.length === 0) return;
    setUpgradeProgress((prev) => {
      const fresh = ids.filter((id) => !prev.unlockedAchievementIds.includes(id));
      if (fresh.length === 0) return prev;
      return {
        ...prev,
        unlockedAchievementIds: [...prev.unlockedAchievementIds, ...fresh],
      };
    });
  }, []);

  const toggleReward = useCallback((rewardId: RewardId) => {
    setUpgradeProgress((prev) => ({
      ...prev,
      enabledRewards: {
        ...prev.enabledRewards,
        [rewardId]: !prev.enabledRewards[rewardId],
      },
    }));
  }, []);

  const incrementCounter = useCallback(
    (key: 'bellsRungCount' | 'droneFlightsCount' | 'liveAartiSessions') => {
      setUpgradeProgress((prev) => ({
        ...prev,
        [key]: prev[key] + 1,
      }));
    },
    []
  );

  const resetUpgradeProgress = useCallback(() => {
    setUpgradeProgress(DEFAULT_UPGRADE_PROGRESS);
  }, []);

  return {
    upgradeProgress,
    markIntroWatched,
    markMysteryDiscovered,
    recordPhotoChallenge,
    markMuseumExhibitViewed,
    markStoryChapterDone,
    unlockAchievements,
    toggleReward,
    incrementCounter,
    resetUpgradeProgress,
  };
}
