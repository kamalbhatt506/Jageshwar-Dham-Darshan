import { SIMULATION_ACHIEVEMENTS } from '../data/achievements';
import { TREASURE_COLLECTIBLES } from '../data/collectibles';
import { NPC_MISSIONS } from '../data/NPCMissionData';
import { SimAchievementDef, SimulationSaveData } from '../data/simulationTypes';

export interface AchievementProgressInfo {
  def: SimAchievementDef;
  unlocked: boolean;
  current: number;
  target: number;
}

export class AchievementManager {
  public static getProgressCount(achId: string, state: SimulationSaveData): number {
    const collectedSet = new Set(state.collectedTreasureIds);
    const rudrakshaCount = TREASURE_COLLECTIBLES.filter(
      (c) => c.category === 'rudraksha' && collectedSet.has(c.id)
    ).length;
    const brahmakamalCount = TREASURE_COLLECTIBLES.filter(
      (c) => c.category === 'brahmakamal' && collectedSet.has(c.id)
    ).length;
    const tokenCount = TREASURE_COLLECTIBLES.filter(
      (c) => c.category === 'heritage-token' && collectedSet.has(c.id)
    ).length;

    switch (achId) {
      case 'sim-ach-first-treasure':
      case 'sim-ach-five-treasures':
      case 'sim-ach-treasure-master':
        return state.collectedTreasureIds.length;
      case 'sim-ach-all-rudraksha':
        return rudrakshaCount;
      case 'sim-ach-all-brahmakamal':
        return brahmakamalCount;
      case 'sim-ach-all-tokens':
        return tokenCount;
      case 'sim-ach-first-helper':
      case 'sim-ach-three-missions':
      case 'sim-ach-all-missions':
        return state.completedMissionIds.length;
      case 'sim-ach-daily-first':
        return state.stats.dailyMissionsCompleted;
      case 'sim-ach-daily-streak':
        return Math.max(state.daily.streakCount, state.stats.bestStreak);
      case 'sim-ach-level-6':
        return state.level;
      default:
        return 0;
    }
  }

  public static getAllProgress(state: SimulationSaveData): AchievementProgressInfo[] {
    const unlockedSet = new Set(state.unlockedAchievementIds);
    return SIMULATION_ACHIEVEMENTS.map((def) => {
      const target = def.target ?? 1;
      const current = Math.min(target, this.getProgressCount(def.id, state));
      return {
        def,
        unlocked: unlockedSet.has(def.id),
        current,
        target,
      };
    });
  }

  /**
   * Evaluates which simulation achievements are newly earned based on current save state.
   */
  public static findNewlyUnlocked(state: SimulationSaveData): SimAchievementDef[] {
    const unlockedSet = new Set(state.unlockedAchievementIds);
    const earned: SimAchievementDef[] = [];

    for (const def of SIMULATION_ACHIEVEMENTS) {
      if (unlockedSet.has(def.id)) continue;
      const target =
        def.id === 'sim-ach-all-missions'
          ? NPC_MISSIONS.length
          : def.id === 'sim-ach-treasure-master'
            ? TREASURE_COLLECTIBLES.length
            : (def.target ?? 1);
      const current = this.getProgressCount(def.id, state);
      if (current >= target) {
        earned.push(def);
      }
    }

    return earned;
  }
}
