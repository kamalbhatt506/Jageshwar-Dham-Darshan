import { PhotoChallenge } from './upgradeTypes';

export const PHOTO_CHALLENGES: PhotoChallenge[] = [
  {
    id: 'photo-main-mandapa',
    order: 1,
    title: {
      en: 'Threshold of Bal Jageshwar',
      hi: 'बाल जागेश्वर का पावन द्वार',
    },
    objective: {
      en: 'Frame the Main Jageshwar Temple Mandapa doorway, brass bell frame, and Dvarapala guardians from the central courtyard.',
      hi: 'केंद्रीय प्रांगण से मुख्य जागेश्वर मंदिर के मंडप द्वार, पीतल घंटी और द्वारपालों का स्पष्ट चित्र लें।',
    },
    hint: {
      en: 'Stand near the seated Nandi looking north toward the central-left dark slate Mandapa.',
      hi: 'विराजमान नंदी के पास खड़े होकर उत्तर की ओर मुख्य मंडप की तरफ कैमरा केंद्रित करें।',
    },
    targetPos: { x: -4.0, y: 2.2, z: -2.0 },
    maxDistance: 24,
    minAlignmentDot: 0.72,
  },
  {
    id: 'photo-sunken-kund',
    order: 2,
    title: {
      en: 'Lotuses of Kamal Kund',
      hi: 'कमल कुंड का शांत दर्पण',
    },
    objective: {
      en: 'Capture the five-step sunken square Kamal Kund with its blooming lotus blossoms and reflective spring water.',
      hi: 'पाँच सीढ़ियों वाले कमल कुंड, उसके खिलते कमलों और शांत दर्पण-समान जल का चित्र लें।',
    },
    hint: {
      en: 'Stand beside the foreground Kamal Kund and angle your view slightly downward across the stone steps and floating lotuses.',
      hi: 'निचले प्रांगण में सीढ़ीदार कमल कुंड के किनारे खड़े होकर जल, कमलों और सीढ़ियों को फ्रेम में लें।',
    },
    targetPos: { x: 2.6, y: -0.6, z: 12.6 },
    maxDistance: 18,
    minAlignmentDot: 0.68,
  },
  {
    id: 'photo-mahamrityunjaya-spire',
    order: 3,
    title: {
      en: 'Ancient Nagara Shikhara',
      hi: 'प्राचीन नागर शिखर सौंदर्य',
    },
    objective: {
      en: 'Photograph the towering Mahamrityunjaya Temple stone shikhara and its weathered teal-blue railed canopy.',
      hi: 'ऊँचे महामृत्युंजय मंदिर के पाषाण शिखर और उसकी सुरक्षात्मक छतरी का चित्र लें।',
    },
    hint: {
      en: 'Look northwest from the open courtyard plaza so the full ribbed amalaka crown fits in frame.',
      hi: 'खुले प्रांगण से उत्तर-पश्चिम की ओर देखें ताकि संपूर्ण शिखर और आमलक फ्रेम में आ जाए।',
    },
    targetPos: { x: -12.6, y: 6.5, z: -6.8 },
    maxDistance: 28,
    minAlignmentDot: 0.7,
  },
  {
    id: 'photo-right-terracotta-mast',
    order: 4,
    title: {
      en: 'Spires & Sacred Mast',
      hi: 'शिखर और ऊँचा धर्म-स्तंभ',
    },
    objective: {
      en: 'Compose the warm ochre-terracotta Right Mandapa, tall white flagpole mast, and Kedarnath shikhara together.',
      hi: 'दाहिने गेरुआ मंडप, ऊँचे श्वेत ध्वज-स्तंभ और केदारनाथ शिखर को एक साथ फ्रेम में लें।',
    },
    hint: {
      en: 'Position yourself near the center courtyard facing northeast.',
      hi: 'केंद्रीय प्रांगण के पास खड़े होकर उत्तर-पूर्व की दिशा में कैमरा रखें।',
    },
    targetPos: { x: 11.4, y: 5.2, z: -3.5 },
    maxDistance: 28,
    minAlignmentDot: 0.68,
  },
  {
    id: 'photo-jataganga-bridge',
    order: 5,
    title: {
      en: 'Crimson Rails of Jataganga',
      hi: 'जटागंगा का लाल-श्वेत सेतु',
    },
    objective: {
      en: 'Capture the red-and-white railed footbridge arching over the flowing Jataganga mountain stream.',
      hi: 'बहती जटागंगा धारा के ऊपर बने लाल-श्वेत रेलिंग वाले पैदल सेतु का चित्र लें।',
    },
    hint: {
      en: 'Walk out the East Gate toward the stream bank and frame the footbridge.',
      hi: 'पूर्वी द्वार से बाहर जटागंगा तट की ओर जाएँ और सेतु को फ्रेम करें।',
    },
    targetPos: { x: 37.0, y: 1.4, z: 0.0 },
    maxDistance: 26,
    minAlignmentDot: 0.66,
  },
  {
    id: 'photo-aerial-valley',
    order: 6,
    title: {
      en: 'Himalayan Valley from Above',
      hi: 'आकाश से जागेश्वर घाटी दर्शन',
    },
    objective: {
      en: 'Switch to Drone Camera Mode and photograph the entire Jageshwar temple cluster nestled in the deodar valley.',
      hi: 'ड्रोन कैमरा मोड सक्रिय करें और देवदार घाटी में बसे संपूर्ण जागेश्वर मंदिर समूह का विहंगम चित्र लें।',
    },
    hint: {
      en: 'Open Drone Camera from the Explore+ menu, ascend above the roofs, and tap Capture.',
      hi: 'Explore+ मेनू से ड्रोन कैमरा खोलें, शिखरों से ऊपर उठें और फ़ोटो कैप्चर करें।',
    },
    targetPos: { x: 0.0, y: 3.5, z: -3.5 },
    maxDistance: 68,
    minAlignmentDot: 0.58,
    requiresDrone: true,
  },
];
