import { AvatarPreset, Language, PerformancePreset, SeasonType, TimeOfDay, WeatherType } from './types';

export interface UiCopy {
  title: string;
  subtitle: string;
  locationLine: string;
  beginDarshan: string;
  resumeDarshan: string;
  preparingWorld: string;
  guidedMode: string;
  freeMode: string;
  guidedDesc: string;
  freeDesc: string;
  controlsHintDesktop: string;
  controlsHintMobile: string;
  discovered: string;
  allDiscovered: string;
  interactPrompt: string;
  interactTap: string;
  speakPrompt: string;
  speakTap: string;
  lightDiyaPrompt: string;
  lightDiyaTap: string;
  npcGreetingKicker: string;
  bellLabel: string;
  muteLabel: string;
  unmuteLabel: string;
  discoveryList: string;
  quizLabel: string;
  pauseLabel: string;
  settingsLabel: string;
  helpLabel: string;
  aboutLabel: string;
  completionLabel: string;
  close: string;
  continueExploring: string;
  timeOfDay: Record<TimeOfDay, string>;
  weatherLabels: Record<WeatherType, string>;
  seasonLabel: string;
  seasonLabels: Record<SeasonType, string>;
  qualityLabels: Record<PerformancePreset, string>;
  avatarPresets: Record<AvatarPreset, string>;
  avatarSection: string;
  kumaoniCapLabel: string;
  saffronShawlLabel: string;
  compassHeading: string;
  metersUnit: string;
  cameraThird: string;
  cameraFirst: string;
  runLabel: string;
  walkLabel: string;
  fullscreenLabel: string;
  minimapLabel: string;
  interactiveMapLabel: string;
  mapTitle: string;
  mapSubtitle: string;
  setGpsPin: string;
  clearGpsPin: string;
  fastTravel: string;
  autoDarshanOn: string;
  autoDarshanOff: string;
  autoDarshanLabel: string;
  aiDarshanPrev: string;
  aiDarshanNext: string;
  aiDarshanPause: string;
  aiDarshanResume: string;
  aiDarshanManual: string;
  aiDarshanStepPrefix: string;
  photoModeLabel: string;
  postcardTitle: string;
  downloadPostcard: string;
  retakePostcard: string;
  photoZoomLabel: string;
  photoFilterLabel: string;
  photoFilters: Record<'natural' | 'golden-dawn' | 'himalayan-mist' | 'classic-warmth', string>;
  photoAngleLabel: string;
  photoSelfieOn: string;
  photoSelfieOff: string;
  deepdaanLabel: string;
  deepdaanPrompt: string;
  deepdaanTap: string;
  listenButton: string;
  stopListeningButton: string;
  collectiblesLabel: string;
  parikramaLabel: string;
  parikramaComplete: string;
  diyaLitBadge: string;
  milestonesTitle: string;
  milestoneFirst: string;
  milestoneHalf: string;
  milestoneAll: string;
  milestoneScholar: string;
  milestoneCollector: string;
  milestoneParikrama: string;
  focusCompass: string;
  readAgain: string;
  undiscoveredHint: string;
  asiNotice: string;
  approximationNotice: string;
  quizTitle: string;
  quizIntro: string;
  quizNext: string;
  quizFinish: string;
  quizRetake: string;
  quizScoreLabel: string;
  quizCorrect: string;
  quizIncorrect: string;
  settingsTitle: string;
  audioSection: string;
  masterVolume: string;
  ambientVolume: string;
  bellVolume: string;
  droneVolume: string;
  droneToggle: string;
  droneNote: string;
  controlsSection: string;
  cameraView: string;
  lookSensitivity: string;
  walkSpeed: string;
  graphicsSection: string;
  performancePreset: string;
  showMinimapToggle: string;
  progressSection: string;
  resetProgress: string;
  confirmReset: string;
  cancel: string;
  pauseTitle: string;
  helpTitle: string;
  aboutTitle: string;
  completionTitle: string;
  completionSubtitle: string;
  reviewCardTitle: string;
  reviewCardDesc: string;
  reviewQrPlaceholder: string;
  reviewButtonDisabled: string;
  reviewButtonOpen: string;
  noRewardNotice: string;
  feedbackLabel: string;
  feedbackPlaceholder: string;
  copyFeedback: string;
  copied: string;
  emailFeedback: string;
  supportCardTitle: string;
  supportCardDesc: string;
  supportQrPlaceholder: string;
  supportRecipientLabel: string;
  supportRecipientEmpty: string;
  voluntaryNotice: string;
  riddleMode: string;
  riddleDesc: string;
  riddleComplete: string;
  riddleHintBtn: string;
  shankhLabel: string;
  damaruLabel: string;
  audioPanelLabel: string;
  aartiMusicTitle: string;
  aartiTrackJagdish: string;
  aartiTrackShiv: string;
  aartiPlay: string;
  aartiStop: string;
  aartiVolumeLabel: string;
  performAartiLabel: string;
  cutawayOnLabel: string;
  cutawayOffLabel: string;
  cairnTitle: string;
  rubbingTitle: string;
  meditationTitle: string;
  certificateTitle: string;
  certificateDesc: string;
  certificateNameLabel: string;
  certificateNamePlaceholder: string;
  certificateCaptureBtn: string;
  certificateDownloadBtn: string;
  milestoneAarti: string;
  milestoneCairn: string;
  milestoneRubbing: string;
  milestoneMeditation: string;
  milestoneRiddle: string;
  webglUnavailableTitle: string;
  webglUnavailableBody: string;
  errorTitle: string;
  errorBody: string;
  reloadButton: string;
  // Polish pass: Audio diagnostics, Accessibility, Unstuck, Backup & Section Resets
  audioDiagnosticsLabel: string;
  audioSourceLocal: string;
  audioSourceProcedural: string;
  audioSourceChecking: string;
  audioSourceUnknown: string;
  testSoundLabel: string;
  stopTestLabel: string;
  audioMutedNote: string;
  accessibilitySection: string;
  largeHudTextLabel: string;
  largeHudTextDesc: string;
  swapTouchLayoutLabel: string;
  swapTouchLayoutDesc: string;
  fpsCounterLabel: string;
  fpsCounterDesc: string;
  returnToSafePath: string;
  saveBackupSection: string;
  exportSaveJson: string;
  importSaveJson: string;
  exportSuccess: string;
  importSuccess: string;
  importError: string;
  resetSectionTitle: string;
  resetQuizLabel: string;
  resetCollectiblesLabel: string;
  resetMissionsLabel: string;
  resetQuizDone: string;
  resetCollectiblesDone: string;
  resetMissionsDone: string;
  versionLabel: string;
  // 5-Zone heritage structure & Lore/Beliefs tabs
  allZonesLabel: string;
  heritageZonesLabel: string;
  overviewTabLabel: string;
  loreTabLabel: string;
  beliefsHeading: string;
  loreAsiReminder: string;
  freeExploreUnlockedNote: string;
  listenLoreHint: string;
}

export const UI_COPY: Record<Language, UiCopy> = {
  en: {
    title: 'Jageshwar Dham Virtual Darshan',
    subtitle: 'A peaceful 3D walk through a Himalayan deodar valley inspired by Jageshwar Dham',
    locationLine: 'Almora District, Uttarakhand · North Indian Nagara Style · ASI-Protected Heritage',
    beginDarshan: 'Begin Darshan',
    resumeDarshan: 'Resume Exploration',
    preparingWorld: 'Preparing stone courtyard and deodar valley…',
    guidedMode: 'Guided Mode',
    freeMode: 'Free Mode',
    guidedDesc: 'Soft golden beacons, compass guidance & minimap markers',
    freeDesc: 'Pure unguided contemplation across the valley',
    controlsHintDesktop: 'WASD / Arrows Move · Shift Run · Mouse Drag Look · E Interact · M Map · Esc Pause',
    controlsHintMobile: 'Left Joystick Move · Drag Right Side to Look · Tap Map or Interact near Shrines & Pilgrims',
    discovered: 'Discovered',
    allDiscovered: 'All 13 Points Discovered',
    interactPrompt: 'Press E to Read',
    interactTap: 'Interact',
    speakPrompt: 'Press E to Speak',
    speakTap: 'Speak',
    lightDiyaPrompt: 'Press E to Light Diya',
    lightDiyaTap: 'Light Diya',
    npcGreetingKicker: 'Fellow Pilgrim · Courtyard Conversation',
    bellLabel: 'Ring Bell',
    muteLabel: 'Mute',
    unmuteLabel: 'Unmute',
    discoveryList: 'Discoveries',
    quizLabel: 'Heritage Quiz',
    pauseLabel: 'Menu',
    settingsLabel: 'Settings',
    helpLabel: 'Controls & Help',
    aboutLabel: 'About & Notes',
    completionLabel: 'Completion',
    close: 'Close',
    continueExploring: 'Return to Courtyard',
    timeOfDay: {
      morning: 'Morning',
      day: 'Day',
      evening: 'Evening',
      night: 'Night',
    },
    weatherLabels: {
      clear: 'Clear',
      mist: 'Mist',
      drizzle: 'Drizzle',
      snow: 'Snow',
    },
    seasonLabel: 'Himalayan Season',
    seasonLabels: {
      spring: 'Spring',
      monsoon: 'Monsoon',
      winter: 'Winter',
    },
    qualityLabels: {
      auto: 'Auto',
      low: 'Low',
      balanced: 'Balanced',
      high: 'High',
    },
    avatarPresets: {
      youth: 'Youth',
      elder: 'Elder',
      child: 'Child',
    },
    avatarSection: 'Pilgrim Appearance',
    kumaoniCapLabel: 'Traditional Kumaoni Cap',
    saffronShawlLabel: 'Saffron Angavastram Shawl',
    compassHeading: 'Nearest Undiscovered',
    metersUnit: 'm',
    cameraThird: '3rd Person',
    cameraFirst: '1st Person',
    runLabel: 'Run',
    walkLabel: 'Walk',
    fullscreenLabel: 'Fullscreen',
    minimapLabel: 'Map (M)',
    interactiveMapLabel: 'Valley Map',
    mapTitle: 'Interactive Valley Map',
    mapSubtitle: 'Select any landmark to set a glowing saffron GPS path or fast travel peacefully.',
    setGpsPin: 'Set GPS Pin',
    clearGpsPin: 'Clear GPS Pin',
    fastTravel: 'Fast Travel',
    autoDarshanOn: 'Stop AI Darshan',
    autoDarshanOff: 'Start AI Darshan',
    autoDarshanLabel: 'AI Darshan',
    aiDarshanPrev: 'Prev Shrine',
    aiDarshanNext: 'Next Shrine',
    aiDarshanPause: 'Pause',
    aiDarshanResume: 'Resume',
    aiDarshanManual: 'Manual Walk',
    aiDarshanStepPrefix: 'Shrine',
    photoModeLabel: 'Postcard',
    postcardTitle: 'Jageshwar Dham Postcard',
    downloadPostcard: 'Download PNG',
    retakePostcard: 'Capture Fresh View',
    photoZoomLabel: 'Optical Zoom',
    photoFilterLabel: 'Color Mood',
    photoFilters: {
      natural: 'Natural',
      'golden-dawn': 'Golden Dawn',
      'himalayan-mist': 'Himalayan Mist',
      'classic-warmth': 'Classic Warmth',
    },
    photoAngleLabel: 'Camera Angle',
    photoSelfieOn: 'Portrait Selfie (Namaste)',
    photoSelfieOff: 'Scenic Valley View',
    deepdaanLabel: 'Float Diya (Deepdaan)',
    deepdaanPrompt: 'Press E to Release Floating Diya',
    deepdaanTap: 'Float Diya',
    listenButton: 'Listen',
    stopListeningButton: 'Stop Voice',
    collectiblesLabel: 'Offerings',
    parikramaLabel: 'Parikrama',
    parikramaComplete: 'Parikrama Complete',
    diyaLitBadge: 'Oil Lamps Lit',
    milestonesTitle: 'Milestones',
    milestoneFirst: 'First Threshold (1/13)',
    milestoneHalf: 'Valley Explorer (4/13)',
    milestoneAll: 'Complete Darshan (All 5 Zones)',
    milestoneScholar: 'Heritage Scholar (Quiz 4+/9)',
    milestoneCollector: 'Himalayan Seeker (12/12 Offerings)',
    milestoneParikrama: 'Clockwise Parikrama Complete',
    focusCompass: 'Guide Here',
    readAgain: 'Read Note',
    undiscoveredHint: 'Explore the complex to discover this location.',
    asiNotice: 'Historical details are intentionally conservative and should be verified against official Archaeological Survey of India (ASI) records.',
    approximationNotice: 'Every 3D temple, statue, shrine, bridge, and tree is a procedural artistic approximation—not an exact architectural replica.',
    quizTitle: 'Jageshwar Heritage Quiz',
    quizIntro: 'Nine concise questions (6 core heritage + 3 optional lore & belief) based on the notes in this virtual darshan.',
    quizNext: 'Next Question',
    quizFinish: 'View Result',
    quizRetake: 'Retake Quiz',
    quizScoreLabel: 'Score',
    quizCorrect: 'Correct',
    quizIncorrect: 'Review Note',
    settingsTitle: 'Settings',
    audioSection: 'Procedural Soundscape',
    masterVolume: 'Master Volume',
    ambientVolume: 'Wind, Rain & Himalayan Birds',
    bellVolume: 'Bronze Temple Bell',
    droneVolume: 'Soft Om Harmonic Drone',
    droneToggle: 'Enable Soft Harmonic Drone',
    droneNote: 'Optional meditative harmonic drone (off by default).',
    controlsSection: 'Movement & Camera',
    cameraView: 'Camera View',
    lookSensitivity: 'Look Sensitivity',
    walkSpeed: 'Walk Speed',
    graphicsSection: 'Graphics & Atmosphere',
    performancePreset: 'Performance Preset',
    showMinimapToggle: 'Show Minimap',
    progressSection: 'Saved Progress',
    resetProgress: 'Reset Discoveries, Offerings & Quiz',
    confirmReset: 'Confirm Reset',
    cancel: 'Cancel',
    pauseTitle: 'Darshan Paused',
    helpTitle: 'Controls & Exploration Guide',
    aboutTitle: 'About Jageshwar Dham Virtual Darshan',
    completionTitle: 'Darshan Complete',
    completionSubtitle: 'You have visited all 13 heritage viewpoints across the 5 zones: Ancient Jageshwar, Main Temple Complex, Dandeshwar approach, Jata Ganga, and Deodar Forest.',
    reviewCardTitle: 'Share Feedback & Review',
    reviewCardDesc: 'Your respectful suggestions help improve this educational heritage experience.',
    reviewQrPlaceholder: 'Review QR Placeholder (Not Configured)',
    reviewButtonDisabled: 'External Review Link Not Set',
    reviewButtonOpen: 'Open External Review Page',
    noRewardNotice: 'No in-game rewards, items, or unlocks are given for leaving a review.',
    feedbackLabel: 'Optional Feedback Note',
    feedbackPlaceholder: 'Write a calm note or suggestion about your experience…',
    copyFeedback: 'Copy Note',
    copied: 'Copied',
    emailFeedback: 'Email Note',
    supportCardTitle: 'Voluntary Support',
    supportCardDesc: 'This virtual darshan is shared freely for peaceful cultural exploration.',
    supportQrPlaceholder: 'Voluntary Support QR Placeholder',
    supportRecipientLabel: 'Recipient',
    supportRecipientEmpty: 'Not configured (set in src/data/appConfig.ts)',
    voluntaryNotice: '100% Voluntary — This game is completely free without any payment.',
    riddleMode: 'Riddle Trail',
    riddleDesc: 'Solve 5 poetic Kumaoni clues to uncover hidden sanctuary landmarks',
    riddleComplete: 'All 5 Kumaoni Riddles Solved',
    riddleHintBtn: 'Gentle Hint',
    shankhLabel: 'Shankh',
    damaruLabel: 'Damaru',
    audioPanelLabel: 'Aarti & Sound',
    aartiMusicTitle: 'Procedural Aarti Melodies',
    aartiTrackJagdish: 'Om Jai Jagdish Hare',
    aartiTrackShiv: 'Shiv Aarti · Karpur Gauram',
    aartiPlay: 'Play Aarti',
    aartiStop: 'Stop Aarti',
    aartiVolumeLabel: 'Aarti Instrumental Volume',
    performAartiLabel: 'Perform Aarti',
    cutawayOnLabel: 'Exit Cutaway',
    cutawayOffLabel: 'Architecture Cutaway',
    cairnTitle: 'Jataganga Stone Balancing',
    rubbingTitle: 'Stone Carving Rubbing',
    meditationTitle: 'Himalayan Guided Meditation',
    certificateTitle: 'Personalized Darshan Certificate',
    certificateDesc: 'Enter your name and download a high-resolution PNG keepsake card with your snapshot and heritage badges.',
    certificateNameLabel: 'Pilgrim / Explorer Name',
    certificateNamePlaceholder: 'Enter your name (optional)…',
    certificateCaptureBtn: 'Use Fresh 3D View',
    certificateDownloadBtn: 'Download Certificate PNG',
    milestoneAarti: 'Sanctum Aarti & Flower Offering',
    milestoneCairn: 'Jataganga 5-Stone Cairn Balanced',
    milestoneRubbing: 'Ancient Carving Relief Revealed',
    milestoneMeditation: 'Deodar Valley Mindful Breath',
    milestoneRiddle: 'Kumaoni Riddle Trail (5/5)',
    webglUnavailableTitle: '3D View Unavailable',
    webglUnavailableBody: 'WebGL could not be initialized in this browser session. Please enable hardware acceleration or try a modern desktop or mobile browser.',
    errorTitle: 'Something Went Quietly Wrong',
    errorBody: 'The 3D exploration encountered an unexpected error. You can safely reload to continue your darshan.',
    reloadButton: 'Reload Experience',
    audioDiagnosticsLabel: 'Audio Source Status',
    audioSourceLocal: 'Local /audio/',
    audioSourceProcedural: 'Procedural Fallback',
    audioSourceChecking: 'Checking…',
    audioSourceUnknown: 'Ready on Tap',
    testSoundLabel: 'Test Sound',
    stopTestLabel: 'Stop',
    audioMutedNote: 'Audio is currently muted — unmute from the HUD to hear tests.',
    accessibilitySection: 'Accessibility & Layout',
    largeHudTextLabel: 'Large-Text HUD',
    largeHudTextDesc: 'Increases readability across HUD badges, prompts, and dialogs.',
    swapTouchLayoutLabel: 'Swap Touch Controls (L / R)',
    swapTouchLayoutDesc: 'Places movement joystick on the right and action rings on the left for mobile.',
    fpsCounterLabel: 'FPS Counter',
    fpsCounterDesc: 'Shows a compact live frame-rate readout for performance testing.',
    returnToSafePath: 'Return to Safe Path',
    saveBackupSection: 'Save Backup (JSON)',
    exportSaveJson: 'Export JSON',
    importSaveJson: 'Import JSON',
    exportSuccess: 'Save backup downloaded as JSON.',
    importSuccess: 'Backup imported and restored cleanly.',
    importError: 'Could not import save file — please choose a valid Jageshwar JSON backup.',
    resetSectionTitle: 'Section Resets',
    resetQuizLabel: 'Reset Quiz',
    resetCollectiblesLabel: 'Reset Collectibles',
    resetMissionsLabel: 'Reset Missions',
    resetQuizDone: 'Heritage quiz score cleared.',
    resetCollectiblesDone: 'Offerings and treasure album cleared.',
    resetMissionsDone: 'Pilgrim and daily missions cleared.',
    versionLabel: 'Build',
    allZonesLabel: 'All Zones',
    heritageZonesLabel: '5 Heritage Zones',
    overviewTabLabel: 'Overview',
    loreTabLabel: 'Lore & Beliefs',
    beliefsHeading: 'Key Traditions & Local Beliefs',
    loreAsiReminder: 'Mythological stories reflect living devotional traditions; please verify historical dates, inscriptions, and architectural specifics via official ASI records.',
    freeExploreUnlockedNote: 'All 5 zones are open for Free Exploration anytime.',
    listenLoreHint: 'Reads active tab in English',
  },
  hi: {
    title: 'जागेश्वर धाम वर्चुअल दर्शन',
    subtitle: 'जागेश्वर धाम से प्रेरित हिमालयी देवदार घाटी में एक शांत 3D भ्रमण',
    locationLine: 'अल्मोड़ा जिला, उत्तराखंड · उत्तर भारतीय नागर शैली · ASI संरक्षित विरासत',
    beginDarshan: 'दर्शन आरंभ करें',
    resumeDarshan: 'भ्रमण जारी रखें',
    preparingWorld: 'पाषाण प्रांगण और देवदार घाटी तैयार की जा रही है…',
    guidedMode: 'मार्गदर्शित मोड',
    freeMode: 'स्वतंत्र मोड',
    guidedDesc: 'सौम्य प्रकाश स्तंभ, दिशा सूचक और मानचित्र संकेत',
    freeDesc: 'बिना किसी संकेत के घाटी का शांत स्वतंत्र भ्रमण',
    controlsHintDesktop: 'WASD / तीर चलें · Shift तेज़ चलें · माउस ड्रैग देखें · E संवाद · M मानचित्र · Esc विराम',
    controlsHintMobile: 'बायाँ जॉयस्टिक चलें · दायाँ भाग ड्रैग करें · मंदिर व यात्रियों के पास संवाद टैप करें',
    discovered: 'खोजे गए',
    allDiscovered: 'सभी 13 स्थल पूर्ण',
    interactPrompt: 'पढ़ने के लिए E दबाएँ',
    interactTap: 'जानकारी देखें',
    speakPrompt: 'बात करने के लिए E दबाएँ',
    speakTap: 'संवाद करें',
    lightDiyaPrompt: 'दीपक प्रज्वलित करने हेतु E दबाएँ',
    lightDiyaTap: 'दीपक जलाएँ',
    npcGreetingKicker: 'सहयात्री · प्रांगण संवाद',
    bellLabel: 'घंटी बजाएँ',
    muteLabel: 'मौन',
    unmuteLabel: 'ध्वनि चालू',
    discoveryList: 'स्थल सूची',
    quizLabel: 'विरासत प्रश्नोत्तरी',
    pauseLabel: 'मेनू',
    settingsLabel: 'सेटिंग्स',
    helpLabel: 'नियंत्रण एवं सहायता',
    aboutLabel: 'परिचय एवं नोट्स',
    completionLabel: 'पूर्णता',
    close: 'बंद करें',
    continueExploring: 'प्रांगण में लौटें',
    timeOfDay: {
      morning: 'प्रातः',
      day: 'दिवस',
      evening: 'संध्या',
      night: 'रात्रि',
    },
    weatherLabels: {
      clear: 'स्वच्छ',
      mist: 'कोहरा',
      drizzle: 'फुहार',
      snow: 'हिमपात',
    },
    seasonLabel: 'हिमालयी ऋतु',
    seasonLabels: {
      spring: 'वसंत',
      monsoon: 'वर्षा',
      winter: 'शिशिर',
    },
    qualityLabels: {
      auto: 'स्वतः',
      low: 'निम्न',
      balanced: 'संतुलित',
      high: 'उच्च',
    },
    avatarPresets: {
      youth: 'युवा',
      elder: 'वरिष्ठ',
      child: 'बालक',
    },
    avatarSection: 'यात्री स्वरूप',
    kumaoniCapLabel: 'पारंपरिक कुमाऊँनी टोपी',
    saffronShawlLabel: 'केसरिया अंगवस्त्रम शॉल',
    compassHeading: 'निकटतम अज्ञात स्थल',
    metersUnit: 'मी',
    cameraThird: 'तृतीय दृश्य',
    cameraFirst: 'प्रथम दृश्य',
    runLabel: 'तेज़',
    walkLabel: 'सौम्य',
    fullscreenLabel: 'पूर्ण स्क्रीन',
    minimapLabel: 'मानचित्र (M)',
    interactiveMapLabel: 'घाटी मानचित्र',
    mapTitle: 'इंटरैक्टिव घाटी मानचित्र',
    mapSubtitle: 'किसी भी स्थल को चुनें — केसरिया GPS मार्ग देखें या त्वरित यात्रा करें।',
    setGpsPin: 'GPS पिन सेट करें',
    clearGpsPin: 'GPS पिन हटाएँ',
    fastTravel: 'त्वरित यात्रा',
    autoDarshanOn: 'AI दर्शन रोकें',
    autoDarshanOff: 'AI दर्शन आरंभ करें',
    autoDarshanLabel: 'AI दर्शन',
    aiDarshanPrev: 'पिछला मंदिर',
    aiDarshanNext: 'अगला मंदिर',
    aiDarshanPause: 'विराम',
    aiDarshanResume: 'जारी रखें',
    aiDarshanManual: 'स्वयं चलें',
    aiDarshanStepPrefix: 'मंदिर',
    photoModeLabel: 'पोस्टकार्ड',
    postcardTitle: 'जागेश्वर धाम पोस्टकार्ड',
    downloadPostcard: 'PNG डाउनलोड करें',
    retakePostcard: 'नया दृश्य कैप्चर करें',
    photoZoomLabel: 'ऑप्टिकल ज़ूम',
    photoFilterLabel: 'रंग परिवेश',
    photoFilters: {
      natural: 'प्राकृतिक',
      'golden-dawn': 'स्वर्णिम प्रभात',
      'himalayan-mist': 'हिमालयी धुंध',
      'classic-warmth': 'शास्त्रीय ऊष्मा',
    },
    photoAngleLabel: 'कैमरा कोण',
    photoSelfieOn: 'यात्री सेल्फी (नमस्ते)',
    photoSelfieOff: 'घाटी दृश्य',
    deepdaanLabel: 'कुंड दीपदान करें',
    deepdaanPrompt: 'जल में दीप प्रवाहित करने हेतु E दबाएँ',
    deepdaanTap: 'दीपदान करें',
    listenButton: 'सुनें',
    stopListeningButton: 'ध्वनि रोकें',
    collectiblesLabel: 'पुष्प व रुद्राक्ष',
    parikramaLabel: 'परिक्रमा',
    parikramaComplete: 'परिक्रमा पूर्ण',
    diyaLitBadge: 'दीपक प्रज्वलित',
    milestonesTitle: 'उपलब्धियाँ',
    milestoneFirst: 'प्रथम प्रवेश (1/13)',
    milestoneHalf: 'घाटी पथिक (4/13)',
    milestoneAll: 'पूर्ण दर्शन (सभी 5 क्षेत्र)',
    milestoneScholar: 'विरासत जिज्ञासु (प्रश्नोत्तरी 4+/9)',
    milestoneCollector: 'हिमालयी साधक (12/12 पुष्प व रुद्राक्ष)',
    milestoneParikrama: 'दक्षिणावर्त परिक्रमा पूर्ण',
    focusCompass: 'दिशा दिखाएँ',
    readAgain: 'पुनः पढ़ें',
    undiscoveredHint: 'इस स्थल की जानकारी के लिए मंदिर प्रांगण का भ्रमण करें।',
    asiNotice: 'ऐतिहासिक विवरण संक्षिप्त व संतुलित हैं; कृपया इन्हें भारतीय पुरातत्व सर्वेक्षण (ASI) के आधिकारिक अभिलेखों से सत्यापित करें।',
    approximationNotice: 'प्रत्येक 3D मंदिर, मूर्ति, लघु देवालय, सेतु और वृक्ष एक कलात्मक प्रक्रियात्मक रूपांतरण है, सटीक प्रतिकृति नहीं।',
    quizTitle: 'जागेश्वर विरासत प्रश्नोत्तरी',
    quizIntro: 'इस वर्चुअल दर्शन के संतुलित ऐतिहासिक व कथा नोट्स पर आधारित 9 प्रश्न (6 मुख्य विरासत + 3 वैकल्पिक कथा व मान्यता)।',
    quizNext: 'अगला प्रश्न',
    quizFinish: 'परिणाम देखें',
    quizRetake: 'पुनः प्रयास करें',
    quizScoreLabel: 'अंक',
    quizCorrect: 'सही उत्तर',
    quizIncorrect: 'जानकारी देखें',
    settingsTitle: 'सेटिंग्स',
    audioSection: 'प्रक्रियात्मक ध्वनि परिवेश',
    masterVolume: 'मुख्य ध्वनि',
    ambientVolume: 'पर्वतीय वायु, वर्षा व पक्षी',
    bellVolume: 'पीतल मंदिर घंटी',
    droneVolume: 'सौम्य ॐ नाद ड्रोन',
    droneToggle: 'सौम्य नाद ड्रोन चालू करें',
    droneNote: 'वैकल्पिक ध्यानमयी ध्वनि (डिफ़ॉल्ट रूप से बंद)।',
    controlsSection: 'चाल एवं कैमरा',
    cameraView: 'कैमरा दृष्टिकोण',
    lookSensitivity: 'देखने की संवेदनशीलता',
    walkSpeed: 'चलने की गति',
    graphicsSection: 'ग्राफ़िक्स एवं मौसम',
    performancePreset: 'प्रदर्शन स्तर',
    showMinimapToggle: 'लघु मानचित्र दिखाएँ',
    progressSection: 'सहेजी गई प्रगति',
    resetProgress: 'प्रगति, संग्रह व प्रश्नोत्तरी रीसेट करें',
    confirmReset: 'रीसेट की पुष्टि करें',
    cancel: 'रद्द करें',
    pauseTitle: 'दर्शन विराम',
    helpTitle: 'नियंत्रण एवं भ्रमण मार्गदर्शिका',
    aboutTitle: 'जागेश्वर धाम वर्चुअल दर्शन के बारे में',
    completionTitle: 'वर्चुअल दर्शन पूर्ण',
    completionSubtitle: 'आपने सभी 5 विरासत क्षेत्रों (प्राचीन जागेश्वर, मुख्य मंदिर परिसर, दंडेश्वर मार्ग, जटागंगा और देवदार वन) के 13 स्थलों का दर्शन पूर्ण किया।',
    reviewCardTitle: 'प्रतिक्रिया एवं समीक्षा साझा करें',
    reviewCardDesc: 'आपके शांत सुझाव इस शैक्षिक विरासत अनुभव को और बेहतर बनाने में सहायक हैं।',
    reviewQrPlaceholder: 'समीक्षा QR प्लेसहोल्डर (कॉन्फ़िगर नहीं)',
    reviewButtonDisabled: 'बाहरी समीक्षा लिंक सेट नहीं है',
    reviewButtonOpen: 'बाहरी समीक्षा पृष्ठ खोलें',
    noRewardNotice: 'समीक्षा लिखने के बदले कोई पुरस्कार या अतिरिक्त सुविधा नहीं दी जाती।',
    feedbackLabel: 'वैकल्पिक सुझाव संदेश',
    feedbackPlaceholder: 'अपने अनुभव के बारे में शांत सुझाव लिखें…',
    copyFeedback: 'संदेश कॉपी करें',
    copied: 'कॉपी हो गया',
    emailFeedback: 'ईमेल भेजें',
    supportCardTitle: 'स्वैच्छिक सहयोग',
    supportCardDesc: 'यह वर्चुअल दर्शन शांत सांस्कृतिक अनुभव के लिए पूर्णतः निःशुल्क साझा किया गया है।',
    supportQrPlaceholder: 'स्वैच्छिक सहयोग QR प्लेसहोल्डर',
    supportRecipientLabel: 'प्राप्तकर्ता',
    supportRecipientEmpty: 'कॉन्फ़िगर नहीं (src/data/appConfig.ts में सेट करें)',
    voluntaryNotice: '100% स्वैच्छिक — यह खेल बिना किसी भुगतान के पूर्णतः निःशुल्क है।',
    riddleMode: 'पहेली यात्रा',
    riddleDesc: '5 काव्यात्मक कुमाऊँनी संकेतों से प्रांगण के गूढ़ स्थल खोजें',
    riddleComplete: 'सभी 5 कुमाऊँनी पहेलियाँ पूर्ण',
    riddleHintBtn: 'सौम्य संकेत',
    shankhLabel: 'शंख',
    damaruLabel: 'डमरू',
    audioPanelLabel: 'आरती व ध्वनि',
    aartiMusicTitle: 'प्रक्रियात्मक आरती धुनें',
    aartiTrackJagdish: 'ॐ जय जगदीश हरे',
    aartiTrackShiv: 'शिव आरती · कर्पूरगौरं',
    aartiPlay: 'आरती चलाएँ',
    aartiStop: 'आरती रोकें',
    aartiVolumeLabel: 'आरती वाद्य ध्वनि',
    performAartiLabel: 'आरती करें',
    cutawayOnLabel: 'कटाव दृश्य बंद करें',
    cutawayOffLabel: 'वास्तु कटाव दृश्य',
    cairnTitle: 'जटागंगा पाषाण संतुलन',
    rubbingTitle: 'शिलालेख व नक्काशी छाप',
    meditationTitle: 'हिमालयी ध्यान एवं श्वास',
    certificateTitle: 'व्यक्तिगत दर्शन प्रमाण-पत्र एवं शुभकामना कार्ड',
    certificateDesc: 'अपना नाम लिखें और अपने 3D दृश्य व उपलब्धियों के साथ उच्च-गुणवत्ता PNG प्रमाण-पत्र डाउनलोड करें।',
    certificateNameLabel: 'यात्री / जिज्ञासु का नाम',
    certificateNamePlaceholder: 'अपना नाम लिखें (वैकल्पिक)…',
    certificateCaptureBtn: 'नया 3D दृश्य लें',
    certificateDownloadBtn: 'प्रमाण-पत्र PNG डाउनलोड करें',
    milestoneAarti: 'गर्भगृह आरती व पुष्प वर्षा',
    milestoneCairn: 'जटागंगा 5-पाषाण स्तूप संतुलित',
    milestoneRubbing: 'प्राचीन पाषाण नक्काशी उजागर',
    milestoneMeditation: 'देवदार घाटी शांत ध्यान',
    milestoneRiddle: 'कुमाऊँनी पहेली यात्रा (5/5)',
    webglUnavailableTitle: '3D दृश्य उपलब्ध नहीं है',
    webglUnavailableBody: 'इस ब्राउज़र में WebGL प्रारंभ नहीं हो सका। कृपया हार्डवेयर एक्सेलेरेशन सक्षम करें या आधुनिक ब्राउज़र का उपयोग करें।',
    errorTitle: 'एक अप्रत्याशित त्रुटि हुई',
    errorBody: '3D भ्रमण के दौरान एक तकनीकी समस्या आई। आप दर्शन जारी रखने के लिए पृष्ठ को पुनः लोड कर सकते हैं।',
    reloadButton: 'पुनः लोड करें',
    audioDiagnosticsLabel: 'ध्वनि स्रोत स्थिति',
    audioSourceLocal: 'स्थानीय /audio/',
    audioSourceProcedural: 'प्रक्रियात्मक ध्वनि',
    audioSourceChecking: 'जाँच जारी…',
    audioSourceUnknown: 'टैप पर जाँचें',
    testSoundLabel: 'परीक्षण करें',
    stopTestLabel: 'रोकें',
    audioMutedNote: 'ध्वनि अभी मौन है — परीक्षण सुनने के लिए मौन हटाएँ।',
    accessibilitySection: 'सुगम्यता एवं लेआउट',
    largeHudTextLabel: 'बड़े अक्षर (HUD)',
    largeHudTextDesc: 'HUD कार्ड, संकेतों और संवादों के अक्षर अधिक स्पष्ट व बड़े करता है।',
    swapTouchLayoutLabel: 'मोबाइल नियंत्रण अदल-बदल (बाएँ / दाएँ)',
    swapTouchLayoutDesc: 'मोबाइल पर जॉयस्टिक दाईं ओर और क्रिया बटन बाईं ओर रखता है।',
    fpsCounterLabel: 'FPS काउंटर',
    fpsCounterDesc: 'प्रदर्शन जाँच के लिए लाइव फ्रेम-रेट संकेत दिखाता है।',
    returnToSafePath: 'सुरक्षित पथ पर लौटें',
    saveBackupSection: 'सेव बैकअप (JSON)',
    exportSaveJson: 'JSON निर्यात करें',
    importSaveJson: 'JSON आयात करें',
    exportSuccess: 'सेव बैकअप JSON फ़ाइल डाउनलोड हो गई।',
    importSuccess: 'बैकअप सफलतापूर्वक पुनः स्थापित हुआ।',
    importError: 'अमान्य बैकअप फ़ाइल — कृपया सही जागेश्वर JSON फ़ाइल चुनें।',
    resetSectionTitle: 'विभागवार रीसेट',
    resetQuizLabel: 'प्रश्नोत्तरी रीसेट',
    resetCollectiblesLabel: 'संग्रह रीसेट',
    resetMissionsLabel: 'मिशन रीसेट',
    resetQuizDone: 'प्रश्नोत्तरी परिणाम साफ़ हो गए।',
    resetCollectiblesDone: 'पुष्प, रुद्राक्ष व खजाना संग्रह साफ़ हुए।',
    resetMissionsDone: 'यात्री व दैनिक मिशन रीसेट हुए।',
    versionLabel: 'संस्करण',
    allZonesLabel: 'सभी क्षेत्र',
    heritageZonesLabel: '5 विरासत क्षेत्र',
    overviewTabLabel: 'परिचय',
    loreTabLabel: 'कथा और मान्यताएं',
    beliefsHeading: 'प्रमुख परंपराएँ एवं स्थानीय मान्यताएँ',
    loreAsiReminder: 'पौराणिक कथाएँ जीवंत आस्था परंपराओं को दर्शाती हैं; ऐतिहासिक तिथियों, शिलालेखों और वास्तु विवरण की पुष्टि आधिकारिक ASI अभिलेखों से करें।',
    freeExploreUnlockedNote: 'सभी 5 क्षेत्र स्वतंत्र भ्रमण हेतु सदैव खुले हैं।',
    listenLoreHint: 'चयनित टैब का हिंदी पाठ सुनें',
  },
};
