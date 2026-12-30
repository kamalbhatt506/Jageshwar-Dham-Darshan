import * as THREE from 'three';
import { MYSTERY_LOCATIONS } from '../../data/mysteries';
import { walkableHeightAt } from '../prng';

interface MysteryMarker {
  id: string;
  x: number;
  z: number;
  radius: number;
  group: THREE.Group;
  ring: THREE.Mesh;
  orb: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  orbMat: THREE.MeshBasicMaterial;
}

/**
 * Independent 3D Mystery Exploration System:
 * Spawns 5 subtle ancient relic markers hidden in quiet corners of Jageshwar valley.
 * Markers stay understated from afar and shimmer softly as the pilgrim approaches,
 * providing real proximity resonance telemetry without cluttering the skyline.
 */
export class MysteryExplorationSystem {
  private readonly scene: THREE.Scene;
  private readonly root = new THREE.Group();
  private readonly markers: MysteryMarker[] = [];
  private readonly discovered = new Set<string>();
  private readonly sharedGeos: THREE.BufferGeometry[] = [];
  private readonly sharedMats: THREE.Material[] = [];

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    const stoneGeo = new THREE.CylinderGeometry(0.24, 0.34, 0.22, 8);
    const ringGeo = new THREE.RingGeometry(0.42, 0.56, 24);
    ringGeo.rotateX(-Math.PI / 2);
    const orbGeo = new THREE.OctahedronGeometry(0.14, 1);
    this.sharedGeos.push(stoneGeo, ringGeo, orbGeo);

    const stoneMat = new THREE.MeshStandardMaterial({
      color: 0x6c655c,
      roughness: 0.92,
      metalness: 0,
    });
    this.sharedMats.push(stoneMat);

    for (const loc of MYSTERY_LOCATIONS) {
      const g = new THREE.Group();
      const gy = walkableHeightAt(loc.position.x, loc.position.z);
      g.position.set(loc.position.x, gy, loc.position.z);

      const pedestal = new THREE.Mesh(stoneGeo, stoneMat);
      pedestal.position.y = 0.11;
      pedestal.receiveShadow = true;
      g.add(pedestal);

      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x77d4c0,
        transparent: true,
        opacity: 0.22,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.y = 0.04;
      g.add(ring);

      const orbMat = new THREE.MeshBasicMaterial({
        color: 0xf4cf76,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
      });
      const orb = new THREE.Mesh(orbGeo, orbMat);
      orb.position.y = 0.62;
      g.add(orb);

      this.sharedMats.push(ringMat, orbMat);
      this.root.add(g);
      this.markers.push({
        id: loc.id,
        x: loc.position.x,
        z: loc.position.z,
        radius: loc.radius,
        group: g,
        ring,
        orb,
        ringMat,
        orbMat,
      });
    }

    this.scene.add(this.root);
  }

  public syncDiscovered(ids: string[]): void {
    this.discovered.clear();
    ids.forEach((id) => this.discovered.add(id));
  }

  public update(
    elapsed: number,
    playerPos: THREE.Vector3
  ): {
    nearbyMysteryId: string | null;
    nearestMysteryDist: number | null;
    mysterySignalStrength: number;
  } {
    let nearbyMysteryId: string | null = null;
    let nearestUndiscoveredDist = Infinity;
    let nearestAnyDist = Infinity;

    for (let i = 0; i < this.markers.length; i++) {
      const m = this.markers[i];
      const isFound = this.discovered.has(m.id);
      const dist = Math.hypot(playerPos.x - m.x, playerPos.z - m.z);

      if (dist <= m.radius && dist < nearestAnyDist) {
        nearestAnyDist = dist;
        nearbyMysteryId = m.id;
      }
      if (!isFound && dist < nearestUndiscoveredDist) {
        nearestUndiscoveredDist = dist;
      }

      // Subtle reveal as player draws within 16m
      const proximity = THREE.MathUtils.clamp(1 - (dist - 3) / 14, 0, 1);
      m.orb.position.y = 0.56 + Math.sin(elapsed * 2.2 + i) * 0.1;
      m.orb.rotation.y = elapsed * 1.1 + i;
      m.ring.rotation.z = -elapsed * 0.5;

      if (isFound) {
        m.ringMat.color.setHex(0x6ec28b);
        m.ringMat.opacity = 0.18 + proximity * 0.18;
        m.orbMat.color.setHex(0x88dfb0);
        m.orbMat.opacity = 0.28 + proximity * 0.25;
        m.orb.scale.setScalar(0.75);
      } else {
        m.ringMat.color.setHex(0x78d8c8);
        m.ringMat.opacity = 0.12 + proximity * 0.48;
        m.orbMat.color.setHex(0xf5cf74);
        m.orbMat.opacity = 0.2 + proximity * 0.65;
        m.orb.scale.setScalar(0.75 + proximity * 0.4);
      }
    }

    const nearestMysteryDist =
      nearestUndiscoveredDist < Infinity ? Math.round(nearestUndiscoveredDist) : null;
    const mysterySignalStrength =
      nearestUndiscoveredDist < Infinity
        ? THREE.MathUtils.clamp(1 - nearestUndiscoveredDist / 32, 0, 1)
        : 0;

    return {
      nearbyMysteryId,
      nearestMysteryDist,
      mysterySignalStrength,
    };
  }

  public dispose(): void {
    this.scene.remove(this.root);
    this.sharedGeos.forEach((g) => g.dispose());
    this.sharedMats.forEach((m) => m.dispose());
    this.markers.length = 0;
    this.sharedGeos.length = 0;
    this.sharedMats.length = 0;
  }
}
