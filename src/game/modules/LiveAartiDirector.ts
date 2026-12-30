import * as THREE from 'three';

const _dummy = new THREE.Object3D();
const _desiredPos = new THREE.Vector3();
const _desiredLook = new THREE.Vector3();

/**
 * Synchronized Live Maha Aarti Director:
 * - Warm, controlled pulsing golden-amber Aarti firelight in the courtyard & sanctum threshold
 *   (strictly bounded distance + decay = 2 so lighting never blows out)
 * - Rising InstancedMesh sacred golden incense embers & floating lamp motes
 * - Rhythmic beat pulse (0..1) shared with LivingNpcAiSystem & bell ringing cues
 * - Sweeping cinematic Live Maha Aarti camera mode (distinct from interactive Sanctum Aarti)
 */
export class LiveAartiDirector {
  private readonly group = new THREE.Group();
  private readonly scene: THREE.Scene;

  private active = false;
  private elapsed = 0;
  private nextBellCueAt = 4.2;

  private readonly courtyardLampLight: THREE.PointLight;
  private readonly sanctumWarmLight: THREE.PointLight;
  private readonly emberMesh: THREE.InstancedMesh;
  private readonly emberGeo: THREE.OctahedronGeometry;
  private readonly emberMat: THREE.MeshBasicMaterial;
  private readonly emberCount = 72;
  private readonly emberSeeds: Float32Array;

  constructor(scene: THREE.Scene) {
    this.scene = scene;

    // Controlled warm golden firelights (limited distance & decay = 2 for natural non-blown-out glow)
    this.courtyardLampLight = new THREE.PointLight(0xffa445, 0, 14, 2);
    this.courtyardLampLight.position.set(-4.0, 2.3, 4.4);
    this.group.add(this.courtyardLampLight);

    this.sanctumWarmLight = new THREE.PointLight(0xff9638, 0, 11, 2);
    this.sanctumWarmLight.position.set(-4.0, 1.9, -8.2);
    this.group.add(this.sanctumWarmLight);

    // Instanced rising warm incense sparks & glowing embers around the Main Temple during Live Aarti
    this.emberGeo = new THREE.OctahedronGeometry(0.032, 0);
    this.emberMat = new THREE.MeshBasicMaterial({
      color: 0xffc864,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    });
    this.emberMesh = new THREE.InstancedMesh(this.emberGeo, this.emberMat, this.emberCount);
    this.emberMesh.frustumCulled = false;
    this.emberMesh.visible = false;
    this.group.add(this.emberMesh);

    this.emberSeeds = new Float32Array(this.emberCount * 4);
    for (let i = 0; i < this.emberCount; i++) {
      this.emberSeeds[i * 4] = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      this.emberSeeds[i * 4 + 1] = Math.abs((Math.sin(i * 78.233) * 19341.123) % 1);
      this.emberSeeds[i * 4 + 2] = 0.65 + (i % 7) * 0.14;
      this.emberSeeds[i * 4 + 3] = (i / this.emberCount) * Math.PI * 2;
    }

    this.scene.add(this.group);
  }

  public setActive(active: boolean): void {
    if (this.active === active) return;
    this.active = active;
    this.elapsed = 0;
    this.nextBellCueAt = 3.6;
    this.emberMesh.visible = active;
    if (!active) {
      this.courtyardLampLight.intensity = 0;
      this.sanctumWarmLight.intensity = 0;
    }
  }

  public isActive(): boolean {
    return this.active;
  }

  public update(
    dt: number,
    syncLightingAlso: boolean
  ): { pulse: number; triggerBellCue: boolean } {
    const showEffects = this.active || syncLightingAlso;
    if (!showEffects) {
      if (this.courtyardLampLight.intensity > 0.01) {
        this.courtyardLampLight.intensity = THREE.MathUtils.damp(
          this.courtyardLampLight.intensity,
          0,
          5,
          dt
        );
        this.sanctumWarmLight.intensity = THREE.MathUtils.damp(
          this.sanctumWarmLight.intensity,
          0,
          5,
          dt
        );
      }
      this.emberMesh.visible = false;
      return { pulse: 0, triggerBellCue: false };
    }

    this.elapsed += dt;
    this.emberMesh.visible = true;

    // Gentle synchronized Aarti beat cadence (~1.15 Hz warm flicker + circular sway)
    const beat = 0.5 + 0.5 * Math.sin(this.elapsed * 3.6);
    const flicker = 0.85 + 0.15 * Math.sin(this.elapsed * 13.5);
    const targetCourtyard = (1.9 + beat * 0.85) * flicker;
    const targetSanctum = (1.5 + beat * 0.65) * flicker;

    this.courtyardLampLight.intensity = THREE.MathUtils.damp(
      this.courtyardLampLight.intensity,
      targetCourtyard,
      6,
      dt
    );
    this.courtyardLampLight.position.set(
      -4.0 + Math.cos(this.elapsed * 2.35) * 0.55,
      2.15 + Math.sin(this.elapsed * 2.35) * 0.25,
      4.55
    );
    this.sanctumWarmLight.intensity = THREE.MathUtils.damp(
      this.sanctumWarmLight.intensity,
      targetSanctum,
      6,
      dt
    );

    // Update InstancedMesh golden incense sparks rising around Main Mandapa
    for (let i = 0; i < this.emberCount; i++) {
      const sx = this.emberSeeds[i * 4];
      const phase = this.emberSeeds[i * 4 + 1];
      const spd = this.emberSeeds[i * 4 + 2];
      const ang = this.emberSeeds[i * 4 + 3];

      const cycle = (phase + this.elapsed * 0.16 * spd) % 1;
      const radius = 1.6 + Math.abs(sx) * 5.2;
      const px = -4.0 + Math.cos(ang + this.elapsed * 0.25) * radius;
      const pz = 2.6 + Math.sin(ang + this.elapsed * 0.22) * (radius * 0.85);
      const py = 0.6 + cycle * 6.4;
      const scale = Math.sin(cycle * Math.PI) * (0.7 + beat * 0.45);

      _dummy.position.set(px, py, pz);
      _dummy.rotation.set(this.elapsed * 1.4 + i, this.elapsed * 0.9, 0);
      _dummy.scale.setScalar(Math.max(0.01, scale));
      _dummy.updateMatrix();
      this.emberMesh.setMatrixAt(i, _dummy.matrix);
    }
    this.emberMesh.instanceMatrix.needsUpdate = true;

    let triggerBellCue = false;
    if (this.active && this.elapsed >= this.nextBellCueAt) {
      triggerBellCue = true;
      this.nextBellCueAt = this.elapsed + 6.4;
    }

    return { pulse: beat, triggerBellCue };
  }

  /**
   * Smooth sweeping ceremonial camera framing the Main Jageshwar Temple,
   * gathered AI pilgrims, swinging bells, and warm rising embers.
   */
  public updateCinematicCamera(
    dt: number,
    camera: THREE.PerspectiveCamera,
    outCamPos: THREE.Vector3,
    outLookAt: THREE.Vector3
  ): void {
    const sway = Math.sin(this.elapsed * 0.22);
    _desiredPos.set(
      -4.0 + sway * 5.2,
      3.4 + Math.cos(this.elapsed * 0.3) * 0.55,
      12.4 + Math.cos(this.elapsed * 0.22) * 1.4
    );
    _desiredLook.set(-4.0 + sway * 0.8, 2.25, -1.6);

    const smooth = 1 - Math.exp(-3.0 * dt);
    outCamPos.lerp(_desiredPos, smooth);
    outLookAt.lerp(_desiredLook, smooth);
    camera.position.copy(outCamPos);
    camera.lookAt(outLookAt);
  }

  public dispose(): void {
    this.scene.remove(this.group);
    this.emberGeo.dispose();
    this.emberMat.dispose();
  }
}
