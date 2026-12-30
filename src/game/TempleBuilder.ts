import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CollisionSystem } from './CollisionSystem';
import { ProceduralTextureSet } from './ProceduralTextures';
import { createPrng } from './prng';
import { DISCOVERY_POINTS } from '../data/discoveries';
import { SeasonType, TimeOfDay } from '../data/types';

export interface CutawayAnchor {
  id: string;
  en: string;
  hi: string;
  descEn: string;
  descHi: string;
  worldPos: THREE.Vector3;
}

export interface TempleWorldHandles {
  group: THREE.Group;
  shrinePositions: Array<{ x: number; z: number; size: number }>;
  cutawayAnchors: CutawayAnchor[];
  setCutawayMode: (active: boolean) => void;
  ringBells: (impulse?: number, zone?: 'all' | 'mandapa' | 'south-gate') => void;
  releaseKundDiya: (fromPos?: THREE.Vector3) => number;
  getKundDiyaCount: () => number;
  update: (
    elapsed: number,
    dt: number,
    timeOfDay: TimeOfDay,
    season?: SeasonType,
    playerPos?: THREE.Vector3,
    playerSpeed?: number,
    onWalkUnderBell?: () => void,
    focusPos?: THREE.Vector3
  ) => void;
  setShadows: (enabled: boolean) => void;
}

/**
 * Helper: builds a multi-ribbed Nagara amalaka geometry (fluted disc stone crown).
 */
function createRibbedAmalakaGeometry(radius: number, height: number, ribs = 16): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = [];
  // Central flattened disc core
  const core = new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, height * 0.85, 16);
  parts.push(core);

  // Fluted radial ribs around circumference
  const ribGeoBase = new THREE.SphereGeometry(radius * 0.24, 6, 6);
  ribGeoBase.scale(0.8, (height * 0.52) / (radius * 0.24), 1.0);
  for (let i = 0; i < ribs; i++) {
    const angle = (i / ribs) * Math.PI * 2;
    const g = ribGeoBase.clone();
    g.rotateY(-angle);
    g.translate(Math.cos(angle) * radius * 0.86, 0, Math.sin(angle) * radius * 0.86);
    parts.push(g);
  }
  ribGeoBase.dispose();

  const merged = mergeGeometries(parts, false);
  parts.forEach((p) => p.dispose());
  return merged;
}

/**
 * Helper: builds an ornate lathe-turned brass Kalasha finial (pot, collar, lotus neck, spire).
 */
function createKalashaGeometry(scale = 1): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.24 * scale, 0.03 * scale),
    new THREE.Vector2(0.16 * scale, 0.14 * scale),
    new THREE.Vector2(0.29 * scale, 0.34 * scale),
    new THREE.Vector2(0.26 * scale, 0.48 * scale),
    new THREE.Vector2(0.11 * scale, 0.56 * scale),
    new THREE.Vector2(0.17 * scale, 0.68 * scale),
    new THREE.Vector2(0.06 * scale, 0.84 * scale),
    new THREE.Vector2(0.0, 1.02 * scale),
  ];
  return new THREE.LatheGeometry(pts, 14);
}

/**
 * Helper: builds a sculpted Nagara chaitya-arch (gavaksh) stone relief accent for shikhara faces.
 */
function buildChaityaRelief(
  width: number,
  trimStoneMat: THREE.Material,
  darkRecessMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const r = width * 0.42;

  // Horseshoe / trefoil stone arch frame
  const outerArch = new THREE.Mesh(
    new THREE.TorusGeometry(r, r * 0.22, 6, 14, Math.PI * 1.18),
    trimStoneMat
  );
  outerArch.rotation.z = -Math.PI * 0.09;
  g.add(outerArch);

  // Dark carved recessed medallion niche
  const recess = new THREE.Mesh(new THREE.CircleGeometry(r * 0.72, 12), darkRecessMat);
  recess.position.z = -0.02;
  g.add(recess);

  // Crown finial crest & flanking lotus ears
  const crest = new THREE.Mesh(new THREE.ConeGeometry(r * 0.34, r * 0.58, 4), trimStoneMat);
  crest.rotation.y = Math.PI / 4;
  crest.position.set(0, r * 1.24, 0.02);
  g.add(crest);

  const sill = new THREE.Mesh(new THREE.BoxGeometry(width * 0.92, r * 0.26, r * 0.36), trimStoneMat);
  sill.position.set(0, -r * 0.34, 0.02);
  g.add(sill);

  return g;
}

/**
 * Builds a single Nagara Shikhara tower with stepped horizontal stone courses (bhumi divisions),
 * deeply recessed horizontal shadow grooves, multi-step vertical ratha projections,
 * sculpted chaitya-arch (gavaksh) reliefs, griva neck, and prominent ribbed amalaka.
 */
function buildNagaraShikharaGroup(
  baseWidth: number,
  towerHeight: number,
  tiers: number,
  stoneMat: THREE.Material,
  trimStoneMat: THREE.Material,
  darkRecessMat: THREE.Material,
  includeBaseSanctum: boolean
): { group: THREE.Group; topY: number; topRadius: number } {
  const group = new THREE.Group();
  let y = 0;

  if (includeBaseSanctum) {
    // Stepped Jagati Plinth (3 sculpted base moldings)
    const plinth1 = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth * 1.28, 0.34, baseWidth * 1.28),
      trimStoneMat
    );
    plinth1.position.y = 0.17;
    plinth1.castShadow = true;
    plinth1.receiveShadow = true;
    group.add(plinth1);

    const plinthGroove = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth * 1.16, 0.1, baseWidth * 1.16),
      darkRecessMat
    );
    plinthGroove.position.y = 0.39;
    group.add(plinthGroove);

    const plinth2 = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth * 1.14, 0.28, baseWidth * 1.14),
      stoneMat
    );
    plinth2.position.y = 0.56;
    plinth2.castShadow = true;
    plinth2.receiveShadow = true;
    group.add(plinth2);

    // Lower Jangha wall with multi-step vertical ratha projections (bhadra + pratiratha)
    const wallH = baseWidth * 0.66;
    const wallBaseY = 0.7;
    const wallCore = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth * 0.94, wallH, baseWidth * 0.94),
      stoneMat
    );
    wallCore.position.y = wallBaseY + wallH * 0.5;
    wallCore.castShadow = true;
    wallCore.receiveShadow = true;
    group.add(wallCore);

    // Intermediate pratiratha offsets
    const pratiX = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth * 1.0, wallH * 0.96, baseWidth * 0.72),
      stoneMat
    );
    pratiX.position.y = wallBaseY + wallH * 0.5;
    group.add(pratiX);

    const pratiZ = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth * 0.72, wallH * 0.96, baseWidth * 1.0),
      stoneMat
    );
    pratiZ.position.y = wallBaseY + wallH * 0.5;
    group.add(pratiZ);

    // Central projecting bhadra offsets
    const rathaX = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth * 1.08, wallH * 0.95, baseWidth * 0.44),
      trimStoneMat
    );
    rathaX.position.y = wallBaseY + wallH * 0.5;
    rathaX.castShadow = true;
    group.add(rathaX);

    const rathaZ = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth * 0.44, wallH * 0.95, baseWidth * 1.08),
      trimStoneMat
    );
    rathaZ.position.y = wallBaseY + wallH * 0.5;
    rathaZ.castShadow = true;
    group.add(rathaZ);

    // Recessed horizontal stringcourse molding across mid-wall
    const midGroove = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth * 1.02, 0.1, baseWidth * 1.02),
      darkRecessMat
    );
    midGroove.position.y = wallBaseY + wallH * 0.58;
    group.add(midGroove);

    // Front recessed doorway alcove facing South (+Z)
    const doorFrame = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth * 0.38, wallH * 0.74, 0.38),
      trimStoneMat
    );
    doorFrame.position.set(0, wallBaseY + wallH * 0.37, baseWidth * 0.54);
    group.add(doorFrame);

    const doorVoid = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth * 0.24, wallH * 0.58, 0.22),
      darkRecessMat
    );
    doorVoid.position.set(0, wallBaseY + wallH * 0.29, baseWidth * 0.65);
    group.add(doorVoid);

    // Deep layered Varandika cornice moldings + shadow recess
    const corniceGroove = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth * 1.04, 0.12, baseWidth * 1.04),
      darkRecessMat
    );
    corniceGroove.position.y = wallBaseY + wallH + 0.06;
    group.add(corniceGroove);

    const cornice = new THREE.Mesh(
      new THREE.BoxGeometry(baseWidth * 1.14, 0.24, baseWidth * 1.14),
      trimStoneMat
    );
    cornice.position.y = wallBaseY + wallH + 0.22;
    cornice.castShadow = true;
    group.add(cornice);

    y = wallBaseY + wallH + 0.34;
  }

  // Curvilinear stacked horizontal stone courses (bhumi divisions) with deep shadow grooves & ratha ribs
  const tierH = towerHeight / tiers;
  let lastW = baseWidth;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    // Authentic Nagara Rekha-Prasada parabolic inward taper
    const curve = 1 - Math.pow(t, 1.46) * 0.62;
    const w = baseWidth * curve;
    lastW = w;
    const isBhumiRing = i % 2 === 0;
    const isBhumiCorner = i > 0 && i % 3 === 0;

    // Deep recessed horizontal shadow groove between stone courses
    const groove = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.88, tierH * 0.2, w * 0.88),
      darkRecessMat
    );
    groove.position.y = y + tierH * 0.1;
    group.add(groove);

    // Core horizontal stone course slab
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.94, tierH * 0.8, w * 0.94),
      isBhumiRing ? stoneMat : trimStoneMat
    );
    slab.position.y = y + tierH * 0.6;
    slab.castShadow = true;
    slab.receiveShadow = true;
    group.add(slab);

    // Intermediate vertical pratiratha step
    const stepX = new THREE.Mesh(
      new THREE.BoxGeometry(w * 1.01, tierH * 0.78, w * 0.68),
      stoneMat
    );
    stepX.position.y = y + tierH * 0.6;
    group.add(stepX);

    const stepZ = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.68, tierH * 0.78, w * 1.01),
      stoneMat
    );
    stepZ.position.y = y + tierH * 0.6;
    group.add(stepZ);

    // Prominent central bhadra vertical ratha projection on all 4 cardinal faces
    const bhadraX = new THREE.Mesh(
      new THREE.BoxGeometry(w * 1.08, tierH * 0.76, w * 0.38),
      trimStoneMat
    );
    bhadraX.position.y = y + tierH * 0.6;
    bhadraX.castShadow = true;
    group.add(bhadraX);

    const bhadraZ = new THREE.Mesh(
      new THREE.BoxGeometry(w * 0.38, tierH * 0.76, w * 1.08),
      trimStoneMat
    );
    bhadraZ.position.y = y + tierH * 0.6;
    bhadraZ.castShadow = true;
    group.add(bhadraZ);

    // Corner bhumi-amalaka notched stone discs marking major bhumi divisions
    if (isBhumiCorner) {
      const cOff = w * 0.47;
      [
        [-cOff, -cOff],
        [cOff, -cOff],
        [-cOff, cOff],
        [cOff, cOff],
      ].forEach(([cx, cz]) => {
        const cornerDisc = new THREE.Mesh(
          new THREE.CylinderGeometry(w * 0.085, w * 0.085, tierH * 0.56, 8),
          trimStoneMat
        );
        cornerDisc.position.set(cx, y + tierH * 0.6, cz);
        group.add(cornerDisc);
      });
    }

    // Sculpted chaitya-arch (gavaksh) stone reliefs on lower, mid, and upper cardinal faces
    if (i === 1 || i === Math.floor(tiers * 0.45) || i === Math.floor(tiers * 0.75)) {
      const reliefW = w * 0.32;
      const faceDist = w * 0.555;
      const reliefY = y + tierH * 0.58;
      const cardinals: Array<[number, number, number]> = [
        [0, faceDist, 0],
        [0, -faceDist, Math.PI],
        [faceDist, 0, Math.PI / 2],
        [-faceDist, 0, -Math.PI / 2],
      ];
      cardinals.forEach(([rx, rz, rot]) => {
        const gavaksh = buildChaityaRelief(reliefW, trimStoneMat, darkRecessMat);
        gavaksh.position.set(rx, reliefY, rz);
        gavaksh.rotation.y = rot;
        group.add(gavaksh);
      });
    }

    y += tierH;
  }

  // Prominent sculpted Sukanasa / Chaitya-arch gable on the South face of lower shikhara
  if (includeBaseSanctum) {
    const sukanasaY = baseWidth * 0.66 + 1.55;
    const gable = new THREE.Mesh(
      new THREE.ConeGeometry(baseWidth * 0.28, baseWidth * 0.54, 4),
      trimStoneMat
    );
    gable.rotation.y = Math.PI / 4;
    gable.position.set(0, sukanasaY, baseWidth * 0.5);
    gable.castShadow = true;
    group.add(gable);

    const sukanasaArch = buildChaityaRelief(baseWidth * 0.36, trimStoneMat, darkRecessMat);
    sukanasaArch.position.set(0, sukanasaY - 0.06, baseWidth * 0.64);
    group.add(sukanasaArch);
  }

  // Griva (constricted neck with recessed shadow collar)
  const grivaH = Math.max(0.36, lastW * 0.24);
  const grivaCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(lastW * 0.34, lastW * 0.42, grivaH, 12),
    darkRecessMat
  );
  grivaCollar.position.y = y + grivaH * 0.5;
  group.add(grivaCollar);

  const griva = new THREE.Mesh(
    new THREE.CylinderGeometry(lastW * 0.38, lastW * 0.45, grivaH * 0.65, 12),
    trimStoneMat
  );
  griva.position.y = y + grivaH * 0.5;
  group.add(griva);
  y += grivaH;

  // Prominent deeply ribbed Amalaka stone crown disc
  const amalakaRadius = lastW * 0.62;
  const amalakaH = Math.max(0.52, lastW * 0.34);
  const amalakaGeo = createRibbedAmalakaGeometry(amalakaRadius, amalakaH, 18);
  const amalaka = new THREE.Mesh(amalakaGeo, trimStoneMat);
  amalaka.position.y = y + amalakaH * 0.5;
  amalaka.castShadow = true;
  group.add(amalaka);
  y += amalakaH;

  // Small stepped Chandrika cap slab atop Amalaka
  const chandrika = new THREE.Mesh(
    new THREE.CylinderGeometry(amalakaRadius * 0.42, amalakaRadius * 0.58, 0.16, 12),
    trimStoneMat
  );
  chandrika.position.y = y + 0.08;
  group.add(chandrika);
  y += 0.16;

  return { group, topY: y, topRadius: amalakaRadius };
}

/**
 * Builds a photo-inspired sculpted stone Dvarapala (temple doorway guardian) statue
 * on a stepped plinth with arched Prabhavali back-stele, traditional Trishul/Gada staff
 * in the outer hand, blessing palm in the inner hand, Kiritamukuta crown, and marigold garland.
 */
function buildGuardianStatue(
  stoneMat: THREE.Material,
  trimMat: THREE.Material,
  marigoldMat: THREE.Material,
  goldFlowerMat: THREE.Material,
  brassMat: THREE.Material,
  side: -1 | 1 = -1
): THREE.Group {
  const g = new THREE.Group();

  // Two-tier carved Nagara stone pedestal with recessed chamfered molding
  const ped1 = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.3, 1.02), trimMat);
  ped1.position.y = 0.15;
  ped1.castShadow = true;
  ped1.receiveShadow = true;
  g.add(ped1);

  const ped2 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.22, 0.82), stoneMat);
  ped2.position.y = 0.41;
  ped2.castShadow = true;
  g.add(ped2);

  // Sculpted lotus foot-plinth
  const lotusBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.37, 0.1, 14), trimMat);
  lotusBase.position.y = 0.56;
  g.add(lotusBase);

  // Carved stone horseshoe Prabhavali back-stele with outer halo arch
  const stele = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.46, 1.62, 12, 1, false, 0, Math.PI),
    trimMat
  );
  stele.rotation.y = -Math.PI / 2;
  stele.position.set(0, 1.4, -0.15);
  stele.castShadow = true;
  g.add(stele);

  const steleHalo = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.042, 8, 18, Math.PI), trimMat);
  steleHalo.position.set(0, 1.98, -0.1);
  g.add(steleHalo);

  // Sculpted lower legs & pleated ceremonial dhoti with central drape fold
  const lowerBody = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.27, 0.72, 12), stoneMat);
  lowerBody.scale.set(1.08, 1.0, 0.84);
  lowerBody.position.y = 0.96;
  lowerBody.castShadow = true;
  g.add(lowerBody);

  const centralPleat = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.66, 0.08), trimMat);
  centralPleat.position.set(0, 0.94, 0.21);
  g.add(centralPleat);

  // Carved stone waist sash (katisutra)
  const waistSash = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 8, 14), trimMat);
  waistSash.rotation.x = Math.PI / 2;
  waistSash.position.y = 1.31;
  g.add(waistSash);

  // Broad sculpted anatomical torso + diagonal sacred thread (yajnopavita)
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.52, 12), stoneMat);
  torso.scale.set(1.08, 1.0, 0.78);
  torso.position.y = 1.56;
  torso.castShadow = true;
  g.add(torso);

  const chestCollar = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 7, 14), trimMat);
  chestCollar.rotation.x = Math.PI / 2.2;
  chestCollar.position.set(0, 1.76, 0.05);
  g.add(chestCollar);

  // Rounded stone shoulders
  [-0.25, 0.25].forEach((sx) => {
    const sh = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), stoneMat);
    sh.position.set(sx, 1.74, 0.0);
    g.add(sh);
  });

  // Outer arm holding traditional sculpted stone/brass Trishul / Gada staff resting on pedestal
  const outerX = side * 0.26;
  const innerX = -side * 0.24;

  const outerUpperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.24, 5, 8), stoneMat);
  outerUpperArm.position.set(outerX, 1.58, 0.03);
  outerUpperArm.rotation.z = side * -0.18;
  g.add(outerUpperArm);

  const outerForearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.052, 0.24, 5, 8), stoneMat);
  outerForearm.position.set(outerX + side * 0.06, 1.39, 0.14);
  outerForearm.rotation.x = -0.78;
  g.add(outerForearm);

  // Tall traditional guardian Trishul / ceremonial staff held vertically in outer hand
  const staffX = outerX + side * 0.1;
  const staffShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.74, 8), brassMat);
  staffShaft.position.set(staffX, 1.4, 0.21);
  staffShaft.castShadow = true;
  g.add(staffShaft);

  const staffSpike = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.22, 7), brassMat);
  staffSpike.position.set(staffX, 2.36, 0.21);
  g.add(staffSpike);

  [-1, 1].forEach((ps) => {
    const prongCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(staffX, 2.1, 0.21),
      new THREE.Vector3(staffX + ps * 0.13, 2.14, 0.21),
      new THREE.Vector3(staffX + ps * 0.12, 2.34, 0.21)
    );
    const prong = new THREE.Mesh(new THREE.TubeGeometry(prongCurve, 10, 0.015, 6, false), brassMat);
    g.add(prong);
  });

  // Inner arm raised gracefully in welcoming Abhaya / peaceful blessing gesture
  const innerUpperArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.058, 0.24, 5, 8), stoneMat);
  innerUpperArm.position.set(innerX, 1.58, 0.04);
  innerUpperArm.rotation.z = side * 0.22;
  g.add(innerUpperArm);

  const innerForearm = new THREE.Mesh(new THREE.CapsuleGeometry(0.05, 0.22, 5, 8), stoneMat);
  innerForearm.position.set(innerX - side * 0.04, 1.52, 0.18);
  innerForearm.rotation.x = -1.25;
  innerForearm.rotation.z = side * -0.25;
  g.add(innerForearm);

  const blessingPalm = new THREE.Mesh(new THREE.BoxGeometry(0.075, 0.11, 0.03), trimMat);
  blessingPalm.position.set(innerX - side * 0.04, 1.58, 0.27);
  g.add(blessingPalm);

  // Lush draped orange & gold marigold garland curving warmly across chest & shoulders
  const beadGeo = new THREE.DodecahedronGeometry(0.048, 0);
  const garlandPts = 15;
  for (let i = 0; i < garlandPts; i++) {
    const t = i / (garlandPts - 1);
    const angle = (t - 0.5) * Math.PI;
    const gx = Math.sin(angle) * 0.22;
    const gy = 1.76 - Math.cos(angle) * 0.44;
    const gz = 0.16 + Math.cos(angle) * 0.09;
    const blossom = new THREE.Mesh(beadGeo, i % 3 === 1 ? goldFlowerMat : marigoldMat);
    blossom.position.set(gx, gy, gz);
    g.add(blossom);
  }

  // Sculpted stone head, ear ornaments (kundala) & tiered Kiritamukuta crown
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.09, 0.1, 10), stoneMat);
  neck.position.y = 1.84;
  g.add(neck);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.155, 14, 12), stoneMat);
  head.scale.set(0.95, 1.08, 0.96);
  head.position.y = 1.98;
  g.add(head);

  [-0.15, 0.15].forEach((ex) => {
    const kundala = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.012, 6, 10), trimMat);
    kundala.rotation.y = Math.PI / 2;
    kundala.position.set(ex, 1.94, 0.02);
    g.add(kundala);
  });

  const crownBase = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.15, 0.12, 10), trimMat);
  crownBase.position.y = 2.14;
  g.add(crownBase);

  const crownTier = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.24, 10), trimMat);
  crownTier.position.y = 2.31;
  g.add(crownTier);

  const crownTip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), trimMat);
  crownTip.position.y = 2.44;
  g.add(crownTip);

  return g;
}

/**
 * Builds a serene carved stone Nandi statue (recumbent sacred bull approximation)
 * seated on a stepped Nagara plinth facing the main temple entrance.
 */
function buildNandiStatue(
  stoneMat: THREE.Material,
  trimMat: THREE.Material,
  marigoldMat: THREE.Material,
  goldFlowerMat: THREE.Material,
  brassMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();

  // Stepped carved stone plinth (2 tiers)
  const p1 = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.28, 1.98), trimMat);
  p1.position.y = 0.14;
  p1.castShadow = true;
  p1.receiveShadow = true;
  g.add(p1);

  const p2 = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.22, 1.72), stoneMat);
  p2.position.y = 0.39;
  p2.castShadow = true;
  p2.receiveShadow = true;
  g.add(p2);

  // Recumbent sculpted bull body (faces local +Z; caller rotates Y = Math.PI to face North toward Mandapa)
  const baseY = 0.5;
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.72, 8, 14), stoneMat);
  body.rotation.x = Math.PI / 2;
  body.scale.set(1.06, 1.0, 0.92);
  body.position.set(0, baseY + 0.32, -0.06);
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Sacred raised shoulder hump
  const hump = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), stoneMat);
  hump.scale.set(0.82, 1.08, 1.05);
  hump.position.set(0, baseY + 0.62, 0.18);
  hump.castShadow = true;
  g.add(hump);

  // Folded serene forelegs & tucked hind legs
  [-0.31, 0.31].forEach((lx) => {
    const foreLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.095, 0.38, 6, 8), trimMat);
    foreLeg.rotation.x = Math.PI / 2;
    foreLeg.position.set(lx, baseY + 0.12, 0.32);
    g.add(foreLeg);

    const hindLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.42, 6, 8), trimMat);
    hindLeg.rotation.x = Math.PI / 2;
    hindLeg.position.set(lx * 1.06, baseY + 0.13, -0.34);
    g.add(hindLeg);
  });

  // Neck & calm uplifted head facing forward (+Z)
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.25, 0.38, 10), stoneMat);
  neck.rotation.x = 0.42;
  neck.position.set(0, baseY + 0.52, 0.48);
  neck.castShadow = true;
  g.add(neck);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.25, 0.44), stoneMat);
  head.position.set(0, baseY + 0.64, 0.68);
  head.rotation.x = 0.12;
  head.castShadow = true;
  g.add(head);

  const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 8), trimMat);
  snout.rotation.x = Math.PI / 2;
  snout.position.set(0, baseY + 0.59, 0.89);
  g.add(snout);

  // Carved ears & gentle upward-sweeping stone horns
  [-1, 1].forEach((s) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.06, 0.1), trimMat);
    ear.position.set(s * 0.2, baseY + 0.72, 0.56);
    ear.rotation.z = s * -0.25;
    g.add(ear);

    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.24, 7), trimMat);
    horn.position.set(s * 0.14, baseY + 0.85, 0.56);
    horn.rotation.z = s * -0.42;
    horn.rotation.x = -0.22;
    g.add(horn);
  });

  // Ceremonial brass bell collar & marigold offering garland around Nandi's neck
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 8, 16), brassMat);
  collar.rotation.x = Math.PI * 0.36;
  collar.position.set(0, baseY + 0.49, 0.46);
  g.add(collar);

  const bellPendant = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), brassMat);
  bellPendant.position.set(0, baseY + 0.34, 0.64);
  g.add(bellPendant);

  const beadGeo = new THREE.DodecahedronGeometry(0.05, 0);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const f = new THREE.Mesh(beadGeo, i % 2 === 0 ? marigoldMat : goldFlowerMat);
    f.position.set(Math.cos(ang) * 0.25, baseY + 0.48 + Math.sin(ang) * 0.14, 0.44 + Math.sin(ang) * 0.14);
    g.add(f);
  }

  return g;
}

interface AnimatedFlagEntry {
  geo: THREE.PlaneGeometry;
  baseX: Float32Array;
  baseY: Float32Array;
  width: number;
  phase: number;
}

/**
 * Helper: creates a tapered saffron temple flag with a brass flagstaff ready for per-frame vertex flutter.
 */
function buildFlutteringFlag(
  width: number,
  height: number,
  staffHeight: number,
  brassMat: THREE.Material,
  flagMat: THREE.Material,
  animatedFlags: AnimatedFlagEntry[],
  phase: number
): THREE.Group {
  const g = new THREE.Group();

  const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, staffHeight, 8), brassMat);
  staff.position.y = staffHeight * 0.5;
  g.add(staff);

  const staffTip = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), brassMat);
  staffTip.position.y = staffHeight + 0.03;
  g.add(staffTip);

  const flagGeo = new THREE.PlaneGeometry(width, height, 12, 4);
  flagGeo.translate(width * 0.5, 0, 0);
  const posAttr = flagGeo.attributes.position as THREE.BufferAttribute;
  const baseX = new Float32Array(posAttr.count);
  const baseY = new Float32Array(posAttr.count);
  for (let i = 0; i < posAttr.count; i++) {
    const fx = posAttr.getX(i);
    const fy = posAttr.getY(i);
    const taper = 1 - (fx / width) * 0.78;
    posAttr.setY(i, fy * taper);
    baseX[i] = fx;
    baseY[i] = fy * taper;
  }
  flagGeo.computeVertexNormals();

  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.y = staffHeight - height * 0.58;
  g.add(flagMesh);

  animatedFlags.push({ geo: flagGeo, baseX, baseY, width, phase });
  return g;
}

/**
 * Respectful procedural Devi Murti (Maa Pushti Devi / Navdurga / Chandi-ka)
 * seated gracefully on a stepped lotus pedestal with arched Prabhavali back-stele,
 * crimson & gold ceremonial saree drapery, gilded Mukut crown, blessing mudras,
 * marigold garland, and flanking brass Trishul.
 */
function buildDeviMurti(
  stoneMat: THREE.Material,
  clothMat: THREE.Material,
  goldClothMat: THREE.Material,
  brassMat: THREE.Material,
  marigoldMat: THREE.Material,
  goldFlowerMat: THREE.Material,
  redBlossomMat: THREE.Material,
  flameMat: THREE.MeshBasicMaterial,
  scale = 1.0
): THREE.Group {
  const g = new THREE.Group();
  g.scale.setScalar(scale);

  // Stepped lotus stone altar & crimson silk altar cloth
  const ped = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.24, 0.86), stoneMat);
  ped.position.y = 0.12;
  g.add(ped);

  const altarCloth = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.04, 0.82), clothMat);
  altarCloth.position.y = 0.25;
  g.add(altarCloth);

  const lotusPlinth = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.12, 14), brassMat);
  lotusPlinth.position.y = 0.33;
  g.add(lotusPlinth);

  // Carved gilded Prabhavali halo arch behind Devi
  const arch = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.04, 8, 20, Math.PI), brassMat);
  arch.position.set(0, 1.02, -0.14);
  g.add(arch);

  [-0.44, 0.44].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 0.78, 8), brassMat);
    pillar.position.set(px, 0.64, -0.14);
    g.add(pillar);
  });

  // Draped crimson saree lower skirt & golden zari border
  const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.34, 0.52, 14), clothMat);
  skirt.position.y = 0.64;
  g.add(skirt);

  const zariHem = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.024, 7, 16), goldClothMat);
  zariHem.rotation.x = Math.PI / 2;
  zariHem.position.y = 0.42;
  g.add(zariHem);

  // Graceful torso with golden brocade shawl (chunni) draped over shoulders
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.38, 12), clothMat);
  torso.position.y = 1.02;
  g.add(torso);

  const chunni = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.46, 12, 1, true), goldClothMat);
  chunni.position.set(0, 1.06, -0.02);
  g.add(chunni);

  // Calm sculpted bronze-gold face, vermilion bindi, and tiered Mukut crown
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.125, 14, 12), brassMat);
  head.scale.set(0.95, 1.06, 0.95);
  head.position.y = 1.32;
  g.add(head);

  const bindi = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), redBlossomMat);
  bindi.scale.set(1, 1, 0.4);
  bindi.position.set(0, 1.35, 0.122);
  g.add(bindi);

  const mukutBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.125, 0.09, 12), brassMat);
  mukutBase.position.y = 1.45;
  g.add(mukutBase);

  const mukutSpire = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.24, 10), brassMat);
  mukutSpire.position.y = 1.61;
  g.add(mukutSpire);

  // Serene blessing arms (Abhaya & Varada mudra approximation)
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.22, 5, 8), clothMat);
    arm.position.set(side * 0.22, 1.0, 0.08);
    arm.rotation.z = side * 0.35;
    arm.rotation.x = -0.55;
    g.add(arm);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), brassMat);
    hand.position.set(side * 0.25, 0.96, 0.2);
    g.add(hand);
  });

  // Draped orange & gold marigold garland
  const beadGeo = new THREE.DodecahedronGeometry(0.036, 0);
  for (let i = 0; i < 11; i++) {
    const t = i / 10;
    const ang = (t - 0.5) * Math.PI;
    const fl = new THREE.Mesh(beadGeo, i % 2 === 0 ? marigoldMat : goldFlowerMat);
    fl.position.set(Math.sin(ang) * 0.18, 1.18 - Math.cos(ang) * 0.36, 0.14 + Math.cos(ang) * 0.07);
    g.add(fl);
  }

  // Slender sacred brass Trishul beside Devi altar
  const tShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 1.15, 6), brassMat);
  tShaft.position.set(0.42, 0.84, 0.05);
  g.add(tShaft);
  const tTip = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.16, 6), brassMat);
  tTip.position.set(0.42, 1.48, 0.05);
  g.add(tTip);
  [-1, 1].forEach((ps) => {
    const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.18, 6), brassMat);
    prong.position.set(0.42 + ps * 0.07, 1.42, 0.05);
    prong.rotation.z = ps * -0.25;
    g.add(prong);
  });

  // Two small warm glowing altar brass diyas
  [-0.36, 0.36].forEach((dx) => {
    const diya = buildBrassDiya(brassMat, flameMat);
    diya.group.scale.setScalar(0.38);
    diya.group.position.set(dx, 0.26, 0.3);
    g.add(diya.group);
  });

  return g;
}

/**
 * Respectful procedural Surya Dev Murti with a radiant 12-rayed brass solar Prabhavali halo,
 * golden-saffron drapery, twin lotus blossoms held in raised hands, marigold garland & diyas.
 */
function buildSuryaMurti(
  stoneMat: THREE.Material,
  goldClothMat: THREE.Material,
  brassMat: THREE.Material,
  marigoldMat: THREE.Material,
  whiteFlowerMat: THREE.Material,
  flameMat: THREE.MeshBasicMaterial
): THREE.Group {
  const g = new THREE.Group();

  const ped = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.24, 0.78), stoneMat);
  ped.position.y = 0.12;
  g.add(ped);

  // Radiant 12-rayed brass solar halo disc behind Surya
  const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.028, 8, 24), brassMat);
  haloRing.position.set(0, 1.18, -0.14);
  g.add(haloRing);

  for (let r = 0; r < 12; r++) {
    const ang = (r / 12) * Math.PI * 2;
    const ray = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.18, 4), brassMat);
    ray.position.set(Math.cos(ang) * 0.44, 1.18 + Math.sin(ang) * 0.44, -0.14);
    ray.rotation.z = ang - Math.PI / 2;
    g.add(ray);
  }

  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.21, 0.56, 12), goldClothMat);
  lower.position.y = 0.52;
  g.add(lower);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.15, 0.4, 12), stoneMat);
  torso.position.y = 0.96;
  g.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 10), stoneMat);
  head.position.y = 1.24;
  g.add(head);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.115, 0.2, 10), brassMat);
  crown.position.y = 1.4;
  g.add(crown);

  // Raised arms holding twin sacred lotus blossoms
  [-1, 1].forEach((side) => {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.22, 5, 8), stoneMat);
    arm.position.set(side * 0.24, 1.02, 0.08);
    arm.rotation.z = side * -0.45;
    g.add(arm);

    const lotus = new THREE.Mesh(new THREE.DodecahedronGeometry(0.068, 0), whiteFlowerMat);
    lotus.position.set(side * 0.3, 1.18, 0.12);
    g.add(lotus);
  });

  // Marigold garland
  const beadGeo = new THREE.DodecahedronGeometry(0.034, 0);
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const ang = (t - 0.5) * Math.PI;
    const fl = new THREE.Mesh(beadGeo, marigoldMat);
    fl.position.set(Math.sin(ang) * 0.17, 1.1 - Math.cos(ang) * 0.32, 0.14 + Math.cos(ang) * 0.06);
    g.add(fl);
  }

  const diya = buildBrassDiya(brassMat, flameMat);
  diya.group.scale.setScalar(0.38);
  diya.group.position.set(0, 0.24, 0.28);
  g.add(diya.group);

  return g;
}

/**
 * Respectful procedural Navagraha Nine-Deity Stone Relief Panel displaying nine seated
 * celestial figures in a single carved granite slab with sandalwood/vermilion tilaks & diya.
 */
function buildNavagrahaPanel(
  stoneMat: THREE.Material,
  trimMat: THREE.Material,
  brassMat: THREE.Material,
  marigoldMat: THREE.Material,
  redBlossomMat: THREE.Material,
  flameMat: THREE.MeshBasicMaterial
): THREE.Group {
  const g = new THREE.Group();

  const altar = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.34, 0.72), trimMat);
  altar.position.y = 0.17;
  g.add(altar);

  const slab = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.72, 0.18), stoneMat);
  slab.position.set(0, 0.7, -0.1);
  g.add(slab);

  // Nine sculpted celestial figures standing/seated in relief along the Navagraha slab
  for (let i = 0; i < 9; i++) {
    const fx = -0.52 + (i / 8) * 1.04;
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.036, 0.18, 4, 6), trimMat);
    body.position.set(fx, 0.62, 0.02);
    g.add(body);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), trimMat);
    head.position.set(fx, 0.78, 0.02);
    g.add(head);

    const tilak = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), redBlossomMat);
    tilak.position.set(fx, 0.79, 0.056);
    g.add(tilak);

    const petal = new THREE.Mesh(new THREE.DodecahedronGeometry(0.026, 0), marigoldMat);
    petal.position.set(fx, 0.42, 0.14);
    g.add(petal);
  }

  const diya = buildBrassDiya(brassMat, flameMat);
  diya.group.scale.setScalar(0.36);
  diya.group.position.set(0, 0.34, 0.24);
  g.add(diya.group);

  return g;
}

/**
 * Respectful procedural Batuk Bhairav or Hanuman Shrine Murti for the South Entrance protective shrines.
 */
function buildEntranceDeityMurti(
  kind: 'bhairav' | 'hanuman',
  stoneMat: THREE.Material,
  bodyMat: THREE.Material,
  brassMat: THREE.Material,
  marigoldMat: THREE.Material,
  goldFlowerMat: THREE.Material,
  flameMat: THREE.MeshBasicMaterial
): THREE.Group {
  const g = new THREE.Group();

  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.68), stoneMat);
  ped.position.y = 0.12;
  g.add(ped);

  const stele = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.3, 0.96, 10, 1, false, 0, Math.PI),
    stoneMat
  );
  stele.rotation.y = -Math.PI / 2;
  stele.position.set(0, 0.72, -0.1);
  g.add(stele);

  const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 0.4, 10), bodyMat);
  lower.position.y = 0.44;
  g.add(lower);

  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.34, 10), bodyMat);
  torso.position.y = 0.78;
  g.add(torso);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), bodyMat);
  head.position.y = 1.04;
  g.add(head);

  const crown = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.2, 8), brassMat);
  crown.position.y = 1.22;
  g.add(crown);

  // Traditional attribute: Golden Gada (mace) for Hanuman, Brass Trishul for Batuk Bhairav
  if (kind === 'hanuman') {
    const gadaShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.018, 0.56, 6), brassMat);
    gadaShaft.position.set(0.26, 0.72, 0.1);
    gadaShaft.rotation.z = -0.2;
    g.add(gadaShaft);
    const gadaHead = new THREE.Mesh(new THREE.SphereGeometry(0.078, 10, 8), brassMat);
    gadaHead.position.set(0.2, 0.48, 0.1);
    g.add(gadaHead);
  } else {
    const tShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.98, 6), brassMat);
    tShaft.position.set(0.27, 0.76, 0.08);
    g.add(tShaft);
    const tTip = new THREE.Mesh(new THREE.ConeGeometry(0.025, 0.16, 6), brassMat);
    tTip.position.set(0.27, 1.32, 0.08);
    g.add(tTip);
    [-1, 1].forEach((ps) => {
      const prong = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.15, 6), brassMat);
      prong.position.set(0.27 + ps * 0.065, 1.26, 0.08);
      prong.rotation.z = ps * -0.25;
      g.add(prong);
    });
  }

  // Draped orange marigold garland
  const beadGeo = new THREE.DodecahedronGeometry(0.032, 0);
  for (let i = 0; i < 9; i++) {
    const t = i / 8;
    const ang = (t - 0.5) * Math.PI;
    const fl = new THREE.Mesh(beadGeo, i % 2 === 0 ? marigoldMat : goldFlowerMat);
    fl.position.set(Math.sin(ang) * 0.16, 0.92 - Math.cos(ang) * 0.28, 0.13 + Math.cos(ang) * 0.06);
    g.add(fl);
  }

  const diya = buildBrassDiya(brassMat, flameMat);
  diya.group.scale.setScalar(0.36);
  diya.group.position.set(-0.22, 0.24, 0.22);
  g.add(diya.group);

  return g;
}

/**
 * Helper: builds catenary draped procedural marigold flower garlands with mango leaf accents.
 */
function buildMarigoldSwagGarland(
  spanWidth: number,
  swagCount: number,
  sagDepth: number,
  marigoldMat: THREE.Material,
  goldFlowerMat: THREE.Material,
  leafMat: THREE.Material
): THREE.Group {
  const g = new THREE.Group();
  const blossomGeo = new THREE.DodecahedronGeometry(0.065, 0);
  const leafGeo = new THREE.ConeGeometry(0.035, 0.14, 4);

  const swagW = spanWidth / swagCount;
  for (let s = 0; s < swagCount; s++) {
    const startX = -spanWidth * 0.5 + s * swagW;
    const steps = 11;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = startX + t * swagW;
      const sag = Math.sin(t * Math.PI) * sagDepth;
      const blossom = new THREE.Mesh(blossomGeo, i % 3 === 1 ? goldFlowerMat : marigoldMat);
      blossom.position.set(x, -sag, 0);
      const sc = 0.88 + Math.sin(t * Math.PI) * 0.28;
      blossom.scale.set(sc, sc, sc);
      g.add(blossom);

      if (i > 0 && i < steps && i % 2 === 0) {
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        leaf.position.set(x, -sag - 0.08, -0.02);
        leaf.rotation.x = Math.PI;
        g.add(leaf);
      }
    }
  }

  // Hanging side marigold tassels at left & right ends
  [-spanWidth * 0.5, spanWidth * 0.5].forEach((tx) => {
    for (let k = 1; k <= 6; k++) {
      const b = new THREE.Mesh(blossomGeo, k % 2 === 0 ? goldFlowerMat : marigoldMat);
      b.position.set(tx, -k * 0.11, 0);
      b.scale.setScalar(0.86);
      g.add(b);
    }
  });

  return g;
}

/**
 * Helper: builds an ornate hanging golden-brass ceremonial umbrella (Chhatri) suspended from ceiling.
 */
function buildSanctumChhatri(brassMat: THREE.Material, scale = 1.0): THREE.Group {
  const g = new THREE.Group();

  // Suspension chain from ceiling down to finial
  const chainH = 0.65 * scale;
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, chainH, 6), brassMat);
  chain.position.y = -chainH * 0.5;
  g.add(chain);

  const canopyY = -chainH;
  // Upper mini kalasha spire atop chhatri
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.055 * scale, 0.18 * scale, 8), brassMat);
  finial.position.y = canopyY - 0.06 * scale;
  g.add(finial);

  // Scalloped fluted brass umbrella dome
  const domePts = [
    new THREE.Vector2(0.0, 0.24 * scale),
    new THREE.Vector2(0.18 * scale, 0.2 * scale),
    new THREE.Vector2(0.42 * scale, 0.1 * scale),
    new THREE.Vector2(0.56 * scale, 0.0),
    new THREE.Vector2(0.52 * scale, -0.04 * scale),
    new THREE.Vector2(0.36 * scale, 0.06 * scale),
    new THREE.Vector2(0.0, 0.18 * scale),
  ];
  const dome = new THREE.Mesh(new THREE.LatheGeometry(domePts, 16), brassMat);
  dome.position.y = canopyY - 0.34 * scale;
  g.add(dome);

  // Decorative hanging golden fringe beads around chhatri rim
  const beadGeo = new THREE.SphereGeometry(0.022 * scale, 6, 6);
  const rimR = 0.53 * scale;
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const bead = new THREE.Mesh(beadGeo, brassMat);
    bead.position.set(Math.cos(a) * rimR, canopyY - 0.4 * scale, Math.sin(a) * rimR);
    g.add(bead);
  }

  return g;
}

/**
 * Helper: builds a traditional Himalayan protective dark slate-blue hipped roof canopy
 * with the iconic weathered teal-blue wooden lattice-railed upper pavilion wrapping all 4 sides.
 */
function addHimalayanCanopyRoof(
  parent: THREE.Group,
  baseY: number,
  postOffset: number,
  canopyRadius: number,
  roofMat: THREE.Material,
  timberMat: THREE.Material,
  brassMat: THREE.Material,
  snowParent: THREE.Group,
  snowOffsetX: number,
  snowOffsetZ: number,
  snowMat: THREE.Material,
  railMat?: THREE.Material
): number {
  const postH = 1.42;
  const rMat = railMat ?? timberMat;
  const span = postOffset * 2.16;

  // Timber & teal-framed sill platform resting cleanly atop the shikhara upper rim
  const collarRing = new THREE.Mesh(new THREE.BoxGeometry(span + 0.16, 0.14, span + 0.16), rMat);
  collarRing.position.y = baseY + 0.07;
  parent.add(collarRing);

  // Recessed shadowed interior core inside the railed upper pavilion (so lattice pickets read crisply)
  const innerShadow = new THREE.Mesh(
    new THREE.BoxGeometry(postOffset * 1.56, postH * 0.88, postOffset * 1.56),
    timberMat
  );
  innerShadow.position.y = baseY + 0.12 + postH * 0.44;
  parent.add(innerShadow);

  // 4 sturdy corner timber posts + carved eave capitals
  [
    [-postOffset, -postOffset],
    [postOffset, -postOffset],
    [-postOffset, postOffset],
    [postOffset, postOffset],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, postH, 0.14), rMat);
    post.position.set(px, baseY + 0.08 + postH * 0.5, pz);
    post.castShadow = true;
    parent.add(post);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.24), timberMat);
    cap.position.set(px, baseY + postH + 0.06, pz);
    parent.add(cap);
  });

  // Teal/slate-blue wooden vertical railing balusters & mid-rails wrapping all 4 pavilion sides
  const picketCount = Math.max(5, Math.round(span / 0.28));
  const picketGeo = new THREE.BoxGeometry(0.055, postH * 0.92, 0.055);
  for (let i = 1; i < picketCount; i++) {
    const t = -postOffset + (i / picketCount) * (postOffset * 2);
    [
      [t, postOffset],
      [t, -postOffset],
      [postOffset, t],
      [-postOffset, t],
    ].forEach(([bx, bz]) => {
      const picket = new THREE.Mesh(picketGeo, rMat);
      picket.position.set(bx, baseY + 0.12 + postH * 0.46, bz);
      parent.add(picket);
    });
  }

  // Horizontal mid-rail & upper tie-beam frame around the blue-framed pavilion
  const beamY = baseY + postH + 0.12;
  const beamSpan = postOffset * 2.26;
  [baseY + 0.46, beamY].forEach((ry, idx) => {
    const thick = idx === 1 ? 0.15 : 0.09;
    [
      [0, postOffset, beamSpan, thick, thick],
      [0, -postOffset, beamSpan, thick, thick],
      [postOffset, 0, thick, thick, beamSpan],
      [-postOffset, 0, thick, thick, beamSpan],
    ].forEach(([bx, bz, bw, bh, bd]) => {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, bd), rMat);
      beam.position.set(bx, ry, bz);
      parent.add(beam);
    });
  });

  // Overhanging dark timber eave fascia board
  const eaveFascia = new THREE.Mesh(
    new THREE.BoxGeometry(canopyRadius * 1.48, 0.1, canopyRadius * 1.48),
    timberMat
  );
  eaveFascia.position.y = beamY + 0.09;
  parent.add(eaveFascia);

  // Protective low-pitched dark charcoal-slate hipped canopy roof
  const roofH = 1.02;
  const canopyRoof = new THREE.Mesh(new THREE.ConeGeometry(canopyRadius, roofH, 4), roofMat);
  canopyRoof.rotation.y = Math.PI / 4;
  canopyRoof.position.y = beamY + 0.12 + roofH * 0.5;
  canopyRoof.castShadow = true;
  canopyRoof.receiveShadow = true;
  parent.add(canopyRoof);

  // Winter snow cap resting neatly over the protective canopy
  const canopySnow = new THREE.Mesh(
    new THREE.ConeGeometry(canopyRadius * 1.03, roofH * 0.94, 4),
    snowMat
  );
  canopySnow.rotation.y = Math.PI / 4;
  canopySnow.position.set(snowOffsetX, beamY + 0.22 + roofH * 0.5, snowOffsetZ);
  snowParent.add(canopySnow);

  // Ornate brass kalasha crowning the protective canopy
  const kalasha = new THREE.Mesh(createKalashaGeometry(0.72), brassMat);
  kalasha.position.y = beamY + 0.12 + roofH;
  parent.add(kalasha);

  return beamY + 0.12 + roofH;
}

/**
 * Helper: builds a natural low pile of orange marigold, yellow gold, and crimson hibiscus
 * temple flower offerings resting on the courtyard flagstones beside Mandapa doorways.
 */
function buildFlowerOfferingMound(
  radius: number,
  marigoldMat: THREE.Material,
  goldFlowerMat: THREE.Material,
  redBlossomMat: THREE.Material,
  mangoLeafMat: THREE.Material,
  seed = 1
): THREE.Group {
  const g = new THREE.Group();
  const baseLeaf = new THREE.Mesh(
    new THREE.CylinderGeometry(radius * 0.95, radius * 1.08, 0.05, 10),
    mangoLeafMat
  );
  baseLeaf.position.y = 0.025;
  g.add(baseLeaf);

  const blobGeo = new THREE.DodecahedronGeometry(0.11, 0);
  const mats = [marigoldMat, goldFlowerMat, redBlossomMat, marigoldMat];
  for (let i = 0; i < 24; i++) {
    const a = (i * 2.39996 + seed * 1.7) % (Math.PI * 2);
    const r = Math.sqrt((i + 0.5) / 24) * radius * 0.92;
    const h = (1 - r / (radius * 1.05)) * 0.22 + 0.05;
    const m = new THREE.Mesh(blobGeo, mats[(i + seed) % mats.length]);
    m.scale.set(0.9 + (i % 3) * 0.25, 0.65, 0.9 + ((i + 1) % 3) * 0.22);
    m.position.set(Math.cos(a) * r, h, Math.sin(a) * r);
    m.rotation.set(i * 0.4, a, i * 0.25);
    g.add(m);
  }
  return g;
}

/**
 * Builds a composite brass oil diya on a tall pedestal stand.
 */
function buildBrassDiya(
  brassMat: THREE.Material,
  flameMat: THREE.MeshBasicMaterial
): { group: THREE.Group; flame: THREE.Mesh } {
  const g = new THREE.Group();

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.08, 14), brassMat);
  base.position.y = 0.04;
  g.add(base);

  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.065, 0.62, 10), brassMat);
  stem.position.y = 0.38;
  g.add(stem);

  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.025, 8, 14), brassMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.48;
  g.add(collar);

  // Oil bowl (Lathe)
  const bowlPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.12, 0.02),
    new THREE.Vector2(0.2, 0.09),
    new THREE.Vector2(0.18, 0.11),
    new THREE.Vector2(0.08, 0.05),
  ];
  const bowl = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 16), brassMat);
  bowl.position.y = 0.67;
  g.add(bowl);

  // Glowing teardrop flame
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 8), flameMat);
  flame.position.y = 0.83;
  g.add(flame);

  return { group: g, flame };
}

interface SwingingBellEntry {
  zone: 'mandapa' | 'south-gate';
  worldX: number;
  worldZ: number;
  pivot: THREE.Group;
  clapper: THREE.Group;
  angleX: number;
  angleZ: number;
  velX: number;
  velZ: number;
  stiffness: number;
  phaseOffset: number;
}

/**
 * Builds an articulated physical 3D brass temple bell pivoted at its top lintel ring (y = 0)
 * with hanging chain, ornate crown, lathe-sculpted flared bell body, and internal clapper.
 */
function buildSwingingBrassBell(
  brassMat: THREE.Material,
  chainLength: number,
  bellScale: number
): { pivot: THREE.Group; clapper: THREE.Group } {
  const pivot = new THREE.Group();

  // Lintel mounting ring
  const topRing = new THREE.Mesh(new THREE.TorusGeometry(0.055 * bellScale, 0.016 * bellScale, 8, 14), brassMat);
  topRing.position.y = -0.02;
  pivot.add(topRing);

  // Hanging brass chain shaft with subtle link collars
  const chain = new THREE.Mesh(
    new THREE.CylinderGeometry(0.018 * bellScale, 0.018 * bellScale, chainLength, 8),
    brassMat
  );
  chain.position.y = -chainLength * 0.5;
  pivot.add(chain);

  const linkCount = Math.max(2, Math.floor(chainLength / 0.18));
  for (let i = 1; i < linkCount; i++) {
    const link = new THREE.Mesh(
      new THREE.TorusGeometry(0.028 * bellScale, 0.008 * bellScale, 6, 10),
      brassMat
    );
    link.position.y = -(i / linkCount) * chainLength;
    link.rotation.y = (i % 2) * (Math.PI * 0.5);
    pivot.add(link);
  }

  // Ornate bell crown & lathe-turned flared brass body
  const bellTopY = -chainLength;
  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.065 * bellScale, 10, 8),
    brassMat
  );
  crown.position.y = bellTopY - 0.03 * bellScale;
  pivot.add(crown);

  const bellPts = [
    new THREE.Vector2(0.02 * bellScale, 0.36 * bellScale),
    new THREE.Vector2(0.095 * bellScale, 0.32 * bellScale),
    new THREE.Vector2(0.135 * bellScale, 0.2 * bellScale),
    new THREE.Vector2(0.165 * bellScale, 0.09 * bellScale),
    new THREE.Vector2(0.245 * bellScale, 0.0),
    new THREE.Vector2(0.215 * bellScale, -0.015 * bellScale),
    new THREE.Vector2(0.145 * bellScale, 0.09 * bellScale),
  ];
  const bellBody = new THREE.Mesh(new THREE.LatheGeometry(bellPts, 18), brassMat);
  bellBody.position.y = bellTopY - 0.38 * bellScale;
  bellBody.castShadow = true;
  pivot.add(bellBody);

  // Decorative embossed brass shoulder band
  const rimBand = new THREE.Mesh(
    new THREE.TorusGeometry(0.22 * bellScale, 0.016 * bellScale, 8, 18),
    brassMat
  );
  rimBand.rotation.x = Math.PI / 2;
  rimBand.position.y = bellTopY - 0.355 * bellScale;
  pivot.add(rimBand);

  // Internal articulated clapper pendulum
  const clapper = new THREE.Group();
  clapper.position.y = bellTopY - 0.1 * bellScale;
  const clapperStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012 * bellScale, 0.014 * bellScale, 0.3 * bellScale, 6),
    brassMat
  );
  clapperStem.position.y = -0.15 * bellScale;
  clapper.add(clapperStem);

  const clapperBall = new THREE.Mesh(
    new THREE.SphereGeometry(0.044 * bellScale, 10, 8),
    brassMat
  );
  clapperBall.position.y = -0.3 * bellScale;
  clapper.add(clapperBall);
  pivot.add(clapper);

  return { pivot, clapper };
}

/**
 * Builds the entire Jageshwar-inspired temple courtyard, walls, 3 gates, Main Hall,
 * enterable Inner Sanctum, 2 tall shikhara temples, ~46 small Nagara shrines, Kund, and Info Board.
 */
export function buildTempleComplex(
  textures: ProceduralTextureSet,
  collisions: CollisionSystem
): TempleWorldHandles {
  const group = new THREE.Group();
  const shadowCasters: THREE.Object3D[] = [];
  const swingingBells: SwingingBellEntry[] = [];
  const winterSnowGroup = new THREE.Group();
  winterSnowGroup.visible = false;
  group.add(winterSnowGroup);

  const winterSnowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#dfe6ed'),
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.25,
  });

  // Shared Photorealistic Matte PBR Materials (1024x1024 Albedo + Roughness + High-Relief Bump)
  const flagstoneMat = new THREE.MeshStandardMaterial({
    map: textures.flagstoneColor,
    bumpMap: textures.flagstoneBump,
    bumpScale: 0.095,
    roughnessMap: textures.flagstoneRoughness,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.28,
  });

  const templeStoneMat = new THREE.MeshStandardMaterial({
    map: textures.templeStoneColor,
    bumpMap: textures.templeStoneBump,
    bumpScale: 0.11,
    roughnessMap: textures.templeStoneRoughness,
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.3,
  });

  const trimStoneMat = new THREE.MeshStandardMaterial({
    map: textures.templeStoneColor,
    bumpMap: textures.templeStoneBump,
    bumpScale: 0.095,
    roughnessMap: textures.templeStoneRoughness,
    color: new THREE.Color('#c8ba9f'),
    roughness: 0.9,
    metalness: 0.0,
    envMapIntensity: 0.3,
  });

  const wallStoneMat = new THREE.MeshStandardMaterial({
    map: textures.wallStoneColor,
    bumpMap: textures.wallStoneBump,
    bumpScale: 0.12,
    roughnessMap: textures.wallStoneRoughness,
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.28,
  });

  const darkRecessMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#1d1915'),
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.2,
  });

  const metalRoofMat = new THREE.MeshStandardMaterial({
    map: textures.metalRoofColor,
    bumpMap: textures.metalRoofBump,
    bumpScale: 0.06,
    color: new THREE.Color('#3f4d5b'),
    roughness: 0.72,
    metalness: 0.14,
    envMapIntensity: 0.42,
  });

  const slateBlueCanopyMat = new THREE.MeshStandardMaterial({
    map: textures.metalRoofColor,
    bumpMap: textures.metalRoofBump,
    bumpScale: 0.055,
    color: new THREE.Color('#334452'),
    roughness: 0.7,
    metalness: 0.16,
    envMapIntensity: 0.42,
  });

  // Signature weathered teal-blue painted timber for railed upper shikhara pavilions
  const tealPavilionRailMat = new THREE.MeshStandardMaterial({
    map: textures.woodTimberColor,
    bumpMap: textures.woodTimberBump,
    bumpScale: 0.04,
    color: new THREE.Color('#2f6466'),
    roughness: 0.84,
    metalness: 0.0,
    envMapIntensity: 0.28,
  });

  // Warm ochre-terracotta weathered stone walls for the Right Mandapa matching reference image
  const terracottaStoneMat = new THREE.MeshStandardMaterial({
    map: textures.templeStoneColor,
    roughnessMap: textures.templeStoneRoughness,
    bumpMap: textures.templeStoneBump,
    bumpScale: 0.075,
    color: new THREE.Color('#a4735a'),
    roughness: 0.9,
    metalness: 0.0,
    envMapIntensity: 0.28,
  });

  const royalNoticeBlueMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#193a7a'),
    roughness: 0.74,
    metalness: 0.06,
  });

  const mastWhiteMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d9dfe4'),
    roughness: 0.48,
    metalness: 0.35,
    envMapIntensity: 0.5,
  });

  const woodTrimMat = new THREE.MeshStandardMaterial({
    map: textures.woodTimberColor,
    bumpMap: textures.woodTimberBump,
    bumpScale: 0.055,
    color: new THREE.Color('#96775b'),
    roughness: 0.86,
    metalness: 0.0,
    envMapIntensity: 0.28,
  });

  const darkTimberMat = new THREE.MeshStandardMaterial({
    map: textures.woodTimberColor,
    bumpMap: textures.woodTimberBump,
    bumpScale: 0.06,
    color: new THREE.Color('#664b36'),
    roughness: 0.88,
    metalness: 0.0,
    envMapIntensity: 0.25,
  });

  const ironMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#212428'),
    roughness: 0.52,
    metalness: 0.68,
    envMapIntensity: 0.55,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#d8a848'),
    roughness: 0.28,
    metalness: 0.82,
    envMapIntensity: 0.85,
  });

  const copperMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#bd6438'),
    roughness: 0.32,
    metalness: 0.78,
    envMapIntensity: 0.8,
  });

  const basaltMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#25282d'),
    roughness: 0.52,
    metalness: 0.06,
    envMapIntensity: 0.45,
  });

  const marigoldMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#df7016'),
    roughness: 0.86,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });

  const goldFlowerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e6ae2a'),
    roughness: 0.86,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });

  const whiteFlowerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e8e3d6'),
    roughness: 0.86,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });

  const redBlossomMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#c82430'),
    emissive: new THREE.Color('#2b0508'),
    emissiveIntensity: 0.08,
    roughness: 0.85,
    metalness: 0.0,
  });

  const mangoLeafMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#2d6630'),
    roughness: 0.86,
    metalness: 0.0,
  });

  const sandalwoodMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e8dcb8'),
    roughness: 0.88,
    metalness: 0.0,
  });

  const sanctumGoldWallMat = new THREE.MeshStandardMaterial({
    map: textures.sanctumGoldWallColor,
    bumpMap: textures.sanctumGoldWallBump,
    bumpScale: 0.075,
    roughnessMap: textures.sanctumGoldWallRoughness,
    color: new THREE.Color('#e2c070'),
    emissive: new THREE.Color('#3b2306'),
    emissiveIntensity: 0.08,
    roughness: 0.42,
    metalness: 0.72,
    envMapIntensity: 0.65,
  });

  const sanctumGoldFloorMat = new THREE.MeshStandardMaterial({
    map: textures.flagstoneColor,
    color: new THREE.Color('#b89152'),
    roughness: 0.48,
    metalness: 0.14,
    envMapIntensity: 0.52,
  });

  const ceremonialClothMat = new THREE.MeshStandardMaterial({
    map: textures.ceremonialClothColor,
    roughness: 0.9,
    metalness: 0.0,
    side: THREE.DoubleSide,
    envMapIntensity: 0.24,
  });

  // Slightly above-1.0 HDR warm flame color so high-threshold UnrealBloomPass softly halos ONLY tiny diya flames
  const flameMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.42, 1.02, 0.36),
    toneMapped: false,
  });

  // Subtle ambient occlusion shading near wall & plinth ground contact
  const groundAoMat = new THREE.MeshBasicMaterial({
    map: textures.groundAoFade,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const addGroundAoStrip = (
    cx: number,
    cz: number,
    length: number,
    width: number,
    rotY: number
  ) => {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(length, width), groundAoMat);
    strip.rotation.order = 'YXZ';
    strip.rotation.x = -Math.PI / 2;
    strip.rotation.y = rotY;
    strip.position.set(cx, 0.016, cz);
    group.add(strip);
  };

  // =========================================================================
  // 1. COURTYARD FLAGSTONE PAVING & APPROACHES (WITH SUNKEN KUND OPENING)
  // =========================================================================
  const MAIN_X = -4.0;
  const KUND_X = 2.6;
  const KUND_Z = 12.6;
  const KUND_OPEN_HALF = 3.4;

  // Build courtyard flagstone paving as 4 seamless flush rectangles leaving a clean recessed pit for the Sunken Stepped Square Kund
  const addFloorSlab = (minX: number, maxX: number, minZ: number, maxZ: number) => {
    const w = maxX - minX;
    const d = maxZ - minZ;
    const slab = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, d), flagstoneMat);
    slab.position.set((minX + maxX) * 0.5, -0.11, (minZ + maxZ) * 0.5);
    slab.receiveShadow = true;
    group.add(slab);
  };
  // North main courtyard section (z: -24.5 .. KUND_Z - KUND_OPEN_HALF)
  addFloorSlab(-26.5, 26.5, -24.5, KUND_Z - KUND_OPEN_HALF);
  // South foreground courtyard section (z: KUND_Z + KUND_OPEN_HALF .. 24.5)
  addFloorSlab(-26.5, 26.5, KUND_Z + KUND_OPEN_HALF, 24.5);
  // West flank beside Kund opening
  addFloorSlab(-26.5, KUND_X - KUND_OPEN_HALF, KUND_Z - KUND_OPEN_HALF, KUND_Z + KUND_OPEN_HALF);
  // East flank beside Kund opening
  addFloorSlab(KUND_X + KUND_OPEN_HALF, 26.5, KUND_Z - KUND_OPEN_HALF, KUND_Z + KUND_OPEN_HALF);

  // South approach flagstone walkway leading into South Gate
  const southApproach = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.18, 12.0), flagstoneMat);
  southApproach.position.set(0, -0.08, 30.0);
  southApproach.receiveShadow = true;
  group.add(southApproach);

  // Ground-contact AO shading hugging key courtyard temple plinths
  // Central-Left Main Jageshwar Mandapa & Sanctum base AO (MAIN_X = -4.0)
  addGroundAoStrip(MAIN_X, 4.75, 13.0, 1.35, 0);
  addGroundAoStrip(MAIN_X, -14.25, 13.0, 1.35, Math.PI);
  addGroundAoStrip(MAIN_X - 6.7, -4.7, 18.6, 1.35, -Math.PI / 2);
  addGroundAoStrip(MAIN_X + 6.7, -4.7, 18.6, 1.35, Math.PI / 2);
  // Left-Rear Mahamrityunjaya (-12.6, -6.8) & Right-Rear Kedarnath (13.6, -7.8) base AO
  addGroundAoStrip(-12.6, -0.4, 6.2, 1.1, 0);
  addGroundAoStrip(-12.6, -9.9, 6.4, 1.1, Math.PI);
  addGroundAoStrip(13.6, -5.0, 6.0, 1.1, 0);
  addGroundAoStrip(13.6, -10.6, 6.0, 1.1, Math.PI);
  // Right Terracotta Mandapa (10.2, 0.4) base AO
  addGroundAoStrip(10.2, 3.6, 8.2, 1.15, 0);
  addGroundAoStrip(10.2, -2.8, 8.2, 1.15, Math.PI);

  // Track all animated saffron temple flags & shrine diya flames for smooth animation
  const animatedFlags: AnimatedFlagEntry[] = [];
  const extraDiyaFlames: THREE.Mesh[] = [];
  const shrineInteriorLights: THREE.PointLight[] = [];

  const flagMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#e86a17'),
    emissive: new THREE.Color('#6b2905'),
    emissiveIntensity: 0.24,
    roughness: 0.68,
    side: THREE.DoubleSide,
  });
  const warmShrineLinerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4a2d18'),
    emissive: new THREE.Color('#6e3a10'),
    emissiveIntensity: 0.42,
    roughness: 0.88,
    metalness: 0.04,
  });
  const crimsonVelvetMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#9e1b22'),
    roughness: 0.9,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  // =========================================================================
  // 2. LOW WEATHERED STONE PERIMETER WALL & 3 GATES (SOUTH, WEST, EAST)
  // =========================================================================
  const wallH = 1.42;
  const wallT = 0.86;

  const addWallSegment = (cx: number, cz: number, w: number, d: number) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, wallH, d), wallStoneMat);
    wall.position.set(cx, wallH * 0.5, cz);
    wall.castShadow = true;
    wall.receiveShadow = true;
    group.add(wall);
    shadowCasters.push(wall);

    // Smooth flat overhanging stone coping cap along top of low boundary wall
    const coping = new THREE.Mesh(new THREE.BoxGeometry(w + 0.22, 0.16, d + 0.22), trimStoneMat);
    coping.position.set(cx, wallH + 0.08, cz);
    coping.castShadow = true;
    coping.receiveShadow = true;
    group.add(coping);

    // Subtle ground-contact AO shadow hugging both faces of stone wall
    if (w >= d) {
      addGroundAoStrip(cx, cz + d * 0.5 + 0.52, w, 1.05, 0);
      addGroundAoStrip(cx, cz - d * 0.5 - 0.52, w, 1.05, Math.PI);
    } else {
      addGroundAoStrip(cx + w * 0.5 + 0.52, cz, d, 1.05, Math.PI / 2);
      addGroundAoStrip(cx - w * 0.5 - 0.52, cz, d, 1.05, -Math.PI / 2);
    }

    collisions.addBoxCenter(cx, cz, w + 0.15, d + 0.15, wallH + 0.3, false);
  };

  // North Wall (continuous from x = -26 to +26 at z = -24)
  addWallSegment(0, -24, 52.85, wallT);

  // South Wall with South Main Gate opening (x = -2.6 to +2.6)
  addWallSegment(-14.5, 24, 23.8, wallT);
  addWallSegment(14.5, 24, 23.8, wallT);

  // West Wall with West Forest Path Gate opening (z = -0.2 to +4.2)
  addWallSegment(-26, -12.1, wallT, 23.8);
  addWallSegment(-26, 14.1, wallT, 19.8);

  // East Wall with East Bridge Path Gate opening (z = -2.4 to +2.4)
  addWallSegment(26, -13.2, wallT, 21.6);
  addWallSegment(26, 13.2, wallT, 21.6);

  // Helper to build carved stone gate arches
  const addGatewayArch = (
    x: number,
    z: number,
    rotY: number,
    span: number,
    height: number,
    hasBell: boolean,
    hasWoodenNameplate = false
  ) => {
    const gate = new THREE.Group();
    gate.position.set(x, 0, z);
    gate.rotation.y = rotY;

    const halfSpan = span * 0.5;
    [-halfSpan, halfSpan].forEach((px) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.55, 1.15), trimStoneMat);
      base.position.set(px, 0.275, 0);
      base.castShadow = true;
      gate.add(base);

      const pier = new THREE.Mesh(new THREE.BoxGeometry(0.88, height, 0.88), templeStoneMat);
      pier.position.set(px, height * 0.5, 0);
      pier.castShadow = true;
      pier.receiveShadow = true;
      gate.add(pier);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.32, 1.16), trimStoneMat);
      cap.position.set(px, height + 0.16, 0);
      gate.add(cap);
    });

    // Overhead lintel + sloped Himalayan slate canopy roof
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(span + 1.5, 0.45, 1.25), trimStoneMat);
    lintel.position.y = height + 0.52;
    lintel.castShadow = true;
    gate.add(lintel);

    // Carved wooden entrance signboard mounted across South Gateway lintel
    if (hasWoodenNameplate) {
      const lintelBoardMat = new THREE.MeshStandardMaterial({
        map: textures.southGateSignColor,
        bumpMap: textures.southGateSignBump,
        bumpScale: 0.045,
        roughness: 0.84,
        metalness: 0.0,
        envMapIntensity: 0.28,
      });
      const frame = new THREE.Mesh(new THREE.BoxGeometry(3.46, 1.18, 0.14), woodTrimMat);
      frame.position.set(0, height + 0.54, 0.64);
      frame.castShadow = true;
      gate.add(frame);

      const plaque = new THREE.Mesh(new THREE.PlaneGeometry(3.32, 1.06), lintelBoardMat);
      plaque.position.set(0, height + 0.54, 0.72);
      gate.add(plaque);
    }

    const roof = new THREE.Mesh(new THREE.ConeGeometry((span + 2.1) * 0.62, 1.25, 4), metalRoofMat);
    roof.rotation.y = Math.PI / 4;
    roof.scale.set(1.0, 1.0, 0.48);
    roof.position.y = height + 1.36;
    roof.castShadow = true;
    gate.add(roof);

    // Winter snow cap resting atop gate slate canopy
    const gateSnow = new THREE.Mesh(
      new THREE.ConeGeometry((span + 2.18) * 0.62, 1.08, 4),
      winterSnowMat
    );
    gateSnow.rotation.y = rotY + Math.PI / 4;
    gateSnow.scale.set(1.0, 0.96, 0.48);
    gateSnow.position.set(x, height + 1.48, z);
    winterSnowGroup.add(gateSnow);

    if (hasBell) {
      const { pivot, clapper } = buildSwingingBrassBell(brassMat, 0.56, 1.08);
      pivot.position.set(0, height + 0.28, 0);
      gate.add(pivot);
      swingingBells.push({
        zone: 'south-gate',
        worldX: x,
        worldZ: z,
        pivot,
        clapper,
        angleX: 0,
        angleZ: 0,
        velX: 0,
        velZ: 0,
        stiffness: 15.5,
        phaseOffset: 0.4,
      });
    }

    group.add(gate);
    shadowCasters.push(gate);
  };

  // South Main Entrance Gate (with carved wooden bilingual lintel signboard)
  addGatewayArch(0, 24, 0, 5.4, 3.6, true, true);
  // West Forest Path Gate
  addGatewayArch(-26, 2, Math.PI / 2, 4.6, 3.1, false);
  // East Bridge Path Gate
  addGatewayArch(26, 0, Math.PI / 2, 5.0, 3.2, false);

  // =========================================================================
  // 2b. CARVED WOODEN ENTRANCE & DIRECTIONAL TRAIL SIGNBOARDS
  // =========================================================================
  const addCarvedWoodenSignboard = (
    x: number,
    z: number,
    rotY: number,
    boardW: number,
    boardH: number,
    postH: number,
    faceTex: THREE.CanvasTexture,
    bumpTex?: THREE.CanvasTexture
  ) => {
    const signGroup = new THREE.Group();
    signGroup.position.set(x, 0, z);
    signGroup.rotation.y = rotY;

    // Stone base footings
    const halfW = boardW * 0.46;
    [-halfW, halfW].forEach((px) => {
      const footing = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.34, 0.38), trimStoneMat);
      footing.position.set(px, 0.17, 0);
      footing.castShadow = true;
      footing.receiveShadow = true;
      signGroup.add(footing);

      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, postH, 0.16), woodTrimMat);
      post.position.set(px, postH * 0.5 + 0.12, 0);
      post.castShadow = true;
      post.receiveShadow = true;
      signGroup.add(post);

      // Decorative brass post finial collar
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.08, 8), brassMat);
      collar.position.set(px, postH + 0.12, 0);
      signGroup.add(collar);
    });

    // Timber backing panel
    const boardY = postH - boardH * 0.5 - 0.12;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(boardW + 0.14, boardH + 0.12, 0.11), woodTrimMat);
    panel.position.set(0, boardY, 0);
    panel.castShadow = true;
    panel.receiveShadow = true;
    signGroup.add(panel);

    // Front & back carved sign faces
    const faceMat = new THREE.MeshStandardMaterial({
      map: faceTex,
      bumpMap: bumpTex || textures.woodTimberBump,
      bumpScale: bumpTex ? 0.045 : 0.025,
      roughness: 0.84,
      metalness: 0.0,
      envMapIntensity: 0.28,
    });
    const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardH), faceMat);
    frontFace.position.set(0, boardY, 0.06);
    signGroup.add(frontFace);

    const backFace = new THREE.Mesh(new THREE.PlaneGeometry(boardW, boardH), faceMat);
    backFace.position.set(0, boardY, -0.06);
    backFace.rotation.y = Math.PI;
    signGroup.add(backFace);

    // Pitched Himalayan slate/timber rain-cap sheltering the carved wood
    const capGeo = new THREE.BoxGeometry(boardW + 0.42, 0.08, 0.56);
    const capL = new THREE.Mesh(capGeo, metalRoofMat);
    capL.position.set(0, postH + 0.18, 0.14);
    capL.rotation.x = 0.24;
    capL.castShadow = true;
    signGroup.add(capL);

    const capR = new THREE.Mesh(capGeo, metalRoofMat);
    capR.position.set(0, postH + 0.18, -0.14);
    capR.rotation.x = -0.24;
    capR.castShadow = true;
    signGroup.add(capR);

    // Winter snow dusting on signboard hood
    const capSnow = new THREE.Mesh(
      new THREE.BoxGeometry(boardW + 0.4, 0.08, 0.78),
      winterSnowMat
    );
    capSnow.position.set(x, postH + 0.27, z);
    capSnow.rotation.y = rotY;
    winterSnowGroup.add(capSnow);

    group.add(signGroup);
    shadowCasters.push(signGroup);
    collisions.addBoxCenter(x, z, Math.max(0.7, boardW * 0.42), Math.max(0.7, boardW * 0.42), postH, false);
  };

  // Grand freestanding carved wooden entrance signboard greeting pilgrims along South Approach
  addCarvedWoodenSignboard(
    4.65,
    27.2,
    -0.36,
    2.45,
    0.94,
    2.32,
    textures.southGateSignColor,
    textures.southGateSignBump
  );
  // Directional carved wooden trail sign beside East Bridge Gate
  addCarvedWoodenSignboard(24.4, 3.15, -Math.PI * 0.35, 1.55, 0.68, 1.92, textures.eastPathSignColor);
  // Directional carved wooden trail sign beside West Deodar Forest Gate
  addCarvedWoodenSignboard(-24.3, -1.15, Math.PI * 0.35, 1.55, 0.68, 1.92, textures.westPathSignColor);

  // =========================================================================
  // 3. MAIN JAGESHWAR TEMPLE (RIGHT-CENTER COURTYARD: MANDAPA + GARBHAGRIHA + SHIKHARA)
  // =========================================================================
  const mainTemple = new THREE.Group();
  mainTemple.position.set(MAIN_X, 0, 0);

  // Slightly raised smooth stone floor spanning Mandapa & Sanctum
  const hallFloor = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.16, 17.8), flagstoneMat);
  hallFloor.position.set(0, 0.0, -4.7);
  hallFloor.receiveShadow = true;
  mainTemple.add(hallFloor);

  const mandapaWallH = 3.8;
  // Mandapa West & East side walls with deep stone base plinth, mid-wall stringcourse moldings & pilasters
  [-5.75, 5.75].forEach((wx) => {
    const outSign = wx > 0 ? 1 : -1;
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.68, mandapaWallH, 10.2), templeStoneMat);
    wall.position.set(wx, mandapaWallH * 0.5, -1.0);
    wall.castShadow = true;
    wall.receiveShadow = true;
    mainTemple.add(wall);

    // Deep stepped base plinth molding & mid-wall stringcourse molding
    const baseMold = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.42, 10.55), trimStoneMat);
    baseMold.position.set(wx + outSign * 0.08, 0.21, -1.0);
    baseMold.receiveShadow = true;
    mainTemple.add(baseMold);

    const midBand = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 10.45), trimStoneMat);
    midBand.position.set(wx + outSign * 0.08, 1.95, -1.0);
    mainTemple.add(midBand);

    const midShadowGroove = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.1, 10.4), darkRecessMat);
    midShadowGroove.position.set(wx + outSign * 0.06, 1.78, -1.0);
    mainTemple.add(midShadowGroove);

    // Exterior carved vertical stone pilasters along Mandapa walls
    [-5.2, -2.5, 0.3, 3.1].forEach((pz) => {
      const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.24, mandapaWallH - 0.5, 0.42), trimStoneMat);
      pilaster.position.set(wx + outSign * 0.42, mandapaWallH * 0.5, pz);
      pilaster.castShadow = true;
      mainTemple.add(pilaster);
    });

    collisions.addBoxCenter(MAIN_X + wx, -1.0, 0.85, 10.2, mandapaWallH + 1.5, true);
  });

  // Mandapa South front wall split for carved entrance doorway (x = -1.75 to +1.75)
  [-3.85, 3.85].forEach((wx) => {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(4.2, mandapaWallH, 0.74), templeStoneMat);
    seg.position.set(wx, mandapaWallH * 0.5, 4.0);
    seg.castShadow = true;
    seg.receiveShadow = true;
    mainTemple.add(seg);

    // Stepped South facade base plinth & mid-wall stone moldings
    const fBase = new THREE.Mesh(new THREE.BoxGeometry(4.36, 0.42, 0.98), trimStoneMat);
    fBase.position.set(wx, 0.21, 4.08);
    mainTemple.add(fBase);

    const fMid = new THREE.Mesh(new THREE.BoxGeometry(4.3, 0.22, 0.92), trimStoneMat);
    fMid.position.set(wx, 1.95, 4.06);
    mainTemple.add(fMid);

    collisions.addBoxCenter(MAIN_X + wx, 4.0, 4.2, 0.85, mandapaWallH + 1.5, true);
  });

  // Thick layered overhanging stone cornices crowning the Mandapa perimeter
  const mandapaCorniceShadow = new THREE.Mesh(new THREE.BoxGeometry(12.35, 0.14, 10.65), darkRecessMat);
  mandapaCorniceShadow.position.set(0, mandapaWallH - 0.34, -1.0);
  mainTemple.add(mandapaCorniceShadow);

  const mandapaCornice1 = new THREE.Mesh(new THREE.BoxGeometry(12.75, 0.22, 11.05), trimStoneMat);
  mandapaCornice1.position.set(0, mandapaWallH - 0.16, -1.0);
  mandapaCornice1.castShadow = true;
  mainTemple.add(mandapaCornice1);

  const mandapaCornice2 = new THREE.Mesh(new THREE.BoxGeometry(13.15, 0.2, 11.45), trimStoneMat);
  mandapaCornice2.position.set(0, mandapaWallH + 0.04, -1.0);
  mandapaCornice2.castShadow = true;
  mainTemple.add(mandapaCornice2);

  // Carved Doorway Architrave & Bilingual Wooden/Brass Entrance Lintel Board
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(4.25, 1.06, 0.96), trimStoneMat);
  doorHeader.position.set(0, 3.3, 4.0);
  doorHeader.castShadow = true;
  mainTemple.add(doorHeader);

  [-1.78, 1.78].forEach((jx) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.48, 3.0, 1.02), trimStoneMat);
    jamb.position.set(jx, 1.5, 4.0);
    jamb.castShadow = true;
    mainTemple.add(jamb);
  });

  // Carved bilingual wooden/brass entrance lintel plaque ("श्री ज्योतिर्लिंग जागेश्वर मंदिर / Shri Jyotirlinga Jageshwar Temple")
  const mandapaLintelMat = new THREE.MeshStandardMaterial({
    map: textures.mandapaLintelColor,
    bumpMap: textures.mandapaLintelBump,
    bumpScale: 0.045,
    roughness: 0.82,
    metalness: 0.04,
    envMapIntensity: 0.32,
  });
  const lintelFrame = new THREE.Mesh(new THREE.BoxGeometry(3.86, 0.94, 0.14), darkTimberMat);
  lintelFrame.position.set(0, 3.34, 4.52);
  lintelFrame.castShadow = true;
  mainTemple.add(lintelFrame);

  const lintelPlaque = new THREE.Mesh(new THREE.PlaneGeometry(3.72, 0.84), mandapaLintelMat);
  lintelPlaque.position.set(0, 3.34, 4.6);
  mainTemple.add(lintelPlaque);

  // Procedural marigold flower garlands draped across the bilingual entrance lintel
  const doorwayGarland = buildMarigoldSwagGarland(
    3.8,
    3,
    0.3,
    marigoldMat,
    goldFlowerMat,
    mangoLeafMat
  );
  doorwayGarland.position.set(0, 2.94, 4.64);
  mainTemple.add(doorwayGarland);

  // Physical 3D Swinging Brass Bells hanging at the Main Mandapa Entrance doorway
  const mandapaBellBar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.1, 8), brassMat);
  mandapaBellBar.rotation.z = Math.PI / 2;
  mandapaBellBar.position.set(0, 2.84, 4.02);
  mainTemple.add(mandapaBellBar);

  const mandapaBellSpecs: Array<{ x: number; chain: number; scale: number; phase: number; stiff: number }> = [
    { x: 0.0, chain: 0.42, scale: 1.02, phase: 0.0, stiff: 16.5 },
    { x: -0.92, chain: 0.34, scale: 0.76, phase: 1.15, stiff: 19.5 },
    { x: 0.92, chain: 0.34, scale: 0.76, phase: 2.3, stiff: 18.8 },
  ];
  mandapaBellSpecs.forEach((spec) => {
    const { pivot, clapper } = buildSwingingBrassBell(brassMat, spec.chain, spec.scale);
    pivot.position.set(spec.x, 2.84, 4.02);
    mainTemple.add(pivot);
    swingingBells.push({
      zone: 'mandapa',
      worldX: MAIN_X + spec.x,
      worldZ: 4.02,
      pivot,
      clapper,
      angleX: 0,
      angleZ: 0,
      velX: 0,
      velZ: 0,
      stiffness: spec.stiff,
      phaseOffset: spec.phase,
    });
  });

  // Standing Black Wrought-Iron Bell Frame with Swinging Brass Bell beside the Mandapa Entrance
  const ironBellPos = { x: 4.35, z: 5.15 };
  const ironBellStand = new THREE.Group();
  ironBellStand.position.set(ironBellPos.x, 0, ironBellPos.z);
  ironBellStand.rotation.y = -0.24;

  const ironFooting = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.22, 0.64), trimStoneMat);
  ironFooting.position.y = 0.11;
  ironFooting.castShadow = true;
  ironFooting.receiveShadow = true;
  ironBellStand.add(ironFooting);

  [-0.58, 0.58].forEach((ix) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.045, 2.45, 10), ironMat);
    leg.position.set(ix, 1.38, 0);
    leg.castShadow = true;
    ironBellStand.add(leg);

    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 8), brassMat);
    finial.position.set(ix, 2.64, 0);
    ironBellStand.add(finial);
  });

  // Crossbar + decorative wrought-iron curved top arch
  const ironCrossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.34, 8), ironMat);
  ironCrossbar.rotation.z = Math.PI / 2;
  ironCrossbar.position.y = 2.52;
  ironBellStand.add(ironCrossbar);

  const ironArch = new THREE.Mesh(
    new THREE.TorusGeometry(0.58, 0.028, 8, 18, Math.PI),
    ironMat
  );
  ironArch.position.y = 2.52;
  ironBellStand.add(ironArch);

  const standBell = buildSwingingBrassBell(brassMat, 0.48, 1.15);
  standBell.pivot.position.set(0, 2.52, 0);
  ironBellStand.add(standBell.pivot);
  swingingBells.push({
    zone: 'mandapa',
    worldX: MAIN_X + ironBellPos.x,
    worldZ: ironBellPos.z,
    pivot: standBell.pivot,
    clapper: standBell.clapper,
    angleX: 0,
    angleZ: 0,
    velX: 0,
    velZ: 0,
    stiffness: 15.2,
    phaseOffset: 1.7,
  });

  mainTemple.add(ironBellStand);
  collisions.addBoxCenter(MAIN_X + ironBellPos.x, ironBellPos.z, 1.5, 0.72, 2.7, false);

  // Interior Mandapa carved stone pillars (4 pillars along edges leaving wide central aisle)
  [
    [-3.6, 1.2],
    [3.6, 1.2],
    [-3.6, -3.2],
    [3.6, -3.2],
  ].forEach(([px, pz]) => {
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.45, 0.75), trimStoneMat);
    pBase.position.set(px, 0.25, pz);
    mainTemple.add(pBase);

    const pShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 3.0, 8), templeStoneMat);
    pShaft.position.set(px, 1.95, pz);
    pShaft.castShadow = true;
    mainTemple.add(pShaft);

    const pCap = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.36, 0.78), trimStoneMat);
    pCap.position.set(px, 3.6, pz);
    mainTemple.add(pCap);

    collisions.addBoxCenter(MAIN_X + px, pz, 0.78, 0.78, 3.8, false);
  });

  // Two Sculpted Stone Guardian Statues (Dvarapalas) wearing garlands & holding traditional Trishul attributes
  const guardianL = buildGuardianStatue(
    templeStoneMat,
    trimStoneMat,
    marigoldMat,
    goldFlowerMat,
    brassMat,
    -1
  );
  guardianL.position.set(-2.55, 0, 4.78);
  mainTemple.add(guardianL);
  collisions.addBoxCenter(MAIN_X - 2.55, 4.78, 1.05, 1.05, 2.5, false);

  const guardianR = buildGuardianStatue(
    templeStoneMat,
    trimStoneMat,
    marigoldMat,
    goldFlowerMat,
    brassMat,
    1
  );
  guardianR.position.set(2.55, 0, 4.78);
  mainTemple.add(guardianR);
  collisions.addBoxCenter(MAIN_X + 2.55, 4.78, 1.05, 1.05, 2.5, false);

  // Traditional royal-blue ASI heritage notice plaque mounted on the left front Mandapa stone wall
  const blueNoticeFrame = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.96, 0.08), darkTimberMat);
  blueNoticeFrame.position.set(-4.35, 1.98, 4.5);
  mainTemple.add(blueNoticeFrame);
  const blueNoticeFace = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 0.84), royalNoticeBlueMat);
  blueNoticeFace.position.set(-4.35, 1.98, 4.55);
  mainTemple.add(blueNoticeFace);
  for (let nl = 0; nl < 4; nl++) {
    const textBar = new THREE.Mesh(new THREE.PlaneGeometry(1.06 - (nl % 2) * 0.2, 0.045), whiteFlowerMat);
    textBar.position.set(-4.35, 2.2 - nl * 0.15, 4.56);
    mainTemple.add(textBar);
  }

  // Vibrant marigold & hibiscus flower offering mounds beside the Main Mandapa threshold
  const mainOfferingL = buildFlowerOfferingMound(0.68, marigoldMat, goldFlowerMat, redBlossomMat, mangoLeafMat, 3);
  mainOfferingL.position.set(-1.75, 0.02, 5.25);
  mainTemple.add(mainOfferingL);

  const mainOfferingR = buildFlowerOfferingMound(0.56, marigoldMat, goldFlowerMat, redBlossomMat, mangoLeafMat, 7);
  mainOfferingR.position.set(1.78, 0.02, 5.15);
  mainTemple.add(mainOfferingR);

  // Carved Stone Nandi Statue seated on a stepped plinth facing North toward the Mandapa & Shivling
  const nandiPos = { x: 0, z: 8.2 };
  const nandiStatue = buildNandiStatue(
    templeStoneMat,
    trimStoneMat,
    marigoldMat,
    goldFlowerMat,
    brassMat
  );
  nandiStatue.position.set(nandiPos.x, 0, nandiPos.z);
  nandiStatue.rotation.y = Math.PI; // Faces North (-Z) straight into the Mandapa & Garbhagriha
  mainTemple.add(nandiStatue);
  collisions.addBoxCenter(MAIN_X + nandiPos.x, nandiPos.z, 1.52, 2.04, 1.5, false);

  // Authentic Low-Pitched Grey-Blue Hipped Slate/Metal Roof over Mandapa with timber eaves & rafters
  const eavesTrim = new THREE.Mesh(new THREE.BoxGeometry(13.85, 0.18, 11.95), darkTimberMat);
  eavesTrim.position.set(0, mandapaWallH + 0.18, -1.0);
  eavesTrim.castShadow = true;
  mainTemple.add(eavesTrim);

  // Exposed dark timber eave rafter tails beneath the South roof overhang
  for (let rx = -6.2; rx <= 6.2; rx += 1.24) {
    const rafter = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.65), darkTimberMat);
    rafter.position.set(rx, mandapaWallH + 0.1, 4.75);
    mainTemple.add(rafter);
  }

  // Broad low-pitched hipped grey-blue slate/metal roof (2 gentle stepped eaves)
  const lowerRoofGeo = new THREE.CylinderGeometry(3.8, 10.1, 1.48, 4);
  lowerRoofGeo.rotateY(Math.PI / 4);
  lowerRoofGeo.scale(1.06, 1.0, 0.92);
  const lowerRoof = new THREE.Mesh(lowerRoofGeo, metalRoofMat);
  lowerRoof.position.set(0, mandapaWallH + 1.0, -1.0);
  lowerRoof.castShadow = true;
  lowerRoof.receiveShadow = true;
  mainTemple.add(lowerRoof);

  const upperCapGeo = new THREE.ConeGeometry(4.1, 0.92, 4);
  upperCapGeo.rotateY(Math.PI / 4);
  upperCapGeo.scale(1.06, 1.0, 0.92);
  const upperCap = new THREE.Mesh(upperCapGeo, metalRoofMat);
  upperCap.position.set(0, mandapaWallH + 2.18, -1.0);
  upperCap.castShadow = true;
  mainTemple.add(upperCap);

  // Winter snow caps draped cleanly over the low-pitched Mandapa hipped slate roof
  const mandapaLowerSnowGeo = new THREE.CylinderGeometry(3.82, 10.05, 1.32, 4);
  mandapaLowerSnowGeo.rotateY(Math.PI / 4);
  mandapaLowerSnowGeo.scale(1.06, 1.0, 0.92);
  const mandapaLowerSnow = new THREE.Mesh(mandapaLowerSnowGeo, winterSnowMat);
  mandapaLowerSnow.position.set(MAIN_X, mandapaWallH + 1.15, -1.0);
  winterSnowGroup.add(mandapaLowerSnow);

  const mandapaUpperSnowGeo = new THREE.ConeGeometry(4.18, 0.88, 4);
  mandapaUpperSnowGeo.rotateY(Math.PI / 4);
  mandapaUpperSnowGeo.scale(1.06, 1.0, 0.92);
  const mandapaUpperSnow = new THREE.Mesh(mandapaUpperSnowGeo, winterSnowMat);
  mandapaUpperSnow.position.set(MAIN_X, mandapaWallH + 2.28, -1.0);
  winterSnowGroup.add(mandapaUpperSnow);

  const mandapaFinial = new THREE.Mesh(createKalashaGeometry(0.9), brassMat);
  mandapaFinial.position.set(0, mandapaWallH + 2.6, -1.0);
  mainTemple.add(mandapaFinial);

  // =========================================================================
  // INNER SANCTUM (GARBHAGRIHA): GOLDEN-LIT SACRED CHAMBER
  // z from -6.0 to -13.5, x from -4.2 to +4.2
  // =========================================================================
  // Partition wall between Mandapa & Sanctum with wide enterable gilded doorway (x = -1.65..+1.65)
  [-3.8, 3.8].forEach((wx) => {
    const partWall = new THREE.Mesh(new THREE.BoxGeometry(4.4, mandapaWallH + 0.5, 0.85), templeStoneMat);
    partWall.position.set(wx, (mandapaWallH + 0.5) * 0.5, -6.0);
    partWall.castShadow = true;
    partWall.receiveShadow = true;
    mainTemple.add(partWall);
    collisions.addBoxCenter(MAIN_X + wx, -6.0, 4.4, 0.9, 5.0, true);
  });

  const sanctumLintel = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.4, 0.95), trimStoneMat);
  sanctumLintel.position.set(0, 3.6, -6.0);
  mainTemple.add(sanctumLintel);

  // Brass-trimmed inner sanctum entrance threshold & ornamental doorway surround
  [-1.64, 1.64].forEach((jx) => {
    const goldJamb = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.95, 0.98), brassMat);
    goldJamb.position.set(jx, 1.5, -6.0);
    mainTemple.add(goldJamb);
  });
  const goldTopBar = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.22, 1.0), brassMat);
  goldTopBar.position.set(0, 2.95, -6.0);
  mainTemple.add(goldTopBar);

  // Sanctum West, East, and North thick exterior stone walls
  const sanctumH = 4.5;
  [-4.15, 4.15].forEach((wx) => {
    const sWall = new THREE.Mesh(new THREE.BoxGeometry(0.95, sanctumH, 7.8), templeStoneMat);
    sWall.position.set(wx, sanctumH * 0.5, -9.8);
    sWall.castShadow = true;
    sWall.receiveShadow = true;
    mainTemple.add(sWall);
    collisions.addBoxCenter(MAIN_X + wx, -9.8, 1.05, 7.8, 12.0, true);
  });

  const sanctumBack = new THREE.Mesh(new THREE.BoxGeometry(9.25, sanctumH, 0.95), templeStoneMat);
  sanctumBack.position.set(0, sanctumH * 0.5, -13.5);
  sanctumBack.castShadow = true;
  sanctumBack.receiveShadow = true;
  mainTemple.add(sanctumBack);
  collisions.addBoxCenter(MAIN_X, -13.5, 9.25, 1.05, 12.0, true);

  // Corbelled Sanctum ceiling slab
  const sanctumCeiling = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.5, 8.2), trimStoneMat);
  sanctumCeiling.position.set(0, sanctumH + 0.2, -9.8);
  mainTemple.add(sanctumCeiling);

  // Polished Reflective Golden-Toned Inner Sanctum Floor
  const sanctumFloor = new THREE.Mesh(new THREE.BoxGeometry(7.32, 0.05, 6.72), sanctumGoldFloorMat);
  sanctumFloor.position.set(0, 0.085, -9.7);
  sanctumFloor.receiveShadow = true;
  mainTemple.add(sanctumFloor);

  // Ornate Golden-Embossed Repoussé Wall Cladding Panels inside Garbhagriha (North, East, West, South inner faces)
  const goldNorthPanel = new THREE.Mesh(new THREE.PlaneGeometry(7.24, 4.05), sanctumGoldWallMat);
  goldNorthPanel.position.set(0, 2.15, -12.99);
  mainTemple.add(goldNorthPanel);

  const goldWestPanel = new THREE.Mesh(new THREE.PlaneGeometry(6.62, 4.05), sanctumGoldWallMat);
  goldWestPanel.rotation.y = Math.PI / 2;
  goldWestPanel.position.set(-3.64, 2.15, -9.7);
  mainTemple.add(goldWestPanel);

  const goldEastPanel = new THREE.Mesh(new THREE.PlaneGeometry(6.62, 4.05), sanctumGoldWallMat);
  goldEastPanel.rotation.y = -Math.PI / 2;
  goldEastPanel.position.set(3.64, 2.15, -9.7);
  mainTemple.add(goldEastPanel);

  // Brass baseboard & crown molding strips framing the golden sanctum chamber
  [0.24, 4.18].forEach((my) => {
    const northTrim = new THREE.Mesh(new THREE.BoxGeometry(7.28, 0.12, 0.08), brassMat);
    northTrim.position.set(0, my, -12.96);
    mainTemple.add(northTrim);

    [-3.62, 3.62].forEach((tx) => {
      const sideTrim = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 6.66), brassMat);
      sideTrim.position.set(tx, my, -9.7);
      mainTemple.add(sideTrim);
    });
  });

  // Hanging Ornamental Brass Umbrellas (Chhatris) & Swinging Brass Bells inside the Sanctum Ceiling
  const centerChhatri = buildSanctumChhatri(brassMat, 1.32);
  centerChhatri.position.set(0, sanctumH - 0.05, -10.35);
  mainTemple.add(centerChhatri);

  [-1.75, 1.75].forEach((cx) => {
    const sideChhatri = buildSanctumChhatri(brassMat, 0.85);
    sideChhatri.position.set(cx, sanctumH - 0.05, -10.35);
    mainTemple.add(sideChhatri);
  });

  // 4 hanging interior brass bells suspended gracefully in the golden chamber
  const sanctumBellCoords: Array<[number, number, number]> = [
    [-1.45, -7.8, 0.82],
    [1.45, -7.8, 0.82],
    [-2.05, -10.1, 0.72],
    [2.05, -10.1, 0.72],
  ];
  sanctumBellCoords.forEach(([bx, bz, sc], bi) => {
    const { pivot, clapper } = buildSwingingBrassBell(brassMat, 0.72, sc);
    pivot.position.set(bx, sanctumH - 0.06, bz);
    mainTemple.add(pivot);
    swingingBells.push({
      zone: 'mandapa',
      worldX: MAIN_X + bx,
      worldZ: bz,
      pivot,
      clapper,
      angleX: 0,
      angleZ: 0,
      velX: 0,
      velZ: 0,
      stiffness: 17.5 + bi * 0.6,
      phaseOffset: 0.7 + bi * 1.1,
    });
  });

  // Crimson ceremonial silk backdrop curtain & arched gilded brass Torana behind the Shivling altar
  const backdropCurtain = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.35), crimsonVelvetMat);
  backdropCurtain.position.set(0, 1.88, -12.88);
  mainTemple.add(backdropCurtain);

  const sanctumToranaArch = new THREE.Mesh(
    new THREE.TorusGeometry(1.48, 0.065, 10, 26, Math.PI),
    brassMat
  );
  sanctumToranaArch.position.set(0, 2.05, -12.78);
  mainTemple.add(sanctumToranaArch);

  [-1.48, 1.48].forEach((tx) => {
    const tCol = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 2.0, 10), brassMat);
    tCol.position.set(tx, 1.08, -12.78);
    mainTemple.add(tCol);
  });

  // Hanging Brass Abhishek Galantika (sacred water-drip vessel suspended cleanly above the Shivling)
  const galantikaGroup = new THREE.Group();
  galantikaGroup.position.set(0, 2.55, -10.35);
  const gPotPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.03, 0.04),
    new THREE.Vector2(0.15, 0.14),
    new THREE.Vector2(0.17, 0.25),
    new THREE.Vector2(0.11, 0.34),
    new THREE.Vector2(0.14, 0.38),
  ];
  const gPot = new THREE.Mesh(new THREE.LatheGeometry(gPotPts, 16), copperMat);
  galantikaGroup.add(gPot);
  for (let ci = 0; ci < 3; ci++) {
    const ca = (ci / 3) * Math.PI * 2;
    const gChain = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.05, 5), brassMat);
    gChain.position.set(Math.cos(ca) * 0.12, 0.86, Math.sin(ca) * 0.12);
    galantikaGroup.add(gChain);
  }
  mainTemple.add(galantikaGroup);

  // Tall Tiered Nagara Shikhara crowning the Main Jageshwar Garbhagriha with protective canopy & flag
  const mainSanctumShikhara = buildNagaraShikharaGroup(
    6.4,
    8.4,
    11,
    templeStoneMat,
    trimStoneMat,
    darkRecessMat,
    false
  );
  mainSanctumShikhara.group.position.set(0, sanctumH + 0.45, -9.8);
  mainTemple.add(mainSanctumShikhara.group);

  // Protective Himalayan teal-blue railed upper pavilion & slate roof + brass kalasha atop Main Shikhara
  const mainShikharaCanopyTop = addHimalayanCanopyRoof(
    mainSanctumShikhara.group,
    mainSanctumShikhara.topY - 0.18,
    1.28,
    2.85,
    slateBlueCanopyMat,
    darkTimberMat,
    brassMat,
    winterSnowGroup,
    MAIN_X,
    -9.8,
    winterSnowMat,
    tealPavilionRailMat
  );
  const mainFlag = buildFlutteringFlag(1.7, 0.74, 2.75, brassMat, flagMat, animatedFlags, 0.2);
  mainFlag.position.set(0.42, sanctumH + 0.45 + mainShikharaCanopyTop - 0.55, -9.6);
  mainTemple.add(mainFlag);

  // Winter snow caps on Main Sanctum Shikhara ledges
  [0.18, 0.48, 0.76].forEach((frac) => {
    const w = 6.4 * (1 - Math.pow(frac, 1.46) * 0.62) + 0.14;
    const ledgeSnow = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, w), winterSnowMat);
    ledgeSnow.position.set(MAIN_X, sanctumH + 0.5 + frac * 8.4, -9.8);
    winterSnowGroup.add(ledgeSnow);
  });

  // =========================================================================
  // CENTERPIECE SHIVLING ALTAR: CEREMONIAL CLOTH, CHANDAN TRIPUNDRA,
  // FLOWER GARLANDS, 5-HOODED BRASS SERPENT CANOPY, TRISHUL & COPPER KALASH
  // =========================================================================
  const shivlingGroup = new THREE.Group();
  shivlingGroup.position.set(0, 0.1, -10.35);

  // Stepped brass-trimmed sacred altar pedestal
  const altarBase = new THREE.Mesh(new THREE.BoxGeometry(2.34, 0.28, 2.34), trimStoneMat);
  altarBase.position.y = 0.14;
  altarBase.receiveShadow = true;
  shivlingGroup.add(altarBase);

  const altarBrassRim = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.05, 2.38), brassMat);
  altarBrassRim.position.y = 0.29;
  shivlingGroup.add(altarBrassRim);

  // Traditional patterned yellow-and-red silk ceremonial cloth draped gracefully across pedestal & pitha
  const clothDrapeTop = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.04, 2.14), ceremonialClothMat);
  clothDrapeTop.position.y = 0.31;
  shivlingGroup.add(clothDrapeTop);

  // Front & side overhanging ceremonial cloth skirts with gentle pleated folds
  const clothSkirtFront = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 0.26), ceremonialClothMat);
  clothSkirtFront.position.set(0, 0.18, 1.08);
  shivlingGroup.add(clothSkirtFront);

  [-1.08, 1.08].forEach((sx) => {
    const sideSkirt = new THREE.Mesh(new THREE.PlaneGeometry(2.14, 0.26), ceremonialClothMat);
    sideSkirt.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    sideSkirt.position.set(sx, 0.18, 0);
    shivlingGroup.add(sideSkirt);
  });

  // Draped ceremonial yellow-and-red cloth cone wrapping the lower yoni-pitha
  const clothWrap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.94, 0.36, 24, 1, true),
    ceremonialClothMat
  );
  clothWrap.position.y = 0.49;
  shivlingGroup.add(clothWrap);

  const pithaBase = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.86, 0.34, 24), basaltMat);
  pithaBase.position.y = 0.47;
  shivlingGroup.add(pithaBase);

  // Carved brass-accented yoni-pitha rim & north spout
  const pithaRim = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.088, 10, 24), basaltMat);
  pithaRim.rotation.x = Math.PI / 2;
  pithaRim.position.y = 0.64;
  shivlingGroup.add(pithaRim);

  const pithaBrassBand = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.025, 8, 24), brassMat);
  pithaBrassBand.rotation.x = Math.PI / 2;
  pithaBrassBand.position.y = 0.61;
  shivlingGroup.add(pithaBrassBand);

  const spout = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.72), basaltMat);
  spout.position.set(0, 0.58, -0.74);
  shivlingGroup.add(spout);

  // Smooth polished basalt lingam approximation
  const lingamShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.31, 0.58, 22), basaltMat);
  lingamShaft.position.y = 0.91;
  shivlingGroup.add(lingamShaft);

  const lingamDome = new THREE.Mesh(new THREE.SphereGeometry(0.28, 22, 16), basaltMat);
  lingamDome.scale.set(1, 0.92, 1);
  lingamDome.position.y = 1.2;
  shivlingGroup.add(lingamDome);

  // Horizontal Sandalwood & Turmeric (Chandan-Haldi) Tripundra Bands + Vermilion Bindi facing South (+Z)
  const turmericBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.296, 0.301, 0.14, 16, 1, true, -0.62, 1.24),
    goldFlowerMat
  );
  turmericBand.position.y = 0.97;
  shivlingGroup.add(turmericBand);

  [1.06, 0.97, 0.88].forEach((ty) => {
    const tripundraBand = new THREE.Mesh(
      new THREE.CylinderGeometry(0.302, 0.306, 0.024, 16, 1, true, -0.58, 1.16),
      sandalwoodMat
    );
    tripundraBand.position.y = ty;
    shivlingGroup.add(tripundraBand);
  });
  const kumkumBindi = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), redBlossomMat);
  kumkumBindi.scale.set(1, 1, 0.45);
  kumkumBindi.position.set(0, 0.97, 0.305);
  shivlingGroup.add(kumkumBindi);

  // White Jasmine Flower Garland + Lush Orange Marigold Garlands + Top Blossoms on Lingam Dome
  const flowerBeadGeo = new THREE.DodecahedronGeometry(0.048, 0);
  // Inner coiled white jasmine garland around lingam waist
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const fl = new THREE.Mesh(flowerBeadGeo, whiteFlowerMat);
    fl.position.set(Math.cos(a) * 0.35, 0.72 + Math.sin(a * 2) * 0.02, Math.sin(a) * 0.35);
    fl.scale.setScalar(0.88);
    shivlingGroup.add(fl);
  }
  // Cascading white jasmine & orange marigold mala draping gracefully over the lingam shoulders
  for (let i = 0; i < 14; i++) {
    const t = i / 13;
    const ang = (t - 0.5) * Math.PI * 1.15;
    const gx = Math.sin(ang) * 0.33;
    const gy = 1.26 - Math.cos(ang) * 0.48;
    const gz = 0.25 + Math.cos(ang) * 0.14;
    const bead = new THREE.Mesh(
      flowerBeadGeo,
      i % 2 === 0 ? whiteFlowerMat : i % 4 === 1 ? marigoldMat : goldFlowerMat
    );
    bead.position.set(gx, gy, gz);
    bead.scale.setScalar(0.84);
    shivlingGroup.add(bead);
  }
  // Outer lush orange & gold marigold garland draped around yoni-pitha rim
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const fl = new THREE.Mesh(flowerBeadGeo, i % 3 === 1 ? goldFlowerMat : marigoldMat);
    fl.position.set(Math.cos(a) * 0.62, 0.68 + Math.cos(a * 3) * 0.025, Math.sin(a) * 0.62);
    fl.scale.setScalar(1.06);
    shivlingGroup.add(fl);
  }
  // Red & white ceremonial blossoms nestled atop lingam dome
  const crownBlossoms: Array<[number, number, number, number, boolean]> = [
    [0.0, 1.46, 0.0, 0.068, false],
    [0.09, 1.42, 0.06, 0.052, true],
    [-0.08, 1.43, 0.05, 0.055, false],
    [0.04, 1.42, -0.09, 0.052, true],
    [-0.07, 1.41, -0.06, 0.048, false],
    [0.0, 1.43, 0.11, 0.05, true],
  ];
  crownBlossoms.forEach(([bx, by, bz, br, isWhite]) => {
    const fl = new THREE.Mesh(
      new THREE.DodecahedronGeometry(br, 0),
      isWhite ? whiteFlowerMat : redBlossomMat
    );
    fl.scale.set(1.1, 0.68, 1.1);
    fl.position.set(bx, by, bz);
    shivlingGroup.add(fl);
  });

  // Sacred trifoliate Bel-Patra (Bael leaf) offering resting on the Shivling dome
  [-0.55, 0, 0.55].forEach((la, li) => {
    const belLeaf = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), mangoLeafMat);
    belLeaf.scale.set(0.68, 0.22, 1.45);
    belLeaf.position.set(Math.sin(la) * 0.08, 1.435, 0.15 + (li === 1 ? 0.04 : 0));
    belLeaf.rotation.y = la;
    belLeaf.rotation.x = 0.28;
    shivlingGroup.add(belLeaf);
  });

  // Five-Hooded Brass Serpent Canopy (Nagachhatra) coiling behind & arching protectively over the Shivling
  const nagaGroup = new THREE.Group();
  const nagaCoilCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.32, 0.66, -0.34),
    new THREE.Vector3(0.0, 0.72, -0.52),
    new THREE.Vector3(0.28, 0.96, -0.46),
    new THREE.Vector3(0.0, 1.38, -0.44),
    new THREE.Vector3(0.0, 1.78, -0.26),
    new THREE.Vector3(0.0, 1.9, 0.02),
  ]);
  const nagaBody = new THREE.Mesh(new THREE.TubeGeometry(nagaCoilCurve, 26, 0.048, 10, false), brassMat);
  nagaGroup.add(nagaBody);

  // 5 Fanned Brass Cobra Hoods arching gracefully above the Lingam
  [-2, -1, 0, 1, 2].forEach((hi) => {
    const spreadAng = hi * 0.28;
    const hoodGroup = new THREE.Group();
    hoodGroup.position.set(Math.sin(spreadAng) * 0.24, 1.88 - Math.abs(hi) * 0.035, 0.02 - Math.abs(hi) * 0.03);
    hoodGroup.rotation.y = spreadAng * 0.85;
    hoodGroup.rotation.x = 0.42;

    const hoodDisc = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), brassMat);
    hoodDisc.scale.set(0.88, 1.38, 0.34);
    hoodGroup.add(hoodDisc);

    const hoodHead = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), brassMat);
    hoodHead.position.set(0, 0.09, 0.055);
    hoodGroup.add(hoodHead);

    nagaGroup.add(hoodGroup);
  });
  shivlingGroup.add(nagaGroup);

  // Tall Sacred Brass Trishul planted beside the right side of the Shivling altar
  const trishulGroup = new THREE.Group();
  trishulGroup.position.set(0.86, 0.3, -0.45);
  trishulGroup.rotation.y = -0.25;

  const trishulBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 0.1, 10), brassMat);
  trishulBase.position.y = 0.05;
  trishulGroup.add(trishulBase);

  const trishulShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 1.95, 8), brassMat);
  trishulShaft.position.y = 1.02;
  trishulGroup.add(trishulShaft);

  // Small brass Damaru tied to the Trishul shaft
  const damaruUpper = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.095, 10), copperMat);
  damaruUpper.rotation.z = Math.PI / 2;
  damaruUpper.position.set(0.055, 1.48, 0);
  trishulGroup.add(damaruUpper);
  const damaruLower = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.095, 10), copperMat);
  damaruLower.rotation.z = -Math.PI / 2;
  damaruLower.position.set(-0.055, 1.48, 0);
  trishulGroup.add(damaruLower);

  // Central spear tip & twin curved outer brass prongs
  const centerSpike = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.38, 8), brassMat);
  centerSpike.position.y = 2.16;
  trishulGroup.add(centerSpike);

  [-1, 1].forEach((ps) => {
    const prongCurve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(0, 1.76, 0),
      new THREE.Vector3(ps * 0.24, 1.82, 0),
      new THREE.Vector3(ps * 0.21, 2.22, 0)
    );
    const prong = new THREE.Mesh(new THREE.TubeGeometry(prongCurve, 12, 0.02, 7, false), brassMat);
    trishulGroup.add(prong);
  });
  shivlingGroup.add(trishulGroup);

  // Hammered Copper Kalash (sacred ceremonial water vessel with mango leaves & coconut) on left corner of altar
  const kalashGroup = new THREE.Group();
  kalashGroup.position.set(-0.82, 0.3, 0.68);
  const kalashPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.02),
    new THREE.Vector2(0.19, 0.14),
    new THREE.Vector2(0.18, 0.26),
    new THREE.Vector2(0.09, 0.34),
    new THREE.Vector2(0.13, 0.4),
    new THREE.Vector2(0.09, 0.41),
  ];
  const copperPot = new THREE.Mesh(new THREE.LatheGeometry(kalashPts, 16), copperMat);
  kalashGroup.add(copperPot);

  // 5 mango leaves fanning out of the copper kalash mouth
  for (let li = 0; li < 5; li++) {
    const la = (li / 5) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.16, 4), mangoLeafMat);
    leaf.position.set(Math.cos(la) * 0.1, 0.44, Math.sin(la) * 0.1);
    leaf.rotation.z = -Math.cos(la) * 0.65;
    leaf.rotation.x = Math.sin(la) * 0.65;
    kalashGroup.add(leaf);
  }
  const coconut = new THREE.Mesh(new THREE.SphereGeometry(0.088, 10, 8), darkTimberMat);
  coconut.scale.set(1, 1.18, 1);
  coconut.position.y = 0.47;
  kalashGroup.add(coconut);
  shivlingGroup.add(kalashGroup);

  // Two small altar-top glowing brass oil diyas right at the front corners of the Shivling pedestal
  const altarDiyaL = buildBrassDiya(brassMat, flameMat);
  altarDiyaL.group.scale.setScalar(0.55);
  altarDiyaL.group.position.set(-0.76, 0.3, 0.92);
  shivlingGroup.add(altarDiyaL.group);

  const altarDiyaR = buildBrassDiya(brassMat, flameMat);
  altarDiyaR.group.scale.setScalar(0.55);
  altarDiyaR.group.position.set(0.76, 0.3, 0.92);
  shivlingGroup.add(altarDiyaR.group);

  mainTemple.add(shivlingGroup);
  collisions.addBoxCenter(MAIN_X, -10.35, 2.38, 2.38, 1.5, false);

  // Two tall standing brass oil diyas flanking the Shivling altar
  const diyaLeft = buildBrassDiya(brassMat, flameMat);
  diyaLeft.group.position.set(-1.72, 0.1, -9.45);
  mainTemple.add(diyaLeft.group);

  const diyaRight = buildBrassDiya(brassMat, flameMat);
  diyaRight.group.position.set(1.72, 0.1, -9.45);
  mainTemple.add(diyaRight.group);

  // Warm grounded flickering point lights with physically accurate decay = 2 & limited distance
  const sanctumLight = new THREE.PointLight('#ffa642', 2.8, 9.5, 2);
  sanctumLight.position.set(0, 2.05, -9.45);
  mainTemple.add(sanctumLight);

  const sanctumBackGlow = new THREE.PointLight('#ff9836', 1.5, 7.0, 2);
  sanctumBackGlow.position.set(0, 2.6, -11.9);
  mainTemple.add(sanctumBackGlow);

  // Secondary gentle warm fill inside Mandapa
  const mandapaLight = new THREE.PointLight('#ffbc70', 1.1, 8.5, 2);
  mandapaLight.position.set(0, 3.0, -1.0);
  mainTemple.add(mandapaLight);

  group.add(mainTemple);
  shadowCasters.push(mainTemple);

  // =========================================================================
  // 4. LEFT-REAR TALL MAHAMRITYUNJAYA SHIKHARA, RIGHT TERRACOTTA MANDAPA,
  //    TALL RIGHT KEDARNATH SHIKHARA & TALL VERTICAL FLAGPOLE / MAST
  // =========================================================================
  // Mahamrityunjaya Temple (Left-Rear Courtyard): Tallest tiered Nagara stone Shikhara
  // with teal-blue lattice-railed upper pavilion, attached carved Mandapa porch, open viewable
  // Trinetra Shivling sanctum, seated Nandi, fluttering flag, and Architecture Cutaway X-Ray!
  const tall1Pos = { x: -12.6, z: -6.8 };
  const tall1StoneMat = templeStoneMat.clone();
  const tall1TrimMat = trimStoneMat.clone();
  const tall1RoofMat = slateBlueCanopyMat.clone();

  const tall1 = buildNagaraShikharaGroup(
    5.0,
    10.2,
    14,
    tall1StoneMat,
    tall1TrimMat,
    darkRecessMat,
    true
  );
  tall1.group.position.set(tall1Pos.x, 0, tall1Pos.z);

  // Open viewable warm-lit Mahamrityunjaya Garbhagriha alcove embedded into South face
  const mahaSanctumBox = new THREE.Mesh(new THREE.BoxGeometry(2.2, 2.25, 1.65), warmShrineLinerMat);
  mahaSanctumBox.position.set(0, 1.38, 2.2);
  tall1.group.add(mahaSanctumBox);

  [-1.12, 1.12].forEach((jx) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.4, 0.55), tall1TrimMat);
    jamb.position.set(jx, 1.32, 2.92);
    tall1.group.add(jamb);
  });
  const mahaLintel = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.36, 0.62), tall1TrimMat);
  mahaLintel.position.set(0, 2.62, 2.92);
  tall1.group.add(mahaLintel);

  const mahaSwag = buildMarigoldSwagGarland(
    2.4,
    2,
    0.2,
    marigoldMat,
    goldFlowerMat,
    mangoLeafMat
  );
  mahaSwag.position.set(0, 2.42, 3.22);
  tall1.group.add(mahaSwag);

  // Ancient Mahamrityunjaya Shivling with ceremonial cloth, distinctive third-eye (Trinetra) mark,
  // jasmine & marigold garlands, 3-hooded brass serpent canopy, Trishul & warm oil diyas
  const mahaLingamGrp = new THREE.Group();
  mahaLingamGrp.position.set(0, 0.28, 2.3);

  const mAltar = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.22, 1.25), tall1TrimMat);
  mAltar.position.y = 0.11;
  mahaLingamGrp.add(mAltar);

  const mCloth = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.04, 1.18), ceremonialClothMat);
  mCloth.position.y = 0.23;
  mahaLingamGrp.add(mCloth);

  const mPitha = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.24, 18), basaltMat);
  mPitha.position.y = 0.36;
  mahaLingamGrp.add(mPitha);

  const mShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 0.46, 18), basaltMat);
  mShaft.position.y = 0.66;
  mahaLingamGrp.add(mShaft);

  const mDome = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 12), basaltMat);
  mDome.position.y = 0.89;
  mahaLingamGrp.add(mDome);

  const eyeOuter = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), sandalwoodMat);
  eyeOuter.scale.set(0.65, 1.32, 0.28);
  eyeOuter.position.set(0, 0.72, 0.195);
  mahaLingamGrp.add(eyeOuter);

  const eyeIris = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), redBlossomMat);
  eyeIris.scale.set(0.75, 1.2, 0.35);
  eyeIris.position.set(0, 0.72, 0.21);
  mahaLingamGrp.add(eyeIris);

  const mBeadGeo = new THREE.DodecahedronGeometry(0.036, 0);
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const fl = new THREE.Mesh(mBeadGeo, i % 3 === 0 ? whiteFlowerMat : marigoldMat);
    fl.position.set(Math.cos(a) * 0.38, 0.5, Math.sin(a) * 0.38);
    mahaLingamGrp.add(fl);
  }
  const mTopBlossom = new THREE.Mesh(new THREE.DodecahedronGeometry(0.055, 0), whiteFlowerMat);
  mTopBlossom.scale.set(1.2, 0.6, 1.2);
  mTopBlossom.position.set(0, 1.08, 0);
  mahaLingamGrp.add(mTopBlossom);

  const mNagaArc = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.52, -0.32),
    new THREE.Vector3(0, 1.08, -0.28),
    new THREE.Vector3(0, 1.32, 0.02),
  ]);
  mahaLingamGrp.add(new THREE.Mesh(new THREE.TubeGeometry(mNagaArc, 14, 0.034, 8, false), brassMat));
  [-1, 0, 1].forEach((hi) => {
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 6), brassMat);
    hood.scale.set(0.85, 1.3, 0.32);
    hood.position.set(hi * 0.12, 1.32 - Math.abs(hi) * 0.03, 0.03);
    hood.rotation.x = 0.45;
    mahaLingamGrp.add(hood);
  });

  const mTrishul = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 1.25, 6), brassMat);
  mTrishul.position.set(0.54, 0.86, -0.15);
  mahaLingamGrp.add(mTrishul);
  const mTrishulTip = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.18, 6), brassMat);
  mTrishulTip.position.set(0.54, 1.54, -0.15);
  mahaLingamGrp.add(mTrishulTip);

  [-0.52, 0.52].forEach((dx) => {
    const d = buildBrassDiya(brassMat, flameMat);
    d.group.scale.setScalar(0.45);
    d.group.position.set(dx, 0.24, 0.46);
    mahaLingamGrp.add(d.group);
    extraDiyaFlames.push(d.flame);
  });
  tall1.group.add(mahaLingamGrp);

  const mahaSanctumLight = new THREE.PointLight('#ffa242', 1.65, 6.2, 2);
  mahaSanctumLight.position.set(0, 1.65, 2.8);
  tall1.group.add(mahaSanctumLight);
  shrineInteriorLights.push(mahaSanctumLight);

  // Attached carved stone pillared Mandapa porch in front of Mahamrityunjaya Temple
  const mahaPorchFloor = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.26, 3.0), tall1TrimMat);
  mahaPorchFloor.position.set(0, 0.13, 4.3);
  mahaPorchFloor.receiveShadow = true;
  tall1.group.add(mahaPorchFloor);

  [
    [-1.8, 5.4],
    [1.8, 5.4],
    [-1.8, 3.3],
    [1.8, 3.3],
  ].forEach(([px, pz]) => {
    const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.21, 2.65, 8), tall1StoneMat);
    pCol.position.set(px, 1.58, pz);
    pCol.castShadow = true;
    tall1.group.add(pCol);
    const pCap = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.54), tall1TrimMat);
    pCap.position.set(px, 2.98, pz);
    tall1.group.add(pCap);
  });

  const mahaPorchRoofGeo = new THREE.ConeGeometry(3.35, 1.12, 4);
  mahaPorchRoofGeo.rotateY(Math.PI / 4);
  mahaPorchRoofGeo.scale(1.08, 1.0, 0.8);
  const mahaPorchRoof = new THREE.Mesh(mahaPorchRoofGeo, tall1RoofMat);
  mahaPorchRoof.position.set(0, 3.66, 4.3);
  mahaPorchRoof.castShadow = true;
  tall1.group.add(mahaPorchRoof);

  const mahaBell = buildSwingingBrassBell(brassMat, 0.42, 0.88);
  mahaBell.pivot.position.set(0, 3.05, 5.25);
  tall1.group.add(mahaBell.pivot);
  swingingBells.push({
    zone: 'mandapa',
    worldX: tall1Pos.x,
    worldZ: tall1Pos.z + 5.25,
    pivot: mahaBell.pivot,
    clapper: mahaBell.clapper,
    angleX: 0,
    angleZ: 0,
    velX: 0,
    velZ: 0,
    stiffness: 17.2,
    phaseOffset: 2.1,
  });

  // Seated Carved Stone Nandi facing North into Mahamrityunjaya Temple
  const mahaNandi = buildNandiStatue(
    templeStoneMat,
    trimStoneMat,
    marigoldMat,
    goldFlowerMat,
    brassMat
  );
  mahaNandi.scale.setScalar(0.84);
  mahaNandi.position.set(tall1Pos.x, 0, tall1Pos.z + 7.45);
  mahaNandi.rotation.y = Math.PI;
  group.add(mahaNandi);
  shadowCasters.push(mahaNandi);
  collisions.addBoxCenter(tall1Pos.x, tall1Pos.z + 7.45, 1.35, 1.75, 1.35, false);

  // Glowing Architectural Wireframe Cutaway Overlay for Mahamrityunjaya Temple
  const cutawayWireGroup = new THREE.Group();
  const wireEdgeMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#ffd37a'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const innerChamberMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#64d8f5'),
    wireframe: true,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const innerGlowCoreMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color('#ffb84d'),
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  tall1.group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      const m = child as THREE.Mesh;
      const edges = new THREE.EdgesGeometry(m.geometry, 26);
      const line = new THREE.LineSegments(edges, wireEdgeMat);
      line.position.copy(m.position);
      line.rotation.copy(m.rotation);
      line.scale.copy(m.scale);
      cutawayWireGroup.add(line);
    }
  });

  const innerChamber = new THREE.Mesh(new THREE.BoxGeometry(2.45, 2.85, 2.45), innerChamberMat);
  innerChamber.position.set(0, 2.05, 0);
  cutawayWireGroup.add(innerChamber);

  const innerCorePillar = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 1.35, 12), innerGlowCoreMat);
  innerCorePillar.position.set(0, 1.35, 0);
  cutawayWireGroup.add(innerCorePillar);

  cutawayWireGroup.visible = false;
  tall1.group.add(cutawayWireGroup);

  const cutawayAnchors: CutawayAnchor[] = [
    {
      id: 'garbhagriha',
      en: 'Garbhagriha',
      hi: 'गर्भगृह',
      descEn: 'Innermost square sanctum chamber housing the ancient Mahamrityunjaya Shivling',
      descHi: 'शिखर अक्ष के ठीक नीचे प्राचीन महामृत्युंजय शिवलिंग का वर्गाकार गर्भगृह',
      worldPos: new THREE.Vector3(tall1Pos.x, 2.0, tall1Pos.z),
    },
    {
      id: 'mandapa',
      en: 'Mandapa',
      hi: 'मंडप',
      descEn: 'Front pillared gathering porch leading respectfully toward the sanctum',
      descHi: 'गर्भगृह के सम्मुख स्थित स्तंभित प्रार्थना मंडप',
      worldPos: new THREE.Vector3(tall1Pos.x, 2.2, tall1Pos.z + 4.3),
    },
    {
      id: 'shikhara',
      en: 'Shikhara',
      hi: 'शिखर',
      descEn: 'Curvilinear Nagara spire of stacked horizontal stone courses & ratha projections',
      descHi: 'क्षैतिज पाषाण स्तरों और रथ उभारों से निर्मित वक्र नागर शिखर',
      worldPos: new THREE.Vector3(tall1Pos.x, 8.6, tall1Pos.z),
    },
    {
      id: 'amalaka',
      en: 'Amalaka',
      hi: 'आमलक',
      descEn: 'Ribbed stone crown disc crowning the spire below the railed pavilion & kalasha',
      descHi: 'शिखर के शीर्ष पर स्थित धारीदार पाषाण आमलक चक्र',
      worldPos: new THREE.Vector3(tall1Pos.x, tall1.topY - 0.1, tall1Pos.z),
    },
  ];

  // Teal-blue lattice-railed upper pavilion & dark slate hipped canopy crowning Mahamrityunjaya Shikhara
  const tall1SnowGroup = new THREE.Group();
  tall1SnowGroup.position.set(tall1Pos.x, 0, tall1Pos.z);
  const tall1RoofTopY = addHimalayanCanopyRoof(
    tall1.group,
    tall1.topY - 0.2,
    1.28,
    2.78,
    tall1RoofMat,
    darkTimberMat,
    brassMat,
    tall1SnowGroup,
    0,
    0,
    winterSnowMat,
    tealPavilionRailMat
  );
  [4.1, 7.2, 10.6].forEach((ly, li) => {
    const lw = 5.15 - li * 0.92;
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.13, lw), winterSnowMat);
    ledge.position.y = ly;
    tall1SnowGroup.add(ledge);
  });
  winterSnowGroup.add(tall1SnowGroup);

  const mahaFlag = buildFlutteringFlag(1.65, 0.72, 2.6, brassMat, flagMat, animatedFlags, 1.4);
  mahaFlag.position.set(0.36, tall1RoofTopY - 0.55, 0.2);
  tall1.group.add(mahaFlag);

  group.add(tall1.group);
  shadowCasters.push(tall1.group);
  collisions.addBoxCenter(tall1Pos.x, tall1Pos.z, 5.6, 5.8, 15.2, true);
  collisions.addBoxCenter(tall1Pos.x - 1.95, tall1Pos.z + 4.3, 0.75, 2.8, 3.8, true);
  collisions.addBoxCenter(tall1Pos.x + 1.95, tall1Pos.z + 4.3, 0.75, 2.8, 3.8, true);

  // Companion Second Left-Rear Railed Shikhara peeking behind Mahamrityunjaya (matching reference twin silhouette)
  const twinRearPos = { x: -12.4, z: -15.6 };
  const twinRear = buildNagaraShikharaGroup(
    3.6,
    6.8,
    10,
    templeStoneMat,
    trimStoneMat,
    darkRecessMat,
    true
  );
  twinRear.group.position.set(twinRearPos.x, 0, twinRearPos.z);
  addHimalayanCanopyRoof(
    twinRear.group,
    twinRear.topY - 0.18,
    0.92,
    2.02,
    slateBlueCanopyMat,
    darkTimberMat,
    brassMat,
    winterSnowGroup,
    twinRearPos.x,
    twinRearPos.z,
    winterSnowMat,
    tealPavilionRailMat
  );
  group.add(twinRear.group);
  shadowCasters.push(twinRear.group);
  collisions.addBoxCenter(twinRearPos.x, twinRearPos.z, 4.2, 4.2, 11.2, true);

  // =========================================================================
  // 4b. RIGHT TERRACOTTA-STONE MANDAPA, TALL RIGHT KEDARNATH SHIKHARA &
  //     TALL VERTICAL WHITE FLAGPOLE / MAST (RIGHT COURTYARD ENSEMBLE)
  // =========================================================================
  const rightMandapaPos = { x: 10.2, z: 0.4 };
  const rightMandapa = new THREE.Group();
  rightMandapa.position.set(rightMandapaPos.x, 0, rightMandapaPos.z);

  const rmW = 7.4;
  const rmD = 5.8;
  const rmH = 3.05;

  // Stepped stone plinth for the Right Mandapa
  const rmPlinth = new THREE.Mesh(new THREE.BoxGeometry(rmW + 0.5, 0.36, rmD + 0.5), trimStoneMat);
  rmPlinth.position.y = 0.18;
  rmPlinth.castShadow = true;
  rmPlinth.receiveShadow = true;
  rightMandapa.add(rmPlinth);

  // Warm ochre-terracotta stone walls (open South doorway facing the lower courtyard plaza)
  const rmBack = new THREE.Mesh(new THREE.BoxGeometry(rmW, rmH, 0.65), terracottaStoneMat);
  rmBack.position.set(0, 0.36 + rmH * 0.5, -rmD * 0.5 + 0.32);
  rmBack.castShadow = true;
  rmBack.receiveShadow = true;
  rightMandapa.add(rmBack);

  [-rmW * 0.5 + 0.32, rmW * 0.5 - 0.32].forEach((wx) => {
    const sideW = new THREE.Mesh(new THREE.BoxGeometry(0.65, rmH, rmD), terracottaStoneMat);
    sideW.position.set(wx, 0.36 + rmH * 0.5, 0);
    sideW.castShadow = true;
    sideW.receiveShadow = true;
    rightMandapa.add(sideW);
  });

  [-2.35, 2.35].forEach((fx) => {
    const frontSeg = new THREE.Mesh(new THREE.BoxGeometry(2.7, rmH, 0.65), terracottaStoneMat);
    frontSeg.position.set(fx, 0.36 + rmH * 0.5, rmD * 0.5 - 0.32);
    frontSeg.castShadow = true;
    frontSeg.receiveShadow = true;
    rightMandapa.add(frontSeg);
  });

  // Carved timber doorway architrave, brackets & hanging brass bell
  const rmHeader = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.62, 0.74), darkTimberMat);
  rmHeader.position.set(0, 0.36 + rmH - 0.31, rmD * 0.5 - 0.3);
  rightMandapa.add(rmHeader);

  [-1.08, 1.08].forEach((jx) => {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.24, rmH - 0.62, 0.72), darkTimberMat);
    jamb.position.set(jx, 0.36 + (rmH - 0.62) * 0.5, rmD * 0.5 - 0.3);
    rightMandapa.add(jamb);
  });

  // Front stone threshold steps leading up to the Right Mandapa doorway
  const rmStep1 = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.18, 0.75), trimStoneMat);
  rmStep1.position.set(0, 0.09, rmD * 0.5 + 0.45);
  rightMandapa.add(rmStep1);

  const rmBell = buildSwingingBrassBell(brassMat, 0.36, 0.8);
  rmBell.pivot.position.set(0, 2.65, rmD * 0.5 - 0.15);
  rightMandapa.add(rmBell.pivot);
  swingingBells.push({
    zone: 'mandapa',
    worldX: rightMandapaPos.x,
    worldZ: rightMandapaPos.z + rmD * 0.5 - 0.15,
    pivot: rmBell.pivot,
    clapper: rmBell.clapper,
    angleX: 0,
    angleZ: 0,
    velX: 0,
    velZ: 0,
    stiffness: 18.0,
    phaseOffset: 0.9,
  });

  // Warm-lit open interior sanctuary altar inside Right Mandapa (respectful sacred Shivling & diyas)
  const rmInnerBack = new THREE.Mesh(new THREE.BoxGeometry(rmW - 1.4, rmH - 0.3, 0.18), warmShrineLinerMat);
  rmInnerBack.position.set(0, 0.36 + (rmH - 0.3) * 0.5, -rmD * 0.5 + 0.72);
  rightMandapa.add(rmInnerBack);

  const rmAltar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.34, 1.1), trimStoneMat);
  rmAltar.position.set(0, 0.53, -1.25);
  rightMandapa.add(rmAltar);
  const rmLingamBase = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.45, 0.22, 14), basaltMat);
  rmLingamBase.position.set(0, 0.81, -1.25);
  rightMandapa.add(rmLingamBase);
  const rmLingam = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.44, 14), basaltMat);
  rmLingam.position.set(0, 1.1, -1.25);
  rightMandapa.add(rmLingam);
  const rmLingamTop = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), basaltMat);
  rmLingamTop.position.set(0, 1.32, -1.25);
  rightMandapa.add(rmLingamTop);
  const rmDiya = buildBrassDiya(brassMat, flameMat);
  rmDiya.group.scale.setScalar(0.45);
  rmDiya.group.position.set(0.54, 0.7, -0.92);
  rightMandapa.add(rmDiya.group);
  extraDiyaFlames.push(rmDiya.flame);

  // Low-pitched dark charcoal-slate hipped roof with overhanging timber eaves (matching right building in reference image)
  const rmEaves = new THREE.Mesh(new THREE.BoxGeometry(rmW + 1.15, 0.16, rmD + 1.15), darkTimberMat);
  rmEaves.position.set(0, 0.36 + rmH + 0.08, 0);
  rmEaves.castShadow = true;
  rightMandapa.add(rmEaves);

  const rmRoofGeo = new THREE.ConeGeometry(5.9, 1.85, 4);
  rmRoofGeo.rotateY(Math.PI / 4);
  rmRoofGeo.scale(1.12, 1.0, 0.88);
  const rmRoof = new THREE.Mesh(rmRoofGeo, metalRoofMat);
  rmRoof.position.set(0, 0.36 + rmH + 1.08, 0);
  rmRoof.castShadow = true;
  rmRoof.receiveShadow = true;
  rightMandapa.add(rmRoof);

  const rmSnowGeo = new THREE.ConeGeometry(5.95, 1.72, 4);
  rmSnowGeo.rotateY(Math.PI / 4);
  rmSnowGeo.scale(1.12, 1.0, 0.88);
  const rmSnow = new THREE.Mesh(rmSnowGeo, winterSnowMat);
  rmSnow.position.set(rightMandapaPos.x, 0.36 + rmH + 1.2, rightMandapaPos.z);
  winterSnowGroup.add(rmSnow);

  const rmFinial = new THREE.Mesh(createKalashaGeometry(0.62), brassMat);
  rmFinial.position.set(0, 0.36 + rmH + 2.0, 0);
  rightMandapa.add(rmFinial);

  // Vibrant marigold & flower offering mound resting on the courtyard flagstones in front of Right Mandapa
  const rmOffering = buildFlowerOfferingMound(0.84, marigoldMat, goldFlowerMat, redBlossomMat, mangoLeafMat, 11);
  rmOffering.position.set(-1.35, 0.02, rmD * 0.5 + 1.35);
  rightMandapa.add(rmOffering);

  group.add(rightMandapa);
  shadowCasters.push(rightMandapa);
  collisions.addBoxCenter(rightMandapaPos.x, rightMandapaPos.z, rmW + 0.4, rmD + 0.4, 5.4, true);

  // Tall Slender Vertical White/Silver Mast / Flagpole rising high behind Right Mandapa (matching reference photo!)
  const mastPos = { x: 11.4, z: -3.55 };
  const mastGroup = new THREE.Group();
  mastGroup.position.set(mastPos.x, 0, mastPos.z);
  const mastPed = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.55, 0.76), trimStoneMat);
  mastPed.position.y = 0.275;
  mastPed.castShadow = true;
  mastGroup.add(mastPed);
  const mastCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.8, 10), ironMat);
  mastCollar.position.y = 0.92;
  mastGroup.add(mastCollar);
  const mastPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.095, 22.8, 10), mastWhiteMat);
  mastPole.position.y = 12.2;
  mastPole.castShadow = true;
  mastGroup.add(mastPole);
  const mastCrown = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.14, 0.16), ironMat);
  mastCrown.position.y = 23.62;
  mastGroup.add(mastCrown);
  [-0.18, 0, 0.18].forEach((mx) => {
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), mastWhiteMat);
    bulb.position.set(mx, 23.74, 0);
    mastGroup.add(bulb);
  });
  group.add(mastGroup);
  collisions.addBoxCenter(mastPos.x, mastPos.z, 0.9, 0.9, 6.0, false);

  // Kedarnath Temple (Tall Right Nagara Shikhara directly behind Right Mandapa):
  // Katyuri Nagara stone courses, wooden upper balcony dormer accents, teal-blue railed pavilion,
  // seated Nandi, and warm-lit sanctum displaying the conical Kedarnath Shivling!
  const tall2Pos = { x: 13.6, z: -7.8 };
  const tall2 = buildNagaraShikharaGroup(
    4.6,
    8.8,
    12,
    templeStoneMat,
    trimStoneMat,
    darkRecessMat,
    true
  );
  tall2.group.position.set(tall2Pos.x, 0, tall2Pos.z);

  // Carved wooden side dormer window overhangs visible on the tall right shikhara in reference photo
  [
    [-1.78, 7.35, 0, -Math.PI / 2],
    [0, 7.65, 1.72, 0],
  ].forEach(([dx, dy, dz, rot]) => {
    const dormer = new THREE.Group();
    dormer.position.set(dx, dy, dz);
    dormer.rotation.y = rot;
    const dFrame = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.72, 0.44), darkTimberMat);
    dormer.add(dFrame);
    const dEave = new THREE.Mesh(new THREE.BoxGeometry(1.16, 0.1, 0.62), slateBlueCanopyMat);
    dEave.position.y = 0.38;
    dormer.add(dEave);
    tall2.group.add(dormer);
  });

  // Warm-lit recessed Kedarnath sanctum niche on West-South face with conical rock-form Shivling
  const kedarAlcove = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.05, 1.35), warmShrineLinerMat);
  kedarAlcove.position.set(0, 1.24, 2.05);
  tall2.group.add(kedarAlcove);

  const kedarSwag = buildMarigoldSwagGarland(
    2.1,
    2,
    0.18,
    marigoldMat,
    goldFlowerMat,
    mangoLeafMat
  );
  kedarSwag.position.set(0, 2.25, 2.78);
  tall2.group.add(kedarSwag);

  const kedarLingamGrp = new THREE.Group();
  kedarLingamGrp.position.set(0, 0.26, 2.2);
  const kAltar = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.2, 0.96), trimStoneMat);
  kAltar.position.y = 0.1;
  kedarLingamGrp.add(kAltar);
  const kMound = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 7), basaltMat);
  kMound.scale.set(1.15, 1.0, 0.88);
  kMound.position.y = 0.56;
  kedarLingamGrp.add(kMound);
  const kBand = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.25, 0.1, 7, 1, true, -0.7, 1.4),
    sandalwoodMat
  );
  kBand.position.y = 0.58;
  kedarLingamGrp.add(kBand);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const fl = new THREE.Mesh(mBeadGeo, i % 2 === 0 ? marigoldMat : goldFlowerMat);
    fl.position.set(Math.cos(a) * 0.34, 0.3, Math.sin(a) * 0.28);
    kedarLingamGrp.add(fl);
  }
  const kDiya = buildBrassDiya(brassMat, flameMat);
  kDiya.group.scale.setScalar(0.42);
  kDiya.group.position.set(0.38, 0.2, 0.34);
  kedarLingamGrp.add(kDiya.group);
  extraDiyaFlames.push(kDiya.flame);
  tall2.group.add(kedarLingamGrp);

  const tall2RoofTopY = addHimalayanCanopyRoof(
    tall2.group,
    tall2.topY - 0.2,
    1.18,
    2.56,
    slateBlueCanopyMat,
    darkTimberMat,
    brassMat,
    winterSnowGroup,
    tall2Pos.x,
    tall2Pos.z,
    winterSnowMat,
    tealPavilionRailMat
  );
  const kedarFlag = buildFlutteringFlag(1.45, 0.64, 2.35, brassMat, flagMat, animatedFlags, 2.7);
  kedarFlag.position.set(0.32, tall2RoofTopY - 0.5, 0.16);
  tall2.group.add(kedarFlag);

  [3.95, 6.8, 9.6].forEach((ly, li) => {
    const lw = 4.75 - li * 0.88;
    const ledge = new THREE.Mesh(new THREE.BoxGeometry(lw, 0.13, lw), winterSnowMat);
    ledge.position.set(tall2Pos.x, ly, tall2Pos.z);
    winterSnowGroup.add(ledge);
  });

  // Small seated stone Nandi facing North toward Kedarnath Temple in the open east-north aisle
  const kedarNandi = buildNandiStatue(
    templeStoneMat,
    trimStoneMat,
    marigoldMat,
    goldFlowerMat,
    brassMat
  );
  kedarNandi.scale.setScalar(0.74);
  kedarNandi.position.set(16.2, 0, -4.4);
  kedarNandi.rotation.y = Math.PI * 0.78;
  group.add(kedarNandi);
  shadowCasters.push(kedarNandi);
  collisions.addBoxCenter(16.2, -4.4, 1.2, 1.5, 1.2, false);

  group.add(tall2.group);
  shadowCasters.push(tall2.group);
  collisions.addBoxCenter(tall2Pos.x, tall2Pos.z, 5.2, 5.2, 14.0, true);

  // Mid-Rear Timber & Slate Hipped Shrine Pavilion nestled between Main & Right Shikhara (matches center-rear roof in reference!)
  const midRearPos = { x: 4.8, z: -13.4 };
  const midRearGroup = new THREE.Group();
  midRearGroup.position.set(midRearPos.x, 0, midRearPos.z);
  const mrBase = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.34, 4.4), trimStoneMat);
  mrBase.position.y = 0.17;
  midRearGroup.add(mrBase);
  const mrWall = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.65, 3.8), terracottaStoneMat);
  mrWall.position.y = 1.66;
  mrWall.castShadow = true;
  mrWall.receiveShadow = true;
  midRearGroup.add(mrWall);
  const mrTimberBand = new THREE.Mesh(new THREE.BoxGeometry(4.85, 0.38, 4.05), darkTimberMat);
  mrTimberBand.position.y = 2.95;
  midRearGroup.add(mrTimberBand);
  const mrRoofGeo = new THREE.ConeGeometry(4.1, 1.55, 4);
  mrRoofGeo.rotateY(Math.PI / 4);
  mrRoofGeo.scale(1.12, 1.0, 0.92);
  const mrRoof = new THREE.Mesh(mrRoofGeo, metalRoofMat);
  mrRoof.position.y = 3.9;
  mrRoof.castShadow = true;
  midRearGroup.add(mrRoof);
  group.add(midRearGroup);
  shadowCasters.push(midRearGroup);
  collisions.addBoxCenter(midRearPos.x, midRearPos.z, 5.4, 4.6, 5.0, true);

  // Far-Right Rounded Stone Shrine with Small Blue-Framed Canopy Roof (visible on far right of reference image!)
  const farRightPos = { x: 20.6, z: 4.6 };
  const farRightGroup = new THREE.Group();
  farRightGroup.position.set(farRightPos.x, 0, farRightPos.z);
  const frBase = new THREE.Mesh(new THREE.CylinderGeometry(1.55, 1.72, 2.35, 12), terracottaStoneMat);
  frBase.position.y = 1.175;
  frBase.castShadow = true;
  frBase.receiveShadow = true;
  farRightGroup.add(frBase);
  const frDome = new THREE.Mesh(new THREE.SphereGeometry(1.55, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), terracottaStoneMat);
  frDome.position.y = 2.35;
  frDome.castShadow = true;
  farRightGroup.add(frDome);
  addHimalayanCanopyRoof(
    farRightGroup,
    3.68,
    0.76,
    1.56,
    slateBlueCanopyMat,
    darkTimberMat,
    brassMat,
    winterSnowGroup,
    farRightPos.x,
    farRightPos.z,
    winterSnowMat,
    tealPavilionRailMat
  );
  group.add(farRightGroup);
  shadowCasters.push(farRightGroup);
  collisions.addBoxCenter(farRightPos.x, farRightPos.z, 3.6, 3.6, 6.2, true);

  // =========================================================================
  // 5. SUNKEN STEPPED SQUARE KUND (FOREGROUND / LOWER COURTYARD)
  // =========================================================================
  const kundCenter = { x: KUND_X, z: KUND_Z };
  const kundGroup = new THREE.Group();
  kundGroup.position.set(kundCenter.x, 0, kundCenter.z);

  const outerW = KUND_OPEN_HALF * 2; // 6.8m square opening
  const waterSurfaceY = -1.24;

  // Low flat weathered stone coping framing the recessed square Kund opening flush with courtyard flagstones
  const curbThick = 0.42;
  const curbH = 0.09;
  const curbSpecs: Array<[number, number, number, number]> = [
    [0, -outerW * 0.5 - curbThick * 0.45, outerW + curbThick * 1.9, curbThick],
    [0, outerW * 0.5 + curbThick * 0.45, outerW + curbThick * 1.9, curbThick],
    [-outerW * 0.5 - curbThick * 0.45, 0, curbThick, outerW],
    [outerW * 0.5 + curbThick * 0.45, 0, curbThick, outerW],
  ];
  curbSpecs.forEach(([cx, cz, cw, cd]) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(cw, curbH, cd), trimStoneMat);
    curb.position.set(cx, curbH * 0.5, cz);
    curb.castShadow = true;
    curb.receiveShadow = true;
    kundGroup.add(curb);
  });

  // 5 Descending Square Stone Step Tiers on all four sides (going down from y = 0 to y = -1.35)
  const stepCount = 5;
  const stepDrop = 0.27;
  const stepTread = 0.34;
  for (let s = 0; s < stepCount; s++) {
    const innerHalf = outerW * 0.5 - (s + 1) * stepTread;
    const outerHalf = outerW * 0.5 - s * stepTread;
    const stepTopY = -(s + 1) * stepDrop;
    const riserH = stepDrop + 0.04;
    const mat = s % 2 === 0 ? templeStoneMat : wallStoneMat;
    const midOff = (innerHalf + outerHalf) * 0.5;
    const spanFull = outerHalf * 2;
    const spanSide = innerHalf * 2;

    const pieces: Array<[number, number, number, number]> = [
      [0, -midOff, spanFull, stepTread],
      [0, midOff, spanFull, stepTread],
      [-midOff, 0, stepTread, spanSide],
      [midOff, 0, stepTread, spanSide],
    ];
    pieces.forEach(([sx, sz, sw, sd]) => {
      const tread = new THREE.Mesh(new THREE.BoxGeometry(sw, riserH, sd), mat);
      tread.position.set(sx, stepTopY - riserH * 0.5, sz);
      tread.receiveShadow = true;
      tread.castShadow = true;
      kundGroup.add(tread);
    });
  }

  // Deep dark stone basin bottom & lower submerged walls beneath the water surface
  const kundBasinFloor = new THREE.Mesh(new THREE.BoxGeometry(outerW, 0.24, outerW), darkRecessMat);
  kundBasinFloor.position.y = -1.62;
  kundGroup.add(kundBasinFloor);

  // Calm dark-reflective Himalayan spring water surface at the bottom of the sunken stepped Kund
  const kundWaterTex = textures.waterRipple.clone();
  kundWaterTex.needsUpdate = true;
  kundWaterTex.repeat.set(2.0, 2.0);

  const kundWaterBump = textures.waterBump.clone();
  kundWaterBump.needsUpdate = true;
  kundWaterBump.repeat.set(2.4, 2.4);

  const waterSpan = outerW - stepCount * stepTread * 2 + 0.45; // ~3.85m
  const kundWaterGeo = new THREE.PlaneGeometry(waterSpan, waterSpan, 16, 16);
  kundWaterGeo.rotateX(-Math.PI / 2);
  const kundPosAttr = kundWaterGeo.attributes.position as THREE.BufferAttribute;
  const kundBasePos = new Float32Array(kundPosAttr.count * 2);
  for (let i = 0; i < kundPosAttr.count; i++) {
    kundBasePos[i * 2] = kundPosAttr.getX(i);
    kundBasePos[i * 2 + 1] = kundPosAttr.getZ(i);
  }

  const kundWaterMat = new THREE.MeshStandardMaterial({
    map: kundWaterTex,
    bumpMap: kundWaterBump,
    bumpScale: 0.032,
    color: new THREE.Color('#1c3336'),
    emissive: new THREE.Color('#0c1718'),
    emissiveIntensity: 0.14,
    roughness: 0.08,
    metalness: 0.48,
    envMapIntensity: 0.95,
    transparent: true,
    opacity: 0.93,
  });
  const kundWater = new THREE.Mesh(kundWaterGeo, kundWaterMat);
  kundWater.position.y = waterSurfaceY;
  kundGroup.add(kundWater);

  // Subtle warm diya light reflections shimmering on the sunken Kund water surface
  const kundShimmerMat = new THREE.MeshBasicMaterial({
    map: textures.moteGlow,
    color: new THREE.Color('#ffbe66'),
    transparent: true,
    opacity: 0.22,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const kundShimmers: THREE.Mesh[] = [];
  const kundShimmerCoords: Array<[number, number, number]> = [
    [-1.05, -0.95, 1.15],
    [0.95, 0.95, 1.05],
    [0.75, 0.0, 0.95],
    [-0.35, 1.05, 1.0],
  ];
  const shimmerGeo = new THREE.PlaneGeometry(1, 1);
  shimmerGeo.rotateX(-Math.PI / 2);
  kundShimmerCoords.forEach(([sx, sz, sc]) => {
    const sh = new THREE.Mesh(shimmerGeo, kundShimmerMat);
    sh.position.set(sx, waterSurfaceY + 0.025, sz);
    sh.scale.set(sc, 1, sc);
    kundGroup.add(sh);
    kundShimmers.push(sh);
  });

  // Carved Stone Gaumukh Water Spout (Dhara) set into East stepped wall pouring cleanly into sunken basin
  const gaumukhGroup = new THREE.Group();
  gaumukhGroup.position.set(outerW * 0.5 - 0.65, -0.45, 0);

  const spoutPlinth = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.72, 0.82), trimStoneMat);
  spoutPlinth.position.y = -0.05;
  spoutPlinth.castShadow = true;
  gaumukhGroup.add(spoutPlinth);

  const gmHead = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 0.48), templeStoneMat);
  gmHead.position.set(-0.5, 0.14, 0);
  gmHead.castShadow = true;
  gaumukhGroup.add(gmHead);

  const gmSnout = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.42, 8), trimStoneMat);
  gmSnout.rotation.z = Math.PI / 2;
  gmSnout.position.set(-0.86, 0.1, 0);
  gaumukhGroup.add(gmSnout);

  [-0.25, 0.25].forEach((ez) => {
    const ear = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.1, 0.18), trimStoneMat);
    ear.position.set(-0.46, 0.24, ez);
    ear.rotation.x = ez > 0 ? 0.32 : -0.32;
    gaumukhGroup.add(ear);
  });

  const gmMouth = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.1, 8), darkRecessMat);
  gmMouth.rotation.z = Math.PI / 2;
  gmMouth.position.set(-1.05, 0.09, 0);
  gaumukhGroup.add(gmMouth);

  kundGroup.add(gaumukhGroup);

  // Animated curved falling water stream arc from Gaumukh mouth down into sunken Kund water
  const spoutWaterTex = textures.waterRipple.clone();
  spoutWaterTex.needsUpdate = true;
  spoutWaterTex.repeat.set(1.2, 4.0);

  const splashImpactX = outerW * 0.5 - 2.22;
  const streamCurve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(outerW * 0.5 - 1.66, -0.36, 0),
    new THREE.Vector3(outerW * 0.5 - 2.05, -0.58, 0),
    new THREE.Vector3(splashImpactX, waterSurfaceY, 0)
  );
  const fallingWaterGeo = new THREE.TubeGeometry(streamCurve, 14, 0.056, 8, false);
  const fallingWaterMat = new THREE.MeshStandardMaterial({
    map: spoutWaterTex,
    color: new THREE.Color('#bcecf5'),
    emissive: new THREE.Color('#2d6c7a'),
    emissiveIntensity: 0.2,
    roughness: 0.08,
    metalness: 0.15,
    transparent: true,
    opacity: 0.82,
  });
  const fallingWaterMesh = new THREE.Mesh(fallingWaterGeo, fallingWaterMat);
  kundGroup.add(fallingWaterMesh);

  // Animated concentric splash rings & white froth collar where Gaumukh jet strikes the sunken water
  const splashRingGeo = new THREE.RingGeometry(0.07, 0.13, 22);
  splashRingGeo.rotateX(-Math.PI / 2);
  const splashRings: Array<{ mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }> = [];
  for (let sr = 0; sr < 3; sr++) {
    const sMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#d2f0f5'),
      transparent: true,
      opacity: 0.48,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    const sMesh = new THREE.Mesh(splashRingGeo, sMat);
    sMesh.position.set(splashImpactX, waterSurfaceY + 0.02, 0);
    kundGroup.add(sMesh);
    splashRings.push({ mesh: sMesh, mat: sMat, phase: sr / 3 });
  }
  const splashFrothMat = new THREE.MeshBasicMaterial({
    map: textures.moteGlow,
    color: new THREE.Color('#d6f4fa'),
    transparent: true,
    opacity: 0.52,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const splashFroth = new THREE.Mesh(shimmerGeo, splashFrothMat);
  splashFroth.position.set(splashImpactX, waterSurfaceY + 0.025, 0);
  splashFroth.scale.set(0.48, 1, 0.48);
  kundGroup.add(splashFroth);

  // Interactive Floating Clay Diyas (Kund Deepdaan) — shared lightweight geometry & materials
  const clayMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#b65d38'),
    roughness: 0.84,
    metalness: 0.04,
  });
  const deepdaanBowlPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.015),
    new THREE.Vector2(0.18, 0.065),
    new THREE.Vector2(0.16, 0.082),
    new THREE.Vector2(0.08, 0.035),
  ];
  const deepdaanBowlGeo = new THREE.LatheGeometry(deepdaanBowlPts, 14);
  const deepdaanFlameGeo = new THREE.ConeGeometry(0.036, 0.115, 7);
  const deepdaanHaloGeo = new THREE.PlaneGeometry(0.75, 0.75);
  deepdaanHaloGeo.rotateX(-Math.PI / 2);
  const deepdaanHaloMat = new THREE.MeshBasicMaterial({
    map: textures.moteGlow,
    color: new THREE.Color('#ffb84d'),
    transparent: true,
    opacity: 0.55,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  interface FloatingKundDiya {
    group: THREE.Group;
    flame: THREE.Mesh;
    x: number;
    z: number;
    vx: number;
    vz: number;
    phase: number;
  }
  const floatingDiyas: FloatingKundDiya[] = [];
  const MAX_FLOATING_DIYAS = 14;

  const deepdaanWaterLight = new THREE.PointLight('#ffaa42', 0, 7.5, 2);
  deepdaanWaterLight.position.set(0, -0.2, 0);
  kundGroup.add(deepdaanWaterLight);

  const releaseKundDiya = (fromPos?: THREE.Vector3): number => {
    if (floatingDiyas.length >= MAX_FLOATING_DIYAS) {
      const oldest = floatingDiyas.shift();
      if (oldest) {
        kundGroup.remove(oldest.group);
      }
    }

    const diyaGrp = new THREE.Group();
    const bowl = new THREE.Mesh(deepdaanBowlGeo, clayMat);
    const flame = new THREE.Mesh(deepdaanFlameGeo, flameMat);
    flame.position.y = 0.105;
    const halo = new THREE.Mesh(deepdaanHaloGeo, deepdaanHaloMat);
    halo.position.y = 0.02;
    diyaGrp.add(bowl, flame, halo);

    let startX = -1.25;
    let startZ = (floatingDiyas.length % 5 - 2) * 0.36;
    if (fromPos) {
      const lx = fromPos.x - kundCenter.x;
      const lz = fromPos.z - kundCenter.z;
      const len = Math.max(0.001, Math.hypot(lx, lz));
      startX = THREE.MathUtils.clamp((lx / len) * 1.35, -1.45, 0.95);
      startZ = THREE.MathUtils.clamp((lz / len) * 1.35, -1.45, 1.45);
    }

    const angle = Math.atan2(-startZ, -startX) + (Math.random() - 0.5) * 0.8;
    const speed = 0.1 + Math.random() * 0.06;
    diyaGrp.position.set(startX, waterSurfaceY + 0.015, startZ);
    kundGroup.add(diyaGrp);

    floatingDiyas.push({
      group: diyaGrp,
      flame,
      x: startX,
      z: startZ,
      vx: Math.cos(angle) * speed,
      vz: Math.sin(angle) * speed,
      phase: Math.random() * Math.PI * 2,
    });

    return floatingDiyas.length;
  };

  const getKundDiyaCount = () => floatingDiyas.length;

  group.add(kundGroup);
  // Sunken Kund blocks walking into water, does NOT block camera view over the descending steps
  collisions.addBoxCenter(kundCenter.x, kundCenter.z, outerW + 0.12, outerW + 0.12, 0.35, false);

  // =========================================================================
  // 6. HERITAGE INFO BOARD PAVILION
  // =========================================================================
  const boardPos = { x: -8.6, z: 18.8 };
  const boardGroup = new THREE.Group();
  boardGroup.position.set(boardPos.x, 0, boardPos.z);
  boardGroup.rotation.y = Math.PI * 0.22; // Angled welcomingly toward South entrance lane

  const boardBase = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.28, 0.72), trimStoneMat);
  boardBase.position.y = 0.14;
  boardGroup.add(boardBase);

  [-0.95, 0.95].forEach((px) => {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.25, 0.14), woodTrimMat);
    post.position.set(px, 1.25, 0);
    post.castShadow = true;
    boardGroup.add(post);
  });

  const boardBack = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.28, 0.1), woodTrimMat);
  boardBack.position.set(0, 1.5, 0);
  boardBack.castShadow = true;
  boardGroup.add(boardBack);

  const boardFaceMat = new THREE.MeshStandardMaterial({
    map: textures.heritageBoardColor,
    roughness: 0.48,
    metalness: 0.08,
  });
  const boardFace = new THREE.Mesh(new THREE.PlaneGeometry(1.78, 1.18), boardFaceMat);
  boardFace.position.set(0, 1.5, 0.06);
  boardGroup.add(boardFace);

  const boardRoof = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.12, 0.95), metalRoofMat);
  boardRoof.position.set(0, 2.42, 0);
  boardRoof.rotation.x = 0.14;
  boardRoof.castShadow = true;
  boardGroup.add(boardRoof);

  const boardSnow = new THREE.Mesh(new THREE.BoxGeometry(2.44, 0.08, 0.98), winterSnowMat);
  boardSnow.position.set(0, 2.49, 0);
  boardSnow.rotation.x = 0.14;
  boardSnow.visible = false;
  boardGroup.add(boardSnow);

  group.add(boardGroup);
  collisions.addBoxCenter(boardPos.x, boardPos.z, 2.2, 1.2, 2.5, false);

  // =========================================================================
  // 6b. DEDICATED NAMED HERITAGE SHRINES FOR THE 1-TO-8 DARSHAN SEQUENCE
  //     (Batuk Bhairav, Hanuman, Mahamrityunjaya Stele, Pushti Devi,
  //      Navdurga & Chandi-ka, Navagraha & Surya)
  // =========================================================================
  const shaktiClothMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#b62028'),
    roughness: 0.88,
    metalness: 0.0,
    side: THREE.DoubleSide,
    envMapIntensity: 0.22,
  });
  const sindoorMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#cf441a'),
    roughness: 0.88,
    metalness: 0.0,
  });

  const buildNamedNagaraShrine = (
    x: number,
    z: number,
    rotY: number,
    baseW: number,
    height: number,
    tiers: number,
    accent: 'bhairav' | 'hanuman' | 'pushti' | 'navdurga' | 'chandika' | 'surya' | 'navagraha'
  ) => {
    const built = buildNagaraShikharaGroup(
      baseW,
      height,
      tiers,
      templeStoneMat,
      trimStoneMat,
      darkRecessMat,
      true
    );
    built.group.position.set(x, 0, z);
    built.group.rotation.y = rotY;

    // Protective slate canopy on Pushti Devi temple, brass kalasha finial on all shrines
    if (accent === 'pushti') {
      addHimalayanCanopyRoof(
        built.group,
        built.topY - 0.14,
        0.74,
        1.58,
        slateBlueCanopyMat,
        darkTimberMat,
        brassMat,
        winterSnowGroup,
        x,
        z,
        winterSnowMat
      );
    } else {
      const kalash = new THREE.Mesh(createKalashaGeometry(baseW * 0.22), brassMat);
      kalash.position.y = built.topY;
      built.group.add(kalash);
    }

    // Warm-lit recessed sanctum doorway frame projecting slightly forward so each Murti is clearly visible!
    const nicheW = Math.min(baseW * 0.62, 1.72);
    const nicheH = Math.min(baseW * 0.68, 1.92);
    const frontZ = baseW * 0.54;

    const alcoveBack = new THREE.Mesh(
      new THREE.BoxGeometry(nicheW, nicheH, 0.92),
      warmShrineLinerMat
    );
    alcoveBack.position.set(0, 0.26 + nicheH * 0.5, frontZ - 0.18);
    built.group.add(alcoveBack);

    [-nicheW * 0.52, nicheW * 0.52].forEach((jx) => {
      const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.22, nicheH + 0.18, 0.42), trimStoneMat);
      jamb.position.set(jx, 0.26 + nicheH * 0.5, frontZ + 0.26);
      built.group.add(jamb);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(nicheW + 0.52, 0.28, 0.48), trimStoneMat);
    lintel.position.set(0, 0.26 + nicheH + 0.14, frontZ + 0.28);
    built.group.add(lintel);

    // Doorway marigold swag on front face
    const swag = buildMarigoldSwagGarland(
      nicheW + 0.28,
      2,
      0.16,
      marigoldMat,
      goldFlowerMat,
      mangoLeafMat
    );
    swag.position.set(0, 0.26 + nicheH, frontZ + 0.54);
    built.group.add(swag);

    // Sculpted photo-inspired procedural Murti seated inside the illuminated sanctum niche
    if (accent === 'bhairav' || accent === 'hanuman') {
      const murti = buildEntranceDeityMurti(
        accent,
        trimStoneMat,
        accent === 'hanuman' ? sindoorMat : basaltMat,
        brassMat,
        marigoldMat,
        goldFlowerMat,
        flameMat
      );
      murti.scale.setScalar(0.84);
      murti.position.set(0, 0.28, frontZ + 0.04);
      built.group.add(murti);

      const miniFlagPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.02, 1.15, 6), brassMat);
      miniFlagPole.position.set(0.24, built.topY + 0.4, 0);
      built.group.add(miniFlagPole);
      const miniFlag = new THREE.Mesh(
        new THREE.PlaneGeometry(0.64, 0.28),
        accent === 'hanuman' ? sindoorMat : shaktiClothMat
      );
      miniFlag.position.set(0.56, built.topY + 0.8, 0);
      built.group.add(miniFlag);
    } else if (accent === 'pushti' || accent === 'navdurga' || accent === 'chandika') {
      const deviMurti = buildDeviMurti(
        trimStoneMat,
        accent === 'chandika' ? crimsonVelvetMat : shaktiClothMat,
        ceremonialClothMat,
        brassMat,
        marigoldMat,
        goldFlowerMat,
        redBlossomMat,
        flameMat,
        accent === 'pushti' ? 0.96 : 0.78
      );
      deviMurti.position.set(0, 0.28, frontZ + 0.04);
      built.group.add(deviMurti);

      if (accent === 'pushti') {
        const pushtiLight = new THREE.PointLight('#ff9d42', 1.45, 5.2, 2);
        pushtiLight.position.set(0, 1.55, frontZ + 0.65);
        built.group.add(pushtiLight);
        shrineInteriorLights.push(pushtiLight);
      }

      if (accent === 'navdurga') {
        // Nine carved golden-stone lotus medallions along Navdurga lintel
        for (let nl = 0; nl < 9; nl++) {
          const lx = -nicheW * 0.44 + (nl / 8) * nicheW * 0.88;
          const med = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.05, 8), brassMat);
          med.rotation.x = Math.PI / 2;
          med.position.set(lx, 0.26 + nicheH + 0.14, frontZ + 0.54);
          built.group.add(med);
        }
      }

      const torana = new THREE.Mesh(
        new THREE.BoxGeometry(nicheW + 0.36, 0.14, 0.08),
        shaktiClothMat
      );
      torana.position.set(0, 0.26 + nicheH + 0.28, frontZ + 0.5);
      built.group.add(torana);

      const pennantPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 1.45, 6), brassMat);
      pennantPole.position.set(0.28, built.topY + (accent === 'pushti' ? 1.15 : 0.55), 0);
      built.group.add(pennantPole);
      const pennant = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 0.34), shaktiClothMat);
      pennant.position.set(0.67, built.topY + (accent === 'pushti' ? 1.62 : 0.98), 0);
      built.group.add(pennant);
    } else if (accent === 'surya') {
      const suryaMurti = buildSuryaMurti(
        trimStoneMat,
        ceremonialClothMat,
        brassMat,
        marigoldMat,
        whiteFlowerMat,
        flameMat
      );
      suryaMurti.scale.setScalar(0.84);
      suryaMurti.position.set(0, 0.28, frontZ + 0.04);
      built.group.add(suryaMurti);

      // Carved golden-brass Surya solar medallion disc mounted on the front gable
      const sunDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.06, 16), brassMat);
      sunDisc.rotation.x = Math.PI / 2;
      sunDisc.position.set(0, 0.26 + nicheH + 0.56, frontZ + 0.26);
      built.group.add(sunDisc);
    } else if (accent === 'navagraha') {
      const navaPanel = buildNavagrahaPanel(
        templeStoneMat,
        trimStoneMat,
        brassMat,
        marigoldMat,
        redBlossomMat,
        flameMat
      );
      navaPanel.scale.setScalar(0.92);
      navaPanel.position.set(0, 0.28, frontZ + 0.04);
      built.group.add(navaPanel);
    }

    group.add(built.group);
    shadowCasters.push(built.group);
    collisions.addBoxCenter(x, z, baseW + 0.55, baseW + 0.55, height + 3.0, true);
  };

  // 1) Batuk Bhairav (West) & Hanuman (East) protective stone shrines flanking South Entrance
  const bhairavPos = { x: -4.4, z: 20.4 };
  const hanumanPos = { x: 4.4, z: 20.4 };
  buildNamedNagaraShrine(bhairavPos.x, bhairavPos.z, 0.36, 2.05, 2.6, 6, 'bhairav');
  buildNamedNagaraShrine(hanumanPos.x, hanumanPos.z, -0.36, 2.05, 2.6, 6, 'hanuman');

  // 3) Ancient Brahmi & Sanskrit Stone Inscription Stele beside Mahamrityunjaya Temple
  const inscriptionStelePos = { x: -16.4, z: -2.2 };
  const steleGroup = new THREE.Group();
  steleGroup.position.set(inscriptionStelePos.x, 0, inscriptionStelePos.z);
  steleGroup.rotation.y = 0.28;
  const stelePlinth = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 0.64), trimStoneMat);
  stelePlinth.position.y = 0.14;
  stelePlinth.castShadow = true;
  steleGroup.add(stelePlinth);
  const steleSlab = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.52, 0.22), templeStoneMat);
  steleSlab.position.y = 1.02;
  steleSlab.castShadow = true;
  steleGroup.add(steleSlab);
  // Carved horizontal epigraphic script lines recessed across the stone stele face
  for (let sl = 0; sl < 7; sl++) {
    const line = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.032, 0.025), darkRecessMat);
    line.position.set(0, 0.58 + sl * 0.16, 0.115);
    steleGroup.add(line);
  }
  const steleCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.43, 0.43, 0.22, 12, 1, false, 0, Math.PI),
    trimStoneMat
  );
  steleCap.rotation.x = Math.PI / 2;
  steleCap.rotation.z = Math.PI;
  steleCap.position.y = 1.78;
  steleGroup.add(steleCap);
  group.add(steleGroup);
  collisions.addBoxCenter(inscriptionStelePos.x, inscriptionStelePos.z, 1.2, 0.72, 2.0, false);

  // 4) Pushti Devi (Pushti Mata) Temple — dedicated Shakti temple flanking the left-center courtyard
  const pushtiPos = { x: -10.8, z: 8.6 };
  buildNamedNagaraShrine(pushtiPos.x, pushtiPos.z, Math.PI * 0.44, 3.05, 4.1, 8, 'pushti');

  // 6) Navdurga & Chandi-ka Temples — paired Devi stone shrines along West courtyard lane
  const navdurgaPos = { x: -17.6, z: 6.4 };
  const chandikaPos = { x: -20.8, z: 6.0 };
  buildNamedNagaraShrine(navdurgaPos.x, navdurgaPos.z, Math.PI, 2.35, 3.25, 7, 'navdurga');
  buildNamedNagaraShrine(chandikaPos.x, chandikaPos.z, Math.PI, 2.15, 2.95, 7, 'chandika');

  // 7) Navagraha & Surya Temples — paired East courtyard celestial & solar stone shrines
  const navagrahaPos = { x: 21.4, z: -4.6 };
  const suryaPos = { x: 21.4, z: -8.2 };
  buildNamedNagaraShrine(navagrahaPos.x, navagrahaPos.z, -Math.PI / 2, 2.35, 3.3, 7, 'navagraha');
  buildNamedNagaraShrine(suryaPos.x, suryaPos.z, -Math.PI / 2, 2.35, 3.3, 7, 'surya');

  const reservedNamedSpots = [
    bhairavPos,
    hanumanPos,
    inscriptionStelePos,
    pushtiPos,
    navdurgaPos,
    chandikaPos,
    navagrahaPos,
    suryaPos,
    rightMandapaPos,
    midRearPos,
    farRightPos,
    twinRearPos,
    { x: tall1Pos.x, z: tall1Pos.z + 4.3 },
    { x: tall1Pos.x, z: tall1Pos.z + 7.45 },
    { x: 16.2, z: -4.4 },
  ];

  // =========================================================================
  // 7. DENSE CLUSTERED ~48 SMALL NAGARA SHRINES WITH NARROW STONE PATHWAYS
  // =========================================================================
  const rand = createPrng(90421);
  const shrinePlacements: Array<{ x: number; z: number; scaleXZ: number; scaleY: number; rotY: number }> = [];

  // Hand-curated foreground & midground clustered Nagara stone shrines matching the reference photo's iconic left/center/right silhouettes
  const curatedReferenceShrines: Array<{ x: number; z: number; scaleXZ: number; scaleY: number; rotY: number }> = [
    // Left foreground curved stepping cluster hugging front-left of Central Mandapa
    { x: -12.6, z: 4.5, scaleXZ: 0.92, scaleY: 1.18, rotY: Math.PI / 2 },
    { x: -15.2, z: 10.6, scaleXZ: 0.96, scaleY: 1.12, rotY: Math.PI / 2 },
    { x: -17.8, z: 11.4, scaleXZ: 0.84, scaleY: 0.94, rotY: Math.PI / 2 },
    { x: -20.2, z: 12.2, scaleXZ: 0.78, scaleY: 0.82, rotY: Math.PI / 2 },
    { x: -13.2, z: 13.4, scaleXZ: 0.82, scaleY: 0.9, rotY: Math.PI / 2 },
    // Center-rear clustered shrines peeking between Central Mandapa and Right Mandapa
    { x: 3.4, z: -4.8, scaleXZ: 0.88, scaleY: 1.12, rotY: 0 },
    { x: 5.8, z: -6.2, scaleXZ: 0.92, scaleY: 1.22, rotY: 0 },
    { x: 3.6, z: -8.6, scaleXZ: 0.86, scaleY: 1.06, rotY: 0 },
    { x: 6.4, z: -9.4, scaleXZ: 0.82, scaleY: 1.0, rotY: 0 },
    // Right foreground clustered shrines flanking Right Mandapa and far-right lane
    { x: 15.8, z: 3.8, scaleXZ: 0.9, scaleY: 1.1, rotY: -Math.PI / 2 },
    { x: 18.2, z: 8.6, scaleXZ: 0.94, scaleY: 1.08, rotY: -Math.PI / 2 },
    { x: 15.6, z: 8.2, scaleXZ: 0.78, scaleY: 0.86, rotY: -Math.PI / 2 },
    { x: 19.6, z: 12.2, scaleXZ: 0.88, scaleY: 1.0, rotY: -Math.PI / 2 },
    { x: 16.4, z: 12.6, scaleXZ: 0.8, scaleY: 0.84, rotY: -Math.PI / 2 },
  ];
  curatedReferenceShrines.forEach((cs) => shrinePlacements.push(cs));

  const isValidShrineSpot = (x: number, z: number, halfSize: number, clusterTight: boolean): boolean => {
    if (Math.abs(x) > 23.4 || Math.abs(z) > 21.4) return false;
    // Clear central North-South ceremonial approach from South Gate around sunken Kund to Central Mandapa
    if (x > -7.2 && x < 7.2 && z > 4.2 && z < 23.0) return false;
    // Clear East-West lane connecting West Gate and East Gate
    if (Math.abs(z - 1.4) < 3.0 && (x < -14.0 || x > 14.2)) return false;
    // Clear Central-Left Main Jageshwar Temple footprint + generous Parikrama lane (MAIN_X = -4.0)
    if (Math.abs(x - MAIN_X) < 8.4 && z < 7.2 && z > -16.2) return false;
    // Clear Left-Rear Mahamrityunjaya Temple + porch + Nandi
    if (Math.abs(x - tall1Pos.x) < 4.8 && z > tall1Pos.z - 4.4 && z < tall1Pos.z + 9.2) return false;
    // Clear Right Mandapa + Mast + Kedarnath Temple
    if (Math.abs(x - rightMandapaPos.x) < 5.2 && Math.abs(z - rightMandapaPos.z) < 4.5) return false;
    if (Math.hypot(x - tall2Pos.x, z - tall2Pos.z) < 4.8) return false;
    // Clear mid-rear pavilion & far-right blue-canopy shrine & companion shikhara
    if (Math.hypot(x - midRearPos.x, z - midRearPos.z) < 4.2) return false;
    if (Math.hypot(x - farRightPos.x, z - farRightPos.z) < 3.4) return false;
    if (Math.hypot(x - twinRearPos.x, z - twinRearPos.z) < 3.6) return false;
    // Clear dedicated named sequence shrines
    for (const sp of reservedNamedSpots) {
      if (Math.hypot(x - sp.x, z - sp.z) < 3.2) return false;
    }
    // Clear foreground Sunken Kamal Kund + wide flagstone viewing terrace all around it
    if (Math.abs(x - kundCenter.x) < 5.6 && Math.abs(z - kundCenter.z) < 5.6) return false;
    // Clear dedicated Havan Kund & seated ritual circle (11.4, 12.6)
    if (Math.hypot(x - 11.4, z - 12.6) < 4.5) return false;
    // Clear Heritage Info Board
    if (Math.hypot(x - boardPos.x, z - boardPos.z) < 3.2) return false;
    // Clear all 8 discovery point interaction spots
    for (const dp of DISCOVERY_POINTS) {
      if (Math.hypot(x - dp.position.x, z - dp.position.z) < 2.85) return false;
    }
    const lanePad = clusterTight ? 0.68 : 1.08;
    for (const other of shrinePlacements) {
      const minGap = halfSize + other.scaleXZ * 0.96 + lanePad;
      if (Math.hypot(x - other.x, z - other.z) < minGap) return false;
    }
    return true;
  };

  // Curated architectural shrine cluster zones reflecting Jageshwar's dense stone courtyard groupings
  const clusterZones: Array<{ cx: number; cz: number; rx: number; rz: number; count: number; face: number }> = [
    { cx: -20.0, cz: -12.5, rx: 3.2, rz: 7.4, count: 8, face: Math.PI / 2 },  // Far West-North dense cluster
    { cx: -17.2, cz: 16.4, rx: 4.8, rz: 3.4, count: 6, face: Math.PI / 2 },   // Southwest shrine cluster
    { cx: -4.2, cz: -19.2, rx: 7.4, rz: 2.0, count: 5, face: 0 },             // North-Central rear cluster
    { cx: 19.6, cz: -14.2, rx: 3.2, rz: 5.4, count: 6, face: -Math.PI / 2 },  // Far East-North dense cluster
    { cx: 10.6, cz: -18.8, rx: 6.4, rz: 2.2, count: 5, face: 0 },             // North-East rear cluster
    { cx: 17.8, cz: 17.2, rx: 4.2, rz: 3.2, count: 5, face: -Math.PI / 2 },   // Southeast shrine cluster
  ];

  clusterZones.forEach((zone) => {
    let placed = 0;
    let tries = 0;
    while (placed < zone.count && tries < 360) {
      tries++;
      const x = zone.cx + (rand() - 0.5) * 2 * zone.rx;
      const z = zone.cz + (rand() - 0.5) * 2 * zone.rz;
      const scaleXZ = 0.68 + rand() * 0.5;
      const scaleY = 0.72 + rand() * 0.68;
      if (!isValidShrineSpot(x, z, scaleXZ, true)) continue;
      shrinePlacements.push({ x, z, scaleXZ, scaleY, rotY: zone.face });
      placed++;
    }
  });

  // Deterministic fill up to 48 clustered shrines across remaining courtyard pockets
  const targetShrineCount = 48;
  let attempts = 0;
  while (shrinePlacements.length < targetShrineCount && attempts < 2400) {
    attempts++;
    const x = -22.5 + rand() * 45.0;
    const z = -20.5 + rand() * 41.0;
    const scaleXZ = 0.7 + rand() * 0.48;
    const scaleY = 0.74 + rand() * 0.62;
    if (!isValidShrineSpot(x, z, scaleXZ, false)) continue;

    const rotOptions = [0, Math.PI / 2, -Math.PI / 2, Math.PI];
    const rotY = x < -4 ? Math.PI / 2 : x > 4 ? -Math.PI / 2 : rotOptions[Math.floor(rand() * 4)];
    shrinePlacements.push({ x, z, scaleXZ, scaleY, rotY });
  }

  // Build composite InstancedMesh parts for all clustered Nagara shrines (5 draw calls total)
  const shrineStoneParts: THREE.BufferGeometry[] = [];
  // Stepped 2-tier plinth
  const p1 = new THREE.BoxGeometry(2.1, 0.3, 2.1);
  p1.translate(0, 0.15, 0);
  shrineStoneParts.push(p1);
  const p1b = new THREE.BoxGeometry(1.9, 0.18, 1.9);
  p1b.translate(0, 0.39, 0);
  shrineStoneParts.push(p1b);
  // Main jangha chamber + crisp ratha cross projections + top varandika cornice
  const p2 = new THREE.BoxGeometry(1.66, 1.24, 1.66);
  p2.translate(0, 1.1, 0);
  shrineStoneParts.push(p2);
  const p2x = new THREE.BoxGeometry(1.88, 1.18, 0.84);
  p2x.translate(0, 1.1, 0);
  shrineStoneParts.push(p2x);
  const p2z = new THREE.BoxGeometry(0.84, 1.18, 1.88);
  p2z.translate(0, 1.1, 0);
  shrineStoneParts.push(p2z);
  const pCornice = new THREE.BoxGeometry(1.92, 0.16, 1.92);
  pCornice.translate(0, 1.76, 0);
  shrineStoneParts.push(pCornice);

  // 7 stepped curvilinear shikhara stone courses with ratha projections & front sukanasa gable
  let sy = 1.84;
  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const w = 1.74 * (1 - Math.pow(t, 1.45) * 0.58);
    const tier = new THREE.BoxGeometry(w, 0.28, w);
    tier.translate(0, sy + 0.17, 0);
    shrineStoneParts.push(tier);
    const rathaX = new THREE.BoxGeometry(w * 1.12, 0.25, w * 0.42);
    rathaX.translate(0, sy + 0.17, 0);
    shrineStoneParts.push(rathaX);
    const rathaZ = new THREE.BoxGeometry(w * 0.42, 0.25, w * 1.12);
    rathaZ.translate(0, sy + 0.17, 0);
    shrineStoneParts.push(rathaZ);
    sy += 0.32;
  }
  const smallGable = new THREE.ConeGeometry(0.46, 0.68, 4);
  smallGable.rotateY(Math.PI / 4);
  smallGable.translate(0, 2.28, 0.88);
  shrineStoneParts.push(smallGable);

  const mergedShrineBodyGeo = mergeGeometries(shrineStoneParts, false);
  shrineStoneParts.forEach((g) => g.dispose());

  // Prominent ribbed amalaka crown geometry for clustered shrines
  const smallAmalakaGeo = createRibbedAmalakaGeometry(0.58, 0.36, 14);
  smallAmalakaGeo.translate(0, sy + 0.24, 0);

  // Ornate lathe-turned brass kalasha finial geometry
  const smallKalashaGeo = createKalashaGeometry(0.45);
  smallKalashaGeo.translate(0, sy + 0.44, 0);

  // Recessed dark doorway alcove & shikhara bhumi shadow band core
  const smallRecessParts: THREE.BufferGeometry[] = [];
  const smallDoorGeo = new THREE.BoxGeometry(0.56, 0.96, 0.24);
  smallDoorGeo.translate(0, 0.9, 0.9);
  smallRecessParts.push(smallDoorGeo);
  const smallCoreShadow = new THREE.BoxGeometry(1.16, 2.15, 1.16);
  smallCoreShadow.translate(0, 2.95, 0);
  smallRecessParts.push(smallCoreShadow);
  const mergedSmallRecessGeo = mergeGeometries(smallRecessParts, false);
  smallRecessParts.forEach((g) => g.dispose());

  const count = shrinePlacements.length;
  const shrineBodyInst = new THREE.InstancedMesh(mergedShrineBodyGeo, templeStoneMat, count);
  const shrineAmalakaInst = new THREE.InstancedMesh(smallAmalakaGeo, trimStoneMat, count);
  const shrineKalashaInst = new THREE.InstancedMesh(smallKalashaGeo, brassMat, count);
  const shrineDoorInst = new THREE.InstancedMesh(mergedSmallRecessGeo, darkRecessMat, count);

  // Single-draw-call InstancedMesh snow caps resting on all clustered Nagara shrines in Winter
  const smallSnowParts: THREE.BufferGeometry[] = [];
  const smallSnowCrown = new THREE.CylinderGeometry(0.48, 0.62, 0.13, 10);
  smallSnowCrown.translate(0, sy + 0.44, 0);
  smallSnowParts.push(smallSnowCrown);
  const smallSnowLedge = new THREE.BoxGeometry(1.88, 0.1, 1.88);
  smallSnowLedge.translate(0, 1.86, 0);
  smallSnowParts.push(smallSnowLedge);
  const smallSnowGeo = mergeGeometries(smallSnowParts, false);
  smallSnowParts.forEach((g) => g.dispose());

  const shrineSnowInst = new THREE.InstancedMesh(smallSnowGeo, winterSnowMat, count);
  shrineSnowInst.visible = false;

  shrineBodyInst.castShadow = true;
  shrineBodyInst.receiveShadow = true;
  shrineAmalakaInst.castShadow = true;

  const dummy = new THREE.Object3D();
  const tintColor = new THREE.Color();
  const shrinePositions: Array<{ x: number; z: number; size: number }> = [];

  // Rich weathered Himalayan stone palette (cool grey granite, warm ochre schist, mossy slate)
  const shrineTints: Array<[number, number, number]> = [
    [0.92, 0.9, 0.86],
    [0.82, 0.84, 0.86],
    [0.98, 0.91, 0.8],
    [0.78, 0.81, 0.76],
    [0.88, 0.85, 0.79],
  ];

  shrinePlacements.forEach((s, idx) => {
    dummy.position.set(s.x, 0, s.z);
    dummy.rotation.set(0, s.rotY, 0);
    dummy.scale.set(s.scaleXZ, s.scaleY, s.scaleXZ);
    dummy.updateMatrix();

    shrineBodyInst.setMatrixAt(idx, dummy.matrix);
    shrineAmalakaInst.setMatrixAt(idx, dummy.matrix);
    shrineKalashaInst.setMatrixAt(idx, dummy.matrix);
    shrineDoorInst.setMatrixAt(idx, dummy.matrix);
    shrineSnowInst.setMatrixAt(idx, dummy.matrix);

    const baseTint = shrineTints[idx % shrineTints.length];
    const jitter = 0.94 + rand() * 0.12;
    tintColor.setRGB(baseTint[0] * jitter, baseTint[1] * jitter, baseTint[2] * jitter);
    shrineBodyInst.setColorAt(idx, tintColor);

    const colSpan = 2.08 * s.scaleXZ;
    collisions.addBoxCenter(s.x, s.z, colSpan, colSpan, 4.4 * s.scaleY, true);
    shrinePositions.push({ x: s.x, z: s.z, size: colSpan });
  });

  shrineBodyInst.instanceMatrix.needsUpdate = true;
  shrineAmalakaInst.instanceMatrix.needsUpdate = true;
  shrineKalashaInst.instanceMatrix.needsUpdate = true;
  shrineDoorInst.instanceMatrix.needsUpdate = true;
  shrineSnowInst.instanceMatrix.needsUpdate = true;
  if (shrineBodyInst.instanceColor) shrineBodyInst.instanceColor.needsUpdate = true;

  shrineBodyInst.computeBoundingSphere();
  shrineAmalakaInst.computeBoundingSphere();
  shrineKalashaInst.computeBoundingSphere();
  shrineDoorInst.computeBoundingSphere();
  shrineSnowInst.computeBoundingSphere();

  group.add(shrineBodyInst, shrineAmalakaInst, shrineKalashaInst, shrineDoorInst, shrineSnowInst);
  shadowCasters.push(shrineBodyInst, shrineAmalakaInst);

  // =========================================================================
  // 8. HERITAGE WROUGHT-IRON & STONE LAMP POSTS + COURTYARD STONE BENCHES
  // =========================================================================
  const lampLights: THREE.PointLight[] = [];
  const lampFlames: THREE.Mesh[] = [];
  const lampCoords: Array<[number, number]> = [
    [-3.0, 17.8],
    [3.0, 17.8],
    [-2.2, 8.2],
    [7.4, 10.6],
    [7.6, 15.8],
    [13.2, 16.8],
    [22.5, 2.6],
    [-22.5, 4.4],
  ];
  const lanternGlassMat = new THREE.MeshBasicMaterial({
    color: new THREE.Color(1.42, 1.12, 0.52),
    toneMapped: false,
  });

  lampCoords.forEach(([lx, lz], idx) => {
    const post = new THREE.Group();
    post.position.set(lx, 0, lz);

    // Carved stone base plinth
    const pBase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.54), trimStoneMat);
    pBase.position.y = 0.17;
    pBase.castShadow = true;
    post.add(pBase);

    // Tapered black wrought-iron heritage lamp column with collar rings
    const pStem = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.088, 2.15, 10), ironMat);
    pStem.position.y = 1.4;
    pStem.castShadow = true;
    post.add(pStem);

    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.024, 6, 12), ironMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 2.42;
    post.add(collar);

    // Wrought-iron heritage lantern housing & pagoda cap
    const glassBox = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.36, 6), lanternGlassMat);
    glassBox.position.y = 2.66;
    post.add(glassBox);
    lampFlames.push(glassBox);

    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.22, 6), ironMat);
    lanternCap.position.y = 2.94;
    post.add(lanternCap);

    const capFinial = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), brassMat);
    capFinial.position.y = 3.07;
    post.add(capFinial);

    // Attach dynamic PointLights to 2 central lamps + 1 Kund lamp with inverse-square decay = 2
    if (idx === 0 || idx === 3 || idx === 4) {
      const pt = new THREE.PointLight('#ffaa4f', 0.0, 10.5, 2);
      pt.position.set(lx, 2.85, lz);
      group.add(pt);
      lampLights.push(pt);
    }

    group.add(post);
    collisions.addBoxCenter(lx, lz, 0.58, 0.58, 3.0, false);
  });

  // Carved Stone Courtyard Benches near the Sunken Kund & South Courtyard resting areas
  const courtyardBenches: Array<[number, number, number]> = [
    [-2.4, 14.4, Math.PI / 2],  // West side of sunken Kund looking East into the stepped basin
    [8.2, 13.0, -Math.PI / 2],  // East side of sunken Kund looking West
    [9.4, 20.4, 0],             // South-East courtyard resting bench
    [-7.6, 13.8, Math.PI / 2],  // West-central resting bench overlooking Pushti Devi & courtyard
  ];
  courtyardBenches.forEach(([bx, bz, rotY]) => {
    const bench = new THREE.Group();
    bench.position.set(bx, 0, bz);
    bench.rotation.y = rotY;

    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.62), trimStoneMat);
    seat.position.y = 0.48;
    seat.castShadow = true;
    seat.receiveShadow = true;
    bench.add(seat);

    [-0.78, 0.78].forEach((lx) => {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.52), templeStoneMat);
      leg.position.set(lx, 0.21, 0);
      leg.castShadow = true;
      bench.add(leg);
    });

    group.add(bench);
    const colW = Math.abs(Math.cos(rotY)) > 0.5 ? 2.15 : 0.7;
    const colD = Math.abs(Math.cos(rotY)) > 0.5 ? 0.7 : 2.15;
    collisions.addBoxCenter(bx, bz, colW, colD, 0.65, false);
  });

  let targetCutaway = 0;
  let cutawayFactor = 0;
  let walkBellCooldown = 0;
  let wasUnderMandapa = false;
  let wasUnderSouthGate = false;

  const setCutawayMode = (active: boolean) => {
    targetCutaway = active ? 1 : 0;
  };

  const ringBells = (impulse = 2.6, zone: 'all' | 'mandapa' | 'south-gate' = 'all') => {
    for (let i = 0; i < swingingBells.length; i++) {
      const b = swingingBells[i];
      if (zone !== 'all' && b.zone !== zone) continue;
      const dir = i % 2 === 0 ? 1 : -1;
      const scaleVar = i === 0 ? 1.0 : 0.85;
      b.velX += impulse * dir * scaleVar;
      b.velZ += impulse * 0.34 * (i % 3 === 1 ? -1 : 1);
    }
  };

  // Update loop for fluttering saffron flag, swinging brass bells, flickering diyas, cutaway X-Ray,
  // Winter snow caps, Gaumukh falling water, Kund Deepdaan floating diyas, and Sandhya Aarti glow
  let templeFrameCounter = 0;
  const update = (
    elapsed: number,
    dt: number,
    timeOfDay: TimeOfDay,
    season: SeasonType = 'spring',
    playerPos?: THREE.Vector3,
    playerSpeed = 0,
    onWalkUnderBell?: () => void,
    focusPos?: THREE.Vector3
  ) => {
    templeFrameCounter = (templeFrameCounter + 1) % 6;
    const kundFocus = focusPos ?? playerPos;
    const distKundSq = kundFocus
      ? (kundFocus.x - kundCenter.x) * (kundFocus.x - kundCenter.x) +
        (kundFocus.z - kundCenter.z) * (kundFocus.z - kundCenter.z)
      : 0;
    const kundNear = !kundFocus || distKundSq <= 36 * 36;
    const updateKundWater = kundNear || templeFrameCounter === 0;
    // 0. Winter snow caps visibility across temple roofs, shikhara ledges & 46 shrines
    const isWinter = season === 'winter';
    winterSnowGroup.visible = isWinter;
    tall1SnowGroup.visible = isWinter && cutawayFactor < 0.25;
    shrineSnowInst.visible = isWinter;
    boardSnow.visible = isWinter;

    // 1. Animate all fluttering saffron temple flags (Main Jageshwar, Mahamrityunjaya, Kedarnath)
    for (let fIdx = 0; fIdx < animatedFlags.length; fIdx++) {
      const f = animatedFlags[fIdx];
      const pos = f.geo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < pos.count; i++) {
        const fx = f.baseX[i];
        const pinFactor = fx / f.width;
        const wave =
          Math.sin(elapsed * 4.4 + f.phase - fx * 3.8) * 0.15 * pinFactor +
          Math.sin(elapsed * 7.2 + f.phase - fx * 6.5) * 0.045 * pinFactor;
        const lift = Math.cos(elapsed * 3.1 + f.phase - fx * 2.5) * 0.038 * pinFactor;
        pos.setZ(i, wave);
        pos.setY(i, f.baseY[i] + lift);
      }
      pos.needsUpdate = true;
    }

    // 1b. Swinging brass bells physics + walk-under detection at Mandapa entrance & South Gate
    if (walkBellCooldown > 0) {
      walkBellCooldown = Math.max(0, walkBellCooldown - dt);
    }
    if (playerPos) {
      const underMandapa = Math.abs(playerPos.x - MAIN_X) < 1.55 && Math.abs(playerPos.z - 4.02) < 0.85;
      const underSouthGate = Math.abs(playerPos.x) < 1.65 && Math.abs(playerPos.z - 24.0) < 0.9;

      if (underMandapa && !wasUnderMandapa && playerSpeed > 0.35) {
        ringBells(2.2, 'mandapa');
        if (walkBellCooldown <= 0) {
          walkBellCooldown = 3.5;
          onWalkUnderBell?.();
        }
      } else if (underSouthGate && !wasUnderSouthGate && playerSpeed > 0.35) {
        ringBells(2.0, 'south-gate');
        if (walkBellCooldown <= 0) {
          walkBellCooldown = 3.5;
          onWalkUnderBell?.();
        }
      }
      wasUnderMandapa = underMandapa;
      wasUnderSouthGate = underSouthGate;
    }

    const damping = Math.exp(-1.18 * dt);
    for (let i = 0; i < swingingBells.length; i++) {
      const b = swingingBells[i];
      const breezeX = Math.sin(elapsed * 1.15 + b.phaseOffset) * 0.018;
      const breezeZ = Math.cos(elapsed * 0.92 + b.phaseOffset) * 0.012;

      b.velX += -(b.angleX - breezeX) * b.stiffness * dt;
      b.velZ += -(b.angleZ - breezeZ) * b.stiffness * dt;
      b.velX *= damping;
      b.velZ *= damping;
      b.angleX = THREE.MathUtils.clamp(b.angleX + b.velX * dt, -0.58, 0.58);
      b.angleZ = THREE.MathUtils.clamp(b.angleZ + b.velZ * dt, -0.42, 0.42);

      b.pivot.rotation.x = b.angleX;
      b.pivot.rotation.z = b.angleZ;
      // Clapper lags slightly behind bell body for crisp physical feel
      b.clapper.rotation.x = -b.angleX * 0.45 - b.velX * 0.05;
      b.clapper.rotation.z = -b.angleZ * 0.45 - b.velZ * 0.05;
    }

    // 2. Smoothly damp Architecture Cutaway X-Ray transition on Tall Shikhara Temple #1
    if (Math.abs(cutawayFactor - targetCutaway) > 0.002) {
      cutawayFactor = THREE.MathUtils.damp(cutawayFactor, targetCutaway, 4.8, dt);
      const isFaded = cutawayFactor > 0.02;
      const stoneAlpha = 1 - cutawayFactor * 0.8;

      [tall1StoneMat, tall1TrimMat, tall1RoofMat].forEach((m) => {
        if (m.transparent !== isFaded) {
          m.transparent = isFaded;
          m.needsUpdate = true;
        }
        m.opacity = stoneAlpha;
        m.depthWrite = cutawayFactor < 0.35;
      });

      cutawayWireGroup.visible = isFaded;
      wireEdgeMat.opacity = cutawayFactor * 0.9;
      innerChamberMat.opacity = cutawayFactor * 0.72;
      innerGlowCoreMat.opacity = cutawayFactor * 0.42;
    } else if (cutawayFactor > 0.5) {
      // Gentle luminous pulse inside the Garbhagriha schematic while active
      innerGlowCoreMat.opacity = 0.36 + Math.sin(elapsed * 2.5) * 0.09;
    }

    // 3. Flickering warm sanctum oil diyas (balanced physical decay = 2 intensities)
    const flicker =
      1.0 +
      Math.sin(elapsed * 9.3) * 0.07 +
      Math.sin(elapsed * 17.7 + 1.4) * 0.04;
    const nightBoost = timeOfDay === 'night' ? 1.38 : timeOfDay === 'evening' ? 1.24 : 1.0;
    sanctumLight.intensity = 2.6 * flicker * nightBoost;
    sanctumBackGlow.intensity = 1.4 * flicker * nightBoost;
    mandapaLight.intensity =
      (timeOfDay === 'night' ? 1.95 : timeOfDay === 'evening' ? 1.65 : 0.85) * flicker;

    diyaLeft.flame.scale.set(1, 0.92 + Math.sin(elapsed * 13.0) * 0.14, 1);
    diyaRight.flame.scale.set(1, 0.92 + Math.cos(elapsed * 14.5) * 0.14, 1);
    altarDiyaL.flame.scale.set(1, 0.9 + Math.sin(elapsed * 15.2 + 0.7) * 0.16, 1);
    altarDiyaR.flame.scale.set(1, 0.9 + Math.cos(elapsed * 14.1 + 1.3) * 0.16, 1);
    for (let i = 0; i < extraDiyaFlames.length; i++) {
      extraDiyaFlames[i].scale.set(1, 0.9 + Math.sin(elapsed * 13.8 + i * 1.9) * 0.15, 1);
    }
    for (let i = 0; i < shrineInteriorLights.length; i++) {
      const baseInt = i === 0 ? 1.6 : 1.4;
      shrineInteriorLights[i].intensity = baseInt * flicker * nightBoost;
    }

    // 4. Courtyard Sandhya Aarti Evening & Night heritage lamp posts (balanced decay = 2)
    const lampActive = timeOfDay === 'night' || timeOfDay === 'evening';
    const targetLampIntensity =
      timeOfDay === 'night' ? 2.5 : timeOfDay === 'evening' ? 2.0 : 0.0;
    for (let i = 0; i < lampLights.length; i++) {
      lampLights[i].intensity = targetLampIntensity * (0.94 + Math.sin(elapsed * 8 + i * 2) * 0.06);
    }
    for (let i = 0; i < lampFlames.length; i++) {
      lampFlames[i].visible = lampActive;
    }

    // 5. Animated Gaumukh falling water stream, splash ripples & Kund spring ripples
    const flowMul = season === 'monsoon' ? 1.55 : season === 'winter' ? 0.78 : 1.0;
    spoutWaterTex.offset.x = (spoutWaterTex.offset.x - dt * 1.65 * flowMul) % 1;
    spoutWaterTex.offset.y = (spoutWaterTex.offset.y - dt * 2.1 * flowMul) % 1;
    fallingWaterMesh.scale.set(1, 1 + Math.sin(elapsed * 16.0) * 0.03, 1 + Math.cos(elapsed * 13.5) * 0.04);

    for (let sr = 0; sr < splashRings.length; sr++) {
      const ring = splashRings[sr];
      const prog = (elapsed * 0.75 * flowMul + ring.phase) % 1;
      const scale = 0.55 + prog * 4.8;
      ring.mesh.scale.set(scale, 1, scale);
      ring.mat.opacity = (1 - prog) * (1 - prog) * 0.52;
    }
    const frothPulse = 0.54 + Math.sin(elapsed * 10.5) * 0.08;
    splashFroth.scale.set(frothPulse, 1, frothPulse);

    if (updateKundWater) {
      kundWaterTex.offset.x = (kundWaterTex.offset.x + dt * 0.032 * flowMul) % 1;
      kundWaterTex.offset.y = (kundWaterTex.offset.y + dt * 0.048 * flowMul) % 1;
      kundWaterBump.offset.x = (kundWaterBump.offset.x - dt * 0.025 * flowMul) % 1;
      kundWaterBump.offset.y = (kundWaterBump.offset.y + dt * 0.052 * flowMul) % 1;

      for (let i = 0; i < kundPosAttr.count; i++) {
        const kx = kundBasePos[i * 2];
        const kz = kundBasePos[i * 2 + 1];
        // Concentric ripple emanating outward from Gaumukh splash point
        const rSpout = Math.hypot(kx - splashImpactX, kz);
        const wave =
          Math.sin(rSpout * 4.8 - elapsed * 3.4 * flowMul) * 0.017 +
          Math.cos(kx * 2.1 + kz * 1.9 + elapsed * 2.0) * 0.008;
        kundPosAttr.setY(i, wave);
      }
      kundPosAttr.needsUpdate = true;
    }

    const diyaReflectBase =
      timeOfDay === 'night'
        ? 0.58
        : timeOfDay === 'evening'
        ? 0.52
        : timeOfDay === 'morning'
        ? 0.24
        : 0.14;
    kundWaterMat.emissiveIntensity =
      timeOfDay === 'night' ? 0.34 : timeOfDay === 'evening' ? 0.26 : 0.08;
    kundShimmerMat.opacity = diyaReflectBase * (0.88 + Math.sin(elapsed * 6.5) * 0.12);
    for (let i = 0; i < kundShimmers.length; i++) {
      const s = 0.92 + Math.sin(elapsed * 2.8 + i * 1.7) * 0.14;
      kundShimmers[i].scale.set(
        kundShimmerCoords[i][2] * s,
        1,
        kundShimmerCoords[i][2] * (0.85 + Math.cos(elapsed * 3.2 + i) * 0.16)
      );
    }

    // 6. Animate floating clay diyas drifting peacefully on the Kund ripples (Deepdaan)
    if (floatingDiyas.length > 0) {
      const deepdaanBoost = timeOfDay === 'night' ? 1.35 : timeOfDay === 'evening' ? 1.18 : 0.8;
      deepdaanWaterLight.intensity =
        Math.min(2.4, 0.55 + floatingDiyas.length * 0.28) * flicker * deepdaanBoost;

      if (updateKundWater) {
        const diyaDt = kundNear ? dt : dt * 6;
        for (let i = 0; i < floatingDiyas.length; i++) {
          const d = floatingDiyas[i];
          // Gentle circular eddy & push away from Gaumukh splash
          const swirlX = -d.z * 0.045;
          const swirlZ = d.x * 0.045;
          const dxSpout = d.x - splashImpactX;
          const dzSpout = d.z;
          const distSpout = Math.max(0.25, Math.hypot(dxSpout, dzSpout));
          const push = distSpout < 1.1 ? (1.1 - distSpout) * 0.16 : 0;

          d.vx += (swirlX + (dxSpout / distSpout) * push - d.vx * 0.35) * diyaDt;
          d.vz += (swirlZ + (dzSpout / distSpout) * push - d.vz * 0.35) * diyaDt;
          d.x += d.vx * diyaDt;
          d.z += d.vz * diyaDt;

          // Soft containment inside sunken Kund water surface [-1.52..1.52]
          if (d.x < -1.52) {
            d.x = -1.52;
            d.vx = Math.abs(d.vx) * 0.65;
          } else if (d.x > 1.48) {
            d.x = 1.48;
            d.vx = -Math.abs(d.vx) * 0.65;
          }
          if (d.z < -1.52) {
            d.z = -1.52;
            d.vz = Math.abs(d.vz) * 0.65;
          } else if (d.z > 1.52) {
            d.z = 1.52;
            d.vz = -Math.abs(d.vz) * 0.65;
          }

          const rSpout = Math.hypot(d.x - splashImpactX, d.z);
          const bobY = waterSurfaceY + 0.014 + Math.sin(rSpout * 4.8 - elapsed * 3.4 * flowMul) * 0.013;
          d.group.position.set(d.x, bobY, d.z);
          d.group.rotation.z = Math.sin(elapsed * 2.2 + d.phase) * 0.06;
          d.group.rotation.x = Math.cos(elapsed * 1.9 + d.phase) * 0.06;
          d.flame.scale.set(1.0, 0.88 + Math.sin(elapsed * 13.5 + d.phase) * 0.18, 1.0);
        }
      }
    } else {
      deepdaanWaterLight.intensity = 0;
    }
  };

  const setShadows = (enabled: boolean) => {
    for (const obj of shadowCasters) {
      obj.traverse((child) => {
        if ((child as THREE.Mesh).isMesh) {
          child.castShadow = enabled;
        }
      });
    }
  };

  return {
    group,
    shrinePositions,
    cutawayAnchors,
    setCutawayMode,
    ringBells,
    releaseKundDiya,
    getKundDiyaCount,
    update,
    setShadows,
  };
}
