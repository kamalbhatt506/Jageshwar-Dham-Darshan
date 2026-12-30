import * as THREE from 'three';
import { DronePresetId } from '../../data/upgradeTypes';
import { terrainHeightAt } from '../prng';

const _forward = new THREE.Vector3();
const _right = new THREE.Vector3();
const _desiredPos = new THREE.Vector3();
const _desiredLook = new THREE.Vector3();

/**
 * Smooth cinematic aerial Drone Camera controller integrated into WorldController's
 * existing render loop. Supports Free Flight (WASD + Q/E + Mouse/Touch drag + Mobile pads)
 * and 4 graceful automated Himalayan cinema shots.
 */
export class DroneCameraController {
  private active = false;
  private preset: DronePresetId = 'valley-orbit';
  private elapsed = 0;

  private readonly pos = new THREE.Vector3(0, 18, 28);
  private readonly vel = new THREE.Vector3();
  private readonly lookAtPos = new THREE.Vector3(0, 3, -4);
  private yaw = 0;
  private pitch = 0.36;

  // Mobile flight input axes (-1..1)
  private mobileMoveX = 0;
  private mobileMoveZ = 0;
  private mobileClimb = 0;

  public enter(fromPos: THREE.Vector3, fromLookAt: THREE.Vector3, initialPreset: DronePresetId = 'valley-orbit'): void {
    this.active = true;
    this.preset = initialPreset;
    this.elapsed = 0;
    this.pos.set(fromPos.x, Math.max(fromPos.y + 4.5, 8.5), fromPos.z + 4.0);
    this.lookAtPos.copy(fromLookAt);
    this.vel.set(0, 0, 0);

    const dx = this.lookAtPos.x - this.pos.x;
    const dz = this.lookAtPos.z - this.pos.z;
    const dy = this.lookAtPos.y - this.pos.y;
    const horiz = Math.max(0.01, Math.hypot(dx, dz));
    this.yaw = Math.atan2(-dx, -dz);
    this.pitch = THREE.MathUtils.clamp(-Math.atan2(dy, horiz), -0.35, 1.25);
  }

  public exit(): void {
    this.active = false;
    this.mobileMoveX = 0;
    this.mobileMoveZ = 0;
    this.mobileClimb = 0;
    this.vel.set(0, 0, 0);
  }

  public isActive(): boolean {
    return this.active;
  }

  public getPreset(): DronePresetId {
    return this.preset;
  }

  public getAltitude(): number {
    return Math.max(0, Math.round(this.pos.y));
  }

  public setPreset(preset: DronePresetId): void {
    this.preset = preset;
    this.vel.set(0, 0, 0);
  }

  public applyLookDelta(dx: number, dy: number, sensitivity: number): void {
    if (!this.active) return;
    // Dragging switches smoothly into free camera control if desired, or adjusts look in free mode
    if (this.preset !== 'free') {
      this.preset = 'free';
    }
    this.yaw -= dx * 0.0042 * sensitivity;
    this.pitch = THREE.MathUtils.clamp(this.pitch + dy * 0.0036 * sensitivity, -0.35, 1.32);
  }

  public applyZoomDelta(deltaY: number): void {
    if (!this.active) return;
    this.preset = 'free';
    _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    this.pos.addScaledVector(_forward, -deltaY * 0.012);
    this.clampBounds();
  }

  public setMobileFlightInput(moveX: number, moveZ: number, climb: number): void {
    this.mobileMoveX = moveX;
    this.mobileMoveZ = moveZ;
    this.mobileClimb = climb;
    if (Math.abs(moveX) > 0.05 || Math.abs(moveZ) > 0.05 || Math.abs(climb) > 0.05) {
      this.preset = 'free';
    }
  }

  private clampBounds(): void {
    this.pos.x = THREE.MathUtils.clamp(this.pos.x, -68, 68);
    this.pos.z = THREE.MathUtils.clamp(this.pos.z, -58, 62);
    const groundY = Math.max(0, terrainHeightAt(this.pos.x, this.pos.z));
    this.pos.y = THREE.MathUtils.clamp(this.pos.y, groundY + 1.8, 52.0);
  }

  public update(
    dt: number,
    keysHeld: Set<string>,
    camera: THREE.PerspectiveCamera,
    outCamPos: THREE.Vector3,
    outLookAt: THREE.Vector3
  ): void {
    if (!this.active) return;
    this.elapsed += dt;

    // Any manual keyboard input switches smoothly into Free Flight
    const hasManualKeys =
      keysHeld.has('KeyW') ||
      keysHeld.has('KeyS') ||
      keysHeld.has('KeyA') ||
      keysHeld.has('KeyD') ||
      keysHeld.has('ArrowUp') ||
      keysHeld.has('ArrowDown') ||
      keysHeld.has('ArrowLeft') ||
      keysHeld.has('ArrowRight') ||
      keysHeld.has('KeyQ') ||
      keysHeld.has('KeyE') ||
      keysHeld.has('Space');

    if (hasManualKeys && this.preset !== 'free') {
      this.preset = 'free';
    }

    if (this.preset === 'free') {
      let inX = this.mobileMoveX;
      let inZ = this.mobileMoveZ;
      let inY = this.mobileClimb;

      if (keysHeld.has('KeyW') || keysHeld.has('ArrowUp')) inZ += 1;
      if (keysHeld.has('KeyS') || keysHeld.has('ArrowDown')) inZ -= 1;
      if (keysHeld.has('KeyA') || keysHeld.has('ArrowLeft')) inX -= 1;
      if (keysHeld.has('KeyD') || keysHeld.has('ArrowRight')) inX += 1;
      if (keysHeld.has('KeyE') || keysHeld.has('Space')) inY += 1;
      if (keysHeld.has('KeyQ') || keysHeld.has('ControlLeft')) inY -= 1;

      const boost = keysHeld.has('ShiftLeft') || keysHeld.has('ShiftRight') ? 1.85 : 1.0;
      const flySpeed = 12.5 * boost;

      _forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
      _right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

      const targetVx = (_forward.x * inZ + _right.x * inX) * flySpeed;
      const targetVz = (_forward.z * inZ + _right.z * inX) * flySpeed;
      const targetVy = inY * 9.0 * boost;

      const damp = 1 - Math.exp(-5.2 * dt);
      this.vel.x += (targetVx - this.vel.x) * damp;
      this.vel.y += (targetVy - this.vel.y) * damp;
      this.vel.z += (targetVz - this.vel.z) * damp;

      this.pos.addScaledVector(this.vel, dt);
      this.clampBounds();

      const cosP = Math.cos(this.pitch);
      _desiredLook.set(
        this.pos.x - Math.sin(this.yaw) * cosP * 14,
        this.pos.y - Math.sin(this.pitch) * 14,
        this.pos.z - Math.cos(this.yaw) * cosP * 14
      );
      this.lookAtPos.lerp(_desiredLook, 1 - Math.exp(-10 * dt));
    } else {
      const t = this.elapsed;
      if (this.preset === 'valley-orbit') {
        const ang = t * 0.14;
        _desiredPos.set(Math.sin(ang) * 34.0, 21.5 + Math.sin(t * 0.32) * 3.0, Math.cos(ang) * 32.0 - 2.0);
        _desiredLook.set(0.0, 3.4, -3.5);
      } else if (this.preset === 'shikhara-glide') {
        const s = Math.sin(t * 0.22);
        _desiredPos.set(s * 22.0, 11.2 + Math.cos(t * 0.35) * 1.4, 12.5 + Math.cos(t * 0.22) * 4.5);
        _desiredLook.set(-1.5 + s * 6.0, 6.0, -7.2);
      } else if (this.preset === 'river-flyover') {
        const z = Math.sin(t * 0.19) * 26.0;
        _desiredPos.set(37.5 + Math.cos(t * 0.25) * 5.5, 9.5 + Math.sin(t * 0.4) * 1.6, z + 10.0);
        _desiredLook.set(35.0, 1.4, z - 8.0);
      } else {
        // kund-reveal: high graceful bird's-eye arc over the sunken stepped Kund & Mandapas
        const ang = t * 0.18;
        _desiredPos.set(2.6 + Math.sin(ang) * 14.5, 16.5 + Math.sin(t * 0.3) * 2.5, 12.6 + Math.cos(ang) * 14.5);
        _desiredLook.set(1.5, 0.4, 8.5);
      }

      const smooth = 1 - Math.exp(-2.6 * dt);
      this.pos.lerp(_desiredPos, smooth);
      this.lookAtPos.lerp(_desiredLook, smooth);
      this.clampBounds();

      // Sync yaw & pitch smoothly so switching to Free Flight has zero camera jump
      const dx = this.lookAtPos.x - this.pos.x;
      const dz = this.lookAtPos.z - this.pos.z;
      const dy = this.lookAtPos.y - this.pos.y;
      const horiz = Math.max(0.01, Math.hypot(dx, dz));
      this.yaw = Math.atan2(-dx, -dz);
      this.pitch = THREE.MathUtils.clamp(-Math.atan2(dy, horiz), -0.35, 1.3);
    }

    outCamPos.copy(this.pos);
    outLookAt.copy(this.lookAtPos);
    camera.position.copy(this.pos);
    camera.lookAt(this.lookAtPos);
  }
}
