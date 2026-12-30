import { PlayerLevelDef, SimulationSaveData } from '../data/simulationTypes';

/**
 * Configurable XP progression curve for the 6 Temple Life Simulation levels.
 * Unlocks only cosmetic titles and heritage lore — never locks real temple access.
 */
export const XP_FORMULA_CONFIG = {
  baseStep: 150,
  growthFactor: 1.55,
};

export function computeLevelMinXp(level: number): number {
  if (level <= 1) return 0;
  let total = 0;
  for (let lv = 2; lv <= level; lv++) {
    total += Math.round(
      (XP_FORMULA_CONFIG.baseStep * Math.pow(XP_FORMULA_CONFIG.growthFactor, lv - 2)) / 10
    ) * 10;
  }
  return total;
}

export const PLAYER_LEVELS: PlayerLevelDef[] = [
  {
    level: 1,
    minXp: computeLevelMinXp(1), // 0
    title: { en: 'New Visitor', hi: 'नवागत यात्री' },
    subtitle: { en: 'Stepping peacefully into Darukavana', hi: 'दारुकवन में शांतिपूर्ण आगमन' },
    unlockNote: {
      en: 'Full access to all 124+ temple shrines & life simulation',
      hi: 'सभी मंदिरों एवं जीवन अनुकरण अनुभव की पूर्ण पहुँच',
    },
  },
  {
    level: 2,
    minXp: computeLevelMinXp(2), // 150
    title: { en: 'Temple Explorer', hi: 'देवालय अन्वेषक' },
    subtitle: { en: 'Familiar with the courtyard & Nagara lanes', hi: 'प्रांगण व नागर मार्गों से परिचित' },
    unlockNote: {
      en: 'Unlocks Temple Explorer Crest in Profile',
      hi: 'प्रोफ़ाइल में देवालय अन्वेषक अलंकरण अनलॉक',
    },
  },
  {
    level: 3,
    minXp: computeLevelMinXp(3), // 380
    title: { en: 'Nature Explorer', hi: 'प्रकृति अन्वेषक' },
    subtitle: { en: 'Walking in harmony with deodars & Jataganga', hi: 'देवदार वन व जटागंगा के साथ सामंजस्य' },
    unlockNote: {
      en: 'Unlocks Himalayan Ecology Heritage Note',
      hi: 'हिमालयी पर्यावरण विरासत लेख अनलॉक',
    },
  },
  {
    level: 4,
    minXp: computeLevelMinXp(4), // 740
    title: { en: 'Heritage Seeker', hi: 'विरासत साधक' },
    subtitle: { en: 'Attuned to Katyuri & Chand stone artistry', hi: 'कत्यूरी व चंद पाषाण कला का मर्मज्ञ' },
    unlockNote: {
      en: 'Unlocks Heritage Seeker Title Crest',
      hi: 'विरासत साधक उपाधि अलंकरण अनलॉक',
    },
  },
  {
    level: 5,
    minXp: computeLevelMinXp(5), // 1300
    title: { en: 'Spiritual Explorer', hi: 'आध्यात्मिक अन्वेषक' },
    subtitle: { en: 'Trusted companion to valley pilgrims', hi: 'घाटी के तीर्थयात्रियों का विश्वसनीय साथी' },
    unlockNote: {
      en: 'Unlocks Valley Devotion Lore Scroll',
      hi: 'घाटी भक्ति गाथा पत्र अनलॉक',
    },
  },
  {
    level: 6,
    minXp: computeLevelMinXp(6), // 2170
    title: { en: 'Jageshwar Master', hi: 'जागेश्वर गुरु' },
    subtitle: { en: 'Steward of Jageshwar’s living heritage', hi: 'जागेश्वर की जीवंत विरासत का संरक्षक' },
    unlockNote: {
      en: 'Unlocks Jageshwar Master Golden Crest',
      hi: 'जागेश्वर गुरु स्वर्णिम अलंकरण अनलॉक',
    },
  },
];

export interface LevelProgressSnapshot {
  levelDef: PlayerLevelDef;
  nextLevelDef: PlayerLevelDef | null;
  currentXp: number;
  xpIntoLevel: number;
  xpNeededForNext: number;
  progressPct: number;
  isMaxLevel: boolean;
}

export class PlayerProgressManager {
  public static getLevelForXp(xp: number): PlayerLevelDef {
    const safeXp = Math.max(0, Math.floor(Number.isFinite(xp) ? xp : 0));
    let current = PLAYER_LEVELS[0];
    for (const def of PLAYER_LEVELS) {
      if (safeXp >= def.minXp) {
        current = def;
      }
    }
    return current;
  }

  public static getProgressSnapshot(xp: number): LevelProgressSnapshot {
    const safeXp = Math.max(0, Math.floor(Number.isFinite(xp) ? xp : 0));
    const levelDef = this.getLevelForXp(safeXp);
    const nextIdx = PLAYER_LEVELS.findIndex((l) => l.level === levelDef.level) + 1;
    const nextLevelDef = nextIdx < PLAYER_LEVELS.length ? PLAYER_LEVELS[nextIdx] : null;

    if (!nextLevelDef) {
      return {
        levelDef,
        nextLevelDef: null,
        currentXp: safeXp,
        xpIntoLevel: safeXp - levelDef.minXp,
        xpNeededForNext: 0,
        progressPct: 100,
        isMaxLevel: true,
      };
    }

    const span = Math.max(1, nextLevelDef.minXp - levelDef.minXp);
    const xpIntoLevel = Math.max(0, safeXp - levelDef.minXp);
    const progressPct = Math.max(0, Math.min(100, Math.round((xpIntoLevel / span) * 100)));

    return {
      levelDef,
      nextLevelDef,
      currentXp: safeXp,
      xpIntoLevel,
      xpNeededForNext: Math.max(0, nextLevelDef.minXp - safeXp),
      progressPct,
      isMaxLevel: false,
    };
  }

  /**
   * Awards XP safely with strict deduplication via `claimKey`.
   * Returns updated SimulationSaveData plus whether a claim happened and if a Level Up occurred.
   */
  public static awardXp(
    state: SimulationSaveData,
    claimKey: string,
    amount: number,
    labelEn: string,
    labelHi: string
  ): {
    nextState: SimulationSaveData;
    awarded: boolean;
    leveledUp: boolean;
    newLevelDef: PlayerLevelDef;
  } {
    const safeAmount = Math.max(0, Math.round(Number.isFinite(amount) ? amount : 0));
    if (safeAmount <= 0 || state.claimedRewardIds.includes(claimKey)) {
      return {
        nextState: state,
        awarded: false,
        leveledUp: false,
        newLevelDef: this.getLevelForXp(state.xp),
      };
    }

    const prevLevel = this.getLevelForXp(state.xp).level;
    const nextXp = state.xp + safeAmount;
    const newLevelDef = this.getLevelForXp(nextXp);
    const leveledUp = newLevelDef.level > prevLevel;

    const nextHistory = [
      {
        id: claimKey,
        labelEn,
        labelHi,
        xp: safeAmount,
        timestamp: Date.now(),
      },
      ...state.rewardHistory,
    ].slice(0, 40);

    return {
      nextState: {
        ...state,
        xp: nextXp,
        level: newLevelDef.level,
        claimedRewardIds: [...state.claimedRewardIds, claimKey],
        rewardHistory: nextHistory,
        stats: {
          ...state.stats,
          totalXpEarned: state.stats.totalXpEarned + safeAmount,
        },
      },
      awarded: true,
      leveledUp,
      newLevelDef,
    };
  }
}
