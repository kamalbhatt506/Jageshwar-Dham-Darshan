import { QuizQuestion } from './types';

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q1-complex-scale',
    question: {
      en: 'Roughly how many stone temples make up the Jageshwar Dham complex in Almora district, and across which main period were they built?',
      hi: 'अल्मोड़ा जिले में स्थित जागेश्वर धाम समूह में मोटे तौर पर कितने पाषाण मंदिर हैं और वे मुख्यतः किस कालखंड में निर्मित हुए?',
    },
    options: [
      {
        en: 'Roughly 124–125+ Nagara stone temples, mainly 7th–14th century CE (Katyuri & Chand patronage)',
        hi: 'लगभग 124–125+ नागर पाषाण मंदिर, मुख्यतः 7वीं–14वीं शताब्दी ईस्वी (कत्यूरी व चंद संरक्षण)',
      },
      {
        en: 'Only 5 marble temples built in the 19th century CE',
        hi: '19वीं शताब्दी में निर्मित केवल 5 संगमरमर के मंदिर',
      },
      {
        en: '20 brick structures built in the 3rd century BCE',
        hi: 'तीसरी शताब्दी ईसा पूर्व में निर्मित 20 ईंट के भवन',
      },
      {
        en: 'A single wooden hall built in the 18th century CE',
        hi: '18वीं शताब्दी में निर्मित एकमात्र काष्ठ भवन',
      },
    ],
    correctIndex: 0,
    explanation: {
      en: 'The ASI-protected Jageshwar Dham complex comprises roughly 124–125+ North Indian Nagara stone temples built primarily between the 7th and 14th centuries CE under Katyuri and Chand patronage (verifiable via official ASI records).',
      hi: 'ASI संरक्षित जागेश्वर धाम समूह में लगभग 124–125+ उत्तर भारतीय नागर पाषाण मंदिर हैं, जिनका निर्माण मुख्यतः 7वीं से 14वीं शताब्दी ईस्वी के मध्य कत्यूरी एवं चंद संरक्षण में हुआ (आधिकारिक ASI अभिलेखों से सत्यापनीय)।',
    },
  },
  {
    id: 'q2-mahamrityunjaya',
    question: {
      en: 'Which temple in the Jageshwar complex is widely regarded as the oldest and foremost shrine, also noted for ancient Brahmi and Sanskrit inscriptions?',
      hi: 'जागेश्वर परिसर का कौन-सा मंदिर प्राचीनतम एवं प्रमुख देवालय माना जाता है, जो प्राचीन ब्राह्मी व संस्कृत शिलालेखों के लिए भी प्रसिद्ध है?',
    },
    options: [
      { en: 'Mahamrityunjaya Temple', hi: 'महामृत्युंजय मंदिर' },
      { en: 'Konark Sun Temple', hi: 'कोणार्क सूर्य मंदिर' },
      { en: 'Brihadeeswarar Temple', hi: 'बृहदीश्वर मंदिर' },
      { en: 'Meenakshi Temple', hi: 'मीनाक्षी मंदिर' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'The Mahamrityunjaya Temple is considered the oldest and foremost monument in the Jageshwar group, celebrated for its healing tradition, eye-shaped Shivling mark lore, and ancient Brahmi and Sanskrit stone inscriptions.',
      hi: 'महामृत्युंजय मंदिर जागेश्वर समूह का सबसे प्राचीन एवं प्रमुख मंदिर माना जाता है, जो महामृत्युंजय परंपरा, शिवलिंग पर नेत्र-सदृश चिह्न की मान्यता और प्राचीन ब्राह्मी व संस्कृत शिलालेखों के लिए प्रसिद्ध है।',
    },
  },
  {
    id: 'q3-jageshwar-form',
    question: {
      en: 'In which youthful form is Lord Shiva revered inside the central Jageshwar Mahadev temple, which local tradition also associates with Nagesh Jyotirlinga?',
      hi: 'मुख्य जागेश्वर महादेव मंदिर में भगवान शिव की आराधना किस स्वरूप में की जाती है, जिसे स्थानीय परंपरा नागेश ज्योतिर्लिंग से भी जोड़ती है?',
    },
    options: [
      { en: 'Bal Jageshwar (linked with Swayambhu & Ardhanarishwara traditions)', hi: 'बाल जागेश्वर (स्वयंभू एवं अर्धनारीश्वर परंपरा से संबद्ध)' },
      { en: 'Badrinarayan Viswaroopa', hi: 'बद्रीनारायण विश्वरूप' },
      { en: 'Ranganatha reclining form', hi: 'रंगनाथ शयन स्वरूप' },
      { en: 'Jagannath chariot form', hi: 'जगन्नाथ रथ स्वरूप' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Inside the central Garbhagriha, Lord Shiva is venerated as Bal Jageshwar with Swayambhu and Ardhanarishwara traditions, while local lore identifies it with Nagesh Jyotirlinga alongside differing pan-Indian views.',
      hi: 'मुख्य गर्भगृह में भगवान शिव की पूजा बाल जागेश्वर रूप में की जाती है; क्षेत्रीय आस्था इसे नागेश ज्योतिर्लिंग मानती है, जबकि अन्य भारतीय परंपराओं में भिन्न मत भी प्रचलित हैं।',
    },
  },
  {
    id: 'q4-shakti-celestial',
    question: {
      en: 'Which group of Shakti and celestial shrines stands alongside the Shiva temples inside the Jageshwar courtyard?',
      hi: 'जागेश्वर प्रांगण में शिव मंदिरों के साथ किन शक्ति एवं ग्रह देवालयों के दर्शन होते हैं?',
    },
    options: [
      {
        en: 'Pushti Devi, Navdurga, Chandi-ka, Navagraha & Surya Temples',
        hi: 'पुष्टि देवी, नवदुर्गा, चंडिका, नवग्रह एवं सूर्य मंदिर',
      },
      { en: 'Only Buddhist stupas', hi: 'केवल बौद्ध स्तूप' },
      { en: 'Coastal lighthouse towers', hi: 'तटीय प्रकाशस्तंभ' },
      { en: 'Mughal garden pavilions', hi: 'मुगल उद्यान मंडप' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Alongside Jageshwar Mahadev, Mahamrityunjaya, and Kedarnath, the courtyard houses revered shrines to Pushti Devi (Pushti Mata), Navdurga, Chandi-ka, Navagraha, and Surya—plus protective Batuk Bhairav and Hanuman shrines near the entrance.',
      hi: 'जागेश्वर महादेव, महामृत्युंजय और केदारनाथ के साथ प्रांगण में पुष्टि देवी, नवदुर्गा, चंडिका, नवग्रह और सूर्य मंदिर तथा प्रवेश द्वार पर बटुक भैरव व हनुमान मंदिर स्थित हैं।',
    },
  },
  {
    id: 'q5-stream-forest',
    question: {
      en: 'Which clear mountain stream and towering evergreen forest frame the Jageshwar valley beside Kamal Kund and riverside Bramhkund?',
      hi: 'कमल कुंड और नदी तट बर्मकुंड के समीप कौन-सी निर्मल पर्वतीय धारा और ऊँचे सदाबहार वन जागेश्वर घाटी को घेरते हैं?',
    },
    options: [
      { en: 'Jataganga stream & Himalayan Deodar (Cedrus deodara) forest', hi: 'जटागंगा धारा एवं हिमालयी देवदार वन' },
      { en: 'Narmada river & coastal mangroves', hi: 'नर्मदा नदी एवं तटीय मैंग्रोव' },
      { en: 'Kaveri river & desert palms', hi: 'कावेरी नदी एवं मरुस्थलीय खजूर' },
      { en: 'Godavari river & bamboo marshes', hi: 'गोदावरी नदी एवं बाँस दलदल' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'The Jataganga mountain stream flows right past the eastern stone boundary beneath towering Himalayan deodar trees, keeping the narrow valley cool and serene (with limited winter sunlight hours).',
      hi: 'जटागंगा पर्वतीय धारा ऊँचे हिमालयी देवदार वृक्षों के नीचे पूर्वी सीमा के पास से बहती है, जिससे यह संकरी घाटी सदैव शीतल और शांत रहती है।',
    },
  },
  {
    id: 'q6-asi-museum',
    question: {
      en: 'Which heritage institution protects the Jageshwar temples and maintains the nearby Archaeological Museum preserving ancient sculptures and inscriptions?',
      hi: 'जागेश्वर मंदिर समूह का संरक्षण तथा प्राचीन मूर्तियों व शिलालेखों के निकटवर्ती पुरातत्व संग्रहालय की देखरेख कौन-सी संस्था करती है?',
    },
    options: [
      { en: 'Archaeological Survey of India (ASI)', hi: 'भारतीय पुरातत्व सर्वेक्षण (ASI)' },
      { en: 'Maritime Shipping Corporation', hi: 'समुद्री नौवहन निगम' },
      { en: 'Antarctic Polar Commission', hi: 'अंटार्कटिक ध्रुवीय आयोग' },
      { en: 'National Highway Authority', hi: 'राष्ट्रीय राजमार्ग प्राधिकरण' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'The Archaeological Survey of India (ASI) protects the Jageshwar temple complex and operates the nearby ASI Archaeological Museum preserving sculptures and inscriptions from the site.',
      hi: 'भारतीय पुरातत्व सर्वेक्षण (ASI) जागेश्वर मंदिर समूह का संरक्षण करता है तथा निकटवर्ती ASI पुरातत्व संग्रहालय में प्राचीन मूर्तियों और शिलालेखों को सहेजता है।',
    },
  },
  {
    id: 'q7-darukavana-lore',
    question: {
      en: 'Optional Lore Question: In Puranic traditions (Skanda & Linga Puranas), what sacred forest name is associated with Jageshwar’s deodar valley and Saptarishi penance?',
      hi: 'वैकल्पिक कथा प्रश्न: स्कंद एवं लिंग पुराण की परंपराओं में जागेश्वर की देवदार घाटी और सप्तर्षि तपश्चर्या को किस पावन वन नाम से जोड़ा जाता है?',
    },
    options: [
      { en: 'Darukavana (Sacred Cedar Forest)', hi: 'दारुकावन (पावन देवदार वन)' },
      { en: 'Sundarban Delta', hi: 'सुंदरबन डेल्टा' },
      { en: 'Thar Oasis Grove', hi: 'थार मरु उद्यान' },
      { en: 'Silent Coral Reef', hi: 'प्रवाल वन' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Traditional Puranic lore remembers Jageshwar’s deodar grove (Devadaru — “Timber of the Gods”) as Darukavana, where the Saptarishis practiced peaceful tapasya. Always verify historical specifics via official ASI records.',
      hi: 'पौराणिक परंपराओं में जागेश्वर के देवदार वन (देवदारु) को दारुकावन के रूप में स्मरण किया जाता है, जहाँ सप्तर्षियों ने शांत तपश्चर्या की। ऐतिहासिक विवरण आधिकारिक ASI अभिलेखों से सत्यापित करें।',
    },
  },
  {
    id: 'q8-dandeshwar-symbolism',
    question: {
      en: 'Optional Lore Question: What does the name “Dandeshwar” (on the western valley approach) symbolically echo in local Shiva tradition?',
      hi: 'वैकल्पिक कथा प्रश्न: पश्चिमी घाटी मार्ग से जुड़े ‘दंडेश्वर’ नाम का स्थानीय शिव परंपरा में क्या प्रतीकात्मक अर्थ है?',
    },
    options: [
      { en: 'The ascetic staff (danda) symbolizing discipline and humility', hi: 'तपस्वी दंड — अनुशासन एवं विनम्रता का प्रतीक' },
      { en: 'A golden royal throne', hi: 'स्वर्ण राजसिंहासन' },
      { en: 'An ocean compass', hi: 'समुद्री दिशा सूचक' },
      { en: 'A harvest festival drum', hi: 'फसल उत्सव ढोल' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Dandeshwar Temple tradition echoes Lord Shiva’s humble mendicant staff (danda), reminding devotees that calm restraint and humility anchor the spiritual path.',
      hi: 'दंडेश्वर परंपरा भगवान शिव के विनम्र तपस्वी दंड का स्मरण कराती है, जो संयम, अनुशासन और विनम्रता के मार्ग का प्रतीक है।',
    },
  },
  {
    id: 'q9-ardhanarishwara-shankara',
    question: {
      en: 'Optional Lore Question: Which two traditions are remembered alongside Bal Jageshwar in local lore of the main sanctum?',
      hi: 'वैकल्पिक कथा प्रश्न: मुख्य गर्भगृह की स्थानीय परंपरा में बाल जागेश्वर के साथ किन दो भावों/परंपराओं का स्मरण किया जाता है?',
    },
    options: [
      {
        en: 'Swayambhu/Ardhanarishwara symbolism & Adi Shankaracharya’s pilgrimage lore',
        hi: 'स्वयंभू / अर्धनारीश्वर प्रतीक एवं आदि शंकराचार्य यात्रा परंपरा',
      },
      { en: 'Solar eclipse navigation charts', hi: 'सूर्य ग्रहण नौकायन मानचित्र' },
      { en: 'Maritime spice trade treaties', hi: 'समुद्री मसाला व्यापार संधि' },
      { en: 'Desert fortress architecture', hi: 'मरुस्थलीय दुर्ग स्थापत्य' },
    ],
    correctIndex: 0,
    explanation: {
      en: 'Local devotional beliefs honor Bal Jageshwar with Swayambhu and Ardhanarishwara symbolism, recall Adi Shankaracharya’s Himalayan revival visit, and identify it regionally with Nagesh Jyotirlinga while noting differing pan-Indian views.',
      hi: 'स्थानीय आस्था बाल जागेश्वर को स्वयंभू और अर्धनारीश्वर भाव से जोड़ती है, आदि शंकराचार्य की यात्रा को स्मरण करती है, और अन्य भारतीय मतों का सम्मान करते हुए इसे नागेश ज्योतिर्लिंग मानती है।',
    },
  },
];
