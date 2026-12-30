import { BilingualText } from './types';

export interface RiddleClue {
  id: string;
  order: number;
  target: { x: number; z: number; radius: number };
  title: BilingualText;
  clue: BilingualText;
  hint: BilingualText;
  solvedNote: BilingualText;
}

/**
 * 5 sequential bilingual poetic clues for the Kumaoni Riddle Trail exploration mode.
 * Coordinates align with clear walkable landmarks across Jageshwar valley.
 */
export const KUMAONI_RIDDLES: RiddleClue[] = [
  {
    id: 'riddle_1',
    order: 1,
    target: { x: -8.6, z: 18.8, radius: 4.8 },
    title: {
      en: 'Clue I · The Written Threshold',
      hi: 'संकेत १ · लिखित इतिहास का द्वार',
    },
    clue: {
      en: 'Step past the southern stone arch where cedar shadows fall, and seek the sheltered wooden tablet that remembers seven centuries of craft.',
      hi: 'दक्षिण पाषाण द्वार से भीतर आएँ जहाँ देवदार की छाया पड़ती है, और उस काष्ठ पट्टिका को खोजें जो सदियों की शिल्प स्मृति सहेजे है।',
    },
    hint: {
      en: 'Look just west of the main courtyard entry lane.',
      hi: 'मुख्य प्रांगण मार्ग के ठीक पश्चिम की ओर देखें।',
    },
    solvedNote: {
      en: 'You found the Heritage Info Pavilion — the gateway to Kumaoni temple history.',
      hi: 'आपने विरासत सूचना पट्ट खोज लिया — कुमाऊँनी मंदिर इतिहास का प्रवेश द्वार।',
    },
  },
  {
    id: 'riddle_2',
    order: 2,
    target: { x: 2.6, z: 12.6, radius: 6.2 },
    title: {
      en: 'Clue II · The Still Mirror of Stone',
      hi: 'संकेत २ · पाषाण का शांत दर्पण',
    },
    clue: {
      en: 'Four stepped walls hold Himalayan spring water still as glass; carved stone pours quietly into its square embrace.',
      hi: 'चार सीढ़ीदार पाषाण दीवारों में हिमालयी जल दर्पण-सा शांत है; जहाँ नक्काशीदार धारा चुपचाप गिरती है।',
    },
    hint: {
      en: 'Look in the foreground of the lower courtyard where five stone steps descend to calm spring water.',
      hi: 'निचले प्रांगण के अग्रभाग में देखें जहाँ पाँच पाषाण सीढ़ियाँ शांत झरने के जल तक उतरती हैं।',
    },
    solvedNote: {
      en: 'You reached Kamal Kund, where blooming lotuses drift across the mirror of Himalayan water.',
      hi: 'आप कमल कुंड पर पहुँच गए, जहाँ शांत हिमालयी जल पर कोमल कमल पुष्प खिले हैं।',
    },
  },
  {
    id: 'riddle_3',
    order: 3,
    target: { x: -4.0, z: -9.0, radius: 4.2 },
    title: {
      en: 'Clue III · Where Twin Flames Keep Watch',
      hi: 'संकेत ३ · जहाँ दो दीपक जागते हैं',
    },
    clue: {
      en: 'Pass between two silent stone guardians and beneath the hipped hall roof until twin brass flames warm the innermost stone chamber.',
      hi: 'दो मौन पाषाण द्वारपालों के बीच से मंडप के भीतर जाएँ, जहाँ दो पीतल दीप अंतरतम गर्भगृह को उजाला देते हैं।',
    },
    hint: {
      en: 'Enter the central-left Main Hall and walk straight north into the Inner Sanctum.',
      hi: 'केंद्रीय-बाएँ मुख्य मंडप में प्रवेश करें और सीधे उत्तर में गर्भगृह तक जाएँ।',
    },
    solvedNote: {
      en: 'You entered the Garbhagriha — heart of silence and warm oil-lamp light.',
      hi: 'आपने गर्भगृह में प्रवेश किया — मौन और स्निग्ध दीप-प्रकाश का केंद्र।',
    },
  },
  {
    id: 'riddle_4',
    order: 4,
    target: { x: -12.6, z: -6.8, radius: 6.6 },
    title: {
      en: 'Clue IV · The Saffron Pennant in the Wind',
      hi: 'संकेत ४ · पवन में लहराती केसरिया ध्वजा',
    },
    clue: {
      en: 'Look northwest where stacked stone courses rise toward the ribbed crown, and a saffron cloth whispers to the mountain breeze.',
      hi: 'उत्तर-पश्चिम की ओर देखें जहाँ पाषाण स्तर आमलक शिखर तक उठते हैं और केसरिया ध्वज पर्वतीय हवा में लहराता है।',
    },
    hint: {
      en: 'Stand near the tall temple on the northwest side of the courtyard.',
      hi: 'प्रांगण के उत्तर-पश्चिम में स्थित ऊँचे शिखर मंदिर के पास खड़े हों।',
    },
    solvedNote: {
      en: 'You discovered the Tall Shikhara Temple crowned with its ribbed amalaka and saffron pennant.',
      hi: 'आपने आमलक शिखर और केसरिया ध्वज से सुशोभित ऊँचे नागर मंदिर को खोजा।',
    },
  },
  {
    id: 'riddle_5',
    order: 5,
    target: { x: 37.5, z: 0, radius: 7.2 },
    title: {
      en: 'Clue V · Crimson Rails Over Singing Water',
      hi: 'संकेत ५ · कलकल धारा पर लाल-श्वेत सेतु',
    },
    clue: {
      en: 'Leave through the eastern gate where red and white rails arch above clear mountain waters and swimming silver fish.',
      hi: 'पूर्वी द्वार से बाहर निकलें जहाँ लाल और श्वेत रेलिंग स्वच्छ पर्वतीय जलधारा और तैरती मछलियों के ऊपर से गुजरती है।',
    },
    hint: {
      en: 'Walk out the East Gate onto the Jataganga footbridge.',
      hi: 'पूर्वी द्वार से जटागंगा पैदल सेतु पर जाएँ।',
    },
    solvedNote: {
      en: 'You completed the Kumaoni Riddle Trail above the flowing Jataganga stream!',
      hi: 'आपने बहती जटागंगा धारा के ऊपर कुमाऊँनी पहेली यात्रा पूर्ण कर ली!',
    },
  },
];
