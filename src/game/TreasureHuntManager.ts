import * as THREE from 'three';
import { TREASURE_COLLECTIBLES } from '../data/collectibles';
import { TreasureCollectibleDef } from '../data/simulationTypes';
import { walkableHeightAt } from './prng';

interface TreasureNode {
  def: TreasureCollectibleDef;
  root: THREE.Group;
  propGroup: THREE.Group;
  ringMesh: THREE.Mesh;
  baseY: number;
  phase: number;
  collected: boolean;
}

export interface TreasureHuntUpdateResult {
  nearbyTreasureId: string | null;
  nearestTreasureDist: number | null;
}

const INTERACT_RADIUS = 2.75;

/**
 * Procedural 3D manager for the 20 NEW optional Treasure Hunt collectibles
 * (7 Rudraksha, 7 Brahma Kamal, 6 Heritage Tokens).
 * Strictly independent from existing GameplayActivities 12 collectibles.
 */
export class TreasureHuntManager {
  public readonly group = new THREE.Group();
  private readonly nodes: TreasureNode[] = [];
  private readonly sharedGeos: THREE.BufferGeometry[] = [];
  private readonly sharedMats: THREE.Material[] = [];

  constructor(scene: THREE.Scene) {
    this.group.name = 'LifeSimTreasureHuntGroup';
    this.buildAllCollectibles();
    scene.add(this.group);
  }

  private trackGeo<T extends THREE.BufferGeometry>(geo: T): T {
    this.sharedGeos.push(geo);
    return geo;
  }

  private trackMat<T extends THREE.Material>(mat: T): T {
    this.sharedMats.push(mat);
    return mat;
  }

  private buildAllCollectibles(): void {
    // Shared materials (restrained emissive so bloom never blows out)
    const rudrakshaMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x6f3e24,
        roughness: 0.84,
        metalness: 0.05,
        emissive: 0x2a1408,
        emissiveIntensity: 0.16,
      })
    );
    const goldWireMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xd9a74a,
        roughness: 0.34,
        metalness: 0.78,
        emissive: 0x5c3e10,
        emissiveIntensity: 0.2,
      })
    );
    const stonePlinthMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x7c766c,
        roughness: 0.92,
        metalness: 0.04,
      })
    );

    const petalOuterMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf1ebd9,
        roughness: 0.78,
        metalness: 0.02,
        emissive: 0x45402d,
        emissiveIntensity: 0.18,
      })
    );
    const petalInnerMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xfff7e2,
        roughness: 0.72,
        metalness: 0.02,
        emissive: 0x594d2e,
        emissiveIntensity: 0.22,
      })
    );
    const stamenMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xe6ad38,
        roughness: 0.48,
        metalness: 0.22,
        emissive: 0x6b450e,
        emissiveIntensity: 0.24,
      })
    );
    const calyxMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x486942,
        roughness: 0.86,
        metalness: 0.02,
      })
    );

    const bronzeTokenMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xc9933c,
        roughness: 0.36,
        metalness: 0.76,
        emissive: 0x4f340c,
        emissiveIntensity: 0.22,
      })
    );
    const bronzeRimMat = this.trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x8f5b22,
        roughness: 0.48,
        metalness: 0.65,
      })
    );

    // Subtle ground indicator ring materials per category
    const rudRingMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xe09545,
        transparent: true,
        opacity: 0.42,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const bkRingMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xede6c4,
        transparent: true,
        opacity: 0.46,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    const tokRingMat = this.trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf0be54,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );

    // Shared geometries
    const ringGeo = this.trackGeo(new THREE.RingGeometry(0.28, 0.37, 24));
    ringGeo.rotateX(-Math.PI / 2);

    const plinthGeo = this.trackGeo(new THREE.CylinderGeometry(0.2, 0.24, 0.08, 8));

    // Rudraksha geometries
    const seedGeo = this.trackGeo(new THREE.DodecahedronGeometry(0.16, 1));
    const bandGeo = this.trackGeo(new THREE.TorusGeometry(0.165, 0.02, 8, 18));
    const capGeo = this.trackGeo(new THREE.CylinderGeometry(0.04, 0.055, 0.07, 10));

    // Brahma Kamal geometries
    const calyxGeo = this.trackGeo(new THREE.ConeGeometry(0.14, 0.14, 8));
    calyxGeo.rotateX(Math.PI);
    const outerPetalGeo = this.trackGeo(new THREE.SphereGeometry(0.11, 8, 6));
    outerPetalGeo.scale(0.55, 1.45, 0.34);
    const innerPetalGeo = this.trackGeo(new THREE.SphereGeometry(0.085, 8, 6));
    innerPetalGeo.scale(0.52, 1.35, 0.32);
    const stamenGeo = this.trackGeo(new THREE.SphereGeometry(0.068, 10, 8));

    // Heritage Token geometries
    const medalGeo = this.trackGeo(new THREE.CylinderGeometry(0.21, 0.21, 0.045, 8));
    medalGeo.rotateX(Math.PI / 2);
    const medalBossGeo = this.trackGeo(new THREE.CylinderGeometry(0.11, 0.13, 0.062, 8));
    medalBossGeo.rotateX(Math.PI / 2);
    const medalPinGeo = this.trackGeo(new THREE.OctahedronGeometry(0.055, 0));

    TREASURE_COLLECTIBLES.forEach((def, idx) => {
      const root = new THREE.Group();
      const groundY = walkableHeightAt(def.x, def.z);
      root.position.set(def.x, groundY, def.z);

      const propGroup = new THREE.Group();
      propGroup.position.y = 0.42;

      const plinth = new THREE.Mesh(plinthGeo, stonePlinthMat);
      plinth.position.y = 0.04;
      plinth.receiveShadow = true;
      root.add(plinth);

      let ringMat = rudRingMat;

      if (def.category === 'rudraksha') {
        ringMat = rudRingMat;
        const seed = new THREE.Mesh(seedGeo, rudrakshaMat);
        seed.castShadow = true;
        propGroup.add(seed);

        const band = new THREE.Mesh(bandGeo, goldWireMat);
        band.rotation.x = Math.PI / 2;
        propGroup.add(band);

        const capTop = new THREE.Mesh(capGeo, goldWireMat);
        capTop.position.y = 0.17;
        propGroup.add(capTop);

        const capBot = new THREE.Mesh(capGeo, goldWireMat);
        capBot.position.y = -0.17;
        capBot.rotation.z = Math.PI;
        propGroup.add(capBot);
      } else if (def.category === 'brahmakamal') {
        ringMat = bkRingMat;
        const calyx = new THREE.Mesh(calyxGeo, calyxMat);
        calyx.position.y = -0.09;
        propGroup.add(calyx);

        for (let p = 0; p < 6; p++) {
          const angle = (p / 6) * Math.PI * 2;
          const petal = new THREE.Mesh(outerPetalGeo, petalOuterMat);
          petal.position.set(Math.cos(angle) * 0.11, 0.02, Math.sin(angle) * 0.11);
          petal.rotation.y = -angle;
          petal.rotation.z = 0.42;
          petal.castShadow = true;
          propGroup.add(petal);
        }
        for (let p = 0; p < 4; p++) {
          const angle = (p / 4) * Math.PI * 2 + Math.PI / 4;
          const petal = new THREE.Mesh(innerPetalGeo, petalInnerMat);
          petal.position.set(Math.cos(angle) * 0.065, 0.05, Math.sin(angle) * 0.065);
          petal.rotation.y = -angle;
          petal.rotation.z = 0.22;
          propGroup.add(petal);
        }
        const stamen = new THREE.Mesh(stamenGeo, stamenMat);
        stamen.position.y = 0.06;
        propGroup.add(stamen);
      } else {
        ringMat = tokRingMat;
        const medal = new THREE.Mesh(medalGeo, bronzeTokenMat);
        medal.castShadow = true;
        propGroup.add(medal);

        const boss = new THREE.Mesh(medalBossGeo, bronzeRimMat);
        propGroup.add(boss);

        const finial = new THREE.Mesh(medalPinGeo, goldWireMat);
        finial.position.y = 0.24;
        propGroup.add(finial);
      }

      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.position.y = 0.03;
      root.add(ringMesh);
      root.add(propGroup);

      this.group.add(root);
      this.nodes.push({
        def,
        root,
        propGroup,
        ringMesh,
        baseY: 0.42,
        phase: idx * 0.85,
        collected: false,
      });
    });
  }

  public syncCollected(collectedIds: string[]): void {
    const collectedSet = new Set(collectedIds);
    for (const node of this.nodes) {
      node.collected = collectedSet.has(node.def.id);
      node.root.visible = !node.collected;
    }
  }

  public update(elapsed: number, playerPos: THREE.Vector3): TreasureHuntUpdateResult {
    let nearbyTreasureId: string | null = null;
    let bestInteractDist = INTERACT_RADIUS;
    let nearestDist = Infinity;

    for (const node of this.nodes) {
      if (node.collected) continue;

      const dx = playerPos.x - node.def.x;
      const dz = playerPos.z - node.def.z;
      const dist = Math.hypot(dx, dz);

      if (dist < nearestDist) {
        nearestDist = dist;
      }
      if (dist < bestInteractDist) {
        bestInteractDist = dist;
        nearbyTreasureId = node.def.id;
      }

      // Gentle serene motion only when reasonably close to save CPU
      if (dist < 42) {
        node.propGroup.position.y = node.baseY + Math.sin(elapsed * 2.1 + node.phase) * 0.065;
        node.propGroup.rotation.y = elapsed * 0.95 + node.phase;
        const pulse = 0.94 + Math.sin(elapsed * 2.4 + node.phase) * 0.08;
        node.ringMesh.scale.set(pulse, 1, pulse);
      }
    }

    return {
      nearbyTreasureId,
      nearestTreasureDist: Number.isFinite(nearestDist) ? Math.round(nearestDist) : null,
    };
  }

  public setShadows(enabled: boolean): void {
    this.group.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh && mesh.geometry !== this.sharedGeos[0]) {
        mesh.castShadow = enabled;
      }
    });
  }

  public dispose(): void {
    this.group.parent?.remove(this.group);
    for (const geo of this.sharedGeos) geo.dispose();
    for (const mat of this.sharedMats) mat.dispose();
    this.sharedGeos.length = 0;
    this.sharedMats.length = 0;
    this.nodes.length = 0;
  }
}
