import { DailyMissionItem, DailyMissionKind, DailyMissionState } from '../data/simulationTypes';

interface DailyTemplate {
  kind: DailyMissionKind;
  target: number;
  xpReward: number;
  title: { en: string; hi: string };
  description: { en: string; hi: string };
}

const DAILY_MISSION_POOL: DailyTemplate[] = [
  {
    kind: 'visit-temples',
    target: 3,
    xpReward: 95,
    title: { en: 'Visit Three Temples', hi: 'तीन मंदिरों के दर्शन करें' },
    description: {
      en: 'Walk up to 3 different temples in the Jageshwar courtyard today.',
      hi: 'आज जागेश्वर प्रांगण में 3 अलग-अलग मंदिरों के समक्ष दर्शन करें।',
    },
  },
  {
    kind: 'find-treasure',
    target: 1,
    xpReward: 85,
    title: { en: 'Find a Hidden Collectible', hi: 'एक छिपी पावन वस्तु खोजें' },
    description: {
      en: 'Discover 1 Rudraksha, Brahma Kamal, or Heritage Token in the Treasure Hunt.',
      hi: 'ट्रेज़र हंट में 1 रुद्राक्ष, ब्रह्मकमल या विरासत मुद्रा खोजें।',
    },
  },
  {
    kind: 'help-pilgrim',
    target: 1,
    xpReward: 110,
    title: { en: 'Help One Pilgrim', hi: 'एक तीर्थयात्री की सहायता करें' },
    description: {
      en: 'Accept and complete any Pilgrim NPC mission across the complex.',
      hi: 'परिसर में किसी भी तीर्थयात्री का एक मिशन स्वीकार कर पूर्ण करें।',
    },
  },
  {
    kind: 'discover-locations',
    target: 2,
    xpReward: 90,
    title: { en: 'Read Two Heritage Plaques', hi: 'दो विरासत स्थल पढ़ें' },
    description: {
      en: 'Open and read 2 heritage discovery plaques around the valley.',
      hi: 'घाटी में 2 विरासत दर्शन पट्टिकाओं का अध्ययन करें।',
    },
  },
  {
    kind: 'guided-darshan',
    target: 1,
    xpReward: 100,
    title: { en: 'Begin a Guided Darshan', hi: 'मार्गदर्शित दर्शन करें' },
    description: {
      en: 'Experience AI Guided Darshan or complete a chapter in Cinematic Story Mode.',
      hi: 'AI दर्शन यात्रा प्रारंभ करें या सिनेमैटिक कथा का एक अध्याय देखें।',
    },
  },
  {
    kind: 'ring-bells',
    target: 3,
    xpReward: 70,
    title: { en: 'Morning Bell Offering', hi: 'मंदिर घंटी निनाद' },
    description: {
      en: 'Ring the temple bells 3 times during your peaceful visit.',
      hi: 'अपनी शांत यात्रा के दौरान 3 बार मंदिर की घंटी बजाएँ।',
    },
  },
];

/** Returns local calendar date string YYYY-MM-DD (never UTC shift surprises). */
export function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getPreviousLocalDateKey(date = new Date()): string {
  const prev = new Date(date.getFullYear(), date.getMonth(), date.getDate() - 1);
  return getLocalDateKey(prev);
}

function hashDateKey(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export class DailyMissionManager {
  /**
   * Generates 4 deterministic daily missions for the given local calendar date.
   * Always includes at least one exploration mission and one pilgrim/collectible objective.
   */
  public static generateMissionsForDate(dateKey: string): DailyMissionItem[] {
    const seed = hashDateKey(dateKey);
    const indices = DAILY_MISSION_POOL.map((_, idx) => idx);
    // Deterministic Fisher-Yates shuffle based on date hash
    let state = seed || 1337;
    for (let i = indices.length - 1; i > 0; i--) {
      state = (state * 1664525 + 1013904223) >>> 0;
      const j = state % (i + 1);
      const tmp = indices[i];
      indices[i] = indices[j];
      indices[j] = tmp;
    }

    const picked = indices.slice(0, 4);
    return picked.map((poolIdx, order) => {
      const tpl = DAILY_MISSION_POOL[poolIdx];
      return {
        id: `daily_${dateKey}_${tpl.kind}_${order}`,
        kind: tpl.kind,
        title: tpl.title,
        description: tpl.description,
        target: tpl.target,
        progress: 0,
        xpReward: tpl.xpReward,
        completed: false,
        claimed: false,
      };
    });
  }

  public static createInitialState(now = new Date()): DailyMissionState {
    const dateKey = getLocalDateKey(now);
    return {
      dateKey,
      missions: this.generateMissionsForDate(dateKey),
      streakCount: 0,
      lastFullCompletionDate: null,
      visitedTemplesToday: [],
    };
  }

  /**
   * Ensures daily missions match today's local calendar date without resetting on refresh.
   * Preserves streak if completed today or yesterday; resets streak safely if a day was missed.
   */
  public static syncForToday(state: DailyMissionState, now = new Date()): DailyMissionState {
    const today = getLocalDateKey(now);
    const yesterday = getPreviousLocalDateKey(now);

    if (state.dateKey === today && Array.isArray(state.missions) && state.missions.length >= 3) {
      return state;
    }

    const streakValid =
      state.lastFullCompletionDate === today || state.lastFullCompletionDate === yesterday;

    return {
      dateKey: today,
      missions: this.generateMissionsForDate(today),
      streakCount: streakValid ? state.streakCount : 0,
      lastFullCompletionDate: state.lastFullCompletionDate,
      visitedTemplesToday: [],
    };
  }

  /**
   * Increments progress on any matching daily mission for today.
   * For `visit-temples`, deduplicates by templeId so walking in circles doesn't double-count.
   */
  public static recordEvent(
    rawState: DailyMissionState,
    kind: DailyMissionKind,
    amount = 1,
    uniqueTempleId?: string
  ): { nextState: DailyMissionState; newlyCompleted: DailyMissionItem[] } {
    const state = this.syncForToday(rawState);

    let visitedTemplesToday = state.visitedTemplesToday;
    if (kind === 'visit-temples' && uniqueTempleId) {
      if (visitedTemplesToday.includes(uniqueTempleId)) {
        return { nextState: state, newlyCompleted: [] };
      }
      visitedTemplesToday = [...visitedTemplesToday, uniqueTempleId];
    }

    const newlyCompleted: DailyMissionItem[] = [];
    let changed = visitedTemplesToday !== state.visitedTemplesToday;

    const missions = state.missions.map((m) => {
      if (m.kind !== kind || m.completed) return m;
      const nextProgress = Math.min(m.target, m.progress + amount);
      const completed = nextProgress >= m.target;
      const updated = { ...m, progress: nextProgress, completed };
      if (completed) newlyCompleted.push(updated);
      changed = true;
      return updated;
    });

    if (!changed) {
      return { nextState: state, newlyCompleted: [] };
    }

    return {
      nextState: {
        ...state,
        missions,
        visitedTemplesToday,
      },
      newlyCompleted,
    };
  }

  /**
   * Marks a completed daily mission as claimed (strictly once) and increments streak
   * when all daily missions for today are completed and claimed.
   */
  public static claimMission(
    rawState: DailyMissionState,
    missionId: string,
    now = new Date()
  ): {
    nextState: DailyMissionState;
    claimedMission: DailyMissionItem | null;
    streakIncremented: boolean;
  } {
    const state = this.syncForToday(rawState, now);
    const target = state.missions.find((m) => m.id === missionId);
    if (!target || !target.completed || target.claimed) {
      return { nextState: state, claimedMission: null, streakIncremented: false };
    }

    const missions = state.missions.map((m) =>
      m.id === missionId ? { ...m, claimed: true } : m
    );

    const allDoneAndClaimed = missions.every((m) => m.completed && m.claimed);
    const today = getLocalDateKey(now);
    const yesterday = getPreviousLocalDateKey(now);

    let streakCount = state.streakCount;
    let lastFullCompletionDate = state.lastFullCompletionDate;
    let streakIncremented = false;

    if (allDoneAndClaimed && lastFullCompletionDate !== today) {
      streakCount = lastFullCompletionDate === yesterday ? streakCount + 1 : 1;
      lastFullCompletionDate = today;
      streakIncremented = true;
    }

    return {
      nextState: {
        ...state,
        missions,
        streakCount,
        lastFullCompletionDate,
      },
      claimedMission: { ...target, claimed: true },
      streakIncremented,
    };
  }
}
