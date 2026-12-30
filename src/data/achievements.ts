import { AchievementDef } from './upgradeTypes';
import { SimAchievementDef } from './simulationTypes';

export const ACHIEVEMENTS_LIST: AchievementDef[] = [
  {
    id: 'ach-first-darshan',
    category: 'exploration',
    title: { en: 'First Steps in Darukavana', hi: 'दारुकवन में प्रथम पग' },
    description: {
      en: 'Discover your first sacred landmark inside Jageshwar Dham.',
      hi: 'जागेश्वर धाम में अपना पहला पावन स्थल खोजें।',
    },
    targetCount: 1,
  },
  {
    id: 'ach-bell-harmony',
    category: 'devotion',
    title: { en: 'Resonance of Bronze', hi: 'कांस्य घंटा निनाद' },
    description: {
      en: 'Ring the temple bells 5 times across your pilgrimage.',
      hi: 'अपनी यात्रा के दौरान 5 बार मंदिर की घंटी बजाएँ।',
    },
    rewardLabel: { en: 'Unlocks Festive Bell Shimmer', hi: 'उत्सव घंटा झंकार अनलॉक' },
    rewardId: 'festive-bells',
    targetCount: 5,
  },
  {
    id: 'ach-live-aarti',
    category: 'devotion',
    title: { en: 'Keeper of the Evening Flame', hi: 'संध्या दीप साधक' },
    description: {
      en: 'Experience the synchronized Live Maha Aarti or complete Sanctum Aarti.',
      hi: 'समन्वित लाइव महाआरती का अनुभव करें या गर्भगृह आरती पूर्ण करें।',
    },
    rewardLabel: { en: 'Unlocks Sacred Petal Trail', hi: 'पावन पुष्प-दल प्रवाह अनलॉक' },
    rewardId: 'petal-trail',
  },
  {
    id: 'ach-parikrama',
    category: 'devotion',
    title: { en: 'Sacred Circuit (Parikrama)', hi: 'पावन परिक्रमा पूर्ण' },
    description: {
      en: 'Complete a clockwise Parikrama around the Main Jageshwar Sanctum.',
      hi: 'मुख्य जागेश्वर गर्भगृह की दक्षिणावर्त परिक्रमा पूर्ण करें।',
    },
  },
  {
    id: 'ach-sky-darshan',
    category: 'exploration',
    title: { en: 'Himalayan Sky Seeker', hi: 'हिमालयी आकाश दर्शक' },
    description: {
      en: 'Launch Drone Camera Mode to admire Jageshwar valley from above.',
      hi: 'ड्रोन कैमरा मोड से ऊपर से जागेश्वर घाटी का दर्शन करें।',
    },
  },
  {
    id: 'ach-mystery-seeker',
    category: 'discovery',
    title: { en: 'Whisper of Ancient Stones', hi: 'प्राचीन शिलाओं का रहस्य' },
    description: {
      en: 'Uncover at least 3 hidden Mysteries across the courtyard, forest, and stream.',
      hi: 'प्रांगण, वन और नदी तट पर कम से कम 3 गुप्त रहस्य खोजें।',
    },
    targetCount: 3,
  },
  {
    id: 'ach-mystery-master',
    category: 'mastery',
    title: { en: 'Chronicler of Jageshwar', hi: 'जागेश्वर इतिहासकार' },
    description: {
      en: 'Uncover all 5 hidden Mysteries of Jageshwar Dham.',
      hi: 'जागेश्वर धाम के सभी 5 गुप्त रहस्य खोजें।',
    },
    rewardLabel: { en: 'Unlocks Pilgrim Golden Aura', hi: 'श्रद्धालु स्वर्णिम आभा अनलॉक' },
    rewardId: 'golden-aura',
    targetCount: 5,
  },
  {
    id: 'ach-valley-photographer',
    category: 'discovery',
    title: { en: 'Himalayan Lens', hi: 'हिमालयी छायाकार' },
    description: {
      en: 'Complete 3 location-based Photography Challenges.',
      hi: '3 स्थान-आधारित फ़ोटोग्राफ़ी चुनौतियाँ पूर्ण करें।',
    },
    targetCount: 3,
  },
  {
    id: 'ach-museum-curator',
    category: 'discovery',
    title: { en: 'Heritage Museum Scholar', hi: 'विरासत संग्रहालय अध्येता' },
    description: {
      en: 'Study 4 exhibits inside the Virtual Heritage Museum.',
      hi: 'वर्चुअल विरासत संग्रहालय में 4 प्रदर्शनियों का अध्ययन करें।',
    },
    targetCount: 4,
  },
  {
    id: 'ach-story-pilgrim',
    category: 'exploration',
    title: { en: 'Journey Through Centuries', hi: 'शताब्दियों की कथा यात्रा' },
    description: {
      en: 'Complete all 5 chapters of Cinematic Story Mode.',
      hi: 'सिनेमैटिक कथा मोड के सभी 5 अध्याय पूर्ण करें।',
    },
    targetCount: 5,
  },
  {
    id: 'ach-floral-seeker',
    category: 'discovery',
    title: { en: 'Deodar Valley Botanist', hi: 'देवदार घाटी साधक' },
    description: {
      en: 'Collect all hidden Brahmakamal blossoms and Rudraksha beads.',
      hi: 'सभी छिपे हुए ब्रह्मकमल पुष्प और रुद्राक्ष मनके संकलित करें।',
    },
  },
  {
    id: 'ach-complete-darshan',
    category: 'mastery',
    title: { en: 'Sampoorna Jageshwar Darshan', hi: 'संपूर्ण जागेश्वर दर्शन' },
    description: {
      en: 'Visit all sacred temple sites, kunds & Havan Kund, and complete the Heritage Quiz.',
      hi: 'सभी पावन मंदिरों, कुंडों व हवन कुंड का दर्शन करें और विरासत प्रश्नोत्तरी पूर्ण करें।',
    },
  },
];

export const SIMULATION_ACHIEVEMENTS: SimAchievementDef[] = [
  {
    id: 'sim-ach-first-treasure',
    category: 'treasure',
    badgeIcon: 'gem',
    title: { en: 'First Sacred Find', hi: 'प्रथम पावन खोज' },
    description: {
      en: 'Discover your first hidden collectible in the Treasure Hunt.',
      hi: 'ट्रेज़र हंट में अपनी पहली छिपी हुई पावन वस्तु खोजें।',
    },
    xpReward: 50,
    target: 1,
  },
  {
    id: 'sim-ach-five-treasures',
    category: 'treasure',
    badgeIcon: 'gem',
    title: { en: 'Valley Seeker', hi: 'घाटी अन्वेषक' },
    description: {
      en: 'Collect 5 Treasure Hunt items across the temple courtyard and trails.',
      hi: 'मंदिर प्रांगण व पथों से 5 ट्रेज़र हंट वस्तुएँ संकलित करें।',
    },
    xpReward: 90,
    rewardId: 'sim-reward-scroll-katyuri',
    target: 5,
  },
  {
    id: 'sim-ach-all-rudraksha',
    category: 'treasure',
    badgeIcon: 'gem',
    title: { en: 'Rudraksha Keeper', hi: 'रुद्राक्ष साधक' },
    description: {
      en: 'Find all 7 hidden Rudraksha collectibles in the valley.',
      hi: 'घाटी के सभी 7 छिपे हुए रुद्राक्ष संकलित करें।',
    },
    xpReward: 120,
    target: 7,
  },
  {
    id: 'sim-ach-all-brahmakamal',
    category: 'treasure',
    badgeIcon: 'sun',
    title: { en: 'Himalayan Botanist', hi: 'हिमालयी वनस्पति प्रेमी' },
    description: {
      en: 'Discover all 7 hidden Brahma Kamal blooms.',
      hi: 'सभी 7 छिपे हुए ब्रह्मकमल पुष्प खोजें।',
    },
    xpReward: 120,
    target: 7,
  },
  {
    id: 'sim-ach-all-tokens',
    category: 'treasure',
    badgeIcon: 'scroll',
    title: { en: 'Custodian of Craft', hi: 'शिल्प विरासत संरक्षक' },
    description: {
      en: 'Gather all 6 virtual Heritage Tokens.',
      hi: 'सभी 6 वर्चुअल विरासत मुद्राएँ संकलित करें।',
    },
    xpReward: 140,
    rewardId: 'sim-reward-scroll-tamta',
    target: 6,
  },
  {
    id: 'sim-ach-treasure-master',
    category: 'mastery',
    badgeIcon: 'crown',
    title: { en: 'Complete Valley Album', hi: 'संपूर्ण घाटी संग्रह' },
    description: {
      en: 'Collect all 20 Treasure Hunt collectibles across Jageshwar Dham.',
      hi: 'जागेश्वर धाम के सभी 20 ट्रेज़र हंट संग्रह पूर्ण करें।',
    },
    xpReward: 250,
    rewardId: 'sim-reward-crest-master',
    target: 20,
  },
  {
    id: 'sim-ach-first-helper',
    category: 'missions',
    badgeIcon: 'heart',
    title: { en: 'Kind Companion', hi: 'सहृदय सहयात्री' },
    description: {
      en: 'Complete your first Pilgrim NPC Mission.',
      hi: 'अपना पहला श्रद्धालु NPC मिशन पूर्ण करें।',
    },
    xpReward: 60,
    target: 1,
  },
  {
    id: 'sim-ach-three-missions',
    category: 'missions',
    badgeIcon: 'heart',
    title: { en: 'Pilgrim Guide', hi: 'तीर्थ मार्गदर्शक' },
    description: {
      en: 'Complete 3 different Pilgrim NPC Missions.',
      hi: '3 विभिन्न श्रद्धालु NPC मिशन पूर्ण करें।',
    },
    xpReward: 120,
    rewardId: 'sim-reward-crest-guide',
    target: 3,
  },
  {
    id: 'sim-ach-all-missions',
    category: 'mastery',
    badgeIcon: 'crown',
    title: { en: 'Friend of Jageshwar', hi: 'जागेश्वर के प्रिय मित्र' },
    description: {
      en: 'Help all 6 visiting pilgrims and scholars complete their missions.',
      hi: 'सभी 6 तीर्थयात्रियों व शोधकर्ताओं के मिशन पूर्ण करें।',
    },
    xpReward: 220,
    rewardId: 'sim-reward-crest-patron',
    target: 6,
  },
  {
    id: 'sim-ach-daily-first',
    category: 'daily',
    badgeIcon: 'sun',
    title: { en: 'Daily Devotion', hi: 'दैनिक साधना' },
    description: {
      en: 'Complete and claim your first Daily Mission.',
      hi: 'अपना पहला दैनिक मिशन पूर्ण करें और पुरस्कार प्राप्त करें।',
    },
    xpReward: 50,
    target: 1,
  },
  {
    id: 'sim-ach-daily-streak',
    category: 'daily',
    badgeIcon: 'compass',
    title: { en: 'Steadfast Pilgrim', hi: 'नियमित साधक' },
    description: {
      en: 'Complete all Daily Missions in a day to build a Daily Streak.',
      hi: 'एक दिन के सभी दैनिक मिशन पूर्ण कर दैनिक श्रृंखला बनाएँ।',
    },
    xpReward: 120,
    target: 1,
  },
  {
    id: 'sim-ach-level-6',
    category: 'mastery',
    badgeIcon: 'crown',
    title: { en: 'Jageshwar Master', hi: 'जागेश्वर गुरु' },
    description: {
      en: 'Reach Level 6 (Jageshwar Master) through peaceful exploration and service.',
      hi: 'शांतिपूर्ण अन्वेषण और सेवा से स्तर 6 (जागेश्वर गुरु) प्राप्त करें।',
    },
    xpReward: 200,
    rewardId: 'sim-reward-scroll-darukavana',
    target: 6,
  },
];

