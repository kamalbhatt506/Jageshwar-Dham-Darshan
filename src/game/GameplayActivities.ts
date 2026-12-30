import * as THREE from 'three';
import {
  CollectibleSummary,
  DiyaSpotSummary,
  ExplorationMode,
  GpsTarget,
  SpecialActivityPrompt,
  TimeOfDay,
} from '../data/types';
import { KUMAONI_RIDDLES } from '../data/riddles';
import { walkableHeightAt } from './prng';

/**
 * 12 Hidden Peaceful Collectibles:
 * 6 Himalayan Brahmakamal blossoms + 6 sacred Rudraksha beads scattered across
 * the temple courtyard, Kund rim, Jataganga bridge terrace, and Deodar forest trails.
 */
export const COLLECTIBLES_DATA: CollectibleSummary[] = [
  { id: 'col_bk_1', kind: 'brahmakamal', x: -19.5, z: 18.5, nameEn: 'Himalayan Brahmakamal', nameHi: 'हिमालयी ब्रह्मकमल' },
  { id: 'col_bk_2', kind: 'brahmakamal', x: 18.5, z: 18.0, nameEn: 'Himalayan Brahmakamal', nameHi: 'हिमालयी ब्रह्मकमल' },
  { id: 'col_bk_3', kind: 'brahmakamal', x: -19.8, z: -17.5, nameEn: 'Himalayan Brahmakamal', nameHi: 'हिमालयी ब्रह्मकमल' },
  { id: 'col_bk_4', kind: 'brahmakamal', x: 49.0, z: 1.6, nameEn: 'Himalayan Brahmakamal', nameHi: 'हिमालयी ब्रह्मकमल' },
  { id: 'col_bk_5', kind: 'brahmakamal', x: -35.0, z: 3.4, nameEn: 'Himalayan Brahmakamal', nameHi: 'हिमालयी ब्रह्मकमल' },
  { id: 'col_bk_6', kind: 'brahmakamal', x: -43.5, z: 0.4, nameEn: 'Himalayan Brahmakamal', nameHi: 'हिमालयी ब्रह्मकमल' },
  { id: 'col_rd_1', kind: 'rudraksha', x: 7.4, z: 11.2, nameEn: 'Sacred Rudraksha Bead', nameHi: 'पवित्र रुद्राक्ष मनका' },
  { id: 'col_rd_2', kind: 'rudraksha', x: -7.5, z: -15.4, nameEn: 'Sacred Rudraksha Bead', nameHi: 'पवित्र रुद्राक्ष मनका' },
  { id: 'col_rd_3', kind: 'rudraksha', x: 19.2, z: -16.8, nameEn: 'Sacred Rudraksha Bead', nameHi: 'पवित्र रुद्राक्ष मनका' },
  { id: 'col_rd_4', kind: 'rudraksha', x: 3.2, z: 26.8, nameEn: 'Sacred Rudraksha Bead', nameHi: 'पवित्र रुद्राक्ष मनका' },
  { id: 'col_rd_5', kind: 'rudraksha', x: 29.8, z: -0.9, nameEn: 'Sacred Rudraksha Bead', nameHi: 'पवित्र रुद्राक्ष मनका' },
  { id: 'col_rd_6', kind: 'rudraksha', x: -29.2, z: 0.6, nameEn: 'Sacred Rudraksha Bead', nameHi: 'पवित्र रुद्राक्ष मनका' },
];

interface CollectibleNode {
  data: CollectibleSummary;
  group: THREE.Group;
  ring: THREE.Mesh;
  baseY: number;
}

interface PetalParticle {
  x: number;
  y: number;
  z: number;
  speedY: number;
  phase: number;
  rotSpeed: number;
}

const _petalDummy = new THREE.Object3D();
// Reusable scratch arrays for GPS polyline routing (zero per-frame GC)
const _gpsKnotsX = new Float32Array(8);
const _gpsKnotsZ = new Float32Array(8);
const _gpsSegLen = new Float32Array(7);

/**
 * Manages peaceful open-world rituals, mini-activities, and progression:
 * 1) 12 glowing procedural Brahmakamal flowers & Rudraksha beads
 * 2) Clockwise Parikrama circuit tracker around the Main Mandapa & Inner Sanctum
 * 3) Interactive Diya lighting (Sanctum & Kund brass oil lamps)
 * 4) Glowing Saffron GPS ground directional path routed cleanly through courtyard gates
 * 5) 3D Inner Sanctum Aarti Marigold Petal Shower
 * 6) Jataganga Riverbank Cairn Stone Stack spot
 * 7) Ancient Carved Stone Relief Stele (for Stone Rubbing mini-game)
 * 8) Deodar Forest & Riverbank Woven Meditation Mats
 * 9) Kumaoni Riddle Trail proximity solver
 */
export class GameplayActivities {
  private readonly scene: THREE.Scene;
  private readonly group = new THREE.Group();
  private readonly ownedGeos: THREE.BufferGeometry[] = [];
  private readonly ownedMats: THREE.Material[] = [];

  // Collectibles
  private readonly collectibles: CollectibleNode[] = [];
  private collectedSet = new Set<string>();

  // Interactive Diya lighting
  private litDiyaSet = new Set<string>();
  private readonly kundDiyaFlames: THREE.Mesh[] = [];
  private readonly kundDiyaLight: THREE.PointLight;
  private readonly sanctumBoostLight: THREE.PointLight;
  private readonly sanctumDiyaSpot = new THREE.Vector3(-4.0, 0.08, -9.1);
  private readonly kundDiyaSpot = new THREE.Vector3(-1.35, 0.0, 12.6);

  // Clockwise Parikrama tracker around Main Hall/Sanctum center (-4.0, -4.5)
  private parikramaDone = false;
  private parikramaLastAngle: number | null = null;
  private parikramaAccum = 0;

  // Saffron GPS ground path ribbon + floating pin
  private gpsTarget: GpsTarget | null = null;
  private lastGpsBuildX = Number.NaN;
  private lastGpsBuildZ = Number.NaN;
  private readonly gpsLine: THREE.Line;
  private readonly gpsLinePositions = new Float32Array(28 * 3);
  private readonly gpsPinGroup = new THREE.Group();
  private readonly gpsPinRing: THREE.Mesh;

  // 3D Aarti Marigold Petal Shower inside Inner Sanctum
  private readonly petalCount = 72;
  private readonly petalInst: THREE.InstancedMesh;
  private readonly petals: PetalParticle[] = [];
  private aartiPetalActive = false;
  private petalBurstTimer = 0;

  // New Cultural Activity Spots (world positions)
  public readonly cairnSpot = new THREE.Vector3(49.0, 0, -1.7);
  public readonly rubbingSpot = new THREE.Vector3(-7.4, 0, 16.4);
  public readonly meditationForestSpot = new THREE.Vector3(-41.8, 0, 3.1);
  public readonly meditationRiverSpot = new THREE.Vector3(49.2, 0, 1.7);
  public readonly shikharaCutawaySpot = new THREE.Vector3(-12.6, 0, 0.8);

  private readonly cairnStones: THREE.Mesh[] = [];
  private readonly activityRings: THREE.Mesh[] = [];
  private riddleStep = 0;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.scene.add(this.group);

    this.buildCollectibles();

    // Extra warm glow light inside Inner Sanctum activated when player lights the sanctum diyas
    this.sanctumBoostLight = new THREE.PointLight('#ff9f3b', 0, 9.0, 2);
    this.sanctumBoostLight.position.set(-4.0, 1.5, -9.8);
    this.group.add(this.sanctumBoostLight);

    // Two interactive brass oil diyas placed beside the sunken stepped stone Kund rim
    this.kundDiyaLight = new THREE.PointLight('#ffa848', 0, 8.0, 2);
    this.kundDiyaLight.position.set(-1.35, 1.25, 12.6);
    this.group.add(this.kundDiyaLight);
    this.buildKundDiyas();

    // Glowing Saffron GPS path line & target marker
    const lineGeo = this.trackGeo(new THREE.BufferGeometry());
    lineGeo.setAttribute('position', new THREE.BufferAttribute(this.gpsLinePositions, 3));
    lineGeo.setDrawRange(0, 0);
    const lineMat = this.trackMat(
      new THREE.LineBasicMaterial({
        color: 0xffa630,
        transparent: true,
        opacity: 0.92,
      })
    );
    this.gpsLine = new THREE.Line(lineGeo, lineMat);
    this.gpsLine.frustumCulled = false;
    this.group.add(this.gpsLine);

    const pinMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffb33d,
        transparent: true,
        opacity: 0.65,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const pinBeam = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.08, 0.35, 10.5, 10, 1, true)),
      pinMat
    );
    pinBeam.position.y = 5.25;
    this.gpsPinRing = new THREE.Mesh(
      this.trackGeo(new THREE.RingGeometry(0.6, 0.92, 24)),
      pinMat
    );
    this.gpsPinRing.rotation.x = -Math.PI / 2;
    this.gpsPinRing.position.y = 0.08;
    this.gpsPinGroup.add(pinBeam, this.gpsPinRing);
    this.gpsPinGroup.visible = false;
    this.group.add(this.gpsPinGroup);

    // Build 3D Marigold Petal Shower + Cairn + Carved Stele + Meditation Mats
    this.petalInst = this.buildMarigoldPetals();
    this.buildRiverCairnSpot();
    this.buildStoneReliefStele();
    this.buildMeditationMat(this.meditationForestSpot.x, this.meditationForestSpot.z, Math.PI * 0.48);
    this.buildMeditationMat(this.meditationRiverSpot.x, this.meditationRiverSpot.z, -Math.PI * 0.5);
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.ownedGeos.push(g);
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.ownedMats.push(m);
    return m;
  }

  private buildCollectibles(): void {
    const petalGeo = this.trackGeo(new THREE.ConeGeometry(0.11, 0.28, 5));
    const coreGeo = this.trackGeo(new THREE.SphereGeometry(0.09, 8, 8));
    const beadGeo = this.trackGeo(new THREE.IcosahedronGeometry(0.16, 1));
    const capGeo = this.trackGeo(new THREE.TorusGeometry(0.18, 0.022, 6, 14));
    const auraGeo = this.trackGeo(new THREE.RingGeometry(0.28, 0.42, 20));
    auraGeo.rotateX(-Math.PI / 2);

    const petalMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf7f2d0,
        emissive: 0xd9c273,
        emissiveIntensity: 0.5,
        roughness: 0.45,
      })
    );
    const coreMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf5b93b,
        emissive: 0xd98a1a,
        emissiveIntensity: 0.7,
      })
    );
    const beadMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7d4521,
        emissive: 0x5c2e0f,
        emissiveIntensity: 0.45,
        roughness: 0.6,
        metalness: 0.15,
      })
    );
    const goldMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf2c155,
        emissive: 0x996512,
        emissiveIntensity: 0.55,
        roughness: 0.25,
        metalness: 0.85,
      })
    );
    const auraFlowerMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffe69c,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const auraBeadMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffa94d,
        transparent: true,
        opacity: 0.5,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );

    COLLECTIBLES_DATA.forEach((data) => {
      const node = new THREE.Group();
      const baseY = walkableHeightAt(data.x, data.z);
      node.position.set(data.x, baseY, data.z);

      const itemHolder = new THREE.Group();
      itemHolder.position.y = 0.65;

      if (data.kind === 'brahmakamal') {
        const core = new THREE.Mesh(coreGeo, coreMat);
        itemHolder.add(core);
        for (let p = 0; p < 7; p++) {
          const angle = (p / 7) * Math.PI * 2;
          const petal = new THREE.Mesh(petalGeo, petalMat);
          petal.position.set(Math.cos(angle) * 0.12, 0.04, Math.sin(angle) * 0.12);
          petal.rotation.z = -Math.cos(angle) * 0.55;
          petal.rotation.x = Math.sin(angle) * 0.55;
          itemHolder.add(petal);
        }
      } else {
        const bead = new THREE.Mesh(beadGeo, beadMat);
        const cap = new THREE.Mesh(capGeo, goldMat);
        cap.rotation.x = Math.PI / 2;
        itemHolder.add(bead, cap);
      }

      const ring = new THREE.Mesh(
        auraGeo,
        data.kind === 'brahmakamal' ? auraFlowerMat : auraBeadMat
      );
      ring.position.y = 0.05;

      node.add(itemHolder, ring);
      this.group.add(node);
      this.collectibles.push({ data, group: node, ring, baseY });
    });
  }

  private buildKundDiyas(): void {
    const brassMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd9a443,
        roughness: 0.24,
        metalness: 0.86,
      })
    );
    const flameMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xffd166,
      })
    );
    const baseGeo = this.trackGeo(new THREE.CylinderGeometry(0.14, 0.22, 0.08, 12));
    const stemGeo = this.trackGeo(new THREE.CylinderGeometry(0.04, 0.055, 0.55, 8));
    const bowlGeo = this.trackGeo(new THREE.CylinderGeometry(0.19, 0.09, 0.1, 12));
    const flameGeo = this.trackGeo(new THREE.ConeGeometry(0.055, 0.16, 8));

    [11.8, 13.4].forEach((zPos) => {
      const g = new THREE.Group();
      g.position.set(-1.35, 0.02, zPos);

      const b = new THREE.Mesh(baseGeo, brassMat);
      b.position.y = 0.04;
      const s = new THREE.Mesh(stemGeo, brassMat);
      s.position.y = 0.34;
      const bowl = new THREE.Mesh(bowlGeo, brassMat);
      bowl.position.y = 0.64;
      const flame = new THREE.Mesh(flameGeo, flameMat);
      flame.position.y = 0.78;
      flame.visible = false;

      g.add(b, s, bowl, flame);
      this.group.add(g);
      this.kundDiyaFlames.push(flame);
    });
  }

  private buildMarigoldPetals(): THREE.InstancedMesh {
    const geo = this.trackGeo(new THREE.PlaneGeometry(0.13, 0.09));
    const mat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffa629,
        emissive: 0x994400,
        emissiveIntensity: 0.35,
        roughness: 0.55,
        side: THREE.DoubleSide,
      })
    );
    const inst = new THREE.InstancedMesh(geo, mat, this.petalCount);
    inst.frustumCulled = false;
    inst.visible = false;

    const col = new THREE.Color();
    for (let i = 0; i < this.petalCount; i++) {
      const px = -4.0 + (Math.sin(i * 12.7) * 0.5) * 3.8;
      const pz = -9.6 + Math.cos(i * 7.3) * 1.9;
      const py = 0.5 + (i / this.petalCount) * 4.2;
      this.petals.push({
        x: px,
        y: py,
        z: pz,
        speedY: 0.42 + (i % 5) * 0.09,
        phase: i * 0.9,
        rotSpeed: 1.4 + (i % 4) * 0.4,
      });
      col.set(i % 3 === 0 ? '#ffd24c' : i % 3 === 1 ? '#ff8c24' : '#f25c19');
      inst.setColorAt(i, col);
    }
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    this.group.add(inst);
    return inst;
  }

  private buildRiverCairnSpot(): void {
    const baseY = walkableHeightAt(this.cairnSpot.x, this.cairnSpot.z);
    const holder = new THREE.Group();
    holder.position.set(this.cairnSpot.x, baseY, this.cairnSpot.z);

    const flatBaseMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x6f7572, roughness: 0.85, metalness: 0.06 })
    );
    const flatBase = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.62, 0.72, 0.14, 14)),
      flatBaseMat
    );
    flatBase.position.y = 0.07;
    holder.add(flatBase);

    // 5 smooth river pebbles stacked cleanly (shown progressively or once balanced)
    const radii = [0.34, 0.28, 0.23, 0.18, 0.13];
    const heights = [0.16, 0.14, 0.12, 0.11, 0.09];
    const tints = [0x828885, 0x6c7274, 0x918d82, 0x767d7c, 0xa89f90];
    let curY = 0.14;
    for (let i = 0; i < 5; i++) {
      const stoneGeo = this.trackGeo(new THREE.SphereGeometry(radii[i], 12, 10));
      stoneGeo.scale(1.0, heights[i] / radii[i], 0.92);
      const stoneMat = this.trackMat(
        new THREE.MeshStandardMaterial({ color: tints[i], roughness: 0.72, metalness: 0.08 })
      );
      const stone = new THREE.Mesh(stoneGeo, stoneMat);
      stone.position.set(0, curY + heights[i] * 0.5, 0);
      // Base 2 stones always sit as a gentle visual invitation; top 3 appear when completed
      stone.visible = i < 2;
      holder.add(stone);
      this.cairnStones.push(stone);
      curY += heights[i] * 0.88;
    }

    const ring = this.createActivityAuraRing(0x6bd4db);
    ring.position.y = 0.06;
    holder.add(ring);
    this.group.add(holder);
  }

  private buildStoneReliefStele(): void {
    const baseY = walkableHeightAt(this.rubbingSpot.x, this.rubbingSpot.z);
    const stele = new THREE.Group();
    stele.position.set(this.rubbingSpot.x, baseY, this.rubbingSpot.z);
    stele.rotation.y = Math.PI * 0.24;

    const stoneMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0x877e6f, roughness: 0.9, metalness: 0.04 })
    );
    const carveMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xbda886,
        emissive: 0x45351b,
        emissiveIntensity: 0.25,
        roughness: 0.82,
      })
    );

    const plinth = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.15, 0.28, 0.52)), stoneMat);
    plinth.position.y = 0.14;
    const slab = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.92, 1.38, 0.24)), stoneMat);
    slab.position.y = 0.94;
    const crown = new THREE.Mesh(
      this.trackGeo(new THREE.CylinderGeometry(0.46, 0.46, 0.24, 12, 1, false, 0, Math.PI)),
      stoneMat
    );
    crown.rotation.z = Math.PI / 2;
    crown.rotation.y = Math.PI / 2;
    crown.position.y = 1.62;

    // Carved lotus medallion & inscription relief lines on front face
    const medallion = new THREE.Mesh(this.trackGeo(new THREE.TorusGeometry(0.22, 0.03, 8, 16)), carveMat);
    medallion.position.set(0, 1.24, 0.13);
    stele.add(plinth, slab, crown, medallion);

    for (let r = 0; r < 4; r++) {
      const lineBar = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(0.62, 0.04, 0.03)), carveMat);
      lineBar.position.set(0, 0.86 - r * 0.13, 0.13);
      stele.add(lineBar);
    }

    const ring = this.createActivityAuraRing(0xebc06f);
    ring.position.y = 0.06;
    stele.add(ring);
    this.group.add(stele);
  }

  private buildMeditationMat(x: number, z: number, rotY: number): void {
    const baseY = walkableHeightAt(x, z);
    const matGroup = new THREE.Group();
    matGroup.position.set(x, baseY, z);
    matGroup.rotation.y = rotY;

    const reedMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xb89662, roughness: 0.92 })
    );
    const borderMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd97a2b, roughness: 0.85 })
    );
    const brassMat = this.trackMat(
      new THREE.MeshStandardMaterial({ color: 0xd9a443, roughness: 0.28, metalness: 0.85 })
    );

    const outerPad = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.18, 0.04, 1.82)), borderMat);
    outerPad.position.y = 0.04;
    const innerPad = new THREE.Mesh(this.trackGeo(new THREE.BoxGeometry(1.02, 0.045, 1.66)), reedMat);
    innerPad.position.y = 0.045;

    // Small brass incense holder beside mat
    const incenseBase = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.08, 0.11, 0.05, 10)), brassMat);
    incenseBase.position.set(0.76, 0.05, -0.45);
    const incenseStick = new THREE.Mesh(this.trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.26, 6)), borderMat);
    incenseStick.position.set(0.76, 0.18, -0.45);
    incenseStick.rotation.z = -0.18;

    const ring = this.createActivityAuraRing(0x88e0ad);
    ring.position.y = 0.06;

    matGroup.add(outerPad, innerPad, incenseBase, incenseStick, ring);
    this.group.add(matGroup);
  }

  private createActivityAuraRing(colorHex: number): THREE.Mesh {
    const geo = this.trackGeo(new THREE.RingGeometry(0.68, 0.84, 24));
    geo.rotateX(-Math.PI / 2);
    const mat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const mesh = new THREE.Mesh(geo, mat);
    this.activityRings.push(mesh);
    return mesh;
  }

  public setAartiPetalShower(active: boolean): void {
    this.aartiPetalActive = active;
    if (active) {
      this.petalBurstTimer = Math.max(this.petalBurstTimer, 2.0);
    }
  }

  public triggerPetalBurst(): void {
    this.petalBurstTimer = 4.5;
  }

  public syncSavedState(
    collectedIds: string[],
    litDiyaIds: string[],
    parikramaCompleted: boolean,
    cairnCompleted = false,
    riddleStep = 0
  ): void {
    this.collectedSet = new Set(collectedIds);
    this.litDiyaSet = new Set(litDiyaIds);
    this.parikramaDone = parikramaCompleted;
    this.riddleStep = riddleStep;
    if (parikramaCompleted) {
      this.parikramaAccum = Math.PI * 2;
    }
    this.collectibles.forEach((c) => {
      c.group.visible = !this.collectedSet.has(c.data.id);
    });
    this.cairnStones.forEach((stone, idx) => {
      stone.visible = cairnCompleted || idx < 2;
    });
  }

  public setGpsTarget(target: GpsTarget | null): void {
    this.gpsTarget = target;
    this.lastGpsBuildX = Number.NaN;
    this.lastGpsBuildZ = Number.NaN;
    if (!target) {
      this.gpsLine.geometry.setDrawRange(0, 0);
      this.gpsPinGroup.visible = false;
    } else {
      const ty = walkableHeightAt(target.x, target.z);
      this.gpsPinGroup.position.set(target.x, ty, target.z);
      this.gpsPinGroup.visible = true;
    }
  }

  public getGpsTarget(): GpsTarget | null {
    return this.gpsTarget;
  }

  public isPlayerInSanctum(playerPos: THREE.Vector3): boolean {
    return Math.abs(playerPos.x + 4.0) < 4.2 && playerPos.z < -5.2 && playerPos.z > -13.5;
  }

  public isPlayerNearShikhara(playerPos: THREE.Vector3): boolean {
    return Math.hypot(playerPos.x + 12.6, playerPos.z + 6.8) < 12.5;
  }

  public isPlayerNearKund(playerPos: THREE.Vector3): boolean {
    return Math.hypot(playerPos.x - 2.6, playerPos.z - 12.6) < 5.6;
  }

  public getNearbyDiyaSpot(playerPos: THREE.Vector3): DiyaSpotSummary | null {
    if (Math.hypot(playerPos.x - this.sanctumDiyaSpot.x, playerPos.z - this.sanctumDiyaSpot.z) < 2.9) {
      return {
        id: 'sanctum-diyas',
        nameEn: 'Inner Sanctum Brass Diyas',
        nameHi: 'गर्भगृह पीतल दीपक',
        lit: this.litDiyaSet.has('sanctum-diyas'),
      };
    }
    if (Math.hypot(playerPos.x - this.kundDiyaSpot.x, playerPos.z - this.kundDiyaSpot.z) < 3.0) {
      return {
        id: 'kund-diyas',
        nameEn: 'Kamal Kund Stone Diyas',
        nameHi: 'कमल कुंड पाषाण दीपक',
        lit: this.litDiyaSet.has('kund-diyas'),
      };
    }
    return null;
  }

  public getNearbySpecialActivity(
    playerPos: THREE.Vector3,
    cutawayActive: boolean
  ): SpecialActivityPrompt | null {
    // 1. Inner Sanctum Aarti
    if (this.isPlayerInSanctum(playerPos)) {
      return {
        id: 'aarti',
        titleEn: 'Inner Sanctum Aarti & Flowers',
        titleHi: 'गर्भगृह आरती एवं पुष्प वर्षा',
        promptEn: 'Press E to Perform Aarti',
        promptHi: 'आरती करने के लिए E दबाएँ',
        tapEn: 'Perform Aarti',
        tapHi: 'आरती करें',
      };
    }

    // 2. Jataganga River Cairn Stone Balancing
    if (Math.hypot(playerPos.x - this.cairnSpot.x, playerPos.z - this.cairnSpot.z) < 2.8) {
      return {
        id: 'cairn',
        titleEn: 'Jataganga Stone Balancing',
        titleHi: 'जटागंगा पाषाण संतुलन',
        promptEn: 'Press E to Stack River Stones',
        promptHi: 'पत्थर संतुलित करने हेतु E दबाएँ',
        tapEn: 'Stack Stones',
        tapHi: 'पाषाण संतुलन',
      };
    }

    // 3. Stone Carving Relief Rubbing
    if (Math.hypot(playerPos.x - this.rubbingSpot.x, playerPos.z - this.rubbingSpot.z) < 2.8) {
      return {
        id: 'rubbing',
        titleEn: 'Ancient Stone Carving Relief',
        titleHi: 'प्राचीन पाषाण नक्काशी छाप',
        promptEn: 'Press E to Rub Parchment',
        promptHi: 'नक्काशी उजागर करने हेतु E दबाएँ',
        tapEn: 'Rub Relief',
        tapHi: 'छाप उजागर करें',
      };
    }

    // 4. Deodar Forest Meditation Mat
    if (
      Math.hypot(
        playerPos.x - this.meditationForestSpot.x,
        playerPos.z - this.meditationForestSpot.z
      ) < 2.6
    ) {
      return {
        id: 'meditation-forest',
        titleEn: 'Deodar Forest Meditation Mat',
        titleHi: 'देवदार वन ध्यान आसन',
        promptEn: 'Press E for Guided Meditation',
        promptHi: 'ध्यान आरंभ करने हेतु E दबाएँ',
        tapEn: 'Meditate',
        tapHi: 'ध्यान करें',
      };
    }

    // 5. Jataganga Riverbank Meditation Mat
    if (
      Math.hypot(
        playerPos.x - this.meditationRiverSpot.x,
        playerPos.z - this.meditationRiverSpot.z
      ) < 2.6
    ) {
      return {
        id: 'meditation-river',
        titleEn: 'Riverbank Meditation Mat',
        titleHi: 'जटागंगा तट ध्यान आसन',
        promptEn: 'Press E for Guided Meditation',
        promptHi: 'ध्यान आरंभ करने हेतु E दबाएँ',
        tapEn: 'Meditate',
        tapHi: 'ध्यान करें',
      };
    }

    // 6. Tall Shikhara Architecture Cutaway toggle
    if (Math.hypot(playerPos.x - this.shikharaCutawaySpot.x, playerPos.z - this.shikharaCutawaySpot.z) < 4.5) {
      return {
        id: 'cutaway',
        titleEn: 'Tall Shikhara Architecture X-Ray',
        titleHi: 'नागर शिखर वास्तु कटाव दृश्य',
        promptEn: cutawayActive ? 'Press E to Exit Cutaway' : 'Press E for Architecture Cutaway',
        promptHi: cutawayActive ? 'कटाव बंद करने हेतु E दबाएँ' : 'वास्तु कटाव हेतु E दबाएँ',
        tapEn: cutawayActive ? 'Exit Cutaway' : 'Cutaway X-Ray',
        tapHi: cutawayActive ? 'कटाव बंद करें' : 'वास्तु कटाव',
      };
    }

    // 7. Interactive Kamal Kund Deepdaan (float a glowing clay diya onto Kamal Kund water)
    if (this.isPlayerNearKund(playerPos)) {
      return {
        id: 'deepdaan',
        titleEn: 'Kamal Kund Deepdaan',
        titleHi: 'कमल कुंड दीपदान',
        promptEn: 'Press E to Float a Glowing Diya',
        promptHi: 'कमल कुंड में दीप प्रवाहित करने हेतु E दबाएँ',
        tapEn: 'Float Diya',
        tapHi: 'दीपदान करें',
      };
    }

    return null;
  }

  public getParikramaProgress(): number {
    if (this.parikramaDone) return 1;
    return Math.min(1, Math.max(0, this.parikramaAccum / (Math.PI * 1.8)));
  }

  private updateGpsGroundPath(playerPos: THREE.Vector3): void {
    if (!this.gpsTarget) return;

    const tx = this.gpsTarget.x;
    const tz = this.gpsTarget.z;

    if (Math.hypot(playerPos.x - tx, playerPos.z - tz) < 3.2) {
      this.setGpsTarget(null);
      return;
    }

    // Only rebuild and upload the polyline GPU buffer when player moves > 0.3m or target resets
    if (
      !Number.isNaN(this.lastGpsBuildX) &&
      (playerPos.x - this.lastGpsBuildX) * (playerPos.x - this.lastGpsBuildX) +
        (playerPos.z - this.lastGpsBuildZ) * (playerPos.z - this.lastGpsBuildZ) <
        0.09
    ) {
      return;
    }
    this.lastGpsBuildX = playerPos.x;
    this.lastGpsBuildZ = playerPos.z;

    let knotCount = 0;
    _gpsKnotsX[knotCount] = playerPos.x;
    _gpsKnotsZ[knotCount] = playerPos.z;
    knotCount++;

    const playerInside = Math.abs(playerPos.x) < 25.5 && Math.abs(playerPos.z) < 23.5;
    const targetEast = tx > 26.5;
    const targetWest = tx < -26.5;
    const targetSouth = tz > 24.5;
    const playerEast = playerPos.x > 26.5;
    const playerWest = playerPos.x < -26.5;
    const playerSouth = playerPos.z > 24.5;

    if (playerEast && !targetEast) {
      _gpsKnotsX[knotCount] = 26.0;
      _gpsKnotsZ[knotCount] = 0.0;
      knotCount++;
    } else if (playerWest && !targetWest) {
      _gpsKnotsX[knotCount] = -26.0;
      _gpsKnotsZ[knotCount] = 2.0;
      knotCount++;
    } else if (playerSouth && !targetSouth) {
      _gpsKnotsX[knotCount] = 0.0;
      _gpsKnotsZ[knotCount] = 24.0;
      knotCount++;
    }

    if (!playerEast && targetEast) {
      if (playerInside) {
        _gpsKnotsX[knotCount] = 23.5;
        _gpsKnotsZ[knotCount] = 0.0;
        knotCount++;
      }
      _gpsKnotsX[knotCount] = 26.5;
      _gpsKnotsZ[knotCount] = 0.0;
      knotCount++;
    } else if (!playerWest && targetWest) {
      if (playerInside) {
        _gpsKnotsX[knotCount] = -23.5;
        _gpsKnotsZ[knotCount] = 2.0;
        knotCount++;
      }
      _gpsKnotsX[knotCount] = -26.5;
      _gpsKnotsZ[knotCount] = 2.0;
      knotCount++;
    } else if (!playerSouth && targetSouth) {
      _gpsKnotsX[knotCount] = 0.0;
      _gpsKnotsZ[knotCount] = 24.0;
      knotCount++;
    }

    _gpsKnotsX[knotCount] = tx;
    _gpsKnotsZ[knotCount] = tz;
    knotCount++;

    const totalPts = 28;
    const segCount = knotCount - 1;
    let totalLen = 0;
    for (let i = 0; i < segCount; i++) {
      const len = Math.hypot(
        _gpsKnotsX[i + 1] - _gpsKnotsX[i],
        _gpsKnotsZ[i + 1] - _gpsKnotsZ[i]
      );
      _gpsSegLen[i] = len;
      totalLen += len;
    }

    if (totalLen < 0.1) return;

    for (let k = 0; k < totalPts; k++) {
      const targetDist = (k / (totalPts - 1)) * totalLen;
      let acc = 0;
      let px = _gpsKnotsX[knotCount - 1];
      let pz = _gpsKnotsZ[knotCount - 1];
      for (let s = 0; s < segCount; s++) {
        const sl = _gpsSegLen[s];
        if (acc + sl >= targetDist || s === segCount - 1) {
          const frac = sl > 1e-4 ? Math.min(1, Math.max(0, (targetDist - acc) / sl)) : 1;
          px = _gpsKnotsX[s] + (_gpsKnotsX[s + 1] - _gpsKnotsX[s]) * frac;
          pz = _gpsKnotsZ[s] + (_gpsKnotsZ[s + 1] - _gpsKnotsZ[s]) * frac;
          break;
        }
        acc += sl;
      }
      const py = walkableHeightAt(px, pz) + 0.14;
      this.gpsLinePositions[k * 3] = px;
      this.gpsLinePositions[k * 3 + 1] = py;
      this.gpsLinePositions[k * 3 + 2] = pz;
    }

    const attr = this.gpsLine.geometry.attributes.position as THREE.BufferAttribute;
    attr.needsUpdate = true;
    this.gpsLine.geometry.setDrawRange(0, totalPts);
  }

  public update(
    elapsed: number,
    dt: number,
    playerPos: THREE.Vector3,
    timeOfDay: TimeOfDay,
    explorationMode: ExplorationMode
  ): {
    collectedItem: CollectibleSummary | null;
    parikramaJustCompleted: boolean;
    riddleSolvedStep: number | null;
  } {
    let collectedItem: CollectibleSummary | null = null;
    let parikramaJustCompleted = false;
    let riddleSolvedStep: number | null = null;

    // 1. Animate & check proximity for 12 hidden collectibles (distance-cull far animations)
    for (let i = 0; i < this.collectibles.length; i++) {
      const c = this.collectibles[i];
      if (!c.group.visible) continue;

      const dx = playerPos.x - c.data.x;
      const dz = playerPos.z - c.data.z;
      const distSq = dx * dx + dz * dz;
      if (distSq <= 32 * 32) {
        const bob = Math.sin(elapsed * 2.4 + i) * 0.12;
        c.group.children[0].position.y = 0.62 + bob;
        c.group.children[0].rotation.y = elapsed * 1.1 + i;
        const pulse = 0.9 + Math.sin(elapsed * 3.0 + i) * 0.14;
        c.ring.scale.set(pulse, 1, pulse);
      }

      if (distSq < 1.85 * 1.85) {
        c.group.visible = false;
        this.collectedSet.add(c.data.id);
        collectedItem = c.data;
      }
    }

    // 2. Clockwise Parikrama tracking around Main Mandapa & Inner Sanctum center (-4.0, -4.5)
    if (!this.parikramaDone) {
      const dx = playerPos.x + 4.0;
      const dz = playerPos.z + 4.5;
      const dist = Math.hypot(dx, dz);
      if (dist >= 6.0 && dist <= 17.5) {
        const angle = Math.atan2(dx, dz);
        if (this.parikramaLastAngle !== null) {
          let delta = angle - this.parikramaLastAngle;
          while (delta > Math.PI) delta -= Math.PI * 2;
          while (delta < -Math.PI) delta += Math.PI * 2;
          if (-delta > 0 && -delta < 0.6) {
            this.parikramaAccum += -delta;
          } else if (delta > 0.15) {
            this.parikramaAccum = Math.max(0, this.parikramaAccum - delta * 0.5);
          }
          if (this.parikramaAccum >= Math.PI * 1.8) {
            this.parikramaDone = true;
            parikramaJustCompleted = true;
          }
        }
        this.parikramaLastAngle = angle;
      } else if (dist > 20.5) {
        this.parikramaLastAngle = null;
      }
    }

    // 3. Interactive Diya flickering glow
    const flicker = 0.92 + Math.sin(elapsed * 11.4) * 0.08 + Math.cos(elapsed * 18.2) * 0.04;
    const nightMul = timeOfDay === 'night' ? 1.5 : timeOfDay === 'evening' ? 1.25 : 1.0;

    const sanctumLit = this.litDiyaSet.has('sanctum-diyas');
    this.sanctumBoostLight.intensity = sanctumLit ? 2.4 * flicker * nightMul : 0;

    const kundLit = this.litDiyaSet.has('kund-diyas');
    this.kundDiyaLight.intensity = kundLit ? 2.2 * flicker * nightMul : 0;
    for (let i = 0; i < this.kundDiyaFlames.length; i++) {
      this.kundDiyaFlames[i].visible = kundLit;
      if (kundLit) {
        this.kundDiyaFlames[i].scale.set(1.15, 1.0 + Math.sin(elapsed * 13 + i) * 0.18, 1.15);
      }
    }

    // 4. 3D Inner Sanctum Aarti Marigold Petal Shower
    if (this.petalBurstTimer > 0) {
      this.petalBurstTimer = Math.max(0, this.petalBurstTimer - dt);
    }
    const showPetals = this.aartiPetalActive || this.petalBurstTimer > 0;
    this.petalInst.visible = showPetals;
    if (showPetals) {
      for (let i = 0; i < this.petalCount; i++) {
        const p = this.petals[i];
        p.y -= p.speedY * dt;
        if (p.y < 0.25) {
          p.y = 4.35 + (i % 4) * 0.2;
        }
        const swayX = Math.sin(elapsed * 1.8 + p.phase) * 0.32;
        const swayZ = Math.cos(elapsed * 1.5 + p.phase) * 0.24;
        _petalDummy.position.set(p.x + swayX, p.y, p.z + swayZ);
        _petalDummy.rotation.set(
          elapsed * p.rotSpeed + p.phase,
          elapsed * p.rotSpeed * 0.7,
          Math.sin(elapsed + p.phase) * 0.8
        );
        _petalDummy.scale.setScalar(0.85 + (i % 3) * 0.18);
        _petalDummy.updateMatrix();
        this.petalInst.setMatrixAt(i, _petalDummy.matrix);
      }
      this.petalInst.instanceMatrix.needsUpdate = true;
    }

    // 5. Subtle pulse on cultural activity floor rings
    for (let i = 0; i < this.activityRings.length; i++) {
      const s = 0.94 + Math.sin(elapsed * 2.1 + i * 1.3) * 0.08;
      this.activityRings[i].scale.set(s, 1, s);
    }

    // 6. Kumaoni Riddle Trail proximity check
    if (explorationMode === 'riddle' && this.riddleStep < KUMAONI_RIDDLES.length) {
      const curRiddle = KUMAONI_RIDDLES[this.riddleStep];
      const d = Math.hypot(
        playerPos.x - curRiddle.target.x,
        playerPos.z - curRiddle.target.z
      );
      if (d <= curRiddle.target.radius) {
        this.riddleStep += 1;
        riddleSolvedStep = this.riddleStep;
      }
    }

    // 7. Update GPS ground path & pulsing pin
    if (this.gpsTarget) {
      this.updateGpsGroundPath(playerPos);
      const s = 0.92 + Math.sin(elapsed * 3.5) * 0.12;
      this.gpsPinRing.scale.set(s, 1, s);
    }

    return { collectedItem, parikramaJustCompleted, riddleSolvedStep };
  }

  public dispose(): void {
    this.scene.remove(this.group);
    this.ownedGeos.forEach((g) => g.dispose());
    this.ownedMats.forEach((m) => m.dispose());
    this.ownedGeos.length = 0;
    this.ownedMats.length = 0;
  }
}
