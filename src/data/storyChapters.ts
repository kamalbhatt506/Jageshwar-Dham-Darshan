import { StoryChapter } from './upgradeTypes';

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    id: 'story-ch-1',
    number: 1,
    title: {
      en: 'Chapter I · The Cedar Threshold',
      hi: 'अध्याय १ · देवदार घाटी का प्रवेश द्वार',
    },
    subtitle: {
      en: 'Darukavana · 1,870 Meters in the Kumaon Himalayas',
      hi: 'दारुकवन · कुमाऊँ हिमालय में 1,870 मीटर की ऊँचाई',
    },
    narration: {
      en: 'High in the serene Almora hills, towering Himalayan deodar cedars part gently to reveal a timeless stone sanctuary. For over twelve centuries, travelers have paused at the southern stone threshold to let the fragrance of cedar resin and the clear call of bronze bells quiet the mind.',
      hi: 'अल्मोड़ा की शांत पहाड़ियों में ऊँचे हिमालयी देवदार वृक्षों के मध्य एक कालजयी पाषाण तीर्थ प्रकट होता है। बारह सदियों से अधिक समय से यात्री दक्षिण पाषाण द्वार पर ठहरकर देवदार की सुगंध और कांस्य घंटियों के मधुर स्वर में मन को शांत करते आए हैं।',
    },
    reflection: {
      en: 'Ring the courtyard bell to announce your arrival in the valley.',
      hi: 'घाटी में अपने आगमन पर मंदिर की घंटी बजाएँ।',
    },
    timeOfDay: 'morning',
    weather: 'mist',
    cameraStart: [0.8, 7.2, 34.0],
    cameraEnd: [-2.2, 4.4, 20.5],
    lookAt: [-2.0, 2.8, 0.0],
    durationSec: 16,
    interactiveCue: {
      kind: 'bell',
      label: { en: 'Ring Entrance Bell', hi: 'प्रवेश घंटी बजाएँ' },
    },
  },
  {
    id: 'story-ch-2',
    number: 2,
    title: {
      en: 'Chapter II · Spires of the Katyuri Masters',
      hi: 'अध्याय २ · कत्यूरी शिल्पियों के शिखर',
    },
    subtitle: {
      en: 'Mahamrityunjaya & the Clustered Nagara Skyline',
      hi: 'महामृत्युंजय एवं नागर देवालय समूह',
    },
    narration: {
      en: 'Between the 7th and 14th centuries CE, Katyuri and Chand artisans shaped local granite into over a hundred harmonious Nagara shrines. Notice the stepped horizontal stone bands, carved chaitya arches, and weathered teal-blue timber canopies crowning the Mahamrityunjaya and Kedarnath towers.',
      hi: '7वीं से 14वीं शताब्दी ईस्वी के मध्य कत्यूरी और चंद शिल्पियों ने स्थानीय ग्रेनाइट से सौ से अधिक नागर देवालय गढ़े। महामृत्युंजय और केदारनाथ शिखरों की क्षैतिज पाषाण पट्टियों, चैत्य-तोरणों और सुरक्षात्मक छतरियों की अद्भुत कारीगरी निहारें।',
    },
    reflection: {
      en: 'Sound the sacred Shankh across the stone spires.',
      hi: 'पाषाण शिखरों के मध्य पावन शंखनाद करें।',
    },
    timeOfDay: 'day',
    weather: 'clear',
    cameraStart: [-20.0, 9.5, 9.0],
    cameraEnd: [-5.0, 8.8, 7.5],
    lookAt: [-12.6, 5.2, -6.8],
    durationSec: 18,
    interactiveCue: {
      kind: 'shankh',
      label: { en: 'Sound Conch (Shankh)', hi: 'शंखनाद करें' },
    },
  },
  {
    id: 'story-ch-3',
    number: 3,
    title: {
      en: 'Chapter III · Heart of Bal Jageshwar',
      hi: 'अध्याय ३ · बाल जागेश्वर का गर्भगृह',
    },
    subtitle: {
      en: 'The Central Mandapa, Dvarapalas & Warm-Lit Sanctum',
      hi: 'मुख्य मंडप, द्वारपाल एवं दीप-आलोकित गर्भगृह',
    },
    narration: {
      en: 'Past the seated stone Nandi and garlanded Dvarapala guardians lies the heart of the complex: the Jageshwar Mahadev Mandapa and inner Garbhagriha. Inside, oil diyas glow warmly against weathered stone walls, illuminating Lord Shiva revered here in the youthful Bal Jageshwar tradition.',
      hi: 'विराजमान पाषाण नंदी और पुष्पमाला से सज्जित द्वारपालों से आगे इस तीर्थ का हृदय—श्री जागेश्वर महादेव मंडप और गर्भगृह स्थित है। भीतर तेल के दीपक प्राचीन पाषाण दीवारों पर स्निग्ध आलोक फैलाते हैं, जहाँ भगवान शिव बाल जागेश्वर रूप में पूजित हैं।',
    },
    reflection: {
      en: 'Enter the sacred sanctum moment or shower marigold petals.',
      hi: 'गर्भगृह में पुष्प अर्पित करें और आरती का अनुभव लें।',
    },
    timeOfDay: 'morning',
    weather: 'clear',
    cameraStart: [-4.0, 3.2, 8.2],
    cameraEnd: [-4.0, 2.05, -5.6],
    lookAt: [-4.0, 1.35, -10.3],
    durationSec: 18,
    interactiveCue: {
      kind: 'aarti',
      label: { en: 'Offer Sanctum Flowers', hi: 'पुष्प अर्पित करें' },
    },
  },
  {
    id: 'story-ch-4',
    number: 4,
    title: {
      en: 'Chapter IV · Waters of Kamal Kund & Jataganga',
      hi: 'अध्याय ४ · कमल कुंड एवं जटागंगा की जलधारा',
    },
    subtitle: {
      en: 'Blooming Lotuses, Mountain Springs & Deepdaan Reflections',
      hi: 'खिलते कमल, पर्वतीय झरने और दीपदान का शांत प्रतिबिंब',
    },
    narration: {
      en: 'Water frames every footstep at Jageshwar. Inside the foreground courtyard, five stone steps descend into the lotus-filled reflective mirror of Kamal Kund; just outside the East Gate, the clear Jataganga stream glides past riverside Bramhkund and the broad stepped Snan Kund.',
      hi: 'जागेश्वर में जल हर पग पर शांति का साथी है। अग्रभाग प्रांगण में पाँच पाषाण सीढ़ियाँ खिलते कमलों से सुशोभित कमल कुंड तक उतरती हैं, और पूर्वी द्वार के बाहर निर्मल जटागंगा धारा बर्मकुंड व विशाल स्नान कुंड के समीप बहती है।',
    },
    reflection: {
      en: 'Release a floating clay diya among the lotuses of Kamal Kund.',
      hi: 'कमल कुंड के शांत जल में कमलों के बीच मिट्टी का दीपक प्रवाहित करें।',
    },
    timeOfDay: 'day',
    weather: 'clear',
    cameraStart: [-3.2, 4.8, 17.5],
    cameraEnd: [8.8, 4.2, 16.4],
    lookAt: [2.6, -0.4, 12.6],
    durationSec: 16,
    interactiveCue: {
      kind: 'diya',
      label: { en: 'Float Clay Diya', hi: 'जल में दीप प्रवाहित करें' },
    },
  },
  {
    id: 'story-ch-5',
    number: 5,
    title: {
      en: 'Chapter V · Sandhya Aarti Over the Valley',
      hi: 'अध्याय ५ · घाटी में संध्या आरती की आभा',
    },
    subtitle: {
      en: 'Amber Twilight, Temple Bells & Himalayan Stillness',
      hi: 'स्वर्णिम गोधूलि, मंदिर घंटियाँ एवं हिमालयी शांति',
    },
    narration: {
      en: 'As alpine dusk settles across the terraced hillside settlement and deodar ridges, courtyard lamps awaken in warm amber glow. Pilgrims gather in stillness while temple bells, conch tones, and devotional Aarti melodies drift gently upward into the Himalayan night.',
      hi: 'जैसे ही पर्वतीय ढलान की कुमाऊँनी बस्ती और देवदार शिखरों पर गोधूलि उतरती है, प्रांगण के दीप स्वर्णिम आभा में जाग उठते हैं। श्रद्धालु शांत भाव से एकत्र होते हैं और मंदिर की घंटियाँ, शंखनाद व आरती स्वर हिमालयी आकाश में विलीन हो जाते हैं।',
    },
    reflection: {
      en: 'Your guided story completes — stay for Live Maha Aarti or continue exploring freely.',
      hi: 'आपकी कथा यात्रा पूर्ण हुई — अब लाइव महाआरती देखें या स्वतंत्र भ्रमण जारी रखें।',
    },
    timeOfDay: 'evening',
    weather: 'clear',
    cameraStart: [16.5, 11.2, 22.0],
    cameraEnd: [-14.0, 12.8, 23.5],
    lookAt: [0.5, 3.2, -4.0],
    durationSec: 20,
    interactiveCue: {
      kind: 'bell',
      label: { en: 'Ring Sandhya Bell', hi: 'संध्या घंटी बजाएँ' },
    },
  },
];
