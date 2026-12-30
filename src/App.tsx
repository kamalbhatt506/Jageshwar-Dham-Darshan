import React, { useCallback, useEffect, useRef, useState } from 'react';
import { DISCOVERY_POINTS } from './data/discoveries';
import { KUMAONI_RIDDLES } from './data/riddles';
import { COLLECTIBLES_DATA } from './game/GameplayActivities';
import {
  AartiTrackId,
  ActiveModal,
  AudioDiagnosticsSnapshot,
  GpsTarget,
  NpcDialogSummary,
  PhotoFilterId,
  PlayerTelemetry,
  SpecialActivityId,
  ToastMessage,
} from './data/types';
import {
  usePersistedProgress,
  usePersistedSettings,
  usePersistedSimulation,
} from './hooks/useLocalStorage';
import { AudioManager } from './game/AudioManager';
import { isWebGLAvailable, WorldController } from './game/WorldController';
import { stopSpeech } from './game/PhotoAndVoice';
import { ErrorBoundary, WebGLFallback } from './components/ErrorBoundary';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import { GameHud } from './components/GameHud';
import { DiscoveryModal } from './components/DiscoveryModal';
import { NpcDialogModal } from './components/NpcDialogModal';
import { InteractiveMapModal } from './components/InteractiveMapModal';
import { PhotoPostcardModal } from './components/PhotoPostcardModal';
import { AartiOverlay } from './components/AartiOverlay';
import { CairnGameModal } from './components/CairnGameModal';
import { StoneRubbingModal } from './components/StoneRubbingModal';
import { MeditationOverlay } from './components/MeditationOverlay';
import { DiscoveryListModal } from './components/DiscoveryListModal';
import { QuizModal } from './components/QuizModal';
import { SettingsModal } from './components/SettingsModal';
import { AboutModal, HelpModal, PauseModal } from './components/PauseHelpAboutModals';
import { CompletionModal } from './components/CompletionModal';
import { MYSTERY_LOCATIONS } from './data/mysteries';
import { ACHIEVEMENTS_LIST } from './data/achievements';
import { STORY_CHAPTERS } from './data/storyChapters';
import {
  DronePresetId,
  MysteryLocation,
  UpgradeModal,
  UpgradeTelemetry,
} from './data/upgradeTypes';
import { useUpgradeProgress } from './hooks/useUpgradeProgress';
import { CinematicIntroOverlay } from './components/upgrade/CinematicIntroOverlay';
import { DroneCameraHud } from './components/upgrade/DroneCameraHud';
import { LiveAartiHud } from './components/upgrade/LiveAartiHud';
import { StoryModeOverlay } from './components/upgrade/StoryModeOverlay';
import { HeritageMuseumModal } from './components/upgrade/HeritageMuseumModal';
import { PhotoChallengeModal } from './components/upgrade/PhotoChallengeModal';
import { MysteryModal } from './components/upgrade/MysteryModal';
import { AchievementsModal } from './components/upgrade/AchievementsModal';
import { NPC_MISSIONS } from './data/NPCMissionData';
import {
  ActiveMissionState,
  NPCMissionDef,
  SimCelebrationPayload,
  SimModalKind,
  SimulationWorldTelemetry,
  TreasureCollectibleDef,
} from './data/simulationTypes';
import { PlayerProgressHUD } from './components/PlayerProgressHUD';
import { NPCDialogueModal } from './components/NPCDialogueModal';
import { NPCMissionModal } from './components/NPCMissionModal';
import { MissionJournal } from './components/MissionJournal';
import { DailyMissionModal } from './components/DailyMissionModal';
import { TreasureCollectionModal } from './components/TreasureCollectionModal';
import { AchievementGallery } from './components/AchievementGallery';
import { MissionCompleteModal } from './components/MissionCompleteModal';

const INITIAL_SIM_TELEMETRY: SimulationWorldTelemetry = {
  nearbyTreasureId: null,
  nearestTreasureDist: null,
  nearbyMissionNpcId: null,
  nearbyLostItemId: null,
  escortDistanceToGoal: null,
  escortArrived: false,
};

const INITIAL_UPGRADE_TELEMETRY: UpgradeTelemetry = {
  introActive: false,
  introProgress: 0,
  introStageIndex: 0,
  droneActive: false,
  dronePreset: 'valley-orbit',
  droneAltitude: 12,
  liveAartiActive: false,
  storyActive: false,
  storyChapterIndex: 0,
  storyProgress: 0,
  nearbyMysteryId: null,
  nearestMysteryDist: null,
  mysterySignalStrength: 0,
};

const INITIAL_TELEMETRY: PlayerTelemetry = {
  x: 0,
  y: 0,
  z: 29.5,
  yaw: Math.PI,
  cameraYaw: 0,
  isMoving: false,
  isRunning: false,
  nearbyPointId: null,
  nearbyNpc: null,
  nearbyDiya: null,
  nearbyActivity: null,
  inSanctum: false,
  nearShikhara: false,
  nearKund: false,
  kundDiyaCount: 0,
  cutawayActive: false,
  cutawayLabels: [],
  meditationActive: false,
  npcPositions: [],
  nearestUndiscoveredId: DISCOVERY_POINTS[0].id,
  nearestUndiscoveredDist: 7,
  nearestUndiscoveredAngle: 0,
  parikramaProgress: 0,
  autoDarshanActive: false,
  autoDarshanPaused: false,
  autoDarshanStepIndex: 0,
  gpsTarget: null,
  templeCycleHour: 6.5,
  templeActivityPhase: 'morning-abhishek',
};

function VirtualDarshanApp() {
  const { settings, updateSettings } = usePersistedSettings();
  const {
    progress,
    markDiscovered,
    markCollected,
    markDiyaLit,
    markParikramaCompleted,
    advanceRiddleStep,
    markActivityDone,
    setPilgrimName,
    saveQuizResult,
    markCompletionSeen,
    resetQuiz,
    resetCollectibles,
    resetProgress,
  } = usePersistedProgress();
  const {
    upgradeProgress,
    markIntroWatched,
    markMysteryDiscovered,
    recordPhotoChallenge,
    markMuseumExhibitViewed,
    markStoryChapterDone,
    unlockAchievements,
    toggleReward,
    incrementCounter,
    resetUpgradeProgress,
  } = useUpgradeProgress();
  const {
    sim,
    setHudVisible: setSimHudVisible,
    collectTreasure,
    acceptMission,
    cancelActiveMission,
    markLostItemFound,
    markDirectionAnswered,
    markDirectionConfirmed,
    markEscortArrived,
    markHeritageVisited,
    completeActiveMission,
    recordDailyEvent,
    claimDailyMission,
    equipTitleReward,
    resetSimCollectibles,
    resetSimMissions,
    resetSimulation,
  } = usePersistedSimulation();

  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<WorldController | null>(null);
  const audioRef = useRef<AudioManager | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const toastSeqRef = useRef<number>(1);

  const [webglUnavailable, setWebglUnavailable] = useState<boolean>(() => !isWebGLAvailable());
  const [worldReady, setWorldReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [upgradeModal, setUpgradeModal] = useState<UpgradeModal>(null);
  const [focusedMystery, setFocusedMystery] = useState<MysteryLocation | null>(null);
  const [storyPaused, setStoryPaused] = useState(false);
  const [upgradeTelemetry, setUpgradeTelemetry] = useState<UpgradeTelemetry>(
    INITIAL_UPGRADE_TELEMETRY
  );
  const [activeDiscoveryId, setActiveDiscoveryId] = useState<string | null>(null);
  const [activeNpc, setActiveNpc] = useState<NpcDialogSummary | null>(null);
  const [postcardUrl, setPostcardUrl] = useState<string | null>(null);
  const [photoFilter, setPhotoFilter] = useState<PhotoFilterId>('natural');
  const [photoZoom, setPhotoZoom] = useState<number>(1.0);
  const [photoSelfie, setPhotoSelfie] = useState<boolean>(false);
  const [certSnapshotUrl, setCertSnapshotUrl] = useState<string | null>(null);
  const [meditationAnchor, setMeditationAnchor] = useState<'forest' | 'river' | null>(null);
  const [aartiPlaying, setAartiPlaying] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const [mobileRun, setMobileRun] = useState(false);
  const [shrinePositions, setShrinePositions] = useState<
    Array<{ x: number; z: number; size: number }>
  >([]);
  const [telemetry, setTelemetry] = useState<PlayerTelemetry>(INITIAL_TELEMETRY);
  const [simTelemetry, setSimTelemetry] =
    useState<SimulationWorldTelemetry>(INITIAL_SIM_TELEMETRY);
  const [simModal, setSimModal] = useState<SimModalKind>(null);
  const [focusedMissionNpc, setFocusedMissionNpc] = useState<NPCMissionDef | null>(null);
  const [focusedMissionDetail, setFocusedMissionDetail] = useState<NPCMissionDef | null>(null);
  const [simCelebration, setSimCelebration] = useState<SimCelebrationPayload | null>(null);
  const [audioDiagnostics, setAudioDiagnostics] = useState<AudioDiagnosticsSnapshot | null>(null);
  const [devFps, setDevFps] = useState<number | null>(null);

  // Refs to keep callbacks stable without re-initializing WebGL
  const startedRef = useRef<boolean>(false);
  startedRef.current = started;
  const activeModalRef = useRef<ActiveModal>(null);
  activeModalRef.current = activeModal;
  const upgradeModalRef = useRef<UpgradeModal>(null);
  upgradeModalRef.current = upgradeModal;
  const simModalRef = useRef<SimModalKind>(null);
  simModalRef.current = simModal;
  const simCelebrationRef = useRef<SimCelebrationPayload | null>(null);
  simCelebrationRef.current = simCelebration;
  const simActiveMissionRef = useRef<ActiveMissionState | null>(sim.activeMission);
  simActiveMissionRef.current = sim.activeMission;
  const upgradeTelemetryRef = useRef<UpgradeTelemetry>(INITIAL_UPGRADE_TELEMETRY);
  upgradeTelemetryRef.current = upgradeTelemetry;
  const upgradeProgressRef = useRef(upgradeProgress);
  upgradeProgressRef.current = upgradeProgress;
  const liveAartiAutoMusicRef = useRef<boolean>(false);
  const achMountedRef = useRef<boolean>(false);
  const meditationRef = useRef<'forest' | 'river' | null>(null);
  meditationRef.current = meditationAnchor;
  const cutawayRef = useRef<boolean>(false);
  cutawayRef.current = telemetry.cutawayActive;
  const aartiTrackRef = useRef<AartiTrackId>(settings.aartiTrack);
  aartiTrackRef.current = settings.aartiTrack;
  const aartiPlayingRef = useRef<boolean>(false);
  aartiPlayingRef.current = aartiPlaying;
  const aartiAutoStartedRef = useRef<boolean>(false);
  const sandhyaAartiAutoRef = useRef<boolean>(false);
  const prevTimeOfDayRef = useRef(settings.timeOfDay);
  const discoveredIdsRef = useRef<string[]>(progress.discoveredIds);
  discoveredIdsRef.current = progress.discoveredIds;
  const collectedIdsRef = useRef<string[]>(progress.collectedIds);
  collectedIdsRef.current = progress.collectedIds;
  const completionSeenRef = useRef<boolean>(progress.completionSeen);
  completionSeenRef.current = progress.completionSeen;

  const showToast = useCallback(
    (titleEn: string, titleHi: string, subEn?: string, subHi?: string) => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      const nextId = toastSeqRef.current++;
      setToast({ id: nextId, titleEn, titleHi, subEn, subHi });
      toastTimerRef.current = window.setTimeout(() => {
        setToast((cur) => (cur?.id === nextId ? null : cur));
      }, 3800);
    },
    []
  );

  const openDiscoveryPoint = useCallback(
    (pointId: string, ringBell = false) => {
      const wasAlreadyFound = discoveredIdsRef.current.includes(pointId);
      const isHavan = pointId === 'havan-kund';
      if (!wasAlreadyFound) {
        markDiscovered(pointId);
        if (isHavan) {
          audioRef.current?.playHavanCue();
        } else if (ringBell) {
          audioRef.current?.ringTempleBell();
          worldRef.current?.ringTempleBells(2.5);
        } else {
          audioRef.current?.playDiscoveryChime();
        }
      } else if (isHavan) {
        audioRef.current?.playHavanCue();
      } else if (ringBell) {
        audioRef.current?.ringTempleBell();
        worldRef.current?.ringTempleBells(2.5);
      }
      setActiveDiscoveryId(pointId);
      setActiveModal('discovery');
      recordDailyEvent('discover-locations', 1);
      recordDailyEvent('visit-temples', 1, pointId);
      if (markHeritageVisited(pointId)) {
        showToast(
          'Heritage Study Complete!',
          'विरासत अध्ययन पूर्ण!',
          'Return to Dr. Raghav Pant in the eastern courtyard to complete the mission.',
          'मिशन पूर्ण करने हेतु पूर्वी प्रांगण में डॉ. राघव पंत के पास लौटें।'
        );
      }
    },
    [markDiscovered, markHeritageVisited, recordDailyEvent, showToast]
  );

  const handleOpenAarti = useCallback(() => {
    worldRef.current?.setAartiMode(true);
    setActiveModal('aarti');
    // Auto-start active devotional Aarti melody softly when entering the inner sanctum ritual
    if (!aartiPlayingRef.current) {
      audioRef.current?.startAartiMusic(aartiTrackRef.current);
      setAartiPlaying(true);
      aartiAutoStartedRef.current = true;
    } else {
      aartiAutoStartedRef.current = false;
    }
  }, []);

  const handleCloseAarti = useCallback(() => {
    worldRef.current?.setAartiMode(false);
    setActiveModal(null);
    if (aartiAutoStartedRef.current) {
      audioRef.current?.stopAartiMusic();
      setAartiPlaying(false);
      aartiAutoStartedRef.current = false;
    }
  }, []);

  const handleSelectAartiTrack = useCallback(
    (track: AartiTrackId) => {
      aartiTrackRef.current = track;
      updateSettings({ aartiTrack: track });
      audioRef.current?.setAartiTrack(track);
    },
    [updateSettings]
  );

  const handleToggleAartiMusic = useCallback(() => {
    aartiAutoStartedRef.current = false;
    sandhyaAartiAutoRef.current = false;
    if (aartiPlayingRef.current) {
      audioRef.current?.stopAartiMusic();
      setAartiPlaying(false);
    } else {
      audioRef.current?.startAartiMusic(aartiTrackRef.current);
      setAartiPlaying(true);
    }
  }, []);

  const handleExitMeditation = useCallback(() => {
    setMeditationAnchor(null);
    worldRef.current?.setMeditationMode(false);
    audioRef.current?.setMeditationMix(false);
  }, []);

  const handleToggleCutaway = useCallback(() => {
    const next = !cutawayRef.current;
    worldRef.current?.setCutawayMode(next);
    audioRef.current?.playDiscoveryChime();
    showToast(
      next ? 'Architecture Cutaway X-Ray On' : 'Architecture Cutaway Off',
      next ? 'वास्तु कटाव एक्स-रे दृश्य सक्रिय' : 'वास्तु कटाव दृश्य बंद',
      next
        ? 'Orbit around the Tall Shikhara Temple to inspect Garbhagriha, Mandapa, Shikhara & Amalaka.'
        : 'Returned to carved Nagara stone view.',
      next
        ? 'गर्भगृह, मंडप, शिखर और आमलक देखने हेतु मंदिर के चारों ओर कैमरा घुमाएँ।'
        : 'पाषाण शिखर दृश्य पुनः सामान्य हुआ।'
    );
  }, [showToast]);

  const handleReleaseKundDiya = useCallback(() => {
    const count = worldRef.current?.releaseKundDiya() ?? 0;
    audioRef.current?.playWaterDiyaSplash();
    showToast(
      `Floating Diya Released (${count})`,
      `कमल कुंड में दीप प्रवाहित (${count})`,
      'Your clay lamp drifts peacefully among the blooming lotuses of Kamal Kund.',
      'आपका मिट्टी का दीपक कमल कुंड के खिलते कमलों और जल तरंगों पर शांत प्रवाहित हो रहा है।'
    );
  }, [showToast]);

  const handleSpecialActivity = useCallback(
    (activityId: SpecialActivityId) => {
      if (activeModalRef.current !== null || meditationRef.current !== null) return;
      if (activityId === 'aarti') {
        handleOpenAarti();
      } else if (activityId === 'cairn') {
        setActiveModal('cairn');
      } else if (activityId === 'rubbing') {
        setActiveModal('rubbing');
      } else if (activityId === 'cutaway') {
        handleToggleCutaway();
      } else if (activityId === 'deepdaan') {
        handleReleaseKundDiya();
      } else if (activityId === 'meditation-forest' || activityId === 'meditation-river') {
        const anchor = activityId === 'meditation-forest' ? 'forest' : 'river';
        setMeditationAnchor(anchor);
        worldRef.current?.setMeditationMode(true, anchor);
        audioRef.current?.setMeditationMix(true);
      }
    },
    [handleOpenAarti, handleReleaseKundDiya, handleToggleCutaway]
  );

  const handleExitLiveAarti = useCallback(() => {
    worldRef.current?.setLiveAartiMode(false);
    if (liveAartiAutoMusicRef.current) {
      audioRef.current?.stopAartiMusic();
      setAartiPlaying(false);
      liveAartiAutoMusicRef.current = false;
    }
  }, []);

  const handleExitStoryMode = useCallback(() => {
    stopSpeech();
    setStoryPaused(false);
    worldRef.current?.stopStoryMode();
    worldRef.current?.setTimeOfDay(settings.timeOfDay);
    worldRef.current?.setWeather(settings.weather);
  }, [settings.timeOfDay, settings.weather]);

  const handleInteractMystery = useCallback(
    (mysteryId: string) => {
      const m = MYSTERY_LOCATIONS.find((item) => item.id === mysteryId);
      if (!m) return;
      const alreadyFound = upgradeProgressRef.current.discoveredMysteryIds.includes(m.id);
      if (!alreadyFound) {
        markMysteryDiscovered(m.id);
        audioRef.current?.ringTempleBell();
        worldRef.current?.ringTempleBells(2.2);
      } else {
        audioRef.current?.playDiscoveryChime();
      }
      setFocusedMystery(m);
      setUpgradeModal('mystery-detail');
    },
    [markMysteryDiscovered]
  );

  const togglePause = useCallback(() => {
    if (!startedRef.current) return;
    if (upgradeTelemetryRef.current.introActive) {
      worldRef.current?.skipCinematicIntro();
      markIntroWatched();
      return;
    }
    if (upgradeTelemetryRef.current.droneActive) {
      worldRef.current?.setDroneMode(false);
      return;
    }
    if (upgradeTelemetryRef.current.liveAartiActive) {
      handleExitLiveAarti();
      return;
    }
    if (upgradeTelemetryRef.current.storyActive) {
      handleExitStoryMode();
      return;
    }
    if (simCelebrationRef.current !== null) {
      setSimCelebration(null);
      return;
    }
    if (simModalRef.current !== null) {
      setSimModal(null);
      setFocusedMissionNpc(null);
      setFocusedMissionDetail(null);
      return;
    }
    if (upgradeModalRef.current !== null) {
      stopSpeech();
      setUpgradeModal(null);
      setFocusedMystery(null);
      return;
    }
    if (meditationRef.current !== null) {
      handleExitMeditation();
      return;
    }
    if (activeModalRef.current === 'aarti') {
      handleCloseAarti();
      return;
    }
    if (activeModalRef.current !== null) {
      stopSpeech();
      setActiveModal(null);
      setActiveDiscoveryId(null);
      setActiveNpc(null);
    } else {
      setActiveModal('pause');
    }
  }, [
    handleCloseAarti,
    handleExitLiveAarti,
    handleExitMeditation,
    handleExitStoryMode,
    markIntroWatched,
  ]);

  const toggleMapModal = useCallback(() => {
    if (!startedRef.current || meditationRef.current !== null) return;
    if (activeModalRef.current === 'map') {
      setActiveModal(null);
    } else if (activeModalRef.current === null) {
      setActiveModal('map');
    }
  }, []);

  const openCompletionWithSnapshot = useCallback(() => {
    setCertSnapshotUrl((existing) => {
      if (existing) return existing;
      return worldRef.current?.captureRawSnapshotDataUrl() ?? null;
    });
    setActiveModal('completion');
  }, []);

  // Initialize Three.js WorldController & AudioManager ONCE
  useEffect(() => {
    if (webglUnavailable) return;
    const mountEl = canvasMountRef.current;
    if (!mountEl) return;

    const audio = new AudioManager();
    audioRef.current = audio;

    const controller = new WorldController(
      mountEl,
      {
        onReady: (shrines) => {
          setShrinePositions(shrines);
          setWorldReady(true);
        },
        onTelemetry: (t) => {
          setTelemetry(t);
        },
        onInteractDiscovery: (pointId) => {
          if (activeModalRef.current === null && meditationRef.current === null) {
            openDiscoveryPoint(pointId, false);
          }
        },
        onInteractNpc: (npc) => {
          if (activeModalRef.current === null && meditationRef.current === null) {
            setActiveNpc(npc);
            setActiveModal('npc');
          }
        },
        onInteractDiya: (diya) => {
          markDiyaLit(diya.id);
          audioRef.current?.playDiyaLightSound();
          showToast(
            `${diya.nameEn} Lit`,
            `${diya.nameHi} प्रज्वलित`,
            'A warm golden flame glows gently across the stone.',
            'पाषाण प्रांगण में स्निग्ध स्वर्णिम दीप ज्योति प्रकाशित हुई।'
          );
        },
        onInteractActivity: (activityId) => {
          handleSpecialActivity(activityId);
        },
        onCollectibleFound: (item) => {
          const alreadyHad = collectedIdsRef.current.includes(item.id);
          if (alreadyHad) return;
          const nextTotal = collectedIdsRef.current.length + 1;
          markCollected(item.id);
          audioRef.current?.playCollectibleChime();
          const allDone = nextTotal >= COLLECTIBLES_DATA.length;
          showToast(
            allDone
              ? `All ${COLLECTIBLES_DATA.length} Sacred Offerings Collected!`
              : `${item.nameEn} (${nextTotal}/${COLLECTIBLES_DATA.length})`,
            allDone
              ? `सभी ${COLLECTIBLES_DATA.length} पावन पुष्प व रुद्राक्ष संकलित!`
              : `${item.nameHi} (${nextTotal}/${COLLECTIBLES_DATA.length})`,
            allDone
              ? 'Himalayan Seeker milestone unlocked in your Journal.'
              : 'Recorded peacefully in your Darshan Journal.',
            allDone
              ? 'आपकी स्थल सूची में हिमालयी साधक उपलब्धि पूर्ण हुई।'
              : 'आपकी दर्शन पुस्तिका में सहेजा गया।'
          );
        },
        onParikramaComplete: () => {
          markParikramaCompleted();
          audioRef.current?.ringTempleBell();
          worldRef.current?.ringTempleBells(2.8);
          showToast(
            'Parikrama Complete',
            'परिक्रमा पूर्ण',
            'You completed a peaceful clockwise circuit around the Main Sanctum.',
            'आपने मुख्य गर्भगृह की शांतिपूर्ण दक्षिणावर्त परिक्रमा पूर्ण की।'
          );
        },
        onRiddleSolved: (newStep) => {
          advanceRiddleStep(newStep);
          const solved = KUMAONI_RIDDLES[newStep - 1];
          if (newStep >= KUMAONI_RIDDLES.length) {
            audioRef.current?.ringTempleBell();
            worldRef.current?.ringTempleBells(2.8);
          } else {
            audioRef.current?.playDiscoveryChime();
          }
          if (solved) {
            showToast(
              `Riddle ${newStep}/${KUMAONI_RIDDLES.length} Solved`,
              `पहेली ${newStep}/${KUMAONI_RIDDLES.length} पूर्ण`,
              solved.solvedNote.en,
              solved.solvedNote.hi
            );
          }
        },
        onAutoDarshanArrive: (pointId) => {
          if (activeModalRef.current === null && meditationRef.current === null) {
            const dp = DISCOVERY_POINTS.find((p) => p.id === pointId);
            const cue = dp?.darshanCue ?? 'bell';
            if (cue === 'aarti') {
              openDiscoveryPoint(pointId, true);
              if (!aartiPlayingRef.current) {
                audioRef.current?.startAartiMusic('shiv');
                setAartiPlaying(true);
              }
            } else if (cue === 'havan') {
              openDiscoveryPoint(pointId, false);
            } else if (cue === 'bell') {
              openDiscoveryPoint(pointId, true);
            } else {
              openDiscoveryPoint(pointId, false);
            }
          }
        },
        onAutoDarshanStateChange: (active) => {
          if (active) {
            showToast(
              'AI Darshan Started',
              'AI दर्शन यात्रा आरंभ',
              `Guiding peacefully through all ${DISCOVERY_POINTS.length} sacred sites in sequence. Pause, skip, or walk manually anytime.`,
              `सभी ${DISCOVERY_POINTS.length} पावन स्थलों की क्रमवार शांत यात्रा आरंभ हुई। कभी भी विराम दें, अगला स्थल चुनें या स्वयं चलें।`
            );
          }
        },
        onFootstep: (surface, isRunning) => {
          audioRef.current?.playFootstep(surface, isRunning);
        },
        onWalkUnderBell: () => {
          audioRef.current?.ringTempleBell();
        },
        onTempleActivityChange: (phase) => {
          audioRef.current?.setTempleActivitySoundscape(phase);
          if (!startedRef.current) return;
          audioRef.current?.playTempleActivityCue(phase);
          if (phase === 'morning-abhishek') {
            showToast(
              'Morning Abhishek',
              'प्रातः अभिषेक',
              'Soft dawn light and sacred morning prayers fill the Jageshwar courtyard.',
              'प्रातःकालीन कोमल आलोक और पावन अभिषेक स्वर जागेश्वर प्रांगण में गूँज रहे हैं।'
            );
          } else if (phase === 'afternoon-bhog') {
            showToast(
              'Afternoon Bhog',
              'मध्याह्न भोग',
              'Peaceful midday chimes mark the temple offering beneath the deodar canopy.',
              'देवदार की छाया में शांत मध्याह्न भोग की मधुर घंटा ध्वनि गूँज रही है।'
            );
          } else if (phase === 'evening-aarti') {
            showToast(
              'Evening Aarti',
              'संध्या आरती',
              'Warm amber twilight and temple bells gather for the evening Aarti.',
              'स्वर्णिम गोधूलि बेला में संध्या आरती के लिए मंदिर की घंटियाँ गूँज उठीं।'
            );
          } else {
            showToast(
              'Night Shayan Rest',
              'रात्रि शयन विश्राम',
              'The Himalayan valley settles into quiet starlit stillness.',
              'हिमालयी घाटी शांत तारामय रात्रि विश्राम में लीन हो रही है।'
            );
          }
        },
        onMapToggleRequest: () => {
          toggleMapModal();
        },
        onPauseRequest: () => {
          togglePause();
        },
        onWebglError: () => {
          setWebglUnavailable(true);
        },
        onUpgradeTelemetry: (ut) => {
          setUpgradeTelemetry(ut);
        },
        onIntroComplete: () => {
          markIntroWatched();
          audioRef.current?.playDiscoveryChime();
          showToast(
            'Welcome to Jageshwar Dham',
            'जागेश्वर धाम में स्वागत है',
            'You are now in the courtyard. Walk freely or open Explore+ for guided experiences.',
            'अब आप प्रांगण में हैं। स्वतंत्र भ्रमण करें या विशेष अनुभवों के लिए अनुभव+ खोलें।'
          );
        },
        onStoryChapterComplete: (chapterId) => {
          markStoryChapterDone(chapterId);
          recordDailyEvent('guided-darshan', 1);
        },
        onLiveAartiBellCue: () => {
          audioRef.current?.ringTempleBell();
          worldRef.current?.ringTempleBells(2.4);
        },
        onInteractMystery: (mysteryId) => {
          if (
            activeModalRef.current === null &&
            upgradeModalRef.current === null &&
            simModalRef.current === null &&
            meditationRef.current === null
          ) {
            handleInteractMystery(mysteryId);
          }
        },
        onSimulationTelemetry: (st) => {
          setSimTelemetry(st);
        },
        onInteractLostItem: (lostItemId) => {
          if (markLostItemFound(lostItemId)) {
            audioRef.current?.playCollectibleChime();
            const activeM = NPC_MISSIONS.find(
              (m) => m.id === simActiveMissionRef.current?.missionId
            );
            showToast(
              activeM?.lostItem ? `Found ${activeM.lostItem.name.en}!` : 'Lost Item Found!',
              activeM?.lostItem ? `${activeM.lostItem.name.hi} मिल गया!` : 'खोई वस्तु मिल गई!',
              activeM?.returnObjectiveText?.en ?? 'Return the item to the pilgrim.',
              activeM?.returnObjectiveText?.hi ?? 'वस्तु लेकर तीर्थयात्री को लौटाएँ।'
            );
          }
        },
        onInteractTreasure: (treasureId) => {
          const celeb = collectTreasure(treasureId);
          if (!celeb) return;
          if (celeb.kind === 'level-up') {
            audioRef.current?.ringTempleBell();
            worldRef.current?.ringTempleBells(2.5);
            setSimCelebration(celeb);
          } else {
            audioRef.current?.playCollectibleChime();
            showToast(
              `${celeb.titleEn} (+${celeb.xpGained} XP)`,
              `${celeb.titleHi} (+${celeb.xpGained} XP)`,
              celeb.subtitleEn,
              celeb.subtitleHi
            );
          }
        },
        onInteractMissionNpc: (missionId) => {
          if (
            activeModalRef.current !== null ||
            upgradeModalRef.current !== null ||
            simModalRef.current !== null ||
            meditationRef.current !== null
          ) {
            return;
          }
          const def = NPC_MISSIONS.find((m) => m.id === missionId);
          if (def) {
            setFocusedMissionNpc(def);
            setSimModal('npc-dialogue');
          }
        },
        onFpsSample: (fps) => setDevFps(fps),
      },
      settings.performancePreset,
      settings.avatar
    );
    worldRef.current = controller;

    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
      stopSpeech();
      controller.dispose();
      worldRef.current = null;
      audio.dispose();
      audioRef.current = null;
    };
    // Mount once for stable WebGL lifecycle
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [webglUnavailable]);

  // Sync settings to WorldController and AudioManager
  useEffect(() => {
    const world = worldRef.current;
    if (world) {
      world.setTimeOfDay(settings.timeOfDay);
      world.setWeather(settings.weather);
      world.setSeason(settings.season);
      world.setExplorationMode(settings.explorationMode);
      world.setCameraMode(settings.cameraMode);
      world.setAvatarConfig(settings.avatar);
      world.setPerformancePreset(settings.performancePreset);
      world.setControlParams(settings.lookSensitivity, settings.walkSpeed);
      world.setFpsReporting(settings.showFpsCounter);
      if (!settings.showFpsCounter) {
        setDevFps(null);
      }
    }
    audioRef.current?.setSettings(
      settings.volumes,
      settings.muted,
      settings.droneEnabled,
      settings.timeOfDay,
      settings.weather
    );
    audioRef.current?.setAartiTrack(settings.aartiTrack);
  }, [settings]);

  // Distance-attenuated spatial audio mix (Jataganga stream, Kund Gaumukh, sheltered halls & temple echo)
  useEffect(() => {
    if (!started) return;
    audioRef.current?.updateSpatialMix(telemetry.x, telemetry.z, settings.season);
  }, [started, telemetry.x, telemetry.z, settings.season]);

  // Peaceful Evening "Sandhya Aarti" Event when switching Time-of-Day to Evening
  useEffect(() => {
    const prevTod = prevTimeOfDayRef.current;
    prevTimeOfDayRef.current = settings.timeOfDay;
    if (!started) return;

    if (settings.timeOfDay === 'evening' && prevTod !== 'evening') {
      worldRef.current?.ringTempleBells(2.8);
      audioRef.current?.ringTempleBell();
      showToast(
        'Sandhya Aarti Begins',
        'संध्या आरती आरंभ',
        'Courtyard lamps glow warmly as evening temple bells and soft devotional melodies fill the valley.',
        'देवदार घाटी में सायंकालीन दीप ज्योति, मंदिर घंटे और मधुर आरती स्वर गूँज उठे।'
      );
      if (!aartiPlayingRef.current) {
        audioRef.current?.startAartiMusic(aartiTrackRef.current);
        setAartiPlaying(true);
        sandhyaAartiAutoRef.current = true;
      }
    } else if (prevTod === 'evening' && settings.timeOfDay !== 'evening') {
      if (sandhyaAartiAutoRef.current && activeModalRef.current !== 'aarti') {
        audioRef.current?.stopAartiMusic();
        setAartiPlaying(false);
        sandhyaAartiAutoRef.current = false;
      }
    }
  }, [settings.timeOfDay, started, showToast]);

  // Sync saved progress to WorldController
  useEffect(() => {
    worldRef.current?.syncProgress(
      progress.discoveredIds,
      progress.collectedIds,
      progress.litDiyaIds,
      progress.parikramaCompleted,
      progress.cairnCompleted,
      progress.riddleStep,
      progress.aartiPerformed
    );
  }, [
    progress.discoveredIds,
    progress.collectedIds,
    progress.litDiyaIds,
    progress.parikramaCompleted,
    progress.cairnCompleted,
    progress.riddleStep,
    progress.aartiPerformed,
  ]);

  // Sync upgrade state (discovered mysteries & unlocked 3D pilgrim rewards) to WorldController
  useEffect(() => {
    worldRef.current?.syncUpgradeState(
      upgradeProgress.discoveredMysteryIds,
      upgradeProgress.enabledRewards['golden-aura'],
      upgradeProgress.enabledRewards['petal-trail']
    );
  }, [
    upgradeProgress.discoveredMysteryIds,
    upgradeProgress.enabledRewards,
  ]);

  // Sync Temple Life Simulation 3D state (20 collectibles + 6 mission NPCs) to WorldController
  useEffect(() => {
    worldRef.current?.syncSimulationState(
      sim.collectedTreasureIds,
      sim.activeMission,
      sim.completedMissionIds
    );
  }, [sim.collectedTreasureIds, sim.activeMission, sim.completedMissionIds]);

  // Daily mission: walking near any temple point counts as visiting that temple today (deduplicated)
  useEffect(() => {
    if (!started || !telemetry.nearbyPointId) return;
    recordDailyEvent('visit-temples', 1, telemetry.nearbyPointId);
  }, [started, telemetry.nearbyPointId, recordDailyEvent]);

  // Escort arrival detection for Guided Visitor & Pilgrim Assistance missions
  useEffect(() => {
    if (!simTelemetry.escortArrived || !sim.activeMission || sim.activeMission.escortArrived) {
      return;
    }
    if (markEscortArrived()) {
      audioRef.current?.playDiscoveryChime();
      const def = NPC_MISSIONS.find((m) => m.id === sim.activeMission?.missionId);
      showToast(
        'Destination Reached!',
        'गंतव्य पर पहुँचे!',
        def?.returnObjectiveText?.en ?? 'Speak with the pilgrim beside you to complete the mission.',
        def?.returnObjectiveText?.hi ?? 'मिशन पूर्ण करने हेतु अपने साथ आए तीर्थयात्री से बात करें।'
      );
    }
  }, [simTelemetry.escortArrived, sim.activeMission, markEscortArrived, showToast]);

  // Temple Direction verification check when player approaches Mahamrityunjaya approach
  useEffect(() => {
    const active = sim.activeMission;
    if (!started || !active || active.stage === 'ready-to-turn-in' || !active.directionAnswered) {
      return;
    }
    const def = NPC_MISSIONS.find((m) => m.id === active.missionId);
    if (!def || def.type !== 'temple-direction' || !def.directionPrompt) return;
    const dist = Math.hypot(
      telemetry.x - def.directionPrompt.confirmTargetX,
      telemetry.z - def.directionPrompt.confirmTargetZ
    );
    if (dist <= 5.2 && markDirectionConfirmed()) {
      audioRef.current?.playDiscoveryChime();
      showToast(
        'Temple Approach Confirmed!',
        'मंदिर मार्ग की पुष्टि हुई!',
        def.returnObjectiveText?.en ?? 'Report back to Govind Ji in the courtyard.',
        def.returnObjectiveText?.hi ?? 'केंद्रीय प्रांगण में गोविंद जी को सूचित करें।'
      );
    }
  }, [started, sim.activeMission, telemetry.x, telemetry.z, markDirectionConfirmed, showToast]);

  // Apply atmospheric chapter cues during Cinematic Story Mode without mutating saved settings
  useEffect(() => {
    if (!upgradeTelemetry.storyActive) return;
    const ch = STORY_CHAPTERS[upgradeTelemetry.storyChapterIndex];
    if (!ch) return;
    worldRef.current?.setTimeOfDay(ch.timeOfDay);
    worldRef.current?.setWeather(ch.weather);
  }, [upgradeTelemetry.storyActive, upgradeTelemetry.storyChapterIndex]);

  // Achievement Evaluator (runs cleanly across both existing and new milestones)
  useEffect(() => {
    const earned: string[] = [];
    if (progress.discoveredIds.length >= 1) earned.push('ach-first-darshan');
    if (upgradeProgress.bellsRungCount >= 5) earned.push('ach-bell-harmony');
    if (upgradeProgress.liveAartiSessions >= 1 || progress.aartiPerformed) {
      earned.push('ach-live-aarti');
    }
    if (progress.parikramaCompleted) earned.push('ach-parikrama');
    if (upgradeProgress.droneFlightsCount >= 1) earned.push('ach-sky-darshan');
    if (upgradeProgress.discoveredMysteryIds.length >= 3) earned.push('ach-mystery-seeker');
    if (upgradeProgress.discoveredMysteryIds.length >= MYSTERY_LOCATIONS.length) {
      earned.push('ach-mystery-master');
    }
    if (Object.keys(upgradeProgress.completedPhotoChallenges).length >= 3) {
      earned.push('ach-valley-photographer');
    }
    if (upgradeProgress.viewedMuseumIds.length >= 4) earned.push('ach-museum-curator');
    if (upgradeProgress.completedStoryChapters.length >= STORY_CHAPTERS.length) {
      earned.push('ach-story-pilgrim');
    }
    if (progress.collectedIds.length >= COLLECTIBLES_DATA.length) {
      earned.push('ach-floral-seeker');
    }
    if (
      progress.discoveredIds.length >= DISCOVERY_POINTS.length &&
      progress.quiz.completed
    ) {
      earned.push('ach-complete-darshan');
    }

    const newlyUnlocked = earned.filter(
      (id) => !upgradeProgress.unlockedAchievementIds.includes(id)
    );
    if (newlyUnlocked.length > 0) {
      unlockAchievements(newlyUnlocked);
      if (achMountedRef.current && startedRef.current) {
        const firstDef = ACHIEVEMENTS_LIST.find((a) => a.id === newlyUnlocked[0]);
        if (firstDef) {
          audioRef.current?.playCollectibleChime();
          showToast(
            `Achievement Unlocked: ${firstDef.title.en}`,
            `उपलब्धि प्राप्त: ${firstDef.title.hi}`,
            firstDef.rewardLabel?.en ?? firstDef.description.en,
            firstDef.rewardLabel?.hi ?? firstDef.description.hi
          );
        }
      }
    }
    achMountedRef.current = true;
  }, [progress, upgradeProgress, unlockAchievements, showToast]);

  // Sync pause state when a blocking modal is open (keep live 3D active during Aarti, Meditation & Cinematic modes!)
  useEffect(() => {
    const shouldPause =
      (activeModal !== null && activeModal !== 'aarti') ||
      upgradeModal !== null ||
      simModal !== null ||
      simCelebration !== null;
    worldRef.current?.setPaused(shouldPause);
    const isNarratingModal =
      activeModal === 'discovery' ||
      activeModal === 'npc' ||
      activeModal === 'rubbing' ||
      upgradeModal === 'museum';
    if (activeModal === 'pause' || (!isNarratingModal && !upgradeTelemetry.storyActive)) {
      stopSpeech();
    }
  }, [activeModal, upgradeModal, simModal, simCelebration, upgradeTelemetry.storyActive]);

  // Cancel SpeechSynthesis if tab becomes hidden or page unloads
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        stopSpeech();
      }
    };
    const handlePageHide = () => stopSpeech();
    document.addEventListener('visibilitychange', handleVisibility);
    window.addEventListener('pagehide', handlePageHide);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('pagehide', handlePageHide);
    };
  }, []);

  // Sync mobile run toggle
  useEffect(() => {
    worldRef.current?.setMobileRun(mobileRun);
  }, [mobileRun]);

  const handleStartDarshan = useCallback(() => {
    // WebAudio starts ONLY inside explicit user gesture
    audioRef.current?.start();
    audioRef.current?.setSettings(
      settings.volumes,
      settings.muted,
      settings.droneEnabled,
      settings.timeOfDay,
      settings.weather
    );
    audioRef.current?.ringTempleBell();
    worldRef.current?.startExploration();
    setStarted(true);
  }, [settings]);

  const handleCloseDiscovery = useCallback(() => {
    stopSpeech();
    const totalFound = discoveredIdsRef.current.length;
    setActiveDiscoveryId(null);
    if (totalFound >= DISCOVERY_POINTS.length && !completionSeenRef.current) {
      markCompletionSeen();
      openCompletionWithSnapshot();
    } else {
      setActiveModal(null);
      worldRef.current?.advanceAutoDarshanAfterCardClose();
    }
  }, [markCompletionSeen, openCompletionWithSnapshot]);

  const handleStartCinematicIntro = useCallback(() => {
    audioRef.current?.start();
    audioRef.current?.setSettings(
      settings.volumes,
      settings.muted,
      settings.droneEnabled,
      settings.timeOfDay,
      settings.weather
    );
    audioRef.current?.ringTempleBell();
    setStarted(true);
    worldRef.current?.startCinematicIntro();
  }, [settings]);

  const handleStartDroneMode = useCallback((preset: DronePresetId = 'valley-orbit') => {
    setActiveModal(null);
    setUpgradeModal(null);
    worldRef.current?.setDroneMode(true, preset);
    incrementCounter('droneFlightsCount');
  }, [incrementCounter]);

  const handleStartLiveAarti = useCallback(() => {
    setActiveModal(null);
    setUpgradeModal(null);
    worldRef.current?.setLiveAartiMode(true);
    incrementCounter('liveAartiSessions');
    if (!aartiPlayingRef.current) {
      audioRef.current?.startAartiMusic(aartiTrackRef.current);
      setAartiPlaying(true);
      liveAartiAutoMusicRef.current = true;
    } else {
      liveAartiAutoMusicRef.current = false;
    }
  }, [incrementCounter]);

  const handleStartStoryMode = useCallback(() => {
    setActiveModal(null);
    setUpgradeModal(null);
    setStoryPaused(false);
    worldRef.current?.startStoryMode(0);
    audioRef.current?.playDiscoveryChime();
  }, []);

  const handleRingBell = useCallback(() => {
    audioRef.current?.ringTempleBell();
    worldRef.current?.ringTempleBells(2.7);
    incrementCounter('bellsRungCount');
    recordDailyEvent('ring-bells', 1);
    if (upgradeProgressRef.current.enabledRewards['festive-bells']) {
      window.setTimeout(() => {
        audioRef.current?.playDiscoveryChime();
      }, 190);
    }
  }, [incrementCounter, recordDailyEvent]);

  const handlePlayShankh = useCallback(() => {
    audioRef.current?.playConchShankh();
  }, []);

  const handlePlayDamaru = useCallback(() => {
    audioRef.current?.playDamaru();
  }, []);

  const handleToggleFullscreen = useCallback(() => {
    const doc = document;
    if (!doc.fullscreenElement) {
      void doc.documentElement.requestFullscreen?.().catch(() => {
        // Ignore iframe fullscreen restrictions gracefully
      });
    } else {
      void doc.exitFullscreen?.().catch(() => {});
    }
  }, []);

  const handleGuideToPoint = useCallback(
    (pointId: string) => {
      const dp = DISCOVERY_POINTS.find((p) => p.id === pointId);
      updateSettings({ explorationMode: 'guided' });
      if (dp) {
        worldRef.current?.setGpsTarget({
          id: dp.id,
          labelEn: dp.title.en,
          labelHi: dp.title.hi,
          x: dp.position.x,
          z: dp.position.z,
        });
      } else {
        worldRef.current?.setCompassTarget(pointId);
      }
      setActiveModal(null);
    },
    [updateSettings]
  );

  const handleSetGpsTarget = useCallback(
    (target: GpsTarget | null) => {
      worldRef.current?.setGpsTarget(target);
      if (target) {
        showToast(
          `GPS Path Set: ${target.labelEn}`,
          `GPS मार्ग सेट: ${target.labelHi}`,
          'Follow the glowing saffron markers along the stone lanes.',
          'पाषाण मार्ग पर चमकते केसरिया संकेतों का अनुसरण करें।'
        );
      }
    },
    [showToast]
  );

  const handleFastTravel = useCallback(
    (x: number, z: number, labelEn: string, labelHi: string) => {
      worldRef.current?.fastTravelTo(x, z);
      audioRef.current?.playDiscoveryChime();
      showToast(
        `Arrived at ${labelEn}`,
        `${labelHi} पर पहुँचे`,
        'Peaceful fast travel complete.',
        'त्वरित यात्रा पूर्ण हुई।'
      );
    },
    [showToast]
  );

  const handleToggleAutoDarshan = useCallback(() => {
    const next = !telemetry.autoDarshanActive;
    worldRef.current?.setAutoDarshan(next);
    if (next) {
      recordDailyEvent('guided-darshan', 1);
    } else {
      showToast(
        'Switched to Manual Walk',
        'स्वयं भ्रमण मोड सक्रिय',
        'AI Darshan stopped. You are in manual walking control.',
        'AI दर्शन रुक गया है। अब आप स्वयं शांतिपूर्वक भ्रमण कर सकते हैं।'
      );
    }
  }, [telemetry.autoDarshanActive, recordDailyEvent, showToast]);

  const handleToggleAutoDarshanPause = useCallback(() => {
    worldRef.current?.setAutoDarshanPaused(!telemetry.autoDarshanPaused);
  }, [telemetry.autoDarshanPaused]);

  const handleStepAutoDarshan = useCallback((delta: -1 | 1) => {
    stopSpeech();
    setActiveDiscoveryId(null);
    setActiveModal(null);
    worldRef.current?.stepAutoDarshan(delta);
  }, []);

  const handleCapturePostcard = useCallback(() => {
    const matches = worldRef.current?.evaluateActivePhotoChallenges() ?? [];
    let bestNew: { titleEn: string; titleHi: string; stars: 1 | 2 | 3 } | null = null;
    for (const m of matches) {
      const prev = upgradeProgressRef.current.completedPhotoChallenges[m.result.challengeId];
      if (!prev || m.result.stars > prev.stars) {
        recordPhotoChallenge(m.result);
        if (!bestNew || m.result.stars > bestNew.stars) {
          bestNew = {
            titleEn: m.challenge.title.en,
            titleHi: m.challenge.title.hi,
            stars: m.result.stars,
          };
        }
      }
    }
    if (bestNew) {
      audioRef.current?.playCollectibleChime();
      const starStr = '★'.repeat(bestNew.stars);
      showToast(
        `Photo Challenge Complete ${starStr}`,
        `फ़ोटो चुनौती पूर्ण ${starStr}`,
        bestNew.titleEn,
        bestNew.titleHi
      );
    }

    const dataUrl =
      worldRef.current?.capturePostcardDataUrl(photoFilter, photoZoom, photoSelfie) ?? null;
    const rawSnap = worldRef.current?.captureRawSnapshotDataUrl() ?? null;
    setPostcardUrl(dataUrl);
    if (rawSnap) setCertSnapshotUrl(rawSnap);
    setActiveModal('photo');
  }, [photoFilter, photoZoom, photoSelfie, recordPhotoChallenge, showToast]);

  const handlePhotoFilterChange = useCallback(
    (nextFilter: PhotoFilterId) => {
      setPhotoFilter(nextFilter);
      const updated =
        worldRef.current?.capturePostcardDataUrl(nextFilter, photoZoom, photoSelfie) ?? null;
      if (updated) setPostcardUrl(updated);
    },
    [photoZoom, photoSelfie]
  );

  const handlePhotoZoomChange = useCallback(
    (nextZoom: number) => {
      setPhotoZoom(nextZoom);
      const updated =
        worldRef.current?.capturePostcardDataUrl(photoFilter, nextZoom, photoSelfie) ?? null;
      if (updated) setPostcardUrl(updated);
    },
    [photoFilter, photoSelfie]
  );

  const handlePhotoSelfieChange = useCallback(
    (nextSelfie: boolean) => {
      setPhotoSelfie(nextSelfie);
      const updated =
        worldRef.current?.capturePostcardDataUrl(photoFilter, photoZoom, nextSelfie) ?? null;
      if (updated) setPostcardUrl(updated);
    },
    [photoFilter, photoZoom]
  );

  const handleCaptureCertificateSnapshot = useCallback(() => {
    const rawSnap = worldRef.current?.captureRawSnapshotDataUrl() ?? null;
    if (rawSnap) setCertSnapshotUrl(rawSnap);
  }, []);

  const handleGuideToSimMission = useCallback(
    (mission: NPCMissionDef, forceNpcHome = false) => {
      const active = simActiveMissionRef.current;
      const isThisActive = active?.missionId === mission.id;

      let x = mission.npcHome.x;
      let z = mission.npcHome.z;
      let labelEn = mission.npcName.en;
      let labelHi = mission.npcName.hi;

      if (!forceNpcHome && isThisActive && active) {
        if (active.stage === 'ready-to-turn-in') {
          if (mission.destination && (mission.type === 'guided-visitor' || mission.type === 'pilgrim-assistance')) {
            x = mission.destination.x;
            z = mission.destination.z;
            labelEn = mission.npcName.en;
            labelHi = mission.npcName.hi;
          }
        } else if (mission.lostItem && !active.lostItemFound) {
          x = mission.lostItem.x;
          z = mission.lostItem.z;
          labelEn = mission.lostItem.name.en;
          labelHi = mission.lostItem.name.hi;
        } else if (mission.destination && !active.escortArrived) {
          x = mission.destination.x;
          z = mission.destination.z;
          labelEn = mission.destination.label.en;
          labelHi = mission.destination.label.hi;
        } else if (mission.targetDiscoveryId) {
          const dp = DISCOVERY_POINTS.find((p) => p.id === mission.targetDiscoveryId);
          if (dp) {
            x = dp.position.x;
            z = dp.position.z;
            labelEn = dp.title.en;
            labelHi = dp.title.hi;
          }
        } else if (mission.directionPrompt && active.directionAnswered) {
          x = mission.directionPrompt.confirmTargetX;
          z = mission.directionPrompt.confirmTargetZ;
          labelEn = mission.directionPrompt.confirmLabel.en;
          labelHi = mission.directionPrompt.confirmLabel.hi;
        }
      }

      handleSetGpsTarget({
        id: `sim-mission-gps-${mission.id}`,
        labelEn,
        labelHi,
        x,
        z,
      });
    },
    [handleSetGpsTarget]
  );

  const handleSetTreasureHintPin = useCallback(
    (item: TreasureCollectibleDef) => {
      handleSetGpsTarget({
        id: `sim-treasure-gps-${item.id}`,
        labelEn: item.region.en,
        labelHi: item.region.hi,
        x: item.x,
        z: item.z,
      });
    },
    [handleSetGpsTarget]
  );

  const handleAcceptSimMission = useCallback(
    (missionId: string) => {
      if (acceptMission(missionId)) {
        audioRef.current?.playDiscoveryChime();
        const def = NPC_MISSIONS.find((m) => m.id === missionId);
        if (def) {
          if (def.type !== 'temple-direction') {
            handleGuideToSimMission(def, false);
          }
          showToast(
            `Mission Accepted: ${def.title.en}`,
            `मिशन स्वीकार: ${def.title.hi}`,
            def.objectiveText.en,
            def.objectiveText.hi
          );
        }
      }
    },
    [acceptMission, handleGuideToSimMission, showToast]
  );

  const handleCompleteSimMission = useCallback(() => {
    const celeb = completeActiveMission();
    if (!celeb) return;
    setSimModal(null);
    setFocusedMissionNpc(null);
    worldRef.current?.setGpsTarget(null);
    audioRef.current?.ringTempleBell();
    worldRef.current?.ringTempleBells(2.5);
    setSimCelebration(celeb);
  }, [completeActiveMission]);

  const handleClaimDailyMission = useCallback(
    (dailyMissionId: string) => {
      const celeb = claimDailyMission(dailyMissionId);
      if (!celeb) return;
      audioRef.current?.playCollectibleChime();
      if (celeb.kind === 'level-up') {
        audioRef.current?.ringTempleBell();
        worldRef.current?.ringTempleBells(2.4);
      }
      setSimCelebration(celeb);
    },
    [claimDailyMission]
  );

  const handleProbeAudioDiagnostics = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    setAudioDiagnostics(audio.getDiagnostics(aartiTrackRef.current));
    void audio.probeDiagnostics(aartiTrackRef.current).then((snap) => {
      setAudioDiagnostics(snap);
    });
  }, []);

  const handleReturnToSafePath = useCallback(() => {
    worldRef.current?.returnToSafePath();
    showToast(
      'Returned to Safe Path',
      'सुरक्षित पथ पर लौट आए',
      'You are now positioned calmly at the South Gateway courtyard.',
      'आप अब दक्षिण मुख्य द्वार के सुरक्षित पाषाण मार्ग पर हैं।'
    );
  }, [showToast]);

  const handleResetQuiz = useCallback(() => {
    resetQuiz();
  }, [resetQuiz]);

  const handleResetCollectibles = useCallback(() => {
    resetCollectibles();
    resetSimCollectibles();
  }, [resetCollectibles, resetSimCollectibles]);

  const handleResetMissions = useCallback(() => {
    resetSimMissions();
    worldRef.current?.setGpsTarget(null);
  }, [resetSimMissions]);

  const handleImportComplete = useCallback(() => {
    window.setTimeout(() => {
      window.location.reload();
    }, 650);
  }, []);

  const handleResetProgress = useCallback(() => {
    resetProgress();
    resetUpgradeProgress();
    resetSimulation();
    worldRef.current?.setGpsTarget(null);
    worldRef.current?.setAutoDarshan(false);
    worldRef.current?.setCutawayMode(false);
    worldRef.current?.setTilakVisible(false);
  }, [resetProgress, resetUpgradeProgress, resetSimulation]);

  if (webglUnavailable) {
    return <WebGLFallback language={settings.language} />;
  }

  const activeDiscoveryPoint = activeDiscoveryId
    ? DISCOVERY_POINTS.find((p) => p.id === activeDiscoveryId) || null
    : null;

  const hideHudForCinematic =
    meditationAnchor !== null ||
    activeModal === 'aarti' ||
    upgradeTelemetry.introActive ||
    upgradeTelemetry.droneActive ||
    upgradeTelemetry.liveAartiActive ||
    upgradeTelemetry.storyActive;

  const shellClasses = [
    'app-shell',
    settings.swapTouchControls ? 'touch-swapped' : '',
    settings.largeHudText ? 'hud-large-text' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <main className={shellClasses}>
      {/* Isolated empty WebGL mount div so React UI updates never re-create the canvas */}
      <div ref={canvasMountRef} className="webgl-mount" />

      {/* Title / Welcome / Loading Screen */}
      {!started && (
        <WelcomeOverlay
          ready={worldReady}
          language={settings.language}
          explorationMode={settings.explorationMode}
          avatar={settings.avatar}
          discoveredCount={progress.discoveredIds.length}
          onLanguageChange={(lang) => updateSettings({ language: lang })}
          onModeChange={(mode) => updateSettings({ explorationMode: mode })}
          onAvatarChange={(patch) =>
            updateSettings({ avatar: { ...settings.avatar, ...patch } })
          }
          onStart={handleStartDarshan}
          onStartCinematicIntro={handleStartCinematicIntro}
        />
      )}

      {/* Active Gameplay HUD (hidden during cinematic Guided Meditation, Intro, Drone, Story & Live Aarti) */}
      {started && !hideHudForCinematic && (
        <GameHud
          settings={settings}
          progress={progress}
          shrinePositions={shrinePositions}
          telemetry={telemetry}
          toast={toast}
          mobileRun={mobileRun}
          aartiPlaying={aartiPlaying}
          onUpdateSettings={updateSettings}
          onRingBell={handleRingBell}
          onPlayShankh={handlePlayShankh}
          onPlayDamaru={handlePlayDamaru}
          onSelectAartiTrack={handleSelectAartiTrack}
          onToggleAartiMusic={handleToggleAartiMusic}
          onOpenAarti={handleOpenAarti}
          onToggleCutaway={handleToggleCutaway}
          onReleaseKundDiya={handleReleaseKundDiya}
          onOpenDiscoveries={() => setActiveModal('list')}
          onOpenMap={() => setActiveModal('map')}
          onOpenQuiz={() => setActiveModal('quiz')}
          onOpenPause={() => setActiveModal('pause')}
          onOpenSettings={() => setActiveModal('settings')}
          onOpenCompletion={openCompletionWithSnapshot}
          onToggleAutoDarshan={handleToggleAutoDarshan}
          onToggleAutoDarshanPause={handleToggleAutoDarshanPause}
          onStepAutoDarshan={handleStepAutoDarshan}
          onCapturePostcard={handleCapturePostcard}
          onInteract={() => worldRef.current?.triggerInteract()}
          onMobileJoyMove={(x, y) => worldRef.current?.setMobileJoystick(x, y)}
          onToggleMobileRun={() => setMobileRun((r) => !r)}
          onToggleFullscreen={handleToggleFullscreen}
          upgradeTelemetry={upgradeTelemetry}
          upgradeProgress={upgradeProgress}
          onStartStoryMode={handleStartStoryMode}
          onStartDroneMode={() => handleStartDroneMode('valley-orbit')}
          onStartLiveAarti={handleStartLiveAarti}
          onOpenMuseum={() => setUpgradeModal('museum')}
          onOpenPhotoChallenges={() => setUpgradeModal('photo-challenges')}
          onOpenMysteries={() => {
            setFocusedMystery(null);
            setUpgradeModal('mysteries');
          }}
          onOpenAchievements={() => setUpgradeModal('achievements')}
          onReplayIntro={() => worldRef.current?.startCinematicIntro()}
          onInteractMystery={handleInteractMystery}
          simTelemetry={simTelemetry}
          simActiveMission={sim.activeMission}
          onReturnToSafePath={handleReturnToSafePath}
          fps={devFps}
        />
      )}

      {/* Optional Temple Life Simulation Progress HUD (hideable, zero impact on existing HUD) */}
      {started && !hideHudForCinematic && (
        <PlayerProgressHUD
          language={settings.language}
          sim={sim}
          simTelemetry={simTelemetry}
          onToggleHudVisible={setSimHudVisible}
          onOpenModal={(modal) => setSimModal(modal)}
          onOpenActiveMissionDetail={(missionId) => {
            const def = NPC_MISSIONS.find((m) => m.id === missionId) ?? null;
            if (def) {
              setFocusedMissionDetail(def);
              setSimModal('npc-mission');
            }
          }}
          onGuideToActiveMission={() => {
            const def = NPC_MISSIONS.find((m) => m.id === sim.activeMission?.missionId);
            if (def) handleGuideToSimMission(def, false);
          }}
        />
      )}

      {/* Cinematic Intro Welcome Flyover Overlay */}
      {started && upgradeTelemetry.introActive && (
        <CinematicIntroOverlay
          language={settings.language}
          progress={upgradeTelemetry.introProgress}
          stageIndex={upgradeTelemetry.introStageIndex}
          onSkip={() => {
            worldRef.current?.skipCinematicIntro();
            markIntroWatched();
          }}
        />
      )}

      {/* Aerial Drone Camera Mode HUD */}
      {started && upgradeTelemetry.droneActive && (
        <DroneCameraHud
          language={settings.language}
          preset={upgradeTelemetry.dronePreset}
          altitude={upgradeTelemetry.droneAltitude}
          onSelectPreset={(preset) => worldRef.current?.setDronePreset(preset)}
          onMobileFlight={(x, z, climb) => worldRef.current?.setDroneMobileInput(x, z, climb)}
          onCapturePhoto={handleCapturePostcard}
          onExit={() => worldRef.current?.setDroneMode(false)}
        />
      )}

      {/* Synchronized Live Maha Aarti HUD */}
      {started && upgradeTelemetry.liveAartiActive && (
        <LiveAartiHud
          language={settings.language}
          aartiTrack={settings.aartiTrack}
          aartiPlaying={aartiPlaying}
          onSelectTrack={handleSelectAartiTrack}
          onToggleMusic={handleToggleAartiMusic}
          onRingBell={handleRingBell}
          onPlayShankh={handlePlayShankh}
          onPlayDamaru={handlePlayDamaru}
          onShowerPetals={() => worldRef.current?.triggerAartiPetalBurst()}
          onOpenInteractiveThali={() => {
            worldRef.current?.setLiveAartiMode(false);
            handleOpenAarti();
          }}
          onExit={handleExitLiveAarti}
        />
      )}

      {/* Cinematic Story Mode Guided Chapter Overlay */}
      {started && upgradeTelemetry.storyActive && (
        <StoryModeOverlay
          language={settings.language}
          chapterIndex={upgradeTelemetry.storyChapterIndex}
          progress={upgradeTelemetry.storyProgress}
          paused={storyPaused}
          onTogglePause={() => {
            const next = !storyPaused;
            setStoryPaused(next);
            worldRef.current?.setStoryPaused(next);
          }}
          onGoToChapter={(idx) => {
            setStoryPaused(false);
            worldRef.current?.setStoryPaused(false);
            worldRef.current?.goToStoryChapter(idx);
          }}
          onInteractiveCue={(kind) => {
            if (kind === 'bell') {
              handleRingBell();
            } else if (kind === 'shankh') {
              handlePlayShankh();
            } else if (kind === 'aarti') {
              worldRef.current?.triggerAartiPetalBurst();
              audioRef.current?.playDiscoveryChime();
            } else if (kind === 'diya') {
              handleReleaseKundDiya();
            }
          }}
          onExit={handleExitStoryMode}
        />
      )}

      {/* Live 3D Interactive Sanctum Aarti & Marigold Shower Overlay */}
      {activeModal === 'aarti' && (
        <AartiOverlay
          language={settings.language}
          aartiTrack={settings.aartiTrack}
          aartiPlaying={aartiPlaying}
          onSelectAartiTrack={handleSelectAartiTrack}
          onToggleAartiMusic={handleToggleAartiMusic}
          onRingBell={handleRingBell}
          onPlayShankh={handlePlayShankh}
          onPlayDamaru={handlePlayDamaru}
          onFlowerBurst={() => worldRef.current?.triggerAartiPetalBurst()}
          onComplete={() => {
            markActivityDone('aartiPerformed');
            worldRef.current?.setTilakVisible(true);
            showToast(
              'Sacred Tilak & Blessing Received',
              'पावन तिलक एवं दर्शन आशीर्वाद प्राप्त',
              'A traditional tilak adorns your forehead. May peace and stillness accompany your path.',
              'आपके मस्तक पर चंदन-कुमकुम तिलक सुशोभित हुआ। शांत चित्त और मंगलमय पथ की कामना।'
            );
          }}
          onClose={handleCloseAarti}
        />
      )}

      {/* Live 3D Cinematic Guided Meditation & Breathing Circle */}
      {meditationAnchor !== null && (
        <MeditationOverlay
          language={settings.language}
          anchor={meditationAnchor}
          onBreathPhase={(phase) => audioRef.current?.playSoftBreathCue(phase)}
          onComplete={() => markActivityDone('meditationCompleted')}
          onExit={handleExitMeditation}
        />
      )}

      {/* Modals */}
      {activeModal === 'cairn' && (
        <CairnGameModal
          language={settings.language}
          alreadyCompleted={progress.cairnCompleted}
          onStonePlace={(balanced) => audioRef.current?.playStonePlace(balanced)}
          onComplete={() => {
            markActivityDone('cairnCompleted');
            audioRef.current?.playDiscoveryChime();
            showToast(
              'Jataganga Cairn Balanced',
              'जटागंगा 5-पाषाण स्तूप संतुलित',
              'All five river stones now stand beside the Jataganga stream.',
              'सभी पाँच नदी पाषाण जटागंगा तट पर संतुलित स्थापित हो गए।'
            );
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'rubbing' && (
        <StoneRubbingModal
          language={settings.language}
          onComplete={() => {
            markActivityDone('rubbingCompleted');
            audioRef.current?.playDiscoveryChime();
            showToast(
              'Stone Carving Relief Revealed',
              'प्राचीन पाषाण नक्काशी उजागर',
              'Nagara architecture relief note unlocked in your Darshan Journal.',
              'नागर शैली पाषाण शिल्प का विवरण आपकी दर्शन पुस्तिका में जुड़ा।'
            );
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'discovery' && activeDiscoveryPoint && (
        <DiscoveryModal
          point={activeDiscoveryPoint}
          language={settings.language}
          discoveredCount={progress.discoveredIds.length}
          totalCount={DISCOVERY_POINTS.length}
          aiDarshanActive={telemetry.autoDarshanActive}
          aiDarshanPaused={telemetry.autoDarshanPaused}
          onAiDarshanPrev={() => handleStepAutoDarshan(-1)}
          onAiDarshanNext={() => handleStepAutoDarshan(1)}
          onAiDarshanTogglePause={handleToggleAutoDarshanPause}
          onAiDarshanStop={() => {
            worldRef.current?.setAutoDarshan(false);
            setActiveDiscoveryId(null);
            setActiveModal(null);
          }}
          onLanguageChange={(lang) => updateSettings({ language: lang })}
          onClose={handleCloseDiscovery}
        />
      )}

      {activeModal === 'npc' && activeNpc && (
        <NpcDialogModal
          npc={activeNpc}
          language={settings.language}
          onLanguageChange={(lang) => updateSettings({ language: lang })}
          onRingBell={handleRingBell}
          onClose={() => {
            stopSpeech();
            setActiveNpc(null);
            setActiveModal(null);
          }}
        />
      )}

      {activeModal === 'map' && (
        <InteractiveMapModal
          language={settings.language}
          progress={progress}
          telemetry={telemetry}
          shrinePositions={shrinePositions}
          onSetGps={handleSetGpsTarget}
          onFastTravel={handleFastTravel}
          onToggleAutoDarshan={handleToggleAutoDarshan}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'photo' && (
        <PhotoPostcardModal
          language={settings.language}
          imageDataUrl={postcardUrl}
          filter={photoFilter}
          zoom={photoZoom}
          selfieMode={photoSelfie}
          onFilterChange={handlePhotoFilterChange}
          onZoomChange={handlePhotoZoomChange}
          onSelfieModeChange={handlePhotoSelfieChange}
          onRetake={() => {
            const fresh =
              worldRef.current?.capturePostcardDataUrl(photoFilter, photoZoom, photoSelfie) ??
              null;
            const rawSnap = worldRef.current?.captureRawSnapshotDataUrl() ?? null;
            setPostcardUrl(fresh);
            if (rawSnap) setCertSnapshotUrl(rawSnap);
          }}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'list' && (
        <DiscoveryListModal
          language={settings.language}
          progress={progress}
          onSelectRead={(id) => {
            setActiveDiscoveryId(id);
            setActiveModal('discovery');
          }}
          onSelectGuide={handleGuideToPoint}
          onOpenCompletion={openCompletionWithSnapshot}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'quiz' && (
        <QuizModal
          language={settings.language}
          quizProgress={progress.quiz}
          onLanguageChange={(lang) => updateSettings({ language: lang })}
          onSaveResult={saveQuizResult}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'pause' && (
        <PauseModal
          language={settings.language}
          discoveredCount={progress.discoveredIds.length}
          totalCount={DISCOVERY_POINTS.length}
          autoDarshanActive={telemetry.autoDarshanActive}
          onNavigate={(next) => {
            if (next === 'completion') {
              openCompletionWithSnapshot();
            } else {
              setActiveModal(next);
            }
          }}
          onToggleAutoDarshan={handleToggleAutoDarshan}
          onResetPosition={handleReturnToSafePath}
          onResume={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'settings' && (
        <SettingsModal
          settings={settings}
          aartiPlaying={aartiPlaying}
          audioDiagnostics={audioDiagnostics}
          onProbeAudioDiagnostics={handleProbeAudioDiagnostics}
          onTestBell={() => {
            audioRef.current?.start();
            handleRingBell();
          }}
          onTestShankh={() => {
            audioRef.current?.start();
            handlePlayShankh();
          }}
          onTestAarti={() => {
            audioRef.current?.start();
            handleToggleAartiMusic();
          }}
          onUpdateSettings={updateSettings}
          onResetQuiz={handleResetQuiz}
          onResetCollectibles={handleResetCollectibles}
          onResetMissions={handleResetMissions}
          onResetProgress={handleResetProgress}
          onImportComplete={handleImportComplete}
          onClose={() => setActiveModal(null)}
        />
      )}

      {activeModal === 'help' && (
        <HelpModal language={settings.language} onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'about' && (
        <AboutModal language={settings.language} onClose={() => setActiveModal(null)} />
      )}

      {activeModal === 'completion' && (
        <CompletionModal
          language={settings.language}
          progress={progress}
          totalCount={DISCOVERY_POINTS.length}
          snapshotUrl={certSnapshotUrl}
          onCaptureSnapshot={handleCaptureCertificateSnapshot}
          onNameChange={setPilgrimName}
          onClose={() => setActiveModal(null)}
        />
      )}

      {/* Next-Level Upgrade Modals (Independent, zero interference with existing modals) */}
      {upgradeModal === 'museum' && (
        <HeritageMuseumModal
          language={settings.language}
          viewedIds={upgradeProgress.viewedMuseumIds}
          onMarkViewed={markMuseumExhibitViewed}
          onVisitIn3D={handleFastTravel}
          onClose={() => setUpgradeModal(null)}
        />
      )}

      {upgradeModal === 'photo-challenges' && (
        <PhotoChallengeModal
          language={settings.language}
          completedMap={upgradeProgress.completedPhotoChallenges}
          onFastTravelNear={handleFastTravel}
          onLaunchDrone={() => handleStartDroneMode('valley-orbit')}
          onCaptureNow={handleCapturePostcard}
          onClose={() => setUpgradeModal(null)}
        />
      )}

      {(upgradeModal === 'mysteries' || upgradeModal === 'mystery-detail') && (
        <MysteryModal
          language={settings.language}
          discoveredIds={upgradeProgress.discoveredMysteryIds}
          signalStrength={upgradeTelemetry.mysterySignalStrength}
          nearestDist={upgradeTelemetry.nearestMysteryDist}
          focusedMystery={focusedMystery}
          onSelectMystery={(m) => {
            setFocusedMystery(m);
            setUpgradeModal(m ? 'mystery-detail' : 'mysteries');
          }}
          onGuideToRegion={(x, z, labelEn, labelHi) => {
            handleSetGpsTarget({
              id: `mystery-guide-${x}-${z}`,
              labelEn,
              labelHi,
              x,
              z,
            });
          }}
          onClose={() => {
            setFocusedMystery(null);
            setUpgradeModal(null);
          }}
        />
      )}

      {upgradeModal === 'achievements' && (
        <AchievementsModal
          language={settings.language}
          progress={progress}
          upgradeProgress={upgradeProgress}
          onToggleReward={toggleReward}
          onClose={() => setUpgradeModal(null)}
        />
      )}

      {/* Temple Life Simulation Modals (100% Additive & Independent) */}
      {simModal === 'npc-dialogue' && focusedMissionNpc && (
        <NPCDialogueModal
          language={settings.language}
          mission={focusedMissionNpc}
          activeMission={sim.activeMission}
          isCompleted={sim.completedMissionIds.includes(focusedMissionNpc.id)}
          onAcceptMission={handleAcceptSimMission}
          onCancelMission={() => {
            cancelActiveMission();
            worldRef.current?.setGpsTarget(null);
            showToast(
              'Mission Cancelled',
              'मिशन निरस्त किया गया',
              'You can re-accept this pilgrim mission anytime.',
              'आप यह मिशन कभी भी पुनः स्वीकार कर सकते हैं।'
            );
          }}
          onCorrectDirection={(missionId) => {
            markDirectionAnswered(missionId);
            audioRef.current?.playDiscoveryChime();
            const def = NPC_MISSIONS.find((m) => m.id === missionId);
            if (def?.directionPrompt) {
              handleSetGpsTarget({
                id: `sim-dir-confirm-${missionId}`,
                labelEn: def.directionPrompt.confirmLabel.en,
                labelHi: def.directionPrompt.confirmLabel.hi,
                x: def.directionPrompt.confirmTargetX,
                z: def.directionPrompt.confirmTargetZ,
              });
            }
          }}
          onCompleteMission={handleCompleteSimMission}
          onGuideToTarget={(m) => handleGuideToSimMission(m, false)}
          onClose={() => {
            setSimModal(null);
            setFocusedMissionNpc(null);
          }}
        />
      )}

      {simModal === 'npc-mission' && focusedMissionDetail && (
        <NPCMissionModal
          language={settings.language}
          mission={focusedMissionDetail}
          activeMission={sim.activeMission}
          isCompleted={sim.completedMissionIds.includes(focusedMissionDetail.id)}
          onAcceptMission={(missionId) => {
            handleAcceptSimMission(missionId);
            setSimModal(null);
            setFocusedMissionDetail(null);
          }}
          onCancelMission={() => {
            cancelActiveMission();
            worldRef.current?.setGpsTarget(null);
            setSimModal(null);
            setFocusedMissionDetail(null);
          }}
          onGuideToNpc={(m) => handleGuideToSimMission(m, true)}
          onGuideToObjective={(m) => handleGuideToSimMission(m, false)}
          onClose={() => {
            setSimModal(null);
            setFocusedMissionDetail(null);
          }}
        />
      )}

      {simModal === 'mission-journal' && (
        <MissionJournal
          language={settings.language}
          sim={sim}
          onSelectMission={(m) => {
            setFocusedMissionDetail(m);
            setSimModal('npc-mission');
          }}
          onGuideToMission={(m) => handleGuideToSimMission(m, false)}
          onCancelActiveMission={() => {
            cancelActiveMission();
            worldRef.current?.setGpsTarget(null);
          }}
          onClose={() => setSimModal(null)}
        />
      )}

      {simModal === 'daily-missions' && (
        <DailyMissionModal
          language={settings.language}
          daily={sim.daily}
          onClaimMission={handleClaimDailyMission}
          onClose={() => setSimModal(null)}
        />
      )}

      {simModal === 'treasure-album' && (
        <TreasureCollectionModal
          language={settings.language}
          collectedIds={sim.collectedTreasureIds}
          onSetTreasureHintPin={handleSetTreasureHintPin}
          onClose={() => setSimModal(null)}
        />
      )}

      {simModal === 'achievement-gallery' && (
        <AchievementGallery
          language={settings.language}
          sim={sim}
          onEquipTitleReward={equipTitleReward}
          onClose={() => setSimModal(null)}
        />
      )}

      {simCelebration && (
        <MissionCompleteModal
          language={settings.language}
          payload={simCelebration}
          onClose={() => setSimCelebration(null)}
        />
      )}
    </main>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <VirtualDarshanApp />
    </ErrorBoundary>
  );
}

