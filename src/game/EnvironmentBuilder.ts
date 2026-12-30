import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { CollisionSystem } from './CollisionSystem';
import { ProceduralTextureSet } from './ProceduralTextures';
import {
  bridgeDeckHeightAt,
  createPrng,
  fbm2D,
  streamCenterX,
  streamHalfWidth,
  terrainHeightAt,
} from './prng';
import { DISCOVERY_POINTS } from '../data/discoveries';
import {
  ExplorationMode,
  ResolvedQuality,
  SeasonType,
  TimeOfDay,
  WeatherType,
} from '../data/types';

export interface EnvironmentHandles {
  group: THREE.Group;
  starfield: THREE.Points;
  update: (
    elapsed: number,
    dt: number,
    timeOfDay: TimeOfDay,
    weather: WeatherType,
    season: SeasonType,
    mode: ExplorationMode,
    discoveredSet: Set<string>,
    sunDirection?: THREE.Vector3,
    focusPos?: THREE.Vector3
  ) => void;
  setShadows: (enabled: boolean) => void;
  setQuality: (quality: ResolvedQuality) => void;
}

/**
 * Builds the vertex-colored Himalayan valley terrain, distant snow-capped mountain peaks,
 * flowing Jataganga mountain stream, red-and-white railed footbridge, west forest viewpoint,
 * ~1,900 instanced Deodar trees, ~450 instanced forest shrubs, night starfield, and guided light beams.
 */
export function buildEnvironment(
  textures: ProceduralTextureSet,
  collisions: CollisionSystem
): EnvironmentHandles {
  const group = new THREE.Group();
  const rand = createPrng(314159);

  // =========================================================================
  // 1. VERTEX-COLORED HIMALAYAN VALLEY TERRAIN
  // =========================================================================
  const terrainSize = 360;
  const terrainSegs = 128;
  const terrainGeo = new THREE.PlaneGeometry(terrainSize, terrainSize, terrainSegs, terrainSegs);
  terrainGeo.rotateX(-Math.PI / 2);

  const posAttr = terrainGeo.attributes.position as THREE.BufferAttribute;
  const colors = new Float32Array(posAttr.count * 3);
  const c = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    let y = terrainHeightAt(x, z);
    // Depress terrain cleanly beneath the sunken stepped foreground Kund at (2.6, 12.6)
    if (Math.abs(x - 2.6) < 6.4 && Math.abs(z - 12.6) < 6.4) {
      y = -2.35;
    }
    posAttr.setY(i, y);

    const scx = streamCenterX(z);
    const distStream = Math.abs(x - scx);
    const n = fbm2D(x * 0.06, z * 0.06);

    if (distStream < streamHalfWidth(z) + 3.0) {
      // Wide rocky river pebble / mossy slate stream bed & gravel bars
      c.setRGB(0.31 + n * 0.1, 0.33 + n * 0.09, 0.31 + n * 0.07);
    } else if (x < -26 && x > -46 && Math.abs(z - 2) < 2.6) {
      // Western forest dirt & pine-needle path
      c.setRGB(0.38 + n * 0.07, 0.34 + n * 0.05, 0.25 + n * 0.04);
    } else if (z < -62 && z > -115 && x > -22 && x < 12 && y > 16) {
      // Sunlit earthy-ochre rocky hillside patch high behind the village (matching reference ridge)
      c.setRGB(0.42 + n * 0.12, 0.38 + n * 0.09, 0.28 + n * 0.06);
    } else if (y > 14) {
      // Upper hillside pine needle & rocky mountain slope
      c.setRGB(0.22 + n * 0.09, 0.3 + n * 0.08, 0.19 + n * 0.06);
    } else {
      // Lush Himalayan deodar valley moss & grass
      c.setRGB(0.2 + n * 0.09, 0.32 + n * 0.1, 0.17 + n * 0.05);
    }

    colors[i * 3] = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;
  }

  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.25,
  });
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  group.add(terrainMesh);

  // =========================================================================
  // 1b. PROCEDURAL ATMOSPHERIC RAYLEIGH / MIE SKY DOME WITH VOLUMETRIC CLOUDS
  // =========================================================================
  const skyUniforms = {
    uTime: { value: 0 },
    uSunDir: { value: new THREE.Vector3(0.75, 0.45, 0.36).normalize() },
    uZenithColor: { value: new THREE.Color('#3b73b5') },
    uHorizonColor: { value: new THREE.Color('#d2dee8') },
    uSunColor: { value: new THREE.Color('#ffe0a8') },
    uCloudTint: { value: new THREE.Color('#fff5e6') },
    uCloudShadow: { value: new THREE.Color('#7f94aa') },
    uCloudDensity: { value: 0.48 },
    uNightFactor: { value: 0.0 },
  };

  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    vertexShader: /* glsl */ `
      varying vec3 vWorldDir;
      void main() {
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vWorldDir = normalize(worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uSunDir;
      uniform vec3 uZenithColor;
      uniform vec3 uHorizonColor;
      uniform vec3 uSunColor;
      uniform vec3 uCloudTint;
      uniform vec3 uCloudShadow;
      uniform float uCloudDensity;
      uniform float uNightFactor;

      varying vec3 vWorldDir;

      float hash21(vec2 p) {
        p = fract(p * vec2(123.34, 456.21));
        p += dot(p, p + 45.32);
        return fract(p.x * p.y);
      }

      float noise2D(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        float a = hash21(i);
        float b = hash21(i + vec2(1.0, 0.0));
        float c = hash21(i + vec2(0.0, 1.0));
        float d = hash21(i + vec2(1.0, 1.0));
        return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
      }

      float fbmCloud(vec2 p) {
        float v = 0.0;
        float amp = 0.52;
        for (int i = 0; i < 4; i++) {
          v += amp * noise2D(p);
          p = p * 2.06 + vec2(13.7, -9.2);
          amp *= 0.48;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldDir);
        float elev = clamp(dir.y, 0.0, 1.0);

        // Rayleigh vertical atmospheric gradient
        float rayleigh = pow(elev, 0.52);
        vec3 sky = mix(uHorizonColor, uZenithColor, rayleigh);

        // Mie forward scattering solar halo + crisp natural solar disc (balanced to avoid bloom whiteout)
        float sunCos = max(dot(dir, normalize(uSunDir)), 0.0);
        float mieHalo = pow(sunCos, 6.0) * 0.24 + pow(sunCos, 38.0) * 0.34;
        float sunDisc = smoothstep(0.9975, 0.9993, sunCos) * (1.0 - uNightFactor * 0.85);
        sky += uSunColor * mieHalo * (1.0 - uNightFactor * 0.72);
        sky += uSunColor * sunDisc * 0.88;

        // Warm horizon alpenglow / atmospheric haze band
        float hazeBand = exp(-elev * 9.5);
        sky = mix(sky, mix(uHorizonColor, uSunColor, 0.22 * (1.0 - uNightFactor)), hazeBand * 0.46);

        // Soft drifting volumetric-style alpine cloud layers in upper hemisphere
        if (dir.y > 0.025) {
          vec2 cloudUv = dir.xz / (dir.y + 0.22);
          vec2 driftA = cloudUv * 1.25 + vec2(uTime * 0.011, uTime * 0.005);
          vec2 driftB = cloudUv * 2.35 - vec2(uTime * 0.007, -uTime * 0.009);
          float c1 = fbmCloud(driftA);
          float c2 = fbmCloud(driftB + vec2(c1 * 0.45, -c1 * 0.25));
          float rawCloud = mix(c1, c2, 0.42);

          float threshold = mix(0.64, 0.34, clamp(uCloudDensity, 0.0, 1.0));
          float cloudMask = smoothstep(threshold, threshold + 0.28, rawCloud);
          // Fade clouds smoothly near the mountain horizon
          cloudMask *= smoothstep(0.025, 0.22, dir.y);

          // Approximate sunward cloud thickness lighting
          float lightSample = fbmCloud(driftA + normalize(uSunDir).xz * 0.14);
          float litEdge = clamp((c1 - lightSample) * 2.4 + 0.55, 0.0, 1.0);
          vec3 cloudCol = mix(uCloudShadow, uCloudTint, litEdge);
          cloudCol += uSunColor * pow(sunCos, 5.0) * 0.34 * (1.0 - uNightFactor);

          sky = mix(sky, cloudCol, cloudMask * mix(0.76, 0.28, uNightFactor));
        }

        gl_FragColor = vec4(sky, 1.0);
      }
    `,
  });
  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(425, 32, 20), skyMat);
  group.add(skyDome);

  // =========================================================================
  // 2. MULTI-LAYERED JAGGED HIMALAYAN MOUNTAIN RIDGES & SNOW-COVERED PEAKS
  // =========================================================================
  const peaksGroup = new THREE.Group();
  const peakGeos: THREE.BufferGeometry[] = [];

  const buildRidgeRing = (
    count: number,
    minDist: number,
    distSpan: number,
    minH: number,
    hSpan: number,
    minR: number,
    rSpan: number,
    snowLine: number,
    hazeBlend: number
  ) => {
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (rand() - 0.5) * 0.16;
      const dist = minDist + rand() * distSpan;
      const height = minH + rand() * hSpan;
      const radius = minR + rand() * rSpan;

      const cone = new THREE.ConeGeometry(radius, height, 11, 7);
      const cp = cone.attributes.position as THREE.BufferAttribute;
      const colArr = new Float32Array(cp.count * 3);
      const col = new THREE.Color();
      const hazeColor = new THREE.Color('#6b88a6');

      for (let v = 0; v < cp.count; v++) {
        let vx = cp.getX(v);
        const vy = cp.getY(v);
        let vz = cp.getZ(v);

        const normY = (vy + height * 0.5) / height;
        const theta = Math.atan2(vz, vx);
        // Sculpted jagged alpine arêtes and rocky gullies
        const ridgeJag =
          1.0 +
          (Math.sin(theta * 3.0 + i * 1.7) * 0.22 +
            Math.cos(theta * 5.0 - i * 2.3) * 0.14 +
            Math.sin(normY * 9.0 + theta * 2.0) * 0.08) *
            (1.0 - normY * 0.42);
        vx *= ridgeJag;
        vz *= ridgeJag;
        const cragY = vy + (normY > 0.2 ? Math.sin(theta * 4.0 + i) * height * 0.045 * (1 - normY) : 0);
        cp.setXYZ(v, vx, cragY, vz);

        // Altitude snowline + glacial granite cliffs + atmospheric blue distance haze
        const localSnow = snowLine + Math.sin(theta * 4.0 + i * 0.8) * 0.065;
        if (normY > localSnow) {
          const snowBlend = Math.min(1, (normY - localSnow) / 0.14);
          col.setRGB(
            0.76 + snowBlend * 0.2,
            0.82 + snowBlend * 0.16,
            0.89 + snowBlend * 0.1
          );
        } else if (normY > localSnow - 0.24) {
          // Jagged alpine slate/granite cliff
          col.setRGB(0.36 + Math.sin(theta * 3.0) * 0.04, 0.42, 0.5);
        } else {
          // Forested lower Himalayan foothills
          col.setRGB(0.21, 0.31, 0.35);
        }
        // Subtle atmospheric blue haze toward base & farther ridge bands
        const baseHaze = hazeBlend + (1.0 - normY) * 0.28;
        col.lerp(hazeColor, Math.min(0.62, baseHaze));

        colArr[v * 3] = col.r;
        colArr[v * 3 + 1] = col.g;
        colArr[v * 3 + 2] = col.b;
      }

      cone.setAttribute('color', new THREE.BufferAttribute(colArr, 3));
      cone.translate(Math.cos(angle) * dist, height * 0.48 - 10, Math.sin(angle) * dist);
      cone.computeVertexNormals();
      peakGeos.push(cone);
    }
  };

  // Layer 1: Mid-distance forested/granite Himalayan foothills
  buildRidgeRing(22, 166, 44, 62, 46, 44, 24, 0.84, 0.14);
  // Layer 2: Towering jagged snow-covered high Himalayan summits
  buildRidgeRing(30, 246, 76, 118, 92, 62, 38, 0.55, 0.32);

  const mergedPeaks = mergeGeometries(peakGeos, false);
  peakGeos.forEach((g) => g.dispose());

  const peaksMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.25,
  });
  const peaksMesh = new THREE.Mesh(mergedPeaks, peaksMat);
  peaksGroup.add(peaksMesh);
  group.add(peaksGroup);

  // =========================================================================
  // 3. FLOWING JATAGANGA MOUNTAIN STREAM & INSTANCED RIVER BOULDERS
  // =========================================================================
  const streamLen = 280;
  const streamSegsZ = 96;
  const streamGeo = new THREE.PlaneGeometry(11.6, streamLen, 6, streamSegsZ);
  streamGeo.rotateX(-Math.PI / 2);
  const sp = streamGeo.attributes.position as THREE.BufferAttribute;
  const streamBaseY = new Float32Array(sp.count);
  const streamBaseX = new Float32Array(sp.count);
  const streamBaseZ = new Float32Array(sp.count);
  for (let i = 0; i < sp.count; i++) {
    const lx = sp.getX(i);
    const lz = sp.getZ(i);
    const cx = streamCenterX(lz);
    const wx = cx + lx;
    const wy = -0.78 + Math.sin(lz * 0.08) * 0.03;
    sp.setX(i, wx);
    sp.setY(i, wy);
    streamBaseX[i] = wx;
    streamBaseY[i] = wy;
    streamBaseZ[i] = lz;
  }
  streamGeo.computeVertexNormals();

  const streamTex = textures.waterRipple.clone();
  streamTex.needsUpdate = true;
  streamTex.repeat.set(2, 22);

  const streamBump = textures.waterBump.clone();
  streamBump.needsUpdate = true;
  streamBump.repeat.set(2.4, 26);

  const streamMat = new THREE.MeshStandardMaterial({
    map: streamTex,
    bumpMap: streamBump,
    bumpScale: 0.055,
    color: new THREE.Color('#4793a3'),
    emissive: new THREE.Color('#21170a'),
    emissiveIntensity: 0.06,
    roughness: 0.13,
    metalness: 0.36,
    transparent: true,
    opacity: 0.87,
  });
  const streamMesh = new THREE.Mesh(streamGeo, streamMat);
  streamMesh.receiveShadow = true;
  group.add(streamMesh);

  // Warm diya / bridge lantern reflections shimmering gently on the Jataganga stream surface
  const streamReflectGeo = new THREE.PlaneGeometry(1, 1);
  streamReflectGeo.rotateX(-Math.PI / 2);
  const streamReflectMat = new THREE.MeshBasicMaterial({
    map: textures.moteGlow,
    color: new THREE.Color('#ffbe6b'),
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const streamReflectSpecs: Array<{ z: number; xOff: number; sx: number; sz: number; phase: number }> = [
    { z: -4.2, xOff: -0.9, sx: 2.2, sz: 4.8, phase: 0.0 },
    { z: 0.4, xOff: 0.6, sx: 2.5, sz: 5.4, phase: 1.3 },
    { z: 5.2, xOff: -0.5, sx: 2.1, sz: 4.6, phase: 2.4 },
    { z: 10.6, xOff: 0.8, sx: 2.4, sz: 5.2, phase: 3.6 },
    { z: -10.8, xOff: 0.3, sx: 2.0, sz: 4.4, phase: 4.8 },
  ];
  const streamReflectMeshes: THREE.Mesh[] = streamReflectSpecs.map((spec) => {
    const m = new THREE.Mesh(streamReflectGeo, streamReflectMat);
    m.position.set(streamCenterX(spec.z) + spec.xOff, -0.71, spec.z);
    m.scale.set(spec.sx, 1, spec.sz);
    group.add(m);
    return m;
  });

  // River boulders & wide rocky pebble riverbed along Jataganga banks (InstancedMesh)
  const boulderCount = 240;
  const boulderGeo = new THREE.DodecahedronGeometry(0.62, 1);
  const boulderMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#7f827e'),
    roughness: 0.9,
    metalness: 0.0,
  });
  const boulderInst = new THREE.InstancedMesh(boulderGeo, boulderMat, boulderCount);
  const dummy = new THREE.Object3D();
  const tmpColor = new THREE.Color();

  for (let i = 0; i < boulderCount; i++) {
    const bz = -115 + rand() * 230;
    if (Math.abs(bz) < 3.4) {
      dummy.scale.set(0, 0, 0);
      dummy.updateMatrix();
      boulderInst.setMatrixAt(i, dummy.matrix);
      continue;
    }
    const side = rand() > 0.5 ? 1 : -1;
    const scx = streamCenterX(bz);
    const hw = streamHalfWidth(bz);
    const bx = scx + side * (hw * 0.55 + rand() * 3.4);
    const by = terrainHeightAt(bx, bz) + 0.08;

    dummy.position.set(bx, by, bz);
    dummy.rotation.set(rand() * Math.PI, rand() * Math.PI, rand() * Math.PI);
    dummy.scale.set(0.55 + rand() * 1.45, 0.36 + rand() * 0.72, 0.55 + rand() * 1.35);
    dummy.updateMatrix();
    boulderInst.setMatrixAt(i, dummy.matrix);

    const gVal = 0.42 + rand() * 0.28;
    tmpColor.setRGB(gVal, gVal + 0.02, gVal - 0.01);
    boulderInst.setColorAt(i, tmpColor);
  }
  boulderInst.instanceMatrix.needsUpdate = true;
  if (boulderInst.instanceColor) boulderInst.instanceColor.needsUpdate = true;
  boulderInst.computeBoundingSphere();
  group.add(boulderInst);

  // Smooth river cobbles & rocky pebbles carpeting the wide Jataganga stream margins & shallows
  const pebbleCount = 340;
  const pebbleGeo = new THREE.IcosahedronGeometry(0.24, 1);
  pebbleGeo.scale(1.25, 0.56, 1.0);
  const pebbleMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#959792'),
    roughness: 0.78,
    metalness: 0.06,
  });
  const pebbleInst = new THREE.InstancedMesh(pebbleGeo, pebbleMat, pebbleCount);
  for (let i = 0; i < pebbleCount; i++) {
    const pz = -54 + rand() * 108;
    const scx = streamCenterX(pz);
    const hw = streamHalfWidth(pz);
    const spread = (rand() - 0.5) * 2.0 * (hw + 2.8);
    const px = scx + spread;
    const py = terrainHeightAt(px, pz) + 0.03;
    dummy.position.set(px, py, pz);
    dummy.rotation.set((rand() - 0.5) * 0.35, rand() * Math.PI * 2, (rand() - 0.5) * 0.35);
    const ps = 0.65 + rand() * 1.45;
    dummy.scale.set(ps, ps * (0.65 + rand() * 0.45), ps * (0.85 + rand() * 0.35));
    dummy.updateMatrix();
    pebbleInst.setMatrixAt(i, dummy.matrix);

    const tone = 0.44 + rand() * 0.34;
    const warm = (rand() - 0.4) * 0.08;
    tmpColor.setRGB(tone + warm, tone + warm * 0.5, tone - warm * 0.4);
    pebbleInst.setColorAt(i, tmpColor);
  }
  pebbleInst.instanceMatrix.needsUpdate = true;
  if (pebbleInst.instanceColor) pebbleInst.instanceColor.needsUpdate = true;
  pebbleInst.computeBoundingSphere();
  group.add(pebbleInst);

  // =========================================================================
  // 4. EAST FOOTBRIDGE WITH RED-AND-WHITE RAILINGS OVER JATAGANGA STREAM
  // =========================================================================
  const bridgeGroup = new THREE.Group();
  const bridgeStartX = 27.5;
  const bridgeEndX = 46.5;
  const bridgeWidth = 3.5;

  const deckStoneMat = new THREE.MeshStandardMaterial({
    map: textures.flagstoneColor,
    bumpMap: textures.flagstoneBump,
    bumpScale: 0.075,
    roughnessMap: textures.flagstoneRoughness,
    roughness: 0.94,
    metalness: 0.0,
    envMapIntensity: 0.28,
  });
  const redPaintMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#b6352a'),
    roughness: 0.62,
    metalness: 0.1,
  });
  const whitePaintMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ddd9cf'),
    roughness: 0.72,
    metalness: 0.02,
  });
  const abutmentMat = new THREE.MeshStandardMaterial({
    map: textures.wallStoneColor,
    bumpMap: textures.wallStoneBump,
    bumpScale: 0.09,
    roughnessMap: textures.wallStoneRoughness,
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.26,
  });

  // Low Mortared Stone Retaining Walls lining both Jataganga Stream Banks
  const copingStoneMat = new THREE.MeshStandardMaterial({
    map: textures.templeStoneColor,
    bumpMap: textures.templeStoneBump,
    bumpScale: 0.08,
    color: new THREE.Color('#c2b49a'),
    roughness: 0.92,
    metalness: 0.0,
    envMapIntensity: 0.28,
  });

  const buildRetainingBankWall = (side: -1 | 1, zStart: number, zEnd: number) => {
    const step = 3.2;
    for (let z = zStart; z < zEnd; z += step) {
      const zNext = Math.min(zEnd, z + step);
      const zm = (z + zNext) * 0.5;
      const segL = zNext - z + 0.14;
      const x0 = streamCenterX(z) + side * (streamHalfWidth(z) + 1.55);
      const x1 = streamCenterX(zNext) + side * (streamHalfWidth(zNext) + 1.55);
      const xm = (x0 + x1) * 0.5;
      const yaw = Math.atan2(x1 - x0, zNext - z);
      const baseY = terrainHeightAt(xm, zm);

      const retWall = new THREE.Mesh(new THREE.BoxGeometry(0.76, 1.38, segL), abutmentMat);
      retWall.position.set(xm, baseY + 0.12, zm);
      retWall.rotation.y = yaw;
      retWall.castShadow = true;
      retWall.receiveShadow = true;
      bridgeGroup.add(retWall);

      const retCap = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.14, segL + 0.04), copingStoneMat);
      retCap.position.set(xm, baseY + 0.86, zm);
      retCap.rotation.y = yaw;
      retCap.receiveShadow = true;
      bridgeGroup.add(retCap);
    }
  };
  // West bank retaining walls flanking bridge abutment along temple side
  buildRetainingBankWall(-1, -24.5, -2.6);
  buildRetainingBankWall(-1, 2.6, 24.5);
  // East bank retaining walls supporting viewing terrace, pilgrim pavilion, Bramhkund & Snan Kund ghat
  buildRetainingBankWall(1, -15.5, -2.6);
  buildRetainingBankWall(1, 2.6, 22.5);

  // Stone bridge abutments on west & east banks
  [28.0, 46.0].forEach((ax) => {
    const abut = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 4.4), abutmentMat);
    abut.position.set(ax, -0.95, 0);
    abut.receiveShadow = true;
    bridgeGroup.add(abut);
  });

  // Arched segmented bridge deck + tubular red-and-white metal pipe railings
  const segs = 12;
  const segLen = (bridgeEndX - bridgeStartX) / segs;
  for (let i = 0; i < segs; i++) {
    const x0 = bridgeStartX + i * segLen;
    const x1 = x0 + segLen;
    const xm = (x0 + x1) * 0.5;
    const y0 = bridgeDeckHeightAt(x0);
    const y1 = bridgeDeckHeightAt(x1);
    const ym = (y0 + y1) * 0.5;
    const slopeAngle = Math.atan2(y1 - y0, segLen);
    const tubeLen = Math.hypot(segLen, y1 - y0) + 0.05;

    const plank = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.06, 0.24, bridgeWidth), deckStoneMat);
    plank.position.set(xm, ym - 0.12, 0);
    plank.rotation.z = slopeAngle;
    plank.receiveShadow = true;
    plank.castShadow = true;
    bridgeGroup.add(plank);

    // Tubular red-and-white painted metal pipe railings on North & South sides
    [-bridgeWidth * 0.5 + 0.08, bridgeWidth * 0.5 - 0.08].forEach((rz) => {
      const topRail = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, tubeLen, 10), redPaintMat);
      topRail.position.set(xm, ym + 1.05, rz);
      topRail.rotation.z = Math.PI / 2 + slopeAngle;
      bridgeGroup.add(topRail);

      const midRail = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, tubeLen, 10), whitePaintMat);
      midRail.position.set(xm, ym + 0.58, rz);
      midRail.rotation.z = Math.PI / 2 + slopeAngle;
      bridgeGroup.add(midRail);

      const lowRail = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, tubeLen, 8), redPaintMat);
      lowRail.position.set(xm, ym + 0.22, rz);
      lowRail.rotation.z = Math.PI / 2 + slopeAngle;
      bridgeGroup.add(lowRail);

      // Alternating crisp white & red tubular vertical metal balusters
      for (let b = 0; b < 3; b++) {
        const bx = x0 + ((b + 0.5) / 3) * segLen;
        const by = bridgeDeckHeightAt(bx);
        const baluster = new THREE.Mesh(
          new THREE.CylinderGeometry(0.022, 0.022, 0.98, 8),
          b === 1 ? redPaintMat : whitePaintMat
        );
        baluster.position.set(bx, by + 0.54, rz);
        bridgeGroup.add(baluster);
      }
    });
  }

  // Sturdy tubular red metal bridge posts at segment joints with crisp white dome caps
  for (let i = 0; i <= segs; i += 2) {
    const px = bridgeStartX + i * segLen;
    const py = bridgeDeckHeightAt(px);
    [-bridgeWidth * 0.5 + 0.08, bridgeWidth * 0.5 - 0.08].forEach((rz) => {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.074, 1.18, 12), redPaintMat);
      post.position.set(px, py + 0.58, rz);
      post.castShadow = true;
      bridgeGroup.add(post);

      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.085, 10, 8), whitePaintMat);
      cap.position.set(px, py + 1.19, rz);
      bridgeGroup.add(cap);
    });
  }

  // East viewing terrace flagstone pad just past bridge + connecting walkway to pilgrim rest pavilion
  const eastPad = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.22, 5.4), deckStoneMat);
  eastPad.position.set(49.4, -0.02, 0);
  eastPad.receiveShadow = true;
  bridgeGroup.add(eastPad);

  const pavLinkPad = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.2, 4.4), deckStoneMat);
  pavLinkPad.position.set(50.2, -0.02, -3.8);
  pavLinkPad.receiveShadow = true;
  bridgeGroup.add(pavLinkPad);

  // =========================================================================
  // 4b. RED-ROOFED RIVERSIDE PILGRIM REST PAVILION (DHARAMSHALA SHELTER)
  // =========================================================================
  const pavPos = { x: 51.0, z: -7.6 };
  const pavBaseY = Math.max(-0.05, terrainHeightAt(pavPos.x, pavPos.z) - 0.06);
  const pavilionGroup = new THREE.Group();
  pavilionGroup.position.set(pavPos.x, pavBaseY, pavPos.z);

  const pavRedRoofMat = new THREE.MeshStandardMaterial({
    map: textures.metalRoofColor,
    bumpMap: textures.metalRoofBump,
    bumpScale: 0.06,
    color: new THREE.Color('#b6352d'),
    roughness: 0.4,
    metalness: 0.44,
    envMapIntensity: 1.0,
  });
  const pavTimberMat = new THREE.MeshStandardMaterial({
    map: textures.woodTimberColor,
    bumpMap: textures.woodTimberBump,
    bumpScale: 0.05,
    color: new THREE.Color('#6f4f38'),
    roughness: 0.82,
    metalness: 0.04,
  });

  // Raised stone platform plinth overlooking the Jataganga stream
  const pavW = 5.6;
  const pavD = 6.8;
  const pavPlinth = new THREE.Mesh(new THREE.BoxGeometry(pavW, 0.42, pavD), deckStoneMat);
  pavPlinth.position.y = 0.21;
  pavPlinth.castShadow = true;
  pavPlinth.receiveShadow = true;
  pavilionGroup.add(pavPlinth);

  // Low rear & side stone parapet seating benches inside the open-sided pilgrim shelter
  const pavBackBench = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.52, pavD - 0.9), copingStoneMat);
  pavBackBench.position.set(pavW * 0.5 - 0.55, 0.68, 0);
  pavBackBench.castShadow = true;
  pavBackBench.receiveShadow = true;
  pavilionGroup.add(pavBackBench);

  const pavNorthBench = new THREE.Mesh(new THREE.BoxGeometry(pavW - 1.2, 0.52, 0.72), copingStoneMat);
  pavNorthBench.position.set(-0.2, 0.68, -pavD * 0.5 + 0.52);
  pavNorthBench.castShadow = true;
  pavNorthBench.receiveShadow = true;
  pavilionGroup.add(pavNorthBench);

  // 6 sturdy whitewashed/timber pavilion pillars on stone pedestals
  const pillarXs = [-pavW * 0.5 + 0.35, pavW * 0.5 - 0.35];
  const pillarZs = [-pavD * 0.5 + 0.38, 0, pavD * 0.5 - 0.38];
  const pillarH = 2.85;
  pillarXs.forEach((px) => {
    pillarZs.forEach((pz) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.38), copingStoneMat);
      base.position.set(px, 0.56, pz);
      pavilionGroup.add(base);

      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, pillarH, 10), whitePaintMat);
      col.position.set(px, 0.42 + pillarH * 0.5, pz);
      col.castShadow = true;
      pavilionGroup.add(col);

      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.32), pavTimberMat);
      cap.position.set(px, 0.42 + pillarH, pz);
      pavilionGroup.add(cap);
    });
  });

  // Overhead timber roof eaves frame
  const roofBaseY = 0.42 + pillarH + 0.08;
  const roofFrame = new THREE.Mesh(new THREE.BoxGeometry(pavW + 0.65, 0.16, pavD + 0.65), pavTimberMat);
  roofFrame.position.y = roofBaseY;
  roofFrame.castShadow = true;
  pavilionGroup.add(roofFrame);

  // Pitched crimson-red Himalayan corrugated metal roof (2 sloped panels + ridge cap)
  const slopeW = pavW * 0.64;
  const slopeLen = pavD + 1.05;
  [-1, 1].forEach((side) => {
    const panel = new THREE.Mesh(new THREE.BoxGeometry(slopeW, 0.1, slopeLen), pavRedRoofMat);
    panel.position.set(side * (pavW * 0.27), roofBaseY + 0.68, 0);
    panel.rotation.z = -side * 0.36;
    panel.castShadow = true;
    panel.receiveShadow = true;
    pavilionGroup.add(panel);
  });
  const ridgeCap = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, slopeLen + 0.08, 8), pavRedRoofMat);
  ridgeCap.rotation.x = Math.PI / 2;
  ridgeCap.position.set(0, roofBaseY + 1.28, 0);
  pavilionGroup.add(ridgeCap);

  // Winter snow layer resting cleanly on the red pilgrim pavilion roof
  const pavSnowGroup = new THREE.Group();
  pavSnowGroup.visible = false;
  const pavSnowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#eef4fa'),
    roughness: 0.88,
    metalness: 0.02,
  });
  [-1, 1].forEach((side) => {
    const sPanel = new THREE.Mesh(new THREE.BoxGeometry(slopeW + 0.08, 0.09, slopeLen + 0.06), pavSnowMat);
    sPanel.position.set(side * (pavW * 0.27), roofBaseY + 0.77, 0);
    sPanel.rotation.z = -side * 0.36;
    pavSnowGroup.add(sPanel);
  });
  pavilionGroup.add(pavSnowGroup);

  bridgeGroup.add(pavilionGroup);
  // Collisions for pavilion rear/side seating walls so player can walk inside on the open West & South sides
  collisions.addBoxCenter(pavPos.x + pavW * 0.5 - 0.5, pavPos.z, 0.9, pavD, 3.2, false);
  collisions.addBoxCenter(pavPos.x, pavPos.z - pavD * 0.5 + 0.48, pavW, 0.85, 3.2, false);

  // =========================================================================
  // 4c. ASI ARCHAEOLOGICAL HERITAGE DISPLAY PEDESTALS (EAST BANK TERRACE)
  // =========================================================================
  const asiGalleryGroup = new THREE.Group();
  asiGalleryGroup.position.set(51.4, 0.08, 0.0);
  const museumStoneMat = new THREE.MeshStandardMaterial({
    map: textures.templeStoneColor,
    roughnessMap: textures.templeStoneRoughness,
    bumpMap: textures.templeStoneBump,
    bumpScale: 0.055,
    color: new THREE.Color('#8e8980'),
    roughness: 0.9,
    metalness: 0.0,
  });

  // 3 stepped stone museum plinths displaying preserved Katyuri architectural fragments
  [-1.55, 0, 1.55].forEach((pz, idx) => {
    const pedBase = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.62, 0.86), copingStoneMat);
    pedBase.position.set(0, 0.31, pz);
    pedBase.castShadow = true;
    pedBase.receiveShadow = true;
    asiGalleryGroup.add(pedBase);

    const pedTop = new THREE.Mesh(new THREE.BoxGeometry(0.94, 0.08, 0.94), deckStoneMat);
    pedTop.position.set(0, 0.66, pz);
    asiGalleryGroup.add(pedTop);

    if (idx === 0) {
      // Preserved ribbed stone Amalaka crown fragment
      const amalaka = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.24, 16), museumStoneMat);
      amalaka.position.set(0, 0.84, pz);
      amalaka.castShadow = true;
      asiGalleryGroup.add(amalaka);
      const kalashFrag = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), museumStoneMat);
      kalashFrag.position.set(0, 1.04, pz);
      asiGalleryGroup.add(kalashFrag);
    } else if (idx === 1) {
      // Sculpted Katyuri monolithic shrine stele & arched niche relief
      const stele = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.78, 0.56), museumStoneMat);
      stele.position.set(0, 1.08, pz);
      stele.castShadow = true;
      asiGalleryGroup.add(stele);
      const archRelief = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.035, 6, 12, Math.PI), museumStoneMat);
      archRelief.rotation.y = -Math.PI / 2;
      archRelief.position.set(-0.13, 1.12, pz);
      asiGalleryGroup.add(archRelief);
      const lotusBoss = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.05, 10), museumStoneMat);
      lotusBoss.rotation.z = Math.PI / 2;
      lotusBoss.position.set(-0.14, 0.98, pz);
      asiGalleryGroup.add(lotusBoss);
    } else {
      // Stepped miniature Nagara shikhara stone finial specimen
      for (let t = 0; t < 4; t++) {
        const tw = 0.44 - t * 0.08;
        const tier = new THREE.Mesh(new THREE.BoxGeometry(tw, 0.14, tw), museumStoneMat);
        tier.position.set(0, 0.77 + t * 0.15, pz);
        tier.castShadow = true;
        asiGalleryGroup.add(tier);
      }
    }
  });
  bridgeGroup.add(asiGalleryGroup);
  collisions.addBoxCenter(51.4, 0.0, 1.15, 4.3, 1.8, false);

  group.add(bridgeGroup);

  // Bridge side railing colliders so player walks safely across without falling off
  collisions.addBox(bridgeStartX - 0.5, bridgeEndX + 0.5, -bridgeWidth * 0.5 - 0.25, -bridgeWidth * 0.5 + 0.18, 1.3, false);
  collisions.addBox(bridgeStartX - 0.5, bridgeEndX + 0.5, bridgeWidth * 0.5 - 0.18, bridgeWidth * 0.5 + 0.25, 1.3, false);

  // =========================================================================
  // 5. WESTERN DEODAR FOREST TRAIL & VIEWPOINT
  // =========================================================================
  const westGroup = new THREE.Group();
  for (let i = 0; i < 11; i++) {
    const sx = -27.6 - i * 1.45;
    const sz = 2.0 + Math.sin(i * 0.65) * 0.35;
    const sy = terrainHeightAt(sx, sz);
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.14, 2.3), deckStoneMat);
    slab.position.set(sx, sy + 0.02, sz);
    slab.receiveShadow = true;
    westGroup.add(slab);
  }

  // Forest Viewpoint circular stone platform & stone bench at (-41.5, y, 2.0)
  const vpY = terrainHeightAt(-42.5, 2.0);
  const vpPad = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.6, 0.24, 16), deckStoneMat);
  vpPad.position.set(-42.5, vpY + 0.04, 2.0);
  vpPad.receiveShadow = true;
  westGroup.add(vpPad);

  const benchSeat = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 2.4), abutmentMat);
  benchSeat.position.set(-44.6, vpY + 0.52, 2.0);
  benchSeat.castShadow = true;
  westGroup.add(benchSeat);

  [-0.85, 0.85].forEach((bz) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.44, 0.26), abutmentMat);
    leg.position.set(-44.6, vpY + 0.24, 2.0 + bz);
    westGroup.add(leg);
  });
  collisions.addBoxCenter(-44.6, 2.0, 0.8, 2.5, 0.8, false);
  group.add(westGroup);

  // =========================================================================
  // 6. ~1,900 INSTANCED HIMALAYAN DEODAR TREES (MULTI-TIERED DROOPING BOUGHS)
  // =========================================================================
  const TREE_COUNT = 1900;

  // Furrowed cedar trunk geometry (pivoted at y = 0)
  const trunkGeo = new THREE.CylinderGeometry(0.15, 0.42, 12.6, 8);
  trunkGeo.translate(0, 6.3, 0);
  const trunkMat = new THREE.MeshStandardMaterial({
    map: textures.barkColor,
    bumpMap: textures.barkBump,
    bumpScale: 0.085,
    roughnessMap: textures.barkRoughness,
    roughness: 0.95,
    metalness: 0.0,
    envMapIntensity: 0.22,
  });

  // Helper: creates an organic drooping Cedrus deodara bough tier with scalloped branch tips
  const makeDroopingBoughTier = (
    radius: number,
    height: number,
    centerY: number,
    rotY: number,
    radialSegs = 10
  ): THREE.BufferGeometry => {
    const cone = new THREE.ConeGeometry(radius, height, radialSegs, 2, false);
    const pos = cone.attributes.position as THREE.BufferAttribute;
    for (let v = 0; v < pos.count; v++) {
      const vx = pos.getX(v);
      const vy = pos.getY(v);
      const vz = pos.getZ(v);
      const rDist = Math.hypot(vx, vz);
      if (rDist > 0.05) {
        const ang = Math.atan2(vz, vx);
        // Alternating extending bough tips that droop gracefully downward
        const boughWave = Math.sin(ang * 5.0 + rotY * 2.0);
        const flare = 1.0 + boughWave * 0.16;
        const droop = vy < 0 ? -0.22 - Math.max(0, boughWave) * 0.24 : 0;
        pos.setXYZ(v, vx * flare, vy + droop, vz * flare);
      }
    }
    cone.rotateY(rotY);
    cone.translate(0, centerY, 0);
    cone.computeVertexNormals();
    return cone;
  };

  // Composite 7-tier Himalayan Deodar drooping conical bough cluster merged into 1 geometry
  const canopyParts: THREE.BufferGeometry[] = [];
  const tierSpecs: Array<[number, number, number]> = [
    // [radius, height, centerY]
    [3.4, 2.75, 4.1],
    [3.05, 2.7, 5.75],
    [2.65, 2.65, 7.35],
    [2.2, 2.55, 8.9],
    [1.72, 2.45, 10.35],
    [1.25, 2.3, 11.7],
    [0.78, 2.15, 12.95],
  ];
  tierSpecs.forEach(([r, h, cy], idx) => {
    canopyParts.push(makeDroopingBoughTier(r, h, cy, idx * 0.62, 10));
  });
  const canopyGeo = mergeGeometries(canopyParts, false);
  canopyParts.forEach((g) => g.dispose());

  const canopyMat = new THREE.MeshStandardMaterial({
    map: textures.deodarNeedleColor,
    bumpMap: textures.deodarNeedleBump,
    bumpScale: 0.065,
    color: new THREE.Color('#74a87e'),
    roughness: 0.9,
    metalness: 0.0,
    envMapIntensity: 0.24,
  });

  // Winter Deodar Snow Caps — single InstancedMesh draped slightly above each drooping tier
  const snowCapParts: THREE.BufferGeometry[] = [];
  tierSpecs.forEach(([r, h, cy], idx) => {
    snowCapParts.push(makeDroopingBoughTier(r * 0.91, h * 0.58, cy + h * 0.26, idx * 0.62, 8));
  });
  const snowCanopyGeo = mergeGeometries(snowCapParts, false);
  snowCapParts.forEach((g) => g.dispose());

  const deodarSnowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#dde4ec'),
    roughness: 0.92,
    metalness: 0.0,
  });

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, TREE_COUNT);
  const canopyInst = new THREE.InstancedMesh(canopyGeo, canopyMat, TREE_COUNT);
  const deodarSnowInst = new THREE.InstancedMesh(snowCanopyGeo, deodarSnowMat, TREE_COUNT);
  deodarSnowInst.visible = false;
  trunkInst.castShadow = true;
  canopyInst.castShadow = true;
  canopyInst.receiveShadow = true;

  const isTreeClearZone = (tx: number, tz: number): boolean => {
    // Keep temple courtyard open while letting towering deodars rise closely right behind boundary walls
    if (Math.abs(tx) < 27.3 && Math.abs(tz) < 25.3) return true;
    // Keep terraced Kumaoni hillside settlement pocket open directly behind the North temple roofs
    if (tx >= -16.5 && tx <= 23.5 && tz <= -27.5 && tz >= -54.5) return true;
    // Keep south entrance approach lane open
    if (Math.abs(tx) < 5.5 && tz > 23.0 && tz < 40.0) return true;
    // Keep west forest trail & viewpoint clearing open
    if (tx <= -25.0 && tx >= -47.0 && Math.abs(tz - 2.0) < 4.4) return true;
    if (Math.hypot(tx + 42.5, tz - 2.0) < 5.2) return true;
    // Keep east bridge corridor, viewing terrace, red-roofed pavilion, riverside Bramhkund & Snan Kund terrace open
    if (tx >= 25.0 && tx <= 54.5 && Math.abs(tz) < 4.6) return true;
    if (tx >= 46.2 && tx <= 56.2 && tz >= -12.6 && tz <= -2.0) return true;
    if (tx >= 44.5 && tx <= 62.6 && tz >= 2.0 && tz <= 23.6) return true;
    // Keep Jataganga stream riverbed open
    const scx = streamCenterX(tz);
    if (Math.abs(tx - scx) < streamHalfWidth(tz) + 2.3) return true;
    return false;
  };

  let placedTrees = 0;

  // Curated perimeter ring of towering straight-trunked mature Himalayan Deodars framing left, right & high upper slopes
  const perimeterDeodars: Array<[number, number, number]> = [
    // Left-rear & far-right corners behind North wall (framing the terraced hillside settlement cleanly in the center)
    [-26.5, -26.8, 1.62],
    [-21.8, -26.4, 1.68],
    [-18.2, -28.6, 1.56],
    [-24.0, -33.5, 1.72],
    [-19.5, -38.5, 1.66],
    [25.2, -26.8, 1.58],
    [28.5, -31.5, 1.66],
    [25.8, -38.5, 1.72],
    // Dense upper deodar crown rising directly behind the hillside village along the mountain slope
    [-14.0, -58.0, 1.68],
    [-6.5, -59.5, 1.74],
    [1.5, -58.5, 1.64],
    [9.5, -57.5, 1.78],
    [17.5, -58.0, 1.7],
    [24.5, -56.5, 1.66],
    // Behind West boundary wall (framing left edge densely while leaving West gate trail open)
    [-28.2, -21.5, 1.58],
    [-28.6, -15.8, 1.64],
    [-28.0, -10.2, 1.54],
    [-28.5, -4.6, 1.6],
    [-28.2, 8.6, 1.54],
    [-28.6, 14.4, 1.62],
    [-28.1, 20.2, 1.5],
    // Behind South boundary wall (flanking South entrance approach)
    [-22.5, 26.8, 1.48],
    [-16.2, 26.4, 1.56],
    [-9.8, 26.8, 1.48],
    [9.8, 26.6, 1.52],
    [16.4, 26.4, 1.48],
    [22.4, 26.9, 1.46],
    // Towering eastern slope conifers framing right edge, riverside pavilion, Bramhkund & Snan Kund
    [54.5, -20.5, 1.64],
    [57.2, -11.8, 1.62],
    [57.8, -6.2, 1.68],
    [56.8, -0.8, 1.56],
    [63.2, 5.4, 1.62],
    [63.8, 13.8, 1.66],
    [62.4, 22.0, 1.58],
  ];

  for (const [tx, tz, scaleH] of perimeterDeodars) {
    if (placedTrees >= TREE_COUNT) break;
    const ty = terrainHeightAt(tx, tz) - 0.15;
    const scaleW = 0.88 + scaleH * 0.16;
    dummy.position.set(tx, ty, tz);
    // Nearly vertical straight majestic deodar trunks
    dummy.rotation.set((rand() - 0.5) * 0.016, rand() * Math.PI * 2, (rand() - 0.5) * 0.016);
    dummy.scale.set(scaleW, scaleH, scaleW);
    dummy.updateMatrix();

    trunkInst.setMatrixAt(placedTrees, dummy.matrix);
    canopyInst.setMatrixAt(placedTrees, dummy.matrix);
    deodarSnowInst.setMatrixAt(placedTrees, dummy.matrix);

    const lightness = 0.78 + rand() * 0.34;
    tmpColor.setRGB(0.75 * lightness, 0.96 * lightness, 0.82 * lightness);
    canopyInst.setColorAt(placedTrees, tmpColor);
    collisions.addTreeCircle(tx, tz, 0.36 * scaleW + 0.14);
    placedTrees++;
  }

  let treeAttempts = 0;
  while (placedTrees < TREE_COUNT && treeAttempts < TREE_COUNT * 14) {
    treeAttempts++;
    // Organic non-grid radial distribution biased denser near the sanctuary valley
    const angle = rand() * Math.PI * 2;
    const radial = 27.5 + Math.pow(rand(), 0.78) * 142;
    const tx = Math.cos(angle) * radial + (rand() - 0.5) * 9;
    const tz = Math.sin(angle) * radial + (rand() - 0.5) * 9;

    if (Math.abs(tx) > 168 || Math.abs(tz) > 168) continue;
    if (isTreeClearZone(tx, tz)) continue;

    const ty = terrainHeightAt(tx, tz) - 0.15;
    const scaleH = 0.72 + rand() * 0.96; // 10m to ~23m soaring Himalayan deodars
    const scaleW = (0.72 + rand() * 0.55) * (0.85 + scaleH * 0.15);
    const leanX = (rand() - 0.5) * 0.032;
    const leanZ = (rand() - 0.5) * 0.032;

    dummy.position.set(tx, ty, tz);
    dummy.rotation.set(leanX, rand() * Math.PI * 2, leanZ);
    dummy.scale.set(scaleW, scaleH, scaleW);
    dummy.updateMatrix();

    trunkInst.setMatrixAt(placedTrees, dummy.matrix);
    canopyInst.setMatrixAt(placedTrees, dummy.matrix);
    deodarSnowInst.setMatrixAt(placedTrees, dummy.matrix);

    // Rich Himalayan cedar foliage tint variation
    const hueShift = (rand() - 0.5) * 0.08;
    const lightness = 0.72 + rand() * 0.44;
    tmpColor.setRGB(
      Math.min(1, (0.76 + hueShift) * lightness),
      Math.min(1, (0.96 + hueShift * 0.4) * lightness),
      Math.min(1, (0.84 - hueShift * 0.5) * lightness)
    );
    canopyInst.setColorAt(placedTrees, tmpColor);

    // Register circle collider into Spatial Hash Grid for every tree within walkable valley
    if (Math.abs(tx) < 78 && Math.abs(tz) < 66) {
      collisions.addTreeCircle(tx, tz, 0.36 * scaleW + 0.12);
    }

    placedTrees++;
  }

  trunkInst.count = placedTrees;
  canopyInst.count = placedTrees;
  deodarSnowInst.count = placedTrees;
  trunkInst.instanceMatrix.needsUpdate = true;
  canopyInst.instanceMatrix.needsUpdate = true;
  deodarSnowInst.instanceMatrix.needsUpdate = true;
  if (canopyInst.instanceColor) canopyInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  canopyInst.computeBoundingSphere();
  deodarSnowInst.computeBoundingSphere();
  group.add(trunkInst, canopyInst, deodarSnowInst);

  // =========================================================================
  // 6b. TERRACED KUMAONI HILLSIDE SETTLEMENT BACKDROP (NORTHERN MID-SLOPE)
  // =========================================================================
  // Nestled naturally along the lower-mid northern hillside directly behind the temple walls,
  // matching the picturesque Kumaoni village silhouette in the reference image.
  const villageGroup = new THREE.Group();
  const villageWallMats = [
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#d8d1bf'), roughness: 0.92, metalness: 0.0 }),
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#ceb58c'), roughness: 0.92, metalness: 0.0 }),
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#958f84'), roughness: 0.94, metalness: 0.0 }),
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#c8c4b8'), roughness: 0.91, metalness: 0.0 }),
  ];
  const villageRoofMats = [
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#47525c'), roughness: 0.78, metalness: 0.14 }),
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#5a564f'), roughness: 0.82, metalness: 0.1 }),
    new THREE.MeshStandardMaterial({ color: new THREE.Color('#3b4c5c'), roughness: 0.76, metalness: 0.16 }),
  ];
  const villageTrimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#543d2c'),
    roughness: 0.88,
    metalness: 0.0,
  });
  const villageWindowMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#23272b'),
    emissive: new THREE.Color('#ffb357'),
    emissiveIntensity: 0.0,
    roughness: 0.6,
    metalness: 0.05,
  });

  // Curated tiered hillside buildings stepped organically up the north slope (x, z, width, depth, height, rotY, wallIdx, roofIdx, pitched)
  const villageSpecs: Array<[number, number, number, number, number, number, number, number, boolean]> = [
    // Front lower terrace peeking directly behind North wall & temple roofs
    [-12.5, -31.5, 5.4, 4.4, 5.2, 0.06, 2, 0, true],
    [-6.8, -32.2, 5.8, 4.6, 5.8, -0.04, 1, 1, true],
    [-0.6, -31.8, 5.2, 4.2, 5.4, 0.05, 0, 0, false],
    [5.2, -32.0, 6.2, 4.6, 6.2, -0.06, 1, 1, false],
    [11.4, -31.6, 5.6, 4.4, 5.8, 0.04, 0, 2, false],
    [17.4, -32.5, 5.8, 4.5, 5.5, -0.08, 3, 0, true],
    // Mid hillside terrace rising behind first row
    [-10.2, -38.8, 6.2, 4.8, 6.6, 0.08, 0, 0, true],
    [-3.6, -39.4, 6.4, 5.0, 7.0, -0.05, 1, 1, true],
    [3.0, -39.0, 6.0, 4.8, 6.8, 0.03, 3, 2, false],
    [9.4, -38.6, 6.6, 5.0, 7.2, -0.04, 0, 0, false],
    [15.8, -39.5, 6.2, 4.6, 6.5, 0.07, 1, 1, true],
    [20.6, -38.8, 5.2, 4.2, 5.8, -0.1, 2, 0, true],
    // Upper nestled terrace beneath the towering deodar ridge
    [-6.2, -46.4, 6.4, 4.8, 6.2, 0.05, 2, 0, true],
    [0.8, -47.0, 6.8, 5.0, 6.6, -0.04, 1, 1, true],
    [8.2, -46.2, 6.2, 4.6, 6.4, 0.06, 0, 2, true],
    [14.8, -46.8, 5.8, 4.5, 5.9, -0.06, 3, 1, true],
  ];

  villageSpecs.forEach(([vx, vz, vw, vd, vh, vrot, wIdx, rIdx, isPitched]) => {
    const bldg = new THREE.Group();
    const baseY = terrainHeightAt(vx, vz) - 0.8;
    bldg.position.set(vx, baseY, vz);
    bldg.rotation.y = vrot;

    // Stone retaining foundation anchoring building into mountain slope
    const found = new THREE.Mesh(new THREE.BoxGeometry(vw + 0.3, 2.2, vd + 0.3), villageWallMats[2]);
    found.position.y = 0.2;
    bldg.add(found);

    // Main multi-story Kumaoni plaster/stone facade
    const body = new THREE.Mesh(new THREE.BoxGeometry(vw, vh, vd), villageWallMats[wIdx]);
    body.position.y = 1.2 + vh * 0.5;
    body.receiveShadow = true;
    bldg.add(body);

    // Horizontal timber floor cornice & verandah rail along South face
    const floorBand = new THREE.Mesh(new THREE.BoxGeometry(vw + 0.22, 0.16, vd + 0.22), villageTrimMat);
    floorBand.position.y = 1.2 + vh * 0.52;
    bldg.add(floorBand);

    // Recessed window openings across South facade (2 stories)
    const cols = Math.max(2, Math.floor(vw / 1.7));
    for (let floor = 0; floor < 2; floor++) {
      const wy = 1.2 + vh * (floor === 0 ? 0.3 : 0.72);
      for (let cIdx = 0; cIdx < cols; cIdx++) {
        const wx = -vw * 0.34 + (cols > 1 ? (cIdx / (cols - 1)) * vw * 0.68 : 0);
        const win = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.92), villageWindowMat);
        win.position.set(wx, wy, vd * 0.5 + 0.03);
        bldg.add(win);
      }
    }

    // Pitched Himalayan slate/metal roof or flat parapet terrace roof
    const roofY = 1.2 + vh;
    if (isPitched) {
      const rGeo = new THREE.ConeGeometry(Math.max(vw, vd) * 0.78, 1.65, 4);
      rGeo.rotateY(Math.PI / 4);
      rGeo.scale(vw / Math.max(vw, vd), 1.0, vd / Math.max(vw, vd));
      const roof = new THREE.Mesh(rGeo, villageRoofMats[rIdx]);
      roof.position.y = roofY + 0.8;
      bldg.add(roof);
    } else {
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(vw + 0.18, 0.42, vd + 0.18), villageWallMats[wIdx]);
      parapet.position.y = roofY + 0.21;
      bldg.add(parapet);
      const flatCap = new THREE.Mesh(new THREE.BoxGeometry(vw + 0.24, 0.12, vd + 0.24), villageRoofMats[rIdx]);
      flatCap.position.y = roofY + 0.44;
      bldg.add(flatCap);
    }

    villageGroup.add(bldg);
  });
  group.add(villageGroup);

  // =========================================================================
  // 7. INSTANCED FOREST SHRUBS & MOUNTAIN FERNS (~450)
  // =========================================================================
  const SHRUB_COUNT = 450;
  const shrubParts: THREE.BufferGeometry[] = [];
  for (let k = 0; k < 3; k++) {
    const s = new THREE.IcosahedronGeometry(0.55 - k * 0.08, 1);
    s.scale(1.15, 0.72, 1.1);
    s.translate(Math.cos(k * 2.1) * 0.28, 0.32 + k * 0.06, Math.sin(k * 2.1) * 0.28);
    shrubParts.push(s);
  }
  const shrubGeo = mergeGeometries(shrubParts, false);
  shrubParts.forEach((g) => g.dispose());

  const shrubMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3b6a3b'),
    roughness: 0.9,
    metalness: 0.0,
  });
  const shrubInst = new THREE.InstancedMesh(shrubGeo, shrubMat, SHRUB_COUNT);

  // Spring Kumaoni Rhododendron (Buransh) crimson blossom clusters atop forest shrubs (1 draw call)
  const buranshParts: THREE.BufferGeometry[] = [];
  const blossomOffsets: Array<[number, number, number, number]> = [
    [0.0, 0.68, 0.0, 0.2],
    [0.34, 0.56, 0.22, 0.17],
    [-0.3, 0.54, 0.24, 0.16],
    [0.16, 0.58, -0.32, 0.17],
    [-0.24, 0.6, -0.22, 0.15],
  ];
  blossomOffsets.forEach(([bx, by, bz, br]) => {
    const b = new THREE.DodecahedronGeometry(br, 0);
    b.translate(bx, by, bz);
    buranshParts.push(b);
  });
  const buranshGeo = mergeGeometries(buranshParts, false);
  buranshParts.forEach((g) => g.dispose());

  const buranshMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#df2c3d'),
    emissive: new THREE.Color('#4d0b14'),
    emissiveIntensity: 0.2,
    roughness: 0.68,
    metalness: 0.02,
  });
  const buranshInst = new THREE.InstancedMesh(buranshGeo, buranshMat, SHRUB_COUNT);
  buranshInst.visible = true;

  let placedShrubs = 0;
  let shrubAttempts = 0;
  while (placedShrubs < SHRUB_COUNT && shrubAttempts < 2400) {
    shrubAttempts++;
    const angle = rand() * Math.PI * 2;
    const radial = 27.5 + rand() * 75;
    const sx = Math.cos(angle) * radial;
    const sz = Math.sin(angle) * radial;

    if (Math.abs(sx) < 27.2 && Math.abs(sz) < 25.2) continue;
    if (Math.abs(sx) < 4.2 && sz > 23 && sz < 38) continue;
    if (sx <= -25 && sx >= -46 && Math.abs(sz - 2) < 2.8) continue;
    if (sx >= 25 && sx <= 53 && Math.abs(sz) < 3.4) continue;
    if (sx >= 46.8 && sx <= 55.2 && sz >= -11.8 && sz <= -2.4) continue;
    if (Math.abs(sx - streamCenterX(sz)) < streamHalfWidth(sz) + 1.0) continue;

    const sy = terrainHeightAt(sx, sz) - 0.08;
    const sc = 0.6 + rand() * 1.15;
    dummy.position.set(sx, sy, sz);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.set(sc, sc * (0.7 + rand() * 0.45), sc);
    dummy.updateMatrix();
    shrubInst.setMatrixAt(placedShrubs, dummy.matrix);

    // About 65% of Himalayan valley shrubs bloom with vibrant Buransh rhododendron clusters in Spring
    if (rand() < 0.65) {
      buranshInst.setMatrixAt(placedShrubs, dummy.matrix);
      const redTone = 0.86 + rand() * 0.14;
      tmpColor.setRGB(redTone, 0.14 + rand() * 0.12, 0.18 + rand() * 0.14);
      buranshInst.setColorAt(placedShrubs, tmpColor);
    } else {
      dummy.scale.set(0, 0, 0);
      dummy.updateMatrix();
      buranshInst.setMatrixAt(placedShrubs, dummy.matrix);
    }

    const shade = 0.72 + rand() * 0.42;
    tmpColor.setRGB(shade * 0.88, shade * 1.05, shade * 0.78);
    shrubInst.setColorAt(placedShrubs, tmpColor);
    placedShrubs++;
  }
  shrubInst.count = placedShrubs;
  buranshInst.count = placedShrubs;
  shrubInst.instanceMatrix.needsUpdate = true;
  buranshInst.instanceMatrix.needsUpdate = true;
  if (shrubInst.instanceColor) shrubInst.instanceColor.needsUpdate = true;
  if (buranshInst.instanceColor) buranshInst.instanceColor.needsUpdate = true;
  shrubInst.computeBoundingSphere();
  buranshInst.computeBoundingSphere();
  group.add(shrubInst, buranshInst);

  // =========================================================================
  // 7b. DENSE INSTANCED FOREST UNDERGROWTH: FERNS, GRASS TUFTS, MOSSY BOULDERS & WILDFLOWERS
  // =========================================================================
  // 1) Multi-frond arched Himalayan Ferns (1 draw call)
  const fernParts: THREE.BufferGeometry[] = [];
  for (let f = 0; f < 6; f++) {
    const ang = (f / 6) * Math.PI * 2 + (f % 2) * 0.14;
    const frond = new THREE.PlaneGeometry(0.24, 0.88, 1, 4);
    const fp = frond.attributes.position as THREE.BufferAttribute;
    for (let v = 0; v < fp.count; v++) {
      const fx = fp.getX(v);
      const fy = fp.getY(v); // -0.44..+0.44
      const t = (fy + 0.44) / 0.88; // 0 at base -> 1 at tip
      const taper = Math.sin(t * Math.PI * 0.88) * 1.1 + 0.12;
      const archOut = t * 0.62;
      const archUp = Math.sin(t * Math.PI * 0.72) * 0.48;
      fp.setXYZ(v, fx * taper, archUp, archOut);
    }
    frond.rotateY(ang);
    frond.computeVertexNormals();
    fernParts.push(frond);
  }
  const fernGeo = mergeGeometries(fernParts, false);
  fernParts.forEach((g) => g.dispose());

  const fernMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#3b6e3c'),
    roughness: 0.82,
    metalness: 0.02,
    side: THREE.DoubleSide,
    envMapIntensity: 0.55,
  });

  const FERN_COUNT = 520;
  const fernInst = new THREE.InstancedMesh(fernGeo, fernMat, FERN_COUNT);

  // Helper to sample lush organic positions hugging outer stone walls, flagstone approach edges, and forest trails
  const sampleUndergrowthSpot = (edgeBias: boolean): [number, number] | null => {
    const roll = rand();
    if (edgeBias && roll < 0.46) {
      // Hugging outer boundary wall perimeter & south approach flagstones
      const side = Math.floor(rand() * 5);
      if (side === 0) {
        // Outer North wall
        return [-26.5 + rand() * 53, -24.7 - rand() * 3.4];
      }
      if (side === 1) {
        // Outer South wall (leaving south entrance gap clear)
        const sx = (rand() > 0.5 ? 1 : -1) * (3.8 + rand() * 23);
        return [sx, 24.7 + rand() * 3.4];
      }
      if (side === 2) {
        // Outer West wall (leaving west gate gap clear)
        const sz = rand() > 0.5 ? -24 + rand() * 22.8 : 5.2 + rand() * 19.2;
        return [-26.8 - rand() * 3.2, sz];
      }
      if (side === 3) {
        // Outer East wall (leaving east gate gap clear)
        const sz = rand() > 0.5 ? -24 + rand() * 20.6 : 3.4 + rand() * 21.0;
        return [26.8 + rand() * 2.6, sz];
      }
      // Lining South flagstone approach edges & West forest trail margins
      if (rand() > 0.45) {
        const sSign = rand() > 0.5 ? 1 : -1;
        return [sSign * (3.65 + rand() * 1.9), 25.0 + rand() * 11.5];
      }
      const tSign = rand() > 0.5 ? 1 : -1;
      return [-27.5 - rand() * 16.5, 2.0 + tSign * (1.85 + rand() * 2.1)];
    }

    // Forest floor & stream banks
    const angle = rand() * Math.PI * 2;
    const radial = 27.2 + rand() * 56;
    const fx = Math.cos(angle) * radial;
    const fz = Math.sin(angle) * radial;
    if (Math.abs(fx) < 26.8 && Math.abs(fz) < 24.8) return null;
    if (Math.abs(fx) < 3.6 && fz > 23.5 && fz < 36.8) return null;
    if (fx <= -25.5 && fx >= -45.5 && Math.abs(fz - 2.0) < 1.75) return null;
    if (fx >= 25.5 && fx <= 51.5 && Math.abs(fz) < 2.2) return null;
    if (Math.abs(fx - streamCenterX(fz)) < streamHalfWidth(fz) + 0.55) return null;
    return [fx, fz];
  };

  let placedFerns = 0;
  let attempts = 0;
  while (placedFerns < FERN_COUNT && attempts < FERN_COUNT * 6) {
    attempts++;
    const pt = sampleUndergrowthSpot(true);
    if (!pt) continue;
    const [fx, fz] = pt;
    const fy = terrainHeightAt(fx, fz) - 0.04;
    const sc = 0.65 + rand() * 0.95;
    dummy.position.set(fx, fy, fz);
    dummy.rotation.set((rand() - 0.5) * 0.12, rand() * Math.PI * 2, (rand() - 0.5) * 0.12);
    dummy.scale.set(sc, sc * (0.78 + rand() * 0.4), sc);
    dummy.updateMatrix();
    fernInst.setMatrixAt(placedFerns, dummy.matrix);

    const gVal = 0.78 + rand() * 0.36;
    tmpColor.setRGB(gVal * 0.78, gVal * 1.04, gVal * 0.72);
    fernInst.setColorAt(placedFerns, tmpColor);
    placedFerns++;
  }
  fernInst.count = placedFerns;
  fernInst.instanceMatrix.needsUpdate = true;
  if (fernInst.instanceColor) fernInst.instanceColor.needsUpdate = true;
  fernInst.computeBoundingSphere();
  group.add(fernInst);

  // 2) Grass Tufts lining outer walls, flagstone perimeter edges & trails (1 draw call)
  const grassParts: THREE.BufferGeometry[] = [];
  for (let b = 0; b < 5; b++) {
    const blade = new THREE.ConeGeometry(0.042, 0.42 + (b % 2) * 0.12, 3);
    blade.translate(0, 0.21, 0);
    blade.rotateZ((b - 2) * 0.22);
    blade.rotateY((b / 5) * Math.PI * 2);
    grassParts.push(blade);
  }
  const grassGeo = mergeGeometries(grassParts, false);
  grassParts.forEach((g) => g.dispose());

  const grassMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#4f7c3c'),
    roughness: 0.88,
    metalness: 0.0,
    envMapIntensity: 0.48,
  });

  const GRASS_COUNT = 720;
  const grassInst = new THREE.InstancedMesh(grassGeo, grassMat, GRASS_COUNT);
  let placedGrass = 0;
  attempts = 0;
  while (placedGrass < GRASS_COUNT && attempts < GRASS_COUNT * 5) {
    attempts++;
    let gx: number;
    let gz: number;
    if (placedGrass < 150) {
      // Subtle grass blades poking right along inner courtyard boundary wall crevices
      const edge = placedGrass % 4;
      if (edge === 0) {
        gx = -24.8 + rand() * 49.6;
        gz = -23.35 + rand() * 0.45;
      } else if (edge === 1) {
        gx = (rand() > 0.5 ? 1 : -1) * (3.2 + rand() * 21.8);
        gz = 23.35 - rand() * 0.45;
      } else if (edge === 2) {
        gx = -25.35 + rand() * 0.45;
        gz = rand() > 0.5 ? -23 + rand() * 21.5 : 4.8 + rand() * 18.2;
      } else {
        gx = 25.35 - rand() * 0.45;
        gz = rand() > 0.5 ? -23 + rand() * 19.5 : 3.2 + rand() * 19.8;
      }
      const sc = 0.55 + rand() * 0.55;
      dummy.position.set(gx, 0.01, gz);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(sc, sc, sc);
      dummy.updateMatrix();
      grassInst.setMatrixAt(placedGrass, dummy.matrix);
    } else {
      const pt = sampleUndergrowthSpot(true);
      if (!pt) continue;
      [gx, gz] = pt;
      const gy = terrainHeightAt(gx, gz) - 0.03;
      const sc = 0.72 + rand() * 0.85;
      dummy.position.set(gx, gy, gz);
      dummy.rotation.set(0, rand() * Math.PI * 2, 0);
      dummy.scale.set(sc, sc * (0.8 + rand() * 0.45), sc);
      dummy.updateMatrix();
      grassInst.setMatrixAt(placedGrass, dummy.matrix);
    }
    const shade = 0.76 + rand() * 0.42;
    tmpColor.setRGB(shade * 0.86, shade * 1.04, shade * 0.68);
    grassInst.setColorAt(placedGrass, tmpColor);
    placedGrass++;
  }
  grassInst.count = placedGrass;
  grassInst.instanceMatrix.needsUpdate = true;
  if (grassInst.instanceColor) grassInst.instanceColor.needsUpdate = true;
  grassInst.computeBoundingSphere();
  group.add(grassInst);

  // 3) Mossy Forest Boulders along outer walls & trails (1 draw call)
  const mossyBoulderGeo = new THREE.DodecahedronGeometry(0.58, 1);
  const mbp = mossyBoulderGeo.attributes.position as THREE.BufferAttribute;
  const mbCols = new Float32Array(mbp.count * 3);
  for (let v = 0; v < mbp.count; v++) {
    const vx = mbp.getX(v);
    const vy = mbp.getY(v);
    const vz = mbp.getZ(v);
    const flat = 0.88 + Math.sin(vx * 4.5 + vz * 3.8) * 0.14;
    mbp.setXYZ(v, vx * flat, vy * 0.72, vz * flat);
    if (vy > 0.14) {
      // Soft mossy green cap on upper boulder faces
      mbCols[v * 3] = 0.34;
      mbCols[v * 3 + 1] = 0.46;
      mbCols[v * 3 + 2] = 0.28;
    } else {
      mbCols[v * 3] = 0.44;
      mbCols[v * 3 + 1] = 0.43;
      mbCols[v * 3 + 2] = 0.4;
    }
  }
  mossyBoulderGeo.setAttribute('color', new THREE.BufferAttribute(mbCols, 3));
  mossyBoulderGeo.computeVertexNormals();

  const mossyBoulderMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    bumpMap: textures.wallStoneBump,
    bumpScale: 0.06,
    roughness: 0.9,
    metalness: 0.03,
    envMapIntensity: 0.6,
  });

  const MOSS_BOULDER_COUNT = 150;
  const mossyBoulderInst = new THREE.InstancedMesh(mossyBoulderGeo, mossyBoulderMat, MOSS_BOULDER_COUNT);
  let placedMossBoulders = 0;
  attempts = 0;
  while (placedMossBoulders < MOSS_BOULDER_COUNT && attempts < MOSS_BOULDER_COUNT * 6) {
    attempts++;
    const pt = sampleUndergrowthSpot(true);
    if (!pt) continue;
    const [bx, bz] = pt;
    const by = terrainHeightAt(bx, bz) + 0.06;
    dummy.position.set(bx, by, bz);
    dummy.rotation.set((rand() - 0.5) * 0.35, rand() * Math.PI * 2, (rand() - 0.5) * 0.35);
    const sx = 0.55 + rand() * 1.15;
    dummy.scale.set(sx, 0.45 + rand() * 0.7, 0.55 + rand() * 1.05);
    dummy.updateMatrix();
    mossyBoulderInst.setMatrixAt(placedMossBoulders, dummy.matrix);
    placedMossBoulders++;
  }
  mossyBoulderInst.count = placedMossBoulders;
  mossyBoulderInst.instanceMatrix.needsUpdate = true;
  mossyBoulderInst.computeBoundingSphere();
  group.add(mossyBoulderInst);

  // 4) Himalayan Wildflowers tucked among ferns & path edges (1 draw call)
  const flowerParts: THREE.BufferGeometry[] = [];
  const flOffsets: Array<[number, number, number]> = [
    [0, 0.26, 0],
    [0.14, 0.22, 0.09],
    [-0.12, 0.21, 0.11],
    [0.06, 0.24, -0.14],
  ];
  flOffsets.forEach(([fx, fy, fz]) => {
    const bloom = new THREE.OctahedronGeometry(0.068, 0);
    bloom.scale(1.15, 0.65, 1.15);
    bloom.translate(fx, fy, fz);
    flowerParts.push(bloom);
  });
  const flowerGeo = mergeGeometries(flowerParts, false);
  flowerParts.forEach((g) => g.dispose());

  const wildflowerMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    roughness: 0.68,
    metalness: 0.02,
    envMapIntensity: 0.6,
  });

  const FLOWER_COUNT = 320;
  const wildflowerInst = new THREE.InstancedMesh(flowerGeo, wildflowerMat, FLOWER_COUNT);
  const flowerPalette = [
    new THREE.Color('#fff5d6'), // Alpine white-cream
    new THREE.Color('#f7c644'), // Himalayan buttercup gold
    new THREE.Color('#c89ef0'), // Mountain wild aster lilac
    new THREE.Color('#f48b9c'), // Wild Himalayan rose pink
  ];
  let placedFlowers = 0;
  attempts = 0;
  while (placedFlowers < FLOWER_COUNT && attempts < FLOWER_COUNT * 6) {
    attempts++;
    const pt = sampleUndergrowthSpot(true);
    if (!pt) continue;
    const [wx, wz] = pt;
    const wy = terrainHeightAt(wx, wz) - 0.02;
    const sc = 0.72 + rand() * 0.68;
    dummy.position.set(wx, wy, wz);
    dummy.rotation.set(0, rand() * Math.PI * 2, 0);
    dummy.scale.set(sc, sc, sc);
    dummy.updateMatrix();
    wildflowerInst.setMatrixAt(placedFlowers, dummy.matrix);
    wildflowerInst.setColorAt(placedFlowers, flowerPalette[Math.floor(rand() * flowerPalette.length)]);
    placedFlowers++;
  }
  wildflowerInst.count = placedFlowers;
  wildflowerInst.instanceMatrix.needsUpdate = true;
  if (wildflowerInst.instanceColor) wildflowerInst.instanceColor.needsUpdate = true;
  wildflowerInst.computeBoundingSphere();
  group.add(wildflowerInst);

  // =========================================================================
  // 8. HIMALAYAN NIGHT SKY: TWINKLING STARS, CONSTELLATIONS & SHOOTING STARS
  // =========================================================================
  const nightSkyGroup = new THREE.Group();
  const starCount = 820;
  const starPos = new Float32Array(starCount * 3);
  const starCol = new Float32Array(starCount * 3);
  const starTint = new THREE.Color();
  for (let i = 0; i < starCount; i++) {
    const theta = rand() * Math.PI * 2;
    const phi = rand() * Math.PI * 0.43; // Upper sky hemisphere
    const r = 340;
    starPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPos[i * 3 + 1] = r * Math.cos(phi) + 25;
    starPos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const tone = rand();
    if (tone < 0.25) starTint.set('#ffe4b5'); // Warm gold giant
    else if (tone < 0.55) starTint.set('#cfe4ff'); // Crisp blue-white
    else starTint.set('#ffffff');
    const b = 0.65 + rand() * 0.35;
    starCol[i * 3] = starTint.r * b;
    starCol[i * 3 + 1] = starTint.g * b;
    starCol[i * 3 + 2] = starTint.b * b;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const starMat = new THREE.PointsMaterial({
    size: 1.65,
    vertexColors: true,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0,
    fog: false,
    depthWrite: false,
  });
  const starfield = new THREE.Points(starGeo, starMat);
  nightSkyGroup.add(starfield);

  // Secondary brighter twinkling star layer
  const twinkleCount = 140;
  const twinklePos = new Float32Array(twinkleCount * 3);
  for (let i = 0; i < twinkleCount; i++) {
    const theta = rand() * Math.PI * 2;
    const phi = rand() * Math.PI * 0.38;
    const r = 332;
    twinklePos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    twinklePos[i * 3 + 1] = r * Math.cos(phi) + 25;
    twinklePos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
  }
  const twinkleGeo = new THREE.BufferGeometry();
  twinkleGeo.setAttribute('position', new THREE.BufferAttribute(twinklePos, 3));
  const twinkleMat = new THREE.PointsMaterial({
    color: new THREE.Color('#fff1cc'),
    size: 2.6,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0,
    fog: false,
    depthWrite: false,
  });
  const twinkleStars = new THREE.Points(twinkleGeo, twinkleMat);
  nightSkyGroup.add(twinkleStars);

  // Himalayan Constellations (Saptarishi / Ursa Major, Mrigashira / Orion, Cassiopeia, Dhruva)
  const skyPt = (azDeg: number, altDeg: number, r = 326): THREE.Vector3 => {
    const az = (azDeg * Math.PI) / 180;
    const alt = (altDeg * Math.PI) / 180;
    return new THREE.Vector3(
      r * Math.cos(alt) * Math.sin(az),
      r * Math.sin(alt) + 22,
      -r * Math.cos(alt) * Math.cos(az)
    );
  };

  const constellationDefs: Array<Array<[number, number]>> = [
    // Saptarishi (Big Dipper) in northern Himalayan sky
    [
      [-28, 42],
      [-21, 45],
      [-14, 43],
      [-7, 40],
      [-5, 33],
      [4, 34],
      [6, 41],
      [-7, 40],
    ],
    // Cassiopeia (W shape) northeast
    [
      [38, 48],
      [44, 43],
      [51, 47],
      [57, 41],
      [64, 46],
    ],
    // Mrigashira (Orion Belt & Shoulders) high south-west
    [
      [-140, 48],
      [-128, 46],
      [-132, 37],
      [-136, 38],
      [-140, 39],
      [-144, 29],
      [-126, 28],
      [-132, 37],
    ],
    // Dhruva / Little Dipper arc near zenith
    [
      [0, 62],
      [4, 57],
      [9, 54],
      [15, 55],
      [17, 60],
      [11, 61],
      [9, 54],
    ],
  ];

  const constLineVerts: number[] = [];
  const constStarVerts: number[] = [];
  constellationDefs.forEach((chain) => {
    for (let i = 0; i < chain.length; i++) {
      const p = skyPt(chain[i][0], chain[i][1]);
      constStarVerts.push(p.x, p.y, p.z);
      if (i < chain.length - 1) {
        const p2 = skyPt(chain[i + 1][0], chain[i + 1][1]);
        constLineVerts.push(p.x, p.y, p.z, p2.x, p2.y, p2.z);
      }
    }
  });

  const constLineGeo = new THREE.BufferGeometry();
  constLineGeo.setAttribute('position', new THREE.Float32BufferAttribute(constLineVerts, 3));
  const constLineMat = new THREE.LineBasicMaterial({
    color: new THREE.Color('#9ec5ff'),
    transparent: true,
    opacity: 0,
    fog: false,
    depthWrite: false,
  });
  const constellationLines = new THREE.LineSegments(constLineGeo, constLineMat);
  nightSkyGroup.add(constellationLines);

  const constStarGeo = new THREE.BufferGeometry();
  constStarGeo.setAttribute('position', new THREE.Float32BufferAttribute(constStarVerts, 3));
  const constStarMat = new THREE.PointsMaterial({
    color: new THREE.Color('#fff5d6'),
    size: 3.4,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0,
    fog: false,
    depthWrite: false,
  });
  const constellationStars = new THREE.Points(constStarGeo, constStarMat);
  nightSkyGroup.add(constellationStars);

  // Periodic Shooting Stars (3 reusable meteor streaks across the sky dome)
  interface ShootingStar {
    mesh: THREE.Mesh;
    mat: THREE.MeshBasicMaterial;
    startPos: THREE.Vector3;
    dir: THREE.Vector3;
    age: number;
    duration: number;
    cooldown: number;
    active: boolean;
  }
  const shootingStars: ShootingStar[] = [];
  const meteorGeo = new THREE.CylinderGeometry(0.18, 0.02, 22, 5);
  meteorGeo.rotateX(Math.PI / 2);

  for (let i = 0; i < 3; i++) {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#fff4d4'),
      transparent: true,
      opacity: 0,
      fog: false,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(meteorGeo, mat);
    mesh.visible = false;
    nightSkyGroup.add(mesh);
    shootingStars.push({
      mesh,
      mat,
      startPos: new THREE.Vector3(),
      dir: new THREE.Vector3(1, -0.35, 0.2),
      age: 0,
      duration: 1.35,
      cooldown: 1.8 + i * 3.4,
      active: false,
    });
  }

  const _meteorTarget = new THREE.Vector3();
  group.add(nightSkyGroup);

  // =========================================================================
  // 9. GUIDED MODE SOFT VERTICAL LIGHT BEAMS ON DISCOVERY POINTS
  // =========================================================================
  const beamMap = new Map<string, { beam: THREE.Mesh; ring: THREE.Mesh; mat: THREE.MeshBasicMaterial }>();
  const beamGeo = new THREE.CylinderGeometry(0.14, 0.52, 16.0, 12, 1, true);
  beamGeo.translate(0, 8.0, 0);
  const ringGeo = new THREE.RingGeometry(0.75, 1.05, 24);
  ringGeo.rotateX(-Math.PI / 2);

  DISCOVERY_POINTS.forEach((dp) => {
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color('#f4c46a'),
      transparent: true,
      opacity: 0.22,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const beam = new THREE.Mesh(beamGeo, mat);
    beam.position.set(dp.position.x, dp.position.y + 0.05, dp.position.z);

    const ring = new THREE.Mesh(ringGeo, mat);
    ring.position.set(dp.position.x, dp.position.y + 0.06, dp.position.z);

    group.add(beam, ring);
    beamMap.set(dp.id, { beam, ring, mat });
  });

  // =========================================================================
  // 10. TRANSLUCENT GOLDEN SUNBEAM SHAFTS (GOD RAYS) FOR MORNING & EVENING
  // =========================================================================
  const sunbeamsGroup = new THREE.Group();
  const sunbeamMat = new THREE.MeshBasicMaterial({
    map: textures.sunbeamSoft,
    color: new THREE.Color('#ffe2a2'),
    transparent: true,
    opacity: 0.0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    fog: false,
  });

  // Crossed feathered shaft geometry (looks volumetric from every orbit angle)
  const shaftPlaneA = new THREE.PlaneGeometry(5.6, 26.0);
  const shaftPlaneB = new THREE.PlaneGeometry(5.6, 26.0);
  shaftPlaneB.rotateY(Math.PI * 0.5);
  const shaftGeo = mergeGeometries([shaftPlaneA, shaftPlaneB], false);
  shaftPlaneA.dispose();
  shaftPlaneB.dispose();

  const sunbeamCoords: Array<[number, number, number, number]> = [
    // [x, y, z, widthScale] — filtering diagonally through towering deodars onto stone shikharas & courtyard roofs
    [-12.6, 12.6, -6.8, 1.18],  // Slanting directly over Mahamrityunjaya Shikhara & West shrines
    [-4.0, 13.0, -7.8, 1.24],   // Filtering across Main Jageshwar Garbhagriha Shikhara & Mandapa roof
    [13.6, 12.6, -7.8, 1.16],   // Slanting across Tall Right Kedarnath Shikhara & Right Mandapa
    [-22.5, 11.5, -14.5, 1.15],
    [-16.0, 12.0, 7.5, 1.04],
    [-6.5, 11.2, 14.0, 0.96],
    [7.5, 11.8, 12.5, 0.98],
    [18.5, 12.2, -13.0, 1.12],
    [23.5, 11.5, 3.5, 1.05],
    [-32.5, 12.8, 2.5, 1.2],
    [35.0, 12.0, -3.5, 1.18],
    [-11.5, 12.6, -21.0, 1.12],
    [12.0, 12.4, -20.5, 1.1],
    [-28.0, 12.5, 16.0, 1.1],
    [39.0, 11.8, 10.5, 1.15],
    [48.5, 12.2, -6.5, 1.12],   // Slanting softly over East Riverside Pilgrim Pavilion
  ];

  const sunbeamMeshes: THREE.Mesh[] = sunbeamCoords.map(([bx, by, bz, sc], idx) => {
    const shaft = new THREE.Mesh(shaftGeo, sunbeamMat);
    shaft.position.set(bx, by, bz);
    shaft.scale.set(sc, 1.0 + (idx % 3) * 0.12, sc);
    shaft.rotation.z = 0.34;
    shaft.rotation.x = 0.14;
    sunbeamsGroup.add(shaft);
    return shaft;
  });
  group.add(sunbeamsGroup);

  // =========================================================================
  // 10b. SOFT DRIFTING HIMALAYAN MORNING MIST BETWEEN DEODAR TRUNKS BEHIND ROOFS
  // =========================================================================
  const mistGroup = new THREE.Group();
  const mistMat = new THREE.MeshBasicMaterial({
    map: textures.mistWisp,
    color: new THREE.Color('#eef4f9'),
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
    fog: false,
  });
  const mistGeo = new THREE.PlaneGeometry(24, 9.5);
  interface MistRibbon {
    mesh: THREE.Mesh;
    baseX: number;
    baseY: number;
    baseZ: number;
    driftAmp: number;
    speed: number;
    phase: number;
  }
  const mistSpecs: Array<[number, number, number, number, number, number]> = [
    // [x, y, z, rotY, scaleX, scaleY] — layered gently behind North, West, and East deodar treeline
    [-20, 5.2, -29.5, 0.08, 1.15, 0.95],
    [-4, 6.8, -31.5, -0.04, 1.35, 1.1],
    [14, 5.6, -29.0, 0.06, 1.25, 0.92],
    [-12, 9.4, -36.5, 0.02, 1.5, 1.18],
    [10, 9.8, -37.0, -0.06, 1.45, 1.15],
    [-32.5, 5.8, -16.0, Math.PI * 0.48, 1.2, 0.95],
    [-34.0, 7.6, -2.5, Math.PI * 0.52, 1.32, 1.08],
    [-32.0, 5.4, 13.0, Math.PI * 0.46, 1.15, 0.9],
    [37.5, 4.8, -18.5, -Math.PI * 0.42, 1.25, 0.95],
    [41.5, 5.2, 14.5, -Math.PI * 0.48, 1.3, 0.98],
    [57.5, 7.2, -8.5, -Math.PI * 0.5, 1.4, 1.05],
    [-25.0, 8.8, -25.5, 0.72, 1.22, 1.05],
    [25.5, 8.6, -25.0, -0.74, 1.24, 1.02],
    [0.0, 4.4, -27.2, 0.0, 1.1, 0.78],
  ];
  const mistRibbons: MistRibbon[] = mistSpecs.map(([mx, my, mz, ry, sx, sy], idx) => {
    const m = new THREE.Mesh(mistGeo, mistMat);
    m.position.set(mx, my, mz);
    m.rotation.y = ry;
    m.scale.set(sx, sy, 1);
    mistGroup.add(m);
    return {
      mesh: m,
      baseX: mx,
      baseY: my,
      baseZ: mz,
      driftAmp: 2.2 + (idx % 4) * 0.85,
      speed: 0.12 + (idx % 5) * 0.025,
      phase: idx * 1.18,
    };
  });
  group.add(mistGroup);

  // =========================================================================
  // 11. GENTLE FLOATING GOLDEN DUST / POLLEN MOTES IN COURTYARD AIR
  // =========================================================================
  const MAX_MOTES = 160;
  const motePos = new Float32Array(MAX_MOTES * 3);
  const moteBaseX = new Float32Array(MAX_MOTES);
  const moteBaseY = new Float32Array(MAX_MOTES);
  const moteBaseZ = new Float32Array(MAX_MOTES);
  const motePhase = new Float32Array(MAX_MOTES);
  const moteSpeed = new Float32Array(MAX_MOTES);

  for (let i = 0; i < MAX_MOTES; i++) {
    const mx = (rand() - 0.5) * 66;
    const my = 0.65 + rand() * 8.4;
    const mz = (rand() - 0.5) * 58;
    moteBaseX[i] = mx;
    moteBaseY[i] = my;
    moteBaseZ[i] = mz;
    motePhase[i] = rand() * Math.PI * 2;
    moteSpeed[i] = 0.25 + rand() * 0.45;
    motePos[i * 3] = mx;
    motePos[i * 3 + 1] = my;
    motePos[i * 3 + 2] = mz;
  }

  const moteGeo = new THREE.BufferGeometry();
  const motePosAttr = new THREE.BufferAttribute(motePos, 3);
  moteGeo.setAttribute('position', motePosAttr);

  const moteMat = new THREE.PointsMaterial({
    map: textures.moteGlow,
    color: new THREE.Color('#ffe49e'),
    size: 0.28,
    sizeAttenuation: true,
    transparent: true,
    opacity: 0.45,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const pollenMotes = new THREE.Points(moteGeo, moteMat);
  pollenMotes.frustumCulled = false;
  group.add(pollenMotes);

  let activeQuality: ResolvedQuality = 'balanced';
  let envFrameCounter = 0;
  let activeSunbeamCount = sunbeamMeshes.length;
  let activeMoteCount = MAX_MOTES;
  let currentBeamTilt = 0.34;
  const _beamTargetColor = new THREE.Color('#ffe2a2');
  const _moteTargetColor = new THREE.Color('#ffe49e');
  const _terrainTargetColor = new THREE.Color('#ffffff');
  const _canopyTargetColor = new THREE.Color('#7fb589');
  const _shrubTargetColor = new THREE.Color('#3b6a3b');
  const _fernTargetColor = new THREE.Color('#3b6e3c');
  const _grassTargetColor = new THREE.Color('#4f7c3c');
  const _streamTargetColor = new THREE.Color('#4793a3');
  const _skyZenithTarget = new THREE.Color('#3b73b5');
  const _skyHorizonTarget = new THREE.Color('#d2dee8');
  const _skySunTarget = new THREE.Color('#ffe0a8');
  const _cloudTintTarget = new THREE.Color('#fff5e6');
  const _cloudShadowTarget = new THREE.Color('#7f94aa');

  const update = (
    elapsed: number,
    dt: number,
    timeOfDay: TimeOfDay,
    weather: WeatherType,
    season: SeasonType,
    mode: ExplorationMode,
    discoveredSet: Set<string>,
    sunDirection?: THREE.Vector3,
    focusPos?: THREE.Vector3
  ) => {
    envFrameCounter = (envFrameCounter + 1) & 1;
    // Update Procedural Rayleigh/Mie Atmospheric Sky Dome & Drifting Clouds
    skyUniforms.uTime.value = elapsed;
    if (sunDirection) {
      skyUniforms.uSunDir.value.copy(sunDirection).normalize();
    }
    const skyAlpha = 1 - Math.exp(-2.8 * dt);
    if (timeOfDay === 'morning') {
      _skyZenithTarget.set('#2c619c');
      _skyHorizonTarget.set('#d8d5cd');
      _skySunTarget.set('#ffdf9e');
      _cloudTintTarget.set('#fff4df');
      _cloudShadowTarget.set('#8da0b8');
    } else if (timeOfDay === 'day') {
      _skyZenithTarget.set('#1f5ea8');
      _skyHorizonTarget.set('#b8d6eb');
      _skySunTarget.set('#fff8e6');
      _cloudTintTarget.set('#ffffff');
      _cloudShadowTarget.set('#8ca8c4');
    } else if (timeOfDay === 'evening') {
      _skyZenithTarget.set('#2b335c');
      _skyHorizonTarget.set('#c9866b');
      _skySunTarget.set('#ff9950');
      _cloudTintTarget.set('#ffd0a3');
      _cloudShadowTarget.set('#635068');
    } else {
      _skyZenithTarget.set('#070d1c');
      _skyHorizonTarget.set('#142038');
      _skySunTarget.set('#9ab8e8');
      _cloudTintTarget.set('#2c3c5c');
      _cloudShadowTarget.set('#0e1526');
    }
    const targetCloudDensity =
      weather === 'drizzle' ? 0.82 : weather === 'mist' ? 0.72 : weather === 'snow' ? 0.78 : 0.44;
    const targetNightFactor = timeOfDay === 'night' ? 1.0 : timeOfDay === 'evening' ? 0.25 : 0.0;

    skyUniforms.uZenithColor.value.lerp(_skyZenithTarget, skyAlpha);
    skyUniforms.uHorizonColor.value.lerp(_skyHorizonTarget, skyAlpha);
    skyUniforms.uSunColor.value.lerp(_skySunTarget, skyAlpha);
    skyUniforms.uCloudTint.value.lerp(_cloudTintTarget, skyAlpha);
    skyUniforms.uCloudShadow.value.lerp(_cloudShadowTarget, skyAlpha);
    skyUniforms.uCloudDensity.value += (targetCloudDensity - skyUniforms.uCloudDensity.value) * skyAlpha;
    skyUniforms.uNightFactor.value += (targetNightFactor - skyUniforms.uNightFactor.value) * skyAlpha;

    // Seasonal Himalayan Transformations: Spring Buransh, Monsoon lushness & rapid flow, Winter snow caps
    buranshInst.visible = season === 'spring';
    wildflowerInst.visible = season !== 'winter';
    deodarSnowInst.visible = season === 'winter';
    pavSnowGroup.visible = season === 'winter';

    const seasonAlpha = 1 - Math.exp(-3.2 * dt);
    if (season === 'monsoon') {
      _terrainTargetColor.set('#7ec482');
      _canopyTargetColor.set('#64ab72');
      _shrubTargetColor.set('#287439');
      _fernTargetColor.set('#2d7a3c');
      _grassTargetColor.set('#388538');
      _streamTargetColor.set('#3d8b9e');
    } else if (season === 'winter') {
      _terrainTargetColor.set('#cfdce8');
      _canopyTargetColor.set('#6c9488');
      _shrubTargetColor.set('#4c6b5e');
      _fernTargetColor.set('#556b5d');
      _grassTargetColor.set('#6b7b6e');
      _streamTargetColor.set('#5394aa');
    } else {
      // Spring
      _terrainTargetColor.set('#ffffff');
      _canopyTargetColor.set('#7fb589');
      _shrubTargetColor.set('#3b6a3b');
      _fernTargetColor.set('#3b6e3c');
      _grassTargetColor.set('#4f7c3c');
      _streamTargetColor.set('#4793a3');
    }
    terrainMat.color.lerp(_terrainTargetColor, seasonAlpha);
    canopyMat.color.lerp(_canopyTargetColor, seasonAlpha);
    shrubMat.color.lerp(_shrubTargetColor, seasonAlpha);
    fernMat.color.lerp(_fernTargetColor, seasonAlpha);
    grassMat.color.lerp(_grassTargetColor, seasonAlpha);
    streamMat.color.lerp(_streamTargetColor, seasonAlpha);

    // Animate Jataganga stream flow gently southward (faster & livelier during Monsoon!)
    const streamFlowMul = season === 'monsoon' ? 1.88 : season === 'winter' ? 0.78 : 1.0;
    const waveAmpMul = season === 'monsoon' ? 1.48 : 1.0;
    streamTex.offset.y = (streamTex.offset.y - dt * 0.29 * streamFlowMul) % 1;
    streamBump.offset.y = (streamBump.offset.y - dt * 0.41 * streamFlowMul) % 1;
    streamBump.offset.x = (streamBump.offset.x + dt * 0.03 * streamFlowMul) % 1;

    const nearStream = !focusPos || Math.abs(focusPos.x - 37) <= 56;
    if (nearStream && (activeQuality !== 'low' || envFrameCounter === 0)) {
      for (let i = 0; i < sp.count; i++) {
        const bz = streamBaseZ[i];
        const bx = streamBaseX[i];
        const wave =
          (Math.sin(bz * 0.42 - elapsed * 2.9 * streamFlowMul + bx * 0.65) * 0.024 +
            Math.cos(bz * 0.78 - elapsed * 4.1 * streamFlowMul - bx * 0.45) * 0.012) *
          waveAmpMul;
        sp.setY(i, streamBaseY[i] + wave);
      }
      sp.needsUpdate = true;
    }

    // Warm diya & sunlight reflections dancing on Jataganga stream surface
    const streamWarmth =
      timeOfDay === 'night'
        ? 0.44
        : timeOfDay === 'evening'
        ? 0.38
        : timeOfDay === 'morning'
        ? 0.22
        : 0.14;
    streamMat.emissiveIntensity = timeOfDay === 'night' ? 0.28 : timeOfDay === 'evening' ? 0.18 : 0.06;
    streamReflectMat.opacity = streamWarmth * (0.86 + Math.sin(elapsed * 5.2) * 0.14);
    for (let i = 0; i < streamReflectMeshes.length; i++) {
      const spec = streamReflectSpecs[i];
      const sh = streamReflectMeshes[i];
      sh.scale.set(
        spec.sx * (0.9 + Math.sin(elapsed * 2.4 + spec.phase) * 0.14),
        1,
        spec.sz * (0.88 + Math.cos(elapsed * 3.1 + spec.phase) * 0.16)
      );
      sh.position.x = streamCenterX(spec.z) + spec.xOff + Math.sin(elapsed * 1.4 + spec.phase) * 0.22;
    }

    // Update Morning & Evening translucent golden sunbeam shafts (god rays)
    const weatherFade = weather === 'drizzle' ? 0.25 : weather === 'mist' ? 0.65 : weather === 'snow' ? 0.4 : 1.0;
    const targetBeamOpacity =
      timeOfDay === 'morning'
        ? 0.19 * weatherFade
        : timeOfDay === 'evening'
        ? 0.21 * weatherFade
        : 0.0;
    const targetTilt = timeOfDay === 'evening' ? -0.38 : 0.34;
    _beamTargetColor.setHex(timeOfDay === 'evening' ? 0xffae62 : 0xffe4a8);

    const beamAlpha = 1 - Math.exp(-2.6 * dt);
    sunbeamMat.opacity += (targetBeamOpacity - sunbeamMat.opacity) * beamAlpha;
    sunbeamMat.color.lerp(_beamTargetColor, beamAlpha);
    currentBeamTilt += (targetTilt - currentBeamTilt) * beamAlpha;

    const showBeams = sunbeamMat.opacity > 0.006;
    sunbeamsGroup.visible = showBeams;
    if (showBeams) {
      for (let i = 0; i < sunbeamMeshes.length; i++) {
        const mesh = sunbeamMeshes[i];
        mesh.visible = i < activeSunbeamCount;
        if (mesh.visible) {
          mesh.rotation.z = currentBeamTilt + Math.sin(elapsed * 0.35 + i) * 0.02;
          mesh.rotation.y = Math.sin(elapsed * 0.18 + i * 0.8) * 0.14;
        }
      }
    }

    // Update drifting Himalayan morning mist ribbons weaving behind temple roofs & deodar trunks
    const baseMistOpacity =
      timeOfDay === 'morning'
        ? 0.42
        : timeOfDay === 'evening'
        ? 0.24
        : timeOfDay === 'day'
        ? 0.08
        : 0.14;
    const weatherMistMul =
      weather === 'mist' ? 1.55 : weather === 'drizzle' ? 1.25 : weather === 'snow' ? 1.15 : 1.0;
    const targetMistOpacity = Math.min(0.68, baseMistOpacity * weatherMistMul);
    mistMat.opacity += (targetMistOpacity - mistMat.opacity) * beamAlpha;
    if (timeOfDay === 'morning') {
      mistMat.color.set('#f5eee2');
    } else if (timeOfDay === 'evening') {
      mistMat.color.set('#f2cfb8');
    } else if (timeOfDay === 'night') {
      mistMat.color.set('#5a7396');
    } else {
      mistMat.color.set('#e8f1f7');
    }
    const showMist = mistMat.opacity > 0.015;
    mistGroup.visible = showMist;
    if (showMist) {
      for (let i = 0; i < mistRibbons.length; i++) {
        const mr = mistRibbons[i];
        mr.mesh.position.x = mr.baseX + Math.sin(elapsed * mr.speed + mr.phase) * mr.driftAmp;
        mr.mesh.position.y = mr.baseY + Math.cos(elapsed * mr.speed * 0.7 + mr.phase) * 0.42;
      }
    }

    // Update gentle floating golden dust / pollen motes in courtyard air
    const targetMoteOpacity =
      timeOfDay === 'morning'
        ? 0.56
        : timeOfDay === 'evening'
        ? 0.54
        : timeOfDay === 'day'
        ? 0.34
        : 0.26;
    _moteTargetColor.setHex(
      timeOfDay === 'evening' ? 0xffbf73 : timeOfDay === 'night' ? 0xffe08a : 0xffe8a8
    );
    moteMat.opacity += (targetMoteOpacity * (weather === 'drizzle' ? 0.35 : 1.0) - moteMat.opacity) * beamAlpha;
    moteMat.color.lerp(_moteTargetColor, beamAlpha);

    if (activeQuality !== 'low' || envFrameCounter === 1) {
      for (let i = 0; i < activeMoteCount; i++) {
        const ph = motePhase[i];
        const spd = moteSpeed[i];
        const driftY = ((moteBaseY[i] + elapsed * spd * 0.38) % 8.6) + 0.55;
        const driftX = moteBaseX[i] + Math.sin(elapsed * spd * 0.85 + ph) * 1.15;
        const driftZ = moteBaseZ[i] + Math.cos(elapsed * spd * 0.72 + ph * 1.3) * 1.05;
        motePos[i * 3] = driftX;
        motePos[i * 3 + 1] = driftY;
        motePos[i * 3 + 2] = driftZ;
      }
      motePosAttr.needsUpdate = true;
    }

    // Fade Himalayan night sky, twinkling stars, constellations & shooting stars + warm village windows
    const targetVillageGlow = timeOfDay === 'night' ? 0.55 : timeOfDay === 'evening' ? 0.35 : 0.0;
    villageWindowMat.emissiveIntensity += (targetVillageGlow - villageWindowMat.emissiveIntensity) * Math.min(1, dt * 3);

    const targetStarOpacity = timeOfDay === 'night' ? 0.92 : timeOfDay === 'evening' ? 0.22 : 0.0;
    starMat.opacity += (targetStarOpacity - starMat.opacity) * Math.min(1, dt * 3);
    const nightVisible = starMat.opacity > 0.01;
    nightSkyGroup.visible = nightVisible;

    if (nightVisible) {
      nightSkyGroup.rotation.y = elapsed * 0.0022;
      const twinklePulse = 0.55 + Math.sin(elapsed * 2.8) * 0.35 + Math.cos(elapsed * 4.7) * 0.1;
      twinkleMat.opacity = starMat.opacity * twinklePulse;

      const constTarget = timeOfDay === 'night' ? 0.34 : 0.0;
      constLineMat.opacity += (constTarget - constLineMat.opacity) * Math.min(1, dt * 2.5);
      constStarMat.opacity = timeOfDay === 'night' ? starMat.opacity * 0.96 : 0;

      // Update periodic shooting stars during Night preset
      for (let i = 0; i < shootingStars.length; i++) {
        const s = shootingStars[i];
        if (timeOfDay !== 'night') {
          s.active = false;
          s.mesh.visible = false;
          continue;
        }
        if (!s.active) {
          s.cooldown -= dt;
          if (s.cooldown <= 0) {
            const az = (Math.sin(elapsed * 1.7 + i * 2.4) * 0.5 + 0.5) * Math.PI * 2;
            const elev = 0.42 + ((i * 0.17 + (elapsed % 1) * 0.25) % 0.35);
            const r = 305;
            s.startPos.set(
              r * Math.cos(elev) * Math.cos(az),
              r * Math.sin(elev) + 35,
              r * Math.cos(elev) * Math.sin(az)
            );
            s.dir
              .set(-Math.sin(az) * 0.85, -0.45, Math.cos(az) * 0.85)
              .normalize();
            s.age = 0;
            s.duration = 1.15 + (i % 2) * 0.35;
            s.active = true;
            s.mesh.visible = true;
          }
        } else {
          s.age += dt;
          const t = s.age / s.duration;
          if (t >= 1) {
            s.active = false;
            s.mesh.visible = false;
            s.cooldown = 4.2 + ((i * 2.7 + elapsed) % 5.5);
          } else {
            const travel = t * 145;
            s.mesh.position.copy(s.startPos).addScaledVector(s.dir, travel);
            _meteorTarget.copy(s.mesh.position).add(s.dir);
            s.mesh.lookAt(_meteorTarget);
            const fade = Math.sin(t * Math.PI);
            s.mat.opacity = fade * 0.92;
          }
        }
      }
    }

    // Update Guided Mode beacons (hidden in Free Mode and Riddle Trail Mode)
    const pulse = 0.16 + Math.sin(elapsed * 2.1) * 0.05;
    beamMap.forEach((entry, id) => {
      const show = mode === 'guided' && !discoveredSet.has(id);
      entry.beam.visible = show;
      entry.ring.visible = show;
      if (show) {
        entry.mat.opacity = pulse;
        const s = 0.94 + Math.sin(elapsed * 2.4) * 0.08;
        entry.ring.scale.set(s, 1, s);
      }
    });
  };

  const setShadows = (enabled: boolean) => {
    trunkInst.castShadow = enabled;
    canopyInst.castShadow = enabled;
  };

  const setQuality = (quality: ResolvedQuality) => {
    activeQuality = quality;
    if (quality === 'low') {
      activeSunbeamCount = 7;
      activeMoteCount = 70;
    } else if (quality === 'balanced') {
      activeSunbeamCount = 10;
      activeMoteCount = 115;
    } else {
      activeSunbeamCount = sunbeamMeshes.length;
      activeMoteCount = MAX_MOTES;
    }
    moteGeo.setDrawRange(0, activeMoteCount);
  };

  return { group, starfield, update, setShadows, setQuality };
}
