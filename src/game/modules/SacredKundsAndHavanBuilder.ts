import * as THREE from 'three';
import { ResolvedQuality, SeasonType, TimeOfDay, WeatherType } from '../../data/types';
import { CollisionSystem } from '../CollisionSystem';
import { ProceduralTextureSet } from '../ProceduralTextures';

export const KAMAL_KUND_POS = { x: 2.6, z: 12.6, waterY: -1.24 } as const;
export const HAVAN_KUND_POS = { x: 11.4, z: 12.6 } as const;
export const RIVERSIDE_BRAMHKUND_POS = { x: 50.2, z: 6.8 } as const;
export const SNAN_KUND_POS = { x: 54.4, z: 16.0 } as const;

export interface SacredKundsAndHavanHandles {
  group: THREE.Group;
  update: (
    dt: number,
    elapsed: number,
    timeOfDay: TimeOfDay,
    weather: WeatherType,
    season: SeasonType,
    focusPos?: THREE.Vector3
  ) => void;
  setShadows: (enabled: boolean) => void;
  setQuality: (quality: ResolvedQuality) => void;
  dispose: () => void;
}

interface FloatingLotusRef {
  group: THREE.Group;
  baseX: number;
  baseZ: number;
  baseY: number;
  phase: number;
  bobAmp: number;
  rotY: number;
}

interface SmokeWispRef {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  age: number;
  life: number;
  seedX: number;
  seedZ: number;
  driftX: number;
  driftZ: number;
  riseSpeed: number;
  baseScale: number;
}

interface SeatedRitualNpcRef {
  torso: THREE.Group;
  rightArm: THREE.Group;
  leftArm: THREE.Group;
  head: THREE.Group;
  isChiefPriest: boolean;
  phase: number;
}

interface GatheringPilgrimRef {
  bodyPivot: THREE.Group;
  head: THREE.Group;
  rightArm: THREE.Group;
  seated: boolean;
  phase: number;
}

function buildLotusBlossom(
  petalOuterGeo: THREE.BufferGeometry,
  petalInnerGeo: THREE.BufferGeometry,
  sepalGeo: THREE.BufferGeometry,
  podGeo: THREE.BufferGeometry,
  petalMat: THREE.Material,
  innerPetalMat: THREE.Material,
  sepalMat: THREE.Material,
  podMat: THREE.Material,
  scale: number
): THREE.Group {
  const lotus = new THREE.Group();

  // Outer green calyx sepals beneath petals
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.25;
    const sepal = new THREE.Mesh(sepalGeo, sepalMat);
    sepal.position.set(Math.cos(ang) * 0.095, 0.014, Math.sin(ang) * 0.095);
    sepal.rotation.order = 'YXZ';
    sepal.rotation.y = -ang + Math.PI * 0.5;
    sepal.rotation.x = 1.24;
    lotus.add(sepal);
  }

  // Outer blooming petal whorl (8 graceful upturned petals)
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const petal = new THREE.Mesh(petalOuterGeo, petalMat);
    petal.position.set(Math.cos(ang) * 0.095, 0.042, Math.sin(ang) * 0.095);
    petal.rotation.order = 'YXZ';
    petal.rotation.y = -ang + Math.PI * 0.5;
    petal.rotation.x = 0.92;
    lotus.add(petal);
  }

  // Inner cupped petal whorl (6 slightly steeper petals)
  for (let i = 0; i < 6; i++) {
    const ang = (i / 6) * Math.PI * 2 + 0.35;
    const petal = new THREE.Mesh(petalInnerGeo, innerPetalMat);
    petal.position.set(Math.cos(ang) * 0.058, 0.056, Math.sin(ang) * 0.058);
    petal.rotation.order = 'YXZ';
    petal.rotation.y = -ang + Math.PI * 0.5;
    petal.rotation.x = 0.52;
    lotus.add(petal);
  }

  // Golden lotus seed-pod receptacle at center
  const pod = new THREE.Mesh(podGeo, podMat);
  pod.position.y = 0.062;
  lotus.add(pod);

  lotus.scale.setScalar(scale);
  return lotus;
}

interface SharedRitualNpcAssets {
  matBoxGeo: THREE.BoxGeometry;
  seatBaseGeo: THREE.CylinderGeometry;
  foldedLegGeo: THREE.CapsuleGeometry;
  chestGeo: THREE.CylinderGeometry;
  shawlGeo: THREE.CylinderGeometry;
  neckGeo: THREE.CylinderGeometry;
  headGeo: THREE.SphereGeometry;
  hairCapGeo: THREE.SphereGeometry;
  bunGeo: THREE.SphereGeometry;
  tilakGeo: THREE.BoxGeometry;
  armUpperGeo: THREE.CapsuleGeometry;
  forearmGeo: THREE.CapsuleGeometry;
  handGeo: THREE.SphereGeometry;
  ladleHandleGeo: THREE.CylinderGeometry;
  ladleScoopGeo: THREE.CylinderGeometry;
  snanHipGeo: THREE.CylinderGeometry;
  snanThighGeo: THREE.CapsuleGeometry;
  snanShinGeo: THREE.CapsuleGeometry;
  snanLowerGeo: THREE.CylinderGeometry;
  snanChestGeo: THREE.CylinderGeometry;
  snanShawlGeo: THREE.CylinderGeometry;
  snanArmGeo: THREE.CapsuleGeometry;
  hairMat: THREE.MeshStandardMaterial;
  tilakMat: THREE.MeshStandardMaterial;
  ladleWoodMat: THREE.MeshStandardMaterial;
  priestMatMat: THREE.MeshStandardMaterial;
  devoteeMatMat: THREE.MeshStandardMaterial;
}

function buildSeatedDevotee(
  trackMat: <T extends THREE.Material>(m: T) => T,
  shared: SharedRitualNpcAssets,
  opts: {
    dhotiColor: string;
    shawlColor: string;
    skinColor: string;
    isChiefPriest: boolean;
    hasBun?: boolean;
    hasTilak?: boolean;
  }
): { group: THREE.Group; ref: SeatedRitualNpcRef } {
  const root = new THREE.Group();

  const dhotiMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(opts.dhotiColor),
      roughness: 0.86,
      metalness: 0.02,
    })
  );
  const shawlMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(opts.shawlColor),
      roughness: 0.82,
      metalness: 0.03,
    })
  );
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(opts.skinColor),
      roughness: 0.72,
      metalness: 0.02,
    })
  );

  // Woven kusha/saffron prayer mat under seated devotee
  const matMesh = new THREE.Mesh(
    shared.matBoxGeo,
    opts.isChiefPriest ? shared.priestMatMat : shared.devoteeMatMat
  );
  matMesh.position.y = 0.016;
  matMesh.receiveShadow = true;
  root.add(matMesh);

  // Cross-legged seated base (padmasana thighs & draped dhoti/saree folds)
  const seatBase = new THREE.Mesh(shared.seatBaseGeo, dhotiMat);
  seatBase.position.set(0, 0.125, -0.02);
  seatBase.castShadow = true;
  seatBase.receiveShadow = true;
  root.add(seatBase);

  [-1, 1].forEach((side) => {
    const foldedLeg = new THREE.Mesh(shared.foldedLegGeo, dhotiMat);
    foldedLeg.rotation.z = Math.PI * 0.5;
    foldedLeg.rotation.y = side * 0.52;
    foldedLeg.position.set(side * 0.18, 0.11, 0.14);
    foldedLeg.castShadow = true;
    root.add(foldedLeg);
  });

  // Upper torso pivot (for serene breathing & slight offering lean)
  const torso = new THREE.Group();
  torso.position.set(0, 0.22, -0.02);
  root.add(torso);

  const chest = new THREE.Mesh(shared.chestGeo, dhotiMat);
  chest.position.y = 0.24;
  chest.castShadow = true;
  torso.add(chest);

  // Angavastram / shoulder shawl draped diagonally across torso
  const shawl = new THREE.Mesh(shared.shawlGeo, shawlMat);
  shawl.position.set(0, 0.31, 0.008);
  shawl.rotation.z = 0.14;
  shawl.castShadow = true;
  torso.add(shawl);

  // Neck & Head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.52, 0.01);
  torso.add(headGroup);

  const neck = new THREE.Mesh(shared.neckGeo, skinMat);
  neck.position.y = 0.04;
  headGroup.add(neck);

  const head = new THREE.Mesh(shared.headGeo, skinMat);
  head.position.y = 0.165;
  head.castShadow = true;
  headGroup.add(head);

  const hairCap = new THREE.Mesh(shared.hairCapGeo, shared.hairMat);
  hairCap.position.set(0, 0.175, -0.012);
  headGroup.add(hairCap);

  if (opts.hasBun) {
    const bun = new THREE.Mesh(shared.bunGeo, shared.hairMat);
    bun.position.set(0, 0.155, -0.125);
    headGroup.add(bun);
  }

  if (opts.hasTilak) {
    const tilak = new THREE.Mesh(shared.tilakGeo, shared.tilakMat);
    tilak.position.set(0, 0.19, 0.122);
    headGroup.add(tilak);
  }

  // Articulated arms extending gently forward for Havan ahuti / pranam
  const rightArm = new THREE.Group();
  rightArm.position.set(-0.2, 0.43, 0.02);
  torso.add(rightArm);

  const leftArm = new THREE.Group();
  leftArm.position.set(0.2, 0.43, 0.02);
  torso.add(leftArm);

  const buildArmMeshes = (armGrp: THREE.Group, side: -1 | 1, holdsLadle: boolean) => {
    const upper = new THREE.Mesh(shared.armUpperGeo, shawlMat);
    upper.position.set(0, -0.11, 0.04);
    upper.rotation.x = -0.45;
    armGrp.add(upper);

    const fore = new THREE.Mesh(shared.forearmGeo, skinMat);
    fore.position.set(-side * 0.05, -0.2, 0.19);
    fore.rotation.x = -1.25;
    fore.rotation.z = side * 0.28;
    armGrp.add(fore);

    const hand = new THREE.Mesh(shared.handGeo, skinMat);
    hand.position.set(-side * 0.095, -0.21, 0.31);
    armGrp.add(hand);

    if (holdsLadle) {
      const handle = new THREE.Mesh(shared.ladleHandleGeo, shared.ladleWoodMat);
      handle.rotation.x = Math.PI * 0.5;
      handle.position.set(-side * 0.095, -0.2, 0.52);
      armGrp.add(handle);

      const scoop = new THREE.Mesh(shared.ladleScoopGeo, shared.ladleWoodMat);
      scoop.position.set(-side * 0.095, -0.2, 0.74);
      armGrp.add(scoop);
    }
  };

  buildArmMeshes(rightArm, -1, opts.isChiefPriest);
  buildArmMeshes(leftArm, 1, false);

  return {
    group: root,
    ref: {
      torso,
      rightArm,
      leftArm,
      head: headGroup,
      isChiefPriest: opts.isChiefPriest,
      phase: 0,
    },
  };
}

function buildStandingOrSeatedSnanVisitor(
  trackMat: <T extends THREE.Material>(m: T) => T,
  shared: SharedRitualNpcAssets,
  opts: {
    garmentColor: string;
    shawlColor: string;
    skinColor: string;
    seated: boolean;
    hasBun?: boolean;
  }
): { group: THREE.Group; ref: GatheringPilgrimRef } {
  const root = new THREE.Group();
  const garmentMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(opts.garmentColor),
      roughness: 0.85,
      metalness: 0.02,
    })
  );
  const shawlMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(opts.shawlColor),
      roughness: 0.82,
      metalness: 0.02,
    })
  );
  const skinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color(opts.skinColor),
      roughness: 0.72,
      metalness: 0.02,
    })
  );

  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  if (opts.seated) {
    // Seated calmly on stone ghat step / bench
    const hip = new THREE.Mesh(shared.snanHipGeo, garmentMat);
    hip.position.set(0, 0.14, 0);
    hip.castShadow = true;
    bodyPivot.add(hip);

    [-0.1, 0.1].forEach((lx) => {
      const thigh = new THREE.Mesh(shared.snanThighGeo, garmentMat);
      thigh.rotation.x = Math.PI * 0.48;
      thigh.position.set(lx, 0.14, 0.18);
      bodyPivot.add(thigh);
      const shin = new THREE.Mesh(shared.snanShinGeo, garmentMat);
      shin.position.set(lx, -0.02, 0.31);
      bodyPivot.add(shin);
    });
  } else {
    // Standing calmly in traditional kurta/saree
    const lower = new THREE.Mesh(shared.snanLowerGeo, garmentMat);
    lower.position.y = 0.42;
    lower.castShadow = true;
    lower.receiveShadow = true;
    bodyPivot.add(lower);
  }

  const torsoBaseY = opts.seated ? 0.26 : 0.82;
  const chest = new THREE.Mesh(shared.snanChestGeo, garmentMat);
  chest.position.y = torsoBaseY + 0.25;
  chest.castShadow = true;
  bodyPivot.add(chest);

  const shawl = new THREE.Mesh(shared.snanShawlGeo, shawlMat);
  shawl.position.set(0, torsoBaseY + 0.32, 0.008);
  shawl.rotation.z = -0.1;
  shawl.castShadow = true;
  bodyPivot.add(shawl);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, torsoBaseY + 0.53, 0.01);
  bodyPivot.add(headGroup);

  const head = new THREE.Mesh(shared.headGeo, skinMat);
  head.position.y = 0.155;
  head.castShadow = true;
  headGroup.add(head);

  const hair = new THREE.Mesh(shared.hairCapGeo, shared.hairMat);
  hair.position.set(0, 0.165, -0.01);
  headGroup.add(hair);

  if (opts.hasBun) {
    const bun = new THREE.Mesh(shared.bunGeo, shared.hairMat);
    bun.position.set(0, 0.145, -0.12);
    headGroup.add(bun);
  }

  const rightArm = new THREE.Group();
  rightArm.position.set(-0.19, torsoBaseY + 0.43, 0.02);
  bodyPivot.add(rightArm);

  const armMeshR = new THREE.Mesh(shared.snanArmGeo, shawlMat);
  armMeshR.position.set(0.04, -0.15, 0.11);
  armMeshR.rotation.x = -0.68;
  armMeshR.rotation.z = 0.22;
  rightArm.add(armMeshR);

  const armMeshL = new THREE.Mesh(shared.snanArmGeo, shawlMat);
  armMeshL.position.set(0.15, torsoBaseY + 0.28, 0.12);
  armMeshL.rotation.x = -0.68;
  armMeshL.rotation.z = -0.22;
  bodyPivot.add(armMeshL);

  return {
    group: root,
    ref: {
      bodyPivot,
      head: headGroup,
      rightArm,
      seated: opts.seated,
      phase: 0,
    },
  };
}

/**
 * Builds and animates the updated sacred water basins and Havan Kund:
 * 1) Kamal Kund floating blooming pink/white lotus flowers & notched emerald lily pads
 * 2) Dedicated Courtyard Havan Kund with stepped brick/stone Vedi, wood, controlled warm flame,
 *    rising translucent smoke wisps, and 4 seated peaceful ritual NPCs
 * 3) Riverside Bramhkund / Barmkund beside the Jataganga stream with stone edging & calm spring water
 * 4) Large Stepped Bathing Kund (Snan Kund) with multi-tier stone steps & peaceful gathered visitors
 */
export function buildSacredKundsAndHavan(
  textures: ProceduralTextureSet,
  collisions: CollisionSystem
): SacredKundsAndHavanHandles {
  const group = new THREE.Group();
  const ownedGeos: THREE.BufferGeometry[] = [];
  const ownedMats: THREE.Material[] = [];
  const ownedTextures: THREE.Texture[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    ownedMats.push(m);
    return m;
  };
  const trackTex = <T extends THREE.Texture>(t: T): T => {
    ownedTextures.push(t);
    return t;
  };

  // Shared weathered stone, coping, brick & brass materials matching the temple palette
  const flagstoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.flagstoneColor,
      bumpMap: textures.flagstoneBump,
      bumpScale: 0.07,
      roughnessMap: textures.flagstoneRoughness,
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.28,
    })
  );
  const stoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.templeStoneColor,
      bumpMap: textures.templeStoneBump,
      bumpScale: 0.08,
      roughnessMap: textures.templeStoneRoughness,
      color: new THREE.Color('#ada598'),
      roughness: 0.91,
      metalness: 0.0,
      envMapIntensity: 0.28,
    })
  );
  const mossStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.wallStoneColor,
      bumpMap: textures.wallStoneBump,
      bumpScale: 0.085,
      roughnessMap: textures.wallStoneRoughness,
      color: new THREE.Color('#8c8c7e'),
      roughness: 0.94,
      metalness: 0.0,
      envMapIntensity: 0.24,
    })
  );
  const darkBasinMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#192120'),
      roughness: 0.96,
      metalness: 0.0,
    })
  );
  const brassMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#d2a24a'),
      roughness: 0.34,
      metalness: 0.84,
      envMapIntensity: 1.0,
    })
  );
  const copperMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#b86238'),
      roughness: 0.38,
      metalness: 0.78,
      envMapIntensity: 0.9,
    })
  );
  const marigoldMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ee8d1f'),
      roughness: 0.72,
      metalness: 0.02,
    })
  );

  // Shared NPC geometries & common materials across Havan devotees and Snan Kund visitors
  const sharedNpcAssets: SharedRitualNpcAssets = {
    matBoxGeo: trackGeo(new THREE.BoxGeometry(0.86, 0.032, 0.76)),
    seatBaseGeo: trackGeo(new THREE.CylinderGeometry(0.28, 0.34, 0.19, 10)),
    foldedLegGeo: trackGeo(new THREE.CapsuleGeometry(0.088, 0.25, 4, 8)),
    chestGeo: trackGeo(new THREE.CylinderGeometry(0.165, 0.195, 0.48, 10)),
    shawlGeo: trackGeo(new THREE.CylinderGeometry(0.18, 0.205, 0.32, 10)),
    neckGeo: trackGeo(new THREE.CylinderGeometry(0.056, 0.064, 0.09, 8)),
    headGeo: trackGeo(new THREE.SphereGeometry(0.124, 12, 10)),
    hairCapGeo: trackGeo(new THREE.SphereGeometry(0.128, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58)),
    bunGeo: trackGeo(new THREE.SphereGeometry(0.054, 8, 8)),
    tilakGeo: trackGeo(new THREE.BoxGeometry(0.018, 0.042, 0.012)),
    armUpperGeo: trackGeo(new THREE.CapsuleGeometry(0.048, 0.19, 4, 8)),
    forearmGeo: trackGeo(new THREE.CapsuleGeometry(0.042, 0.18, 4, 8)),
    handGeo: trackGeo(new THREE.SphereGeometry(0.046, 8, 8)),
    ladleHandleGeo: trackGeo(new THREE.CylinderGeometry(0.012, 0.015, 0.44, 8)),
    ladleScoopGeo: trackGeo(new THREE.CylinderGeometry(0.042, 0.028, 0.032, 10)),
    snanHipGeo: trackGeo(new THREE.CylinderGeometry(0.22, 0.26, 0.24, 10)),
    snanThighGeo: trackGeo(new THREE.CapsuleGeometry(0.068, 0.22, 4, 8)),
    snanShinGeo: trackGeo(new THREE.CapsuleGeometry(0.056, 0.24, 4, 8)),
    snanLowerGeo: trackGeo(new THREE.CylinderGeometry(0.18, 0.24, 0.84, 10)),
    snanChestGeo: trackGeo(new THREE.CylinderGeometry(0.16, 0.19, 0.5, 10)),
    snanShawlGeo: trackGeo(new THREE.CylinderGeometry(0.175, 0.2, 0.3, 10)),
    snanArmGeo: trackGeo(new THREE.CapsuleGeometry(0.044, 0.32, 4, 8)),
    hairMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#1f1b18'),
        roughness: 0.88,
        metalness: 0.02,
      })
    ),
    tilakMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#f0c860'),
        roughness: 0.65,
      })
    ),
    ladleWoodMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#6f4222'),
        roughness: 0.78,
        metalness: 0.04,
      })
    ),
    priestMatMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#c46a2c'),
        roughness: 0.94,
        metalness: 0.0,
      })
    ),
    devoteeMatMat: trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#9c7f4d'),
        roughness: 0.94,
        metalness: 0.0,
      })
    ),
  };

  // =========================================================================
  // 1. KAMAL KUND — BLOOMING LOTUS FLOWERS & FLOATING LILY PADS
  // =========================================================================
  const kamalLotusGroup = new THREE.Group();
  kamalLotusGroup.position.set(KAMAL_KUND_POS.x, 0, KAMAL_KUND_POS.z);
  group.add(kamalLotusGroup);

  const lilyPadGeo = trackGeo(new THREE.CircleGeometry(1, 20, 0.24, Math.PI * 2 - 0.48));
  lilyPadGeo.rotateX(-Math.PI / 2);

  const lilyPadMats = [
    trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#2d6b42'),
        roughness: 0.62,
        metalness: 0.04,
        side: THREE.DoubleSide,
      })
    ),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#3b7e4c'),
        roughness: 0.58,
        metalness: 0.04,
        side: THREE.DoubleSide,
      })
    ),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: new THREE.Color('#255c39'),
        roughness: 0.66,
        metalness: 0.03,
        side: THREE.DoubleSide,
      })
    ),
  ];

  // Sculpted lotus petal geometries (tapered teardrop cones slightly flattened)
  const petalOuterGeo = trackGeo(new THREE.ConeGeometry(0.055, 0.165, 6));
  petalOuterGeo.scale(1.0, 1.0, 0.36);
  const petalInnerGeo = trackGeo(new THREE.ConeGeometry(0.042, 0.135, 6));
  petalInnerGeo.scale(1.0, 1.0, 0.4);
  const sepalGeo = trackGeo(new THREE.ConeGeometry(0.04, 0.12, 5));
  sepalGeo.scale(1.0, 1.0, 0.3);
  const podGeo = trackGeo(new THREE.CylinderGeometry(0.034, 0.024, 0.045, 10));

  const pinkOuterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ee7da8'),
      emissive: new THREE.Color('#4a192c'),
      emissiveIntensity: 0.18,
      roughness: 0.48,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );
  const pinkInnerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#f9b4cf'),
      emissive: new THREE.Color('#5a2237'),
      emissiveIntensity: 0.2,
      roughness: 0.44,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );
  const whiteOuterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#f7eef2'),
      emissive: new THREE.Color('#3c3236'),
      emissiveIntensity: 0.16,
      roughness: 0.46,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );
  const whiteInnerMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#fff9fb'),
      emissive: new THREE.Color('#4a3e40'),
      emissiveIntensity: 0.18,
      roughness: 0.42,
      metalness: 0.02,
      side: THREE.DoubleSide,
    })
  );
  const podMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#f0c238'),
      emissive: new THREE.Color('#6b4d0a'),
      emissiveIntensity: 0.22,
      roughness: 0.55,
      metalness: 0.05,
    })
  );

  const floatingLotuses: FloatingLotusRef[] = [];

  // Curated natural arrangement inside Kamal Kund water [-1.5..1.5] leaving Gaumukh splash (+1.18, 0) clear
  const lotusPlacements: Array<{
    x: number;
    z: number;
    padR: number;
    flower: 'pink' | 'white' | 'pad-only';
    scale: number;
    rot: number;
  }> = [
    { x: -1.15, z: -1.05, padR: 0.34, flower: 'pink', scale: 1.08, rot: 0.4 },
    { x: -0.78, z: -1.32, padR: 0.26, flower: 'pad-only', scale: 1.0, rot: 2.1 },
    { x: -0.25, z: -1.18, padR: 0.32, flower: 'white', scale: 0.98, rot: 1.2 },
    { x: 0.52, z: -1.2, padR: 0.3, flower: 'pink', scale: 0.92, rot: 3.4 },
    { x: -1.22, z: 0.08, padR: 0.36, flower: 'white', scale: 1.1, rot: 4.5 },
    { x: -0.82, z: 0.42, padR: 0.25, flower: 'pad-only', scale: 1.0, rot: 0.8 },
    { x: -1.08, z: 1.08, padR: 0.33, flower: 'pink', scale: 1.05, rot: 2.6 },
    { x: -0.35, z: 1.22, padR: 0.31, flower: 'pink', scale: 0.96, rot: 5.1 },
    { x: 0.42, z: 1.15, padR: 0.34, flower: 'white', scale: 1.04, rot: 1.7 },
    { x: 1.05, z: 1.08, padR: 0.27, flower: 'pad-only', scale: 1.0, rot: 3.9 },
    { x: 0.05, z: -0.25, padR: 0.31, flower: 'pink', scale: 0.94, rot: 0.2 },
  ];

  lotusPlacements.forEach((p, idx) => {
    const cluster = new THREE.Group();
    const pad = new THREE.Mesh(lilyPadGeo, lilyPadMats[idx % lilyPadMats.length]);
    pad.scale.set(p.padR, 1, p.padR);
    pad.rotation.y = p.rot;
    pad.receiveShadow = true;
    cluster.add(pad);

    if (p.flower !== 'pad-only') {
      const isPink = p.flower === 'pink';
      const blossom = buildLotusBlossom(
        petalOuterGeo,
        petalInnerGeo,
        sepalGeo,
        podGeo,
        isPink ? pinkOuterMat : whiteOuterMat,
        isPink ? pinkInnerMat : whiteInnerMat,
        lilyPadMats[0],
        podMat,
        p.scale
      );
      blossom.position.set(Math.cos(p.rot) * 0.04, 0.008, Math.sin(p.rot) * 0.04);
      cluster.add(blossom);
    }

    const baseY = KAMAL_KUND_POS.waterY + 0.018;
    cluster.position.set(p.x, baseY, p.z);
    kamalLotusGroup.add(cluster);

    floatingLotuses.push({
      group: cluster,
      baseX: p.x,
      baseZ: p.z,
      baseY,
      phase: idx * 0.85,
      bobAmp: 0.011 + (idx % 3) * 0.003,
      rotY: p.rot,
    });
  });

  // =========================================================================
  // 2. DEDICATED HAVAN KUND WITH CONTROLLED FLAME, SMOKE & 4 SEATED RITUAL NPCS
  // =========================================================================
  const havanGroup = new THREE.Group();
  havanGroup.position.set(HAVAN_KUND_POS.x, 0, HAVAN_KUND_POS.z);
  group.add(havanGroup);

  const brickMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.templeStoneColor,
      bumpMap: textures.templeStoneBump,
      bumpScale: 0.075,
      color: new THREE.Color('#a8593d'),
      roughness: 0.88,
      metalness: 0.02,
      envMapIntensity: 0.25,
    })
  );
  const terracottaTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#c97a54'),
      roughness: 0.82,
      metalness: 0.03,
    })
  );
  const ashMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#4a4541'),
      roughness: 0.96,
      metalness: 0.0,
    })
  );
  const emberMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: new THREE.Color('#421a0b'),
      emissive: new THREE.Color('#d94b14'),
      emissiveIntensity: 1.05,
      roughness: 0.88,
      metalness: 0.0,
    })
  );
  const woodLogMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: textures.barkColor,
      bumpMap: textures.barkBump,
      bumpScale: 0.06,
      color: new THREE.Color('#5a3923'),
      roughness: 0.92,
      metalness: 0.0,
    })
  );

  // Broad raised granite Havan courtyard platform (2 low steps)
  const havanBaseStep1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.14, 3.2)), stoneMat);
  havanBaseStep1.position.y = 0.07;
  havanBaseStep1.receiveShadow = true;
  havanBaseStep1.castShadow = true;
  havanGroup.add(havanBaseStep1);

  const havanBaseStep2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.45, 0.12, 2.45)), flagstoneMat);
  havanBaseStep2.position.y = 0.2;
  havanBaseStep2.receiveShadow = true;
  havanBaseStep2.castShadow = true;
  havanGroup.add(havanBaseStep2);

  // 4 Carved stone corner lamp bollards framing the sacred Vedi
  [
    [-1.4, -1.4],
    [1.4, -1.4],
    [-1.4, 1.4],
    [1.4, 1.4],
  ].forEach(([cx, cz]) => {
    const post = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.24, 0.42, 0.24)), stoneMat);
    post.position.set(cx, 0.35, cz);
    post.castShadow = true;
    havanGroup.add(post);

    const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.1, 0.14, 0.08, 8)), brassMat);
    cap.position.set(cx, 0.6, cz);
    havanGroup.add(cap);
  });

  // 3-Tier Inverted-Pyramid Vedic Havan Vedi (Mekhala brick/sandstone fire pit)
  const vediY = 0.26;
  const buildHollowSquareTier = (outerSize: number, wallThick: number, h: number, yBottom: number, mat: THREE.Material) => {
    const innerSize = outerSize - wallThick * 2;
    const mid = (outerSize - wallThick) * 0.5;
    const bars: Array<[number, number, number, number]> = [
      [0, -mid, outerSize, wallThick],
      [0, mid, outerSize, wallThick],
      [-mid, 0, wallThick, innerSize],
      [mid, 0, wallThick, innerSize],
    ];
    bars.forEach(([bx, bz, bw, bd]) => {
      const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bw, h, bd)), mat);
      m.position.set(bx, yBottom + h * 0.5, bz);
      m.castShadow = true;
      m.receiveShadow = true;
      havanGroup.add(m);
    });
  };
  buildHollowSquareTier(1.56, 0.2, 0.18, vediY, stoneMat);
  buildHollowSquareTier(1.42, 0.18, 0.18, vediY + 0.18, brickMat);
  buildHollowSquareTier(1.26, 0.16, 0.16, vediY + 0.36, terracottaTrimMat);

  // Ash floor & glowing charcoal ember mound inside the recessed Havan fire pit
  const ashBed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.96, 0.14, 0.96)), ashMat);
  ashBed.position.y = vediY + 0.14;
  ashBed.receiveShadow = true;
  havanGroup.add(ashBed);

  const emberMound = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.32, 0.44, 0.16, 12)), emberMat);
  emberMound.position.y = vediY + 0.26;
  havanGroup.add(emberMound);

  // Cross-stacked sacred Samidha cedar wood logs inside fire pit
  const logGeo = trackGeo(new THREE.CylinderGeometry(0.036, 0.042, 0.64, 8));
  const logConfigs: Array<[number, number, number, number, number]> = [
    [0, vediY + 0.34, -0.11, 0.05, 0.12],
    [0, vediY + 0.34, 0.11, -0.05, -0.14],
    [-0.1, vediY + 0.4, 0, Math.PI * 0.5 + 0.06, 0.1],
    [0.1, vediY + 0.4, 0, Math.PI * 0.5 - 0.06, -0.08],
    [0, vediY + 0.46, 0, Math.PI * 0.25, 0.18],
  ];
  logConfigs.forEach(([lx, ly, lz, ry, rz]) => {
    const log = new THREE.Mesh(logGeo, woodLogMat);
    log.rotation.order = 'YXZ';
    log.rotation.z = Math.PI * 0.5 + rz;
    log.rotation.y = ry;
    log.position.set(lx, ly, lz);
    log.castShadow = true;
    havanGroup.add(log);
  });

  // Instanced marigold garland beads adorning outer rim of Havan Vedi (single draw call)
  const beadGeo = trackGeo(new THREE.SphereGeometry(0.034, 6, 6));
  const beadInst = new THREE.InstancedMesh(beadGeo, marigoldMat, 28);
  const beadDummy = new THREE.Object3D();
  let beadIdx = 0;
  for (let side = 0; side < 4; side++) {
    for (let b = -3; b <= 3; b++) {
      const t = b * 0.17;
      const sag = Math.cos((b / 3) * Math.PI * 0.42) * -0.04;
      const r = 0.72;
      if (side === 0) beadDummy.position.set(t, vediY + 0.48 + sag, -r);
      else if (side === 1) beadDummy.position.set(t, vediY + 0.48 + sag, r);
      else if (side === 2) beadDummy.position.set(-r, vediY + 0.48 + sag, t);
      else beadDummy.position.set(r, vediY + 0.48 + sag, t);
      beadDummy.updateMatrix();
      beadInst.setMatrixAt(beadIdx++, beadDummy.matrix);
    }
  }
  beadInst.instanceMatrix.needsUpdate = true;
  havanGroup.add(beadInst);

  // Ritual offerings beside the Vedi (Copper Kalash with coconut & mango leaves, ghee bowl, offering plate)
  const kalashGroup = new THREE.Group();
  kalashGroup.position.set(-0.98, vediY, 0.88);
  const kalashBody = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 12, 10)), copperMat);
  kalashBody.position.y = 0.11;
  kalashGroup.add(kalashBody);
  const kalashNeck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.075, 0.08, 10)), copperMat);
  kalashNeck.position.y = 0.22;
  kalashGroup.add(kalashNeck);
  const coconut = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.068, 10, 8)),
    trackMat(new THREE.MeshStandardMaterial({ color: new THREE.Color('#6b4628'), roughness: 0.88 }))
  );
  coconut.position.y = 0.285;
  kalashGroup.add(coconut);
  havanGroup.add(kalashGroup);

  // Brass offering thali (samagri, ghee cup & flowers)
  const thaliPlate = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.2, 0.025, 16)), brassMat);
  thaliPlate.position.set(-1.02, vediY + 0.015, 0.02);
  havanGroup.add(thaliPlate);

  const gheeCup = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.065, 0.05, 0.06, 10)), brassMat);
  gheeCup.position.set(-1.02, vediY + 0.055, 0.08);
  havanGroup.add(gheeCup);

  const samagriHeap = new THREE.Mesh(
    trackGeo(new THREE.ConeGeometry(0.075, 0.065, 10)),
    trackMat(new THREE.MeshStandardMaterial({ color: new THREE.Color('#9c6838'), roughness: 0.92 }))
  );
  samagriHeap.position.set(-0.98, vediY + 0.055, -0.07);
  havanGroup.add(samagriHeap);

  // Controlled Warm Flickering Havan Flames (outer saffron + inner warm golden core, zero blowout)
  const outerFlameMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#f0721a'),
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    })
  );
  const midFlameMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffa832'),
      transparent: true,
      opacity: 0.9,
      depthWrite: false,
    })
  );
  const coreFlameMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffe08c'),
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
    })
  );

  const havanFlameCluster = new THREE.Group();
  havanFlameCluster.position.set(0, vediY + 0.44, 0);
  havanGroup.add(havanFlameCluster);

  const flameMeshes: Array<{ mesh: THREE.Mesh; baseScaleY: number; phase: number }> = [];
  const flameSpecs: Array<[number, number, number, number, number, THREE.Material]> = [
    [0, 0.22, 0, 0.14, 0.46, outerFlameMat],
    [0.08, 0.17, 0.06, 0.095, 0.34, outerFlameMat],
    [-0.08, 0.16, -0.05, 0.09, 0.32, outerFlameMat],
    [0.02, 0.19, -0.02, 0.1, 0.36, midFlameMat],
    [-0.03, 0.15, 0.04, 0.085, 0.28, midFlameMat],
    [0, 0.13, 0, 0.068, 0.24, coreFlameMat],
  ];
  flameSpecs.forEach(([fx, fy, fz, rad, ht, mat], idx) => {
    const fGeo = trackGeo(new THREE.ConeGeometry(rad, ht, 8));
    fGeo.translate(0, ht * 0.42, 0);
    const fm = new THREE.Mesh(fGeo, mat);
    fm.position.set(fx, fy - ht * 0.35, fz);
    havanFlameCluster.add(fm);
    flameMeshes.push({ mesh: fm, baseScaleY: 1.0, phase: idx * 1.15 });
  });

  // Soft controlled warm firelight (inverse-square decay = 2, capped intensity -> zero white blowout)
  const havanLight = new THREE.PointLight('#ff9234', 1.35, 7.6, 2);
  havanLight.position.set(0, vediY + 0.92, 0);
  havanGroup.add(havanLight);

  // Subtle Rising Translucent Havan Smoke Wisps (normal blending, soft warm ash-ivory)
  const smokeWisps: SmokeWispRef[] = [];
  const smokeGeo = trackGeo(new THREE.PlaneGeometry(0.65, 0.65));
  for (let i = 0; i < 14; i++) {
    const sMat = trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.moteGlow,
        color: new THREE.Color('#dbd4c8'),
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
    );
    const mesh = new THREE.Mesh(smokeGeo, sMat);
    const life = 3.2 + (i % 5) * 0.55;
    const wisp: SmokeWispRef = {
      mesh,
      mat: sMat,
      age: (i / 14) * life,
      life,
      seedX: (Math.sin(i * 2.7) * 0.14),
      seedZ: (Math.cos(i * 3.1) * 0.14),
      driftX: 0.08 + (i % 3) * 0.04,
      driftZ: -0.05 + (i % 4) * 0.03,
      riseSpeed: 0.48 + (i % 3) * 0.09,
      baseScale: 0.55 + (i % 4) * 0.12,
    };
    havanGroup.add(mesh);
    smokeWisps.push(wisp);
  }

  // 4 Seated Peaceful Priest & Pilgrim NPCs performing the Havan ritual around the fire pit
  const seatedRitualNpcs: SeatedRitualNpcRef[] = [];
  const ritualSeatSpecs: Array<{
    x: number;
    z: number;
    rotY: number;
    dhotiColor: string;
    shawlColor: string;
    skinColor: string;
    isChiefPriest: boolean;
    hasBun?: boolean;
    hasTilak?: boolean;
  }> = [
    // West — Chief Priest (Pandit Ji) holding wooden offering ladle facing East toward Havan fire
    {
      x: -1.96,
      z: 0.0,
      rotY: Math.PI * 0.5,
      dhotiColor: '#efe4cc',
      shawlColor: '#d96e26',
      skinColor: '#c7956f',
      isChiefPriest: true,
      hasTilak: true,
    },
    // North — Seated Devotee facing South
    {
      x: 0.0,
      z: -1.96,
      rotY: 0,
      dhotiColor: '#b8463c',
      shawlColor: '#e6b858',
      skinColor: '#cf9d78',
      isChiefPriest: false,
      hasBun: true,
    },
    // East — Seated Devotee facing West
    {
      x: 1.96,
      z: 0.0,
      rotY: -Math.PI * 0.5,
      dhotiColor: '#e6dac4',
      shawlColor: '#8d4332',
      skinColor: '#c28d67',
      isChiefPriest: false,
      hasTilak: true,
    },
    // South-East / South — Seated Devotee facing North
    {
      x: 0.0,
      z: 1.96,
      rotY: Math.PI,
      dhotiColor: '#d48636',
      shawlColor: '#f0dfbe',
      skinColor: '#cc9872',
      isChiefPriest: false,
      hasBun: true,
    },
  ];

  ritualSeatSpecs.forEach((spec, idx) => {
    const built = buildSeatedDevotee(trackMat, sharedNpcAssets, spec);
    built.group.position.set(spec.x, 0, spec.z);
    built.group.rotation.y = spec.rotY;
    built.ref.phase = idx * 1.45;
    havanGroup.add(built.group);
    seatedRitualNpcs.push(built.ref);
  });

  // Low non-camera-blocking collider protecting Havan Kund & seated ritual participants
  collisions.addBoxCenter(HAVAN_KUND_POS.x, HAVAN_KUND_POS.z, 4.7, 4.7, 1.0, false);

  // =========================================================================
  // 3. RIVERSIDE BRAMHKUND / BARMKUND (BESIDE JATAGANGA STREAM, EAST BANK)
  // =========================================================================
  const eastGhatGroup = new THREE.Group();
  group.add(eastGhatGroup);

  // Connecting stone flagstone promenade leading smoothly south from east bridge pad past Bramhkund to Snan Kund
  const promenade1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(6.8, 0.22, 9.6)), flagstoneMat);
  promenade1.position.set(49.6, -0.02, 7.1);
  promenade1.receiveShadow = true;
  eastGhatGroup.add(promenade1);

  const promenade2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(12.8, 0.22, 11.4)), flagstoneMat);
  promenade2.position.set(54.2, -0.02, 16.0);
  promenade2.receiveShadow = true;
  eastGhatGroup.add(promenade2);

  // Riverside Bramhkund / Barmkund basin centered at (50.2, 6.8)
  const bramhkundGroup = new THREE.Group();
  bramhkundGroup.position.set(RIVERSIDE_BRAMHKUND_POS.x, 0, RIVERSIDE_BRAMHKUND_POS.z);
  eastGhatGroup.add(bramhkundGroup);

  const bkW = 4.2;
  const bkD = 3.4;
  const bkCurbThick = 0.36;
  const bkCurbH = 0.22;

  // Raised moss-weathered stone coping border around riverside Bramhkund
  const bkCurbs: Array<[number, number, number, number]> = [
    [0, -bkD * 0.5 - bkCurbThick * 0.5, bkW + bkCurbThick * 2, bkCurbThick],
    [0, bkD * 0.5 + bkCurbThick * 0.5, bkW + bkCurbThick * 2, bkCurbThick],
    [-bkW * 0.5 - bkCurbThick * 0.5, 0, bkCurbThick, bkD],
    [bkW * 0.5 + bkCurbThick * 0.5, 0, bkCurbThick, bkD],
  ];
  bkCurbs.forEach(([cx, cz, cw, cd]) => {
    const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(cw, bkCurbH, cd)), mossStoneMat);
    curb.position.set(cx, bkCurbH * 0.5, cz);
    curb.castShadow = true;
    curb.receiveShadow = true;
    bramhkundGroup.add(curb);
  });

  // Interior stone step rim + deep recessed dark basin bed
  const bkStepThick = 0.32;
  const bkSteps: Array<[number, number, number, number]> = [
    [0, -bkD * 0.5 + bkStepThick * 0.5, bkW, bkStepThick],
    [0, bkD * 0.5 - bkStepThick * 0.5, bkW, bkStepThick],
    [-bkW * 0.5 + bkStepThick * 0.5, 0, bkStepThick, bkD - bkStepThick * 2],
    [bkW * 0.5 - bkStepThick * 0.5, 0, bkStepThick, bkD - bkStepThick * 2],
  ];
  bkSteps.forEach(([sx, sz, sw, sd]) => {
    const st = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(sw, 0.14, sd)), stoneMat);
    st.position.set(sx, 0.04, sz);
    st.receiveShadow = true;
    bramhkundGroup.add(st);
  });

  const bkBed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bkW - 0.1, 0.14, bkD - 0.1)), darkBasinMat);
  bkBed.position.y = -0.02;
  bramhkundGroup.add(bkBed);

  // Calm spring water surface of Riverside Bramhkund
  const bkWaterTex = trackTex(textures.waterRipple.clone());
  bkWaterTex.needsUpdate = true;
  bkWaterTex.repeat.set(1.8, 1.6);
  const bkWaterBump = trackTex(textures.waterBump.clone());
  bkWaterBump.needsUpdate = true;
  bkWaterBump.repeat.set(2.0, 1.8);

  const bkWaterGeo = trackGeo(new THREE.PlaneGeometry(bkW - 0.12, bkD - 0.12, 12, 10));
  bkWaterGeo.rotateX(-Math.PI / 2);
  const bkWaterMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: bkWaterTex,
      bumpMap: bkWaterBump,
      bumpScale: 0.026,
      color: new THREE.Color('#275b66'),
      emissive: new THREE.Color('#0d2228'),
      emissiveIntensity: 0.14,
      roughness: 0.09,
      metalness: 0.42,
      envMapIntensity: 0.95,
      transparent: true,
      opacity: 0.92,
    })
  );
  const bkWaterMesh = new THREE.Mesh(bkWaterGeo, bkWaterMat);
  bkWaterMesh.position.y = 0.13;
  bramhkundGroup.add(bkWaterMesh);

  // Mossy rock spring spout on eastern rim feeding Riverside Bramhkund gently
  const bkSpoutRock = new THREE.Mesh(trackGeo(new THREE.DodecahedronGeometry(0.46, 1)), mossStoneMat);
  bkSpoutRock.scale.set(1.0, 0.82, 1.18);
  bkSpoutRock.position.set(bkW * 0.5 + 0.36, 0.34, 0);
  bkSpoutRock.castShadow = true;
  bramhkundGroup.add(bkSpoutRock);

  const bkSpoutChannel = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.11, 0.22)), stoneMat);
  bkSpoutChannel.position.set(bkW * 0.5 - 0.02, 0.38, 0);
  bramhkundGroup.add(bkSpoutChannel);

  const bkStreamTex = trackTex(textures.waterRipple.clone());
  bkStreamTex.needsUpdate = true;
  bkStreamTex.repeat.set(1.0, 3.0);
  const bkTrickleCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(bkW * 0.5 - 0.24, 0.36, 0),
    new THREE.Vector3(bkW * 0.5 - 0.44, 0.28, 0),
    new THREE.Vector3(bkW * 0.5 - 0.56, 0.13, 0)
  );
  const bkTrickleMesh = new THREE.Mesh(
    trackGeo(new THREE.TubeGeometry(bkTrickleCurve, 10, 0.036, 7, false)),
    trackMat(
      new THREE.MeshStandardMaterial({
        map: bkStreamTex,
        color: new THREE.Color('#bfeef7'),
        emissive: new THREE.Color('#2a6c7a'),
        emissiveIntensity: 0.2,
        roughness: 0.08,
        transparent: true,
        opacity: 0.84,
      })
    )
  );
  bramhkundGroup.add(bkTrickleMesh);

  // Low collider enclosing Bramhkund water, coping & eastern mossy spring spout rock
  collisions.addBoxCenter(
    RIVERSIDE_BRAMHKUND_POS.x + 0.22,
    RIVERSIDE_BRAMHKUND_POS.z,
    bkW + bkCurbThick * 2 + 0.48,
    bkD + bkCurbThick * 2 + 0.04,
    0.45,
    false
  );

  // =========================================================================
  // 4. LARGE STEPPED BATHING KUND (SNAN KUND) WITH GATHERED PEACEFUL VISITORS
  // =========================================================================
  const snanGroup = new THREE.Group();
  snanGroup.position.set(SNAN_KUND_POS.x, 0, SNAN_KUND_POS.z);
  eastGhatGroup.add(snanGroup);

  const skW = 8.4;
  const skD = 6.6;
  const skCurbThick = 0.46;

  // Raised stepped ghat parapet perimeter surrounding the large bathing pond
  // Built as 3 broad ascending/descending stone ghat ledges above & around the calm water basin
  const skCurbs: Array<[number, number, number, number]> = [
    [0, -skD * 0.5 - skCurbThick * 0.5, skW + skCurbThick * 2, skCurbThick],
    [0, skD * 0.5 + skCurbThick * 0.5, skW + skCurbThick * 2, skCurbThick],
    [-skW * 0.5 - skCurbThick * 0.5, 0, skCurbThick, skD],
    [skW * 0.5 + skCurbThick * 0.5, 0, skCurbThick, skD],
  ];
  skCurbs.forEach(([cx, cz, cw, cd]) => {
    const curb = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(cw, 0.34, cd)), stoneMat);
    curb.position.set(cx, 0.17, cz);
    curb.castShadow = true;
    curb.receiveShadow = true;
    snanGroup.add(curb);
  });

  // 3 Wide Stepped Stone Ghat Tiers descending inward on all four sides into Snan Kund
  const skStepCount = 3;
  const skStepTread = 0.44;
  for (let s = 0; s < skStepCount; s++) {
    const stepOuterW = skW - s * skStepTread * 2;
    const stepOuterD = skD - s * skStepTread * 2;
    const stepInnerW = stepOuterW - skStepTread * 2;
    const stepInnerD = stepOuterD - skStepTread * 2;
    const stepH = 0.24 - s * 0.06;
    const stepMat = s % 2 === 0 ? flagstoneMat : mossStoneMat;
    const midX = (stepOuterW - skStepTread) * 0.5;
    const midZ = (stepOuterD - skStepTread) * 0.5;

    const pieces: Array<[number, number, number, number]> = [
      [0, -midZ, stepOuterW, skStepTread],
      [0, midZ, stepOuterW, skStepTread],
      [-midX, 0, skStepTread, stepInnerD],
      [midX, 0, skStepTread, stepInnerD],
    ];
    pieces.forEach(([px, pz, pw, pd]) => {
      const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(pw, stepH, pd)), stepMat);
      m.position.set(px, stepH * 0.5 + 0.02, pz);
      m.receiveShadow = true;
      m.castShadow = true;
      snanGroup.add(m);
    });
  }

  // Dark stone basin bed under Snan Kund water
  const skBed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(skW - 0.1, 0.12, skD - 0.1)), darkBasinMat);
  skBed.position.y = 0.01;
  snanGroup.add(skBed);

  // Calm Reflective Turquoise-Emerald Water Surface of Large Bathing Kund (Snan Kund)
  const skWaterW = skW - skStepTread * 2 + 0.12;
  const skWaterD = skD - skStepTread * 2 + 0.12;
  const skWaterTex = trackTex(textures.waterRipple.clone());
  skWaterTex.needsUpdate = true;
  skWaterTex.repeat.set(3.2, 2.6);
  const skWaterBump = trackTex(textures.waterBump.clone());
  skWaterBump.needsUpdate = true;
  skWaterBump.repeat.set(3.6, 3.0);

  const skWaterGeo = trackGeo(new THREE.PlaneGeometry(skWaterW, skWaterD, 18, 14));
  skWaterGeo.rotateX(-Math.PI / 2);
  const skPosAttr = skWaterGeo.attributes.position as THREE.BufferAttribute;
  const skBaseXZ = new Float32Array(skPosAttr.count * 2);
  for (let i = 0; i < skPosAttr.count; i++) {
    skBaseXZ[i * 2] = skPosAttr.getX(i);
    skBaseXZ[i * 2 + 1] = skPosAttr.getZ(i);
  }

  const skWaterMat = trackMat(
    new THREE.MeshStandardMaterial({
      map: skWaterTex,
      bumpMap: skWaterBump,
      bumpScale: 0.03,
      color: new THREE.Color('#235d6b'),
      emissive: new THREE.Color('#0d242a'),
      emissiveIntensity: 0.15,
      roughness: 0.08,
      metalness: 0.45,
      envMapIntensity: 0.96,
      transparent: true,
      opacity: 0.92,
    })
  );
  const skWaterMesh = new THREE.Mesh(skWaterGeo, skWaterMat);
  skWaterMesh.position.y = 0.21;
  snanGroup.add(skWaterMesh);

  // Subtle sunlit/evening reflection shimmers on Snan Kund water
  const skShimmerMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.moteGlow,
      color: new THREE.Color('#ffcb7d'),
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const skShimmerGeo = trackGeo(new THREE.PlaneGeometry(1.4, 1.4));
  skShimmerGeo.rotateX(-Math.PI / 2);
  const skShimmers: THREE.Mesh[] = [];
  [
    [-2.0, -1.2],
    [1.8, -1.0],
    [-1.4, 1.3],
    [2.1, 1.1],
    [0.1, 0.0],
  ].forEach(([sx, sz]) => {
    const sh = new THREE.Mesh(skShimmerGeo, skShimmerMat);
    sh.position.set(sx, 0.23, sz);
    snanGroup.add(sh);
    skShimmers.push(sh);
  });

  // 4 Corner Carved Stone Lamp Pillars around Snan Kund
  const lampOrbMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: new THREE.Color('#ffbe66'),
      transparent: true,
      opacity: 0.82,
    })
  );
  const lampOrbs: THREE.Mesh[] = [];
  [
    [-skW * 0.5 - 0.24, -skD * 0.5 - 0.24],
    [skW * 0.5 + 0.24, -skD * 0.5 - 0.24],
    [-skW * 0.5 - 0.24, skD * 0.5 + 0.24],
    [skW * 0.5 + 0.24, skD * 0.5 + 0.24],
  ].forEach(([px, pz]) => {
    const pillar = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 1.05, 0.42)), stoneMat);
    pillar.position.set(px, 0.525, pz);
    pillar.castShadow = true;
    pillar.receiveShadow = true;
    snanGroup.add(pillar);

    const lanternRoof = new THREE.Mesh(trackGeo(new THREE.ConeGeometry(0.32, 0.22, 4)), mossStoneMat);
    lanternRoof.rotation.y = Math.PI * 0.25;
    lanternRoof.position.set(px, 1.32, pz);
    snanGroup.add(lanternRoof);

    const orb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.095, 8, 8)), lampOrbMat);
    orb.position.set(px, 1.14, pz);
    snanGroup.add(orb);
    lampOrbs.push(orb);
  });

  // Brass lotas & neatly folded dry saffron cloth resting on top dry ghat step
  const lotaPos: Array<[number, number]> = [
    [-skW * 0.5 - 0.12, -1.6],
    [skW * 0.5 + 0.12, 1.4],
  ];
  lotaPos.forEach(([lx, lz]) => {
    const pot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.105, 10, 8)), brassMat);
    pot.position.set(lx, 0.44, lz);
    snanGroup.add(pot);
    const neck = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.055, 0.068, 0.08, 8)), brassMat);
    neck.position.set(lx, 0.54, lz);
    snanGroup.add(neck);
  });

  // Stone resting bench along eastern rim of Snan Kund
  const skBench = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.46, 2.5)), stoneMat);
  skBench.position.set(skW * 0.5 + 1.15, 0.23, 0.2);
  skBench.castShadow = true;
  skBench.receiveShadow = true;
  snanGroup.add(skBench);

  // 5 Peaceful Pilgrim Visitors gathered calmly around Snan Kund steps & rim
  const snanVisitors: GatheringPilgrimRef[] = [];
  const visitorSpecs: Array<{
    x: number;
    z: number;
    y: number;
    rotY: number;
    garmentColor: string;
    shawlColor: string;
    skinColor: string;
    seated: boolean;
    hasBun?: boolean;
  }> = [
    // Seated calmly on northern stone ghat rim looking south over the calm water
    {
      x: -1.4,
      z: -skD * 0.5 - 0.15,
      y: 0.34,
      rotY: 0,
      garmentColor: '#e4d8c0',
      shawlColor: '#c97834',
      skinColor: '#c89670',
      seated: true,
    },
    // Seated calmly on eastern stone bench looking west toward the water
    {
      x: skW * 0.5 + 1.05,
      z: 0.4,
      y: 0.44,
      rotY: -Math.PI * 0.5,
      garmentColor: '#a6413b',
      shawlColor: '#e3b960',
      skinColor: '#cf9e79',
      seated: true,
      hasBun: true,
    },
    // Standing peacefully on western riverside ghat edge gazing over the water
    {
      x: -skW * 0.5 - 0.85,
      z: -1.2,
      y: 0.08,
      rotY: Math.PI * 0.48,
      garmentColor: '#d9ccb2',
      shawlColor: '#566d7e',
      skinColor: '#c08c68',
      seated: false,
    },
    // Standing peacefully on southern rim
    {
      x: 1.6,
      z: skD * 0.5 + 0.85,
      y: 0.08,
      rotY: Math.PI * 0.96,
      garmentColor: '#c46c36',
      shawlColor: '#eedcb8',
      skinColor: '#cc9771',
      seated: false,
      hasBun: true,
    },
    // Standing peacefully on north-east rim
    {
      x: 2.3,
      z: -skD * 0.5 - 0.82,
      y: 0.08,
      rotY: -0.18,
      garmentColor: '#6f7c61',
      shawlColor: '#e6d8be',
      skinColor: '#c5926c',
      seated: false,
    },
  ];

  visitorSpecs.forEach((vs, idx) => {
    const built = buildStandingOrSeatedSnanVisitor(trackMat, sharedNpcAssets, vs);
    built.group.position.set(vs.x, vs.y, vs.z);
    built.group.rotation.y = vs.rotY;
    built.ref.phase = idx * 1.3;
    snanGroup.add(built.group);
    snanVisitors.push(built.ref);
  });

  // Low collider preventing player from walking directly into Snan Kund water (walkable promenade all around!)
  collisions.addBoxCenter(
    SNAN_KUND_POS.x,
    SNAN_KUND_POS.z,
    skW + skCurbThick * 1.8,
    skD + skCurbThick * 1.8,
    0.4,
    false
  );
  // Collider for eastern stone resting bench & seated devotee beside Snan Kund
  collisions.addBoxCenter(
    SNAN_KUND_POS.x + skW * 0.5 + 1.15,
    SNAN_KUND_POS.z + 0.2,
    0.95,
    2.6,
    0.6,
    false
  );

  // Quality state for smooth mobile / low-tier performance
  let activeQuality: ResolvedQuality = 'balanced';
  let activeSmokeCount = smokeWisps.length;
  let waveFrameCounter = 0;

  const setQuality = (quality: ResolvedQuality) => {
    activeQuality = quality;
    activeSmokeCount = quality === 'low' ? 6 : quality === 'balanced' ? 10 : smokeWisps.length;
    for (let i = 0; i < smokeWisps.length; i++) {
      smokeWisps[i].mesh.visible = i < activeSmokeCount;
    }
  };

  const setShadows = (enabled: boolean) => {
    group.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.isMesh && m.castShadow !== undefined) {
        // Keep water planes, lotus pads, smoke, and flames shadowless; toggle structural/NPC meshes
        if (
          m !== bkWaterMesh &&
          m !== skWaterMesh &&
          m !== bkTrickleMesh &&
          !skShimmers.includes(m) &&
          !lampOrbs.includes(m)
        ) {
          m.castShadow = enabled && m.receiveShadow !== false;
        }
      }
    });
  };

  // =========================================================================
  // PER-FRAME ANIMATION LOOP (ZERO ALLOCATIONS)
  // =========================================================================
  const update = (
    dt: number,
    elapsed: number,
    timeOfDay: TimeOfDay,
    _weather: WeatherType,
    season: SeasonType,
    focusPos?: THREE.Vector3
  ) => {
    const flowMul = season === 'monsoon' ? 1.4 : season === 'winter' ? 0.78 : 1.0;
    const isLow = activeQuality === 'low';
    waveFrameCounter = (waveFrameCounter + 1) % 6;
    const fx = focusPos ? focusPos.x : 0;
    const fz = focusPos ? focusPos.z : 0;

    // 1. Kamal Kund lotus flowers & lily pads bobbing gently on water ripples
    const distKamalSq = focusPos
      ? (fx - KAMAL_KUND_POS.x) * (fx - KAMAL_KUND_POS.x) +
        (fz - KAMAL_KUND_POS.z) * (fz - KAMAL_KUND_POS.z)
      : 0;
    const lotusMaxDist = isLow ? 30 : 45;
    if (!focusPos || distKamalSq <= lotusMaxDist * lotusMaxDist || waveFrameCounter === 0) {
      for (let i = 0; i < floatingLotuses.length; i++) {
        const fl = floatingLotuses[i];
        const bob = Math.sin(elapsed * 1.85 + fl.phase) * fl.bobAmp;
        fl.group.position.y = fl.baseY + bob;
        fl.group.rotation.z = Math.sin(elapsed * 1.2 + fl.phase) * 0.035;
        fl.group.rotation.x = Math.cos(elapsed * 1.05 + fl.phase) * 0.03;
      }
    }

    // 2. Havan Kund flickering flame, controlled warm glow & rising smoke wisps
    const distHavanSq = focusPos
      ? (fx - HAVAN_KUND_POS.x) * (fx - HAVAN_KUND_POS.x) +
        (fz - HAVAN_KUND_POS.z) * (fz - HAVAN_KUND_POS.z)
      : 0;
    const havanNearDist = isLow ? 32 : 48;
    const havanNear = !focusPos || distHavanSq <= havanNearDist * havanNearDist;

    const flamePulse =
      1.0 +
      Math.sin(elapsed * 9.5) * 0.09 +
      Math.sin(elapsed * 15.2 + 0.8) * 0.05;
    if (havanNear || waveFrameCounter === 1) {
      for (let i = 0; i < flameMeshes.length; i++) {
        const fm = flameMeshes[i];
        const sY =
          fm.baseScaleY *
          (0.88 + Math.sin(elapsed * 8.4 + fm.phase) * 0.14 + Math.cos(elapsed * 13.1 + fm.phase) * 0.07);
        const sXZ = 0.92 + Math.cos(elapsed * 7.6 + fm.phase) * 0.09;
        fm.mesh.scale.set(sXZ, sY, sXZ);
        fm.mesh.rotation.z = Math.sin(elapsed * 5.2 + fm.phase) * 0.09;
      }

      // Keep Havan firelight warm & controlled across all times of day (never white blowout)
      const baseFireLight =
        timeOfDay === 'night' ? 1.55 : timeOfDay === 'evening' ? 1.45 : 1.15;
      havanLight.intensity = baseFireLight * flamePulse;
      emberMat.emissiveIntensity = 0.88 + Math.sin(elapsed * 4.2) * 0.18;
    }

    // Distance-cull rising smoke wisps when far from Havan Kund for smooth FPS
    const smokeCullDist = isLow ? 34 : 52;
    const showSmoke = !focusPos || distHavanSq <= smokeCullDist * smokeCullDist;
    if (!showSmoke) {
      for (let i = 0; i < smokeWisps.length; i++) {
        if (smokeWisps[i].mesh.visible) smokeWisps[i].mesh.visible = false;
      }
    } else if (!isLow || (waveFrameCounter & 1) === 0) {
      const smokeDt = isLow ? dt * 2 : dt;
      for (let i = 0; i < activeSmokeCount; i++) {
        const w = smokeWisps[i];
        if (!w.mesh.visible) w.mesh.visible = true;
        w.age += smokeDt;
        if (w.age >= w.life) {
          w.age -= w.life;
        }
        const t = w.age / w.life; // 0..1
        const y = vediY + 0.72 + w.age * w.riseSpeed;
        const swayX = Math.sin(elapsed * 0.95 + i * 1.1) * 0.14 * t;
        const swayZ = Math.cos(elapsed * 0.85 + i * 0.9) * 0.12 * t;
        w.mesh.position.set(w.seedX + w.driftX * w.age + swayX, y, w.seedZ + w.driftZ * w.age + swayZ);
        const sc = w.baseScale * (0.65 + t * 1.55);
        w.mesh.scale.set(sc, sc, sc);
        w.mesh.rotation.y = elapsed * 0.25 + i * 0.7;
        // Smooth bell-curve fade in & dissolve out (subtle, never harsh)
        const alphaEnv = Math.sin(t * Math.PI);
        w.mat.opacity = 0.19 * alphaEnv * (timeOfDay === 'night' ? 0.65 : 1.0);
      }
    }

    // 3. Seated Havan ritual NPCs — calm breathing, chief priest offering ahuti with wooden ladle
    const npcNearDist = isLow ? 28 : 42;
    if (!focusPos || distHavanSq <= npcNearDist * npcNearDist || waveFrameCounter === 2) {
      for (let i = 0; i < seatedRitualNpcs.length; i++) {
        const npc = seatedRitualNpcs[i];
        const breath = Math.sin(elapsed * 1.6 + npc.phase);
        npc.torso.rotation.x = 0.05 + breath * 0.025;
        npc.head.rotation.x = 0.12 + Math.sin(elapsed * 1.2 + npc.phase) * 0.04;

        if (npc.isChiefPriest) {
          // Periodic serene ahuti offering reach toward the sacred fire every ~4.5 seconds
          const offerWave = Math.max(0, Math.sin(elapsed * 1.35));
          const offerEase = offerWave * offerWave;
          npc.rightArm.rotation.x = -0.06 - offerEase * 0.34;
          npc.torso.rotation.x += offerEase * 0.08;
          npc.leftArm.rotation.x = breath * 0.03;
        } else {
          // Devotees perform gentle rhythmic pranam & ahuti gestures
          const devWave = Math.max(0, Math.sin(elapsed * 1.1 + npc.phase));
          npc.rightArm.rotation.x = -0.04 - devWave * 0.14;
          npc.leftArm.rotation.x = -0.04 - devWave * 0.1;
        }
      }
    }

    // 4. Riverside Bramhkund water ripples & spring trickle flow
    const distBramhSq = focusPos
      ? (fx - RIVERSIDE_BRAMHKUND_POS.x) * (fx - RIVERSIDE_BRAMHKUND_POS.x) +
        (fz - RIVERSIDE_BRAMHKUND_POS.z) * (fz - RIVERSIDE_BRAMHKUND_POS.z)
      : 0;
    const riverNearDist = isLow ? 42 : 60;
    if (!focusPos || distBramhSq <= riverNearDist * riverNearDist) {
      bkWaterTex.offset.x = (bkWaterTex.offset.x + dt * 0.022 * flowMul) % 1;
      bkWaterTex.offset.y = (bkWaterTex.offset.y + dt * 0.035 * flowMul) % 1;
      bkWaterBump.offset.x = (bkWaterBump.offset.x - dt * 0.018 * flowMul) % 1;
      bkWaterBump.offset.y = (bkWaterBump.offset.y + dt * 0.032 * flowMul) % 1;
      bkStreamTex.offset.y = (bkStreamTex.offset.y - dt * 1.6 * flowMul) % 1;
      bkWaterMat.emissiveIntensity =
        timeOfDay === 'night' ? 0.24 : timeOfDay === 'evening' ? 0.18 : 0.1;
    }

    // 5. Large Stepped Snan Kund water ripples, warm reflections & gathered visitors
    const distSnanSq = focusPos
      ? (fx - SNAN_KUND_POS.x) * (fx - SNAN_KUND_POS.x) +
        (fz - SNAN_KUND_POS.z) * (fz - SNAN_KUND_POS.z)
      : 0;
    const snanWaveDist = isLow ? 34 : 48;
    const snanNear = !focusPos || distSnanSq <= snanWaveDist * snanWaveDist;

    if (snanNear) {
      skWaterTex.offset.x = (skWaterTex.offset.x + dt * 0.018 * flowMul) % 1;
      skWaterTex.offset.y = (skWaterTex.offset.y - dt * 0.026 * flowMul) % 1;
      skWaterBump.offset.x = (skWaterBump.offset.x + dt * 0.02 * flowMul) % 1;
      skWaterBump.offset.y = (skWaterBump.offset.y + dt * 0.024 * flowMul) % 1;

      if (activeQuality === 'high' || (waveFrameCounter & 1) === 0) {
        for (let i = 0; i < skPosAttr.count; i++) {
          const x = skBaseXZ[i * 2];
          const z = skBaseXZ[i * 2 + 1];
          const wave =
            Math.sin(x * 1.4 + elapsed * 1.8 * flowMul) * 0.012 +
            Math.cos(z * 1.6 - elapsed * 1.5 * flowMul) * 0.01;
          skPosAttr.setY(i, wave);
        }
        skPosAttr.needsUpdate = true;
      }

      const nightWarmth = timeOfDay === 'night' ? 0.34 : timeOfDay === 'evening' ? 0.26 : 0.12;
      skWaterMat.emissiveIntensity = timeOfDay === 'night' ? 0.26 : timeOfDay === 'evening' ? 0.18 : 0.1;
      skShimmerMat.opacity = nightWarmth * (0.86 + Math.sin(elapsed * 4.4) * 0.14);
      for (let i = 0; i < skShimmers.length; i++) {
        const s = 0.88 + Math.sin(elapsed * 2.1 + i * 1.2) * 0.14;
        skShimmers[i].scale.set(s, 1, s);
      }

      const orbVisible = timeOfDay === 'evening' || timeOfDay === 'night';
      lampOrbMat.opacity = orbVisible ? 0.84 + Math.sin(elapsed * 5.2) * 0.1 : 0.28;
      for (let i = 0; i < lampOrbs.length; i++) {
        lampOrbs[i].scale.setScalar(orbVisible ? 1.0 + Math.sin(elapsed * 5.5 + i) * 0.08 : 0.8);
      }
    }

    const snanVisitorDist = isLow ? 28 : 42;
    if (!focusPos || distSnanSq <= snanVisitorDist * snanVisitorDist || waveFrameCounter === 3) {
      for (let i = 0; i < snanVisitors.length; i++) {
        const v = snanVisitors[i];
        const breath = Math.sin(elapsed * 1.45 + v.phase);
        v.bodyPivot.position.y = breath * 0.008;
        v.head.rotation.y = Math.sin(elapsed * 0.55 + v.phase) * 0.18;
        v.head.rotation.x = 0.08 + Math.sin(elapsed * 0.9 + v.phase) * 0.03;
        v.rightArm.rotation.x = Math.sin(elapsed * 0.9 + v.phase) * 0.04;
      }
    }
  };

  const dispose = () => {
    group.parent?.remove(group);
    ownedGeos.forEach((g) => g.dispose());
    ownedMats.forEach((m) => m.dispose());
    ownedTextures.forEach((t) => t.dispose());
  };

  return { group, update, setShadows, setQuality, dispose };
}
