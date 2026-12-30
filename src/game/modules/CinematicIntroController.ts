import * as THREE from 'three';

const _pos = new THREE.Vector3();
const _look = new THREE.Vector3();

/**
 * Independent Cinematic Intro camera controller using Catmull-Rom spline curves.
 * Sweeps smoothly from the high Himalayan deodar valley ridge, over the Jataganga
 * footbridge and towering Nagara shikharas, past the sunken stepped Brahma Kund,
 * and settles gracefully behind the pilgrim in the southern courtyard.
 */
export class CinematicIntroController {
  private active = false;
  private elapsedSec = 0;
  private readonly totalDurationSec = 18.0;

  private readonly posCurve: THREE.CatmullRomCurve3;
  private readonly lookCurve: THREE.CatmullRomCurve3;

  private readonly smoothPos = new THREE.Vector3();
  private readonly smoothLook = new THREE.Vector3();
  private initialized = false;

  constructor() {
    this.posCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(24.0, 26.0, 44.0), // 0.0: High panoramic Himalayan valley reveal
        new THREE.Vector3(38.0, 14.5, 16.0), // 0.25: Sweeping over Jataganga stream & footbridge
        new THREE.Vector3(16.0, 11.8, -14.0), // 0.50: Gliding past Kedarnath spire & hillside village
        new THREE.Vector3(-15.5, 9.2, 6.0), // 0.72: Sweeping across Mahamrityunjaya & Main Mandapa
        new THREE.Vector3(1.5, 5.4, 21.5), // 0.88: Framing foreground sunken Brahma Kund
        new THREE.Vector3(0.4, 3.2, 34.2), // 1.0: Settling gently behind the arriving pilgrim
      ],
      false,
      'catmullrom',
      0.45
    );

    this.lookCurve = new THREE.CatmullRomCurve3(
      [
        new THREE.Vector3(0.0, 4.5, -4.0),
        new THREE.Vector3(12.0, 3.0, -2.0),
        new THREE.Vector3(-4.0, 4.2, -5.0),
        new THREE.Vector3(-4.0, 2.6, -4.5),
        new THREE.Vector3(0.5, 1.4, 8.5),
        new THREE.Vector3(0.0, 1.9, 25.0),
      ],
      false,
      'catmullrom',
      0.45
    );
  }

  public start(currentCameraPos?: THREE.Vector3, currentLookAt?: THREE.Vector3): void {
    this.active = true;
    this.elapsedSec = 0;
    if (currentCameraPos && currentLookAt) {
      this.smoothPos.copy(currentCameraPos);
      this.smoothLook.copy(currentLookAt);
      this.initialized = true;
    } else {
      this.initialized = false;
    }
  }

  public stop(): void {
    this.active = false;
    this.initialized = false;
  }

  public isActive(): boolean {
    return this.active;
  }

  public getProgress(): number {
    return THREE.MathUtils.clamp(this.elapsedSec / this.totalDurationSec, 0, 1);
  }

  public getStageIndex(): number {
    const p = this.getProgress();
    if (p < 0.25) return 0;
    if (p < 0.52) return 1;
    if (p < 0.78) return 2;
    return 3;
  }

  /**
   * Advances spline animation and updates the shared Three.js PerspectiveCamera.
   * Returns true on the exact frame the intro finishes naturally.
   */
  public update(
    dt: number,
    camera: THREE.PerspectiveCamera,
    outCamPos: THREE.Vector3,
    outLookAt: THREE.Vector3
  ): boolean {
    if (!this.active) return false;

    this.elapsedSec += dt;
    const rawT = THREE.MathUtils.clamp(this.elapsedSec / this.totalDurationSec, 0, 1);
    // Gentle cubic ease-in-out on ends for filmic pacing
    const t = rawT < 0.5 ? 2 * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 2) * 0.5;
    // Blend linear + smoothstep so mid-flight keeps steady majestic speed
    const u = THREE.MathUtils.lerp(rawT, t, 0.45);

    this.posCurve.getPointAt(u, _pos);
    this.lookCurve.getPointAt(u, _look);

    if (!this.initialized) {
      this.smoothPos.copy(_pos);
      this.smoothLook.copy(_look);
      this.initialized = true;
    } else {
      const alpha = 1 - Math.exp(-3.6 * dt);
      this.smoothPos.lerp(_pos, alpha);
      this.smoothLook.lerp(_look, alpha);
    }

    outCamPos.copy(this.smoothPos);
    outLookAt.copy(this.smoothLook);
    camera.position.copy(this.smoothPos);
    camera.lookAt(this.smoothLook);

    if (rawT >= 1) {
      this.active = false;
      this.initialized = false;
      return true;
    }
    return false;
  }
}
