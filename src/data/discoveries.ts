import { DiscoveryPoint } from './types';

/**
 * Authentic Jageshwar Dham heritage route organized across the 5 heritage zones:
 * - Ancient Jageshwar (प्राचीन जागेश्वर)
 * - Main Temple Complex (मुख्य मंदिर परिसर)
 * - Dandeshwar Temple (दंडेश्वर मंदिर)
 * - Jata Ganga (जटागंगा)
 * - Deodar Forest (देवदार वन)
 *
 * Includes complete bilingual (English & Hindi) heritage, architectural,
 * and "Lore & Beliefs / कथा और मान्यताएं" cards. Free Exploration stays
 * unlocked across all 5 zones with zero level-gating.
 */
export const DISCOVERY_POINTS: DiscoveryPoint[] = [
  {
    id: 'south-entrance-bhairav',
    order: 1,
    zoneId: 'main-temple-complex',
    position: { x: 0, y: 0, z: 21.8 },
    radius: 4.5,
    cameraLookAt: { x: 1.6, y: 1.6, z: 12.6 },
    darshanCue: 'bell',
    category: {
      en: '01 · Arrival & Protective Shrines',
      hi: '०१ · प्रवेश द्वार एवं रक्षक देवालय',
    },
    title: {
      en: 'South Entrance & Batuk Bhairav / Hanuman Shrines',
      hi: 'दक्षिण प्रवेश द्वार एवं बटुक भैरव / हनुमान मंदिर',
    },
    shortDesc: {
      en: 'Southern stone threshold flanked by protective Batuk Bhairav and Hanuman shrines beneath towering deodars.',
      hi: 'ऊँचे देवदार वृक्षों के नीचे स्थित दक्षिण प्रवेश द्वार, जिसके समीप रक्षक बटुक भैरव और हनुमान मंदिर हैं।',
    },
    body: {
      en: 'Pilgrims enter the serene stone-paved enclosure of Jageshwar Dham (Almora district, Uttarakhand) from the southern gateway, pausing first at the protective Batuk Bhairav and Hanuman shrines before approaching the central sanctum. Surrounded by fragrant Himalayan deodar cedars along the narrow mountain valley, the complex welcomes quiet contemplation. Practical visitor note: during peak pilgrimage days such as Shravan Mondays, Maha Shivaratri, and festival weekends, crowds increase noticeably along the narrow approach road, where parking and valley-floor facilities are limited—early morning visits offer the calmest darshan.',
      hi: 'श्रद्धालु उत्तराखंड के अल्मोड़ा जिले में स्थित जागेश्वर धाम के शांत पाषाण प्रांगण में दक्षिण मुख्य द्वार से प्रवेश करते हैं और केंद्रीय गर्भगृह की ओर बढ़ने से पहले द्वार के समीप स्थित रक्षक बटुक भैरव तथा हनुमान मंदिर में नमन करते हैं। संकरी पर्वतीय घाटी में सुगंधित हिमालयी देवदार वनों से घिरा यह परिसर शांत दर्शन का अनुभव देता है। व्यावहारिक यात्री सुझाव: श्रावण सोमवार, महाशिवरात्रि तथा प्रमुख पर्वों पर संकरे मार्ग में भीड़ बढ़ जाती है और पार्किंग व स्थानीय सुविधाएँ सीमित रहती हैं—प्रातःकाल का समय शांतिपूर्ण दर्शन के लिए सर्वोत्तम माना जाता है।',
    },
    architectureNote: {
      en: 'The stone boundary archway, hanging brass entrance bell, and flanking Batuk Bhairav & Hanuman stone shrines are procedural artistic approximations inspired by traditional Kumaoni threshold architecture.',
      hi: 'पाषाण प्रवेश द्वार, पीतल की घंटी तथा बटुक भैरव व हनुमान के लघु पाषाण देवालय पारंपरिक कुमाऊँनी प्रवेश स्थापत्य से प्रेरित कलात्मक प्रक्रियात्मक रूपांतरण हैं।',
    },
    lore: {
      summary: {
        en: 'Guardian threshold traditions welcoming devotees into Darukavana’s sacred sanctuary.',
        hi: 'दारुकावन के पावन प्रांगण में श्रद्धालुओं के स्वागत व संरक्षण की द्वार-परंपरा।',
      },
      story: {
        en: 'In Kumaoni Shaiva tradition, every sacred pilgrimage begins with humility at the threshold. Devotees bow first to Batuk Bhairav—revered as the watchful Kshetrapala (guardian of the valley)—and Lord Hanuman, asking permission to enter the tranquil precinct with a steady mind and respectful silence. Sounding the hanging brass bell marks the quiet shift from the hurried outer world into contemplative sanctuary space.',
        hi: 'कुमाऊँनी शैव परंपरा में प्रत्येक तीर्थ दर्शन की शुरुआत प्रवेश द्वार पर विनम्र नमन से होती है। श्रद्धालु मुख्य गर्भगृह की ओर बढ़ने से पहले क्षेत्रपाल के रूप में पूजनीय बटुक भैरव और संकटमोचक हनुमान जी को प्रणाम कर शांत चित्त से प्रवेश की अनुमति लेते हैं। प्रवेश द्वार की पीतल घंटी की गूँज बाहरी कोलाहल से शांत तपोभूमि में प्रवेश का प्रतीक मानी जाती है।',
      },
      beliefs: [
        {
          en: 'Batuk Bhairav is honored as the protective guardian (Kshetrapala) of the entire Jageshwar temple valley.',
          hi: 'बटुक भैरव को संपूर्ण जागेश्वर घाटी के रक्षक क्षेत्रपाल के रूप में पूजा जाता है।',
        },
        {
          en: 'Ringing the threshold bell once gently is believed to gather wandering thoughts before darshan.',
          hi: 'दर्शन से पूर्व द्वार की घंटी सौम्य भाव से बजाना मन की एकाग्रता और शुद्धि का प्रतीक है।',
        },
        {
          en: 'Devotees traditionally walk barefoot across the flagstone courtyard with calm speech.',
          hi: 'श्रद्धालु परंपरागत रूप से पाषाण प्रांगण में नंगे पैर शांत वाणी व संयत आचरण के साथ चलते हैं।',
        },
      ],
    },
  },
  {
    id: 'jageshwar-mahadev',
    order: 2,
    zoneId: 'main-temple-complex',
    position: { x: -4.0, y: 0, z: -7.8 },
    radius: 4.5,
    cameraLookAt: { x: -4.0, y: 1.35, z: -10.35 },
    darshanCue: 'aarti',
    category: {
      en: '02 · Central Main Sanctum (Garbhagriha)',
      hi: '०२ · मुख्य केंद्रीय मंदिर (गर्भगृह)',
    },
    title: {
      en: 'Jageshwar Mahadev (Bal Jageshwar / Nagesh Jyotirlinga)',
      hi: 'जागेश्वर महादेव (बाल जागेश्वर / नागेश ज्योतिर्लिंग)',
    },
    shortDesc: {
      en: 'Central temple of Lord Shiva in Bal Jageshwar form, framed by Nandi, Dvarapala guardians, and a golden-lit sanctum.',
      hi: 'नंदी, द्वारपाल मूर्तियों और स्वर्ण-आलोकित गर्भगृह से सुशोभित भगवान शिव (बाल जागेश्वर) का मुख्य मंदिर।',
    },
    body: {
      en: 'At the heart of the complex stands the Jageshwar Mahadev temple, approached past a seated stone Nandi, a standing bell frame, marigold-draped lintel signage, and two sculpted stone Dvarapala guardian statues flanking the Mandapa doorway. Inside the warm-lit Garbhagriha, Lord Shiva is revered in the youthful Bal Jageshwar form, associated with Swayambhu (self-manifested) and Ardhanarishwara traditions. Regional lore and local devotees identify this shrine with Nagesh—one of the twelve sacred Jyotirlingas—while noting respectfully that mainstream pan-Indian traditions also associate Nageshwar Jyotirlinga with other sites such as Dwarka or Aundha. Temple traditions connect Jageshwar with episodes recounted in the Skanda Purana and Linga Purana, as well as the historic revival of Himalayan pilgrimage attributed to Adi Shankaracharya.',
      hi: 'मंदिर समूह के केंद्र में श्री जागेश्वर महादेव का मुख्य मंदिर स्थित है, जहाँ प्रवेश से पूर्व विराजमान पाषाण नंदी, घंटी-स्तंभ, गेंदा मालाओं से सज्जित प्रवेश पट्टिका और मंडप द्वार के दोनों ओर नक्काशीदार पाषाण द्वारपाल मूर्तियाँ विराजित हैं। स्निग्ध दीपों से आलोकित गर्भगृह में भगवान शिव की आराधना ‘बाल जागेश्वर’ रूप में की जाती है, जो स्वयंभू तथा अर्धनारीश्वर परंपराओं से जुड़ा माना जाता है। क्षेत्रीय आस्था के अनुसार इसे द्वादश ज्योतिर्लिंगों में ‘नागेश ज्योतिर्लिंग’ माना जाता है, यद्यपि अन्य प्रमुख भारतीय परंपराओं में नागेश्वर ज्योतिर्लिंग के लिए द्वारका या औंढा जैसे स्थानों की भी मान्यता है। स्थानीय परंपराएँ जागेश्वर धाम को स्कंद पुराण, लिंग पुराण के प्रसंगों तथा आदि शंकराचार्य द्वारा हिमालयी तीर्थ पुनर्जागरण से जोड़ती हैं।',
    },
    architectureNote: {
      en: 'Features weathered grey-brown Nagara stone courses, a low-pitched grey-blue Himalayan slate/metal Mandapa roof, sculpted Dvarapalas, Nandi, and a respectful procedural Garbhagriha with ceremonial cloth, chandan tripundra, garlands, brass serpent canopy, Trishul, and copper Kalash.',
      hi: 'इसमें नागर शैली के धूसर पाषाण स्तर, हिमालयी ढलवाँ छत वाला मंडप, नक्काशीदार द्वारपाल, नंदी तथा गर्भगृह में पारंपरिक वस्त्र, चंदन त्रिपुंड, पुष्पमाला, पीतल नागछत्र, त्रिशूल व ताम्र कलश का कलात्मक प्रक्रियात्मक रूपांतरण है।',
    },
    lore: {
      summary: {
        en: 'Bal Jageshwar, Nagesh Jyotirlinga belief, Swayambhu/Ardhanarishwara symbolism & Adi Shankaracharya lore.',
        hi: 'बाल जागेश्वर, नागेश ज्योतिर्लिंग की क्षेत्रीय मान्यता, स्वयंभू-अर्धनारीश्वर प्रतीक और आदि शंकराचार्य परंपरा।',
      },
      story: {
        en: 'According to local Puranic tradition linked with the Skanda Purana and Linga Purana, Jageshwar lies within the sacred Darukavana forest where Lord Shiva manifested in a gentle, youthful form known as Bal Jageshwar. The linga is revered as Swayambhu (self-manifested) and symbolically embodies Ardhanarishwara—the indivisible unity of Shiva and Shakti. Regional devotees deeply venerate this sanctum as Nagesh, one of the twelve Jyotirlingas, though pan-Indian traditions also hold differing mainstream identifications such as Dwarka (Gujarat) and Aundha Nagnath (Maharashtra). Temple lore further recalls Adi Shankaracharya visiting the Himalayan valley during his sacred journeys, restoring worship traditions and affirming the sanctity of Jageshwar’s shrines.',
        hi: 'स्कंद पुराण और लिंग पुराण से संबद्ध क्षेत्रीय परंपरा के अनुसार, जागेश्वर पावन दारुकावन में स्थित है जहाँ भगवान शिव सौम्य ‘बाल जागेश्वर’ स्वरूप में प्रकट हुए। यहाँ के शिवलिंग को स्वयंभू माना जाता है और इसे शिव-शक्ति की अद्वैत एकता के प्रतीक अर्धनारीश्वर भाव से जोड़ा जाता है। स्थानीय श्रद्धालु इसे द्वादश ज्योतिर्लिंगों में ‘नागेश ज्योतिर्लिंग’ मानते हैं, यद्यपि मुख्यधारा की अन्य भारतीय परंपराओं में द्वारका (गुजरात) और औंढा नागनाथ (महाराष्ट्र) को भी नागेश्वर ज्योतिर्लिंग के रूप में मान्यता प्राप्त है। मंदिर लोकपरंपरा के अनुसार आदि शंकराचार्य ने भी अपनी हिमालयी यात्रा के दौरान जागेश्वर आकर पूजा-परंपरा का पुनर्जागरण किया था।',
      },
      beliefs: [
        {
          en: 'Bal Jageshwar is worshipped as the gentle, ever-awake lord of the valley; Swayambhu symbolism highlights self-born presence.',
          hi: 'बाल जागेश्वर को सौम्य एवं जाग्रत स्वरूप में पूजा जाता है तथा स्वयंभू मान्यता उनकी स्वतः प्रकटी सत्ता का बोध कराती है।',
        },
        {
          en: 'Local devotion reveres it as Nagesh Jyotirlinga, while respectfully recognizing differing mainstream sites across India.',
          hi: 'स्थानीय आस्था इसे नागेश ज्योतिर्लिंग मानती है, साथ ही देश के अन्य प्रमुख मतों (द्वारका, औंढा) का भी सम्मानपूर्वक उल्लेख किया जाता है।',
        },
        {
          en: 'Ardhanarishwara symbolism and Adi Shankaracharya lore anchor the temple’s Shaiva-Shakta harmony.',
          hi: 'अर्धनारीश्वर प्रतीक और आदि शंकराचार्य कथा इस स्थल की शैव-शाक्त समन्वित परंपरा को सुदृढ़ करती हैं।',
        },
        {
          en: 'Evening Sandhya Aarti with conch, bells, and warm oil lamps is the heart of the daily temple rhythm.',
          hi: 'शंख, घंटियों और स्नेह दीपों के साथ संध्या आरती मंदिर की दैनिक साधना परंपरा का प्रमुख क्षण है।',
        },
      ],
    },
  },
  {
    id: 'mahamrityunjaya-temple',
    order: 3,
    zoneId: 'ancient-jageshwar',
    position: { x: -12.6, y: 0, z: 2.2 },
    radius: 4.8,
    cameraLookAt: { x: -12.6, y: 2.2, z: -6.4 },
    darshanCue: 'bell',
    category: {
      en: '03 · Foremost Ancient Shrine',
      hi: '०३ · प्राचीनतम प्रमुख देवालय',
    },
    title: {
      en: 'Mahamrityunjaya Temple',
      hi: 'महामृत्युंजय मंदिर',
    },
    shortDesc: {
      en: 'Oldest and largest towering Nagara shrine in the complex, celebrated for its healing tradition and ancient inscriptions.',
      hi: 'परिसर का प्राचीनतम एवं सबसे भव्य नागर शिखर मंदिर, जो महामृत्युंजय परंपरा और प्राचीन शिलालेखों के लिए प्रसिद्ध है।',
    },
    body: {
      en: 'Rising prominently on the western side of the courtyard, the Mahamrityunjaya Temple is widely regarded as the oldest and foremost monument in the Jageshwar group. Dedicated to Lord Shiva as the conqueror of mortality and giver of serene longevity, it is closely linked to the sacred Mahamrityunjaya Mantra tradition. Local devotional lore highlights a distinctive eye-shaped mark on the ancient Shivling inside. Epigraphists and historians also value the temple precinct for its surviving ancient Brahmi and Sanskrit stone inscriptions carved on slabs and pillars, offering crucial clues to early Kumaoni rulers and pilgrims.',
      hi: 'प्रांगण के पश्चिमी भाग में भव्य रूप से उठता महामृत्युंजय मंदिर जागेश्वर समूह का सबसे प्राचीन और प्रमुख देवालय माना जाता है। मृत्यु पर विजय और आरोग्य-दीर्घायु प्रदान करने वाले भगवान शिव को समर्पित यह मंदिर पावन महामृत्युंजय मंत्र की परंपरा से गहराई से जुड़ा है। स्थानीय श्रद्धा के अनुसार यहाँ के प्राचीन शिवलिंग पर नेत्र-सदृश विशिष्ट चिह्न के दर्शन की मान्यता है। इतिहासकार और पुरालेख विशेषज्ञ इस मंदिर परिसर को यहाँ के पाषाण स्तंभों व शिलाओं पर उत्कीर्ण प्राचीन ब्राह्मी एवं संस्कृत शिलालेखों के कारण भी अत्यंत महत्वपूर्ण मानते हैं।',
    },
    architectureNote: {
      en: 'Showcases tall curvilinear Nagara stone courses (bhumis), carved chaitya-arch reliefs, a ribbed stone amalaka, and a protective slate-blue Himalayan timber canopy. Use Architecture Cutaway Mode nearby to inspect the Garbhagriha, Mandapa, Shikhara, and Amalaka layers.',
      hi: 'इसमें ऊँचे वक्र नागर पाषाण स्तर, चैत्य-तोरण नक्काशी, धारीदार आमलक और संरक्षण हेतु हिमालयी काष्ठ-धातु छतरी दर्शायी गई है। समीप ही वास्तु कटाव (Cutaway) मोड से गर्भगृह, मंडप, शिखर व आमलक देखे जा सकते हैं।',
    },
    lore: {
      summary: {
        en: 'Eye-shaped linga mark lore, Mahamrityunjaya Mantra healing belief & ancient Brahmi/Sanskrit inscriptions.',
        hi: 'नेत्र-सदृश शिवलिंग चिह्न की मान्यता, महामृत्युंजय मंत्र परंपरा और प्राचीन ब्राह्मी-संस्कृत शिलालेख।',
      },
      story: {
        en: 'Among all monuments of Ancient Jageshwar, Mahamrityunjaya holds special reverence as the abode of Mrityunjaya Shiva—the serene conqueror of fear and mortality. Devotees gather here for prayers of health, peace, and longevity, recalling the Vedic Mahamrityunjaya Mantra traditionally attributed to Rishi Markandeya’s devotion. Local temple tradition points to a distinctive eye-shaped mark on the inner Shivling, interpreted symbolically as the watchful grace of Shiva’s third eye (Trinetra). Alongside living devotion, weathered stone walls and slabs preserve ancient Brahmi and Sanskrit inscriptions—silent witnesses to centuries of Himalayan pilgrims whose exact readings are studied and maintained in official ASI epigraphic records.',
        hi: 'प्राचीन जागेश्वर के सभी देवालयों में महामृत्युंजय मंदिर का विशेष स्थान है, जो मृत्यु-भय से मुक्ति और आरोग्य प्रदान करने वाले भगवान शिव को समर्पित है। श्रद्धालु यहाँ दीर्घायु, स्वास्थ्य और मानसिक शांति हेतु महामृत्युंजय मंत्र की परंपरा का स्मरण करते हैं, जो ऋषि मार्कंडेय की अनन्य भक्ति कथा से जुड़ी मानी जाती है। स्थानीय मान्यता के अनुसार यहाँ के शिवलिंग पर एक नेत्र-सदृश चिह्न है, जिसे भगवान शिव के करुणामय तृतीय नेत्र का प्रतीक माना जाता है। आस्था के साथ-साथ इस परिसर की शिलाओं पर प्राचीन ब्राह्मी और संस्कृत शिलालेख भी मिलते हैं, जिनका प्रामाणिक अध्ययन आधिकारिक ASI अभिलेखों में सुरक्षित है।',
      },
      beliefs: [
        {
          en: 'A distinctive eye-shaped mark on the Shivling is locally venerated as a symbol of Shiva’s protective Trinetra.',
          hi: 'शिवलिंग पर स्थित नेत्र-सदृश चिह्न को स्थानीय आस्था में शिव के रक्षक तृतीय नेत्र का प्रतीक माना जाता है।',
        },
        {
          en: 'Devotees link the shrine with Rishi Markandeya’s devotion and healing prayers of the Mahamrityunjaya Mantra.',
          hi: 'श्रद्धालु इसे ऋषि मार्कंडेय की भक्ति और आरोग्यदायक महामृत्युंजय मंत्र की साधना से जोड़ते हैं।',
        },
        {
          en: 'Ancient Brahmi and Sanskrit inscriptions on temple stones reflect centuries of early Kumaoni pilgrimage.',
          hi: 'पाषाण स्तंभों पर उत्कीर्ण प्राचीन ब्राह्मी एवं संस्कृत शिलालेख प्रारंभिक कुमाऊँनी तीर्थ परंपरा के साक्षी हैं।',
        },
      ],
    },
  },
  {
    id: 'pushti-devi-temple',
    order: 4,
    zoneId: 'main-temple-complex',
    position: { x: -7.2, y: 0, z: 8.8 },
    radius: 4.2,
    cameraLookAt: { x: -10.8, y: 1.5, z: 8.6 },
    darshanCue: 'chime',
    category: {
      en: '04 · Shakti Shrine Near Main Temple',
      hi: '०४ · मुख्य मंदिर के समीप शक्तिपीठ परंपरा',
    },
    title: {
      en: 'Pushti Devi (Pushti Mata) Temple',
      hi: 'पुष्टि देवी (पुष्टि माता) मंदिर',
    },
    shortDesc: {
      en: 'Revered stone shrine dedicated to Maa Shakti (Pushti Mata), situated close beside the central Jageshwar temple.',
      hi: 'मुख्य जागेश्वर मंदिर के समीप स्थित माँ शक्ति (पुष्टि माता) को समर्पित पावन पाषाण देवालय।',
    },
    body: {
      en: 'Standing gracefully close to the main Jageshwar Mahadev temple, the Pushti Devi (Pushti Mata) Temple honours the nurturing, sustaining aspect of Maa Shakti. Devotees traditionally visit Pushti Mata right after offering prayers to Jageshwar Mahadev and Mahamrityunjaya, reflecting the harmonious Shaiva-Shakta spiritual fabric of Kumaon. The shrine is revered for blessings of well-being, inner nourishment, and household harmony.',
      hi: 'मुख्य जागेश्वर महादेव मंदिर के अत्यंत समीप स्थित पुष्टि देवी (पुष्टि माता) मंदिर माँ शक्ति के पोषण और संरक्षण स्वरूप को समर्पित है। श्रद्धालु परंपरागत रूप से जागेश्वर महादेव एवं महामृत्युंजय के दर्शन के पश्चात पुष्टि माता के दर्शन करते हैं, जो कुमाऊँ की समन्वित शैव-शाक्त आध्यात्मिक परंपरा का सुंदर प्रतीक है। इस देवालय को स्वास्थ्य, समृद्धि और परिवारिक शांति के आशीर्वाद हेतु अत्यंत पूजनीय माना जाता है।',
    },
    architectureNote: {
      en: 'Rendered as a compact Nagara stone shrine adorned with crimson ceremonial cloth, marigold doorway garlands, and a ribbed amalaka finial beside the central courtyard approach.',
      hi: 'मुख्य प्रांगण मार्ग के समीप लाल पारंपरिक चुनरी, गेंदा तोरण और धारीदार आमलक शिखर से सज्जित एक सौम्य नागर पाषाण देवालय के रूप में निर्मित।',
    },
    lore: {
      summary: {
        en: 'Maa Shakti’s nurturing presence completing the Shaiva-Shakta balance of the main courtyard.',
        hi: 'मुख्य प्रांगण में शिव-शक्ति संतुलन को पूर्ण करती माँ पुष्टि देवी की पोषणमयी परंपरा।',
      },
      story: {
        en: 'In Himalayan devotional culture, Shiva’s stillness is never separated from Shakti’s sustaining warmth. Pushti Devi—whose name signifies nourishment, inner strength, and gracious care—is visited immediately after Jageshwar Mahadev so that pilgrimage honors both contemplation and compassion. Local families offer crimson cloth (chunari) and flowers, remembering Devi as the gentle mother watching over mountain homes.',
        hi: 'हिमालयी भक्ति संस्कृति में शिव की निश्चल साधना सदैव शक्ति की करुणामयी ऊर्जा के साथ पूर्ण मानी जाती है। ‘पुष्टि’ का अर्थ पोषण, संबल और मंगल है—अतः श्रद्धालु जागेश्वर महादेव के दर्शन के बाद पुष्टि माता के चरणों में नमन करते हैं। स्थानीय परिवार यहाँ लाल चुनरी और पुष्प अर्पित कर घर-परिवार के स्वास्थ्य, शांति और सौहार्द की कामना करते हैं।',
      },
      beliefs: [
        {
          en: 'Visiting Pushti Mata after Jageshwar Mahadev symbolizes harmony between Shiva and Shakti.',
          hi: 'जागेश्वर महादेव के उपरांत पुष्टि माता के दर्शन को शिव-शक्ति समन्वय का प्रतीक माना जाता है।',
        },
        {
          en: 'Revered across Kumaon for blessings of nourishment, recovery, and family well-being.',
          hi: 'कुमाऊँ क्षेत्र में यह देवालय पोषण, आरोग्य और परिवारिक सुख-शांति के लिए अत्यंत पूजनीय है।',
        },
      ],
    },
  },
  {
    id: 'kedarnath-temple',
    order: 5,
    zoneId: 'main-temple-complex',
    position: { x: 17.0, y: 0, z: -2.4 },
    radius: 4.6,
    cameraLookAt: { x: 13.6, y: 2.4, z: -7.8 },
    darshanCue: 'bell',
    category: {
      en: '05 · Katyuri Nagara Shrine',
      hi: '०५ · कत्यूरी नागर शैली देवालय',
    },
    title: {
      en: 'Kedarnath Temple',
      hi: 'केदारनाथ मंदिर',
    },
    shortDesc: {
      en: 'Graceful Katyuri-style stone Nagara tower dedicated to Lord Shiva’s Kedarnath form in the northeastern courtyard.',
      hi: 'प्रांगण के उत्तर-पूर्वी भाग में भगवान शिव के केदारनाथ स्वरूप को समर्पित भव्य कत्यूरी नागर पाषाण मंदिर।',
    },
    body: {
      en: 'Balancing the skyline on the northeastern side of the courtyard is the Kedarnath Temple, built in the classic Katyuri-era Himalayan Nagara idiom and dedicated to Lord Shiva in his Kedarnath form. For mountain pilgrims across Kumaon who venerate the sacred Panch Kedar lineage, paying respects at Jageshwar’s Kedarnath shrine carries deep devotional continuity within the valley itself.',
      hi: 'प्रांगण के उत्तर-पूर्वी भाग की शोभा बढ़ाता केदारनाथ मंदिर पारंपरिक कत्यूरी हिमालयी नागर शैली में निर्मित है और भगवान शिव के केदारनाथ स्वरूप को समर्पित है। कुमाऊँ के पर्वतीय श्रद्धालुओं के लिए जागेश्वर परिसर के भीतर केदारनाथ देवालय के दर्शन पंच केदार और हिमालयी शैव परंपरा की गहरी आध्यात्मिक निरंतरता का अनुभव कराते हैं।',
    },
    architectureNote: {
      en: 'Modeled with vertical ratha offsets, deeply recessed horizontal stone shadow bands, a sculpted chaitya gable, and a protective dark slate-blue wooden/metal canopy supported by corner timber posts.',
      hi: 'ऊर्ध्वाधर रथ उभार, गहरी क्षैतिज पाषाण छाया रेखाएँ, चैत्य-तोरण तथा कोनों के काष्ठ स्तंभों पर टिकी सुरक्षात्मक स्लेटी-नीली छतरी के साथ निर्मित।',
    },
    lore: {
      summary: {
        en: 'Connecting Kumaon’s stone sanctuary with the high Himalayan Panch Kedar pilgrimage lineage.',
        hi: 'कुमाऊँ के इस पाषाण प्रांगण को उच्च हिमालयी पंच केदार तीर्थ परंपरा से जोड़ने वाला देवालय।',
      },
      story: {
        en: 'Across the central Himalayas, the story of Kedarnath remembers the Pandavas seeking Lord Shiva’s grace after the Mahabharata. For devotees travelling through Almora’s cedar valleys—especially in seasons when high alpine passes remain snowbound—Jageshwar’s Kedarnath Temple offers a quiet symbolic bridge to that beloved mountain shrine, honoring the shared sacred geography of Uttarakhand.',
        hi: 'मध्य हिमालय की परंपरा में केदारनाथ की कथा महाभारत के उपरांत पांडवों द्वारा भगवान शिव की कृपा-याचना से जुड़ी है। जब ऊँचे हिमालयी मार्ग हिम से ढके रहते हैं या यात्रा कठिन होती है, तब अल्मोड़ा की शांत देवदार घाटी में स्थित जागेश्वर का केदारनाथ देवालय श्रद्धालुओं को उसी पावन हिमालयी परंपरा से जोड़ने वाला आत्मीय सेतु माना जाता है।',
      },
      beliefs: [
        {
          en: 'Symbolizes devotional unity between Jageshwar valley and the sacred Panch Kedar heritage of Uttarakhand.',
          hi: 'यह देवालय जागेश्वर घाटी और उत्तराखंड की पावन पंच केदार परंपरा के आध्यात्मिक संबंध का प्रतीक है।',
        },
        {
          en: 'Built in classic Katyuri-era Himalayan Nagara proportions topped with a protective slate canopy against snow and rain.',
          hi: 'हिमपात व वर्षा से संरक्षण हेतु ढलवाँ छतरी वाला कत्यूरी नागर स्थापत्य पर्वतीय वास्तु-बुद्धिमत्ता का उदाहरण है।',
        },
      ],
    },
  },
  {
    id: 'navdurga-chandika-temples',
    order: 6,
    zoneId: 'ancient-jageshwar',
    position: { x: -19.0, y: 0, z: 2.2 },
    radius: 4.4,
    cameraLookAt: { x: -19.0, y: 1.6, z: 6.2 },
    darshanCue: 'chime',
    category: {
      en: '06 · Shakti Devi Stone Cluster',
      hi: '०६ · नवदुर्गा एवं चंडिका देवालय समूह',
    },
    title: {
      en: 'Navdurga & Chandi-ka Temples',
      hi: 'नवदुर्गा एवं चंडिका मंदिर',
    },
    shortDesc: {
      en: 'Weathered granite stone shrines honouring the nine sacred forms of Maa Durga and Maa Chandi along the western lane.',
      hi: 'पश्चिमी पाषाण मार्ग पर माँ दुर्गा के नौ पावन स्वरूपों और माँ चंडिका को समर्पित प्राचीन पाषाण मंदिर।',
    },
    body: {
      en: 'Tucked along the peaceful western stone lanes of the courtyard are the Navdurga and Chandi-ka Temples, dedicated respectively to the nine divine manifestations of Maa Durga (Navdurga) and the protective radiance of Maa Chandi. Together with Pushti Devi, these ancient stone shrines illustrate how Jageshwar Dham served for centuries as both a major Shaiva centre and a vibrant sanctuary of Himalayan Shakti devotion, especially during Navaratri.',
      hi: 'प्रांगण के शांत पश्चिमी पाषाण मार्ग के किनारे स्थित नवदुर्गा और चंडिका मंदिर क्रमशः माँ दुर्गा के नौ दिव्य स्वरूपों (नवदुर्गा) तथा रक्षक शक्ति माँ चंडिका को समर्पित हैं। पुष्टि देवी के साथ मिलकर ये प्राचीन पाषाण मंदिर दर्शाते हैं कि जागेश्वर धाम सदियों से न केवल प्रमुख शैव तीर्थ रहा है, बल्कि विशेषकर नवरात्रि के अवसर पर हिमालयी शक्ति उपासना का भी जीवंत केंद्र रहा है।',
    },
    architectureNote: {
      en: 'Paired procedural Nagara shrines featuring stepped granite plinths, miniature chaitya reliefs, crimson ceremonial pennants, and warm granite weathering with subtle moss along mortar crevices.',
      hi: 'सीढ़ीदार ग्रेनाइट चबूतरे, लघु चैत्य नक्काशी, लाल धर्मध्वजा और जोड़ों में हल्की हरी काई वाले युगल नागर पाषाण देवालय।',
    },
    lore: {
      summary: {
        en: 'Celebrating the nine forms of Maa Durga and Maa Chandi’s protective grace in Kumaoni tradition.',
        hi: 'कुमाऊँनी परंपरा में माँ दुर्गा के नौ स्वरूपों और माँ चंडिका की रक्षक शक्ति की उपासना।',
      },
      story: {
        en: 'Throughout the western cluster of Ancient Jageshwar, Devi shrines honor the protective, courageous compassion of the Divine Mother. During Chaitra and Sharadiya Navaratri, local villagers gather with lamps, hymns, and gentle chimes to honor the nine aspects of Navdurga and Maa Chandi. Regional traditions remember these shrines as guardians of moral clarity and inner fearlessness for travelers entering the forest valleys.',
        hi: 'प्राचीन जागेश्वर के पश्चिमी पाषाण मार्ग पर स्थित ये देवी देवालय माँ शक्ति के रक्षक और करुणामय स्वरूप के प्रतीक हैं। चैत्र और शारदीय नवरात्रि पर ग्रामीण श्रद्धालु यहाँ दीप प्रज्वलन, भजन व स्तुति के माध्यम से माँ नवदुर्गा के नौ रूपों और माँ चंडिका का स्मरण करते हैं। लोकमान्यता इन्हें वनमार्ग से आने वाले यात्रियों में साहस, विवेक और शांति जगाने वाली शक्ति के रूप में पूजती है।',
      },
      beliefs: [
        {
          en: 'Navdurga represents the nine unfolding stages of spiritual discipline, courage, and wisdom.',
          hi: 'नवदुर्गा के नौ स्वरूप साधना, संयम, साहस और विवेक के क्रमिक विकास के प्रतीक माने जाते हैं।',
        },
        {
          en: 'Navaratri gatherings highlight Jageshwar’s enduring shared heritage of Devi and Devta worship.',
          hi: 'नवरात्रि के उत्सव जागेश्वर में देवी और देवताओं की साझा, समन्वित उपासना परंपरा को दर्शाते हैं।',
        },
      ],
    },
  },
  {
    id: 'navagraha-surya-temples',
    order: 7,
    zoneId: 'ancient-jageshwar',
    position: { x: 17.8, y: 0, z: -6.2 },
    radius: 4.4,
    cameraLookAt: { x: 21.4, y: 1.6, z: -6.4 },
    darshanCue: 'chime',
    category: {
      en: '07 · Celestial & Solar Shrines',
      hi: '०७ · नवग्रह एवं सूर्य देवालय',
    },
    title: {
      en: 'Navagraha & Surya Temples',
      hi: 'नवग्रह एवं सूर्य मंदिर',
    },
    shortDesc: {
      en: 'Stone shrines honouring the nine planetary deities and Surya, linked with roughly 11th–14th century CE regional craft.',
      hi: 'नौ ग्रह देवताओं और भगवान सूर्य को समर्पित पाषाण मंदिर, जो लगभग 11वीं–14वीं शताब्दी ईस्वी की क्षेत्रीय परंपरा से जुड़े हैं।',
    },
    body: {
      en: 'Along the eastern courtyard cluster rise the Navagraha and Surya Temples, dedicated to the nine celestial planetary deities (Navagraha) and the Sun God, Surya. Scholars and regional heritage records broadly associate several shrines of this group with roughly the 11th to 14th century CE, reflecting the enduring popularity of Surya and planetary iconography across medieval Kumaon alongside Shaiva and Shakta worship.',
      hi: 'पूर्वी प्रांगण समूह में नवग्रह और सूर्य मंदिर स्थित हैं, जो नौ ग्रह देवताओं (नवग्रह) तथा भगवान सूर्य देव को समर्पित हैं। विद्वान और क्षेत्रीय विरासत अभिलेख इस समूह के कई देवालयों को मोटे तौर पर लगभग 11वीं से 14वीं शताब्दी ईस्वी की परंपरा से जोड़ते हैं, जो मध्यकालीन कुमाऊँ में शैव व शाक्त परंपरा के साथ सूर्य और नवग्रह उपासना की व्यापक लोकप्रियता को दर्शाता है।',
    },
    architectureNote: {
      en: 'Paired eastern Nagara stone shrines accented with a carved solar medallion relief on the gable and delicate amalaka crowns overlooking the approach toward the Jataganga East Gate.',
      hi: 'पूर्वी नागर पाषाण युगल देवालय, जिनके अग्रभाग पर उत्कीर्ण सूर्य चक्र चिह्न और जटागंगा पूर्वी द्वार की ओर उन्मुख धारीदार आमलक शिखर हैं।',
    },
    lore: {
      summary: {
        en: 'Morning solar devotion and the nine celestial harmonies observed by medieval Kumaoni astronomers.',
        hi: 'प्रातःकालीन सूर्य उपासना और मध्यकालीन कुमाऊँनी परंपरा में नवग्रह संतुलन की मान्यता।',
      },
      story: {
        en: 'In the deep deodar gorge of Jageshwar, the first morning sunbeams spill over the eastern ridge straight onto the Surya and Navagraha stone shrines. Traditional beliefs honor Surya as the visible witness of time, warmth, and vitality, while prayers at the Navagraha shrine seek balance across life’s changing seasons and planetary cycles.',
        hi: 'गहरी देवदार घाटी में स्थित जागेश्वर के पूर्वी छोर पर प्रातःकाल की पहली किरणें सबसे पहले सूर्य और नवग्रह मंदिरों पर पड़ती हैं। पारंपरिक मान्यता के अनुसार सूर्य देव समय, ऊर्जा और आरोग्य के प्रत्यक्ष साक्षी हैं, जबकि नवग्रह देवालय जीवन की बदलती ऋतुओं और ग्रह-चक्रों में संतुलन व शांति की कामना से जुड़ा है।',
      },
      beliefs: [
        {
          en: 'Surya worship reflects ancient Himalayan reverence for sunrise light filtering through narrow valleys.',
          hi: 'सूर्य उपासना संकरी पर्वतीय घाटियों में प्रभात के प्रकाश और जीवन-ऊर्जा के प्रति प्राचीन श्रद्धा दर्शाती है।',
        },
        {
          en: 'Together with Shiva and Devi shrines, Navagraha illustrates the harmonious diversity of Devta traditions here.',
          hi: 'शिव व देवी मंदिरों के साथ नवग्रह देवालय इस स्थल की बहुआयामी देव-परंपरा को दर्शाता है।',
        },
      ],
    },
  },
  {
    id: 'brahma-kund-museum',
    order: 8,
    zoneId: 'main-temple-complex',
    position: { x: -1.6, y: 0, z: 12.6 },
    radius: 5.0,
    cameraLookAt: { x: 2.6, y: -0.6, z: 12.6 },
    darshanCue: 'bell',
    category: {
      en: '08 · Courtyard Lotus Water Basin',
      hi: '०८ · प्रांगण कमल जल कुंड',
    },
    title: {
      en: 'Kamal Kund (Lotus Stepped Basin)',
      hi: 'कमल कुंड (सीढ़ीदार कमल जल कुंड)',
    },
    shortDesc: {
      en: 'Sunken five-step courtyard stone basin adorned with blooming pink and white lotus flowers, emerald lily pads, and a carved Gaumukh spout.',
      hi: 'खिलते गुलाबी-श्वेत कमल पुष्पों, हरे कमलिनी पत्रों और नक्काशीदार गोमुख धारा से सुशोभित पाँच सीढ़ियों वाला प्रांगण कुंड।',
    },
    body: {
      en: 'In the foreground stone courtyard lies the serene five-step sunken Kamal Kund—protected by a traditional wrought-iron perimeter railing and gently fed by a carved Gaumukh water spout. Delicate pink and white lotus blossoms resting among emerald lily pads sway softly across the dark-reflective Himalayan spring water, offering a tranquil focal point for Deepdaan (releasing floating clay diyas) and quiet contemplation. Overall, the Jageshwar temple complex comprises roughly 124 to 125+ stone temples built primarily between the 7th and 14th centuries CE under the patronage of the Katyuri and later Chand dynasties.',
      hi: 'अग्रभाग पाषाण प्रांगण में स्थित शांत पाँच सीढ़ियों वाला कमल कुंड पारंपरिक लोहे की रेलिंग से सुरक्षित है और नक्काशीदार गोमुख जलधारा से पोषित होता है। शीतल, दर्पण-समान पर्वतीय जल पर हरे कमलिनी पत्रों के बीच कोमल गुलाबी एवं श्वेत कमल पुष्प मंद गति से डोलते हैं, जो दीपदान (तैरते मिट्टी के दीपक प्रवाहित करने) और शांत ध्यान के लिए अत्यंत पावन वातावरण रचते हैं। समग्र रूप से जागेश्वर मंदिर समूह में लगभग 124 से 125+ पाषाण मंदिर सम्मिलित हैं, जिनका निर्माण मुख्यतः 7वीं से 14वीं शताब्दी ईस्वी के बीच कत्यूरी और बाद के चंद शासकों के संरक्षण में हुआ।',
    },
    architectureNote: {
      en: 'Features five concentric descending granite steps, procedural floating lotus blossoms and lily pads, a carved Gaumukh spring spout, and interactive Deepdaan clay lamps on the reflective water surface.',
      hi: 'इसमें पाँच संकेंद्रित सीढ़ीदार ग्रेनाइट स्तर, जल पर तैरते गुलाबी-श्वेत कमल पुष्प व कमलिनी पत्र, गोमुख धारा तथा जल की सतह पर दीपदान के लिए मिट्टी के दीपक सम्मिलित हैं।',
    },
    lore: {
      summary: {
        en: 'Lotus symbolism of serene clarity and Deepdaan lamp offerings on still spring water.',
        hi: 'स्थिर जल पर खिले कमल की निर्मलता और दीपदान की पावन परंपरा।',
      },
      story: {
        en: 'Fed quietly through the Gaumukh spout, Kamal Kund serves as a living mirror of the surrounding temple shikharas and sky. In Indian contemplative symbolism, the lotus rising unstained from cool mountain water represents clarity, gentleness, and devotion. At dusk, releasing a small clay diya (Deepdaan) onto its rippled surface becomes a silent prayer of gratitude and inner light.',
        hi: 'गोमुख धारा से शांत रूप से भरता कमल कुंड चारों ओर के पाषाण शिखरों और आकाश का जीवंत दर्पण है। भारतीय आध्यात्मिक प्रतीकवाद में शीतल जल में खिला कमल निर्मलता, सौम्यता और निष्काम भक्ति का प्रतीक है। संध्या समय जल की मंद तरंगों पर मिट्टी का छोटा दीपक प्रवाहित करना (दीपदान) कृतज्ञता और आंतरिक प्रकाश की मूक प्रार्थना मानी जाती है।',
      },
      beliefs: [
        {
          en: 'The blooming lotus symbolizes remaining peaceful and clear-hearted amid worldly ripples.',
          hi: 'खिला हुआ कमल संसार की हलचल के बीच भी शांत और निर्मल बने रहने का संदेश देता है।',
        },
        {
          en: 'Deepdaan—floating a tiny lamp on water—is traditionally offered in remembrance and quiet hope.',
          hi: 'जल पर दीपदान की परंपरा स्मरण, शांति और मंगलकामना के भाव से जुड़ी है।',
        },
      ],
    },
  },
  {
    id: 'havan-kund',
    order: 9,
    zoneId: 'main-temple-complex',
    position: { x: 11.4, y: 0, z: 15.8 },
    radius: 4.8,
    cameraLookAt: { x: 11.4, y: 0.85, z: 12.6 },
    darshanCue: 'havan',
    category: {
      en: '09 · Sacred Vedic Fire Ritual',
      hi: '०९ · पावन वैदिक हवन अनुष्ठान',
    },
    title: {
      en: 'Havan Kund (Sacred Vedic Yajna Pit)',
      hi: 'हवन कुंड (पावन वैदिक यज्ञ वेदी)',
    },
    shortDesc: {
      en: 'Three-tiered carved brick and sandstone Vedic fire pit where priests and devotees peacefully offer samidha and ahuti into a gentle sacred flame.',
      hi: 'तीन स्तरीय ईंट व बलुआ पत्थर की वैदिक अग्नि वेदी, जहाँ पुजारी व श्रद्धालु शांत भाव से समिधा व आहुति अर्पित करते हैं।',
    },
    body: {
      en: 'In the open southeastern courtyard stands the dedicated Havan Kund, crafted in traditional three-tiered inverted-pyramid Vedic proportions (Mekhala) and adorned with fresh marigold garlands, copper kalash vessels, and brass offering trays. Seated peacefully around the warm glowing samidha embers, temple priests and devotees perform serene Vedic Havan rituals—offering fragrant herbs, ghee, and mantras as soft wisps of sacred smoke drift upward toward the Himalayan deodar canopy.',
      hi: 'दक्षिण-पूर्वी खुले प्रांगण में पारंपरिक तीन-स्तरीय वैदिक मेखला अनुपात में निर्मित पावन हवन कुंड स्थित है, जो ताजे गेंदे की मालाओं, ताम्र कलश और पीतल की पूजा थाली से सुसज्जित है। प्रज्वलित समिधा और कोमल अग्नि शिखा के चारों ओर पद्मासन में विराजमान पुजारी एवं श्रद्धालु शांत भाव से वैदिक मंत्रोच्चार के साथ घृत व हवन सामग्री की आहुति अर्पित करते हैं, और सुगंधित धूम्र देवदार शिखरों की ओर उठता है।',
    },
    architectureNote: {
      en: 'Built as a respectful procedural Vedic fire altar with a stepped stone plinth, 3-tier brick Mekhala fire pit, glowing embers, warm non-overexposed flame, drifting smoke wisps, and seated ritual participants.',
      hi: 'सीढ़ीदार पाषाण चबूतरे, तीन-स्तरीय ईंट की वैदिक मेखला, दहकते अंगारों, सौम्य प्रज्वलित अग्नि, हल्के धूम्र कणों और हवन करते पुजारी-श्रद्धालुओं का शांत प्रक्रियात्मक रूपांतरण।',
    },
    lore: {
      summary: {
        en: 'Vedic yajna fire symbolism honoring gratitude, purity, and harmony with the five elements.',
        hi: 'कृतज्ञता, शुद्धि और पंचतत्वों के संतुलन का प्रतीक वैदिक हवन एवं यज्ञ परंपरा।',
      },
      story: {
        en: 'In ancient Vedic and Puranic lore, sacred fire (Agni) acts as the gentle messenger carrying sincere prayers and gratitude from devotees to the cosmic elements. Seated calmly around the three-tiered Mekhala altar, priests and families offer pure ghee, fragrant herbs, and wood (samidha) while reciting wishes for peace across nature, community, and family.',
        hi: 'वैदिक और पौराणिक परंपरा में अग्नि को साक्षी एवं संवाहक माना गया है, जो श्रद्धालुओं के कृतज्ञता व प्रार्थना के भावों को पंचतत्वों तक पहुँचाती है। तीन-स्तरीय मेखला वेदी के चारों ओर बैठकर पुजारी एवं श्रद्धालु शुद्ध घृत, समिधा और सुगंधित जड़ी-बूटियों की आहुति अर्पित कर विश्व-शांति और प्रकृति-संतुलन की कामना करते हैं।',
      },
      beliefs: [
        {
          en: 'The three Mekhala steps of the altar symbolize harmony across mind, speech, and righteous action.',
          hi: 'वेदी के तीन मेखला स्तर मन, वाणी और शुभ कर्म के संतुलन के प्रतीक माने जाते हैं।',
        },
        {
          en: 'Saying “Swaha” with each ahuti expresses humility and letting go of ego.',
          hi: 'प्रत्येक आहुति के साथ ‘स्वाहा’ उच्चारण विनम्रता और समर्पण भाव को दर्शाता है।',
        },
      ],
    },
  },
  {
    id: 'riverside-bramhkund',
    order: 10,
    zoneId: 'jata-ganga',
    position: { x: 47.0, y: 0, z: 6.8 },
    radius: 4.8,
    cameraLookAt: { x: 50.2, y: 0.1, z: 6.8 },
    darshanCue: 'bell',
    category: {
      en: '10 · Riverside Spring Basin & Museum',
      hi: '१० · नदी तट बर्मकुंड / ब्रह्मकुंड एवं संग्रहालय',
    },
    title: {
      en: 'Bramhkund / Barmkund, Jataganga & ASI Museum',
      hi: 'बर्मकुंड / ब्रह्मकुंड, जटागंगा तट एवं ASI संग्रहालय',
    },
    shortDesc: {
      en: 'Tranquil stone-edged spring basin beside the flowing Jataganga stream, close to the red-and-white footbridge and ASI Archaeological Museum.',
      hi: 'प्रवाहित जटागंगा धारा के किनारे पाषाण किनारों वाला शांत जलकुंड, जो लाल-श्वेत सेतु और ASI पुरातत्व संग्रहालय के समीप स्थित है।',
    },
    body: {
      en: 'Just across the red-and-white railed footbridge over the clear Jataganga stream lies the peaceful riverside Bramhkund (locally also known as Barmkund), framed by dressed Kumaoni stone edging, weathered mossy boulders, and a gentle hillside spring trickle. Steps away stand the riverside rest pavilion and the ASI Archaeological Museum preserving ancient stone sculptures, carved lintels, and inscriptions from the Jageshwar valley. Nestled deep in a cool deodar cedar gorge, the murmuring river and shaded stone ghat offer restorative stillness.',
      hi: 'निर्मल जटागंगा धारा पर बने लाल-श्वेत रेलिंग वाले पैदल सेतु को पार करते ही पूर्वी तट पर शांत बर्मकुंड (ब्रह्मकुंड) स्थित है, जो तराशे हुए कुमाऊँनी पाषाण किनारों, काई लगी शिलाओं और कोमल पर्वतीय जलस्रोत से घिरा है। इसके निकट ही नदी किनारे विश्राम मंडप और ASI पुरातत्व संग्रहालय है, जहाँ जागेश्वर घाटी की प्राचीन पाषाण मूर्तियाँ व शिलालेख संरक्षित हैं। घने शीतल देवदार वनों की घाटी में बहती जटागंगा की कलकल ध्वनि यहाँ गहन शांति प्रदान करती है।',
    },
    architectureNote: {
      en: 'Cross the East Gate footbridge and stroll south along the stone riverside promenade to visit Bramhkund / Barmkund, the ASI Museum pavilion, and the adjoining Snan Kund. Verify historical records against official ASI documentation.',
      hi: 'पूर्वी द्वार के पैदल सेतु से पार होकर दक्षिणी पाषाण घाट मार्ग पर चलें और बर्मकुंड / ब्रह्मकुंड, ASI संग्रहालय तथा समीपवर्ती स्नान कुंड का दर्शन करें।',
    },
    lore: {
      summary: {
        en: 'Jataganga river symbolism, sacred spring kund tradition & preserved ASI sculptures.',
        hi: 'जटागंगा धारा की पौराणिक मान्यता, बर्मकुंड जल परंपरा और ASI संग्रहालय में संरक्षित शिल्प।',
      },
      story: {
        en: 'Named poetically after the sacred Ganges flowing from Lord Shiva’s matted locks (Jata), the clear Jataganga stream winds softly along the eastern boundary of Jageshwar. Local tradition associates the riverside Bramhkund (Barmkund) with ancient sages and pilgrims who paused for cooling achamana (ceremonial water sipping) before entering the sanctum. Right beside the ghat stands the ASI Archaeological Museum, safeguarding centuries-old stone carvings and inscriptions for future generations.',
        hi: 'भगवान शिव की जटाओं से प्रवाहित गंगा के पावन प्रतीक रूप में नामित निर्मल ‘जटागंगा’ धारा जागेश्वर के पूर्वी तट को स्पर्श करती बहती है। स्थानीय मान्यता के अनुसार प्राचीन ऋषि और तीर्थयात्री गर्भगृह में प्रवेश से पूर्व तटवर्ती बर्मकुंड (ब्रह्मकुंड) पर आचमन और विश्राम करते थे। इसी घाट के समीप स्थित ASI पुरातत्व संग्रहालय घाटी की सदियों पुरानी पाषाण मूर्तियों व शिलालेखों को आने वाली पीढ़ियों के लिए सहेजे हुए है।',
      },
      beliefs: [
        {
          en: 'Jataganga’s name poetically honors the pure mountain stream as Shiva’s own flowing blessing.',
          hi: '‘जटागंगा’ नाम इस निर्मल पर्वतीय धारा को भगवान शिव के पावन प्रवाह से जोड़ता है।',
        },
        {
          en: 'Sprinkling a few drops from Bramhkund/Barmkund symbolizes renewal before quiet prayer.',
          hi: 'बर्मकुंड/ब्रह्मकुंड के शीतल जल से आचमन शांति और मन की शुद्धि का भाव जगाता है।',
        },
      ],
    },
  },
  {
    id: 'snan-kund',
    order: 11,
    zoneId: 'jata-ganga',
    position: { x: 49.0, y: 0, z: 15.8 },
    radius: 5.5,
    cameraLookAt: { x: 54.4, y: 0.2, z: 16.0 },
    darshanCue: 'chime',
    category: {
      en: '11 · Large Stepped Riverside Bathing Pond',
      hi: '११ · विशाल सीढ़ीदार नदी-तट स्नान कुंड',
    },
    title: {
      en: 'Snan Kund (Large Stepped Bathing Basin)',
      hi: 'स्नान कुंड (विशाल सीढ़ीदार स्नान सरोवर)',
    },
    shortDesc: {
      en: 'Spacious stepped stone pond beside the Jataganga riverbank where pilgrims gather quietly along the water steps beneath towering deodars.',
      hi: 'जटागंगा तट के समीप ऊँचे देवदारों की छाया में स्थित विशाल सीढ़ीदार पाषाण सरोवर, जहाँ श्रद्धालु शांतिपूर्वक विश्राम व आचमन करते हैं।',
    },
    body: {
      en: 'Extending south along the eastern Jataganga ghat terrace is the spacious Snan Kund—a broad, pond-like stepped stone bathing basin fed by cool Himalayan mountain water. Multi-tiered dressed stone ghats descend evenly on all four sides toward gently rippling turquoise-emerald water, accented by corner stone lamp pillars and shaded seating. Pilgrims and valley visitors gather peacefully along its stone steps to rest, sprinkle sacred water (achamana), and absorb the quiet cadence of the deodar valley.',
      hi: 'पूर्वी जटागंगा घाट पर दक्षिण की ओर विस्तृत स्नान कुंड एक विशाल सरोवर-सदृश सीढ़ीदार पाषाण जलकुंड है, जो शीतल हिमालयी पर्वतीय जल से परिपूर्ण रहता है। इसके चारों ओर बनी बहु-स्तरीय पाषाण सीढ़ियाँ मंद तरंगित नील-हरित जल तक उतरती हैं, और कोनों पर पाषाण दीप-स्तंभ व विश्राम पीठिकाएँ स्थित हैं। श्रद्धालु व यात्री इन शांत सीढ़ियों पर बैठकर आचमन, विश्राम और देवदार घाटी की अनुपम शांति का अनुभव करते हैं।',
    },
    architectureNote: {
      en: 'Procedural stepped Himalayan ghat pond with three descending granite tiers, gentle vertex-animated water ripples, carved corner diya pillars, brass lotas, stone bench, and peaceful seated and standing visitors.',
      hi: 'तीन सीढ़ीदार ग्रेनाइट स्तरों, कोमल तरंगित जल, कोनों के दीप-स्तंभों, पीतल के लोटों, पाषाण आसन और शांत बैठे व खड़े श्रद्धालुओं से निर्मित प्रक्रियात्मक स्नान कुंड।',
    },
    lore: {
      summary: {
        en: 'Traditional Himalayan stone ghat gathering space reflecting stillness and communal harmony.',
        hi: 'शांति, आचमन और सामुदायिक सद्भाव का पारंपरिक हिमालयी सीढ़ीदार घाट।',
      },
      story: {
        en: 'Across Uttarakhand’s historic river sanctuaries, stepped bathing kunds serve both ritual purity and gentle community fellowship. Pilgrims arriving from distant mountain trails pause on Snan Kund’s cool granite steps, share quiet conversations beside the rippling turquoise pool, and observe morning mist drifting off the Jataganga stream before resuming their darshan.',
        hi: 'उत्तराखंड के प्राचीन तीर्थों में सीढ़ीदार स्नान कुंड न केवल धार्मिक शुद्धि, बल्कि शांत सामुदायिक विश्राम का भी केंद्र रहे हैं। दूर-दराज के पर्वतीय मार्गों से आए श्रद्धालु स्नान कुंड की शीतल पाषाण सीढ़ियों पर बैठकर आचमन करते हैं और जटागंगा की ओर उठती प्रातःकालीन धुंध का शांत आनंद लेते हैं।',
      },
      beliefs: [
        {
          en: 'Stepped ghats invite pilgrims of every age to pause safely near the cooling mountain water.',
          hi: 'सीढ़ीदार घाट सभी आयु वर्ग के यात्रियों को शीतल जल के समीप शांतिपूर्वक विश्राम का अवसर देते हैं।',
        },
        {
          en: 'Keeping rivers and kunds clean is honored as an essential part of respectful pilgrimage.',
          hi: 'नदियों व कुंडों की स्वच्छता बनाए रखना सच्ची तीर्थ-सेवा और प्रकृति-सम्मान का अंग माना जाता है।',
        },
      ],
    },
  },
  {
    id: 'dandeshwar-temple',
    order: 12,
    zoneId: 'dandeshwar-temple',
    position: { x: -30.5, y: 0, z: 2.0 },
    radius: 4.5,
    cameraLookAt: { x: -38.0, y: 2.4, z: 2.0 },
    darshanCue: 'bell',
    category: {
      en: '12 · Western Valley Approach',
      hi: '१२ · पश्चिमी घाटी मार्ग (दंडेश्वर परंपरा)',
    },
    title: {
      en: 'Dandeshwar Temple Approach (West Forest Trail)',
      hi: 'दंडेश्वर मंदिर मार्ग (पश्चिमी देवदार पथ)',
    },
    shortDesc: {
      en: 'Quiet stone pathway beyond the West Gate orienting travelers toward the revered Dandeshwar Shiva temple tradition.',
      hi: 'पश्चिमी द्वार से आगे जाता शांत पाषाण मार्ग, जो श्रद्धालुओं को पूजनीय दंडेश्वर शिव मंदिर परंपरा की दिशा दर्शाता है।',
    },
    body: {
      en: 'Stepping beyond the western stone wall leads onto the peaceful cedar-shaded approach trail oriented toward the historic Dandeshwar Temple tradition—situated along the nearby forested valley road just outside the main Jageshwar complex. Devotees frequently combine darshan of Dandeshwar Mahadev with the main courtyard shrines. This western trail viewpoint offers a calm orientation marker and bilingual lore card (it is a respectful directional viewpoint rather than a literal full-scale reconstruction of the external Dandeshwar compound).',
      hi: 'पश्चिमी पाषाण दीवार से बाहर निकलने पर देवदार की शीतल छाया से घिरा शांत मार्ग निकटवर्ती दंडेश्वर मंदिर परंपरा की दिशा में खुलता है, जो वास्तविक जागेश्वर मुख्य परिसर से थोड़ी दूरी पर वनमार्ग में स्थित है। श्रद्धालु प्रायः जागेश्वर धाम के साथ दंडेश्वर महादेव के दर्शन भी करते हैं। यह पश्चिमी बिंदु एक शांत दिशा-दर्शन स्थल व कथा-परिचय केंद्र के रूप में प्रस्तुत है (न कि बाहरी दंडेश्वर परिसर की पूर्ण वास्तु प्रतिकृति के रूप में)।',
    },
    architectureNote: {
      en: 'Placed on the existing graded West Gate stone stepping trail leading toward the deodar plateau. Historical dates and architectural details of the Dandeshwar group should always be verified via official ASI records.',
      hi: 'यह स्थल पश्चिमी द्वार के बाहर पहले से निर्मित पाषाण पगडंडी पर स्थित है। दंडेश्वर मंदिर समूह की ऐतिहासिक तिथियों व वास्तु विवरण की पुष्टि आधिकारिक ASI अभिलेखों से करें।',
    },
    lore: {
      summary: {
        en: 'Skanda Purana penance tradition linking Dandeshwar with Lord Shiva’s humble mendicant leela.',
        hi: 'स्कंद पुराण परंपरा में भगवान शिव की तपश्चर्या एवं दंडेश्वर महिमा से जुड़ी कथा।',
      },
      story: {
        en: 'Traditional Puranic retellings associated with Darukavana describe Lord Shiva arriving among the valley’s deodar groves carrying a wooden ascetic staff (danda), reflecting serene detachment and humility. Dandeshwar Mahadev—revered locally as one of the tallest and most striking stone temples in the wider Jageshwar valley—commemorates this contemplative teaching. Many pilgrims pause quietly along the forest approach to recall that simplicity and restraint form the true heart of spiritual seeking.',
        hi: 'दारुकावन से जुड़ी पौराणिक कथाओं में भगवान शिव को शांत तपस्वी व दंडधारी रूप में देवदार वनों में विचरण करते स्मरण किया जाता है। व्यापक जागेश्वर घाटी में अत्यंत ऊँचे और भव्य पाषाण शिखर के लिए प्रसिद्ध दंडेश्वर महादेव मंदिर उसी सरलता, संयम और वैराग्य परंपरा का प्रतीक माना जाता है। श्रद्धालु इस शांत वनमार्ग पर ठहरकर विनम्रता और एकांत साधना का महत्व स्मरण करते हैं।',
      },
      beliefs: [
        {
          en: 'Dandeshwar’s name echoes the ascetic staff (danda), symbolizing discipline, humility, and steady focus.',
          hi: '‘दंडेश्वर’ नाम तपस्वी दंड की परंपरा से जुड़ा है, जो अनुशासन, विनम्रता और स्थिर ध्यान का प्रतीक है।',
        },
        {
          en: 'Many devotees honor both Jageshwar and Dandeshwar together during a complete valley pilgrimage.',
          hi: 'पूर्ण घाटी यात्रा में अनेक श्रद्धालु जागेश्वर महादेव व दंडेश्वर महादेव दोनों के दर्शन साथ करते हैं।',
        },
      ],
    },
  },
  {
    id: 'deodar-forest',
    order: 13,
    zoneId: 'deodar-forest',
    position: { x: -41.5, y: 0, z: 2.0 },
    radius: 4.8,
    cameraLookAt: { x: -45.5, y: 3.4, z: 2.0 },
    darshanCue: 'chime',
    category: {
      en: '13 · Sacred Cedar Grove (Darukavana)',
      hi: '१३ · पावन देवदार वन (दारुकावन)',
    },
    title: {
      en: 'Deodar Forest Viewpoint (Darukavana)',
      hi: 'देवदार वन दृश्य स्थल (दारुकावन तपोभूमि)',
    },
    shortDesc: {
      en: 'Circular stone viewpoint beneath towering Cedrus deodara trees, traditionally remembered as the ancient Darukavana sanctuary of the Saptarishis.',
      hi: 'ऊँचे हिमालयी देवदार वृक्षों की छाया में गोलाकार पाषाण स्थल, जिसे पुराणों में सप्तर्षियों की दारुकावन तपोभूमि के रूप में स्मरण किया जाता है।',
    },
    body: {
      en: 'At the western edge of the stepping stone trail sits the quiet circular stone viewpoint surrounded by towering Himalayan deodars (Cedrus deodara). Known in ancient lore as Darukavana—literally the “Cedar Forest”—this serene valley ecosystem cools the stone courtyard, softens monsoon runoff into the Jataganga stream, and scents the mountain air with gentle cedar resin. Visitors often rest on the stone bench here or enter guided Himalayan breath meditation under the evergreen canopy.',
      hi: 'पश्चिमी पाषाण पगडंडी के छोर पर ऊँचे हिमालयी देवदार वृक्षों (Cedrus deodara) से घिरा शांत गोलाकार पाषाण दृश्य स्थल स्थित है। प्राचीन परंपरा में ‘दारुकावन’ नाम से विख्यात यह सदाबहार वन प्रांगण की गर्मी को शांत करता है, वर्षा जल को सहेजकर जटागंगा में प्रवाहित करता है और संपूर्ण घाटी को देवदार की स्निग्ध सुगंध से भर देता है। यात्री यहाँ पाषाण पीठिका पर बैठकर शांत ध्यान और प्राणायाम का अनुभव करते हैं।',
    },
    architectureNote: {
      en: 'Built as a peaceful circular forest terrace with a carved stone resting bench amidst instanced procedural Himalayan deodar trees. The forest meditation cue opens naturally from this plateau.',
      hi: 'प्रक्रियात्मक हिमालयी देवदार वृक्षों के बीच गोलाकार पाषाण चबूतरे व विश्राम आसन से निर्मित शांत स्थल, जहाँ से वन-ध्यान अनुभव आरंभ किया जा सकता है।',
    },
    lore: {
      summary: {
        en: 'Skanda Purana & Linga Purana stories of Darukavana and Saptarishi penance traditions.',
        hi: 'स्कंद पुराण व लिंग पुराण में वर्णित दारुकावन एवं सप्तर्षियों की तपश्चर्या परंपरा।',
      },
      story: {
        en: 'According to legends recounted in the Skanda Purana and Linga Purana, the sacred Darukavana cedar forest was home to the Saptarishis (Seven Great Sages) and their quiet hermitages, where they practiced deep austerity (tapasya). Towering deodars—whose Sanskrit name Devadaru translates to “Timber of the Gods”—have sheltered this valley for generations, reminding visitors that ancient Himalayan heritage honors both carved stone sanctuaries and the living forest around them.',
        hi: 'स्कंद पुराण और लिंग पुराण की कथाओं के अनुसार पावन दारुकावन (देवदार वन) प्राचीन काल में सप्तर्षियों और तपस्वियों की शांत तपोभूमि था। ‘देवदारु’ अर्थात् ‘देवताओं का वृक्ष’ कहलाने वाले ये विशाल सदाबहार वृक्ष पीढ़ियों से इस घाटी की रक्षा करते आए हैं। यह वन यात्रियों को स्मरण कराता है कि हिमालयी विरासत में पाषाण मंदिरों के साथ चारों ओर का जीवंत वन भी उतना ही पूजनीय है।',
      },
      beliefs: [
        {
          en: 'Darukavana is traditionally remembered as a hermitage grove of the Saptarishis practicing peaceful tapasya.',
          hi: 'दारुकावन को सप्तर्षियों की शांत तपश्चर्या एवं साधना-स्थली के रूप में स्मरण किया जाता है।',
        },
        {
          en: 'The name “Deodar” (Devadaru) signifies sacred “timber of the gods,” honored for protection and longevity.',
          hi: '‘देवदार’ (देवदारु) शब्द का अर्थ है ‘देवताओं का वृक्ष’, जिसे दीर्घायु व संरक्षण का प्रतीक माना जाता है।',
        },
      ],
    },
  },
];
