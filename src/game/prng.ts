/**
 * Deterministic PRNG (Mulberry32) and analytical terrain / stream / bridge geometry helpers.
 * Shared across world generation, tree placement, player locomotion, and collision.
 */

export function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return function next(): number {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash2D(ix: number, iz: number): number {
  const n = Math.sin(ix * 127.1 + iz * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

export function valueNoise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;
  const ux = fx * fx * (3 - 2 * fx);
  const uz = fz * fz * (3 - 2 * fz);

  const a = hash2D(ix, iz);
  const b = hash2D(ix + 1, iz);
  const c = hash2D(ix, iz + 1);
  const d = hash2D(ix + 1, iz + 1);

  return a + (b - a) * ux + (c - a) * uz + (a - b - c + d) * ux * uz;
}

export function fbm2D(x: number, z: number): number {
  let total = 0;
  let amp = 0.5;
  let freq = 1;
  for (let i = 0; i < 3; i++) {
    total += valueNoise2D(x * freq, z * freq) * amp;
    freq *= 2.05;
    amp *= 0.5;
  }
  return total;
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Center X coordinate of the Jataganga mountain stream as a function of Z.
 * Stays straight near the footbridge (z around 0) and meanders gently upstream/downstream.
 */
export function streamCenterX(z: number): number {
  const bridgeStraighten = smoothstep(5, 22, Math.abs(z));
  return 37.0 + bridgeStraighten * (Math.sin(z * 0.045) * 4.5 + Math.cos(z * 0.022) * 2.2);
}

/**
 * Half-width of the Jataganga stream channel.
 */
export function streamHalfWidth(z: number): number {
  return 5.4 + Math.sin(z * 0.08) * 0.55;
}

/**
 * True if (x, z) lies on the East footbridge deck over Jataganga stream.
 */
export function isOnBridge(x: number, z: number): boolean {
  return x >= 27.2 && x <= 46.8 && Math.abs(z) <= 1.85;
}

/**
 * Gentle arch height of the East footbridge deck spanning x in [27.5, 46.5].
 */
export function bridgeDeckHeightAt(x: number): number {
  const t = Math.max(0, Math.min(1, (x - 27.5) / 19.0));
  return Math.sin(t * Math.PI) * 0.48 + 0.08;
}

/**
 * Analytical natural terrain elevation (excluding bridge deck).
 * Courtyard plateau is flat at y = 0; Jataganga stream carves down to y = -1.9;
 * outer Himalayan valley slopes rise gracefully around the complex.
 */
export function terrainHeightAt(x: number, z: number): number {
  // Distance outside flat temple courtyard rectangle [-26.5..26.5] x [-24.5..24.5]
  const dxCourt = Math.max(0, Math.abs(x) - 27.0);
  const dzCourt = Math.max(0, Math.abs(z) - 25.0);
  const distFromCourt = Math.hypot(dxCourt, dzCourt);

  // Keep south approach path flat
  const onSouthApproach =
    Math.abs(x) < 6.5 && z >= 23.0 && z <= 38.0
      ? 1 - smoothstep(3.5, 6.5, Math.abs(x)) * smoothstep(33, 38, z)
      : 0;

  // Keep west deodar forest trail & viewpoint plateau gently graded
  const westTrailDistZ = Math.abs(z - 2.0);
  const onWestTrail =
    x <= -25.0 && x >= -48.0 && westTrailDistZ < 7.0
      ? (1 - smoothstep(2.8, 7.0, westTrailDistZ)) * (1 - smoothstep(-44, -48, x))
      : 0;

  // Keep east bridge approach, eastern terrace & riverside ghat plateau (Bramhkund + Snan Kund) flat
  const eastTerraceDist = Math.hypot(x - 49.0, z);
  const ghatDx = Math.max(0, Math.abs(x - 53.5) - 9.0);
  const ghatDz = Math.max(0, Math.abs(z - 8.5) - 14.5);
  const ghatDist = Math.hypot(ghatDx, ghatDz);
  const onEastGhatTerrace = 1 - smoothstep(0.0, 5.5, ghatDist);
  const onEastApproach =
    (x >= 25.0 && x <= 54.0 && Math.abs(z) < 5.5
      ? 1 - smoothstep(2.5, 5.5, Math.abs(z))
      : 0) * (1 - smoothstep(50, 56, x)) +
    (1 - smoothstep(4.5, 9.0, eastTerraceDist));

  const flatFactor = Math.min(
    1,
    (1 - smoothstep(0.0, 9.0, distFromCourt)) +
      onSouthApproach +
      onWestTrail * 0.92 +
      onEastApproach * 0.9 +
      onEastGhatTerrace
  );

  // Rising Himalayan valley walls surrounding the temple sanctuary (steep deodar mountain bowl)
  const valleyRise =
    smoothstep(6, 132, distFromCourt) * 32.0 +
    Math.pow(smoothstep(42, 168, distFromCourt), 1.55) * 30.0;

  // Steep northern hillside rising closely behind the North wall (for terraced village & deodar ridge)
  const northRidge =
    z < -26
      ? smoothstep(-26, -125, z) * 28.0 + Math.pow(smoothstep(-48, -155, z), 1.45) * 18.0
      : 0;
  // Flanking left & right valley slopes framing the temple complex
  const flankRise =
    Math.abs(x) > 32 && z < 26
      ? smoothstep(32, 118, Math.abs(x)) * 12.0 * (1 - smoothstep(2, 14, Math.abs(z - 1.5)) * 0.45)
      : 0;
  // Gentle western slope rise along the forest path
  const westGentleSlope = x < -27 ? smoothstep(-27, -45, x) * 0.35 : 0;

  const noise = (fbm2D(x * 0.025 + 11.3, z * 0.025 - 7.1) - 0.45) * 5.0;
  let h = (valleyRise + northRidge + flankRise + noise) * (1 - flatFactor) + westGentleSlope * onWestTrail;

  // Carve Jataganga mountain stream channel along east side
  const scx = streamCenterX(z);
  const halfW = streamHalfWidth(z);
  const distStream = Math.abs(x - scx);
  if (distStream < halfW + 4.5) {
    const channelFactor = 1 - smoothstep(halfW * 0.45, halfW + 3.8, distStream);
    // Keep stream valley low even far north/south
    const baseStreamBed = -1.85 + Math.sin(z * 0.03) * 0.08;
    h = h * (1 - channelFactor) + baseStreamBed * channelFactor;
  }

  // Ensure courtyard plateau stays cleanly at 0
  if (Math.abs(x) <= 26.8 && Math.abs(z) <= 24.8) {
    return 0;
  }

  return h;
}

/**
 * Effective walkable surface elevation for the player character (includes footbridge & sanctum plinth).
 */
export function walkableHeightAt(x: number, z: number): number {
  if (isOnBridge(x, z)) {
    return Math.max(terrainHeightAt(x, z), bridgeDeckHeightAt(x));
  }
  // Slight raised threshold inside Main Mandapa & Garbhagriha (centered at MAIN_X = -4.0)
  if (Math.abs(x + 4.0) <= 6.2 && z <= 4.5 && z >= -13.6) {
    const ramp = smoothstep(4.5, 3.6, z);
    return ramp * 0.08;
  }
  return terrainHeightAt(x, z);
}
