import { TreasureCollectibleDef } from './simulationTypes';

/**
 * 20 NEW optional Treasure Hunt collectibles placed on verified walkable coordinates
 * across the existing Jageshwar Dham courtyard, shrine lanes, Brahma Kund rim,
 * Jataganga riverbank, and western Deodar forest trail.
 *
 * Strictly separate from the existing 12 COLLECTIBLES_DATA items in GameplayActivities.ts.
 */
export const TREASURE_COLLECTIBLES: TreasureCollectibleDef[] = [
  // === 7 HIDDEN RUDRAKSHA COLLECTIBLES ===
  {
    id: 'th_rud_01',
    order: 1,
    category: 'rudraksha',
    x: -4.2,
    z: 24.4,
    xpReward: 40,
    region: { en: 'South Approach Stone Path', hi: 'दक्षिण प्रवेश पाषाण मार्ग' },
    title: { en: 'Panchmukhi Gate Rudraksha', hi: 'पंचमुखी द्वार रुद्राक्ष' },
    clue: {
      en: 'Resting near the southern approach boulders just outside the stone entry arch.',
      hi: 'दक्षिणी पाषाण प्रवेश द्वार के बाहर पथ के बाईं ओर खोजें।',
    },
    description: {
      en: 'A naturally five-faced Himalayan Rudraksha seed cherished by Shiva devotees as a symbol of calm awareness.',
      hi: 'प्राकृतिक पंचमुखी हिमालयी रुद्राक्ष, जिसे शिव भक्त शांत चित्त और सद्भावना का प्रतीक मानते हैं।',
    },
  },
  {
    id: 'th_rud_02',
    order: 2,
    category: 'rudraksha',
    x: -15.4,
    z: 14.8,
    xpReward: 40,
    region: { en: 'Southwest Courtyard Corner', hi: 'दक्षिण-पश्चिम प्रांगण कोना' },
    title: { en: 'Deodar Shade Rudraksha', hi: 'देवदार छाया रुद्राक्ष' },
    clue: {
      en: 'Search the quiet flagstone edge in the southwest corner of the temple enclosure.',
      hi: 'मंदिर प्रांगण के दक्षिण-पश्चिम शांत कोने में पाषाण फर्श के पास खोजें।',
    },
    description: {
      en: 'Weathered smooth by mountain mist, this Rudraksha bead symbolizes steady mindfulness during temple parikrama.',
      hi: 'पर्वतीय धुंध में चिकना हुआ यह रुद्राक्ष परिक्रमा के समय स्थिर मन का प्रतीक है।',
    },
  },
  {
    id: 'th_rud_03',
    order: 3,
    category: 'rudraksha',
    x: -16.8,
    z: -4.2,
    xpReward: 45,
    region: { en: 'Behind Mahamrityunjaya Precinct', hi: 'महामृत्युंजय परिसर के समीप' },
    title: { en: 'Mahamrityunjaya Tapas Rudraksha', hi: 'महामृत्युंजय तपस रुद्राक्ष' },
    clue: {
      en: 'Walk softly along the western lane beside the towering Mahamrityunjaya shikhara.',
      hi: 'ऊँचे महामृत्युंजय शिखर के पास पश्चिमी शांत गली में जाएँ।',
    },
    description: {
      en: 'Associated with the healing Mahamrityunjaya tradition of Jageshwar’s oldest Nagara shrine.',
      hi: 'जागेश्वर के प्राचीनतम नागर शिखर महामृत्युंजय मंदिर की आरोग्य परंपरा से जुड़ा पावन रुद्राक्ष।',
    },
  },
  {
    id: 'th_rud_04',
    order: 4,
    category: 'rudraksha',
    x: 6.2,
    z: -14.8,
    xpReward: 45,
    region: { en: 'Northern Rear Shrine Lane', hi: 'उत्तरी पिछली देवालय गली' },
    title: { en: 'Katyuri Cloister Rudraksha', hi: 'कत्यूरी प्रांगण रुद्राक्ष' },
    clue: {
      en: 'Look behind the central Mandapa cluster along the quiet northern stone path.',
      hi: 'मुख्य मंडप के पीछे शांत उत्तरी पाषाण गली में खोजें।',
    },
    description: {
      en: 'Tucked in the moss-scented shadow of ancient northern stone shrines where pilgrims walk in silent reflection.',
      hi: 'प्राचीन उत्तरी देवालयों की काई-भीगी छाया में स्थित, जहाँ यात्री मौन चिंतन करते हैं।',
    },
  },
  {
    id: 'th_rud_05',
    order: 5,
    category: 'rudraksha',
    x: 15.8,
    z: 14.5,
    xpReward: 40,
    region: { en: 'Southeast Courtyard Terrace', hi: 'दक्षिण-पूर्व प्रांगण चबूतरा' },
    title: { en: 'Surya Dawn Rudraksha', hi: 'सूर्य प्रभात रुद्राक्ष' },
    clue: {
      en: 'Explore the sunny southeastern corner near Kamal Kund, the Havan Kund, and the perimeter wall.',
      hi: 'कमल कुंड, हवन कुंड और पूर्वी-दक्षिणी प्राचीर के बीच के खुले प्रांगण में खोजें।',
    },
    description: {
      en: 'First to catch the morning golden rays over the Almora ridge, marking the dawn Abhishek hour.',
      hi: 'अल्मोड़ा पर्वत से आती प्रथम स्वर्णिम किरणों को स्पर्श करने वाला प्रातःकालीन रुद्राक्ष।',
    },
  },
  {
    id: 'th_rud_06',
    order: 6,
    category: 'rudraksha',
    x: -32.6,
    z: -1.4,
    xpReward: 50,
    region: { en: 'Western Deodar Forest Entry', hi: 'पश्चिमी देवदार वन प्रवेश' },
    title: { en: 'Darukavana Cedar Rudraksha', hi: 'दारुकवन देवदार रुद्राक्ष' },
    clue: {
      en: 'Step out the West Gate into the cool cedar trail and look slightly north of the path.',
      hi: 'पश्चिमी द्वार से देवदार वन पथ पर बाहर निकलें और मार्ग के उत्तर किनारे खोजें।',
    },
    description: {
      en: 'Named after Darukavana, the sacred cedar grove celebrated in Puranic accounts of Jageshwar.',
      hi: 'पुराणों में वर्णित पावन देवदार वन ‘दारुकवन’ की स्मृति को समर्पित रुद्राक्ष।',
    },
  },
  {
    id: 'th_rud_07',
    order: 7,
    category: 'rudraksha',
    x: 45.6,
    z: -5.4,
    xpReward: 50,
    region: { en: 'Jataganga Eastern Bank', hi: 'जटागंगा पूर्वी नदी तट' },
    title: { en: 'Jataganga Stream Rudraksha', hi: 'जटागंगा जलधारा रुद्राक्ष' },
    clue: {
      en: 'Cross the red-and-white East Gate footbridge and wander north beside the rushing stream.',
      hi: 'पूर्वी द्वार का लाल-श्वेत सेतु पार कर नदी तट के साथ उत्तर की ओर चलें।',
    },
    description: {
      en: 'Lulled by the constant Himalayan waters of the Jataganga stream flowing past the temple walls.',
      hi: 'मंदिर प्राचीर के पास बहती जटागंगा की मधुर जलधारा के संगीत से जुड़ा पवित्र रुद्राक्ष।',
    },
  },

  // === 7 BRAHMA KAMAL DISCOVERY COLLECTIBLES ===
  {
    id: 'th_bk_01',
    order: 8,
    category: 'brahmakamal',
    x: 7.2,
    z: 23.2,
    xpReward: 40,
    region: { en: 'Outer South Courtyard Wall', hi: 'बाहरी दक्षिण प्राचीर पथ' },
    title: { en: 'Valley Threshold Brahmakamal', hi: 'घाटी प्रवेश ब्रह्मकमल' },
    clue: {
      en: 'Look east of the main southern approach lane outside the low stone boundary wall.',
      hi: 'दक्षिणी मुख्य प्रवेश मार्ग के पूर्व की ओर नीची पाषाण दीवार के पास खोजें।',
    },
    description: {
      en: 'Uttarakhand’s revered state flower (Saussurea obvallata), symbolizing purity and high-altitude Himalayan devotion.',
      hi: 'उत्तराखंड का पावन राज्य पुष्प ब्रह्मकमल, जो उच्च हिमालयी पवित्रता और श्रद्धा का प्रतीक है।',
    },
  },
  {
    id: 'th_bk_02',
    order: 9,
    category: 'brahmakamal',
    x: -11.4,
    z: 10.6,
    xpReward: 40,
    region: { en: 'Near Pushti Devi Shrine', hi: 'पुष्टि देवी मंदिर के समीप' },
    title: { en: 'Pushti Mata Blossom', hi: 'पुष्टि माता ब्रह्मकमल' },
    clue: {
      en: 'Blooms softly along the stone lane just southwest of the Pushti Devi temple.',
      hi: 'पुष्टि देवी मंदिर के दक्षिण-पश्चिम पाषाण मार्ग पर खोजें।',
    },
    description: {
      en: 'Offered traditionally in honour of Maa Shakti and household well-being in Kumaon.',
      hi: 'कुमाऊँ की परंपरा में माँ शक्ति और पारिवारिक कल्याण हेतु अर्पित किया जाने वाला पावन पुष्प।',
    },
  },
  {
    id: 'th_bk_03',
    order: 10,
    category: 'brahmakamal',
    x: 2.6,
    z: 18.2,
    xpReward: 40,
    region: { en: 'South Rim of Kamal Kund', hi: 'कमल कुंड का दक्षिणी किनारा' },
    title: { en: 'Kamal Kund Reflection Brahmakamal', hi: 'कमल कुंड प्रतिबिंब ब्रह्मकमल' },
    clue: {
      en: 'Stand just south of the sunken five-step Kamal Kund overlooking the lotus-filled spring water.',
      hi: 'सीढ़ीदार कमल कुंड के दक्षिणी किनारे पर खिलते कमलों और शांत जल की ओर देखते हुए खोजें।',
    },
    description: {
      en: 'Its pale ivory bracts mirror the misty twilight sky reflected in Kamal Kund’s spring water.',
      hi: 'इसकी कोमल श्वेत पंखुड़ियाँ कमल कुंड के शांत जल में गोधूलि आकाश का प्रतिबिंब दर्शाती हैं।',
    },
  },
  {
    id: 'th_bk_04',
    order: 11,
    category: 'brahmakamal',
    x: 15.6,
    z: -10.8,
    xpReward: 45,
    region: { en: 'Northeast Kedarnath & Surya Lane', hi: 'उत्तर-पूर्व केदारनाथ व सूर्य पथ' },
    title: { en: 'Kedarnath Spire Brahmakamal', hi: 'केदारनाथ शिखर ब्रह्मकमल' },
    clue: {
      en: 'Search the quiet paved passage behind the Kedarnath and Navagraha stone temples.',
      hi: 'केदारनाथ और नवग्रह मंदिरों के पीछे शांत पाषाण मार्ग पर खोजें।',
    },
    description: {
      en: 'Inspired by the alpine meadows of Kedarnath, bringing high-mountain grace into Jageshwar’s valley.',
      hi: 'केदारनाथ के उच्च हिमालयी बुग्यालों की याद दिलाता यह पावन पुष्प जागेश्वर की शोभा बढ़ाता है।',
    },
  },
  {
    id: 'th_bk_05',
    order: 12,
    category: 'brahmakamal',
    x: -22.2,
    z: -4.8,
    xpReward: 45,
    region: { en: 'Northwest Shakti Precinct', hi: 'उत्तर-पश्चिम शक्ति देवालय क्षेत्र' },
    title: { en: 'Navdurga Grove Brahmakamal', hi: 'नवदुर्गा उपवन ब्रह्मकमल' },
    clue: {
      en: 'Walk north past the Navdurga and Chandi-ka shrines along the western stone boundary.',
      hi: 'नवदुर्गा व चंडिका मंदिरों से उत्तर की ओर पश्चिमी पाषाण दीवार के किनारे जाएँ।',
    },
    description: {
      en: 'A serene blossom nestled beside moss-lined western boundary stones under tall cedar boughs.',
      hi: 'ऊँचे देवदार की डालियों के नीचे पश्चिमी पाषाण प्राचीर के पास खिला शांत ब्रह्मकमल।',
    },
  },
  {
    id: 'th_bk_06',
    order: 13,
    category: 'brahmakamal',
    x: -39.4,
    z: 6.2,
    xpReward: 50,
    region: { en: 'Deep Deodar Tapovan Trail', hi: 'गहन देवदार तपोवन पथ' },
    title: { en: 'Tapovan Mist Brahmakamal', hi: 'तपोवन धुंध ब्रह्मकमल' },
    clue: {
      en: 'Follow the forest path past the West Gate toward the Deodar Meditation clearing.',
      hi: 'पश्चिमी द्वार से आगे देवदार ध्यान स्थल की ओर वन पथ पर खोजें।',
    },
    description: {
      en: 'Thrives in cool pine-scented mountain air where forest stillness invites quiet meditation.',
      hi: 'शीतल देवदार वायु और शांत वन वातावरण में खिलने वाला ध्यान-प्रेरक ब्रह्मकमल।',
    },
  },
  {
    id: 'th_bk_07',
    order: 14,
    category: 'brahmakamal',
    x: 46.8,
    z: 6.4,
    xpReward: 50,
    region: { en: 'South Jataganga River Meadow', hi: 'दक्षिणी जटागंगा नदी तट' },
    title: { en: 'Riverbank Dawn Brahmakamal', hi: 'नदी तट प्रभात ब्रह्मकमल' },
    clue: {
      en: 'Cross the East Gate footbridge and stroll south along the mossy riverside meadow.',
      hi: 'पूर्वी द्वार का सेतु पार कर नदी के किनारे दक्षिण की ओर टहलते हुए खोजें।',
    },
    description: {
      en: 'Refreshed by mountain spray drifting from the clear pebbles of the Jataganga stream.',
      hi: 'जटागंगा की निर्मल धारा की शीतल बूँदों से पोषित एक दुर्लभ ब्रह्मकमल।',
    },
  },

  // === 6 HERITAGE TOKENS (VIRTUAL CULTURAL COLLECTIBLES) ===
  {
    id: 'th_tok_01',
    order: 15,
    category: 'heritage-token',
    x: -0.6,
    z: 5.8,
    xpReward: 55,
    region: { en: 'Central Courtyard Plaza', hi: 'केंद्रीय प्रांगण चौक' },
    title: { en: 'Katyuri Amalaka Medallion', hi: 'कत्यूरी आमलक मुद्रा' },
    clue: {
      en: 'Rest your gaze across the central flagstone courtyard in front of the Main Jageshwar Mandapa.',
      hi: 'मुख्य जागेश्वर मंडप के सामने केंद्रीय पाषाण चौक में खोजें।',
    },
    description: {
      en: 'A virtual heritage token depicting the fluted stone amalaka disc crowning Jageshwar’s 8th–12th century CE Nagara towers.',
      hi: '8वीं–12वीं शताब्दी के नागर शिखरों पर विराजमान धारीदार पाषाण आमलक को दर्शाती विरासत मुद्रा।',
    },
  },
  {
    id: 'th_tok_02',
    order: 16,
    category: 'heritage-token',
    x: -8.6,
    z: -1.8,
    xpReward: 55,
    region: { en: 'Jageshwar–Mahamrityunjaya Passage', hi: 'जागेश्वर–महामृत्युंजय मार्ग' },
    title: { en: 'Dvarapala Craft Seal', hi: 'द्वारपाल शिल्प मुद्रा' },
    clue: {
      en: 'Inspect the narrow stone passage linking the Main Mandapa and Mahamrityunjaya Temple.',
      hi: 'मुख्य मंडप और महामृत्युंजय मंदिर के बीच के पाषाण गलियारे में खोजें।',
    },
    description: {
      en: 'Honors the serene Kumaoni stone sculptors who carved threshold guardians and chaitya-arch gables from local granite.',
      hi: 'स्थानीय ग्रेनाइट पर द्वारपाल और चैत्य-तोरण गढ़ने वाले कुमाऊँनी शिल्पियों को समर्पित मुद्रा।',
    },
  },
  {
    id: 'th_tok_03',
    order: 17,
    category: 'heritage-token',
    x: 8.8,
    z: 6.4,
    xpReward: 55,
    region: { en: 'Eastern Courtyard Walkway', hi: 'पूर्वी प्रांगण मार्ग' },
    title: { en: 'Tamta Bronze Bell Token', hi: 'टम्टा कांस्य घंटा मुद्रा' },
    clue: {
      en: 'Walk between the foreground Kamal Kund and the ochre-roofed eastern Mandapa.',
      hi: 'कमल कुंड और पूर्वी गेरुआ मंडप के बीच के खुले मार्ग पर खोजें।',
    },
    description: {
      en: 'Celebrates Almora’s historic Tamta metalcraft guilds whose hand-forged copper vessels and bronze bells echo through the valley.',
      hi: 'अल्मोड़ा के पारंपरिक टम्टा धातु शिल्पकारों की ताम्र कला और कांस्य घंटियों को समर्पित मुद्रा।',
    },
  },
  {
    id: 'th_tok_04',
    order: 18,
    category: 'heritage-token',
    x: -1.4,
    z: -17.2,
    xpReward: 60,
    region: { en: 'Northern Boundary Stone Walk', hi: 'उत्तरी प्राचीर पाषाण पथ' },
    title: { en: 'Chand Dynasty Epigraphy Seal', hi: 'चंद वंश शिलालेख मुद्रा' },
    clue: {
      en: 'Circle behind the main sanctum to the quiet northern wall facing the terraced hillside.',
      hi: 'मुख्य गर्भगृह के पीछे पहाड़ी ढलान की ओर स्थित शांत उत्तरी दीवार के पास खोजें।',
    },
    description: {
      en: 'Commemorates the Sanskrit and early Nagari stone inscriptions recording centuries of Himalayan patronage.',
      hi: 'सदियों के हिमालयी संरक्षण का प्रमाण देने वाले संस्कृत व नागरी शिलालेखों की स्मृति मुद्रा।',
    },
  },
  {
    id: 'th_tok_05',
    order: 19,
    category: 'heritage-token',
    x: 22.8,
    z: 3.4,
    xpReward: 60,
    region: { en: 'East Gate Courtyard Approach', hi: 'पूर्वी द्वार प्रांगण मार्ग' },
    title: { en: 'Jataganga Valley Crest', hi: 'जटागंगा घाटी विरासत मुद्रा' },
    clue: {
      en: 'Look just inside the eastern stone gateway before stepping onto the river footbridge.',
      hi: 'जटागंगा सेतु पर जाने से ठीक पहले पूर्वी पाषाण द्वार के भीतर खोजें।',
    },
    description: {
      en: 'Marks the harmonious meeting of over 124 stone temples with the living Jataganga mountain stream.',
      hi: '124 से अधिक पाषाण देवालयों और निर्मल जटागंगा धारा के पावन संगम का प्रतीक।',
    },
  },
  {
    id: 'th_tok_06',
    order: 20,
    category: 'heritage-token',
    x: -36.8,
    z: -0.2,
    xpReward: 65,
    region: { en: 'Ancient Cedar Sanctuary', hi: 'प्राचीन देवदार वन क्षेत्र' },
    title: { en: 'Devadaru Forest Stewardship Token', hi: 'देवदारु वन संरक्षण मुद्रा' },
    clue: {
      en: 'Venture deep along the western forest path beneath the oldest Himalayan deodar trunks.',
      hi: 'पश्चिमी वन पथ पर सबसे प्राचीन देवदार वृक्षों की छाया में खोजें।',
    },
    description: {
      en: 'Honors generations of Kumaoni forest stewardship protecting Jageshwar’s sacred cedar ecosystem at 1,870 m.',
      hi: '1,870 मीटर की ऊँचाई पर जागेश्वर के पावन देवदार पारिस्थितिकी तंत्र की रक्षा करने वाली परंपरा का सम्मान।',
    },
  },
];
