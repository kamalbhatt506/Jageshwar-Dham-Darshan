import * as THREE from 'three';
import { NpcDialogSummary, ResolvedQuality, TimeOfDay, WeatherType } from '../data/types';
import { CollisionSystem } from './CollisionSystem';
import { createPrng, streamCenterX, walkableHeightAt } from './prng';

export interface NpcDialog extends NpcDialogSummary {
  position: THREE.Vector3;
}

interface AmbientNpc {
  group: THREE.Group;
  bodyPivot: THREE.Group;
  torsoGroup: THREE.Group;
  leftHip: THREE.Group;
  rightHip: THREE.Group;
  leftKnee: THREE.Group;
  rightKnee: THREE.Group;
  leftShoulder: THREE.Group;
  rightShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightElbow: THREE.Group;
  headGroup: THREE.Group;
  waypoints: THREE.Vector3[];
  currentWp: number;
  speed: number;
  stridePhase: number;
  isElder: boolean;
  dialog: NpcDialog;
}

interface ButterflyInstance {
  root: THREE.Group;
  leftWing: THREE.Mesh;
  rightWing: THREE.Mesh;
  baseX: number;
  baseY: number;
  baseZ: number;
  phase: number;
  speed: number;
}

interface StreamFishInstance {
  root: THREE.Group;
  tail: THREE.Mesh;
  baseZ: number;
  zSpan: number;
  laneOffset: number;
  phase: number;
  speed: number;
  depthY: number;
}

interface ValleyBirdInstance {
  root: THREE.Group;
  leftWing: THREE.Group;
  rightWing: THREE.Group;
  centerX: number;
  centerZ: number;
  radiusX: number;
  radiusZ: number;
  baseY: number;
  speed: number;
  phase: number;
  flapRate: number;
  direction: number;
}

interface ForestSquirrelInstance {
  root: THREE.Group;
  tail: THREE.Group;
  homeX: number;
  homeZ: number;
  anchorAngle: number;
  roamRadius: number;
  phase: number;
  speed: number;
  pauseTimer: number;
  curX: number;
  curZ: number;
  targetX: number;
  targetZ: number;
}

// Reusable scratch vectors & static weather remarks (zero per-frame GC)
const _dir = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const WEATHER_REMARKS: Record<WeatherType, [string, string]> = {
  clear: [
    'The Himalayan sky is crystal clear today—look up toward the snow ridges beyond the deodars.',
    'आज हिमालय का आकाश अत्यंत स्वच्छ है—देवदार के शिखरों से परे हिम-शिखर स्पष्ट दिखाई दे रहे हैं।',
  ],
  mist: [
    'Soft mountain mist is drifting through the deodar valley—a classic Jageshwar morning mood.',
    'देवदार घाटी में सौम्य पर्वतीय कोहरा छा रहा है—जागेश्वर की यही शांत छटा मन मोह लेती है।',
  ],
  drizzle: [
    'A gentle Himalayan drizzle makes the ancient slate flagstones glisten peacefully.',
    'हल्की पहाड़ी फुहार में प्राचीन पाषाण प्रांगण अत्यंत सुंदर और शांत प्रतीत होता है।',
  ],
  snow: [
    'Soft winter snowflakes are falling gently over the shikharas and cedar boughs!',
    'शिखरों और देवदार की डालियों पर शीतकालीन हिमपात अत्यंत मनोरम दृश्य बना रहा है!',
  ],
};

export class LivingWorldManager {
  private readonly scene: THREE.Scene;
  private readonly npcs: AmbientNpc[] = [];
  private readonly butterflies: ButterflyInstance[] = [];
  private readonly fish: StreamFishInstance[] = [];
  private readonly valleyBirds: ValleyBirdInstance[] = [];
  private readonly squirrels: ForestSquirrelInstance[] = [];
  private readonly ownedGeometries: THREE.BufferGeometry[] = [];
  private readonly ownedMaterials: THREE.Material[] = [];
  private time = 0;
  private quality: ResolvedQuality = 'balanced';
  private frameCounter = 0;

  private readonly contactShadowTexture?: THREE.Texture;

  public setQuality(quality: ResolvedQuality): void {
    this.quality = quality;
  }

  constructor(scene: THREE.Scene, contactShadowTexture?: THREE.Texture) {
    this.scene = scene;
    this.contactShadowTexture = contactShadowTexture;
    this.spawnNpcs();
    this.spawnButterflies();
    this.spawnStreamFish();
    this.spawnValleyBirds();
    this.spawnForestSquirrels();
  }

  private trackGeo<T extends THREE.BufferGeometry>(geo: T): T {
    this.ownedGeometries.push(geo);
    return geo;
  }

  private trackMat<T extends THREE.Material>(mat: T): T {
    this.ownedMaterials.push(mat);
    return mat;
  }

  private createPilgrimFigure(options: {
    kurtaColor: number;
    pantColor: number;
    skinColor: number;
    scale: number;
    widthScale?: number;
    hasKumaoniCap: boolean;
    shawlColor?: number;
    hairColor: number;
    isElder?: boolean;
    isFemale?: boolean;
    isChild?: boolean;
  }): {
    group: THREE.Group;
    bodyPivot: THREE.Group;
    torsoGroup: THREE.Group;
    leftHip: THREE.Group;
    rightHip: THREE.Group;
    leftKnee: THREE.Group;
    rightKnee: THREE.Group;
    leftShoulder: THREE.Group;
    rightShoulder: THREE.Group;
    leftElbow: THREE.Group;
    rightElbow: THREE.Group;
    headGroup: THREE.Group;
  } {
    const {
      kurtaColor,
      pantColor,
      skinColor,
      scale,
      widthScale = 1.0,
      hasKumaoniCap,
      shawlColor,
      hairColor,
      isElder = false,
      isFemale = false,
      isChild = false,
    } = options;

    const group = new THREE.Group();
    const bodyPivot = new THREE.Group();
    const torsoGroup = new THREE.Group();
    group.add(bodyPivot);

    // High-matte PBR materials (roughness 0.85–0.94, metalness 0)
    const skinMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: skinColor,
        roughness: 0.86,
        metalness: 0.0,
        envMapIntensity: 0.2,
      })
    );
    const clothMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: kurtaColor,
        roughness: 0.91,
        metalness: 0.0,
        envMapIntensity: 0.22,
      })
    );
    const pantMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: pantColor,
        roughness: 0.92,
        metalness: 0.0,
        envMapIntensity: 0.22,
      })
    );
    const hairMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: hairColor,
        roughness: 0.92,
        metalness: 0.0,
        envMapIntensity: 0.2,
      })
    );
    const eyeMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1d1815, roughness: 0.85, metalness: 0.0 })
    );
    const capMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x1f1e22, roughness: 0.9, metalness: 0.0 })
    );
    const capBandMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xc26c26, roughness: 0.86, metalness: 0.0 })
    );
    const shoeMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x4b3526, roughness: 0.91, metalness: 0.0 })
    );

    // Soft dark circular contact-shadow disc directly beneath every NPC's feet
    if (this.contactShadowTexture) {
      const shadowMat = this.trackMat(
        new THREE.MeshBasicMaterial({
          map: this.contactShadowTexture,
          transparent: true,
          depthWrite: false,
          opacity: 0.58,
          polygonOffset: true,
          polygonOffsetFactor: -1,
          polygonOffsetUnits: -1,
        })
      );
      const shadowDisc = new THREE.Mesh(
        this.trackGeo(new THREE.PlaneGeometry(1.02 * scale, 1.02 * scale)),
        shadowMat
      );
      shadowDisc.rotation.x = -Math.PI / 2;
      shadowDisc.position.y = 0.022;
      group.add(shadowDisc);
    }

    // 1. Articulated Legs (Hip -> Thigh -> Knee -> Calf -> Rounded Shoe)
    const thighGeo = this.trackGeo(new THREE.CylinderGeometry(0.082, 0.064, 0.39, 10));
    const calfGeo = this.trackGeo(new THREE.CylinderGeometry(0.062, 0.048, 0.36, 10));
    const kneeGeo = this.trackGeo(new THREE.SphereGeometry(0.063, 8, 8));
    const shoeGeo = this.trackGeo(new THREE.CapsuleGeometry(0.048, 0.11, 5, 8));

    const buildLeg = (xOff: number) => {
      const hip = new THREE.Group();
      hip.position.set(xOff, 0.84, 0);

      const thigh = new THREE.Mesh(thighGeo, pantMat);
      thigh.position.y = -0.195;
      thigh.castShadow = true;
      hip.add(thigh);

      const knee = new THREE.Group();
      knee.position.set(0, -0.39, 0);
      const kCap = new THREE.Mesh(kneeGeo, pantMat);
      knee.add(kCap);

      const calf = new THREE.Mesh(calfGeo, pantMat);
      calf.position.y = -0.18;
      calf.castShadow = true;
      knee.add(calf);

      const shoe = new THREE.Mesh(shoeGeo, shoeMat);
      shoe.rotation.x = Math.PI / 2;
      shoe.scale.set(1.0, 1.0, 0.72);
      shoe.position.set(0, -0.405, 0.036);
      shoe.castShadow = true;
      knee.add(shoe);

      hip.add(knee);
      bodyPivot.add(hip);
      return { hip, knee };
    };
    const lLeg = buildLeg(-0.098);
    const rLeg = buildLeg(0.098);

    // 2. Sculpted Torso, Waist, Traditional Kurta Tunic & Shoulders
    torsoGroup.position.set(0, 0.84, 0);
    bodyPivot.add(torsoGroup);

    // Lower kurta hem (slightly flared traditional skirt / tunic)
    const kurtaSkirt = new THREE.Mesh(
      this.trackGeo(
        new THREE.CylinderGeometry(
          0.165 * widthScale,
          (isFemale ? 0.225 : 0.195) * widthScale,
          isFemale ? 0.42 : 0.32,
          14
        )
      ),
      clothMat
    );
    kurtaSkirt.scale.set(1.04, 1.0, 0.78);
    kurtaSkirt.position.y = isFemale ? -0.02 : 0.03;
    kurtaSkirt.castShadow = true;
    torsoGroup.add(kurtaSkirt);

    // Waist & Ribcage
    const upperTorso = new THREE.Mesh(
      this.trackGeo(
        new THREE.CylinderGeometry(
          (isFemale ? 0.176 : 0.194) * widthScale,
          0.162 * widthScale,
          0.42,
          14
        )
      ),
      clothMat
    );
    upperTorso.scale.set(1.06, 1.0, 0.75);
    upperTorso.position.y = 0.34;
    upperTorso.castShadow = true;
    torsoGroup.add(upperTorso);

    // Rounded Shoulder Yoke
    const shoulderYoke = new THREE.Mesh(
      this.trackGeo(new THREE.CapsuleGeometry(0.092, (isFemale ? 0.21 : 0.24) * widthScale, 5, 10)),
      clothMat
    );
    shoulderYoke.rotation.z = Math.PI / 2;
    shoulderYoke.scale.set(1.0, 1.0, 0.86);
    shoulderYoke.position.set(0, 0.525, 0);
    shoulderYoke.castShadow = true;
    torsoGroup.add(shoulderYoke);

    // Optional traditional draped Kumaoni shawl / angavastram
    if (shawlColor !== undefined) {
      const shawlMat = this.trackMat(
        new THREE.MeshStandardMaterial({
          color: shawlColor,
          roughness: 0.93,
          metalness: 0.0,
          envMapIntensity: 0.2,
        })
      );
      const shawlWrap = new THREE.Mesh(
        this.trackGeo(new THREE.TorusGeometry(0.195 * widthScale, 0.044, 8, 18)),
        shawlMat
      );
      shawlWrap.position.set(0, 0.37, 0.01);
      shawlWrap.rotation.set(0.32, 0.12, 0.56);
      shawlWrap.scale.set(1.06, 1.22, 0.76);
      shawlWrap.castShadow = true;
      torsoGroup.add(shawlWrap);

      const shawlDrape = new THREE.Mesh(
        this.trackGeo(new THREE.CapsuleGeometry(0.052, 0.34, 4, 8)),
        shawlMat
      );
      shawlDrape.scale.set(1.12, 1.0, 0.42);
      shawlDrape.position.set(-0.155 * widthScale, 0.14, -0.13);
      shawlDrape.rotation.x = 0.12;
      torsoGroup.add(shawlDrape);
    }

    // 3. Articulated Arms (Shoulder -> Upper Arm -> Elbow -> Forearm -> Hand)
    const upperArmGeo = this.trackGeo(new THREE.CylinderGeometry(0.056, 0.046, 0.25, 10));
    const forearmGeo = this.trackGeo(new THREE.CylinderGeometry(0.044, 0.036, 0.22, 10));
    const handGeo = this.trackGeo(new THREE.CapsuleGeometry(0.028, 0.048, 4, 6));

    const buildArm = (xOff: number) => {
      const shoulder = new THREE.Group();
      shoulder.position.set(xOff, 0.525, 0);

      const upper = new THREE.Mesh(upperArmGeo, clothMat);
      upper.position.y = -0.13;
      upper.castShadow = true;
      shoulder.add(upper);

      const elbow = new THREE.Group();
      elbow.position.set(0, -0.26, 0);

      const forearm = new THREE.Mesh(forearmGeo, isChild ? skinMat : clothMat);
      forearm.position.y = -0.11;
      forearm.castShadow = true;
      elbow.add(forearm);

      const hand = new THREE.Mesh(handGeo, skinMat);
      hand.scale.set(0.95, 1.0, 0.58);
      hand.position.set(0, -0.255, 0.008);
      elbow.add(hand);

      shoulder.add(elbow);
      torsoGroup.add(shoulder);
      return { shoulder, elbow };
    };
    const armX = (isFemale ? 0.225 : 0.242) * widthScale;
    const lArm = buildArm(-armX);
    const rArm = buildArm(armX);

    // 4. Neck, Head, Subtle Facial Features & Kumaoni Cap / Sculpted Hair
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 0.6, 0.005);

    const neck = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.05, 0.058, 0.095, 10)),
      skinMat
    );
    neck.position.y = 0.04;
    headGroup.add(neck);

    const headScale = isChild ? 1.08 : 1.0;
    const head = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.124 * headScale, 14, 12)), skinMat);
    head.scale.set(0.92, 1.06, 0.96);
    head.position.y = 0.195;
    head.castShadow = true;
    headGroup.add(head);

    // Subtle eyes & nose
    const nose = new THREE.Mesh(this.trackGeo(new THREE.CapsuleGeometry(0.011, 0.02, 4, 6)), skinMat);
    nose.position.set(0, 0.19, 0.12 * headScale);
    headGroup.add(nose);

    [-0.036 * headScale, 0.036 * headScale].forEach((ex) => {
      const eye = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.01, 6, 6)), eyeMat);
      eye.position.set(ex, 0.208, 0.11 * headScale);
      headGroup.add(eye);
    });

    if (hasKumaoniCap) {
      const cap = new THREE.Mesh(
        this.trackGeo(new THREE.CylinderGeometry(0.122 * headScale, 0.134 * headScale, 0.092, 16)),
        capMat
      );
      cap.scale.set(0.96, 1.0, 1.04);
      cap.position.set(0, 0.305, -0.005);
      cap.castShadow = true;
      headGroup.add(cap);

      const capRim = new THREE.Mesh(
        this.trackGeo(new THREE.TorusGeometry(0.129 * headScale, 0.014, 6, 16)),
        capBandMat
      );
      capRim.rotation.x = Math.PI / 2;
      capRim.scale.set(0.96, 1.04, 1.0);
      capRim.position.set(0, 0.266, -0.005);
      headGroup.add(capRim);

      // Hair fringe beneath cap back
      const napeHair = new THREE.Mesh(
        this.trackGeo(new THREE.CapsuleGeometry(0.068, 0.055, 4, 8)),
        hairMat
      );
      napeHair.position.set(0, 0.195, -0.075);
      headGroup.add(napeHair);
    } else {
      const hair = new THREE.Mesh(
        this.trackGeo(
          new THREE.SphereGeometry(0.13 * headScale, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6)
        ),
        hairMat
      );
      hair.scale.set(0.95, 1.06, 1.0);
      hair.position.set(0, 0.208, -0.012);
      headGroup.add(hair);

      // Traditional tied bun for female/elder pilgrims
      if (isFemale || isElder) {
        const bun = new THREE.Mesh(this.trackGeo(new THREE.SphereGeometry(0.056, 10, 8)), hairMat);
        bun.position.set(0, 0.19, -0.13);
        headGroup.add(bun);
      }
    }

    // Gentle natural posture lean for elder pilgrim
    if (isElder) {
      torsoGroup.rotation.x = 0.07;
    }

    torsoGroup.add(headGroup);
    bodyPivot.scale.setScalar(scale);

    return {
      group,
      bodyPivot,
      torsoGroup,
      leftHip: lLeg.hip,
      rightHip: rLeg.hip,
      leftKnee: lLeg.knee,
      rightKnee: rLeg.knee,
      leftShoulder: lArm.shoulder,
      rightShoulder: rArm.shoulder,
      leftElbow: lArm.elbow,
      rightElbow: rArm.elbow,
      headGroup,
    };
  }

  private spawnNpcs(): void {
    // 5 peaceful animated pilgrims routed cleanly on open walkable lanes, bridge & forest trail
    const configs = [
      {
        color: 0xe67e22,
        shawlColor: 0xf6c453,
        hasCap: true,
        hairColor: 0x241e1a,
        scale: 1.0,
        speed: 1.25,
        // Clockwise Parikrama loop around Central-Left Main Jageshwar Temple & Inner Sanctum
        waypoints: [
          new THREE.Vector3(-9.2, 0, 5.8),
          new THREE.Vector3(-9.2, 0, -15.6),
          new THREE.Vector3(2.8, 0, -15.6),
          new THREE.Vector3(2.8, 0, 5.8),
        ],
        dialog: {
          id: 'npc_priest',
          nameEn: 'Temple Guide (Pujari Ji)',
          nameHi: 'मंदिर मार्गदर्शक (पुजारी जी)',
          textEn:
            'Welcome to Jageshwar Dham. Walk clockwise around the main shrine for Parikrama, light the oil diyas inside the sanctum, and ring the bronze bell.',
          textHi:
            'जागेश्वर धाम में आपका स्वागत है। मुख्य मंदिर की दक्षिणावर्त परिक्रमा करें, गर्भगृह में दीपक प्रज्वलित करें और पीतल की घंटी अवश्य बजाएँ।',
          position: new THREE.Vector3(),
        },
      },
      {
        color: 0x2980b9,
        shawlColor: undefined,
        hasCap: true,
        hairColor: 0x1d1a18,
        scale: 0.74,
        speed: 1.75,
        // East courtyard lane leading past Right Mandapa toward the red-and-white bridge
        waypoints: [
          new THREE.Vector3(16.2, 0, 1.2),
          new THREE.Vector3(24.0, 0, 0.2),
          new THREE.Vector3(18.6, 0, 1.6),
          new THREE.Vector3(15.2, 0, 5.6),
          new THREE.Vector3(9.4, 0, 6.6),
          new THREE.Vector3(15.4, 0, 5.8),
        ],
        dialog: {
          id: 'npc_kid',
          nameEn: 'Young Explorer (Aarav)',
          nameHi: 'नन्हा यात्री (आरव)',
          textEn:
            'Did you cross the red-and-white bridge over the Jataganga stream? Look down into the clear water—you can spot mountain fish swimming beneath the bridge!',
          textHi:
            'क्या आपने जटागंगा नदी के ऊपर लाल-सफेद पुल पार किया? निर्मल जल में नीचे झांककर देखिए—पुल के नीचे पहाड़ी मछलियाँ तैरती हुई दिखाई देती हैं!',
          position: new THREE.Vector3(),
        },
      },
      {
        color: 0xf5f5f5,
        shawlColor: 0xc97b36,
        hasCap: false,
        hairColor: 0xd0d0d0,
        scale: 0.94,
        speed: 0.85,
        // West deodar lane & southern foreground walkway framing the Sunken Kund
        waypoints: [
          new THREE.Vector3(-21.5, 0, 2.2),
          new THREE.Vector3(-10.5, 0, 2.2),
          new THREE.Vector3(-7.6, 0, 6.8),
          new THREE.Vector3(-1.8, 0, 10.6),
          new THREE.Vector3(-1.8, 0, 17.6),
          new THREE.Vector3(7.4, 0, 17.6),
          new THREE.Vector3(7.4, 0, 7.6),
          new THREE.Vector3(-2.4, 0, 7.6),
          new THREE.Vector3(-10.2, 0, 2.2),
        ],
        dialog: {
          id: 'npc_elder',
          nameEn: 'Elder Pilgrim (Dadi Ji)',
          nameHi: 'बुजुर्ग श्रद्धालु (दादी जी)',
          textEn:
            'These tall deodar trees have stood here for generations. Sitting peacefully near the lotus-filled Kamal Kund—or turning on Auto-Darshan Tour—brings deep calm.',
          textHi:
            'ये ऊँचे देवदार के पेड़ पीढ़ियों से यहाँ खड़े हैं। खिलते कमलों वाले कमल कुंड के पास शांत बैठने—या स्वतः दर्शन यात्रा आरंभ करने—से मन को असीम शांति मिलती है।',
          position: new THREE.Vector3(),
        },
      },
      {
        color: 0x4b6b5d,
        shawlColor: 0xd6b06b,
        hasCap: true,
        hairColor: 0x26221e,
        scale: 1.02,
        speed: 1.15,
        // Crossing the East red-and-white footbridge over the Jataganga stream
        waypoints: [
          new THREE.Vector3(26.5, 0, 0.2),
          new THREE.Vector3(37.0, 0.45, -0.4),
          new THREE.Vector3(48.5, 0, 0.2),
          new THREE.Vector3(37.0, 0.45, 0.5),
        ],
        dialog: {
          id: 'npc_bridge_visitor',
          nameEn: 'Kumaoni Traveller (Devendra)',
          nameHi: 'कुमाऊँनी यात्री (देवेंद्र)',
          textEn:
            'The sound of the Jataganga stream echoes softly under this footbridge. Try pressing M anytime to open the valley map and pin your next peaceful stop.',
          textHi:
            'इस पैदल सेतु के नीचे जटागंगा की जलधारा की मधुर ध्वनि गूँजती है। किसी भी समय M दबाकर घाटी मानचित्र खोलें और अपना अगला स्थल चुनें।',
          position: new THREE.Vector3(),
        },
      },
      {
        color: 0x8f3f4a,
        shawlColor: 0xebd7b5,
        hasCap: false,
        hairColor: 0x211b18,
        scale: 0.96,
        speed: 1.05,
        // Walking peacefully along the West Deodar Forest Trail
        waypoints: [
          new THREE.Vector3(-27.2, 0, 2.0),
          new THREE.Vector3(-39.5, 0.25, 2.1),
          new THREE.Vector3(-42.5, 0.28, 0.8),
          new THREE.Vector3(-33.5, 0.15, 2.2),
        ],
        dialog: {
          id: 'npc_forest_visitor',
          nameEn: 'Nature Walk Visitor (Meera)',
          nameHi: 'वन पथ यात्री (मीरा)',
          textEn:
            'Himalayan deodar cedars keep this Almora valley cool even in summer. Keep an eye out for glowing Brahmakamal blossoms and Rudraksha beads hidden along the trails!',
          textHi:
            'हिमालयी देवदार वृक्ष इस अल्मोड़ा घाटी को सदैव शीतल रखते हैं। पथों के किनारे छिपे हुए दिव्य ब्रह्मकमल पुष्प और रुद्राक्ष मनके भी खोजें!',
          position: new THREE.Vector3(),
        },
      },
    ];

    configs.forEach((cfg, idx) => {
      const isElder = cfg.dialog.id === 'npc_elder';
      const isChild = cfg.dialog.id === 'npc_kid';
      const isFemale = cfg.dialog.id === 'npc_elder' || cfg.dialog.id === 'npc_forest_visitor';
      const pantColors = [0xdcd2be, 0x3b4856, 0xdfd7c8, 0x383430, 0x4b3b36];
      const skinColors = [0xc28a63, 0xc9936d, 0xbc8662, 0xb8815b, 0xc8926c];

      const fig = this.createPilgrimFigure({
        kurtaColor: cfg.color,
        pantColor: pantColors[idx % pantColors.length],
        skinColor: skinColors[idx % skinColors.length],
        scale: cfg.scale,
        widthScale: isChild ? 0.92 : isFemale ? 0.94 : 1.02,
        hasKumaoniCap: cfg.hasCap,
        shawlColor: cfg.shawlColor,
        hairColor: cfg.hairColor,
        isElder,
        isFemale,
        isChild,
      });
      fig.group.position.copy(cfg.waypoints[0]);
      fig.group.position.y = walkableHeightAt(fig.group.position.x, fig.group.position.z);
      cfg.dialog.position.copy(fig.group.position);
      this.scene.add(fig.group);
      this.npcs.push({
        group: fig.group,
        bodyPivot: fig.bodyPivot,
        torsoGroup: fig.torsoGroup,
        leftHip: fig.leftHip,
        rightHip: fig.rightHip,
        leftKnee: fig.leftKnee,
        rightKnee: fig.rightKnee,
        leftShoulder: fig.leftShoulder,
        rightShoulder: fig.rightShoulder,
        leftElbow: fig.leftElbow,
        rightElbow: fig.rightElbow,
        headGroup: fig.headGroup,
        waypoints: cfg.waypoints,
        currentWp: 1,
        speed: cfg.speed,
        stridePhase: idx * 1.4,
        isElder,
        dialog: cfg.dialog,
      });
    });
  }

  private spawnButterflies(): void {
    const rand = createPrng(51982);
    const colors = [0xffd700, 0xff6b6b, 0x4ecdc4, 0xffa502, 0xf7b2d9];

    const leftWingGeo = this.trackGeo(new THREE.PlaneGeometry(0.12, 0.15));
    leftWingGeo.translate(-0.06, 0, 0);
    const rightWingGeo = this.trackGeo(new THREE.PlaneGeometry(0.12, 0.15));
    rightWingGeo.translate(0.06, 0, 0);

    const wingMats = colors.map((col) =>
      this.trackMat(
        new THREE.MeshBasicMaterial({
          color: col,
          side: THREE.DoubleSide,
        })
      )
    );

    for (let i = 0; i < 30; i++) {
      const root = new THREE.Group();
      const mat = wingMats[i % wingMats.length];

      const leftWing = new THREE.Mesh(leftWingGeo, mat);
      const rightWing = new THREE.Mesh(rightWingGeo, mat);
      leftWing.rotation.x = Math.PI / 2;
      rightWing.rotation.x = Math.PI / 2;
      root.add(leftWing, rightWing);

      // Cluster near courtyard gardens, west forest trail, and east stream banks
      const zone = i % 3;
      let baseX = (rand() - 0.5) * 48;
      let baseZ = (rand() - 0.5) * 44;
      if (zone === 1) {
        baseX = -26 - rand() * 20;
        baseZ = -4 + rand() * 12;
      } else if (zone === 2) {
        baseX = 24 + rand() * 24;
        baseZ = -12 + rand() * 24;
      }
      const baseY = walkableHeightAt(baseX, baseZ) + 1.15 + rand() * 2.2;
      root.position.set(baseX, baseY, baseZ);

      this.scene.add(root);
      this.butterflies.push({
        root,
        leftWing,
        rightWing,
        baseX,
        baseY,
        baseZ,
        phase: rand() * Math.PI * 2,
        speed: 0.85 + rand() * 0.55,
      });
    }
  }

  private spawnStreamFish(): void {
    const rand = createPrng(88213);
    const bodyGeo = this.trackGeo(new THREE.SphereGeometry(0.11, 8, 6));
    bodyGeo.scale(0.65, 0.55, 2.2);

    const tailGeo = this.trackGeo(new THREE.ConeGeometry(0.085, 0.2, 4));
    tailGeo.rotateX(Math.PI / 2);
    tailGeo.translate(0, 0, -0.1);

    const fishColors = [0xd49a56, 0x8db3b8, 0xc76e42, 0xa8c2c7];
    const fishMats = fishColors.map((col) =>
      this.trackMat(
        new THREE.MeshStandardMaterial({
          color: col,
          roughness: 0.35,
          metalness: 0.25,
        })
      )
    );

    for (let i = 0; i < 12; i++) {
      const root = new THREE.Group();
      const mat = fishMats[i % fishMats.length];

      const body = new THREE.Mesh(bodyGeo, mat);
      const tail = new THREE.Mesh(tailGeo, mat);
      tail.position.z = -0.22;
      root.add(body, tail);

      const scale = 0.85 + rand() * 0.65;
      root.scale.setScalar(scale);

      const baseZ = -22 + rand() * 44;
      const laneOffset = (rand() - 0.5) * 5.6;
      const depthY = -1.06 - rand() * 0.22;
      root.position.set(streamCenterX(baseZ) + laneOffset, depthY, baseZ);

      this.scene.add(root);
      this.fish.push({
        root,
        tail,
        baseZ,
        zSpan: 5.5 + rand() * 6.5,
        laneOffset,
        phase: rand() * Math.PI * 2,
        speed: 0.45 + rand() * 0.35,
        depthY,
      });
    }
  }

  private spawnValleyBirds(): void {
    const rand = createPrng(40917);
    const bodyGeo = this.trackGeo(new THREE.ConeGeometry(0.11, 0.56, 6));
    bodyGeo.rotateX(Math.PI / 2);

    const wingGeoL = this.trackGeo(new THREE.BoxGeometry(0.58, 0.03, 0.2));
    wingGeoL.translate(-0.29, 0, -0.02);
    const wingGeoR = this.trackGeo(new THREE.BoxGeometry(0.58, 0.03, 0.2));
    wingGeoR.translate(0.29, 0, -0.02);

    const tailGeo = this.trackGeo(new THREE.BoxGeometry(0.22, 0.025, 0.18));
    tailGeo.translate(0, 0, -0.32);

    const birdMatA = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x3b332d, roughness: 0.85 })
    );
    const birdMatB = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x5c4f42, roughness: 0.82 })
    );
    const wingTipMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xdfd8cc, roughness: 0.8 })
    );

    for (let i = 0; i < 9; i++) {
      const root = new THREE.Group();
      const mat = i % 2 === 0 ? birdMatA : birdMatB;
      const body = new THREE.Mesh(bodyGeo, mat);
      const tail = new THREE.Mesh(tailGeo, mat);
      root.add(body, tail);

      const leftWing = new THREE.Group();
      leftWing.add(new THREE.Mesh(wingGeoL, i % 3 === 0 ? wingTipMat : mat));
      const rightWing = new THREE.Group();
      rightWing.add(new THREE.Mesh(wingGeoR, i % 3 === 0 ? wingTipMat : mat));
      root.add(leftWing, rightWing);

      const scale = 0.85 + rand() * 0.45;
      root.scale.setScalar(scale);

      const centerX = (rand() - 0.5) * 26;
      const centerZ = (rand() - 0.5) * 24 - 4;
      const radiusX = 24 + rand() * 26;
      const radiusZ = 20 + rand() * 24;
      const baseY = 22 + rand() * 14;

      this.scene.add(root);
      this.valleyBirds.push({
        root,
        leftWing,
        rightWing,
        centerX,
        centerZ,
        radiusX,
        radiusZ,
        baseY,
        speed: 0.16 + rand() * 0.09,
        phase: (i / 9) * Math.PI * 2 + rand() * 0.5,
        flapRate: 4.5 + rand() * 1.8,
        direction: i % 2 === 0 ? 1 : -1,
      });
    }
  }

  private spawnForestSquirrels(): void {
    const rand = createPrng(73109);
    const bodyGeo = this.trackGeo(new THREE.SphereGeometry(0.11, 8, 6));
    bodyGeo.scale(0.75, 0.72, 1.38);

    const headGeo = this.trackGeo(new THREE.SphereGeometry(0.075, 8, 6));
    const earGeo = this.trackGeo(new THREE.ConeGeometry(0.022, 0.045, 5));
    const tailGeo = this.trackGeo(new THREE.CapsuleGeometry(0.042, 0.16, 4, 6));

    const furMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x7a5438, roughness: 0.88 })
    );
    const stripeMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xcab08a, roughness: 0.85 })
    );

    // Placed along the forest perimeter & deodar edges near courtyard gates & trails
    const homes: Array<[number, number]> = [
      [-28.5, 6.2],
      [-32.5, -2.5],
      [-38.0, 5.2],
      [-27.5, -14.0],
      [27.8, 7.4],
      [48.5, -5.2],
      [-6.5, 27.5],
    ];

    homes.forEach(([hx, hz], idx) => {
      const root = new THREE.Group();
      const body = new THREE.Mesh(bodyGeo, furMat);
      body.position.y = 0.09;
      body.castShadow = true;

      const backStripe = new THREE.Mesh(bodyGeo, stripeMat);
      backStripe.scale.set(0.5, 0.38, 0.88);
      backStripe.position.set(0, 0.145, -0.01);

      const head = new THREE.Mesh(headGeo, furMat);
      head.position.set(0, 0.14, 0.14);

      const earL = new THREE.Mesh(earGeo, furMat);
      earL.position.set(-0.042, 0.2, 0.13);
      const earR = new THREE.Mesh(earGeo, furMat);
      earR.position.set(0.042, 0.2, 0.13);

      const tail = new THREE.Group();
      tail.position.set(0, 0.11, -0.12);
      const tailMesh = new THREE.Mesh(tailGeo, stripeMat);
      tailMesh.position.set(0, 0.1, -0.04);
      tailMesh.rotation.x = -0.55;
      tail.add(tailMesh);

      root.add(body, backStripe, head, earL, earR, tail);
      const baseY = walkableHeightAt(hx, hz);
      root.position.set(hx, baseY, hz);
      this.scene.add(root);

      this.squirrels.push({
        root,
        tail,
        homeX: hx,
        homeZ: hz,
        anchorAngle: idx * 1.1,
        roamRadius: 2.2 + rand() * 1.4,
        phase: rand() * Math.PI * 2,
        speed: 2.1 + rand() * 0.9,
        pauseTimer: 0.4 + rand() * 1.8,
        curX: hx,
        curZ: hz,
        targetX: hx + 1.2,
        targetZ: hz + 0.8,
      });
    });
  }

  public update(
    delta: number,
    timeOfDay: TimeOfDay = 'morning',
    weather: WeatherType = 'clear',
    playerPos?: THREE.Vector3,
    collisions?: CollisionSystem
  ): void {
    this.time += delta;
    this.frameCounter = (this.frameCounter + 1) & 255;
    const isLow = this.quality === 'low';
    const npcAnimMaxDistSq = isLow ? 28 * 28 : 40 * 40;
    const butterflyMaxDistSq = isLow ? 26 * 26 : 42 * 42;
    const wildlifeMaxDistSq = isLow ? 34 * 34 : 52 * 52;
    const hasPlayer = playerPos !== undefined;

    // 1. Update Peaceful Walking NPCs with smooth articulated knee/elbow gait & breathing
    for (let i = 0; i < this.npcs.length; i++) {
      const npc = this.npcs[i];
      const dxP = hasPlayer ? playerPos.x - npc.group.position.x : 0;
      const dzP = hasPlayer ? playerPos.z - npc.group.position.z : 0;
      const distSqP = dxP * dxP + dzP * dzP;
      const animateLimbs = !hasPlayer || distSqP <= npcAnimMaxDistSq || (this.frameCounter & 3) === (i & 3);

      if (animateLimbs) {
        const breath = Math.sin(this.time * 2.0 + i * 1.1);
        npc.torsoGroup.scale.set(1 + breath * 0.007, 1 + breath * 0.009, 1 + breath * 0.01);
      }

      const nearPlayer = hasPlayer && distSqP < 2.6 * 2.6;

      if (nearPlayer && playerPos) {
        _lookTarget.set(playerPos.x, npc.group.position.y, playerPos.z);
        npc.group.lookAt(_lookTarget);
        const damp = 1 - Math.exp(-8 * delta);
        const breath = Math.sin(this.time * 2.0 + i * 1.1);
        npc.leftHip.rotation.x *= 1 - damp;
        npc.rightHip.rotation.x *= 1 - damp;
        npc.leftKnee.rotation.x *= 1 - damp;
        npc.rightKnee.rotation.x *= 1 - damp;
        npc.leftShoulder.rotation.x = THREE.MathUtils.damp(npc.leftShoulder.rotation.x, -0.56, 6.5, delta);
        npc.rightShoulder.rotation.x = THREE.MathUtils.damp(npc.rightShoulder.rotation.x, -0.56, 6.5, delta);
        npc.leftShoulder.rotation.z = THREE.MathUtils.damp(npc.leftShoulder.rotation.z, 0.18, 6.5, delta);
        npc.rightShoulder.rotation.z = THREE.MathUtils.damp(npc.rightShoulder.rotation.z, -0.18, 6.5, delta);
        npc.leftElbow.rotation.x = THREE.MathUtils.damp(npc.leftElbow.rotation.x, -0.92, 6.5, delta);
        npc.rightElbow.rotation.x = THREE.MathUtils.damp(npc.rightElbow.rotation.x, -0.92, 6.5, delta);
        npc.leftElbow.rotation.z = THREE.MathUtils.damp(npc.leftElbow.rotation.z, 0.45, 6.5, delta);
        npc.rightElbow.rotation.z = THREE.MathUtils.damp(npc.rightElbow.rotation.z, -0.45, 6.5, delta);
        npc.headGroup.rotation.x = THREE.MathUtils.damp(npc.headGroup.rotation.x, 0.1, 6.0, delta);
        npc.bodyPivot.position.y = breath * 0.006;
        npc.torsoGroup.rotation.y *= 1 - damp;
      } else {
        const target = npc.waypoints[npc.currentWp];
        _dir.subVectors(target, npc.group.position);
        _dir.y = 0;
        const dist = _dir.length();

        if (dist < 0.45) {
          npc.currentWp = (npc.currentWp + 1) % npc.waypoints.length;
        } else {
          _dir.multiplyScalar(1 / dist);
          npc.group.position.addScaledVector(_dir, npc.speed * delta);
          collisions?.resolveNpc(
            npc.group.position,
            0.35,
            npc.dialog.id === 'npc_bridge_visitor'
          );
          npc.group.position.y = walkableHeightAt(npc.group.position.x, npc.group.position.z);

          _lookTarget.copy(npc.group.position).add(_dir);
          npc.group.lookAt(_lookTarget);

          if (animateLimbs) {
            npc.stridePhase += delta * (4.6 + npc.speed * 2.2);
            const s = Math.sin(npc.stridePhase);
            const c = Math.cos(npc.stridePhase);
            const hipAmp = npc.isElder ? 0.28 : 0.36;
            const kneeAmp = npc.isElder ? 0.26 : 0.36;

            npc.leftHip.rotation.x = s * hipAmp;
            npc.rightHip.rotation.x = -s * hipAmp;
            npc.leftKnee.rotation.x = Math.max(0, -c) * kneeAmp + Math.max(0, s) * kneeAmp * 0.25;
            npc.rightKnee.rotation.x = Math.max(0, c) * kneeAmp + Math.max(0, -s) * kneeAmp * 0.25;

            npc.leftShoulder.rotation.x = THREE.MathUtils.damp(npc.leftShoulder.rotation.x, -s * hipAmp * 0.72, 10, delta);
            npc.rightShoulder.rotation.x = THREE.MathUtils.damp(npc.rightShoulder.rotation.x, s * hipAmp * 0.72, 10, delta);
            npc.leftShoulder.rotation.z = THREE.MathUtils.damp(npc.leftShoulder.rotation.z, 0.05, 8, delta);
            npc.rightShoulder.rotation.z = THREE.MathUtils.damp(npc.rightShoulder.rotation.z, -0.05, 8, delta);
            npc.leftElbow.rotation.x = THREE.MathUtils.damp(npc.leftElbow.rotation.x, -0.16 - Math.max(0, s) * 0.16, 10, delta);
            npc.rightElbow.rotation.x = THREE.MathUtils.damp(npc.rightElbow.rotation.x, -0.16 - Math.max(0, -s) * 0.16, 10, delta);
            npc.leftElbow.rotation.z = THREE.MathUtils.damp(npc.leftElbow.rotation.z, 0, 8, delta);
            npc.rightElbow.rotation.z = THREE.MathUtils.damp(npc.rightElbow.rotation.z, 0, 8, delta);

            npc.headGroup.rotation.x = THREE.MathUtils.damp(npc.headGroup.rotation.x, 0, 6, delta);
            npc.bodyPivot.position.y = Math.abs(c) * 0.028;
            npc.torsoGroup.rotation.y = s * 0.045;
          }
        }
      }

      npc.dialog.position.copy(npc.group.position);
    }

    // 2. Update Fluttering Butterflies (rest during night/rain/snow; culled by distance & halved on Low)
    const showButterflies = timeOfDay !== 'night' && weather !== 'snow' && weather !== 'drizzle';
    const bSkipOdd = isLow;
    for (let i = 0; i < this.butterflies.length; i++) {
      const b = this.butterflies[i];
      if (!showButterflies || (bSkipOdd && (i & 1) === 1)) {
        b.root.visible = false;
        continue;
      }
      if (hasPlayer) {
        const dx = b.baseX - playerPos.x;
        const dz = b.baseZ - playerPos.z;
        if (dx * dx + dz * dz > butterflyMaxDistSq) {
          b.root.visible = false;
          continue;
        }
      }
      b.root.visible = true;

      const t = this.time * b.speed;
      const nx = b.baseX + Math.sin(t * 1.4 + b.phase) * 2.2;
      const ny = b.baseY + Math.sin(t * 3.1 + b.phase) * 0.45;
      const nz = b.baseZ + Math.cos(t * 1.2 + b.phase) * 2.2;

      const vx = Math.cos(t * 1.4 + b.phase) * 1.4;
      const vz = -Math.sin(t * 1.2 + b.phase) * 1.2;
      b.root.position.set(nx, ny, nz);
      b.root.rotation.y = Math.atan2(vx, vz);

      const flap = Math.sin(this.time * 16.0 + b.phase * 3) * 0.78;
      b.leftWing.rotation.z = flap;
      b.rightWing.rotation.z = -flap;
    }

    // 3. Update Animated Mountain Fish Swimming in Jataganga Stream (skip when far from stream)
    const nearStream =
      !hasPlayer || Math.abs(playerPos.x - 37) <= (isLow ? 34 : 52);
    if (nearStream) {
      for (let i = 0; i < this.fish.length; i++) {
        const f = this.fish[i];
        const t = this.time * f.speed + f.phase;
        const nextZ = f.baseZ + Math.sin(t) * f.zSpan;
        const dz = Math.cos(t) * f.zSpan * f.speed;
        const swayX = Math.sin(t * 2.3) * 0.42;
        const nextX = streamCenterX(nextZ) + f.laneOffset + swayX;
        const dx = Math.cos(t * 2.3) * 0.42 * 2.3 * f.speed;

        f.root.position.set(nextX, f.depthY + Math.sin(t * 1.9) * 0.04, nextZ);
        f.root.rotation.y = Math.atan2(dx, dz);
        f.tail.rotation.y = Math.sin(this.time * 11.5 + f.phase) * 0.36;
      }
    }

    // 4. Update Gliding Himalayan Valley Birds soaring gracefully high above the valley
    const showBirds = timeOfDay !== 'night' && weather !== 'snow';
    const updateBirdWings = !isLow || (this.frameCounter & 1) === 0;
    for (let i = 0; i < this.valleyBirds.length; i++) {
      const bird = this.valleyBirds[i];
      bird.root.visible = showBirds;
      if (!showBirds || (isLow && i >= 6)) {
        bird.root.visible = false;
        continue;
      }

      const angle = this.time * bird.speed * bird.direction + bird.phase;
      const bx = bird.centerX + Math.cos(angle) * bird.radiusX;
      const bz = bird.centerZ + Math.sin(angle) * bird.radiusZ;
      const by = bird.baseY + Math.sin(angle * 2.0 + bird.phase) * 2.1;

      const vx = -Math.sin(angle) * bird.radiusX * bird.direction;
      const vz = Math.cos(angle) * bird.radiusZ * bird.direction;

      bird.root.position.set(bx, by, bz);
      bird.root.rotation.y = Math.atan2(vx, vz);
      bird.root.rotation.z = -bird.direction * 0.22;

      if (updateBirdWings) {
        const glideCycle = Math.sin(this.time * 0.55 + bird.phase);
        const flapAmp = glideCycle > 0.25 ? 0.44 : 0.07;
        const flap = Math.sin(this.time * bird.flapRate + bird.phase) * flapAmp + 0.06;
        bird.leftWing.rotation.z = flap;
        bird.rightWing.rotation.z = -flap;
      }
    }

    // 5. Update Darting Forest Squirrels near Deodar tree trunks (distance-culled)
    const showSquirrels = timeOfDay !== 'night';
    for (let i = 0; i < this.squirrels.length; i++) {
      const sq = this.squirrels[i];
      if (!showSquirrels) {
        sq.root.visible = false;
        continue;
      }
      if (hasPlayer) {
        const dx = sq.homeX - playerPos.x;
        const dz = sq.homeZ - playerPos.z;
        if (dx * dx + dz * dz > wildlifeMaxDistSq) {
          sq.root.visible = false;
          continue;
        }
      }
      sq.root.visible = true;

      if (sq.pauseTimer > 0) {
        sq.pauseTimer -= delta;
        sq.tail.rotation.x = Math.sin(this.time * 9.5 + sq.phase) * 0.16;
        sq.root.position.y = walkableHeightAt(sq.curX, sq.curZ);
        if (sq.pauseTimer <= 0) {
          sq.anchorAngle += 1.4 + ((i * 0.73 + this.time) % 2.4);
          sq.targetX = sq.homeX + Math.cos(sq.anchorAngle) * sq.roamRadius;
          sq.targetZ = sq.homeZ + Math.sin(sq.anchorAngle) * sq.roamRadius;
        }
      } else {
        const dx = sq.targetX - sq.curX;
        const dz = sq.targetZ - sq.curZ;
        const dist = Math.hypot(dx, dz);
        if (dist < 0.22) {
          sq.pauseTimer = 0.8 + ((i * 0.61 + this.time) % 2.2);
        } else {
          const step = Math.min(dist, sq.speed * delta);
          sq.curX += (dx / dist) * step;
          sq.curZ += (dz / dist) * step;
          const hop = Math.abs(Math.sin(this.time * 18.0 + sq.phase)) * 0.085;
          sq.root.position.set(sq.curX, walkableHeightAt(sq.curX, sq.curZ) + hop, sq.curZ);
          sq.root.rotation.y = Math.atan2(dx, dz);
          sq.tail.rotation.x = -0.22 + Math.sin(this.time * 16.0 + sq.phase) * 0.12;
        }
      }
    }
  }

  public getNearestNpc(
    playerPos: THREE.Vector3,
    weather: WeatherType,
    maxDist = 3.3
  ): NpcDialog | null {
    let best: NpcDialog | null = null;
    let bestDistSq = maxDist * maxDist;
    for (let i = 0; i < this.npcs.length; i++) {
      const npc = this.npcs[i];
      const dx = npc.group.position.x - playerPos.x;
      const dz = npc.group.position.z - playerPos.z;
      const dSq = dx * dx + dz * dz;
      if (dSq <= bestDistSq) {
        bestDistSq = dSq;
        best = npc.dialog;
      }
    }
    if (!best) return null;

    const [weatherRemarkEn, weatherRemarkHi] = WEATHER_REMARKS[weather];
    return {
      ...best,
      weatherRemarkEn,
      weatherRemarkHi,
    };
  }

  public getNpcPositions(): Array<{ id: string; nameEn: string; nameHi: string; x: number; z: number }> {
    return this.npcs.map((n) => ({
      id: n.dialog.id,
      nameEn: n.dialog.nameEn,
      nameHi: n.dialog.nameHi,
      x: n.group.position.x,
      z: n.group.position.z,
    }));
  }

  public setShadows(enabled: boolean): void {
    for (const npc of this.npcs) {
      npc.group.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = enabled;
        }
      });
    }
  }

  public dispose(): void {
    this.npcs.forEach((n) => this.scene.remove(n.group));
    this.butterflies.forEach((b) => this.scene.remove(b.root));
    this.fish.forEach((f) => this.scene.remove(f.root));
    this.valleyBirds.forEach((b) => this.scene.remove(b.root));
    this.squirrels.forEach((s) => this.scene.remove(s.root));
    this.ownedGeometries.forEach((g) => g.dispose());
    this.ownedMaterials.forEach((m) => m.dispose());
    this.npcs.length = 0;
    this.butterflies.length = 0;
    this.fish.length = 0;
    this.valleyBirds.length = 0;
    this.squirrels.length = 0;
    this.ownedGeometries.length = 0;
    this.ownedMaterials.length = 0;
  }
}
