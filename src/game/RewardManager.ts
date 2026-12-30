import { SimRewardDef, SimulationSaveData } from '../data/simulationTypes';

/**
 * Strictly cosmetic titles and additional heritage lore scrolls.
 * Never locks access to any real temple location in Jageshwar Dham.
 */
export const SIMULATION_REWARDS: SimRewardDef[] = [
  {
    id: 'sim-reward-crest-guide',
    kind: 'title-crest',
    title: { en: 'Crest · Pilgrim Guide', hi: 'अलंकरण · तीर्थ मार्गदर्शक' },
    description: {
      en: 'Displays the Pilgrim Guide heritage crest beside your level badge.',
      hi: 'आपके स्तर बैज के साथ तीर्थ मार्गदर्शक विरासत अलंकरण दर्शाता है।',
    },
    unlockSource: {
      en: 'Complete 3 Pilgrim NPC Missions',
      hi: '3 श्रद्धालु NPC मिशन पूर्ण करें',
    },
  },
  {
    id: 'sim-reward-crest-patron',
    kind: 'title-crest',
    title: { en: 'Crest · Friend of Jageshwar', hi: 'अलंकरण · जागेश्वर मित्र' },
    description: {
      en: 'Displays the golden Friend of Jageshwar crest in your Simulation HUD.',
      hi: 'सिमुलेशन HUD में स्वर्णिम जागेश्वर मित्र अलंकरण प्रदर्शित करता है।',
    },
    unlockSource: {
      en: 'Complete all 6 Pilgrim NPC Missions',
      hi: 'सभी 6 श्रद्धालु NPC मिशन पूर्ण करें',
    },
  },
  {
    id: 'sim-reward-crest-master',
    kind: 'title-crest',
    title: { en: 'Crest · Custodian of Darukavana', hi: 'अलंकरण · दारुकवन संरक्षक' },
    description: {
      en: 'Celebrates collecting all 20 hidden valley treasures with a saffron-gold crest.',
      hi: 'सभी 20 छिपे हुए घाटी संग्रह पूर्ण करने पर केसरिया-स्वर्ण अलंकरण।',
    },
    unlockSource: {
      en: 'Complete the 20-Item Treasure Album',
      hi: '20 वस्तुओं का ट्रेज़र एल्बम पूर्ण करें',
    },
  },
  {
    id: 'sim-reward-scroll-katyuri',
    kind: 'lore-scroll',
    title: { en: 'Heritage Scroll · Dry-Stone Nagara Craft', hi: 'विरासत पत्र · सूखी पाषाण नागर कला' },
    description: {
      en: 'Curatorial heritage note on interlocking Himalayan masonry.',
      hi: 'हिमालयी पाषाण-जुड़ाई स्थापत्य पर विशेष विरासत लेख।',
    },
    unlockSource: {
      en: 'Collect 5 Treasure Hunt items',
      hi: '5 ट्रेज़र हंट वस्तुएँ संकलित करें',
    },
    loreContent: {
      en: 'Katyuri master builders quarried local metamorphic schist and grey granite along Almora ridges, dressing each ashlar face by hand so blocks interlocked by gravity and iron dowels without lime mortar—allowing shrines to endure centuries of alpine winters and tremors.',
      hi: 'कत्यूरी शिल्पकारों ने अल्मोड़ा पर्वतों से स्थानीय ग्रेनाइट शिलाएँ तराशकर बिना चूने के गुरुत्व व लोहे की कीलों से इस प्रकार जोड़ा कि ये देवालय सदियों के हिमपात और भूकंपों के बीच भी अडिग खड़े रहे।',
    },
  },
  {
    id: 'sim-reward-scroll-tamta',
    kind: 'lore-scroll',
    title: { en: 'Heritage Scroll · Almora Tamta Copper & Bronze', hi: 'विरासत पत्र · अल्मोड़ा टम्टा धातु शिल्प' },
    description: {
      en: 'Cultural essay on Kumaon’s ceremonial bells and copper kalash craft.',
      hi: 'कुमाऊँ की पारंपरिक कांस्य घंटियों व ताम्र कलश कला पर लेख।',
    },
    unlockSource: {
      en: 'Collect all 6 Heritage Tokens',
      hi: 'सभी 6 विरासत मुद्राएँ संकलित करें',
    },
    loreContent: {
      en: 'For generations, the Tamta copper-smiths of Almora hammered sacred jal-kalash vessels, deep-daan lamps, and resonant bronze temple bells (ghantas) whose clear harmonic ring anchors daily Abhishek and Sandhya Aarti across Jageshwar valley.',
      hi: 'पीढ़ियों से अल्मोड़ा के टम्टा शिल्पकार पावन जल-कलश, दीपदान दीपक और मधुर कांस्य घंटियाँ गढ़ते आए हैं, जिनका मंगल स्वर जागेश्वर घाटी के प्रातः अभिषेक और संध्या आरती को जीवंत बनाता है।',
    },
  },
  {
    id: 'sim-reward-scroll-darukavana',
    kind: 'lore-scroll',
    title: { en: 'Heritage Scroll · The Living Cedar Valley', hi: 'विरासत पत्र · जीवंत देवदार घाटी' },
    description: {
      en: 'Master scroll celebrating Jageshwar’s sacred ecology and timeless stillness.',
      hi: 'जागेश्वर की पावन प्रकृति और शाश्वत शांति को समर्पित विशेष पत्र।',
    },
    unlockSource: {
      en: 'Reach Level 6 (Jageshwar Master)',
      hi: 'स्तर 6 (जागेश्वर गुरु) प्राप्त करें',
    },
    loreContent: {
      en: 'At 1,870 meters in the Kumaon Himalayas, Jageshwar Dham exemplifies how architecture, watershed springs (Kamal Kund, riverside Bramhkund & Jataganga), and ancient Cedrus deodara forests coexist in quiet ecological balance—inviting every visitor to walk gently and preserve its serenity.',
      hi: 'कुमाऊँ हिमालय में 1,870 मीटर की ऊँचाई पर स्थित जागेश्वर धाम दर्शाता है कि किस प्रकार स्थापत्य, पर्वतीय जलस्रोत (कमल कुंड, बर्मकुंड व जटागंगा) और प्राचीन देवदार वन शांत पारिस्थितिक संतुलन में सह-अस्तित्व रखते हैं।',
    },
  },
];

export class RewardManager {
  public static getAllRewards(): SimRewardDef[] {
    return SIMULATION_REWARDS;
  }

  public static getRewardById(id: string | null): SimRewardDef | null {
    if (!id) return null;
    return SIMULATION_REWARDS.find((r) => r.id === id) ?? null;
  }

  public static getUnlockedRewards(state: SimulationSaveData): SimRewardDef[] {
    const unlockedSet = new Set(state.unlockedRewardIds);
    return SIMULATION_REWARDS.filter((r) => unlockedSet.has(r.id));
  }

  public static unlockRewards(state: SimulationSaveData, rewardIds: string[]): SimulationSaveData {
    const fresh = rewardIds.filter((id) => !state.unlockedRewardIds.includes(id));
    if (fresh.length === 0) return state;
    return {
      ...state,
      unlockedRewardIds: [...state.unlockedRewardIds, ...fresh],
    };
  }
}
