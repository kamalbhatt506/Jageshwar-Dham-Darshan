import * as THREE from 'three';
import { createPrng } from './prng';

export interface ProceduralTextureSet {
  flagstoneColor: THREE.CanvasTexture;
  flagstoneBump: THREE.CanvasTexture;
  flagstoneRoughness: THREE.CanvasTexture;
  templeStoneColor: THREE.CanvasTexture;
  templeStoneBump: THREE.CanvasTexture;
  templeStoneRoughness: THREE.CanvasTexture;
  wallStoneColor: THREE.CanvasTexture;
  wallStoneBump: THREE.CanvasTexture;
  wallStoneRoughness: THREE.CanvasTexture;
  metalRoofColor: THREE.CanvasTexture;
  metalRoofBump: THREE.CanvasTexture;
  barkColor: THREE.CanvasTexture;
  barkBump: THREE.CanvasTexture;
  barkRoughness: THREE.CanvasTexture;
  deodarNeedleColor: THREE.CanvasTexture;
  deodarNeedleBump: THREE.CanvasTexture;
  woodTimberColor: THREE.CanvasTexture;
  woodTimberBump: THREE.CanvasTexture;
  southGateSignColor: THREE.CanvasTexture;
  southGateSignBump: THREE.CanvasTexture;
  mandapaLintelColor: THREE.CanvasTexture;
  mandapaLintelBump: THREE.CanvasTexture;
  sanctumGoldWallColor: THREE.CanvasTexture;
  sanctumGoldWallBump: THREE.CanvasTexture;
  sanctumGoldWallRoughness: THREE.CanvasTexture;
  ceremonialClothColor: THREE.CanvasTexture;
  mistWisp: THREE.CanvasTexture;
  eastPathSignColor: THREE.CanvasTexture;
  westPathSignColor: THREE.CanvasTexture;
  groundAoFade: THREE.CanvasTexture;
  waterRipple: THREE.CanvasTexture;
  waterBump: THREE.CanvasTexture;
  sunbeamSoft: THREE.CanvasTexture;
  moteGlow: THREE.CanvasTexture;
  heritageBoardColor: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  repeatX: number,
  repeatY: number,
  maxAniso: number
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = Math.min(8, maxAniso);
  tex.needsUpdate = true;
  return tex;
}

function paintMossCluster(
  cCtx: CanvasRenderingContext2D,
  rCtx: CanvasRenderingContext2D,
  bCtx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  intensity: number,
  rand: () => number
): void {
  const blobs = 4 + Math.floor(rand() * 5);
  for (let i = 0; i < blobs; i++) {
    const ox = (rand() - 0.5) * radius * 1.4;
    const oy = (rand() - 0.5) * radius * 0.9;
    const r = radius * (0.35 + rand() * 0.55);
    const gx = cx + ox;
    const gy = cy + oy;

    const grad = cCtx.createRadialGradient(gx, gy, r * 0.12, gx, gy, r);
    const gShade = 72 + Math.floor(rand() * 34);
    grad.addColorStop(0, `rgba(${Math.floor(gShade * 0.68)}, ${gShade + 18}, ${Math.floor(gShade * 0.52)}, ${0.58 * intensity})`);
    grad.addColorStop(0.55, `rgba(${Math.floor(gShade * 0.62)}, ${gShade + 8}, ${Math.floor(gShade * 0.45)}, ${0.32 * intensity})`);
    grad.addColorStop(1, 'rgba(42, 66, 36, 0)');
    cCtx.fillStyle = grad;
    cCtx.beginPath();
    cCtx.arc(gx, gy, r, 0, Math.PI * 2);
    cCtx.fill();

    // Moss is velvety & matte (high roughness) with soft organic micro-bump
    const rGrad = rCtx.createRadialGradient(gx, gy, r * 0.1, gx, gy, r);
    rGrad.addColorStop(0, `rgba(242, 242, 242, ${0.65 * intensity})`);
    rGrad.addColorStop(1, 'rgba(242, 242, 242, 0)');
    rCtx.fillStyle = rGrad;
    rCtx.beginPath();
    rCtx.arc(gx, gy, r, 0, Math.PI * 2);
    rCtx.fill();

    bCtx.fillStyle = `rgba(170, 170, 170, ${0.22 * intensity})`;
    bCtx.beginPath();
    bCtx.arc(gx, gy, r * 0.65, 0, Math.PI * 2);
    bCtx.fill();
  }
}

function drawWoodPlankBase(
  ctx: CanvasRenderingContext2D,
  bCtx: CanvasRenderingContext2D | null,
  w: number,
  h: number,
  rand: () => number
): void {
  const baseGrad = ctx.createLinearGradient(0, 0, 0, h);
  baseGrad.addColorStop(0, '#462d1c');
  baseGrad.addColorStop(0.5, '#3b2416');
  baseGrad.addColorStop(1, '#2f1c11');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, w, h);

  if (bCtx) {
    bCtx.fillStyle = '#888888';
    bCtx.fillRect(0, 0, w, h);
  }

  // Horizontal deodar timber grain fibers
  const fiberCount = Math.floor((w * h) / 620);
  for (let i = 0; i < fiberCount; i++) {
    const y = rand() * h;
    const thickness = 1 + rand() * 3.2;
    const isDark = rand() > 0.44;
    ctx.strokeStyle = isDark
      ? `rgba(24, 13, 7, ${0.14 + rand() * 0.24})`
      : `rgba(128, 86, 52, ${0.1 + rand() * 0.16})`;
    ctx.lineWidth = thickness;
    ctx.beginPath();
    ctx.moveTo(0, y);
    const waveA = (rand() - 0.5) * 9;
    const waveB = (rand() - 0.5) * 9;
    ctx.bezierCurveTo(w * 0.33, y + waveA, w * 0.66, y + waveB, w, y + (rand() - 0.5) * 4);
    ctx.stroke();

    if (bCtx) {
      bCtx.strokeStyle = isDark ? 'rgba(42,42,42,0.28)' : 'rgba(205,205,205,0.22)';
      bCtx.lineWidth = thickness;
      bCtx.beginPath();
      bCtx.moveTo(0, y);
      bCtx.bezierCurveTo(w * 0.33, y + waveA, w * 0.66, y + waveB, w, y);
      bCtx.stroke();
    }
  }

  // Subtle weathered plank join seams
  const plankCount = 3;
  for (let p = 1; p < plankCount; p++) {
    const py = (h / plankCount) * p;
    ctx.fillStyle = 'rgba(18, 10, 5, 0.45)';
    ctx.fillRect(0, py - 1.5, w, 3);
    if (bCtx) {
      bCtx.fillStyle = '#2a2a2a';
      bCtx.fillRect(0, py - 2, w, 4);
    }
  }
}

/**
 * Generates high-resolution 1024x1024 multi-layered procedural PBR maps (Albedo + Roughness + Bump)
 * for weathered Himalayan granite/schist stonework, moss crevices, carved wooden signboards,
 * dense deodar pine needles, furrowed bark, flowing water, and ambient occlusion skirts.
 * Zero external image URLs.
 */
export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const rand = createPrng(77419);

  // =========================================================================
  // 1. 1024x1024 COURTYARD FLAGSTONE (ALBEDO + ROUGHNESS + BUMP)
  // =========================================================================
  const [flagC, fCtx] = makeCanvas(1024, 1024);
  const [flagB, fbCtx] = makeCanvas(1024, 1024);
  const [flagR, frCtx] = makeCanvas(1024, 1024);

  // Dark weathered mortar & mossy crevice base
  fCtx.fillStyle = '#36342c';
  fCtx.fillRect(0, 0, 1024, 1024);
  fbCtx.fillStyle = '#181818';
  fbCtx.fillRect(0, 0, 1024, 1024);
  frCtx.fillStyle = '#f2f2f2'; // Mortar joints are very matte/rough
  frCtx.fillRect(0, 0, 1024, 1024);

  const fRows = 10;
  const fRowH = 1024 / fRows;
  for (let r = 0; r < fRows; r++) {
    const offset = (r % 2) * 74 + Math.floor(rand() * 34);
    let x = -offset;
    const y = r * fRowH;
    while (x < 1024) {
      const w = 112 + Math.floor(rand() * 110);
      const pad = 4 + Math.floor(rand() * 2);
      const sx = x + pad;
      const sy = y + pad;
      const sw = w - pad * 2;
      const sh = fRowH - pad * 2;

      // Realistic weathered grey-brown Himalayan granite & schist variation
      const base = 102 + Math.floor(rand() * 42);
      const warm = Math.floor((rand() - 0.35) * 18);
      const damp = rand() > 0.72 ? -10 : 0;
      const mossTint = rand() > 0.74 ? 10 : 0;
      const rr = Math.min(235, Math.max(45, base + warm + damp));
      const gg = Math.min(235, Math.max(45, base + Math.floor(warm * 0.55) + mossTint + damp));
      const bb = Math.min(235, Math.max(40, base - 7 + damp));

      // Subtle directional stone slab gradient (foot-worn center, slightly darker edges for micro-AO)
      const slabGrad = fCtx.createLinearGradient(sx, sy, sx + sw, sy + sh);
      slabGrad.addColorStop(0, `rgb(${Math.min(245, rr + 10)},${Math.min(245, gg + 9)},${Math.min(245, bb + 7)})`);
      slabGrad.addColorStop(0.55, `rgb(${rr},${gg},${bb})`);
      slabGrad.addColorStop(1, `rgb(${Math.max(25, rr - 14)},${Math.max(25, gg - 12)},${Math.max(25, bb - 11)})`);
      fCtx.fillStyle = slabGrad;
      fCtx.fillRect(sx, sy, sw, sh);

      // Subtle stone fracture vein
      if (rand() > 0.52) {
        fCtx.strokeStyle = `rgba(34, 31, 26, ${0.14 + rand() * 0.14})`;
        fCtx.lineWidth = 1.2 + rand() * 1.2;
        fCtx.beginPath();
        fCtx.moveTo(sx + sw * (0.1 + rand() * 0.3), sy + 2);
        fCtx.lineTo(sx + sw * (0.4 + rand() * 0.35), sy + sh * 0.52);
        fCtx.lineTo(sx + sw * (0.3 + rand() * 0.5), sy + sh - 2);
        fCtx.stroke();
      }

      // Inner bevel highlight & dark edge shadow
      fCtx.strokeStyle = 'rgba(255, 248, 232, 0.14)';
      fCtx.lineWidth = 2;
      fCtx.strokeRect(sx + 1, sy + 1, sw - 2, sh - 2);
      fCtx.strokeStyle = 'rgba(18, 16, 12, 0.24)';
      fCtx.lineWidth = 2;
      fCtx.strokeRect(sx, sy, sw, sh);

      // Bump height per stone slab + beveled edge
      const bVal = 172 + Math.floor(rand() * 58);
      fbCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      fbCtx.fillRect(sx, sy, sw, sh);
      fbCtx.strokeStyle = 'rgba(70, 70, 70, 0.72)';
      fbCtx.lineWidth = 3;
      fbCtx.strokeRect(sx, sy, sw, sh);

      // Roughness: foot-worn stone centers slightly smoother (152..195) to catch soft golden sheen
      const rVal = 152 + Math.floor(rand() * 44) + (damp < 0 ? -18 : 0);
      frCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      frCtx.fillRect(sx, sy, sw, sh);

      // Himalayan green moss patches creeping from damp mortar joints & corners
      if (rand() > 0.48) {
        const mx = sx + rand() * sw * 0.85;
        const my = rand() > 0.5 ? sy + 2 : sy + sh - 2;
        paintMossCluster(fCtx, frCtx, fbCtx, mx, my, 12 + rand() * 20, 0.8 + rand() * 0.4, rand);
      }

      x += w;
    }
  }

  // Micro-grain granite mineral speckles (quartz glints, biotite flecks & alpine lichen)
  for (let i = 0; i < 6400; i++) {
    const gx = rand() * 1024;
    const gy = rand() * 1024;
    const sz = rand() > 0.78 ? 3 : 2;
    const roll = rand();
    if (roll > 0.88) {
      // Subtle pale alpine lichen fleck
      fCtx.fillStyle = 'rgba(176, 186, 152, 0.14)';
      frCtx.fillStyle = 'rgba(232, 232, 232, 0.2)';
      frCtx.fillRect(gx, gy, sz + 1, sz + 1);
    } else if (roll > 0.48) {
      fCtx.fillStyle = 'rgba(255, 248, 234, 0.11)';
    } else {
      fCtx.fillStyle = 'rgba(18, 16, 13, 0.14)';
    }
    fCtx.fillRect(gx, gy, sz, sz);
    fbCtx.fillStyle = roll > 0.5 ? 'rgba(255,255,255,0.11)' : 'rgba(0,0,0,0.14)';
    fbCtx.fillRect(gx, gy, sz, sz);
  }

  // =========================================================================
  // 2. 1024x1024 CARVED NAGARA TEMPLE STONE MASONRY (ALBEDO + ROUGHNESS + BUMP)
  // =========================================================================
  const [stoneC, sCtx] = makeCanvas(1024, 1024);
  const [stoneB, sbCtx] = makeCanvas(1024, 1024);
  const [stoneR, srCtx] = makeCanvas(1024, 1024);

  sCtx.fillStyle = '#474137';
  sCtx.fillRect(0, 0, 1024, 1024);
  sbCtx.fillStyle = '#242424';
  sbCtx.fillRect(0, 0, 1024, 1024);
  srCtx.fillStyle = '#ebebeb';
  srCtx.fillRect(0, 0, 1024, 1024);

  const courses = 14;
  const courseH = 1024 / courses;
  for (let c = 0; c < courses; c++) {
    const y = c * courseH;
    const isCarvedBand = c % 4 === 1;
    let x = -((c % 2) * 84);
    while (x < 1024) {
      const w = 128 + Math.floor(rand() * 116);
      const sx = x + 3;
      const sy = y + 3;
      const sw = w - 6;
      const sh = courseH - 6;

      // Ancient weathered Himalayan granite-schist with warm ochre/sienna patina
      const base = 114 + Math.floor(rand() * 38);
      const ochre = Math.floor(rand() * 18);
      const slateShift = rand() > 0.7 ? -10 : 0;
      const rr = Math.min(240, Math.max(40, base + ochre + slateShift));
      const gg = Math.min(240, Math.max(40, base + Math.floor(ochre * 0.62) + slateShift));
      const bb = Math.min(240, Math.max(36, base - 12 + Math.floor(slateShift * 0.4)));

      const blkGrad = sCtx.createLinearGradient(sx, sy, sx, sy + sh);
      blkGrad.addColorStop(0, `rgb(${Math.min(248, rr + 12)},${Math.min(248, gg + 11)},${Math.min(248, bb + 8)})`);
      blkGrad.addColorStop(0.75, `rgb(${rr},${gg},${bb})`);
      blkGrad.addColorStop(1, `rgb(${Math.max(25, rr - 18)},${Math.max(25, gg - 16)},${Math.max(22, bb - 15)})`);
      sCtx.fillStyle = blkGrad;
      sCtx.fillRect(sx, sy, sw, sh);

      const bv = isCarvedBand ? 216 : 168 + Math.floor(rand() * 52);
      sbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      sbCtx.fillRect(sx, sy, sw, sh);

      const rv = isCarvedBand ? 184 : 162 + Math.floor(rand() * 42);
      srCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      srCtx.fillRect(sx, sy, sw, sh);

      // Subtle chiseled ashlar outline
      sCtx.strokeStyle = 'rgba(255, 245, 224, 0.12)';
      sCtx.lineWidth = 1.5;
      sCtx.strokeRect(sx + 1, sy + 1, sw - 2, sh - 2);

      if (isCarvedBand) {
        // Horizontal carved Nagara dentil / molding motifs with strong bump depth
        sCtx.fillStyle = 'rgba(30, 24, 18, 0.34)';
        sCtx.fillRect(sx, sy + sh * 0.48, sw, 6);
        sbCtx.fillStyle = '#484848';
        sbCtx.fillRect(sx, sy + sh * 0.48, sw, 6);

        for (let k = sx + 10; k < sx + sw - 16; k += 24) {
          sCtx.fillStyle = 'rgba(248, 236, 212, 0.18)';
          sCtx.fillRect(k, sy + 8, 12, sh * 0.32);
          sCtx.fillStyle = 'rgba(26, 20, 15, 0.22)';
          sCtx.fillRect(k + 12, sy + 8, 4, sh * 0.32);
          sbCtx.fillStyle = '#f2f2f2';
          sbCtx.fillRect(k, sy + 8, 12, sh * 0.32);
          sbCtx.fillStyle = '#565656';
          sbCtx.fillRect(k + 12, sy + 8, 4, sh * 0.32);
        }
      }

      // Moss & weathering tucked along upper ledge seams and lower crevices
      if (rand() > 0.56) {
        paintMossCluster(sCtx, srCtx, sbCtx, sx + rand() * sw, sy + 3, 10 + rand() * 18, 0.72, rand);
      }

      x += w;
    }
  }

  // Subtle vertical rainwater weathering streaks & bottom ground-damp darkening
  for (let i = 0; i < 38; i++) {
    const wx = rand() * 1024;
    const wy = rand() * 760;
    const wh = 90 + rand() * 220;
    const wGrad = sCtx.createLinearGradient(wx, wy, wx, wy + wh);
    wGrad.addColorStop(0, 'rgba(32, 36, 28, 0.14)');
    wGrad.addColorStop(1, 'rgba(32, 36, 28, 0)');
    sCtx.fillStyle = wGrad;
    sCtx.fillRect(wx, wy, 4 + rand() * 10, wh);
  }

  // Fine mineral grain across temple masonry
  for (let i = 0; i < 6800; i++) {
    const gx = rand() * 1024;
    const gy = rand() * 1024;
    const bright = rand() > 0.5;
    sCtx.fillStyle = bright ? 'rgba(255,244,225,0.09)' : 'rgba(22,19,15,0.13)';
    sCtx.fillRect(gx, gy, 2, 2);
    sbCtx.fillStyle = bright ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.12)';
    sbCtx.fillRect(gx, gy, 2, 2);
  }

  // =========================================================================
  // 3. 1024x1024 RUSTIC MOSSY BOUNDARY WALL STONE (ALBEDO + ROUGHNESS + BUMP)
  // =========================================================================
  const [wallC, wCtx] = makeCanvas(1024, 1024);
  const [wallB, wbCtx] = makeCanvas(1024, 1024);
  const [wallR, wrCtx] = makeCanvas(1024, 1024);

  wCtx.fillStyle = '#34322b';
  wCtx.fillRect(0, 0, 1024, 1024);
  wbCtx.fillStyle = '#161616';
  wbCtx.fillRect(0, 0, 1024, 1024);
  wrCtx.fillStyle = '#f0f0f0';
  wrCtx.fillRect(0, 0, 1024, 1024);

  const wRows = 12;
  const wRowH = 1024 / wRows;
  for (let r = 0; r < wRows; r++) {
    let x = -((r % 2) * 62);
    const y = r * wRowH;
    while (x < 1024) {
      const w = 96 + Math.floor(rand() * 104);
      const sx = x + 4;
      const sy = y + 4;
      const sw = w - 8;
      const sh = wRowH - 8;

      const v = 94 + Math.floor(rand() * 48);
      const warm = Math.floor((rand() - 0.4) * 14);
      const green = rand() > 0.65 ? 12 : 0;
      const gWall = wCtx.createLinearGradient(sx, sy, sx, sy + sh);
      gWall.addColorStop(0, `rgb(${v + warm + 8},${v + green + 6},${v - 5})`);
      gWall.addColorStop(1, `rgb(${Math.max(30, v + warm - 14)},${Math.max(30, v + green - 12)},${Math.max(25, v - 16)})`);
      wCtx.fillStyle = gWall;
      wCtx.fillRect(sx, sy, sw, sh);

      const bv = 158 + Math.floor(rand() * 72);
      wbCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      wbCtx.fillRect(sx, sy, sw, sh);

      const rv = 176 + Math.floor(rand() * 44);
      wrCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      wrCtx.fillRect(sx, sy, sw, sh);

      // Richer Himalayan forest moss near lower courses and wall crevices
      const mossChance = r >= 7 ? 0.32 : r <= 2 ? 0.42 : 0.62;
      if (rand() > mossChance) {
        paintMossCluster(wCtx, wrCtx, wbCtx, sx + rand() * sw, sy + (r >= 7 ? sh : 2), 14 + rand() * 24, 0.9, rand);
      }
      x += w;
    }
  }
  // Subtle bottom ground-contact AO & damp moss gradient baked onto boundary walls
  const wallGroundAo = wCtx.createLinearGradient(0, 760, 0, 1024);
  wallGroundAo.addColorStop(0, 'rgba(22, 28, 18, 0)');
  wallGroundAo.addColorStop(0.65, 'rgba(24, 34, 20, 0.24)');
  wallGroundAo.addColorStop(1, 'rgba(14, 18, 12, 0.52)');
  wCtx.fillStyle = wallGroundAo;
  wCtx.fillRect(0, 760, 1024, 264);

  for (let i = 0; i < 4800; i++) {
    const gx = rand() * 1024;
    const gy = rand() * 1024;
    const bright = rand() > 0.5;
    wCtx.fillStyle = bright ? 'rgba(245,240,226,0.08)' : 'rgba(18,16,12,0.13)';
    wCtx.fillRect(gx, gy, 2, 2);
    wbCtx.fillStyle = bright ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.12)';
    wbCtx.fillRect(gx, gy, 2, 2);
  }

  // =========================================================================
  // 4. WEATHERED BLUE-GREY STANDING-SEAM HIMALAYAN METAL ROOF (512x512)
  // =========================================================================
  const [roofC, rCtx] = makeCanvas(512, 512);
  const [roofB, rbCtx] = makeCanvas(512, 512);
  rCtx.fillStyle = '#4a6070';
  rCtx.fillRect(0, 0, 512, 512);
  rbCtx.fillStyle = '#808080';
  rbCtx.fillRect(0, 0, 512, 512);

  for (let x = 0; x < 512; x += 24) {
    const shade = 64 + Math.floor(rand() * 18);
    rCtx.fillStyle = `rgb(${shade},${shade + 22},${shade + 38})`;
    rCtx.fillRect(x + 3, 0, 18, 512);
    rCtx.fillStyle = '#293844';
    rCtx.fillRect(x, 0, 3, 512);
    rbCtx.fillStyle = '#ececec';
    rbCtx.fillRect(x, 0, 4, 512);
    rbCtx.fillStyle = '#747474';
    rbCtx.fillRect(x + 4, 0, 20, 512);
  }
  for (let i = 0; i < 1200; i++) {
    rCtx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.045)' : 'rgba(18,28,34,0.065)';
    rCtx.fillRect(rand() * 512, rand() * 512, 4, 10);
  }

  // =========================================================================
  // 5. 512x512 HIMALAYAN DEODAR CEDAR FURROWED BARK (ALBEDO + BUMP + ROUGHNESS)
  // =========================================================================
  const [barkC, bCtx] = makeCanvas(512, 512);
  const [barkB, bbCtx] = makeCanvas(512, 512);
  const [barkR, brCtx] = makeCanvas(512, 512);

  bCtx.fillStyle = '#4a392d';
  bCtx.fillRect(0, 0, 512, 512);
  bbCtx.fillStyle = '#7a7a7a';
  bbCtx.fillRect(0, 0, 512, 512);
  brCtx.fillStyle = '#dedede';
  brCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 360; i++) {
    const bx = rand() * 512;
    const by = rand() * 512;
    const bw = 3 + rand() * 11;
    const bh = 80 + rand() * 260;
    const isFissure = rand() > 0.45;
    if (isFissure) {
      bCtx.fillStyle = `rgba(26, 18, 13, ${0.35 + rand() * 0.32})`;
      bbCtx.fillStyle = 'rgba(28, 28, 28, 0.55)';
      brCtx.fillStyle = 'rgba(248, 248, 248, 0.55)';
    } else {
      bCtx.fillStyle = `rgba(116, 94, 74, ${0.24 + rand() * 0.24})`;
      bbCtx.fillStyle = 'rgba(218, 218, 218, 0.48)';
      brCtx.fillStyle = 'rgba(195, 195, 195, 0.42)';
    }
    bCtx.fillRect(bx, by - bh * 0.5, bw, bh);
    bbCtx.fillRect(bx, by - bh * 0.5, bw, bh);
    brCtx.fillRect(bx, by - bh * 0.5, bw, bh);
  }
  // Subtle mossy bark patches near lower trunk
  for (let i = 0; i < 24; i++) {
    paintMossCluster(bCtx, brCtx, bbCtx, rand() * 512, 340 + rand() * 170, 14 + rand() * 22, 0.6, rand);
  }

  // =========================================================================
  // 5b. 512x512 HIMALAYAN DEODAR PINE NEEDLE FOLIAGE (ALBEDO + BUMP)
  // =========================================================================
  const [needleC, nCtx] = makeCanvas(512, 512);
  const [needleB, nbCtx] = makeCanvas(512, 512);

  nCtx.fillStyle = '#1b3826';
  nCtx.fillRect(0, 0, 512, 512);
  nbCtx.fillStyle = '#4a4a4a';
  nbCtx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 950; i++) {
    const cx = rand() * 512;
    const cy = rand() * 512;
    const len = 14 + rand() * 26;
    const baseAngle = Math.PI * 0.5 + (rand() - 0.5) * 1.15;
    const shade = rand();
    const color =
      shade > 0.72
        ? 'rgba(84, 134, 88, 0.76)'
        : shade > 0.35
          ? 'rgba(46, 94, 62, 0.82)'
          : 'rgba(24, 58, 38, 0.85)';
    nCtx.strokeStyle = color;
    nCtx.lineWidth = 1.6 + rand() * 1.8;

    const bShade = shade > 0.65 ? 'rgba(225,225,225,0.58)' : 'rgba(95,95,95,0.55)';
    nbCtx.strokeStyle = bShade;
    nbCtx.lineWidth = 1.8;

    // Fan of 5 radiating cedar needles drooping gently
    for (let f = -2; f <= 2; f++) {
      const a = baseAngle + f * 0.24;
      const ex = cx + Math.cos(a) * len;
      const ey = cy + Math.sin(a) * len;
      nCtx.beginPath();
      nCtx.moveTo(cx, cy);
      nCtx.lineTo(ex, ey);
      nCtx.stroke();

      nbCtx.beginPath();
      nbCtx.moveTo(cx, cy);
      nbCtx.lineTo(ex, ey);
      nbCtx.stroke();
    }
  }

  // =========================================================================
  // 5c. 512x512 CARVED DARK HIMALAYAN TIMBER & ENTRANCE SIGNBOARDS
  // =========================================================================
  const [woodC, wdCtx] = makeCanvas(512, 512);
  const [woodB, wdbCtx] = makeCanvas(512, 512);
  drawWoodPlankBase(wdCtx, wdbCtx, 512, 512, rand);

  // Main South Gateway Carved Wooden Signboard (1024x384 Albedo + Bump)
  const [sSignC, ssCtx] = makeCanvas(1024, 384);
  const [sSignB, ssbCtx] = makeCanvas(1024, 384);
  drawWoodPlankBase(ssCtx, ssbCtx, 1024, 384, rand);

  // Outer carved bevel border & subtle brass corner pins
  ssCtx.strokeStyle = '#c89b52';
  ssCtx.lineWidth = 10;
  ssCtx.strokeRect(18, 18, 988, 348);
  ssCtx.strokeStyle = 'rgba(24, 13, 7, 0.72)';
  ssCtx.lineWidth = 4;
  ssCtx.strokeRect(30, 30, 964, 324);
  ssCtx.strokeStyle = 'rgba(235, 198, 128, 0.55)';
  ssCtx.lineWidth = 2;
  ssCtx.strokeRect(36, 36, 952, 312);

  ssbCtx.strokeStyle = '#f0f0f0';
  ssbCtx.lineWidth = 12;
  ssbCtx.strokeRect(18, 18, 988, 348);
  ssbCtx.strokeStyle = '#242424';
  ssbCtx.lineWidth = 5;
  ssbCtx.strokeRect(31, 31, 962, 322);

  // Decorative brass corner rosettes
  const cornerPts: Array<[number, number]> = [
    [54, 54],
    [970, 54],
    [54, 330],
    [970, 330],
  ];
  cornerPts.forEach(([px, py]) => {
    ssCtx.fillStyle = '#dfa952';
    ssCtx.beginPath();
    ssCtx.arc(px, py, 10, 0, Math.PI * 2);
    ssCtx.fill();
    ssCtx.strokeStyle = '#472a12';
    ssCtx.lineWidth = 2;
    ssCtx.stroke();
    ssbCtx.fillStyle = '#ffffff';
    ssbCtx.beginPath();
    ssbCtx.arc(px, py, 10, 0, Math.PI * 2);
    ssbCtx.fill();
  });

  // Crisp bilingual carved gold-cream lettering
  ssCtx.textAlign = 'center';
  ssCtx.textBaseline = 'middle';
  ssbCtx.textAlign = 'center';
  ssbCtx.textBaseline = 'middle';

  // Devanagari Title with recessed carved shadow
  ssCtx.font = '700 84px "Noto Sans Devanagari", serif';
  ssCtx.fillStyle = 'rgba(18, 9, 4, 0.85)';
  ssCtx.fillText('जागेश्वर धाम', 514, 124);
  ssCtx.fillStyle = '#f4d38a';
  ssCtx.fillText('जागेश्वर धाम', 512, 120);

  ssbCtx.font = '700 84px "Noto Sans Devanagari", serif';
  ssbCtx.fillStyle = '#202020';
  ssbCtx.fillText('जागेश्वर धाम', 512, 120);

  // Decorative thin gold divider with central lotus diamond
  ssCtx.strokeStyle = 'rgba(232, 190, 114, 0.72)';
  ssCtx.lineWidth = 2.5;
  ssCtx.beginPath();
  ssCtx.moveTo(190, 184);
  ssCtx.lineTo(486, 184);
  ssCtx.moveTo(538, 184);
  ssCtx.lineTo(834, 184);
  ssCtx.stroke();
  ssCtx.fillStyle = '#f0c670';
  ssCtx.beginPath();
  ssCtx.moveTo(512, 174);
  ssCtx.lineTo(524, 184);
  ssCtx.lineTo(512, 194);
  ssCtx.lineTo(500, 184);
  ssCtx.closePath();
  ssCtx.fill();

  // English Title
  ssCtx.font = '700 62px Georgia, serif';
  ssCtx.fillStyle = 'rgba(18, 9, 4, 0.85)';
  ssCtx.fillText('JAGESHWAR DHAM', 514, 246);
  ssCtx.fillStyle = '#f8ead0';
  ssCtx.fillText('JAGESHWAR DHAM', 512, 242);

  ssbCtx.font = '700 62px Georgia, serif';
  ssbCtx.fillStyle = '#202020';
  ssbCtx.fillText('JAGESHWAR DHAM', 512, 242);

  // Subtitle
  ssCtx.font = '600 22px sans-serif';
  ssCtx.fillStyle = '#d7bc8a';
  ssCtx.fillText('ALMORA · UTTARAKHAND · HIMALAYAN DEODAR SANCTUARY', 512, 312);

  // East & West Directional Wooden Path Signboards (512x220)
  const makePathSign = (hiText: string, enText: string): HTMLCanvasElement => {
    const [c, ctx] = makeCanvas(512, 220);
    drawWoodPlankBase(ctx, null, 512, 220, rand);
    ctx.strokeStyle = '#c89b52';
    ctx.lineWidth = 6;
    ctx.strokeRect(12, 12, 488, 196);
    ctx.strokeStyle = 'rgba(20, 11, 5, 0.65)';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 20, 472, 180);

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '700 34px "Noto Sans Devanagari", serif';
    ctx.fillStyle = 'rgba(18, 9, 4, 0.8)';
    ctx.fillText(hiText, 258, 84);
    ctx.fillStyle = '#f4d38a';
    ctx.fillText(hiText, 256, 81);

    ctx.font = '700 24px Georgia, serif';
    ctx.fillStyle = 'rgba(18, 9, 4, 0.8)';
    ctx.fillText(enText, 258, 144);
    ctx.fillStyle = '#f6ebd5';
    ctx.fillText(enText, 256, 141);
    return c;
  };
  const eastSignC = makePathSign('जटागंगा सेतु →', 'JATAGANGA BRIDGE →');
  const westSignC = makePathSign('← देवदार वन पथ', '← DEODAR FOREST TRAIL');

  // =========================================================================
  // 5d. CARVED BILINGUAL MANDAPA ENTRANCE LINTEL BOARD (1024x256 ALBEDO + BUMP)
  // =========================================================================
  const [mLintC, mlCtx] = makeCanvas(1024, 256);
  const [mLintB, mlbCtx] = makeCanvas(1024, 256);
  drawWoodPlankBase(mlCtx, mlbCtx, 1024, 256, rand);

  // Rich temple vermilion-maroon lacquer glaze over carved deodar wood
  const mlOverlay = mlCtx.createLinearGradient(0, 0, 0, 256);
  mlOverlay.addColorStop(0, 'rgba(72, 22, 12, 0.56)');
  mlOverlay.addColorStop(0.5, 'rgba(54, 17, 10, 0.48)');
  mlOverlay.addColorStop(1, 'rgba(34, 10, 6, 0.64)');
  mlCtx.fillStyle = mlOverlay;
  mlCtx.fillRect(0, 0, 1024, 256);

  // Ornate embossed brass frame & corner temple motifs
  mlCtx.strokeStyle = '#e5b85c';
  mlCtx.lineWidth = 9;
  mlCtx.strokeRect(12, 12, 1000, 232);
  mlCtx.strokeStyle = '#30140a';
  mlCtx.lineWidth = 3;
  mlCtx.strokeRect(22, 22, 980, 212);
  mlCtx.strokeStyle = 'rgba(246, 212, 134, 0.72)';
  mlCtx.lineWidth = 2;
  mlCtx.strokeRect(28, 28, 968, 200);

  mlbCtx.strokeStyle = '#f2f2f2';
  mlbCtx.lineWidth = 10;
  mlbCtx.strokeRect(12, 12, 1000, 232);
  mlbCtx.strokeStyle = '#202020';
  mlbCtx.lineWidth = 4;
  mlbCtx.strokeRect(23, 23, 978, 210);

  // Flanking brass Om emblems on left & right ends of lintel
  [78, 946].forEach((ex) => {
    mlCtx.fillStyle = '#e8ba5e';
    mlCtx.beginPath();
    mlCtx.arc(ex, 128, 30, 0, Math.PI * 2);
    mlCtx.strokeStyle = '#f4d58c';
    mlCtx.lineWidth = 3;
    mlCtx.stroke();
    mlCtx.font = '700 34px "Noto Sans Devanagari", serif';
    mlCtx.textAlign = 'center';
    mlCtx.textBaseline = 'middle';
    mlCtx.fillText('ॐ', ex, 131);

    mlbCtx.fillStyle = '#efefef';
    mlbCtx.font = '700 34px "Noto Sans Devanagari", serif';
    mlbCtx.textAlign = 'center';
    mlbCtx.textBaseline = 'middle';
    mlbCtx.fillText('ॐ', ex, 131);
  });

  mlCtx.textAlign = 'center';
  mlCtx.textBaseline = 'middle';
  mlbCtx.textAlign = 'center';
  mlbCtx.textBaseline = 'middle';

  // Devanagari title line
  mlCtx.font = '700 50px "Noto Sans Devanagari", serif';
  mlCtx.fillStyle = 'rgba(16, 6, 3, 0.9)';
  mlCtx.fillText('श्री ज्योतिर्लिंग जागेश्वर मंदिर', 514, 94);
  mlCtx.fillStyle = '#f8d77f';
  mlCtx.fillText('श्री ज्योतिर्लिंग जागेश्वर मंदिर', 512, 90);
  mlbCtx.font = '700 50px "Noto Sans Devanagari", serif';
  mlbCtx.fillStyle = '#ffffff';
  mlbCtx.fillText('श्री ज्योतिर्लिंग जागेश्वर मंदिर', 512, 90);

  // Thin ornamental gold rule
  mlCtx.strokeStyle = 'rgba(244, 206, 118, 0.65)';
  mlCtx.lineWidth = 2;
  mlCtx.beginPath();
  mlCtx.moveTo(155, 138);
  mlCtx.lineTo(869, 138);
  mlCtx.stroke();

  // English title line
  mlCtx.font = '700 33px Georgia, serif';
  mlCtx.fillStyle = 'rgba(16, 6, 3, 0.9)';
  mlCtx.fillText('SHRI JYOTIRLINGA JAGESHWAR TEMPLE', 514, 184);
  mlCtx.fillStyle = '#fff0d0';
  mlCtx.fillText('SHRI JYOTIRLINGA JAGESHWAR TEMPLE', 512, 181);
  mlbCtx.font = '700 33px Georgia, serif';
  mlbCtx.fillStyle = '#ededed';
  mlbCtx.fillText('SHRI JYOTIRLINGA JAGESHWAR TEMPLE', 512, 181);

  // =========================================================================
  // 5e. GOLDEN-EMBOSSED INNER SANCTUM WALL PANELS (512x512 ALBEDO + BUMP + ROUGHNESS)
  // =========================================================================
  const [goldC, gCtx] = makeCanvas(512, 512);
  const [goldB, gbCtx] = makeCanvas(512, 512);
  const [goldR, grCtx] = makeCanvas(512, 512);

  // Rich hammered antique gold/brass sheet base
  const gBase = gCtx.createLinearGradient(0, 0, 512, 512);
  gBase.addColorStop(0, '#c89438');
  gBase.addColorStop(0.35, '#e2b554');
  gBase.addColorStop(0.68, '#b5802b');
  gBase.addColorStop(1, '#d8a748');
  gCtx.fillStyle = gBase;
  gCtx.fillRect(0, 0, 512, 512);

  gbCtx.fillStyle = '#787878';
  gbCtx.fillRect(0, 0, 512, 512);
  grCtx.fillStyle = '#5c5c5c';
  grCtx.fillRect(0, 0, 512, 512);

  // Subtle hammered repoussé dimples
  for (let i = 0; i < 1400; i++) {
    const hx = rand() * 512;
    const hy = rand() * 512;
    const hr = 2 + rand() * 5;
    const bright = rand() > 0.45;
    gCtx.fillStyle = bright ? 'rgba(255, 232, 158, 0.08)' : 'rgba(92, 56, 12, 0.1)';
    gCtx.beginPath();
    gCtx.arc(hx, hy, hr, 0, Math.PI * 2);
    gCtx.fill();

    gbCtx.fillStyle = bright ? 'rgba(210,210,210,0.16)' : 'rgba(55,55,55,0.16)';
    gbCtx.beginPath();
    gbCtx.arc(hx, hy, hr, 0, Math.PI * 2);
    gbCtx.fill();
  }

  // 2x2 grid of embossed gilded temple wall niches with Om & Trishul medallions
  const cell = 256;
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 2; col++) {
      const ox = col * cell;
      const oy = row * cell;
      const cx = ox + cell * 0.5;
      const cy = oy + cell * 0.5;

      gCtx.strokeStyle = '#6c4512';
      gCtx.lineWidth = 8;
      gCtx.strokeRect(ox + 10, oy + 10, cell - 20, cell - 20);
      gCtx.strokeStyle = '#f6d47c';
      gCtx.lineWidth = 3;
      gCtx.strokeRect(ox + 16, oy + 16, cell - 32, cell - 32);

      gbCtx.strokeStyle = '#242424';
      gbCtx.lineWidth = 8;
      gbCtx.strokeRect(ox + 10, oy + 10, cell - 20, cell - 20);
      gbCtx.strokeStyle = '#f5f5f5';
      gbCtx.lineWidth = 4;
      gbCtx.strokeRect(ox + 16, oy + 16, cell - 32, cell - 32);

      grCtx.strokeStyle = '#b4b4b4';
      grCtx.lineWidth = 8;
      grCtx.strokeRect(ox + 10, oy + 10, cell - 20, cell - 20);

      // Ornate scalloped temple arch inside each gold panel
      gCtx.strokeStyle = '#7c5115';
      gCtx.lineWidth = 5;
      gCtx.beginPath();
      gCtx.moveTo(ox + 34, oy + cell - 28);
      gCtx.lineTo(ox + 34, oy + 96);
      gCtx.quadraticCurveTo(ox + 34, oy + 32, cx, oy + 30);
      gCtx.quadraticCurveTo(ox + cell - 34, oy + 32, ox + cell - 34, oy + 96);
      gCtx.lineTo(ox + cell - 34, oy + cell - 28);
      gCtx.stroke();

      gbCtx.strokeStyle = '#eaeaea';
      gbCtx.lineWidth = 6;
      gbCtx.beginPath();
      gbCtx.moveTo(ox + 34, oy + cell - 28);
      gbCtx.lineTo(ox + 34, oy + 96);
      gbCtx.quadraticCurveTo(ox + 34, oy + 32, cx, oy + 30);
      gbCtx.quadraticCurveTo(ox + cell - 34, oy + 32, ox + cell - 34, oy + 96);
      gbCtx.lineTo(ox + cell - 34, oy + cell - 28);
      gbCtx.stroke();

      // Radiating lotus petals around central emblem
      for (let p = 0; p < 12; p++) {
        const ang = (p / 12) * Math.PI * 2;
        const px = cx + Math.cos(ang) * 56;
        const py = cy + 6 + Math.sin(ang) * 56;
        gCtx.fillStyle = '#f3cd72';
        gCtx.strokeStyle = '#754b14';
        gCtx.lineWidth = 2;
        gCtx.beginPath();
        gCtx.ellipse(px, py, 12, 6, ang, 0, Math.PI * 2);
        gCtx.fill();
        gCtx.stroke();

        gbCtx.fillStyle = '#e8e8e8';
        gbCtx.beginPath();
        gbCtx.ellipse(px, py, 12, 6, ang, 0, Math.PI * 2);
        gbCtx.fill();
      }

      gCtx.textAlign = 'center';
      gCtx.textBaseline = 'middle';
      gbCtx.textAlign = 'center';
      gbCtx.textBaseline = 'middle';

      if ((row + col) % 2 === 0) {
        gCtx.font = '700 66px "Noto Sans Devanagari", serif';
        gCtx.fillStyle = '#6b420f';
        gCtx.fillText('ॐ', cx + 2, cy + 12);
        gCtx.fillStyle = '#ffe28e';
        gCtx.fillText('ॐ', cx, cy + 9);

        gbCtx.font = '700 66px "Noto Sans Devanagari", serif';
        gbCtx.fillStyle = '#ffffff';
        gbCtx.fillText('ॐ', cx, cy + 9);
      } else {
        const drawTrishul = (ctx: CanvasRenderingContext2D, stroke: string, lw: number) => {
          ctx.strokeStyle = stroke;
          ctx.lineWidth = lw;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(cx, cy + 52);
          ctx.lineTo(cx, cy - 36);
          ctx.moveTo(cx - 26, cy - 22);
          ctx.quadraticCurveTo(cx - 24, cy + 4, cx, cy + 4);
          ctx.quadraticCurveTo(cx + 24, cy + 4, cx + 26, cy - 22);
          ctx.moveTo(cx - 12, cy + 20);
          ctx.lineTo(cx + 12, cy + 28);
          ctx.moveTo(cx + 12, cy + 20);
          ctx.lineTo(cx - 12, cy + 28);
          ctx.stroke();
        };
        drawTrishul(gCtx, '#6a410f', 9);
        drawTrishul(gCtx, '#ffe28e', 5);
        drawTrishul(gbCtx, '#ffffff', 7);
      }

      for (let b = 26; b < cell - 20; b += 18) {
        gCtx.fillStyle = '#fae096';
        gCtx.beginPath();
        gCtx.arc(ox + b, oy + 16, 2.5, 0, Math.PI * 2);
        gCtx.arc(ox + b, oy + cell - 16, 2.5, 0, Math.PI * 2);
        gCtx.fill();
      }
    }
  }

  // =========================================================================
  // 5f. CEREMONIAL YELLOW & RED SILK BROCADE CLOTH (512x512) FOR SHIVLING BASE
  // =========================================================================
  const [clothC, clCtx] = makeCanvas(512, 512);
  const clothGrad = clCtx.createLinearGradient(0, 0, 0, 512);
  clothGrad.addColorStop(0, '#f4b828');
  clothGrad.addColorStop(0.5, '#e89e1a');
  clothGrad.addColorStop(1, '#dc8d14');
  clCtx.fillStyle = clothGrad;
  clCtx.fillRect(0, 0, 512, 512);

  clCtx.fillStyle = '#b91d22';
  clCtx.fillRect(0, 0, 512, 86);
  clCtx.fillRect(0, 426, 512, 86);

  clCtx.strokeStyle = 'rgba(185, 29, 34, 0.45)';
  clCtx.lineWidth = 3;
  for (let i = -512; i < 1024; i += 48) {
    clCtx.beginPath();
    clCtx.moveTo(i, 86);
    clCtx.lineTo(i + 340, 426);
    clCtx.stroke();
    clCtx.beginPath();
    clCtx.moveTo(i, 426);
    clCtx.lineTo(i + 340, 86);
    clCtx.stroke();
  }

  [82, 92, 420, 430].forEach((gy) => {
    clCtx.fillStyle = '#ffe07d';
    clCtx.fillRect(0, gy, 512, 5);
  });
  for (let x = 24; x < 512; x += 48) {
    [43, 469].forEach((by) => {
      clCtx.fillStyle = '#f8d268';
      clCtx.beginPath();
      clCtx.moveTo(x, by - 16);
      clCtx.lineTo(x + 14, by);
      clCtx.lineTo(x, by + 16);
      clCtx.lineTo(x - 14, by);
      clCtx.closePath();
      clCtx.fill();
    });
    for (let y = 136; y < 395; y += 64) {
      clCtx.fillStyle = '#c42228';
      clCtx.beginPath();
      clCtx.arc(x, y, 6.5, 0, Math.PI * 2);
      clCtx.fill();
      clCtx.fillStyle = '#ffe48f';
      clCtx.beginPath();
      clCtx.arc(x, y, 2.5, 0, Math.PI * 2);
      clCtx.fill();
    }
  }

  // =========================================================================
  // 5g. SOFT FEATHERED HIMALAYAN MORNING MIST WISP TEXTURE (256x128)
  // =========================================================================
  const [mistC, msCtx] = makeCanvas(256, 128);
  msCtx.clearRect(0, 0, 256, 128);
  const mistBlobs: Array<[number, number, number, number]> = [
    [68, 68, 56, 0.34],
    [128, 60, 68, 0.44],
    [186, 68, 56, 0.34],
    [102, 76, 46, 0.28],
    [156, 54, 48, 0.28],
  ];
  mistBlobs.forEach(([mx, my, mr, ma]) => {
    const mg = msCtx.createRadialGradient(mx, my, mr * 0.08, mx, my, mr);
    mg.addColorStop(0.0, `rgba(246, 249, 252, ${ma})`);
    mg.addColorStop(0.52, `rgba(232, 240, 246, ${ma * 0.45})`);
    mg.addColorStop(1.0, 'rgba(220, 232, 242, 0.0)');
    msCtx.fillStyle = mg;
    msCtx.beginPath();
    msCtx.arc(mx, my, mr, 0, Math.PI * 2);
    msCtx.fill();
  });

  // Subtle Ground-Contact Ambient Occlusion Fade Strip (darkest at bottom edge, transparent at top)
  const [aoC, aoCtx] = makeCanvas(128, 128);
  const aoGrad = aoCtx.createLinearGradient(0, 0, 0, 128);
  aoGrad.addColorStop(0.0, 'rgba(10, 11, 9, 0.44)');
  aoGrad.addColorStop(0.35, 'rgba(14, 16, 12, 0.22)');
  aoGrad.addColorStop(1.0, 'rgba(14, 16, 12, 0.0)');
  aoCtx.fillStyle = aoGrad;
  aoCtx.fillRect(0, 0, 128, 128);

  // =========================================================================
  // 6. MOUNTAIN STREAM RIPPLE TEXTURE & LINEAR RIPPLE BUMP MAP
  // =========================================================================
  const [waterC, wtCtx] = makeCanvas(256, 256);
  const [waterB, wtbCtx] = makeCanvas(256, 256);
  wtCtx.fillStyle = '#2d6876';
  wtCtx.fillRect(0, 0, 256, 256);
  wtbCtx.fillStyle = '#808080';
  wtbCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 210; i++) {
    const wx = rand() * 256;
    const wy = rand() * 256;
    const len = 18 + rand() * 44;
    const bright = rand() > 0.42;
    wtCtx.strokeStyle = bright ? 'rgba(194,238,246,0.26)' : 'rgba(18,54,64,0.28)';
    wtCtx.lineWidth = 1.4 + rand() * 2.4;
    wtCtx.beginPath();
    wtCtx.moveTo(wx, wy);
    wtCtx.quadraticCurveTo(wx + 4, wy + len * 0.5, wx - 2, wy + len);
    wtCtx.stroke();

    wtbCtx.strokeStyle = bright ? 'rgba(235,235,235,0.42)' : 'rgba(40,40,40,0.42)';
    wtbCtx.lineWidth = 2.0 + rand() * 2.8;
    wtbCtx.beginPath();
    wtbCtx.moveTo(wx, wy);
    wtbCtx.quadraticCurveTo(wx + 5, wy + len * 0.5, wx - 2, wy + len);
    wtbCtx.stroke();
  }

  // 6b. Soft Translucent Golden Sunbeam Shaft Texture (God Rays)
  const [beamC, bmCtx] = makeCanvas(128, 256);
  bmCtx.clearRect(0, 0, 128, 256);
  const vGrad = bmCtx.createLinearGradient(0, 0, 0, 256);
  vGrad.addColorStop(0.0, 'rgba(255, 240, 200, 0.0)');
  vGrad.addColorStop(0.18, 'rgba(255, 232, 178, 0.72)');
  vGrad.addColorStop(0.58, 'rgba(255, 224, 162, 0.36)');
  vGrad.addColorStop(1.0, 'rgba(255, 214, 140, 0.0)');
  bmCtx.fillStyle = vGrad;
  bmCtx.fillRect(0, 0, 128, 256);

  bmCtx.globalCompositeOperation = 'destination-in';
  const hGrad = bmCtx.createLinearGradient(0, 0, 128, 0);
  hGrad.addColorStop(0.0, 'rgba(255,255,255,0)');
  hGrad.addColorStop(0.28, 'rgba(255,255,255,0.65)');
  hGrad.addColorStop(0.5, 'rgba(255,255,255,1.0)');
  hGrad.addColorStop(0.72, 'rgba(255,255,255,0.65)');
  hGrad.addColorStop(1.0, 'rgba(255,255,255,0)');
  bmCtx.fillStyle = hGrad;
  bmCtx.fillRect(0, 0, 128, 256);
  bmCtx.globalCompositeOperation = 'source-over';

  // 6c. Soft Radial Glow Sprite (Golden Courtyard Pollen Motes & Water Shimmer)
  const [moteC, mtCtx] = makeCanvas(64, 64);
  const mGrad = mtCtx.createRadialGradient(32, 32, 2, 32, 32, 30);
  mGrad.addColorStop(0.0, 'rgba(255, 248, 220, 1.0)');
  mGrad.addColorStop(0.32, 'rgba(255, 222, 142, 0.72)');
  mGrad.addColorStop(0.7, 'rgba(248, 190, 96, 0.2)');
  mGrad.addColorStop(1.0, 'rgba(248, 180, 80, 0.0)');
  mtCtx.fillStyle = mGrad;
  mtCtx.fillRect(0, 0, 64, 64);

  // 7. Heritage Info Board Plaque (procedural ASI-style blue/cream board)
  const [boardC, bdCtx] = makeCanvas(512, 340);
  bdCtx.fillStyle = '#1e3a56';
  bdCtx.fillRect(0, 0, 512, 340);
  bdCtx.strokeStyle = '#e8dfc8';
  bdCtx.lineWidth = 8;
  bdCtx.strokeRect(14, 14, 484, 312);
  bdCtx.strokeStyle = '#c89b52';
  bdCtx.lineWidth = 2;
  bdCtx.strokeRect(24, 24, 464, 292);

  bdCtx.fillStyle = '#f4ecd8';
  bdCtx.textAlign = 'center';
  bdCtx.font = 'bold 26px serif';
  bdCtx.fillText('JAGESHWAR MONUMENT GROUP', 256, 74);
  bdCtx.font = '600 18px sans-serif';
  bdCtx.fillStyle = '#d9b97c';
  bdCtx.fillText('Almora District · Uttarakhand', 256, 108);

  bdCtx.fillStyle = '#e9e3d2';
  bdCtx.font = '15px sans-serif';
  bdCtx.fillText('North Indian Nagara Style Stone Temples', 256, 152);
  bdCtx.fillText('Broad Span: Roughly 7th – 13th Century CE', 256, 182);
  bdCtx.fillText('Protected Monument Group · Himalayan Deodar Valley', 256, 212);

  bdCtx.fillStyle = '#c6d6e6';
  bdCtx.font = 'italic 13px sans-serif';
  bdCtx.fillText('Verify official historical records with ASI.', 256, 266);
  bdCtx.fillStyle = '#f2c97d';
  bdCtx.font = 'bold 14px sans-serif';
  bdCtx.fillText('Press E / Tap Interact for Bilingual Notes', 256, 296);

  // 8. Soft Radial Contact Shadow Texture
  const [shadC, shCtx] = makeCanvas(128, 128);
  const grad = shCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(12, 10, 8, 0.55)');
  grad.addColorStop(0.55, 'rgba(12, 10, 8, 0.25)');
  grad.addColorStop(1, 'rgba(12, 10, 8, 0)');
  shCtx.fillStyle = grad;
  shCtx.fillRect(0, 0, 128, 128);

  // Configure GPU Texture Samplers
  const flagstoneColor = configureTexture(flagC, true, 13, 13, maxAnisotropy);
  const flagstoneBump = configureTexture(flagB, false, 13, 13, maxAnisotropy);
  const flagstoneRoughness = configureTexture(flagR, false, 13, 13, maxAnisotropy);

  const templeStoneColor = configureTexture(stoneC, true, 2, 2, maxAnisotropy);
  const templeStoneBump = configureTexture(stoneB, false, 2, 2, maxAnisotropy);
  const templeStoneRoughness = configureTexture(stoneR, false, 2, 2, maxAnisotropy);

  const wallStoneColor = configureTexture(wallC, true, 5, 1, maxAnisotropy);
  const wallStoneBump = configureTexture(wallB, false, 5, 1, maxAnisotropy);
  const wallStoneRoughness = configureTexture(wallR, false, 5, 1, maxAnisotropy);

  const metalRoofColor = configureTexture(roofC, true, 3, 2, maxAnisotropy);
  const metalRoofBump = configureTexture(roofB, false, 3, 2, maxAnisotropy);

  const barkColor = configureTexture(barkC, true, 1, 3, maxAnisotropy);
  const barkBump = configureTexture(barkB, false, 1, 3, maxAnisotropy);
  const barkRoughness = configureTexture(barkR, false, 1, 3, maxAnisotropy);

  const deodarNeedleColor = configureTexture(needleC, true, 3, 2, maxAnisotropy);
  const deodarNeedleBump = configureTexture(needleB, false, 3, 2, maxAnisotropy);

  const woodTimberColor = configureTexture(woodC, true, 1, 1, maxAnisotropy);
  const woodTimberBump = configureTexture(woodB, false, 1, 1, maxAnisotropy);

  const southGateSignColor = new THREE.CanvasTexture(sSignC);
  southGateSignColor.colorSpace = THREE.SRGBColorSpace;
  southGateSignColor.anisotropy = Math.min(8, maxAnisotropy);
  southGateSignColor.needsUpdate = true;

  const southGateSignBump = new THREE.CanvasTexture(sSignB);
  southGateSignBump.colorSpace = THREE.NoColorSpace;
  southGateSignBump.anisotropy = Math.min(8, maxAnisotropy);
  southGateSignBump.needsUpdate = true;

  const mandapaLintelColor = new THREE.CanvasTexture(mLintC);
  mandapaLintelColor.colorSpace = THREE.SRGBColorSpace;
  mandapaLintelColor.anisotropy = Math.min(8, maxAnisotropy);
  mandapaLintelColor.needsUpdate = true;

  const mandapaLintelBump = new THREE.CanvasTexture(mLintB);
  mandapaLintelBump.colorSpace = THREE.NoColorSpace;
  mandapaLintelBump.anisotropy = Math.min(8, maxAnisotropy);
  mandapaLintelBump.needsUpdate = true;

  const sanctumGoldWallColor = configureTexture(goldC, true, 2, 1.4, maxAnisotropy);
  const sanctumGoldWallBump = configureTexture(goldB, false, 2, 1.4, maxAnisotropy);
  const sanctumGoldWallRoughness = configureTexture(goldR, false, 2, 1.4, maxAnisotropy);

  const ceremonialClothColor = configureTexture(clothC, true, 1, 1, maxAnisotropy);

  const mistWisp = new THREE.CanvasTexture(mistC);
  mistWisp.colorSpace = THREE.SRGBColorSpace;
  mistWisp.wrapS = THREE.ClampToEdgeWrapping;
  mistWisp.wrapT = THREE.ClampToEdgeWrapping;
  mistWisp.needsUpdate = true;

  const eastPathSignColor = new THREE.CanvasTexture(eastSignC);
  eastPathSignColor.colorSpace = THREE.SRGBColorSpace;
  eastPathSignColor.anisotropy = Math.min(8, maxAnisotropy);
  eastPathSignColor.needsUpdate = true;

  const westPathSignColor = new THREE.CanvasTexture(westSignC);
  westPathSignColor.colorSpace = THREE.SRGBColorSpace;
  westPathSignColor.anisotropy = Math.min(8, maxAnisotropy);
  westPathSignColor.needsUpdate = true;

  const groundAoFade = new THREE.CanvasTexture(aoC);
  groundAoFade.colorSpace = THREE.SRGBColorSpace;
  groundAoFade.wrapS = THREE.RepeatWrapping;
  groundAoFade.wrapT = THREE.ClampToEdgeWrapping;
  groundAoFade.needsUpdate = true;

  const waterRipple = configureTexture(waterC, true, 2, 10, maxAnisotropy);
  const waterBump = configureTexture(waterB, false, 2, 10, maxAnisotropy);

  const sunbeamSoft = new THREE.CanvasTexture(beamC);
  sunbeamSoft.colorSpace = THREE.SRGBColorSpace;
  sunbeamSoft.wrapS = THREE.ClampToEdgeWrapping;
  sunbeamSoft.wrapT = THREE.ClampToEdgeWrapping;
  sunbeamSoft.needsUpdate = true;

  const moteGlow = new THREE.CanvasTexture(moteC);
  moteGlow.colorSpace = THREE.SRGBColorSpace;
  moteGlow.needsUpdate = true;

  const heritageBoardColor = new THREE.CanvasTexture(boardC);
  heritageBoardColor.colorSpace = THREE.SRGBColorSpace;
  heritageBoardColor.anisotropy = Math.min(8, maxAnisotropy);

  const contactShadow = new THREE.CanvasTexture(shadC);
  contactShadow.colorSpace = THREE.SRGBColorSpace;

  const allTextures = [
    flagstoneColor,
    flagstoneBump,
    flagstoneRoughness,
    templeStoneColor,
    templeStoneBump,
    templeStoneRoughness,
    wallStoneColor,
    wallStoneBump,
    wallStoneRoughness,
    metalRoofColor,
    metalRoofBump,
    barkColor,
    barkBump,
    barkRoughness,
    deodarNeedleColor,
    deodarNeedleBump,
    woodTimberColor,
    woodTimberBump,
    southGateSignColor,
    southGateSignBump,
    mandapaLintelColor,
    mandapaLintelBump,
    sanctumGoldWallColor,
    sanctumGoldWallBump,
    sanctumGoldWallRoughness,
    ceremonialClothColor,
    mistWisp,
    eastPathSignColor,
    westPathSignColor,
    groundAoFade,
    waterRipple,
    waterBump,
    sunbeamSoft,
    moteGlow,
    heritageBoardColor,
    contactShadow,
  ];

  return {
    flagstoneColor,
    flagstoneBump,
    flagstoneRoughness,
    templeStoneColor,
    templeStoneBump,
    templeStoneRoughness,
    wallStoneColor,
    wallStoneBump,
    wallStoneRoughness,
    metalRoofColor,
    metalRoofBump,
    barkColor,
    barkBump,
    barkRoughness,
    deodarNeedleColor,
    deodarNeedleBump,
    woodTimberColor,
    woodTimberBump,
    southGateSignColor,
    southGateSignBump,
    mandapaLintelColor,
    mandapaLintelBump,
    sanctumGoldWallColor,
    sanctumGoldWallBump,
    sanctumGoldWallRoughness,
    ceremonialClothColor,
    mistWisp,
    eastPathSignColor,
    westPathSignColor,
    groundAoFade,
    waterRipple,
    waterBump,
    sunbeamSoft,
    moteGlow,
    heritageBoardColor,
    contactShadow,
    dispose: () => {
      for (const t of allTextures) {
        t.dispose();
      }
    },
  };
}
