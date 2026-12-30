import { MysteryLocation } from './upgradeTypes';

export const MYSTERY_LOCATIONS: MysteryLocation[] = [
  {
    id: 'mystery-katyuri-niche',
    order: 1,
    position: { x: -12.4, y: 0, z: -18.8 },
    radius: 4.2,
    region: {
      en: 'Northern Rear Shrine Corridor',
      hi: 'उत्तरी पिछला देवालय गलियारा',
    },
    title: {
      en: 'The Hidden Katyuri Masons’ Mark',
      hi: 'गुप्त कत्यूरी शिल्पी चिह्न',
    },
    clue: {
      en: 'Walk quietly behind the tallest western Nagara towers where moss clings to the northern stone boundary.',
      hi: 'पश्चिमी ऊँचे नागर शिखरों के पीछे शांत उत्तरी पाषाण प्राचीर की ओर चलें जहाँ काई जमी है।',
    },
    lore: {
      en: 'Medieval Himalayan stone-guilds frequently incised small geometric assembly glyphs on rear foundation blocks so interlocking ashlar courses could be fitted dry without lime mortar.',
      hi: 'मध्यकालीन हिमालयी शिल्पकार मंदिर की पिछली नींव की शिलाओं पर छोटे ज्यामितीय संयोजन चिह्न उकेरते थे ताकि बिना चूने के सूखे पाषाण खंड सटीकता से जोड़े जा सकें।',
    },
    architecturalSecret: {
      en: 'Dry-masonry stone locking allowed Jageshwar’s Nagara towers to flex subtly and endure centuries of Himalayan seismic tremors.',
      hi: 'सूखी पाषाण-जुड़ाई तकनीक ने जागेश्वर के नागर शिखरों को सदियों तक हिमालयी भूकंपों का सामना करने की अद्भुत क्षमता दी।',
    },
  },
  {
    id: 'mystery-surya-sundial',
    order: 2,
    position: { x: 20.5, y: 0, z: -11.4 },
    radius: 4.2,
    region: {
      en: 'Northeast Solar Cluster',
      hi: 'उत्तर-पूर्व सूर्य देवालय समूह',
    },
    title: {
      en: 'Solstice Shadow Alignment Stone',
      hi: 'अयनांत छाया संरेखण शिला',
    },
    clue: {
      en: 'Search the quiet northeast corner beyond the Surya and Navagraha stone shrines.',
      hi: 'सूर्य और नवग्रह पाषाण देवालयों से आगे शांत उत्तर-पूर्वी कोने में खोजें।',
    },
    lore: {
      en: 'Because Jageshwar sits inside a steep north-south Himalayan gorge, priests historically observed how midday mountain sunlight grazed the eastern shrines to gauge seasonal ritual timings.',
      hi: 'चूँकि जागेश्वर एक संकरी उत्तर-दक्षिण हिमालयी घाटी में स्थित है, पुजारी परंपरागत रूप से पूर्वी देवालयों पर पड़ने वाली मध्याह्न धूप की रेखा से ऋतुकाल और पूजा समय का अनुमान लगाते थे।',
    },
    architecturalSecret: {
      en: 'Notice how the eastern shrines open toward the rising valley light while tall deodar ridges shelter the complex from afternoon glare.',
      hi: 'पूर्वी देवालयों का मुख घाटी के प्रातःकालीन प्रकाश की ओर है, जबकि ऊँचे देवदार शिखर दोपहर की तीखी धूप से परिसर को शीतल रखते हैं।',
    },
  },
  {
    id: 'mystery-kund-spring',
    order: 3,
    position: { x: 7.4, y: 0, z: 12.6 },
    radius: 4.0,
    region: {
      en: 'Eastern Rim of Sunken Kamal Kund',
      hi: 'कमल कुंड का पूर्वी पाषाण किनारा',
    },
    title: {
      en: 'The Subterranean Himalayan Spring Vein',
      hi: 'भूमिगत हिमालयी जलस्रोत शिरा',
    },
    clue: {
      en: 'Circle to the eastern stone edge of the sunken five-step Kamal Kund where the carved Gaumukh spout feeds the lotus-filled water.',
      hi: 'पाँच सीढ़ियों वाले कमल कुंड के पूर्वी किनारे पर जाएँ जहाँ नक्काशीदार गोमुख से जलधारा गिरती है।',
    },
    lore: {
      en: 'Traditional Kumaoni naulas and stepped kunds channel natural hillside aquifers through stone-lined subterranean conduits, keeping the spring cool in summer and gently unfrozen in crisp winters.',
      hi: 'पारंपरिक कुमाऊँनी नौले और सीढ़ीदार कुंड पहाड़ी जलस्रोतों को भूमिगत पाषाण नालियों से प्रवाहित करते हैं, जिससे जल ग्रीष्म में शीतल और शीतकाल में भी प्रवाहित रहता है।',
    },
    architecturalSecret: {
      en: 'Five concentric descending steps double as retaining walls against hillside water pressure while creating calm acoustic reflections.',
      hi: 'पाँच क्रमिक पाषाण सीढ़ियाँ पहाड़ी जल-दबाव को संभालने वाली प्रतिधारक दीवार का भी कार्य करती हैं।',
    },
  },
  {
    id: 'mystery-deodar-sanctuary',
    order: 4,
    position: { x: -37.2, y: 0, z: 4.5 },
    radius: 4.8,
    region: {
      en: 'Ancient Western Deodar Grove',
      hi: 'प्राचीन पश्चिमी देवदार वन क्षेत्र',
    },
    title: {
      en: 'The Millennium Deodar Tapovan',
      hi: 'सहस्राब्दी देवदार तपोवन',
    },
    clue: {
      en: 'Step outside the West Gate along the cedar forest trail until the temple bells soften into wind.',
      hi: 'पश्चिमी द्वार से बाहर देवदार वन पथ पर चलें जहाँ मंदिर की घंटियाँ पवन में घुल जाती हैं।',
    },
    lore: {
      en: 'Known as Darukavana (the sacred Cedar Forest) in ancient Puranic lore, Jageshwar’s deodar grove (Cedrus deodara) is revered as a living sanctuary where sages practiced silent tapasya.',
      hi: 'प्राचीन पुराणों में ‘दारुकवन’ (पावन देवदार वन) के रूप में वर्णित जागेश्वर का यह देवदार वन युगों से ऋषियों की मौन तपस्या और प्रकृति संरक्षण का प्रतीक रहा है।',
    },
    architecturalSecret: {
      en: 'Dense deodar canopies create a natural microclimate, keeping courtyard stone temperatures mild and preserving delicate stone carvings.',
      hi: 'घना देवदार वितान प्राकृतिक सूक्ष्म-जलवायु बनाता है, जिससे प्राचीन पाषाण नक्काशी सुरक्षित रहती है।',
    },
  },
  {
    id: 'mystery-jataganga-boulder',
    order: 5,
    position: { x: 43.2, y: 0, z: -9.8 },
    radius: 5.0,
    region: {
      en: 'Upper Jataganga Riverbank',
      hi: 'ऊपरी जटागंगा नदी तट',
    },
    title: {
      en: 'Whispering Riverstone of Jataganga',
      hi: 'जटागंगा की निनाद पाषाण शिला',
    },
    clue: {
      en: 'Cross the red-and-white East Gate footbridge and wander north along the mossy eastern riverbank.',
      hi: 'पूर्वी द्वार का लाल-श्वेत सेतु पार करें और काई से ढके पूर्वी नदी तट के साथ उत्तर की ओर बढ़ें।',
    },
    lore: {
      en: 'Fed by mountain springs from the surrounding Almora ridges, the Jataganga stream winds directly past the temple enclosure, providing the constant watery drone cherished by pilgrims.',
      hi: 'अल्मोड़ा की पर्वत श्रृंखलाओं के झरनों से पोषित जटागंगा धारा मंदिर परिसर के पास से बहती है और तीर्थयात्रियों को निरंतर शांतिपूर्ण जल-निनाद प्रदान करती है।',
    },
    architecturalSecret: {
      en: 'River-smoothed Himalayan schist and quartz boulders along the bank inspired the rounded kalasha and amalaka profiles of local stone shrines.',
      hi: 'नदी के जल से तराशी गई चिकनी हिमालयी शिलाएँ स्थानीय देवालयों के कलश और आमलक रूपांकनों की प्रेरणा बनीं।',
    },
  },
];
