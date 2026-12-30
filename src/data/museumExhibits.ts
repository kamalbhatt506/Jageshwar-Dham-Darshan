import { MuseumExhibit } from './upgradeTypes';

export const MUSEUM_EXHIBITS: MuseumExhibit[] = [
  {
    id: 'exhibit-nagara-shikhara',
    accessionNo: 'JAG-ARC-01',
    category: 'architecture',
    artworkKey: 'nagara-elevation',
    era: { en: '8th – 12th Century CE · Katyuri Period', hi: '8वीं – 12वीं शताब्दी ईस्वी · कत्यूरी काल' },
    dimensions: 'Elevation Study · 11.4 m × 4.8 m',
    title: {
      en: 'Himalayan Nagara Rekha-Prasada Elevation',
      hi: 'हिमालयी नागर रेखा-प्रसाद वास्तु अनुप्रस्थ',
    },
    subtitle: {
      en: 'Stepped bhumi stone courses, ribbed amalaka crown, and slate weather canopy',
      hi: 'क्रमिक भूमि पाषाण स्तर, धारीदार आमलक शिखर और सुरक्षात्मक छतरी',
    },
    summary: {
      en: 'The signature stone towers of Jageshwar combine classical North Indian Nagara geometry with alpine Himalayan weather-protection timber roofs.',
      hi: 'जागेश्वर के पाषाण शिखर शास्त्रीय उत्तर भारतीय नागर स्थापत्य और हिमालयी संरक्षण छतरी का अद्वितीय समन्वय हैं।',
    },
    essay: {
      en: 'Built from locally quarried grey-brown Himalayan granite and slate without lime mortar, the rekha-prasada shikharas taper gracefully inward through horizontal bhumi bands accented by recessed shadow channels and vertical ratha projections. Crowning each spire is a deeply fluted stone amalaka disc supporting a kalasha finial. Unique to the Kumaon hills, master builders added elevated wooden-and-slate canopies supported on corner posts to shield delicate upper carvings from monsoon cloudbursts and winter snowfall.',
      hi: 'स्थानीय हिमालयी ग्रेनाइट और स्लेट शिलाओं से बिना चूने के निर्मित ये रेखा-प्रसाद शिखर क्षैतिज भूमि स्तरों और ऊर्ध्वाधर रथ उभारों के साथ ऊपर की ओर कोमल वक्रता में उठते हैं। प्रत्येक शिखर पर धारीदार पाषाण आमलक और कलश विराजित हैं। कुमाऊँ पर्वतीय जलवायु के अनुरूप शिल्पकारों ने मानसून वर्षा और हिमपात से रक्षा हेतु कोनों के काष्ठ स्तंभों पर ढलवाँ छतरी निर्मित की।',
    },
    curatorialNote: {
      en: 'Compare the tall railed canopy of Mahamrityunjaya Temple with the lower hipped Mandapa roof of Main Jageshwar Temple directly inside the 3D courtyard.',
      hi: '3D प्रांगण में महामृत्युंजय मंदिर की ऊँची छतरी की तुलना मुख्य जागेश्वर मंदिर के ढलवाँ मंडप छत से करें।',
    },
    worldTarget: { x: -12.6, z: 2.2 },
  },
  {
    id: 'exhibit-dvarapala-relief',
    accessionNo: 'JAG-SCL-04',
    category: 'sculpture',
    artworkKey: 'katyuri-relief',
    era: { en: '9th – 11th Century CE · Early Medieval Kumaon', hi: '9वीं – 11वीं शताब्दी ईस्वी · पूर्व मध्यकालीन कुमाऊँ' },
    dimensions: 'Carved Granite Relief · 142 cm × 64 cm',
    title: {
      en: 'Dvarapala Threshold Guardians & Chaitya Gable Motifs',
      hi: 'द्वारपाल मूर्तियाँ एवं चैत्य-तोरण नक्काशी',
    },
    subtitle: {
      en: 'Sculpted stone sentinels flanking the Jageshwar Mandapa doorway',
      hi: 'जागेश्वर मंडप प्रवेश द्वार के दोनों ओर विराजित पाषाण द्वारपाल',
    },
    summary: {
      en: 'Standing watch beside the main entrance, paired Dvarapala sculptures transition devotees from the outer courtyard into quiet inner contemplation.',
      hi: 'मुख्य प्रवेश द्वार के दोनों ओर स्थापित द्वारपाल मूर्तियाँ श्रद्धालुओं को बाह्य प्रांगण से शांत गर्भगृह की ओर ले जाती हैं।',
    },
    essay: {
      en: 'Katyuri-era sculptors endowed threshold figures with serene facial composure, rhythmic drapery folds, and symbolic attributes such as the trishula and lotus blossom. Above the doorway, stepped chaitya-arch (gavaksh) stone gables frame the entrance axis, echoed today by fresh marigold garlands hung daily by temple priests.',
      hi: 'कत्यूरी कालीन मूर्तिकारों ने द्वारपाल आकृतियों को शांत भावभंगिमा, सूक्ष्म वस्त्र-विन्यास तथा त्रिशूल व कमल जैसे पारंपरिक आयुधों से सज्जित किया। प्रवेश द्वार के ऊपर उत्कीर्ण चैत्य-तोरण (गवाक्ष) आज भी प्रतिदिन ताज़ी गेंदा मालाओं से शोभित रहते हैं।',
    },
    curatorialNote: {
      en: 'Visit the Main Jageshwar Temple doorway or try the interactive Stone Relief Rubbing activity near the courtyard stele.',
      hi: 'मुख्य जागेश्वर मंदिर के प्रवेश द्वार पर जाएँ या प्रांगण शिला पर पाषाण नक्काशी गतिविधि आज़माएँ।',
    },
    worldTarget: { x: -4.0, z: 5.2 },
  },
  {
    id: 'exhibit-epigraphy-inscriptions',
    accessionNo: 'JAG-EPI-09',
    category: 'epigraphy',
    artworkKey: 'epigraphy-tablet',
    era: { en: '7th – 14th Century CE · Sanskrit & Early Nagari', hi: '7वीं – 14वीं शताब्दी ईस्वी · संस्कृत एवं प्राचीन नागरी' },
    dimensions: 'Inscribed Pillar Slab · 118 cm × 52 cm',
    title: {
      en: 'Pilgrim & Royal Epigraphy of the Valley',
      hi: 'घाटी के प्राचीन राजवंशीय व यात्री शिलालेख',
    },
    subtitle: {
      en: 'Stone-carved records chronicling Katyuri and Chand patronage',
      hi: 'कत्यूरी और चंद शासकों के संरक्षण का विवरण देने वाले पाषाण अभिलेख',
    },
    summary: {
      en: 'Dozens of brief Sanskrit and early Nagari inscriptions carved on temple walls and pillars document centuries of Himalayan pilgrimage.',
      hi: 'मंदिर की दीवारों और स्तंभों पर उत्कीर्ण संस्कृत एवं प्राचीन नागरी लेख सदियों की हिमालयी तीर्थ परंपरा के प्रमाण हैं।',
    },
    essay: {
      en: 'Around the Mahamrityunjaya Temple and neighboring shrines, epigraphists have catalogued stone engravings bearing royal invocations, donor grants, and names of visiting ascetics. These inscriptions help scholars trace the architectural continuity of Jageshwar from early Katyuri foundations through later Chand dynasty restorations.',
      hi: 'महामृत्युंजय मंदिर और निकटवर्ती देवालयों के आसपास पुरालेख विशेषज्ञों ने राजवंशीय स्तुतियाँ, दान-पत्र और तीर्थयात्री संतों के नाम उत्कीर्ण पाए हैं। ये अभिलेख प्रारंभिक कत्यूरी निर्माण से लेकर बाद के चंद वंश के जीर्णोद्धार तक की निरंतरता को प्रमाणित करते हैं।',
    },
    curatorialNote: {
      en: 'Exact inscription translations and dating are preserved by the Archaeological Survey of India (ASI) Museum located just across the valley stream.',
      hi: 'शिलालेखों के विस्तृत पाठ और काल-निर्धारण भारतीय पुरातत्व सर्वेक्षण (ASI) के स्थानीय संग्रहालय में संरक्षित हैं।',
    },
    worldTarget: { x: -16.0, z: -2.2 },
  },
  {
    id: 'exhibit-sanctum-vessels',
    accessionNo: 'JAG-RIT-12',
    category: 'sculpture',
    artworkKey: 'sanctum-vessels',
    era: { en: 'Living Tradition · Himalayan Copper & Brass Craft', hi: 'जीवंत परंपरा · हिमालयी ताम्र एवं पीतल शिल्प' },
    dimensions: 'Ritual Ensemble · Tamta Artisans of Almora',
    title: {
      en: 'Tamta Brass Bells, Kalash & Sanctum Aarti Lamps',
      hi: 'टम्टा पीतल घंटियाँ, ताम्र कलश एवं आरती दीप',
    },
    subtitle: {
      en: 'Traditional Almora metalcraft sustaining daily temple worship',
      hi: 'दैनिक देवालय अर्चना में प्रयुक्त पारंपरिक अल्मोड़ा धातु शिल्प',
    },
    summary: {
      en: 'Hand-beaten copper vessels and resonant bronze bells crafted by Kumaon’s historic Tamta metalworkers anchor the acoustic and visual atmosphere of Jageshwar.',
      hi: 'कुमाऊँ के पारंपरिक टम्टा शिल्पियों द्वारा निर्मित हस्तनिर्मित ताम्र पात्र और मधुर कांस्य घंटियाँ जागेश्वर के आध्यात्मिक वातावरण की आत्मा हैं।',
    },
    essay: {
      en: 'Every dawn Abhishek and dusk Sandhya Aarti relies on vessels hammered from pure Himalayan copper and resonant bell-metal (kansa). Multi-tiered brass oil diyas cast warm, low-glare illumination across granite sanctum walls while bronze bells produce long, calming harmonic overtones that reverberate across the cedar valley.',
      hi: 'प्रातः अभिषेक और संध्या आरती में शुद्ध ताम्र कलश और कांस्य घंटियों का उपयोग होता है। बहु-स्तरीय पीतल के तेल दीपक ग्रेनाइट गर्भगृह को स्निग्ध आलोक प्रदान करते हैं और कांस्य घंटियों की गूँज पूरी देवदार घाटी में शांति का संचार करती है।',
    },
    curatorialNote: {
      en: 'Step inside the Main Jageshwar Garbhagriha or activate Live Maha Aarti to experience synchronized bell acoustics and golden lamp illumination.',
      hi: 'मुख्य जागेश्वर गर्भगृह में प्रवेश करें या लाइव महाआरती प्रारंभ कर घंटा-ध्वनि और दीप-प्रकाश का अनुभव करें।',
    },
    worldTarget: { x: -4.0, z: -7.8 },
  },
  {
    id: 'exhibit-valley-topography',
    accessionNo: 'JAG-GEO-05',
    category: 'architecture',
    artworkKey: 'valley-topography',
    era: { en: '1,870 m Elevation · Almora District, Uttarakhand', hi: '1,870 मीटर ऊँचाई · अल्मोड़ा जिला, उत्तराखंड' },
    dimensions: 'Sacred Courtyard Plan · 52 m × 48 m',
    title: {
      en: 'Courtyard Spatial Geometry & Sunken Kamal Kund',
      hi: 'प्रांगण वास्तु विन्यास एवं सीढ़ीदार कमल कुंड',
    },
    subtitle: {
      en: 'How 124+ clustered stone shrines harmonize with the narrow Jataganga valley',
      hi: 'संकरी जटागंगा घाटी में 124+ पाषाण देवालयों का सामंजस्यपूर्ण विन्यास',
    },
    summary: {
      en: 'Rather than a single monumental edifice, Jageshwar unfolds as a harmonious sacred village of clustered stone spires surrounding the lotus-filled stepped Kamal Kund.',
      hi: 'किसी एक विशाल भवन के बजाय जागेश्वर एक पावन देवालय-समूह के रूप में विकसित हुआ है, जहाँ अनेक शिखर सीढ़ीदार कमल कुंड के चारों ओर स्थित हैं।',
    },
    essay: {
      en: 'Bounded by a low stone coping wall on the valley floor and flanked by the gently meandering Jataganga stream—with riverside Bramhkund and the broad stepped Snan Kund on its eastern bank—the courtyard orchestrates clear stone parikrama corridors between main Mandapas, subsidiary Shakti and Surya shrines, the dedicated Havan Kund, and the foreground five-step sunken Kamal Kund. Above the northern perimeter, terraced Kumaoni stone-and-timber dwellings step gently into the wooded hillside.',
      hi: 'घाटी तल पर नीची पाषाण प्राचीर और पूर्व में बहती जटागंगा धारा (जहाँ पूर्वी तट पर बर्मकुंड और विशाल स्नान कुंड स्थित हैं) से घिरा यह प्रांगण मुख्य मंडपों, शक्ति व सूर्य देवालयों, पावन हवन कुंड तथा अग्रभाग के पाँच-सीढ़ी कमल कुंड के बीच स्पष्ट परिक्रमा मार्ग बनाता है। उत्तरी ढलान पर पारंपरिक कुमाऊँनी पर्वतीय बस्ती और देवदार वन इसकी शोभा बढ़ाते हैं।',
    },
    curatorialNote: {
      en: 'Launch Drone Camera Mode and select the Valley Panorama Orbit to view this entire sacred spatial composition from above.',
      hi: 'ड्रोन कैमरा मोड खोलें और ऊपर से संपूर्ण मंदिर समूह के वास्तु विन्यास का दर्शन करें।',
    },
    worldTarget: { x: -1.6, z: 12.6 },
  },
  {
    id: 'exhibit-deodar-botany',
    accessionNo: 'JAG-ECO-03',
    category: 'ecology',
    artworkKey: 'deodar-botany',
    era: { en: 'Sacred Grove · Darukavana Ecosystem', hi: 'पावन वन · दारुकवन पारिस्थितिकी तंत्र' },
    dimensions: 'Canopy Height · 35 m – 55 m (Cedrus deodara)',
    title: {
      en: 'Himalayan Deodar Cedar & Brahmakamal Flora',
      hi: 'हिमालयी देवदार वृक्ष एवं ब्रह्मकमल वनस्पति',
    },
    subtitle: {
      en: 'The “Timber of the Gods” shielding Jageshwar’s living heritage',
      hi: 'जागेश्वर की जीवंत विरासत की रक्षा करने वाला ‘देव-तरु’ देवदार वन',
    },
    summary: {
      en: 'Derived from Sanskrit Devadaru (“wood of the divine”), Jageshwar’s towering cedars purify the mountain air and shelter rich Himalayan biodiversity.',
      hi: 'संस्कृत शब्द ‘देवदारु’ से व्युत्पन्न जागेश्वर के गगनचुंबी देवदार वृक्ष पर्वतीय वायु को शुद्ध रखते हैं और समृद्ध हिमालयी जैव-विविधता को आश्रय देते हैं।',
    },
    essay: {
      en: 'Stretching across steep emerald valley slopes at 1,870 meters, the protected Jageshwar deodar forest regulates local humidity, softens monsoon runoff into the Jataganga stream, and perfumes the courtyard with crisp resinous cedar fragrance. In higher Uttarakhand meadows above the valley blooms the revered Brahmakamal (Saussurea obvallata), celebrated in local offerings.',
      hi: '1,870 मीटर की ऊँचाई पर हरी-भरी पर्वतीय ढलानों में फैला जागेश्वर का संरक्षित देवदार वन नमी को संतुलित रखता है, जटागंगा के जलस्रोतों को पोषित करता है और प्रांगण को मनमोहक सुगंध से भर देता है। उत्तराखंड के उच्च हिमालयी बुग्यालों में खिलने वाला ब्रह्मकमल यहाँ की आध्यात्मिक परंपरा में विशेष पूजनीय है।',
    },
    curatorialNote: {
      en: 'Stroll out the West Gate along the forest trail to rest in the Deodar Tapovan meditation circle and spot drifting cedar leaves.',
      hi: 'पश्चिमी द्वार से वन पथ पर जाएँ और देवदार तपोवन ध्यान स्थल पर शांति का अनुभव करें।',
    },
    worldTarget: { x: -34.0, z: 2.2 },
  },
];
