import { HeritageZoneId, HeritageZoneMeta } from './types';

/**
 * The 5 heritage zones organizing Jageshwar Dham's discovery points,
 * AI Darshan steps, Interactive Map filters, and bilingual lore cards.
 * Free Exploration remains unlocked across all 5 zones with zero level-gating.
 */
export const HERITAGE_ZONES: HeritageZoneMeta[] = [
  {
    id: 'ancient-jageshwar',
    order: 1,
    name: {
      en: 'Ancient Jageshwar',
      hi: 'प्राचीन जागेश्वर',
    },
    shortDesc: {
      en: 'Oldest stone Nagara shrines, Mahamrityunjaya healing tradition, Shakti cluster, and Brahmi/Sanskrit inscriptions.',
      hi: 'प्राचीनतम नागर पाषाण देवालय, महामृत्युंजय परंपरा, शक्ति देवालय समूह तथा ब्राह्मी व संस्कृत शिलालेख।',
    },
    accentHex: '#d9a45c',
    focusCoords: { x: -12.6, z: 2.2 },
  },
  {
    id: 'main-temple-complex',
    order: 2,
    name: {
      en: 'Main Temple Complex',
      hi: 'मुख्य मंदिर परिसर',
    },
    shortDesc: {
      en: 'Central courtyard of Bal Jageshwar Mahadev, Pushti Devi, Kedarnath, protective gate shrines, Kamal Kund, and Havan Kund.',
      hi: 'बाल जागेश्वर महादेव, पुष्टि देवी, केदारनाथ, द्वार रक्षक देवालय, कमल कुंड और हवन कुंड का मुख्य प्रांगण।',
    },
    accentHex: '#e6b868',
    focusCoords: { x: -4.0, z: -2.0 },
  },
  {
    id: 'dandeshwar-temple',
    order: 3,
    name: {
      en: 'Dandeshwar Temple',
      hi: 'दंडेश्वर मंदिर',
    },
    shortDesc: {
      en: 'Western forested valley approach honoring the revered Dandeshwar shrine tradition associated with Lord Shiva’s penance.',
      hi: 'पश्चिमी देवदार घाटी मार्ग जो भगवान शिव की तपश्चर्या से जुड़ी दंडेश्वर मंदिर परंपरा को समर्पित है।',
    },
    accentHex: '#c88c68',
    focusCoords: { x: -30.5, z: 2.0 },
  },
  {
    id: 'jata-ganga',
    order: 4,
    name: {
      en: 'Jata Ganga',
      hi: 'जटागंगा',
    },
    shortDesc: {
      en: 'Clear Himalayan mountain stream, red-and-white footbridge, riverside Bramhkund/Barmkund, Snan Kund, and ASI Museum.',
      hi: 'निर्मल हिमालयी जटागंगा धारा, लाल-श्वेत सेतु, तटवर्ती बर्मकुंड/ब्रह्मकुंड, स्नान कुंड व ASI संग्रहालय।',
    },
    accentHex: '#5caab8',
    focusCoords: { x: 47.0, z: 10.5 },
  },
  {
    id: 'deodar-forest',
    order: 5,
    name: {
      en: 'Deodar Forest',
      hi: 'देवदार वन',
    },
    shortDesc: {
      en: 'Ancient cedar grove known in Puranic lore as Darukavana—home to Saptarishi penance traditions and valley stillness.',
      hi: 'पुराणों में ‘दारुकावन’ के रूप में वर्णित प्राचीन देवदार वन—सप्तर्षि तपश्चर्या और शांत हिमालयी तपोभूमि।',
    },
    accentHex: '#6ab07c',
    focusCoords: { x: -41.5, z: 2.0 },
  },
];

export const HERITAGE_ZONE_MAP: Record<HeritageZoneId, HeritageZoneMeta> = HERITAGE_ZONES.reduce(
  (acc, zone) => {
    acc[zone.id] = zone;
    return acc;
  },
  {} as Record<HeritageZoneId, HeritageZoneMeta>
);
