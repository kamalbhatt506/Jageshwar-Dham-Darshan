import * as THREE from 'three';
import { isOnBridge, streamCenterX, streamHalfWidth, walkableHeightAt } from './prng';

export interface AabbCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  /** Optional height used for camera wall-obstruction checks (default 4.5m). */
  maxY?: number;
  /** Whether this box blocks the camera ray (low curbs like the kund don't block camera). */
  blocksCamera?: boolean;
}

export interface CircleCollider {
  x: number;
  z: number;
  r: number;
}

/**
 * Collision system supporting AABB boxes (walls, buildings, shrines, kund, bridge rails)
 * and a Spatial Hash Grid for ~1,900 instanced tree circle colliders.
 */
export class CollisionSystem {
  private readonly boxes: AabbCollider[] = [];
  private readonly cellSize = 8;
  private readonly treeGrid = new Map<string, CircleCollider[]>();

  public addBox(
    minX: number,
    maxX: number,
    minZ: number,
    maxZ: number,
    maxY = 5.0,
    blocksCamera = true
  ): void {
    this.boxes.push({ minX, maxX, minZ, maxZ, maxY, blocksCamera });
  }

  public addBoxCenter(
    cx: number,
    cz: number,
    width: number,
    depth: number,
    maxY = 5.0,
    blocksCamera = true
  ): void {
    this.addBox(cx - width * 0.5, cx + width * 0.5, cz - depth * 0.5, cz + depth * 0.5, maxY, blocksCamera);
  }

  public addTreeCircle(x: number, z: number, r: number): void {
    const cx = Math.floor(x / this.cellSize);
    const cz = Math.floor(z / this.cellSize);
    const key = `${cx},${cz}`;
    let bucket = this.treeGrid.get(key);
    if (!bucket) {
      bucket = [];
      this.treeGrid.set(key, bucket);
    }
    bucket.push({ x, z, r });
  }

  /**
   * Resolves player XZ position against all AABB colliders, Spatial Hash Grid tree colliders,
   * Jataganga stream banks (outside bridge), and outer exploration valley bounds.
   */
  public resolvePlayer(pos: THREE.Vector3, playerRadius: number): void {
    // 2 solver passes prevent corner jittering when wedged between wall and shrine
    for (let iter = 0; iter < 2; iter++) {
      // 1. AABB boxes
      for (let i = 0; i < this.boxes.length; i++) {
        const b = this.boxes[i];
        const closestX = Math.max(b.minX, Math.min(pos.x, b.maxX));
        const closestZ = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
        const dx = pos.x - closestX;
        const dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq < playerRadius * playerRadius) {
          if (distSq > 1e-8) {
            const dist = Math.sqrt(distSq);
            const push = playerRadius - dist;
            pos.x += (dx / dist) * push;
            pos.z += (dz / dist) * push;
          } else {
            // Inside AABB: push out along shallowest penetration axis
            const penLeft = Math.abs(pos.x - b.minX);
            const penRight = Math.abs(b.maxX - pos.x);
            const penTop = Math.abs(pos.z - b.minZ);
            const penBottom = Math.abs(b.maxZ - pos.z);
            const minPen = Math.min(penLeft, penRight, penTop, penBottom);
            if (minPen === penLeft) pos.x = b.minX - playerRadius;
            else if (minPen === penRight) pos.x = b.maxX + playerRadius;
            else if (minPen === penTop) pos.z = b.minZ - playerRadius;
            else pos.z = b.maxZ + playerRadius;
          }
        }
      }

      // 2. Tree circle colliders via Spatial Hash Grid (3x3 neighboring cells)
      const gcx = Math.floor(pos.x / this.cellSize);
      const gcz = Math.floor(pos.z / this.cellSize);
      for (let ox = -1; ox <= 1; ox++) {
        for (let oz = -1; oz <= 1; oz++) {
          const bucket = this.treeGrid.get(`${gcx + ox},${gcz + oz}`);
          if (!bucket) continue;
          for (let j = 0; j < bucket.length; j++) {
            const c = bucket[j];
            const dx = pos.x - c.x;
            const dz = pos.z - c.z;
            const minDist = playerRadius + c.r;
            const dSq = dx * dx + dz * dz;
            if (dSq < minDist * minDist && dSq > 1e-8) {
              const d = Math.sqrt(dSq);
              const push = minDist - d;
              pos.x += (dx / d) * push;
              pos.z += (dz / d) * push;
            }
          }
        }
      }

      // 3. Stream bank guard (prevents stepping into Jataganga water when off the bridge)
      if (!isOnBridge(pos.x, pos.z)) {
        const scx = streamCenterX(pos.z);
        const safeHalfW = streamHalfWidth(pos.z) + 0.55;
        const dxStream = pos.x - scx;
        if (Math.abs(dxStream) < safeHalfW) {
          pos.x = dxStream < 0 ? scx - safeHalfW : scx + safeHalfW;
        }
      }
    }

    // 4. Outer peaceful valley perimeter clamp
    pos.x = Math.max(-72, Math.min(66, pos.x));
    pos.z = Math.max(-58, Math.min(54, pos.z));
  }

  /**
   * Lightweight single-pass collision guard for walking NPCs and autonomous pilgrims
   * so they never clip into Kamal Kund, Havan Kund, Bramhkund, Snan Kund, shrines, or walls.
   */
  public resolveNpc(pos: THREE.Vector3, radius: number, allowBridge = false): void {
    for (let i = 0; i < this.boxes.length; i++) {
      const b = this.boxes[i];
      const closestX = Math.max(b.minX, Math.min(pos.x, b.maxX));
      const closestZ = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
      const dx = pos.x - closestX;
      const dz = pos.z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < radius * radius) {
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const push = radius - dist;
          pos.x += (dx / dist) * push;
          pos.z += (dz / dist) * push;
        } else {
          const penLeft = Math.abs(pos.x - b.minX);
          const penRight = Math.abs(b.maxX - pos.x);
          const penTop = Math.abs(pos.z - b.minZ);
          const penBottom = Math.abs(b.maxZ - pos.z);
          const minPen = Math.min(penLeft, penRight, penTop, penBottom);
          if (minPen === penLeft) pos.x = b.minX - radius;
          else if (minPen === penRight) pos.x = b.maxX + radius;
          else if (minPen === penTop) pos.z = b.minZ - radius;
          else pos.z = b.maxZ + radius;
        }
      }
    }

    if (!allowBridge && !isOnBridge(pos.x, pos.z)) {
      const scx = streamCenterX(pos.z);
      const safeHalfW = streamHalfWidth(pos.z) + 0.55;
      const dxStream = pos.x - scx;
      if (Math.abs(dxStream) < safeHalfW) {
        pos.x = dxStream < 0 ? scx - safeHalfW : scx + safeHalfW;
      }
    }
  }

  /**
   * Computes a safe camera position along the segment from `pivot` to `desired`
   * avoiding walls, buildings, shrines, and terrain clipping.
   */
  public resolveCameraPosition(
    pivot: THREE.Vector3,
    desired: THREE.Vector3,
    out: THREE.Vector3
  ): void {
    let bestT = 1.0;
    const dx = desired.x - pivot.x;
    const dy = desired.y - pivot.y;
    const dz = desired.z - pivot.z;

    // Slab intersection test against camera-blocking AABBs
    const pad = 0.28;
    for (let i = 0; i < this.boxes.length; i++) {
      const b = this.boxes[i];
      if (!b.blocksCamera) continue;
      const maxY = b.maxY ?? 5.0;

      let tMin = 0.0;
      let tMax = bestT;

      // X slab
      if (Math.abs(dx) < 1e-6) {
        if (pivot.x < b.minX - pad || pivot.x > b.maxX + pad) continue;
      } else {
        const inv = 1 / dx;
        let t1 = (b.minX - pad - pivot.x) * inv;
        let t2 = (b.maxX + pad - pivot.x) * inv;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
        }
        tMin = Math.max(tMin, t1);
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) continue;
      }

      // Y slab
      if (Math.abs(dy) < 1e-6) {
        if (pivot.y < -0.5 || pivot.y > maxY + pad) continue;
      } else {
        const inv = 1 / dy;
        let t1 = (-0.5 - pivot.y) * inv;
        let t2 = (maxY + pad - pivot.y) * inv;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
        }
        tMin = Math.max(tMin, t1);
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) continue;
      }

      // Z slab
      if (Math.abs(dz) < 1e-6) {
        if (pivot.z < b.minZ - pad || pivot.z > b.maxZ + pad) continue;
      } else {
        const inv = 1 / dz;
        let t1 = (b.minZ - pad - pivot.z) * inv;
        let t2 = (b.maxZ + pad - pivot.z) * inv;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
        }
        tMin = Math.max(tMin, t1);
        tMax = Math.min(tMax, t2);
        if (tMin > tMax) continue;
      }

      if (tMin > 0.05 && tMin < bestT) {
        bestT = Math.max(0.18, tMin - 0.04);
      }
    }

    out.set(pivot.x + dx * bestT, pivot.y + dy * bestT, pivot.z + dz * bestT);

    // Keep camera smoothly above ground surface
    const groundY = walkableHeightAt(out.x, out.z);
    if (out.y < groundY + 0.48) {
      out.y = groundY + 0.48;
    }
  }
}
