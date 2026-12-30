import { NPCMissionDef } from './simulationTypes';

/**
 * 6 realistic, genuinely completable single-player Temple Life Simulation NPC Missions
 * spanning all 5 required mission categories:
 *   A. Lost Item Mission (2 missions)
 *   B. Temple Direction Mission (1 mission)
 *   C. Guided Visitor Mission (1 mission — live collision-safe escort!)
 *   D. Heritage Discovery Mission (1 mission)
 *   E. Pilgrim Assistance Mission (1 mission — live bridge escort!)
 */
export const NPC_MISSIONS: NPCMissionDef[] = [
  {
    id: 'sim-mission-lost-mala',
    order: 1,
    type: 'lost-item',
    npcId: 'sim-npc-meera',
    npcName: { en: 'Meera Joshi (Visiting Pilgrim)', hi: 'मीरा जोशी (तीर्थयात्री)' },
    npcRole: { en: 'Pilgrim from Haldwani', hi: 'हल्द्वानी से आईं श्रद्धालु' },
    npcHome: { x: -3.2, z: 18.8, lookX: 0.0, lookZ: 14.0 },
    npcAppearance: {
      kurtaColor: 0xb8523d,
      pantColor: 0x4b3528,
      shawlColor: 0xe3b154,
      skinColor: 0xd19c73,
      hairColor: 0x221b17,
      scale: 0.94,
      hasCap: false,
    },
    title: { en: 'The Misplaced Rudraksha Mala', hi: 'खोई हुई रुद्राक्ष माला' },
    summary: {
      en: 'Meera misplaced her prayer Rudraksha mala near the western Deodar gateway while resting.',
      hi: 'मीरा जी ने पश्चिमी देवदार द्वार के पास विश्राम करते समय अपनी रुद्राक्ष माला वहीं छोड़ दी है।',
    },
    objectiveText: {
      en: 'Search near the West Gate stone path (-27, 2) and pick up the Rudraksha Mala (Press E).',
      hi: 'पश्चिमी द्वार के पाषाण पथ पर खोई हुई रुद्राक्ष माला खोजें और E दबाकर उठाएँ।',
    },
    returnObjectiveText: {
      en: 'Return the Rudraksha Mala to Meera Joshi near the South Courtyard approach.',
      hi: 'रुद्राक्ष माला लेकर दक्षिण प्रांगण के पास मीरा जी को लौटाएँ।',
    },
    dialogueIntro: {
      en: 'Namaste! I walked in from the western cedar grove earlier and realized my wooden Rudraksha mala slipped off near the West Gate. Could you kindly find it for me?',
      hi: 'नमस्ते! मैं कुछ देर पहले पश्चिमी देवदार वन की ओर से आई थी और मेरी लकड़ी की रुद्राक्ष माला पश्चिमी द्वार के पास छूट गई। क्या आप कृपया उसे ढूँढने में सहायता करेंगे?',
    },
    dialogueActive: {
      en: 'It should be resting along the flagstones just outside the West Gate, where the cedar shade begins.',
      hi: 'वह पश्चिमी द्वार के ठीक बाहर देवदार की छाया वाले पाषाण मार्ग पर होनी चाहिए।',
    },
    dialogueReady: {
      en: 'You found my mala! Thank you from the bottom of my heart—now I can sit peacefully for my morning prayers.',
      hi: 'आपको मेरी माला मिल गई! हृदय से धन्यवाद—अब मैं शांतिपूर्वक अपनी प्रातःकालीन साधना कर सकूँगी।',
    },
    dialogueComplete: {
      en: 'Thank you again for returning my mala. May your darshan at Jageshwar be serene and blessed.',
      hi: 'मेरी माला लौटाने के लिए पुनः धन्यवाद। आपका जागेश्वर दर्शन शांतिपूर्ण और मंगलमय हो।',
    },
    xpReward: 120,
    lostItem: {
      id: 'lost-item-mala',
      x: -27.4,
      z: 2.3,
      kind: 'mala',
      name: { en: 'Meera’s Rudraksha Mala', hi: 'मीरा जी की रुद्राक्ष माला' },
    },
  },
  {
    id: 'sim-mission-temple-direction',
    order: 2,
    type: 'temple-direction',
    npcId: 'sim-npc-govind',
    npcName: { en: 'Govind Singh Bisht', hi: 'गोविंद सिंह बिष्ट' },
    npcRole: { en: 'Elderly Devotee from Almora', hi: 'अल्मोड़ा से आए वरिष्ठ श्रद्धालु' },
    npcHome: { x: 4.8, z: 6.2, lookX: -2.0, lookZ: 4.0 },
    npcAppearance: {
      kurtaColor: 0xdcd4c4,
      pantColor: 0x4d4a44,
      shawlColor: 0x7b4e2d,
      skinColor: 0xc9926b,
      hairColor: 0x9e9c98,
      scale: 0.98,
      hasCap: true,
    },
    title: { en: 'Directions to Mahamrityunjaya', hi: 'महामृत्युंजय मंदिर का मार्ग' },
    summary: {
      en: 'Govind Ji is looking for the oldest towering shrine in the complex—Mahamrityunjaya Temple.',
      hi: 'गोविंद जी परिसर के सबसे प्राचीन और ऊँचे महामृत्युंजय मंदिर की दिशा पूछ रहे हैं।',
    },
    objectiveText: {
      en: 'Give Govind Ji accurate directions to Mahamrityunjaya Temple and verify the approach in the western courtyard.',
      hi: 'गोविंद जी को महामृत्युंजय मंदिर की सही दिशा बताएँ और पश्चिमी प्रांगण में मंदिर के समक्ष दर्शन करें।',
    },
    returnObjectiveText: {
      en: 'Report back to Govind Ji in the central courtyard that the western lane is clear.',
      hi: 'केंद्रीय प्रांगण में गोविंद जी को सूचित करें कि पश्चिमी मार्ग स्पष्ट और सुगम है।',
    },
    dialogueIntro: {
      en: 'Pranam! My eyesight is not as sharp as it used to be, and with so many stone spires here I got turned around. Which direction leads to the tall Mahamrityunjaya Temple?',
      hi: 'प्रणाम! मेरी दृष्टि अब पहले जैसी तेज नहीं रही और इतने सारे पाषाण शिखरों के बीच मैं दिशा भूल गया। ऊँचे महामृत्युंजय मंदिर की ओर कौन-सा मार्ग जाता है?',
    },
    dialogueActive: {
      en: 'Please walk over toward Mahamrityunjaya Temple in the western courtyard to check the stone steps for me, then let me know.',
      hi: 'कृपया पश्चिमी प्रांगण में महामृत्युंजय मंदिर तक जाकर देख लें कि मार्ग सुगम है, फिर मुझे बताइएगा।',
    },
    dialogueReady: {
      en: 'Wonderful! Knowing the exact western lane makes my walk so much easier. Bless you for guiding an elder.',
      hi: 'बहुत सुंदर! पश्चिमी मार्ग की स्पष्ट जानकारी से मेरा चलना बहुत आसान हो गया। आपकी सहायता के लिए आशीर्वाद।',
    },
    dialogueComplete: {
      en: 'I just had a peaceful darshan of Mahamrityunjaya thanks to your clear directions.',
      hi: 'आपके सही मार्गदर्शन से मुझे महामृत्युंजय मंदिर के शांत दर्शन प्राप्त हुए।',
    },
    xpReward: 110,
    directionPrompt: {
      question: {
        en: 'Which way should Govind Ji walk from the central courtyard to reach Mahamrityunjaya Temple?',
        hi: 'केंद्रीय प्रांगण से महामृत्युंजय मंदिर पहुँचने के लिए गोविंद जी को किस दिशा में जाना चाहिए?',
      },
      choices: [
        {
          id: 'dir-west-tower',
          label: {
            en: 'West-Northwest toward the tallest railed Nagara shikhara',
            hi: 'पश्चिम-उत्तर दिशा में सबसे ऊँचे छतरीदार नागर शिखर की ओर',
          },
          isCorrect: true,
          response: {
            en: 'Ah yes—the tall Nagara tower with the weathered blue railed canopy on the western side! Could you check the approach there and tell me?',
            hi: 'हाँ बिल्कुल—पश्चिमी ओर छतरीदार ऊँचा नागर शिखर! क्या आप वहाँ तक जाकर मार्ग देख लेंगे?',
          },
        },
        {
          id: 'dir-east-bridge',
          label: {
            en: 'East across the red-and-white Jataganga footbridge',
            hi: 'पूर्व की ओर लाल-श्वेत जटागंगा सेतु के पार',
          },
          isCorrect: false,
          response: {
            en: 'Hmm, that leads out to the Jataganga stream and riverside pavilion. Look again inside the western courtyard!',
            hi: 'वह मार्ग तो जटागंगा धारा और नदी तट की ओर जाता है। कृपया प्रांगण के पश्चिमी भाग में देखें!',
          },
        },
        {
          id: 'dir-south-gate',
          label: {
            en: 'South back outside the entry archway',
            hi: 'दक्षिण की ओर मुख्य प्रवेश द्वार से बाहर',
          },
          isCorrect: false,
          response: {
            en: 'That goes back out the South Entrance. Mahamrityunjaya stands right inside the western courtyard.',
            hi: 'वह तो दक्षिण प्रवेश द्वार से बाहर का मार्ग है। महामृत्युंजय मंदिर प्रांगण के भीतर पश्चिमी ओर है।',
          },
        },
      ],
      confirmTargetX: -12.6,
      confirmTargetZ: 2.2,
      confirmLabel: {
        en: 'Mahamrityunjaya Temple Approach',
        hi: 'महामृत्युंजय मंदिर प्रांगण',
      },
    },
  },
  {
    id: 'sim-mission-guided-visitor',
    order: 3,
    type: 'guided-visitor',
    npcId: 'sim-npc-ananya',
    npcName: { en: 'Ananya Verma', hi: 'अनन्या वर्मा' },
    npcRole: { en: 'First-Time Heritage Visitor', hi: 'प्रथम बार आईं विरासत यात्री' },
    npcHome: { x: -2.2, z: 13.8, lookX: 2.6, lookZ: 12.6 },
    npcAppearance: {
      kurtaColor: 0x3b6d82,
      pantColor: 0x2d323b,
      shawlColor: 0xdca54b,
      skinColor: 0xd7a37c,
      hairColor: 0x1e1917,
      scale: 0.93,
      hasCap: false,
    },
    title: { en: 'Escort to Bal Jageshwar Mandapa', hi: 'मुख्य जागेश्वर मंडप तक मार्गदर्शन' },
    summary: {
      en: 'Ananya is visiting Jageshwar for the first time and would love company walking to the Main Jageshwar Temple doorway.',
      hi: 'अनन्या पहली बार जागेश्वर आई हैं और मुख्य जागेश्वर मंदिर के द्वार तक साथ चलना चाहती हैं।',
    },
    objectiveText: {
      en: 'Walk steadily toward the Main Jageshwar Temple doorway (-4, 5.2); Ananya will follow beside you.',
      hi: 'मुख्य जागेश्वर मंदिर के प्रवेश द्वार की ओर धीरे चलें; अनन्या आपके साथ चलेंगी।',
    },
    returnObjectiveText: {
      en: 'Speak with Ananya at the Main Mandapa doorway to complete the guided walk.',
      hi: 'मार्गदर्शन पूर्ण करने हेतु मुख्य मंडप द्वार पर अनन्या से बात करें।',
    },
    dialogueIntro: {
      en: 'Hello! Kamal Kund with its blooming lotuses is so tranquil. It is my very first visit to Jageshwar Dham—would you walk with me up to the Main Jageshwar Mahadev Mandapa so I don’t miss the Nandi and Dvarapala statues?',
      hi: 'नमस्ते! खिलते कमलों वाला कमल कुंड अत्यंत शांत है। यह मेरी जागेश्वर धाम की पहली यात्रा है—क्या आप मेरे साथ मुख्य जागेश्वर महादेव मंडप तक चलेंगे ताकि मैं नंदी और द्वारपालों का दर्शन कर सकूँ?',
    },
    dialogueActive: {
      en: 'Lead the way toward the dark-roofed Main Mandapa in the center-left courtyard—I am right behind you!',
      hi: 'केंद्रीय-बाएँ प्रांगण में स्लेटी छत वाले मुख्य मंडप की ओर चलिए—मैं आपके पीछे आ रही हूँ!',
    },
    dialogueReady: {
      en: 'What an extraordinary doorway—the garlands, standing bell, and carved stone Dvarapalas are unforgettable! Thank you so much for guiding me here.',
      hi: 'कितना अद्भुत प्रवेश द्वार है—गेंदा मालाएँ, पीतल घंटी और नक्काशीदार द्वारपाल अविस्मरणीय हैं! यहाँ तक लाने के लिए बहुत-बहुत धन्यवाद।',
    },
    dialogueComplete: {
      en: 'I feel right at home in Jageshwar now. Thank you for the warm introduction!',
      hi: 'अब मुझे जागेश्वर परिसर में अत्यंत आत्मीयता अनुभव हो रही है। सुंदर मार्गदर्शन के लिए धन्यवाद!',
    },
    xpReward: 150,
    destination: {
      x: -4.0,
      z: 5.2,
      radius: 4.2,
      label: { en: 'Main Jageshwar Mandapa Entrance', hi: 'मुख्य जागेश्वर मंडप प्रवेश द्वार' },
    },
  },
  {
    id: 'sim-mission-heritage-kedarnath',
    order: 4,
    type: 'heritage-discovery',
    npcId: 'sim-npc-raghav',
    npcName: { en: 'Dr. Raghav Pant', hi: 'डॉ. राघव पंत' },
    npcRole: { en: 'Kumaon Architectural Researcher', hi: 'कुमाऊँ वास्तु शोधकर्ता' },
    npcHome: { x: 11.8, z: 7.4, lookX: 14.0, lookZ: -2.0 },
    npcAppearance: {
      kurtaColor: 0x627359,
      pantColor: 0x3b3832,
      shawlColor: 0xc9b58d,
      skinColor: 0xc9936d,
      hairColor: 0x2c2520,
      scale: 1.0,
      hasCap: false,
    },
    title: { en: 'Study the Kedarnath Shikhara', hi: 'केदारनाथ शिखर का वास्तु अध्ययन' },
    summary: {
      en: 'Researcher Dr. Raghav asks you to visit the northeastern Kedarnath Temple and inspect its heritage inscription.',
      hi: 'शोधकर्ता डॉ. राघव आपसे उत्तर-पूर्वी केदारनाथ मंदिर का दर्शन कर उसका विरासत विवरण देखने का अनुरोध करते हैं।',
    },
    objectiveText: {
      en: 'Visit the Kedarnath Temple (17, -2.4) and open its Heritage Discovery plaque (Press E).',
      hi: 'उत्तर-पूर्वी प्रांगण में केदारनाथ मंदिर जाकर E दबाएँ और उसका विरासत विवरण पढ़ें।',
    },
    returnObjectiveText: {
      en: 'Return to Dr. Raghav Pant near the eastern courtyard walkway to share your findings.',
      hi: 'पूर्वी प्रांगण मार्ग पर डॉ. राघव पंत के पास लौटकर अपनी जानकारी साझा करें।',
    },
    dialogueIntro: {
      en: 'Greetings, fellow explorer! I am cataloging Katyuri Nagara shrines across Almora. Could you visit the Kedarnath Temple on the northeastern flank, read its heritage notes, and report back?',
      hi: 'नमस्कार! मैं अल्मोड़ा के कत्यूरी नागर देवालयों का अध्ययन कर रहा हूँ। क्या आप उत्तर-पूर्वी प्रांगण में स्थित केदारनाथ मंदिर जाकर उसका विरासत विवरण पढ़ेंगे और मुझे बताएँगे?',
    },
    dialogueActive: {
      en: 'Follow the open eastern stone lane north past the ochre Mandapa to reach the Kedarnath Temple.',
      hi: 'गेरुआ मंडप के दाईं ओर से खुले पूर्वी पाषाण मार्ग से उत्तर की ओर केदारनाथ मंदिर जाएँ।',
    },
    dialogueReady: {
      en: 'Fascinating—the vertical ratha projections and protective Himalayan slate canopy are signature Katyuri craft! Thank you for assisting my field notes.',
      hi: 'अद्भुत—ऊर्ध्वाधर रथ उभार और सुरक्षात्मक स्लेट छतरी कत्यूरी स्थापत्य की अद्वितीय पहचान हैं! मेरे शोध में सहायता हेतु धन्यवाद।',
    },
    dialogueComplete: {
      en: 'Every stone tower here tells a century-old story. Happy exploring!',
      hi: 'यहाँ का प्रत्येक पाषाण शिखर शताब्दियों की गाथा कहता है। शुभ भ्रमण!',
    },
    xpReward: 135,
    targetDiscoveryId: 'kedarnath-temple',
  },
  {
    id: 'sim-mission-pilgrim-assist',
    order: 5,
    type: 'pilgrim-assistance',
    npcId: 'sim-npc-harish',
    npcName: { en: 'Harish Chandra Tiwari', hi: 'हरीश चंद्र तिवारी' },
    npcRole: { en: 'Senior Pilgrim Seeking Rest', hi: 'विश्राम की खोज में वरिष्ठ यात्री' },
    npcHome: { x: 23.8, z: -0.6, lookX: 34.0, lookZ: 0.0 },
    npcAppearance: {
      kurtaColor: 0xd4a455,
      pantColor: 0x4b4238,
      shawlColor: 0x8f4034,
      skinColor: 0xc89068,
      hairColor: 0xb2b0ab,
      scale: 0.96,
      hasCap: true,
    },
    title: { en: 'Safe Crossing Over Jataganga', hi: 'जटागंगा सेतु पर सुरक्षित मार्गदर्शन' },
    summary: {
      en: 'Harish Ji would appreciate a steady companion while crossing the Jataganga footbridge to the quiet eastern riverbank.',
      hi: 'हरीश जी जटागंगा पैदल सेतु पार कर शांत पूर्वी नदी तट तक जाने के लिए आपका साथ चाहते हैं।',
    },
    objectiveText: {
      en: 'Guide Harish Ji gently across the red-and-white East Gate footbridge to the eastern riverbank (46.5, 0.8).',
      hi: 'हरीश जी के साथ पूर्वी द्वार का लाल-श्वेत सेतु पार कर पूर्वी नदी तट (46.5, 0.8) तक चलें।',
    },
    returnObjectiveText: {
      en: 'Speak with Harish Ji on the eastern riverbank to ensure he is comfortably settled.',
      hi: 'पूर्वी नदी तट पर हरीश जी से बात कर उनका कुशलक्षेम पूछें।',
    },
    dialogueIntro: {
      en: 'Namaste, beta. I heard the sound of the Jataganga stream just outside the East Gate and want to sit quietly on the far bank. Would you walk beside me across the footbridge?',
      hi: 'नमस्ते बेटा। पूर्वी द्वार के बाहर जटागंगा की मधुर ध्वनि सुनकर मन उस पार शांत तट पर बैठने का कर रहा है। क्या आप सेतु पार करने में मेरे साथ चलेंगे?',
    },
    dialogueActive: {
      en: 'Let us walk calmly across the red-and-white bridge together—no hurry at all.',
      hi: 'आइए धीरे-धीरे लाल-श्वेत सेतु पार करें—बिल्कुल शांति से।',
    },
    dialogueReady: {
      en: 'Ah, the cool river breeze and cedar shade feel wonderful! Thank you for walking me safely across the Jataganga.',
      hi: 'वाह, नदी की शीतल पवन और देवदार की छाया अत्यंत सुखद है! जटागंगा सेतु सुरक्षित पार कराने के लिए कोटि-कोटि धन्यवाद।',
    },
    dialogueComplete: {
      en: 'I will rest here listening to the stream for a while. Safe travels on your darshan!',
      hi: 'मैं थोड़ी देर यहाँ जलधारा का संगीत सुनते हुए विश्राम करूँगा। आपकी यात्रा मंगलमय हो!',
    },
    xpReward: 165,
    destination: {
      x: 46.5,
      z: 0.8,
      radius: 4.6,
      label: { en: 'Jataganga Eastern Riverbank Rest', hi: 'जटागंगा पूर्वी नदी तट विश्राम स्थल' },
    },
  },
  {
    id: 'sim-mission-lost-kalash',
    order: 6,
    type: 'lost-item',
    npcId: 'sim-npc-devi',
    npcName: { en: 'Devi Prasad Sharma', hi: 'देवी प्रसाद शर्मा' },
    npcRole: { en: 'Courtyard Ritual Helper', hi: 'प्रांगण पूजा सहायक' },
    npcHome: { x: -8.6, z: 7.4, lookX: -5.0, lookZ: 4.0 },
    npcAppearance: {
      kurtaColor: 0xe38a3b,
      pantColor: 0xdfd8c8,
      shawlColor: 0xa63a2a,
      skinColor: 0xcf976f,
      hairColor: 0x26201c,
      scale: 0.99,
      hasCap: false,
    },
    title: { en: 'The Missing Copper Jal Kalash', hi: 'खोया हुआ ताम्र जल कलश' },
    summary: {
      en: 'Devi Prasad set down a ceremonial copper water kalash near the northeastern Surya shrines before afternoon preparations.',
      hi: 'देवी प्रसाद जी ने दोपहर की पूजा तैयारी के समय उत्तर-पूर्वी सूर्य मंदिरों के पास ताम्र जल कलश रख दिया था।',
    },
    objectiveText: {
      en: 'Find the Copper Jal Kalash near the Northeast Surya Shrine (19.6, -9.2) and pick it up (Press E).',
      hi: 'उत्तर-पूर्वी सूर्य मंदिर के पास (19.6, -9.2) ताम्र जल कलश खोजें और E दबाकर उठाएँ।',
    },
    returnObjectiveText: {
      en: 'Bring the Copper Jal Kalash back to Devi Prasad near Pushti Devi Temple.',
      hi: 'ताम्र जल कलश लेकर पुष्टि देवी मंदिर के पास देवी प्रसाद जी को दें।',
    },
    dialogueIntro: {
      en: 'Har Har Mahadev! While arranging flowers around the eastern Surya shrines, I set down our small copper Jal Kalash and walked back empty-handed. Could you help retrieve it?',
      hi: 'हर हर महादेव! पूर्वी सूर्य देवालयों में पुष्प सजाते समय मैं हमारा छोटा ताम्र जल कलश वहीं रख आया। क्या आप कृपया उसे लाने में सहायता करेंगे?',
    },
    dialogueActive: {
      en: 'Check along the quiet stone terrace beside the Navagraha & Surya shrines in the northeast corner.',
      hi: 'उत्तर-पूर्वी कोने में नवग्रह व सूर्य मंदिरों के पास शांत पाषाण चबूतरे पर देखें।',
    },
    dialogueReady: {
      en: 'Shabash! Our Almora copper kalash is back in time for Abhishek preparations. Thank you sincerely!',
      hi: 'बहुत सुंदर! हमारा अल्मोड़ा ताम्र कलश अभिषेक तैयारी के लिए समय पर मिल गया। हृदय से आभार!',
    },
    dialogueComplete: {
      en: 'Everything is ready for the next temple offering thanks to your help.',
      hi: 'आपकी सहायता से आगामी पूजा की संपूर्ण तैयारी पूर्ण हो गई है।',
    },
    xpReward: 130,
    lostItem: {
      id: 'lost-item-kalash',
      x: 19.6,
      z: -9.2,
      kind: 'kalash',
      name: { en: 'Copper Jal Kalash', hi: 'ताम्र जल कलश' },
    },
  },
];
