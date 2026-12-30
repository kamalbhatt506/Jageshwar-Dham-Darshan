import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { CollisionSystem } from './CollisionSystem';
import { createProceduralTextures, ProceduralTextureSet } from './ProceduralTextures';
import { buildTempleComplex, TempleWorldHandles } from './TempleBuilder';
import { buildEnvironment, EnvironmentHandles } from './EnvironmentBuilder';
import { PilgrimCharacter } from './PilgrimCharacter';
import { LivingWorldManager } from './LivingWorldManager';
import { GameplayActivities } from './GameplayActivities';
import { WeatherSystem } from './WeatherSystem';
import {
  captureRawSnapshotFromCanvas,
  composePostcardFromCanvas,
} from './PhotoAndVoice';
import { isOnBridge, walkableHeightAt } from './prng';
import { DISCOVERY_POINTS } from '../data/discoveries';
import { CinematicIntroController } from './modules/CinematicIntroController';
import { DroneCameraController } from './modules/DroneCameraController';
import { StoryModeDirector } from './modules/StoryModeDirector';
import { LivingNpcAiSystem } from './modules/LivingNpcAiSystem';
import { LiveAartiDirector } from './modules/LiveAartiDirector';
import { AtmosphericParticlesSystem } from './modules/AtmosphericParticlesSystem';
import { MysteryExplorationSystem } from './modules/MysteryExplorationSystem';
import { evaluatePhotoChallenges, PhotoEvaluationMatch } from './modules/PhotoChallengeEvaluator';
import { DronePresetId, StoryChapter, UpgradeTelemetry } from '../data/upgradeTypes';
import { TreasureHuntManager } from './TreasureHuntManager';
import { NPCMissionManager } from './NPCMissionManager';
import {
  buildSacredKundsAndHavan,
  SacredKundsAndHavanHandles,
} from './modules/SacredKundsAndHavanBuilder';
import { ActiveMissionState, SimulationWorldTelemetry } from '../data/simulationTypes';
import {
  AvatarConfig,
  CameraMode,
  CollectibleSummary,
  CutawayLabelScreenPos,
  DiyaSpotSummary,
  ExplorationMode,
  FootstepSurface,
  GpsTarget,
  NpcDialogSummary,
  PerformancePreset,
  PhotoFilterId,
  PlayerTelemetry,
  ResolvedQuality,
  SeasonType,
  SpecialActivityId,
  TempleActivityPhase,
  TimeOfDay,
  WeatherType,
} from '../data/types';

export interface WorldCallbacks {
  onReady: (shrinePositions: Array<{ x: number; z: number; size: number }>) => void;
  onTelemetry: (telemetry: PlayerTelemetry) => void;
  onInteractDiscovery: (pointId: string) => void;
  onInteractNpc: (npc: NpcDialogSummary) => void;
  onInteractDiya: (diya: DiyaSpotSummary) => void;
  onInteractActivity: (activityId: SpecialActivityId) => void;
  onCollectibleFound: (item: CollectibleSummary) => void;
  onParikramaComplete: () => void;
  onRiddleSolved: (newStep: number) => void;
  onAutoDarshanArrive: (pointId: string) => void;
  onAutoDarshanStateChange: (active: boolean) => void;
  onFootstep: (surface: FootstepSurface, isRunning: boolean) => void;
  onWalkUnderBell: () => void;
  onTempleActivityChange: (phase: TempleActivityPhase, cycleHour: number) => void;
  onMapToggleRequest: () => void;
  onPauseRequest: () => void;
  onWebglError: () => void;
  // Additive Next-Level Upgrade Callbacks (optional, zero impact on existing callbacks)
  onUpgradeTelemetry?: (telemetry: UpgradeTelemetry) => void;
  onIntroComplete?: () => void;
  onStoryChapterComplete?: (chapterId: string) => void;
  onLiveAartiBellCue?: () => void;
  onInteractMystery?: (mysteryId: string) => void;
  // Additive Temple Life Simulation Callbacks (optional, zero impact on existing callbacks)
  onSimulationTelemetry?: (telemetry: SimulationWorldTelemetry) => void;
  onInteractTreasure?: (treasureId: string) => void;
  onInteractMissionNpc?: (missionId: string) => void;
  onInteractLostItem?: (lostItemId: string) => void;
  // Optional dev-only FPS readout callback (zero cost when disabled)
  onFpsSample?: (fps: number) => void;
}

interface LightingPreset {
  skyHex: number;
  fogHex: number;
  fogDensity: number;
  sunColor: number;
  sunIntensity: number;
  sunOffset: [number, number, number];
  hemiSky: number;
  hemiGround: number;
  hemiIntensity: number;
  exposure: number;
}

const LIGHTING_PRESETS: Record<TimeOfDay, LightingPreset> = {
  morning: {
    skyHex: 0xb8cede,
    fogHex: 0xc2ccd0,
    fogDensity: 0.0044,
    sunColor: 0xffcf94,
    sunIntensity: 1.44,
    sunOffset: [58, 34, 26],
    hemiSky: 0x8eb8df,
    hemiGround: 0x454136,
    hemiIntensity: 0.5,
    exposure: 0.98,
  },
  day: {
    skyHex: 0x8bb8dc,
    fogHex: 0xa7c2d6,
    fogDensity: 0.0035,
    sunColor: 0xfff0d8,
    sunIntensity: 1.58,
    sunOffset: [28, 66, 32],
    hemiSky: 0x99c4e8,
    hemiGround: 0x474e3b,
    hemiIntensity: 0.55,
    exposure: 0.95,
  },
  evening: {
    skyHex: 0x7e5d6d,
    fogHex: 0x966f64,
    fogDensity: 0.0054,
    sunColor: 0xff8d48,
    sunIntensity: 1.24,
    sunOffset: [-62, 22, 18],
    hemiSky: 0x8f7ca2,
    hemiGround: 0x352b25,
    hemiIntensity: 0.42,
    exposure: 0.96,
  },
  night: {
    skyHex: 0x0e1628,
    fogHex: 0x111b2e,
    fogDensity: 0.007,
    sunColor: 0x85a8dc,
    sunIntensity: 0.44,
    sunOffset: [-34, 52, -32],
    hemiSky: 0x26395c,
    hemiGround: 0x15151a,
    hemiIntensity: 0.28,
    exposure: 0.91,
  },
};

function resolveTempleActivityPhase(hour: number): TempleActivityPhase {
  const h = ((hour % 24) + 24) % 24;
  if (h >= 5 && h < 11) return 'morning-abhishek';
  if (h >= 11 && h < 17) return 'afternoon-bhog';
  if (h >= 17 && h < 21) return 'evening-aarti';
  return 'night-shayan';
}

function defaultHourForTimeOfDay(tod: TimeOfDay): number {
  if (tod === 'morning') return 6.5;
  if (tod === 'day') return 13.0;
  if (tod === 'evening') return 18.5;
  return 22.5;
}

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function isWebGLAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

/**
 * Computes safe walkable intermediate waypoints between two world points so
 * AI Darshan steers smoothly along open courtyard stone lanes and gateways without hitting walls.
 */
function buildWalkableRoute(
  fromX: number,
  fromZ: number,
  toX: number,
  toZ: number
): Array<{ x: number; z: number }> {
  const route: Array<{ x: number; z: number }> = [];

  const mainX = -4.0;
  const fromEast = fromX > 26.5;
  const fromWest = fromX < -26.5;
  const fromSouth = fromZ > 24.5;
  const fromSanctum = Math.abs(fromX - mainX) < 5.2 && fromZ < -5.2 && fromZ > -14.0;
  const fromMandapa = Math.abs(fromX - mainX) < 6.0 && fromZ <= 4.2 && fromZ >= -6.2;

  const toEast = toX > 26.5;
  const toWest = toX < -26.5;
  const toSouth = toZ > 24.5;
  const toSanctum = Math.abs(toX - mainX) < 5.0 && toZ < -5.5 && toZ > -14.0;

  // 1) Exit inner sanctum / mandapa smoothly through central doorway (x = -4.0)
  if (fromSanctum && !toSanctum) {
    route.push({ x: mainX, z: -3.2 }, { x: mainX, z: 5.8 });
  } else if (fromMandapa && !toSanctum) {
    route.push({ x: mainX, z: 5.8 });
  }

  // 2) Exit outer valley zones cleanly back through respective stone gates
  if (fromEast && !toEast) {
    if (fromZ > 3.5) {
      route.push({ x: 47.2, z: 0.0 });
    }
    route.push({ x: 26.0, z: 0.0 }, { x: 18.0, z: 1.6 });
  } else if (fromWest && !toWest) {
    route.push({ x: -26.0, z: 2.0 }, { x: -17.0, z: 2.2 });
  } else if (fromSouth && !toSouth) {
    route.push({ x: -1.6, z: 21.8 });
  }

  // 3) Exit northern flanks cleanly back down to the clear plaza corridor (z = 5.8)
  if (!fromSanctum && !fromMandapa && fromZ < -1.0 && (toZ > 2.0 || Math.sign(fromX - 4.0) !== Math.sign(toX - 4.0))) {
    if (fromX > 10.0) {
      route.push({ x: 16.5, z: 1.8 }, { x: 14.5, z: 6.4 }, { x: 4.0, z: 6.4 });
    } else {
      route.push({ x: THREE.MathUtils.clamp(fromX, -15.5, 4.5), z: 6.4 });
    }
  }
  // Exit southern pockets cleanly around Kamal Kund (2.6, 12.6) and Havan Kund (11.4, 12.6)
  const goingToHavan = Math.abs(toX - 11.4) < 3.0 && Math.abs(toZ - 15.8) < 3.0;
  if (!fromSouth && !fromEast && fromZ > 9.0 && !toSanctum && !goingToHavan && Math.hypot(toX - fromX, toZ - fromZ) > 9) {
    if (fromX > 7.5 && toEast) {
      // From Havan Kund toward East Gate bridge cleanly along open east courtyard lane
      route.push({ x: 15.6, z: 11.2 }, { x: 16.6, z: 5.8 });
    } else {
      route.push({ x: -2.2, z: 11.2 }, { x: -2.2, z: 6.8 });
    }
  }

  // 4) Approach target zone cleanly along guaranteed open lanes
  if (!fromEast && toEast) {
    if (fromX > 7.5 && fromZ > 9.0) {
      route.push({ x: 16.6, z: 5.8 }, { x: 18.5, z: 1.6 }, { x: 26.5, z: 0.0 }, { x: 47.2, z: 0.0 });
    } else {
      route.push({ x: 4.5, z: 6.6 }, { x: 15.8, z: 5.6 }, { x: 18.5, z: 1.6 }, { x: 26.5, z: 0.0 }, { x: 47.2, z: 0.0 });
    }
    if (toZ > 10.0) {
      route.push({ x: 47.2, z: 11.2 });
    }
  } else if (fromEast && toEast && Math.abs(toZ - fromZ) > 5.0) {
    // Stay on the clear riverside stone promenade west of Bramhkund (50.2, 6.8)
    route.push({ x: 47.2, z: Math.min(toZ, Math.max(fromZ, 11.2)) });
  } else if (!fromWest && toWest) {
    route.push({ x: -14.5, z: 2.2 }, { x: -26.5, z: 2.0 });
  } else if (toSanctum) {
    if (fromZ > 9.5) {
      route.push({ x: -2.0, z: 11.0 }, { x: -2.0, z: 7.2 }, { x: mainX, z: 5.8 }, { x: mainX, z: -2.2 });
    } else {
      route.push({ x: mainX, z: 5.8 }, { x: mainX, z: -2.2 });
    }
  } else if (toX < -10.0 && toZ > 0.5 && toZ < 4.5) {
    // Mahamrityunjaya or Navdurga/Chandi-ka along open West lane
    route.push({ x: -10.5, z: 2.2 });
  } else if (toX > 14.0 && toZ < -1.0) {
    // Kedarnath or Navagraha/Surya via clear east courtyard lane around Right Mandapa
    route.push({ x: 4.5, z: 6.6 }, { x: 15.2, z: 5.6 }, { x: 17.2, z: 0.4 });
  } else if (toX < -5.0 && toX > -10.0 && toZ > 6.5 && toZ < 11.0) {
    // Pushti Devi viewpoint
    route.push({ x: -5.8, z: 7.4 });
  } else if (Math.abs(toX + 1.6) < 2.5 && Math.abs(toZ - 12.6) < 3.0) {
    // Foreground Sunken Kamal Kund viewpoint
    route.push({ x: -2.0, z: 9.8 });
  } else if (goingToHavan) {
    // Dedicated Havan Kund viewpoint in open southeastern courtyard
    if (fromX < 6.5 && fromZ > 8.5) {
      route.push({ x: 2.6, z: 17.8 }, { x: 8.6, z: 17.2 });
    } else {
      route.push({ x: 8.4, z: 7.6 }, { x: 15.4, z: 11.6 }, { x: 14.8, z: 15.8 });
    }
  } else if (Math.abs(toX) < 1.8 && toZ > 17.0) {
    // South Entrance & Batuk Bhairav / Hanuman shrines via open lane west of Kamal Kund
    route.push({ x: -2.2, z: 12.6 }, { x: -1.6, z: 18.2 });
  }

  route.push({ x: toX, z: toZ });
  return route;
}

// Reusable scratch math objects (zero per-frame GC)
const _moveDir = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _camPivot = new THREE.Vector3();
const _camDesired = new THREE.Vector3();
const _camSafe = new THREE.Vector3();
const _camLookAt = new THREE.Vector3();
const _projVec = new THREE.Vector3();
const _targetSkyColor = new THREE.Color();
const _targetFogColor = new THREE.Color();
const _targetSunColor = new THREE.Color();
const _targetHemiSky = new THREE.Color();
const _targetHemiGround = new THREE.Color();
const _weatherTintColor = new THREE.Color();
const _cycleAmbientTint = new THREE.Color();
const _cycleSunTint = new THREE.Color();

export class WorldController {
  private readonly container: HTMLElement;
  private readonly callbacks: WorldCallbacks;
  private readonly isSoftwareGl: boolean;

  private renderer!: THREE.WebGLRenderer;
  private composer: EffectComposer | null = null;
  private bloomPass: UnrealBloomPass | null = null;
  private useComposer = false;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private envRT: THREE.WebGLRenderTarget | null = null;
  private textures!: ProceduralTextureSet;
  private collisions = new CollisionSystem();
  private templeHandles!: TempleWorldHandles;
  private envHandles!: EnvironmentHandles;
  private sacredKunds!: SacredKundsAndHavanHandles;
  private pilgrim!: PilgrimCharacter;
  private livingWorld!: LivingWorldManager;
  private activities!: GameplayActivities;
  private weatherSystem!: WeatherSystem;

  // Independent Next-Level Upgrade 3D Modules
  private cinematicIntro = new CinematicIntroController();
  private droneCamera = new DroneCameraController();
  private storyDirector = new StoryModeDirector();
  private livingNpcAi!: LivingNpcAiSystem;
  private liveAartiDirector!: LiveAartiDirector;
  private atmosphericParticles!: AtmosphericParticlesSystem;
  private mysterySystem!: MysteryExplorationSystem;
  private lastNearbyMysteryId: string | null = null;
  private lastNearestMysteryDist: number | null = null;
  private lastMysterySignal = 0;
  private lastUpgradeTelemetryMs = 0;

  // Independent Temple Life Simulation 3D Modules
  private treasureHunt!: TreasureHuntManager;
  private npcMissions!: NPCMissionManager;
  private lastSimTelemetry: SimulationWorldTelemetry = {
    nearbyTreasureId: null,
    nearestTreasureDist: null,
    nearbyMissionNpcId: null,
    nearbyLostItemId: null,
    escortDistanceToGoal: null,
    escortArrived: false,
  };
  private lastSimTelemetryMs = 0;

  private sunLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private fog!: THREE.FogExp2;
  private sunOffset = new THREE.Vector3(58, 34, 26);
  private readonly sunDirNorm = new THREE.Vector3(58, 34, 26).normalize();

  // Lifecycle state
  private disposed = false;
  private frameId = 0;
  private isTimeoutId = false;
  private lastTimeMs = 0;
  private elapsed = 0;
  private lastTelemetryMs = 0;
  private lastNearbyKey = '';
  private fpsReportingEnabled = false;
  private fpsFrameCount = 0;
  private fpsWindowStartMs = 0;
  private lastShadowSnapX = Number.NaN;
  private lastShadowSnapZ = Number.NaN;
  private lastShadowSunX = Number.NaN;
  private lastShadowSunY = Number.NaN;
  private lastShadowSunZ = Number.NaN;
  private lastShadowUpdateMs = 0;
  private shadowDirty = true;

  // Game mode & settings synced from React
  private isTitleOrbit = true;
  private welcomeTransitionRemaining = 0;
  private isPaused = false;
  private timeOfDay: TimeOfDay = 'morning';
  private templeCycleHour = 6.5; // Continuous recurring 24-hour temple schedule clock
  private templeActivityPhase: TempleActivityPhase = 'morning-abhishek';
  private weather: WeatherType = 'clear';
  private season: SeasonType = 'spring';
  private explorationMode: ExplorationMode = 'guided';
  private cameraMode: CameraMode = 'third-person';
  private resolvedQuality: ResolvedQuality = 'balanced';
  private lookSensitivity = 1.0;
  private walkSpeedMultiplier = 1.0;
  private discoveredSet = new Set<string>();
  private compassOverrideId: string | null = null;

  // AI Darshan Step-by-Step Guided Tour state (exact 1-to-8 sequence)
  private autoDarshanActive = false;
  private autoDarshanPaused = false;
  private autoDarshanStepIndex = 0;
  private autoDarshanArrivedAtStep = false;
  private autoTargetPointId: string | null = null;
  private autoRoute: Array<{ x: number; z: number }> = [];
  private readonly autoFramingTarget = new THREE.Vector3();
  private hasAutoFramingTarget = false;
  private autoFramingTimer = 0;

  // Cultural Rituals, Architecture Cutaway & Guided Meditation state
  private cutawayActive = false;
  private aartiMode = false;
  private meditationMode = false;
  private meditationAnchor: 'forest' | 'river' = 'forest';
  private meditationAngle = 0.6;

  // Player physics state
  private readonly playerPos = new THREE.Vector3(0, 0, 29.5);
  private readonly playerVel = new THREE.Vector3(0, 0, 0);
  private playerYaw = Math.PI;
  private readonly playerRadius = 0.44;

  // Camera orbit & spring-damped follow state
  private cameraYaw = 0;
  private cameraPitch = 0.2;
  private cameraDistance = 5.8;
  private readonly currentCamPos = new THREE.Vector3(0, 4.5, 36);
  private readonly currentLookAt = new THREE.Vector3(0, 1.4, 29.5);
  private readonly camPosVel = new THREE.Vector3();
  private readonly camLookVel = new THREE.Vector3();

  // Input state
  private readonly keysHeld = new Set<string>();
  private isPointerDragging = false;
  private activePointerId: number | null = null;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private joyX = 0;
  private joyY = 0;
  private mobileRunToggle = false;

  // Bound event listeners
  private boundResize!: () => void;
  private boundKeyDown!: (e: KeyboardEvent) => void;
  private boundKeyUp!: (e: KeyboardEvent) => void;
  private boundBlur!: () => void;
  private boundPointerDown!: (e: PointerEvent) => void;
  private boundPointerMove!: (e: PointerEvent) => void;
  private boundPointerUp!: (e: PointerEvent) => void;
  private boundWheel!: (e: WheelEvent) => void;
  private boundContextLost!: (e: Event) => void;
  private boundContextRestored!: () => void;

  constructor(
    container: HTMLElement,
    callbacks: WorldCallbacks,
    initialPreset: PerformancePreset,
    initialAvatar: AvatarConfig
  ) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();
    this.resolvedQuality = this.resolveQuality(initialPreset);
    this.init(initialAvatar);
  }

  private resolveQuality(preset: PerformancePreset): ResolvedQuality {
    if (preset !== 'auto') return preset;
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouch || this.isSoftwareGl) return 'low';
    return 'balanced';
  }

  private init(initialAvatar: AvatarConfig): void {
    if (!isWebGLAvailable()) {
      this.callbacks.onWebglError();
      return;
    }

    const width = Math.max(1, this.container.clientWidth || window.innerWidth);
    const height = Math.max(1, this.container.clientHeight || window.innerHeight);

    this.scene = new THREE.Scene();
    const initialLight = LIGHTING_PRESETS[this.timeOfDay];
    this.scene.background = new THREE.Color(initialLight.skyHex);
    this.fog = new THREE.FogExp2(initialLight.fogHex, initialLight.fogDensity);
    this.scene.fog = this.fog;

    this.camera = new THREE.PerspectiveCamera(56, width / height, 0.15, 480);

    try {
      this.renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl && this.resolvedQuality !== 'low',
        powerPreference: 'high-performance',
      });
    } catch {
      this.callbacks.onWebglError();
      return;
    }

    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = initialLight.exposure;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    this.container.appendChild(this.renderer.domElement);

    // Studio PBR Environment reflection (kept subtle at 0.34 so matte stone never washes out)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const roomEnv = new RoomEnvironment();
    this.envRT = pmrem.fromScene(roomEnv, 0.04);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = 0.34;
    roomEnv.dispose();
    pmrem.dispose();

    // Lighting rig
    this.hemiLight = new THREE.HemisphereLight(
      initialLight.hemiSky,
      initialLight.hemiGround,
      initialLight.hemiIntensity
    );
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(initialLight.sunColor, initialLight.sunIntensity);
    this.sunOffset.set(...initialLight.sunOffset);
    this.sunLight.position.copy(this.sunOffset);
    this.sunLight.shadow.camera.near = 4;
    this.sunLight.shadow.camera.far = 165;
    const d = 34;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.032;
    this.sunLight.shadow.radius = 2.0;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // Subtle high-threshold bloom (ONLY tiny HDR diya flames softly glow—never stone/walls/characters)
    // Gracefully bypassed on low quality and Software WebGL
    if (!this.isSoftwareGl) {
      try {
        this.composer = new EffectComposer(this.renderer);
        this.composer.setSize(width, height);
        const renderPass = new RenderPass(this.scene, this.camera);
        this.composer.addPass(renderPass);
        this.bloomPass = new UnrealBloomPass(
          new THREE.Vector2(Math.max(1, Math.floor(width * 0.5)), Math.max(1, Math.floor(height * 0.5))),
          0.17,
          0.3,
          0.94
        );
        this.composer.addPass(this.bloomPass);
        const outputPass = new OutputPass();
        this.composer.addPass(outputPass);
      } catch {
        this.composer = null;
        this.bloomPass = null;
      }
    }

    // Procedural Textures & World Modules
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);

    this.templeHandles = buildTempleComplex(this.textures, this.collisions);
    this.scene.add(this.templeHandles.group);

    this.envHandles = buildEnvironment(this.textures, this.collisions);
    this.scene.add(this.envHandles.group);

    this.sacredKunds = buildSacredKundsAndHavan(this.textures, this.collisions);
    this.scene.add(this.sacredKunds.group);

    this.pilgrim = new PilgrimCharacter(this.textures.contactShadow);
    this.pilgrim.applyAvatarConfig(initialAvatar);
    this.playerPos.y = walkableHeightAt(this.playerPos.x, this.playerPos.z);
    this.pilgrim.root.position.copy(this.playerPos);
    this.pilgrim.root.rotation.y = this.playerYaw;
    this.scene.add(this.pilgrim.root);

    this.livingWorld = new LivingWorldManager(this.scene, this.textures.contactShadow);
    this.activities = new GameplayActivities(this.scene);
    this.weatherSystem = new WeatherSystem();
    this.scene.add(this.weatherSystem.group);

    // Initialize additive Next-Level Upgrade 3D modules
    this.livingNpcAi = new LivingNpcAiSystem(this.scene, this.textures.contactShadow);
    this.liveAartiDirector = new LiveAartiDirector(this.scene);
    this.atmosphericParticles = new AtmosphericParticlesSystem(this.scene);
    this.mysterySystem = new MysteryExplorationSystem(this.scene);

    // Initialize additive Temple Life Simulation 3D modules
    this.treasureHunt = new TreasureHuntManager(this.scene);
    this.npcMissions = new NPCMissionManager(this.scene, this.textures.contactShadow);

    this.applyQualitySettings();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.attachEvents();
    this.callbacks.onReady(this.templeHandles.shrinePositions);

    this.lastTimeMs = performance.now();
    this.scheduleNextFrame();
  }

  private renderActiveFrame(): void {
    if (this.useComposer && this.composer) {
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }

  private applyQualitySettings(): void {
    if (!this.renderer) return;
    const dpr = window.devicePixelRatio || 1;
    let pixelRatio = 1;
    let enableShadows = false;
    let shadowRes = 1536;

    if (this.isSoftwareGl) {
      pixelRatio = 1;
      enableShadows = false;
    } else if (this.resolvedQuality === 'low') {
      pixelRatio = Math.min(dpr, 1.0);
      enableShadows = true;
      shadowRes = 1024;
    } else if (this.resolvedQuality === 'balanced') {
      pixelRatio = Math.min(dpr, 1.25);
      enableShadows = true;
      shadowRes = 1536;
    } else {
      pixelRatio = Math.min(dpr, 1.75);
      enableShadows = true;
      shadowRes = 2048;
    }

    this.renderer.setPixelRatio(pixelRatio);
    this.useComposer =
      !this.isSoftwareGl && this.resolvedQuality !== 'low' && Boolean(this.composer);
    if (this.composer) {
      this.composer.setPixelRatio(pixelRatio);
      const w = Math.max(1, this.container.clientWidth || window.innerWidth);
      const h = Math.max(1, this.container.clientHeight || window.innerHeight);
      this.composer.setSize(w, h);
      this.bloomPass?.resolution.set(
        Math.max(1, Math.floor(w * 0.5)),
        Math.max(1, Math.floor(h * 0.5))
      );
    }

    this.renderer.shadowMap.enabled = enableShadows;
    this.renderer.shadowMap.type =
      this.resolvedQuality === 'low' ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    this.renderer.shadowMap.autoUpdate = false;
    this.sunLight.castShadow = enableShadows;
    if (enableShadows && this.sunLight.shadow.mapSize.width !== shadowRes) {
      this.sunLight.shadow.mapSize.set(shadowRes, shadowRes);
      this.sunLight.shadow.map?.dispose();
      this.sunLight.shadow.map = null;
    }
    this.templeHandles?.setShadows(enableShadows);
    this.sacredKunds?.setShadows(enableShadows);
    this.sacredKunds?.setQuality(this.resolvedQuality);
    // Keep dappled canopy shadows on Balanced and High; skip dense canopy castShadow on Low for speed
    this.envHandles?.setShadows(enableShadows && this.resolvedQuality !== 'low');
    this.envHandles?.setQuality(this.resolvedQuality);
    this.livingWorld?.setShadows(enableShadows);
    this.livingWorld?.setQuality(this.resolvedQuality);
    this.livingNpcAi?.setShadows(enableShadows);
    this.livingNpcAi?.setQuality(this.resolvedQuality);
    this.treasureHunt?.setShadows(enableShadows);
    this.npcMissions?.setShadows(enableShadows);
    this.weatherSystem?.setQuality(this.resolvedQuality);
    this.atmosphericParticles?.setQuality(this.resolvedQuality);
    this.shadowDirty = true;
    this.renderer.shadowMap.needsUpdate = enableShadows;
  }

  // =========================================================================
  // PUBLIC API FOR REACT STATE SYNC
  // =========================================================================
  public startExploration(): void {
    if (!this.isTitleOrbit) return;
    this.isTitleOrbit = false;
    this.cameraYaw = 0;
    this.cameraPitch = 0.22;
    // Keep currentCamPos & currentLookAt at the live aerial flyover view for a seamless cinematic glide down
    this.welcomeTransitionRemaining = 2.0;
    this.templeHandles?.ringBells(2.2, 'all');
  }

  public ringTempleBells(impulse = 2.6): void {
    this.templeHandles?.ringBells(impulse, 'all');
  }

  public setTilakVisible(visible: boolean): void {
    this.pilgrim?.setTilakVisible(visible);
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
    if (paused) {
      this.keysHeld.clear();
      this.joyX = 0;
      this.joyY = 0;
      this.isPointerDragging = false;
      this.activePointerId = null;
    }
  }

  public setTimeOfDay(tod: TimeOfDay): void {
    const changed = this.timeOfDay !== tod;
    this.timeOfDay = tod;
    if (changed) {
      this.shadowDirty = true;
      this.templeCycleHour = defaultHourForTimeOfDay(tod);
      const nextPhase = resolveTempleActivityPhase(this.templeCycleHour);
      if (nextPhase !== this.templeActivityPhase) {
        this.templeActivityPhase = nextPhase;
        this.callbacks.onTempleActivityChange(nextPhase, this.templeCycleHour);
      }
    }
  }

  public setWeather(weather: WeatherType): void {
    this.weather = weather;
    this.weatherSystem?.setWeather(weather);
    this.shadowDirty = true;
  }

  public setSeason(season: SeasonType): void {
    this.season = season;
    this.shadowDirty = true;
  }

  public releaseKundDiya(): number {
    const count = this.templeHandles?.releaseKundDiya(this.playerPos) ?? 0;
    this.lastTelemetryMs = 0;
    return count;
  }

  public setExplorationMode(mode: ExplorationMode): void {
    this.explorationMode = mode;
  }

  public setCameraMode(mode: CameraMode): void {
    this.cameraMode = mode;
    if (this.pilgrim) {
      this.pilgrim.setVisible(mode === 'third-person');
    }
  }

  public setAvatarConfig(config: AvatarConfig): void {
    this.pilgrim?.applyAvatarConfig(config);
  }

  public setPerformancePreset(preset: PerformancePreset): void {
    this.resolvedQuality = this.resolveQuality(preset);
    this.applyQualitySettings();
  }

  public setControlParams(lookSensitivity: number, walkSpeed: number): void {
    this.lookSensitivity = lookSensitivity;
    this.walkSpeedMultiplier = walkSpeed;
  }

  public syncProgress(
    discoveredIds: string[],
    collectedIds: string[],
    litDiyaIds: string[],
    parikramaCompleted: boolean,
    cairnCompleted = false,
    riddleStep = 0,
    aartiPerformed = false
  ): void {
    this.discoveredSet = new Set(discoveredIds);
    if (this.compassOverrideId && this.discoveredSet.has(this.compassOverrideId)) {
      this.compassOverrideId = null;
    }
    this.pilgrim?.setTilakVisible(aartiPerformed);
    this.activities?.syncSavedState(
      collectedIds,
      litDiyaIds,
      parikramaCompleted,
      cairnCompleted,
      riddleStep
    );
  }

  public setCutawayMode(active: boolean): void {
    this.cutawayActive = active;
    this.templeHandles?.setCutawayMode(active);
    this.lastTelemetryMs = 0;
  }

  public setAartiMode(active: boolean): void {
    this.aartiMode = active;
    this.activities?.setAartiPetalShower(active);
    if (active) {
      this.stopAutoDarshan();
      this.keysHeld.clear();
      this.joyX = 0;
      this.joyY = 0;
      this.isPointerDragging = false;
      this.activePointerId = null;
    }
    if (this.pilgrim) {
      this.pilgrim.setVisible(!active && this.cameraMode === 'third-person');
    }
    this.lastTelemetryMs = 0;
  }

  public triggerAartiPetalBurst(): void {
    this.activities?.triggerPetalBurst();
  }

  public setMeditationMode(active: boolean, anchor: 'forest' | 'river' = 'forest'): void {
    this.meditationMode = active;
    this.meditationAnchor = anchor;
    if (active) {
      this.stopAutoDarshan();
      this.keysHeld.clear();
      this.joyX = 0;
      this.joyY = 0;
      this.isPointerDragging = false;
      this.activePointerId = null;
      this.meditationAngle = anchor === 'forest' ? 0.55 : -0.7;
    }
    this.lastTelemetryMs = 0;
  }

  public setCompassTarget(pointId: string | null): void {
    this.compassOverrideId = pointId;
  }

  public setGpsTarget(target: GpsTarget | null): void {
    this.activities?.setGpsTarget(target);
    if (target) {
      this.compassOverrideId = target.id;
    } else {
      this.compassOverrideId = null;
    }
  }

  public fastTravelTo(x: number, z: number): void {
    this.stopAutoDarshan();
    const safeY = walkableHeightAt(x, z);
    this.playerPos.set(x, safeY, z);
    this.playerVel.set(0, 0, 0);
    this.collisions.resolvePlayer(this.playerPos, this.playerRadius);
    this.playerPos.y = walkableHeightAt(this.playerPos.x, this.playerPos.z);
    this.pilgrim.root.position.copy(this.playerPos);

    // Smoothly frame camera behind pilgrim after fast travel
    this.currentCamPos.set(
      this.playerPos.x + Math.sin(this.cameraYaw) * this.cameraDistance,
      this.playerPos.y + 3.0,
      this.playerPos.z + Math.cos(this.cameraYaw) * this.cameraDistance
    );
    this.currentLookAt.set(this.playerPos.x, this.playerPos.y + 1.5, this.playerPos.z);
    this.camPosVel.set(0, 0, 0);
    this.camLookVel.set(0, 0, 0);
  }

  public setAutoDarshan(active: boolean): void {
    if (active === this.autoDarshanActive) return;
    this.autoDarshanActive = active;
    this.autoDarshanPaused = false;
    this.autoDarshanArrivedAtStep = false;
    if (active) {
      // Begin at the first undiscovered shrine in 1-to-8 order, or shrine #1 if all are discovered
      const firstUndiscoveredIdx = DISCOVERY_POINTS.findIndex(
        (dp) => !this.discoveredSet.has(dp.id)
      );
      this.autoDarshanStepIndex = firstUndiscoveredIdx >= 0 ? firstUndiscoveredIdx : 0;
      this.planAutoDarshanStep(this.autoDarshanStepIndex);
    } else {
      this.autoTargetPointId = null;
      this.autoRoute = [];
      this.hasAutoFramingTarget = false;
      this.autoFramingTimer = 0;
      this.activities.setGpsTarget(null);
    }
    this.callbacks.onAutoDarshanStateChange(this.autoDarshanActive);
    this.emitTelemetryIfDue(performance.now() + 200);
  }

  public setAutoDarshanPaused(paused: boolean): void {
    if (!this.autoDarshanActive) return;
    this.autoDarshanPaused = paused;
    if (paused) {
      this.playerVel.set(0, 0, 0);
    }
    this.emitTelemetryIfDue(performance.now() + 200);
  }

  public stepAutoDarshan(delta: -1 | 1): void {
    const total = DISCOVERY_POINTS.length;
    const nextIdx = (this.autoDarshanStepIndex + delta + total) % total;
    if (!this.autoDarshanActive) {
      this.autoDarshanActive = true;
      this.callbacks.onAutoDarshanStateChange(true);
    }
    this.autoDarshanPaused = false;
    this.autoDarshanArrivedAtStep = false;
    this.autoDarshanStepIndex = nextIdx;
    this.planAutoDarshanStep(nextIdx);
    this.emitTelemetryIfDue(performance.now() + 200);
  }

  public goToAutoDarshanStep(stepIndex: number): void {
    const clamped = Math.max(0, Math.min(DISCOVERY_POINTS.length - 1, stepIndex));
    if (!this.autoDarshanActive) {
      this.autoDarshanActive = true;
      this.callbacks.onAutoDarshanStateChange(true);
    }
    this.autoDarshanPaused = false;
    this.autoDarshanArrivedAtStep = false;
    this.autoDarshanStepIndex = clamped;
    this.planAutoDarshanStep(clamped);
    this.emitTelemetryIfDue(performance.now() + 200);
  }

  public advanceAutoDarshanAfterCardClose(): void {
    if (!this.autoDarshanActive || this.autoDarshanPaused || !this.autoDarshanArrivedAtStep) {
      return;
    }
    this.autoDarshanArrivedAtStep = false;
    if (this.autoDarshanStepIndex >= DISCOVERY_POINTS.length - 1) {
      this.stopAutoDarshan();
      return;
    }
    this.autoDarshanStepIndex += 1;
    this.planAutoDarshanStep(this.autoDarshanStepIndex);
    this.emitTelemetryIfDue(performance.now() + 200);
  }

  private stopAutoDarshan(): void {
    if (!this.autoDarshanActive) return;
    this.autoDarshanActive = false;
    this.autoDarshanPaused = false;
    this.autoDarshanArrivedAtStep = false;
    this.autoTargetPointId = null;
    this.autoRoute = [];
    this.hasAutoFramingTarget = false;
    this.autoFramingTimer = 0;
    this.callbacks.onAutoDarshanStateChange(false);
    this.emitTelemetryIfDue(performance.now() + 200);
  }

  private planAutoDarshanStep(stepIndex: number): void {
    const point = DISCOVERY_POINTS[stepIndex];
    if (!point) {
      this.stopAutoDarshan();
      return;
    }
    this.autoTargetPointId = point.id;
    this.hasAutoFramingTarget = false;
    this.autoFramingTimer = 0;
    this.autoRoute = buildWalkableRoute(
      this.playerPos.x,
      this.playerPos.z,
      point.position.x,
      point.position.z
    );
    this.activities.setGpsTarget({
      id: point.id,
      labelEn: `${point.order}/8 · ${point.title.en}`,
      labelHi: `${point.order}/8 · ${point.title.hi}`,
      x: point.position.x,
      z: point.position.z,
    });
  }

  public setMobileJoystick(x: number, y: number): void {
    this.joyX = Math.max(-1, Math.min(1, x));
    this.joyY = Math.max(-1, Math.min(1, y));
    if (Math.hypot(this.joyX, this.joyY) > 0.15) {
      this.stopAutoDarshan();
    }
  }

  public setMobileRun(running: boolean): void {
    this.mobileRunToggle = running;
  }

  public triggerInteract(): void {
    if (this.aartiMode || this.meditationMode) return;

    // Active Lost Item pickup (only present when a Lost Item simulation mission is active)
    if (this.lastSimTelemetry.nearbyLostItemId && this.callbacks.onInteractLostItem) {
      this.callbacks.onInteractLostItem(this.lastSimTelemetry.nearbyLostItemId);
      return;
    }

    const nearbyDiya = this.activities.getNearbyDiyaSpot(this.playerPos);
    if (nearbyDiya && !nearbyDiya.lit) {
      this.callbacks.onInteractDiya(nearbyDiya);
      return;
    }

    const nearbyPointId = this.findNearbyPointId();
    const nearbyActivity = this.activities.getNearbySpecialActivity(
      this.playerPos,
      this.cutawayActive
    );

    // If standing at an undiscovered heritage point, let the player read it first
    if (nearbyPointId && !this.discoveredSet.has(nearbyPointId)) {
      this.callbacks.onInteractDiscovery(nearbyPointId);
      return;
    }

    if (nearbyActivity) {
      this.callbacks.onInteractActivity(nearbyActivity.id);
      return;
    }

    // Treasure Hunt collectible pickup
    if (this.lastSimTelemetry.nearbyTreasureId && this.callbacks.onInteractTreasure) {
      this.callbacks.onInteractTreasure(this.lastSimTelemetry.nearbyTreasureId);
      return;
    }

    // Simulation Mission NPC interaction
    if (this.lastSimTelemetry.nearbyMissionNpcId && this.callbacks.onInteractMissionNpc) {
      this.callbacks.onInteractMissionNpc(this.lastSimTelemetry.nearbyMissionNpcId);
      return;
    }

    const nearbyNpc = this.livingWorld.getNearestNpc(this.playerPos, this.weather, 3.3);

    // Prioritize whichever interactive target is closer
    if (nearbyPointId && nearbyNpc) {
      const dp = DISCOVERY_POINTS.find((p) => p.id === nearbyPointId)!;
      const dPoint = Math.hypot(this.playerPos.x - dp.position.x, this.playerPos.z - dp.position.z);
      const dNpc = Math.hypot(
        this.playerPos.x - nearbyNpc.position.x,
        this.playerPos.z - nearbyNpc.position.z
      );
      if (dNpc < dPoint) {
        this.callbacks.onInteractNpc(nearbyNpc);
      } else {
        this.callbacks.onInteractDiscovery(nearbyPointId);
      }
      return;
    }

    if (nearbyPointId) {
      this.callbacks.onInteractDiscovery(nearbyPointId);
    } else if (nearbyNpc) {
      this.callbacks.onInteractNpc(nearbyNpc);
    } else if (this.lastNearbyMysteryId && this.callbacks.onInteractMystery) {
      this.callbacks.onInteractMystery(this.lastNearbyMysteryId);
    }
  }

  // =========================================================================
  // ADDITIVE NEXT-LEVEL UPGRADE PUBLIC API
  // =========================================================================
  public startCinematicIntro(): void {
    this.isTitleOrbit = false;
    this.stopAutoDarshan();
    this.droneCamera.exit();
    this.storyDirector.stop();
    this.liveAartiDirector?.setActive(false);
    this.cinematicIntro.start(this.currentCamPos, this.currentLookAt);
  }

  public skipCinematicIntro(): void {
    if (!this.cinematicIntro.isActive()) return;
    this.cinematicIntro.stop();
    this.welcomeTransitionRemaining = 1.1;
    this.callbacks.onIntroComplete?.();
  }

  public setDroneMode(enabled: boolean, preset: DronePresetId = 'valley-orbit'): void {
    if (enabled) {
      this.stopAutoDarshan();
      this.cinematicIntro.stop();
      this.storyDirector.stop();
      this.liveAartiDirector?.setActive(false);
      this.droneCamera.enter(this.currentCamPos, this.currentLookAt, preset);
    } else {
      this.droneCamera.exit();
      this.welcomeTransitionRemaining = 0.8;
    }
  }

  public setDronePreset(preset: DronePresetId): void {
    this.droneCamera.setPreset(preset);
  }

  public setDroneMobileInput(moveX: number, moveZ: number, climb: number): void {
    this.droneCamera.setMobileFlightInput(moveX, moveZ, climb);
  }

  public setLiveAartiMode(active: boolean): void {
    if (active) {
      this.stopAutoDarshan();
      this.cinematicIntro.stop();
      this.droneCamera.exit();
      this.storyDirector.stop();
      this.liveAartiDirector?.setActive(true);
      this.templeHandles?.ringBells(2.8, 'all');
    } else {
      this.liveAartiDirector?.setActive(false);
      this.welcomeTransitionRemaining = 0.7;
    }
  }

  public startStoryMode(chapterIndex = 0): StoryChapter {
    this.stopAutoDarshan();
    this.cinematicIntro.stop();
    this.droneCamera.exit();
    this.liveAartiDirector?.setActive(false);
    return this.storyDirector.start(chapterIndex, this.currentCamPos, this.currentLookAt);
  }

  public stopStoryMode(): void {
    this.storyDirector.stop();
    this.welcomeTransitionRemaining = 0.85;
  }

  public setStoryPaused(paused: boolean): void {
    this.storyDirector.setPaused(paused);
  }

  public goToStoryChapter(index: number): StoryChapter {
    return this.storyDirector.goToChapter(index);
  }

  public syncUpgradeState(
    discoveredMysteryIds: string[],
    goldenAura: boolean,
    petalTrail: boolean
  ): void {
    this.mysterySystem?.syncDiscovered(discoveredMysteryIds);
    this.atmosphericParticles?.setRewards(goldenAura, petalTrail);
  }

  public syncSimulationState(
    collectedTreasureIds: string[],
    activeMission: ActiveMissionState | null,
    completedMissionIds: string[]
  ): void {
    this.treasureHunt?.syncCollected(collectedTreasureIds);
    this.npcMissions?.syncMissionState(activeMission, completedMissionIds);
  }

  public evaluateActivePhotoChallenges(): PhotoEvaluationMatch[] {
    if (!this.camera) return [];
    return evaluatePhotoChallenges(this.camera, this.timeOfDay, this.droneCamera.isActive());
  }

  public resetPlayerPosition(): void {
    this.stopAutoDarshan();
    this.playerPos.set(0, walkableHeightAt(0, 29.5), 29.5);
    this.playerVel.set(0, 0, 0);
    this.playerYaw = Math.PI;
    this.cameraYaw = 0;
    this.cameraPitch = 0.24;
  }

  /**
   * Unstuck recovery: clears held inputs, exits blocking camera modes if active,
   * and places the pilgrim safely on the central South Gateway stone path.
   */
  public returnToSafePath(): void {
    this.keysHeld.clear();
    this.joyX = 0;
    this.joyY = 0;
    this.isPointerDragging = false;
    this.activePointerId = null;
    this.meditationMode = false;
    this.aartiMode = false;
    if (this.droneCamera.isActive()) {
      this.droneCamera.exit();
    }
    if (this.liveAartiDirector.isActive()) {
      this.liveAartiDirector.setActive(false);
    }
    if (this.storyDirector.isActive()) {
      this.storyDirector.stop();
    }
    this.resetPlayerPosition();
    this.currentLookAt.set(this.playerPos.x, this.playerPos.y + 1.4, this.playerPos.z);
    this.currentCamPos.set(
      this.playerPos.x,
      this.playerPos.y + 3.2,
      this.playerPos.z + this.cameraDistance
    );
    this.camPosVel.set(0, 0, 0);
    this.camLookVel.set(0, 0, 0);
    this.lastNearbyKey = '';
  }

  public setFpsReporting(enabled: boolean): void {
    this.fpsReportingEnabled = enabled;
    this.fpsFrameCount = 0;
    this.fpsWindowStartMs = 0;
  }

  /**
   * Snapmatic Postcard capture: supports both Scenic Valley View and Pilgrim Portrait / Selfie
   * (turning the camera in front of the pilgrim in folded-hands Namaste with Nagara temples behind),
   * applies crisp optical zoom FOV, composites color mood filters, and restores live state cleanly.
   */
  public capturePostcardDataUrl(
    filter: PhotoFilterId = 'natural',
    zoom = 1.0,
    selfieMode = false
  ): string | null {
    if (!this.renderer || !this.scene || !this.camera) return null;
    const clampedZoom = THREE.MathUtils.clamp(zoom, 1.0, 2.2);
    const prevFov = this.camera.fov;

    if (!selfieMode || !this.pilgrim) {
      if (Math.abs(clampedZoom - 1.0) > 0.001) {
        this.camera.fov = prevFov / clampedZoom;
        this.camera.updateProjectionMatrix();
      }
      this.renderActiveFrame();
      const url = composePostcardFromCanvas(this.renderer.domElement, filter);
      if (this.camera.fov !== prevFov) {
        this.camera.fov = prevFov;
        this.camera.updateProjectionMatrix();
      }
      return url;
    }

    const prevPos = this.camera.position.clone();
    const prevQuat = this.camera.quaternion.clone();
    const prevPilgrimVisible = this.pilgrim.root.visible;
    const prevPilgrimYaw = this.pilgrim.root.rotation.y;

    try {
      // Position camera in front of the pilgrim looking back toward them with the Nagara temples rising behind
      let dirX = this.playerPos.x - 0;
      let dirZ = this.playerPos.z - -6.5;
      const distToTemple = Math.hypot(dirX, dirZ);
      if (distToTemple < 1.2) {
        dirX = 0;
        dirZ = 1;
      } else {
        dirX /= distToTemple;
        dirZ /= distToTemple;
      }
      // Slight scenic right-offset so the tall Shikhara towers frame gracefully beside the pilgrim
      const rightX = dirZ;
      const rightZ = -dirX;

      _camPivot.set(this.playerPos.x, this.playerPos.y + 1.38, this.playerPos.z);
      _camDesired.set(
        this.playerPos.x + dirX * 2.55 + rightX * 0.42,
        this.playerPos.y + 1.48,
        this.playerPos.z + dirZ * 2.55 + rightZ * 0.42
      );
      this.collisions.resolveCameraPosition(_camPivot, _camDesired, _camSafe);

      this.pilgrim.setVisible(true);
      this.pilgrim.root.rotation.y = Math.atan2(
        _camSafe.x - this.playerPos.x,
        _camSafe.z - this.playerPos.z
      );

      this.camera.fov = (prevFov / clampedZoom) * 0.94;
      this.camera.updateProjectionMatrix();
      this.camera.position.copy(_camSafe);
      this.camera.lookAt(
        this.playerPos.x - rightX * 0.14,
        this.playerPos.y + 1.42,
        this.playerPos.z - rightZ * 0.14
      );

      return this.pilgrim.withInstantNamastePose(() => {
        this.renderActiveFrame();
        return composePostcardFromCanvas(this.renderer.domElement, filter);
      });
    } finally {
      this.camera.position.copy(prevPos);
      this.camera.quaternion.copy(prevQuat);
      this.camera.fov = prevFov;
      this.camera.updateProjectionMatrix();
      this.pilgrim.root.rotation.y = prevPilgrimYaw;
      this.pilgrim.setVisible(prevPilgrimVisible);
    }
  }

  /**
   * Captures a clean unframed 16:9 3D scene snapshot for the Personalized Darshan Certificate.
   */
  public captureRawSnapshotDataUrl(): string | null {
    if (!this.renderer || !this.scene || !this.camera) return null;
    this.renderActiveFrame();
    return captureRawSnapshotFromCanvas(this.renderer.domElement);
  }

  // =========================================================================
  // INPUT & DOM EVENTS
  // =========================================================================
  private attachEvents(): void {
    const dom = this.renderer.domElement;

    this.boundResize = () => {
      if (this.disposed) return;
      const w = Math.max(1, this.container.clientWidth || window.innerWidth);
      const h = Math.max(1, this.container.clientHeight || window.innerHeight);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
      this.composer?.setSize(w, h);
      this.bloomPass?.resolution.set(w, h);
    };

    this.boundKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;

      const code = e.code;
      if (code === 'Escape') {
        if (!this.isTitleOrbit) {
          e.preventDefault();
          this.callbacks.onPauseRequest();
        }
        return;
      }

      if (code === 'KeyM' && !this.isTitleOrbit && !this.aartiMode && !this.meditationMode) {
        e.preventDefault();
        this.callbacks.onMapToggleRequest();
        return;
      }

      if (this.isTitleOrbit || this.isPaused || this.aartiMode || this.meditationMode) return;
      if (this.cinematicIntro.isActive() || this.storyDirector.isActive() || this.liveAartiDirector.isActive()) {
        return;
      }

      if (this.droneCamera.isActive()) {
        if (
          code === 'KeyW' ||
          code === 'KeyA' ||
          code === 'KeyS' ||
          code === 'KeyD' ||
          code === 'KeyQ' ||
          code === 'KeyE' ||
          code === 'Space' ||
          code === 'ControlLeft' ||
          code === 'ShiftLeft' ||
          code === 'ShiftRight' ||
          code === 'ArrowUp' ||
          code === 'ArrowDown' ||
          code === 'ArrowLeft' ||
          code === 'ArrowRight'
        ) {
          if (code === 'Space') e.preventDefault();
          this.keysHeld.add(code);
        }
        return;
      }

      if (code === 'KeyE') {
        e.preventDefault();
        this.triggerInteract();
        return;
      }

      if (
        code === 'KeyW' ||
        code === 'KeyA' ||
        code === 'KeyS' ||
        code === 'KeyD' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'ArrowLeft' ||
        code === 'ArrowRight'
      ) {
        this.keysHeld.add(code);
        // Cancel Auto-Darshan immediately on manual player movement
        this.stopAutoDarshan();
      } else if (code === 'ShiftLeft' || code === 'ShiftRight') {
        this.keysHeld.add(code);
      }
    };

    this.boundKeyUp = (e: KeyboardEvent) => {
      this.keysHeld.delete(e.code);
    };

    this.boundBlur = () => {
      this.keysHeld.clear();
      this.isPointerDragging = false;
      this.activePointerId = null;
      this.joyX = 0;
      this.joyY = 0;
    };

    this.boundPointerDown = (e: PointerEvent) => {
      if (
        this.isTitleOrbit ||
        this.isPaused ||
        this.aartiMode ||
        this.meditationMode ||
        this.cinematicIntro.isActive() ||
        this.storyDirector.isActive() ||
        this.liveAartiDirector.isActive()
      ) {
        return;
      }
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (
        e.pointerType === 'touch' &&
        e.clientX < window.innerWidth * 0.36 &&
        e.clientY > window.innerHeight * 0.55
      ) {
        return;
      }
      this.isPointerDragging = true;
      this.welcomeTransitionRemaining = 0;
      this.activePointerId = e.pointerId;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;
    };

    this.boundPointerMove = (e: PointerEvent) => {
      if (!this.isPointerDragging || e.pointerId !== this.activePointerId) return;
      if (
        this.isTitleOrbit ||
        this.isPaused ||
        this.aartiMode ||
        this.meditationMode ||
        this.cinematicIntro.isActive() ||
        this.storyDirector.isActive() ||
        this.liveAartiDirector.isActive()
      ) {
        return;
      }

      const dx = e.clientX - this.lastPointerX;
      const dy = e.clientY - this.lastPointerY;
      this.lastPointerX = e.clientX;
      this.lastPointerY = e.clientY;

      if (this.droneCamera.isActive()) {
        this.droneCamera.applyLookDelta(dx, dy, this.lookSensitivity);
        return;
      }

      const sens = 0.0046 * this.lookSensitivity;
      this.cameraYaw -= dx * sens;
      const maxPitch = this.cameraMode === 'first-person' ? 0.85 : 1.05;
      const minPitch = this.cameraMode === 'first-person' ? -0.65 : -0.18;
      this.cameraPitch = THREE.MathUtils.clamp(this.cameraPitch + dy * sens, minPitch, maxPitch);
    };

    this.boundPointerUp = (e: PointerEvent) => {
      if (e.pointerId === this.activePointerId) {
        this.isPointerDragging = false;
        this.activePointerId = null;
      }
    };

    this.boundWheel = (e: WheelEvent) => {
      if (
        this.isTitleOrbit ||
        this.isPaused ||
        this.aartiMode ||
        this.meditationMode ||
        this.cinematicIntro.isActive() ||
        this.storyDirector.isActive() ||
        this.liveAartiDirector.isActive()
      ) {
        return;
      }
      if (this.droneCamera.isActive()) {
        e.preventDefault();
        this.droneCamera.applyZoomDelta(e.deltaY);
        return;
      }
      if (this.cameraMode === 'first-person') {
        return;
      }
      e.preventDefault();
      this.cameraDistance = THREE.MathUtils.clamp(
        this.cameraDistance + e.deltaY * 0.0045,
        3.2,
        13.5
      );
    };

    this.boundContextLost = (e: Event) => {
      e.preventDefault();
      this.stopLoop();
    };

    this.boundContextRestored = () => {
      if (!this.disposed) {
        this.stopLoop();
        this.lastTimeMs = performance.now();
        this.scheduleNextFrame();
      }
    };

    window.addEventListener('resize', this.boundResize);
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('blur', this.boundBlur);
    dom.addEventListener('pointerdown', this.boundPointerDown);
    window.addEventListener('pointermove', this.boundPointerMove);
    window.addEventListener('pointerup', this.boundPointerUp);
    window.addEventListener('pointercancel', this.boundPointerUp);
    dom.addEventListener('wheel', this.boundWheel, { passive: false });
    dom.addEventListener('webglcontextlost', this.boundContextLost);
    dom.addEventListener('webglcontextrestored', this.boundContextRestored);
  }

  // =========================================================================
  // MAIN SIMULATION & RENDER LOOP (GPU rAF / Software-WebGL afterDraw)
  // =========================================================================
  private scheduleNextFrame(): void {
    if (this.disposed || this.frameId !== 0) return;
    this.isTimeoutId = false;
    this.frameId = window.requestAnimationFrame(this.tick);
  }

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (typeof gl.fenceSync !== 'function') {
      this.isTimeoutId = true;
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.isTimeoutId = true;
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.isTimeoutId = true;
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.isTimeoutId = true;
    this.frameId = window.setTimeout(poll, 5);
  }

  private stopLoop(): void {
    if (this.frameId) {
      if (this.isTimeoutId) {
        window.clearTimeout(this.frameId);
      } else {
        window.cancelAnimationFrame(this.frameId);
      }
      this.frameId = 0;
    }
  }

  private readonly tick = (): void => {
    this.frameId = 0;
    if (this.disposed) return;

    const now = performance.now();
    const rawDt = (now - this.lastTimeMs) / 1000;
    this.lastTimeMs = now;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);
    this.elapsed += dt;

    this.updateAtmosphere(dt);

    if (this.isTitleOrbit) {
      this.updateTitleOrbitCamera();
      this.livingWorld.update(dt, this.timeOfDay, this.weather, this.camera.position, this.collisions);
      this.livingNpcAi.update(dt, this.timeOfDay, this.weather, false, 0, this.collisions, this.camera.position);
      this.weatherSystem.update(dt, this.elapsed, this.camera.position);
      this.atmosphericParticles.update(
        dt,
        this.elapsed,
        this.playerPos,
        this.timeOfDay,
        this.weather,
        this.season,
        false
      );
    } else if (!this.isPaused) {
      const aartiSync = this.liveAartiDirector.update(
        dt,
        this.aartiMode || this.templeActivityPhase === 'evening-aarti'
      );
      if (aartiSync.triggerBellCue) {
        this.templeHandles?.ringBells(2.4, 'all');
        this.callbacks.onLiveAartiBellCue?.();
      }

      if (this.cinematicIntro.isActive()) {
        const introDone = this.cinematicIntro.update(
          dt,
          this.camera,
          this.currentCamPos,
          this.currentLookAt
        );
        if (introDone) {
          this.welcomeTransitionRemaining = 1.2;
          this.callbacks.onIntroComplete?.();
        }
      } else if (this.storyDirector.isActive()) {
        const storyRes = this.storyDirector.update(
          dt,
          this.camera,
          this.currentCamPos,
          this.currentLookAt
        );
        if (storyRes.chapterCompleted) {
          this.callbacks.onStoryChapterComplete?.(storyRes.chapterId);
        }
      } else if (this.liveAartiDirector.isActive()) {
        this.liveAartiDirector.updateCinematicCamera(
          dt,
          this.camera,
          this.currentCamPos,
          this.currentLookAt
        );
      } else if (this.droneCamera.isActive()) {
        this.droneCamera.update(
          dt,
          this.keysHeld,
          this.camera,
          this.currentCamPos,
          this.currentLookAt
        );
      } else if (this.meditationMode) {
        this.updateMeditationCamera(dt);
      } else if (this.aartiMode) {
        this.updateAartiCamera(dt);
      } else {
        this.updatePlayer(dt);
        this.updateFollowCamera(dt);
      }

      const anyAarti = this.liveAartiDirector.isActive() || this.aartiMode;
      this.livingWorld.update(dt, this.timeOfDay, this.weather, this.playerPos, this.collisions);
      this.livingNpcAi.update(dt, this.timeOfDay, this.weather, anyAarti, aartiSync.pulse, this.collisions, this.playerPos);
      this.weatherSystem.update(
        dt,
        this.elapsed,
        this.droneCamera.isActive() ? this.camera.position : this.playerPos
      );
      this.atmosphericParticles.update(
        dt,
        this.elapsed,
        this.playerPos,
        this.timeOfDay,
        this.weather,
        this.season,
        anyAarti
      );

      const mysteryState = this.mysterySystem.update(this.elapsed, this.playerPos);
      this.lastNearbyMysteryId = mysteryState.nearbyMysteryId;
      this.lastNearestMysteryDist = mysteryState.nearestMysteryDist;
      this.lastMysterySignal = mysteryState.mysterySignalStrength;

      const treasureRes = this.treasureHunt.update(this.elapsed, this.playerPos);
      const missionNpcRes = this.npcMissions.update(dt, this.elapsed, this.playerPos, this.collisions);
      this.lastSimTelemetry = {
        nearbyTreasureId: treasureRes.nearbyTreasureId,
        nearestTreasureDist: treasureRes.nearestTreasureDist,
        nearbyMissionNpcId: missionNpcRes.nearbyMissionNpcId,
        nearbyLostItemId: missionNpcRes.nearbyLostItemId,
        escortDistanceToGoal: missionNpcRes.escortDistanceToGoal,
        escortArrived: missionNpcRes.escortArrived,
      };

      const actResult = this.activities.update(
        this.elapsed,
        dt,
        this.playerPos,
        this.timeOfDay,
        this.explorationMode
      );
      if (actResult.collectedItem) {
        this.callbacks.onCollectibleFound(actResult.collectedItem);
      }
      if (actResult.parikramaJustCompleted) {
        this.callbacks.onParikramaComplete();
      }
      if (actResult.riddleSolvedStep !== null) {
        this.callbacks.onRiddleSolved(actResult.riddleSolvedStep);
      }
    }

    const currentPlayerSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);
    const activeFocusPos = this.isTitleOrbit ? this.camera.position : this.playerPos;
    this.templeHandles.update(
      this.elapsed,
      dt,
      this.timeOfDay,
      this.season,
      this.isTitleOrbit ? undefined : this.playerPos,
      currentPlayerSpeed,
      this.callbacks.onWalkUnderBell,
      activeFocusPos
    );
    this.sunDirNorm.copy(this.sunOffset).normalize();
    this.envHandles.update(
      this.elapsed,
      dt,
      this.timeOfDay,
      this.weather,
      this.season,
      this.explorationMode,
      this.discoveredSet,
      this.sunDirNorm,
      activeFocusPos
    );
    this.sacredKunds?.update(dt, this.elapsed, this.timeOfDay, this.weather, this.season, activeFocusPos);

    if (this.sunLight.castShadow) {
      // Snap shadow camera target to a 4m grid to eliminate shimmering and avoid per-frame static shadow re-renders
      const rawTargetX = this.isTitleOrbit ? 0 : this.playerPos.x;
      const rawTargetZ = this.isTitleOrbit ? -2 : this.playerPos.z;
      const snapX = Math.round(rawTargetX / 4) * 4;
      const snapZ = Math.round(rawTargetZ / 4) * 4;
      const cellChanged = snapX !== this.lastShadowSnapX || snapZ !== this.lastShadowSnapZ;
      const sunMoved =
        Number.isNaN(this.lastShadowSunX) ||
        Math.abs(this.sunOffset.x - this.lastShadowSunX) > 0.35 ||
        Math.abs(this.sunOffset.y - this.lastShadowSunY) > 0.35 ||
        Math.abs(this.sunOffset.z - this.lastShadowSunZ) > 0.35;

      if (cellChanged || sunMoved || this.shadowDirty) {
        this.lastShadowSnapX = snapX;
        this.lastShadowSnapZ = snapZ;
        this.lastShadowSunX = this.sunOffset.x;
        this.lastShadowSunY = this.sunOffset.y;
        this.lastShadowSunZ = this.sunOffset.z;
        this.sunLight.target.position.set(snapX, 0, snapZ);
        this.sunLight.position.set(
          snapX + this.sunOffset.x,
          this.sunOffset.y,
          snapZ + this.sunOffset.z
        );
        this.sunLight.target.updateMatrixWorld();
        this.renderer.shadowMap.needsUpdate = true;
        this.shadowDirty = false;
        this.lastShadowUpdateMs = now;
      } else if (!this.isPaused && currentPlayerSpeed > 0.25 && now - this.lastShadowUpdateMs >= 260) {
        // Refresh dynamic actor shadows smoothly at ~4 Hz while moving, zero cost when static
        this.renderer.shadowMap.needsUpdate = true;
        this.lastShadowUpdateMs = now;
      }
    } else {
      this.sunLight.position.copy(this.sunOffset);
    }

    this.renderActiveFrame();

    if (!this.isTitleOrbit && !this.isPaused) {
      this.emitTelemetryIfDue(now);
      if (this.callbacks.onUpgradeTelemetry && now - this.lastUpgradeTelemetryMs >= 100) {
        this.lastUpgradeTelemetryMs = now;
        this.callbacks.onUpgradeTelemetry({
          introActive: this.cinematicIntro.isActive(),
          introProgress: this.cinematicIntro.getProgress(),
          introStageIndex: this.cinematicIntro.getStageIndex(),
          droneActive: this.droneCamera.isActive(),
          dronePreset: this.droneCamera.getPreset(),
          droneAltitude: this.droneCamera.getAltitude(),
          liveAartiActive: this.liveAartiDirector.isActive(),
          storyActive: this.storyDirector.isActive(),
          storyChapterIndex: this.storyDirector.getChapterIndex(),
          storyProgress: this.storyDirector.getProgress(),
          nearbyMysteryId: this.lastNearbyMysteryId,
          nearestMysteryDist: this.lastNearestMysteryDist,
          mysterySignalStrength: this.lastMysterySignal,
        });
      }
      if (this.callbacks.onSimulationTelemetry && now - this.lastSimTelemetryMs >= 100) {
        this.lastSimTelemetryMs = now;
        this.callbacks.onSimulationTelemetry(this.lastSimTelemetry);
      }
    }

    if (this.fpsReportingEnabled && this.callbacks.onFpsSample) {
      if (this.fpsWindowStartMs === 0) {
        this.fpsWindowStartMs = now;
        this.fpsFrameCount = 0;
      }
      this.fpsFrameCount += 1;
      const elapsedMs = now - this.fpsWindowStartMs;
      if (elapsedMs >= 500) {
        const fps = Math.max(1, Math.min(240, Math.round((this.fpsFrameCount * 1000) / elapsedMs)));
        this.callbacks.onFpsSample(fps);
        this.fpsWindowStartMs = now;
        this.fpsFrameCount = 0;
      }
    }

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.scheduleNextFrame();
    }
  };

  private updateAtmosphere(dt: number): void {
    // Advance recurring 24-hour temple schedule clock smoothly during active exploration
    // (1 full 24h cycle every 4 real-time minutes = 0.10 game-hours / sec)
    if (!this.isTitleOrbit && !this.isPaused) {
      this.templeCycleHour = (this.templeCycleHour + dt * 0.1) % 24;
      const nextPhase = resolveTempleActivityPhase(this.templeCycleHour);
      if (nextPhase !== this.templeActivityPhase) {
        this.templeActivityPhase = nextPhase;
        if (nextPhase !== 'night-shayan') {
          this.templeHandles?.ringBells(nextPhase === 'evening-aarti' ? 2.5 : 1.8, 'all');
        }
        this.callbacks.onTempleActivityChange(nextPhase, this.templeCycleHour);
      }
    }

    const preset = LIGHTING_PRESETS[this.timeOfDay];
    const alpha = 1 - Math.exp(-3.2 * dt);

    _targetSkyColor.setHex(preset.skyHex);
    _targetFogColor.setHex(preset.fogHex);
    _targetSunColor.setHex(preset.sunColor);
    _targetHemiSky.setHex(preset.hemiSky);
    _targetHemiGround.setHex(preset.hemiGround);

    // Subtle ambient & key-light color shifts driven by the recurring 24-hour temple activity cycle
    // (Morning Abhishek -> soft rose-saffron dawn, Afternoon Bhog -> warm sunlit clarity,
    //  Evening Aarti -> amber-copper devotion, Night Shayan -> serene Himalayan indigo)
    const phaseBlend = 0.16;
    if (this.templeActivityPhase === 'morning-abhishek') {
      _cycleAmbientTint.setHex(0xe8c7a8);
      _cycleSunTint.setHex(0xffc98a);
    } else if (this.templeActivityPhase === 'afternoon-bhog') {
      _cycleAmbientTint.setHex(0xc8dcf0);
      _cycleSunTint.setHex(0xfff1d6);
    } else if (this.templeActivityPhase === 'evening-aarti') {
      _cycleAmbientTint.setHex(0xd4966c);
      _cycleSunTint.setHex(0xff8e47);
    } else {
      _cycleAmbientTint.setHex(0x3a4d78);
      _cycleSunTint.setHex(0x7c9ed4);
    }
    _targetHemiSky.lerp(_cycleAmbientTint, phaseBlend);
    _targetSunColor.lerp(_cycleSunTint, phaseBlend * 0.9);
    _targetFogColor.lerp(_cycleAmbientTint, phaseBlend * 0.45);

    // Subtle overcast tint when misty/rainy/snowy (zero per-frame allocations)
    if (this.weather === 'mist' || this.weather === 'snow') {
      _weatherTintColor.setHex(this.timeOfDay === 'night' ? 0x1b263b : 0xd0d9e0);
      _targetFogColor.lerp(_weatherTintColor, 0.35);
      _targetSkyColor.lerp(_targetFogColor, 0.45);
    } else if (this.weather === 'drizzle') {
      _weatherTintColor.setHex(this.timeOfDay === 'night' ? 0x162030 : 0x8397a5);
      _targetFogColor.lerp(_weatherTintColor, 0.35);
      _targetSkyColor.lerp(_targetFogColor, 0.4);
    }

    const targetFogDensity = preset.fogDensity * this.weatherSystem.getFogDensityMultiplier();

    (this.scene.background as THREE.Color).lerp(_targetSkyColor, alpha);
    this.fog.color.lerp(_targetFogColor, alpha);
    this.fog.density += (targetFogDensity - this.fog.density) * alpha;

    const sunDim = this.weather === 'drizzle' ? 0.68 : this.weather === 'mist' ? 0.78 : 1.0;
    this.sunLight.color.lerp(_targetSunColor, alpha);
    this.sunLight.intensity += (preset.sunIntensity * sunDim - this.sunLight.intensity) * alpha;
    this.sunOffset.x += (preset.sunOffset[0] - this.sunOffset.x) * alpha;
    this.sunOffset.y += (preset.sunOffset[1] - this.sunOffset.y) * alpha;
    this.sunOffset.z += (preset.sunOffset[2] - this.sunOffset.z) * alpha;

    this.hemiLight.color.lerp(_targetHemiSky, alpha);
    this.hemiLight.groundColor.lerp(_targetHemiGround, alpha);
    this.hemiLight.intensity += (preset.hemiIntensity - this.hemiLight.intensity) * alpha;

    this.renderer.toneMappingExposure += (preset.exposure - this.renderer.toneMappingExposure) * alpha;

    if (this.bloomPass) {
      // Strictly restrained bloom (0.15–0.21) at high threshold (0.94) so ONLY tiny diya flames softly glow
      const targetBloom =
        this.timeOfDay === 'night'
          ? 0.21
          : this.timeOfDay === 'evening'
            ? 0.19
            : this.timeOfDay === 'morning'
              ? 0.17
              : 0.15;
      this.bloomPass.strength += (targetBloom - this.bloomPass.strength) * alpha;
    }
  }

  /**
   * Drone-like cinematic aerial showcase gliding smoothly high above the temple complex,
   * soaring Himalayan deodar canopy, and curved Jataganga stream while Welcome overlay is open.
   */
  private updateTitleOrbitCamera(): void {
    const t = this.elapsed * 0.055;
    // Graceful cinematic hero arc sweeping gently across the South courtyard vista:
    // frames the foreground Sunken Kund, left & right railed shikharas, dark slate Mandapas,
    // tall white flagpole, terraced Kumaoni hillside village & soaring deodar mountains!
    const sweep = Math.sin(t) * 0.42;
    const camX = Math.sin(sweep) * 26.5 + 1.5;
    const camZ = 24.5 + Math.cos(sweep) * 5.5;
    const camY = 12.2 + Math.sin(t * 1.4) * 1.8;

    const lookX = Math.sin(t * 0.7) * 3.5 + 0.8;
    const lookY = 3.8 + Math.sin(t * 1.1) * 0.5;
    const lookZ = -3.2;

    this.currentCamPos.set(camX, camY, camZ);
    this.currentLookAt.set(lookX, lookY, lookZ);
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);
  }

  private getCurrentSurface(): FootstepSurface {
    if (isOnBridge(this.playerPos.x, this.playerPos.z)) return 'bridge';
    if (Math.abs(this.playerPos.x) <= 26.8 && Math.abs(this.playerPos.z) <= 24.8) return 'stone';
    if (
      this.playerPos.x >= 46.0 &&
      this.playerPos.x <= 61.5 &&
      this.playerPos.z >= -11.5 &&
      this.playerPos.z <= 22.0
    ) {
      return 'stone';
    }
    if (Math.abs(this.playerPos.x) <= 4.0 && this.playerPos.z >= 24 && this.playerPos.z <= 36) {
      return 'stone';
    }
    return 'forest';
  }

  private updatePlayer(dt: number): void {
    const baseWalk = 4.6 * this.walkSpeedMultiplier;
    let isRunning = false;

    if (this.autoDarshanActive && !this.autoDarshanPaused && this.autoRoute.length > 0) {
      // AI Darshan smooth peaceful steering along the 1-to-8 temple sequence
      const wp = this.autoRoute[0];
      const dx = wp.x - this.playerPos.x;
      const dz = wp.z - this.playerPos.z;
      const dist = Math.hypot(dx, dz);

      if (dist < 1.35) {
        this.autoRoute.shift();
        if (this.autoRoute.length === 0 && this.autoTargetPointId) {
          const arrivedId = this.autoTargetPointId;
          const arrivedPt = DISCOVERY_POINTS.find((dp) => dp.id === arrivedId);
          this.autoDarshanArrivedAtStep = true;
          this.playerVel.set(0, 0, 0);

          // Automatically orient pilgrim & frame camera gracefully toward the shrine/murti/sanctum
          if (arrivedPt?.cameraLookAt) {
            const lx = arrivedPt.cameraLookAt.x - this.playerPos.x;
            const lz = arrivedPt.cameraLookAt.z - this.playerPos.z;
            if (Math.hypot(lx, lz) > 0.25) {
              this.playerYaw = Math.atan2(lx, lz);
              this.cameraYaw = Math.atan2(-lx, -lz);
              this.cameraPitch = arrivedPt.id === 'jageshwar-mahadev' ? 0.14 : 0.18;
            }
            this.autoFramingTarget.set(
              arrivedPt.cameraLookAt.x,
              arrivedPt.cameraLookAt.y,
              arrivedPt.cameraLookAt.z
            );
            this.hasAutoFramingTarget = true;
            this.autoFramingTimer = 2.6;
          }
          this.pilgrim.root.rotation.y = this.playerYaw;
          this.callbacks.onAutoDarshanArrive(arrivedId);
          return;
        }
      } else {
        const autoSpeed = baseWalk * 0.92;
        const targetVx = (dx / dist) * autoSpeed;
        const targetVz = (dz / dist) * autoSpeed;
        const damp = 1 - Math.exp(-8.5 * dt);
        this.playerVel.x += (targetVx - this.playerVel.x) * damp;
        this.playerVel.z += (targetVz - this.playerVel.z) * damp;

        const targetYaw = Math.atan2(dx, dz);
        let dYaw = targetYaw - this.playerYaw;
        while (dYaw > Math.PI) dYaw -= Math.PI * 2;
        while (dYaw < -Math.PI) dYaw += Math.PI * 2;
        this.playerYaw += dYaw * (1 - Math.exp(-9 * dt));

        // Gently orbit camera behind pilgrim during relaxed AI Darshan unless user drags
        if (!this.isPointerDragging) {
          const desiredCamYaw = Math.atan2(-dx, -dz);
          let cDiff = desiredCamYaw - this.cameraYaw;
          while (cDiff > Math.PI) cDiff -= Math.PI * 2;
          while (cDiff < -Math.PI) cDiff += Math.PI * 2;
          this.cameraYaw += cDiff * (1 - Math.exp(-2.6 * dt));
        }
      }
    } else if (this.autoDarshanActive && (this.autoDarshanPaused || this.autoDarshanArrivedAtStep)) {
      // Gently settle to stillness while paused or viewing arrived shrine
      const decelDamp = 1 - Math.exp(-10.0 * dt);
      this.playerVel.x *= 1 - decelDamp;
      this.playerVel.z *= 1 - decelDamp;
      if (this.hasAutoFramingTarget && this.autoFramingTimer > 0 && !this.isPointerDragging) {
        this.autoFramingTimer = Math.max(0, this.autoFramingTimer - dt);
        const lx = this.autoFramingTarget.x - this.playerPos.x;
        const lz = this.autoFramingTarget.z - this.playerPos.z;
        if (Math.hypot(lx, lz) > 0.25) {
          const targetCamYaw = Math.atan2(-lx, -lz);
          let cDiff = targetCamYaw - this.cameraYaw;
          while (cDiff > Math.PI) cDiff -= Math.PI * 2;
          while (cDiff < -Math.PI) cDiff += Math.PI * 2;
          this.cameraYaw += cDiff * (1 - Math.exp(-4.0 * dt));
        }
      }
    } else {
      // Standard Manual Desktop / Mobile Input
      let inputX = 0;
      let inputZ = 0;

      if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) inputZ += 1;
      if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) inputZ -= 1;
      if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) inputX -= 1;
      if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) inputX += 1;

      if (Math.abs(this.joyX) > 0.04 || Math.abs(this.joyY) > 0.04) {
        inputX += this.joyX;
        inputZ += this.joyY;
      }

      const inputMag = Math.hypot(inputX, inputZ);
      isRunning =
        this.keysHeld.has('ShiftLeft') ||
        this.keysHeld.has('ShiftRight') ||
        this.mobileRunToggle;
      const maxSpeed = isRunning ? baseWalk * 1.65 : baseWalk;

      if (inputMag > 0.05) {
        const clampedMag = Math.min(1, inputMag);
        const nx = inputX / inputMag;
        const nz = inputZ / inputMag;

        _forward.set(-Math.sin(this.cameraYaw), 0, -Math.cos(this.cameraYaw));
        _right.set(Math.cos(this.cameraYaw), 0, -Math.sin(this.cameraYaw));
        _moveDir
          .set(0, 0, 0)
          .addScaledVector(_forward, nz)
          .addScaledVector(_right, nx)
          .normalize();

        const targetVx = _moveDir.x * maxSpeed * clampedMag;
        const targetVz = _moveDir.z * maxSpeed * clampedMag;

        const accelDamp = 1 - Math.exp(-10.5 * dt);
        this.playerVel.x += (targetVx - this.playerVel.x) * accelDamp;
        this.playerVel.z += (targetVz - this.playerVel.z) * accelDamp;

        const targetYaw = Math.atan2(_moveDir.x, _moveDir.z);
        let deltaYaw = targetYaw - this.playerYaw;
        while (deltaYaw > Math.PI) deltaYaw -= Math.PI * 2;
        while (deltaYaw < -Math.PI) deltaYaw += Math.PI * 2;
        this.playerYaw += deltaYaw * (1 - Math.exp(-11.0 * dt));
      } else {
        const decelDamp = 1 - Math.exp(-8.0 * dt);
        this.playerVel.x *= 1 - decelDamp;
        this.playerVel.z *= 1 - decelDamp;
        if (Math.hypot(this.playerVel.x, this.playerVel.z) < 0.03) {
          this.playerVel.x = 0;
          this.playerVel.z = 0;
        }
      }
    }

    this.playerPos.x += this.playerVel.x * dt;
    this.playerPos.z += this.playerVel.z * dt;

    this.collisions.resolvePlayer(this.playerPos, this.playerRadius);

    const targetY = walkableHeightAt(this.playerPos.x, this.playerPos.z);
    this.playerPos.y += (targetY - this.playerPos.y) * (1 - Math.exp(-16 * dt));

    this.pilgrim.root.position.copy(this.playerPos);
    this.pilgrim.root.rotation.y = this.playerYaw;

    const groundSpeed = Math.hypot(this.playerVel.x, this.playerVel.z);
    // Respectful Namaste gesture when standing idle near the Inner Sanctum doorway or greeting a walking NPC
    const nearSanctumDoorway =
      Math.abs(this.playerPos.x + 4.0) < 3.4 &&
      this.playerPos.z < -2.6 &&
      this.playerPos.z > -11.8;
    const nearGreetingNpc =
      groundSpeed < 0.25 &&
      this.livingWorld.getNearestNpc(this.playerPos, this.weather, 3.6) !== null;
    const shouldNamaste = groundSpeed < 0.25 && (nearSanctumDoorway || nearGreetingNpc);

    const footstepHit = this.pilgrim.updateAnimation(
      dt,
      this.elapsed,
      groundSpeed,
      isRunning && groundSpeed > baseWalk * 1.15,
      shouldNamaste
    );
    if (footstepHit && groundSpeed > 0.65) {
      this.callbacks.onFootstep(this.getCurrentSurface(), isRunning);
    }
  }

  private updateFollowCamera(dt: number): void {
    // Seamless cinematic descent from the aerial welcome flyover into the pilgrim camera
    let skipCollisionDuringGlide = false;
    let isGliding = false;
    if (this.welcomeTransitionRemaining > 0) {
      this.welcomeTransitionRemaining = Math.max(0, this.welcomeTransitionRemaining - dt);
      isGliding = true;
      skipCollisionDuringGlide = this.welcomeTransitionRemaining > 0.35;
    }

    if (this.cameraMode === 'first-person') {
      const eyeY = this.playerPos.y + 1.62;
      _camDesired.set(this.playerPos.x, eyeY, this.playerPos.z);
      this.currentCamPos.lerp(_camDesired, 1 - Math.exp(-(isGliding ? 3.2 : 22) * dt));
      this.camPosVel.set(0, 0, 0);
      this.camera.position.copy(this.currentCamPos);

      const lookDist = 10.0;
      const cosP = Math.cos(this.cameraPitch);
      _camLookAt.set(
        this.currentCamPos.x - Math.sin(this.cameraYaw) * cosP * lookDist,
        this.currentCamPos.y - Math.sin(this.cameraPitch) * lookDist,
        this.currentCamPos.z - Math.cos(this.cameraYaw) * cosP * lookDist
      );
      this.currentLookAt.lerp(_camLookAt, 1 - Math.exp(-(isGliding ? 3.2 : 18) * dt));
      this.camera.lookAt(this.currentLookAt);
      return;
    }

    // Clean slightly off-center over-the-shoulder framing so tall shikharas & mountains shine ahead
    const shoulderOffset = 0.34;
    const rightX = Math.cos(this.cameraYaw);
    const rightZ = -Math.sin(this.cameraYaw);

    _camPivot.set(
      this.playerPos.x + rightX * shoulderOffset,
      this.playerPos.y + 1.56,
      this.playerPos.z + rightZ * shoulderOffset
    );
    const cosPitch = Math.cos(this.cameraPitch);
    const sinPitch = Math.sin(this.cameraPitch);

    _camDesired.set(
      _camPivot.x + Math.sin(this.cameraYaw) * cosPitch * this.cameraDistance,
      _camPivot.y + sinPitch * this.cameraDistance + 0.32,
      _camPivot.z + Math.cos(this.cameraYaw) * cosPitch * this.cameraDistance
    );

    if (skipCollisionDuringGlide) {
      _camSafe.copy(_camDesired);
    } else {
      this.collisions.resolveCameraPosition(_camPivot, _camDesired, _camSafe);
    }

    // Slightly elevated look target so the Nagara temple roofs & Himalayan peaks stay cleanly framed
    _camLookAt.set(_camPivot.x, _camPivot.y + 0.24, _camPivot.z);

    if (isGliding) {
      const glideSmooth = 1 - Math.exp(-3.1 * dt);
      this.currentCamPos.lerp(_camSafe, glideSmooth);
      this.currentLookAt.lerp(_camLookAt, glideSmooth);
      this.camPosVel.set(0, 0, 0);
      this.camLookVel.set(0, 0, 0);
    } else {
      // Smooth critically-damped second-order spring camera follow (silky weight, zero jitter)
      const stiffness = 68.0;
      const damping = 16.5; // ~2 * sqrt(stiffness) for critically damped smooth settle
      const stepDt = Math.min(dt, 0.033);

      const ax = (_camSafe.x - this.currentCamPos.x) * stiffness - this.camPosVel.x * damping;
      const ay = (_camSafe.y - this.currentCamPos.y) * stiffness - this.camPosVel.y * damping;
      const az = (_camSafe.z - this.currentCamPos.z) * stiffness - this.camPosVel.z * damping;
      this.camPosVel.x += ax * stepDt;
      this.camPosVel.y += ay * stepDt;
      this.camPosVel.z += az * stepDt;
      this.currentCamPos.x += this.camPosVel.x * stepDt;
      this.currentCamPos.y += this.camPosVel.y * stepDt;
      this.currentCamPos.z += this.camPosVel.z * stepDt;

      const lookStiff = 84.0;
      const lookDamp = 18.4;
      const lx = (_camLookAt.x - this.currentLookAt.x) * lookStiff - this.camLookVel.x * lookDamp;
      const ly = (_camLookAt.y - this.currentLookAt.y) * lookStiff - this.camLookVel.y * lookDamp;
      const lz = (_camLookAt.z - this.currentLookAt.z) * lookStiff - this.camLookVel.z * lookDamp;
      this.camLookVel.x += lx * stepDt;
      this.camLookVel.y += ly * stepDt;
      this.camLookVel.z += lz * stepDt;
      this.currentLookAt.x += this.camLookVel.x * stepDt;
      this.currentLookAt.y += this.camLookVel.y * stepDt;
      this.currentLookAt.z += this.camLookVel.z * stepDt;
    }

    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);
  }

  private updateAartiCamera(dt: number): void {
    const smooth = 1 - Math.exp(-5.0 * dt);
    _camDesired.set(
      -4.0 + Math.sin(this.elapsed * 0.25) * 0.14,
      1.92 + Math.cos(this.elapsed * 0.35) * 0.04,
      -6.35
    );
    _camLookAt.set(-4.0, 1.08, -10.25);
    this.currentCamPos.lerp(_camDesired, smooth);
    this.currentLookAt.lerp(_camLookAt, smooth);
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);
  }

  private updateMeditationCamera(dt: number): void {
    this.meditationAngle += dt * 0.095;
    const smooth = 1 - Math.exp(-2.8 * dt);
    const cx = this.meditationAnchor === 'forest' ? -41.8 : 46.5;
    const cz = this.meditationAnchor === 'forest' ? 3.1 : 1.0;
    const cy = walkableHeightAt(cx, cz) + 1.35;
    const radius = this.meditationAnchor === 'forest' ? 7.4 : 8.2;
    const elev = 2.95 + Math.sin(this.elapsed * 0.22) * 0.48;

    _camDesired.set(
      cx + Math.sin(this.meditationAngle) * radius,
      cy + elev,
      cz + Math.cos(this.meditationAngle) * radius
    );
    _camLookAt.set(
      this.meditationAnchor === 'forest' ? -41.8 : 42.5,
      cy + 0.55,
      cz
    );
    this.currentCamPos.lerp(_camDesired, smooth);
    this.currentLookAt.lerp(_camLookAt, smooth);
    this.camera.position.copy(this.currentCamPos);
    this.camera.lookAt(this.currentLookAt);
  }

  private findNearbyPointId(): string | null {
    let bestId: string | null = null;
    let bestDist = Infinity;
    for (const dp of DISCOVERY_POINTS) {
      const d = Math.hypot(this.playerPos.x - dp.position.x, this.playerPos.z - dp.position.z);
      if (d <= dp.radius && d < bestDist) {
        bestDist = d;
        bestId = dp.id;
      }
    }
    return bestId;
  }

  private emitTelemetryIfDue(nowMs: number): void {
    const nearbyPointId = this.findNearbyPointId();
    const nearbyNpc = this.livingWorld.getNearestNpc(this.playerPos, this.weather, 3.3);
    const nearbyDiya = this.activities.getNearbyDiyaSpot(this.playerPos);
    const nearbyActivity = this.activities.getNearbySpecialActivity(
      this.playerPos,
      this.cutawayActive
    );
    const inSanctum = this.activities.isPlayerInSanctum(this.playerPos);
    const nearShikhara = this.activities.isPlayerNearShikhara(this.playerPos);
    const nearKund = this.activities.isPlayerNearKund(this.playerPos);
    const kundDiyaCount = this.templeHandles?.getKundDiyaCount() ?? 0;

    const nearbyKey = `${nearbyPointId || ''}|${nearbyNpc?.id || ''}|${nearbyDiya?.id || ''}:${nearbyDiya?.lit || ''}|${nearbyActivity?.id || ''}|${this.cutawayActive}|${this.meditationMode}|${inSanctum}|${nearShikhara}|${nearKund}|${kundDiyaCount}`;
    const nearbyChanged = nearbyKey !== this.lastNearbyKey;
    const minInterval = this.cutawayActive ? 32 : 85;
    if (!nearbyChanged && nowMs - this.lastTelemetryMs < minInterval) return;

    this.lastNearbyKey = nearbyKey;
    this.lastTelemetryMs = nowMs;

    // Project Architecture Cutaway bilingual 3D callout labels to screen pixels
    const cutawayLabels: CutawayLabelScreenPos[] = [];
    if (this.cutawayActive && this.templeHandles?.cutawayAnchors) {
      const w = Math.max(1, this.container.clientWidth || window.innerWidth);
      const h = Math.max(1, this.container.clientHeight || window.innerHeight);
      for (const anchor of this.templeHandles.cutawayAnchors) {
        _projVec.copy(anchor.worldPos).project(this.camera);
        const visible = _projVec.z > -1 && _projVec.z < 1;
        cutawayLabels.push({
          id: anchor.id,
          en: anchor.en,
          hi: anchor.hi,
          descEn: anchor.descEn,
          descHi: anchor.descHi,
          x: (_projVec.x * 0.5 + 0.5) * w,
          y: (-_projVec.y * 0.5 + 0.5) * h,
          visible,
        });
      }
    }

    const activeGps = this.activities.getGpsTarget();

    // Compass target: active GPS pin first, else override, else nearest undiscovered point
    let targetX: number | null = null;
    let targetZ: number | null = null;
    let targetId: string | null = null;

    if (activeGps) {
      targetX = activeGps.x;
      targetZ = activeGps.z;
      targetId = activeGps.id;
    } else {
      let targetPoint = this.compassOverrideId
        ? DISCOVERY_POINTS.find((p) => p.id === this.compassOverrideId) || null
        : null;

      if (!targetPoint) {
        let minDist = Infinity;
        for (const dp of DISCOVERY_POINTS) {
          if (this.discoveredSet.has(dp.id)) continue;
          const d = Math.hypot(dp.position.x - this.playerPos.x, dp.position.z - this.playerPos.z);
          if (d < minDist) {
            minDist = d;
            targetPoint = dp;
          }
        }
      }
      if (targetPoint) {
        targetX = targetPoint.position.x;
        targetZ = targetPoint.position.z;
        targetId = targetPoint.id;
      }
    }

    let nearestDist: number | null = null;
    let nearestAngle: number | null = null;
    if (targetX !== null && targetZ !== null) {
      const dx = targetX - this.playerPos.x;
      const dz = targetZ - this.playerPos.z;
      nearestDist = Math.round(Math.hypot(dx, dz));
      const worldAngle = Math.atan2(dx, -dz);
      const camHeading = -this.cameraYaw;
      let rel = worldAngle - camHeading;
      while (rel > Math.PI) rel -= Math.PI * 2;
      while (rel < -Math.PI) rel += Math.PI * 2;
      nearestAngle = rel;
    }

    const speed = Math.hypot(this.playerVel.x, this.playerVel.z);
    this.callbacks.onTelemetry({
      x: this.playerPos.x,
      y: this.playerPos.y,
      z: this.playerPos.z,
      yaw: this.playerYaw,
      cameraYaw: this.cameraYaw,
      isMoving: speed > 0.2,
      isRunning:
        this.keysHeld.has('ShiftLeft') ||
        this.keysHeld.has('ShiftRight') ||
        this.mobileRunToggle,
      nearbyPointId,
      nearbyNpc: nearbyNpc
        ? {
            id: nearbyNpc.id,
            nameEn: nearbyNpc.nameEn,
            nameHi: nearbyNpc.nameHi,
            textEn: nearbyNpc.textEn,
            textHi: nearbyNpc.textHi,
            weatherRemarkEn: nearbyNpc.weatherRemarkEn,
            weatherRemarkHi: nearbyNpc.weatherRemarkHi,
          }
        : null,
      nearbyDiya,
      nearbyActivity,
      inSanctum,
      nearShikhara,
      nearKund,
      kundDiyaCount,
      cutawayActive: this.cutawayActive,
      cutawayLabels,
      meditationActive: this.meditationMode,
      npcPositions: this.livingWorld.getNpcPositions(),
      nearestUndiscoveredId: targetId,
      nearestUndiscoveredDist: nearestDist,
      nearestUndiscoveredAngle: nearestAngle,
      parikramaProgress: this.activities.getParikramaProgress(),
      autoDarshanActive: this.autoDarshanActive,
      autoDarshanPaused: this.autoDarshanPaused,
      autoDarshanStepIndex: this.autoDarshanStepIndex,
      gpsTarget: activeGps,
      templeCycleHour: this.templeCycleHour,
      templeActivityPhase: this.templeActivityPhase,
    });
  }

  public dispose(): void {
    this.disposed = true;
    this.stopLoop();

    window.removeEventListener('resize', this.boundResize);
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('blur', this.boundBlur);
    window.removeEventListener('pointermove', this.boundPointerMove);
    window.removeEventListener('pointerup', this.boundPointerUp);
    window.removeEventListener('pointercancel', this.boundPointerUp);

    if (this.renderer?.domElement) {
      const dom = this.renderer.domElement;
      dom.removeEventListener('pointerdown', this.boundPointerDown);
      dom.removeEventListener('wheel', this.boundWheel);
      dom.removeEventListener('webglcontextlost', this.boundContextLost);
      dom.removeEventListener('webglcontextrestored', this.boundContextRestored);
      dom.parentElement?.removeChild(dom);
    }

    this.sacredKunds?.dispose();
    this.livingWorld?.dispose();
    this.livingNpcAi?.dispose();
    this.liveAartiDirector?.dispose();
    this.atmosphericParticles?.dispose();
    this.mysterySystem?.dispose();
    this.treasureHunt?.dispose();
    this.npcMissions?.dispose();
    this.activities?.dispose();
    this.weatherSystem?.dispose();

    const disposedGeos = new Set<THREE.BufferGeometry>();
    const disposedMats = new Set<THREE.Material>();
    const disposedTex = new Set<THREE.Texture>();
    const disposeTex = (t?: THREE.Texture | null) => {
      if (t && !disposedTex.has(t)) {
        disposedTex.add(t);
        t.dispose();
      }
    };
    this.scene?.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.geometry && !disposedGeos.has(mesh.geometry)) {
        disposedGeos.add(mesh.geometry);
        mesh.geometry.dispose();
      }
      if (mesh.material) {
        const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
        mats.forEach((m) => {
          if (!disposedMats.has(m)) {
            disposedMats.add(m);
            const std = m as THREE.MeshStandardMaterial;
            disposeTex(std.map);
            disposeTex(std.bumpMap);
            disposeTex(std.roughnessMap);
            m.dispose();
          }
        });
      }
    });

    this.textures?.dispose();
    this.bloomPass?.dispose();
    this.composer?.dispose();
    this.sunLight?.shadow.map?.dispose();
    this.envRT?.dispose();
    this.renderer?.dispose();
  }
}
