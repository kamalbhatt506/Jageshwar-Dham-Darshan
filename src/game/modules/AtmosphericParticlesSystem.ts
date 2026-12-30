import * as THREE from 'three';
import { ResolvedQuality, SeasonType, TimeOfDay, WeatherType } from '../../data/types';
import { createPrng, walkableHeightAt } from '../prng';

const _dummy = new THREE.Object3D();
const _tmpColor = new THREE.Color();

interface DriftParticle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  phase: number;
  rotSpeed: number;
  scale: number;
}

/**
 * Advanced GPU-optimized Environmental Particle System using InstancedMesh:
 * 1. Drifting Himalayan Deodar leaves & cedar foliage needles
 * 2. Sacred floating Marigold & Hibiscus flower petals around temples & Brahma Kund
 * 3. Low-lying valley mist/fog ribbons & golden twilight fireflies/sunbeam motes
 * 4. Optional unlockable Pilgrim Rewards: Golden Aura ring & Festive Petal Trail
 */
export class AtmosphericParticlesSystem {
  private readonly scene: THREE.Scene;
  private readonly group = new THREE.Group();

  private readonly maxLeaves = 160;
  private readonly maxPetals = 140;
  private readonly maxMotes = 110;
  private readonly maxFogWisps = 36;

  private activeLeaves = 110;
  private activePetals = 96;
  private activeMotes = 80;
  private activeFogWisps = 24;
  private quality: ResolvedQuality = 'balanced';
  private frameCounter = 0;

  private readonly leaves: DriftParticle[] = [];
  private readonly petals: DriftParticle[] = [];
  private readonly motes: DriftParticle[] = [];
  private readonly fogSeeds: Float32Array;

  private readonly leafMesh: THREE.InstancedMesh;
  private readonly petalMesh: THREE.InstancedMesh;
  private readonly moteMesh: THREE.InstancedMesh;
  private readonly fogMesh: THREE.InstancedMesh;

  private readonly leafGeo: THREE.PlaneGeometry;
  private readonly leafMat: THREE.MeshStandardMaterial;
  private readonly petalGeo: THREE.CircleGeometry;
  private readonly petalMat: THREE.MeshStandardMaterial;
  private readonly moteGeo: THREE.OctahedronGeometry;
  private readonly moteMat: THREE.MeshBasicMaterial;
  private readonly fogGeo: THREE.PlaneGeometry;
  private readonly fogMat: THREE.MeshBasicMaterial;
  private readonly fogTex: THREE.CanvasTexture;

  // Unlockable Pilgrim Reward visuals
  private readonly auraRing: THREE.Mesh;
  private readonly auraGeo: THREE.RingGeometry;
  private readonly auraMat: THREE.MeshBasicMaterial;
  private goldenAuraEnabled = false;
  private petalTrailEnabled = false;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    const rand = createPrng(94127);

    // 1. Falling Himalayan Deodar Leaves (InstancedMesh)
    this.leafGeo = new THREE.PlaneGeometry(0.18, 0.085);
    this.leafMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.9,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    this.leafMesh = new THREE.InstancedMesh(this.leafGeo, this.leafMat, this.maxLeaves);
    this.leafMesh.frustumCulled = false;

    const leafPalette = [0x4c6b42, 0x627c44, 0x877643, 0xa2743c, 0x3f5b3a];
    for (let i = 0; i < this.maxLeaves; i++) {
      this.leaves.push({
        x: (rand() - 0.5) * 72,
        y: 1.5 + rand() * 19,
        z: (rand() - 0.5) * 66,
        vx: -0.35 + rand() * 0.7,
        vy: -(0.45 + rand() * 0.55),
        vz: 0.15 + rand() * 0.45,
        phase: rand() * Math.PI * 2,
        rotSpeed: 1.1 + rand() * 2.2,
        scale: 0.75 + rand() * 0.65,
      });
      _tmpColor.setHex(leafPalette[i % leafPalette.length]);
      this.leafMesh.setColorAt(i, _tmpColor);
    }
    if (this.leafMesh.instanceColor) this.leafMesh.instanceColor.needsUpdate = true;
    this.group.add(this.leafMesh);

    // 2. Drifting Sacred Marigold & Hibiscus Petals (InstancedMesh)
    this.petalGeo = new THREE.CircleGeometry(0.068, 6);
    this.petalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.86,
      metalness: 0.0,
      side: THREE.DoubleSide,
    });
    this.petalMesh = new THREE.InstancedMesh(this.petalGeo, this.petalMat, this.maxPetals);
    this.petalMesh.frustumCulled = false;

    const petalPalette = [0xf28b22, 0xf6b733, 0xd84635, 0xf5d7a8, 0xe87324];
    for (let i = 0; i < this.maxPetals; i++) {
      this.petals.push({
        x: (rand() - 0.5) * 44,
        y: 0.6 + rand() * 12,
        z: (rand() - 0.5) * 38,
        vx: -0.25 + rand() * 0.5,
        vy: -(0.28 + rand() * 0.34),
        vz: -0.2 + rand() * 0.4,
        phase: rand() * Math.PI * 2,
        rotSpeed: 1.4 + rand() * 2.5,
        scale: 0.7 + rand() * 0.75,
      });
      _tmpColor.setHex(petalPalette[i % petalPalette.length]);
      this.petalMesh.setColorAt(i, _tmpColor);
    }
    if (this.petalMesh.instanceColor) this.petalMesh.instanceColor.needsUpdate = true;
    this.group.add(this.petalMesh);

    // 3. Golden Sunbeam Motes (Day/Morning) & Valley Fireflies (Evening/Night)
    this.moteGeo = new THREE.OctahedronGeometry(0.038, 0);
    this.moteMat = new THREE.MeshBasicMaterial({
      color: 0xffdf82,
      transparent: true,
      opacity: 0.72,
      depthWrite: false,
    });
    this.moteMesh = new THREE.InstancedMesh(this.moteGeo, this.moteMat, this.maxMotes);
    this.moteMesh.frustumCulled = false;

    for (let i = 0; i < this.maxMotes; i++) {
      this.motes.push({
        x: (rand() - 0.5) * 64,
        y: 0.8 + rand() * 7.5,
        z: (rand() - 0.5) * 58,
        vx: 0,
        vy: 0,
        vz: 0,
        phase: rand() * Math.PI * 2,
        rotSpeed: 0.5 + rand() * 1.1,
        scale: 0.6 + rand() * 0.85,
      });
    }
    this.group.add(this.moteMesh);

    // 4. Low-Lying Ground Fog Ribbons drifting along the valley floor & stream
    const fogCanvas = document.createElement('canvas');
    fogCanvas.width = 128;
    fogCanvas.height = 128;
    const fCtx = fogCanvas.getContext('2d')!;
    const grad = fCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
    grad.addColorStop(0, 'rgba(232, 238, 240, 0.34)');
    grad.addColorStop(0.55, 'rgba(220, 230, 234, 0.14)');
    grad.addColorStop(1, 'rgba(220, 230, 234, 0)');
    fCtx.fillStyle = grad;
    fCtx.fillRect(0, 0, 128, 128);
    this.fogTex = new THREE.CanvasTexture(fogCanvas);
    this.fogTex.colorSpace = THREE.SRGBColorSpace;

    this.fogGeo = new THREE.PlaneGeometry(14, 14);
    this.fogGeo.rotateX(-Math.PI / 2);
    this.fogMat = new THREE.MeshBasicMaterial({
      map: this.fogTex,
      transparent: true,
      opacity: 0.18,
      depthWrite: false,
    });
    this.fogMesh = new THREE.InstancedMesh(this.fogGeo, this.fogMat, this.maxFogWisps);
    this.fogMesh.frustumCulled = false;

    this.fogSeeds = new Float32Array(this.maxFogWisps * 4);
    for (let i = 0; i < this.maxFogWisps; i++) {
      this.fogSeeds[i * 4] = (rand() - 0.5) * 86;
      this.fogSeeds[i * 4 + 1] = 0.28 + rand() * 1.65;
      this.fogSeeds[i * 4 + 2] = (rand() - 0.5) * 76;
      this.fogSeeds[i * 4 + 3] = rand() * Math.PI * 2;
    }
    this.group.add(this.fogMesh);

    // 5. Unlockable Pilgrim Reward: Soft Golden Ground Aura Ring
    this.auraGeo = new THREE.RingGeometry(0.44, 0.62, 32);
    this.auraGeo.rotateX(-Math.PI / 2);
    this.auraMat = new THREE.MeshBasicMaterial({
      color: 0xf4c86a,
      transparent: true,
      opacity: 0.46,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    this.auraRing = new THREE.Mesh(this.auraGeo, this.auraMat);
    this.auraRing.visible = false;
    this.group.add(this.auraRing);

    this.scene.add(this.group);
  }

  public setQuality(quality: ResolvedQuality): void {
    this.quality = quality;
    if (quality === 'low') {
      this.activeLeaves = 48;
      this.activePetals = 40;
      this.activeMotes = 34;
      this.activeFogWisps = 14;
    } else if (quality === 'balanced') {
      this.activeLeaves = 104;
      this.activePetals = 88;
      this.activeMotes = 72;
      this.activeFogWisps = 24;
    } else {
      this.activeLeaves = this.maxLeaves;
      this.activePetals = this.maxPetals;
      this.activeMotes = this.maxMotes;
      this.activeFogWisps = this.maxFogWisps;
    }
    this.leafMesh.count = this.activeLeaves;
    this.petalMesh.count = this.activePetals;
    this.moteMesh.count = this.activeMotes;
    this.fogMesh.count = this.activeFogWisps;
  }

  public setRewards(goldenAura: boolean, petalTrail: boolean): void {
    this.goldenAuraEnabled = goldenAura;
    this.petalTrailEnabled = petalTrail;
    this.auraRing.visible = goldenAura;
  }

  public update(
    dt: number,
    elapsed: number,
    playerPos: THREE.Vector3,
    timeOfDay: TimeOfDay,
    weather: WeatherType,
    season: SeasonType,
    liveAartiActive: boolean
  ): void {
    this.frameCounter = (this.frameCounter + 1) & 255;
    const isLow = this.quality === 'low';
    const evenFrame = (this.frameCounter & 1) === 0;
    const stepDt = isLow ? dt * 2 : dt;
    const windMul = weather === 'drizzle' ? 1.55 : weather === 'snow' ? 1.25 : 1.0;

    // 1. Falling Deodar Leaves (staggered on Low quality to halve GPU instance uploads)
    if (!isLow || evenFrame) {
      for (let i = 0; i < this.activeLeaves; i++) {
        const p = this.leaves[i];
        p.x += (p.vx * windMul + Math.sin(elapsed * 0.9 + p.phase) * 0.42) * stepDt;
        p.y += p.vy * stepDt;
        p.z += (p.vz * windMul + Math.cos(elapsed * 0.75 + p.phase) * 0.35) * stepDt;

        if (p.y < 0.08) {
          p.y = 14 + (i % 7) * 1.4;
          p.x = ((i * 19.7) % 68) - 34;
          p.z = ((i * 23.3) % 62) - 31;
        }

        _dummy.position.set(p.x, p.y, p.z);
        _dummy.rotation.set(
          elapsed * p.rotSpeed + p.phase,
          elapsed * 0.7 + p.phase,
          Math.sin(elapsed * 1.8 + p.phase) * 0.9
        );
        _dummy.scale.setScalar(p.scale);
        _dummy.updateMatrix();
        this.leafMesh.setMatrixAt(i, _dummy.matrix);
      }
      this.leafMesh.instanceMatrix.needsUpdate = true;
    }

    // 2. Floating Sacred Flower Petals (staggered on Low quality)
    if (!isLow || !evenFrame) {
      const petalScaleMul = liveAartiActive ? 1.28 : season === 'spring' ? 1.12 : 0.9;
      for (let i = 0; i < this.activePetals; i++) {
        const p = this.petals[i];
        p.x += (p.vx + Math.sin(elapsed * 1.2 + p.phase) * 0.38) * stepDt;
        p.y += p.vy * stepDt;
        p.z += (p.vz + Math.cos(elapsed * 1.0 + p.phase) * 0.32) * stepDt;

        if (p.y < 0.06) {
          if (this.petalTrailEnabled && i % 3 === 0) {
            p.x = playerPos.x + Math.cos(elapsed * 2.1 + i) * 1.5;
            p.z = playerPos.z + Math.sin(elapsed * 2.1 + i) * 1.5;
            p.y = playerPos.y + 1.4 + (i % 4) * 0.35;
          } else if (liveAartiActive && i % 2 === 0) {
            p.x = -4.0 + Math.cos(i * 1.7) * 7.5;
            p.z = 2.0 + Math.sin(i * 1.7) * 7.5;
            p.y = 6.5 + (i % 5) * 1.1;
          } else {
            p.x = ((i * 13.7) % 42) - 21;
            p.z = ((i * 17.3) % 36) - 18;
            p.y = 7.5 + (i % 6) * 1.2;
          }
        }

        _dummy.position.set(p.x, p.y, p.z);
        _dummy.rotation.set(
          elapsed * p.rotSpeed + p.phase,
          elapsed * 1.1 + p.phase,
          elapsed * 0.8 + p.phase
        );
        _dummy.scale.setScalar(p.scale * petalScaleMul);
        _dummy.updateMatrix();
        this.petalMesh.setMatrixAt(i, _dummy.matrix);
      }
      this.petalMesh.instanceMatrix.needsUpdate = true;
    }

    // 3. Golden Sunbeam Motes & Evening/Night Fireflies
    const isFireflyTime = timeOfDay === 'evening' || timeOfDay === 'night';
    this.moteMat.color.setHex(isFireflyTime ? 0xd8f07a : 0xffe29a);
    this.moteMat.opacity = isFireflyTime ? 0.8 : timeOfDay === 'morning' ? 0.56 : 0.36;

    if (!isLow || evenFrame) {
      for (let i = 0; i < this.activeMotes; i++) {
        const m = this.motes[i];
        const px = m.x + Math.sin(elapsed * 0.45 * m.rotSpeed + m.phase) * 1.8;
        const py = m.y + Math.sin(elapsed * 0.85 + m.phase * 1.7) * 0.55;
        const pz = m.z + Math.cos(elapsed * 0.4 * m.rotSpeed + m.phase) * 1.8;
        const pulse = 0.55 + 0.45 * Math.sin(elapsed * (isFireflyTime ? 3.2 : 1.4) + m.phase);

        _dummy.position.set(px, py, pz);
        _dummy.rotation.set(0, elapsed + m.phase, 0);
        _dummy.scale.setScalar(m.scale * pulse * (isFireflyTime ? 1.15 : 0.82));
        _dummy.updateMatrix();
        this.moteMesh.setMatrixAt(i, _dummy.matrix);
      }
      this.moteMesh.instanceMatrix.needsUpdate = true;
    }

    // 4. Low-Lying Valley Ground Fog Ribbons (scaled count & staggered on Low)
    const targetFogOpacity =
      weather === 'mist'
        ? 0.32
        : timeOfDay === 'morning'
          ? 0.16
          : timeOfDay === 'evening'
            ? 0.14
            : weather === 'drizzle' || weather === 'snow'
              ? 0.22
              : 0.06;
    this.fogMat.opacity = THREE.MathUtils.damp(this.fogMat.opacity, targetFogOpacity, 2.5, dt);

    if (!isLow || !evenFrame) {
      for (let i = 0; i < this.activeFogWisps; i++) {
        const bx = this.fogSeeds[i * 4];
        const by = this.fogSeeds[i * 4 + 1];
        const bz = this.fogSeeds[i * 4 + 2];
        const ph = this.fogSeeds[i * 4 + 3];

        const wx = bx + Math.sin(elapsed * 0.08 + ph) * 6.5;
        const wz = bz + Math.cos(elapsed * 0.07 + ph) * 5.5;
        const ground = walkableHeightAt(wx, wz);

        _dummy.position.set(wx, ground + by, wz);
        _dummy.rotation.set(0, elapsed * 0.04 + ph, 0);
        _dummy.scale.setScalar(0.85 + Math.sin(elapsed * 0.2 + ph) * 0.2);
        _dummy.updateMatrix();
        this.fogMesh.setMatrixAt(i, _dummy.matrix);
      }
      this.fogMesh.instanceMatrix.needsUpdate = true;
    }

    // 5. Pilgrim Golden Aura Reward
    if (this.goldenAuraEnabled) {
      this.auraRing.visible = true;
      this.auraRing.position.set(playerPos.x, playerPos.y + 0.055, playerPos.z);
      this.auraRing.rotation.z = elapsed * 0.65;
      const s = 1.0 + Math.sin(elapsed * 2.5) * 0.07;
      this.auraRing.scale.setScalar(s);
    }
  }

  public dispose(): void {
    this.scene.remove(this.group);
    this.leafGeo.dispose();
    this.leafMat.dispose();
    this.petalGeo.dispose();
    this.petalMat.dispose();
    this.moteGeo.dispose();
    this.moteMat.dispose();
    this.fogGeo.dispose();
    this.fogMat.dispose();
    this.fogTex.dispose();
    this.auraGeo.dispose();
    this.auraMat.dispose();
  }
}
