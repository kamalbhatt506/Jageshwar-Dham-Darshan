import { MuseumExhibit } from '../../data/upgradeTypes';

const artworkCache = new Map<string, string>();

/**
 * Generates museum-grade procedural archival illustration plates (HTML5 Canvas PNG data URLs)
 * for every exhibit in the Virtual Heritage Museum — 100% procedural, zero external URLs.
 */
export function getMuseumArtworkDataUrl(key: MuseumExhibit['artworkKey']): string {
  const cached = artworkCache.get(key);
  if (cached) return cached;

  const w = 720;
  const h = 440;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  // Archival parchment & warm dark slate museum plate base
  const bgGrad = ctx.createLinearGradient(0, 0, w, h);
  bgGrad.addColorStop(0, '#1e1b17');
  bgGrad.addColorStop(0.5, '#25211b');
  bgGrad.addColorStop(1, '#191713');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural drafting grid
  ctx.strokeStyle = 'rgba(222, 194, 144, 0.06)';
  ctx.lineWidth = 1;
  for (let x = 28; x < w; x += 28) {
    ctx.beginPath();
    ctx.moveTo(x, 18);
    ctx.lineTo(x, h - 18);
    ctx.stroke();
  }
  for (let y = 28; y < h; y += 28) {
    ctx.beginPath();
    ctx.moveTo(18, y);
    ctx.lineTo(w - 18, y);
    ctx.stroke();
  }

  // Archival double hairline plate border
  ctx.strokeStyle = 'rgba(235, 192, 111, 0.36)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(16, 16, w - 32, h - 32);
  ctx.strokeStyle = 'rgba(235, 192, 111, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(22, 22, w - 44, h - 44);

  if (key === 'nagara-elevation') {
    drawNagaraElevationPlate(ctx, w, h);
  } else if (key === 'katyuri-relief') {
    drawKatyuriReliefPlate(ctx, w, h);
  } else if (key === 'epigraphy-tablet') {
    drawEpigraphyPlate(ctx, w, h);
  } else if (key === 'sanctum-vessels') {
    drawSanctumVesselsPlate(ctx, w, h);
  } else if (key === 'valley-topography') {
    drawValleyTopographyPlate(ctx, w, h);
  } else {
    drawDeodarBotanyPlate(ctx, w, h);
  }

  const url = canvas.toDataURL('image/png');
  artworkCache.set(key, url);
  return url;
}

function drawNagaraElevationPlate(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const cx = w * 0.44;
  const base = h - 54;

  // Ground line
  ctx.strokeStyle = '#d9b97c';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(80, base);
  ctx.lineTo(w - 90, base);
  ctx.stroke();

  // Stepped stone Jagati plinth
  ctx.fillStyle = 'rgba(148, 134, 114, 0.32)';
  ctx.strokeStyle = '#dfc38d';
  ctx.lineWidth = 1.4;
  ctx.fillRect(cx - 110, base - 24, 220, 24);
  ctx.strokeRect(cx - 110, base - 24, 220, 24);

  // Curvilinear Rekha-Prasada stepped bhumi tiers
  const tiers = 11;
  let curY = base - 24;
  for (let i = 0; i < tiers; i++) {
    const t = i / (tiers - 1);
    const width = 166 * (1 - t * 0.56) + Math.sin(t * Math.PI) * 14;
    const tierH = 20 - t * 4;
    curY -= tierH;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(138, 126, 108, 0.38)' : 'rgba(98, 90, 79, 0.44)';
    ctx.fillRect(cx - width / 2, curY, width, tierH - 2);
    ctx.strokeStyle = 'rgba(235, 198, 128, 0.72)';
    ctx.strokeRect(cx - width / 2, curY, width, tierH - 2);

    // Central vertical ratha projection line
    ctx.strokeStyle = 'rgba(235, 198, 128, 0.4)';
    ctx.strokeRect(cx - width * 0.2, curY, width * 0.4, tierH - 2);
  }

  // Ribbed stone Amalaka crown
  ctx.fillStyle = 'rgba(210, 174, 112, 0.36)';
  ctx.strokeStyle = '#f0cb7f';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(cx, curY - 12, 34, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (let r = -24; r <= 24; r += 8) {
    ctx.beginPath();
    ctx.moveTo(cx + r, curY - 22);
    ctx.lineTo(cx + r * 0.9, curY - 2);
    ctx.stroke();
  }

  // Protective Himalayan teal-slate railed canopy roof
  ctx.strokeStyle = '#6da6b5';
  ctx.fillStyle = 'rgba(66, 108, 120, 0.32)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(cx - 72, curY - 18);
  ctx.lineTo(cx, curY - 54);
  ctx.lineTo(cx + 72, curY - 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Kalasha finial
  ctx.fillStyle = '#efc675';
  ctx.beginPath();
  ctx.arc(cx, curY - 62, 6, 0, Math.PI * 2);
  ctx.fill();

  // Architectural callout dimension lines on the right
  ctx.fillStyle = '#e8d7b7';
  ctx.font = '12px "Plus Jakarta Sans", sans-serif';
  const notes: Array<[number, string]> = [
    [curY - 56, 'Kalasha & Slate Canopy'],
    [curY - 10, 'Ribbed Stone Amalaka'],
    [base - 150, 'Curvilinear Bhumi Tiers'],
    [base - 68, 'Garbhagriha Chamber'],
    [base - 12, 'Dry-Ashlar Plinth'],
  ];
  notes.forEach(([ny, label]) => {
    ctx.strokeStyle = 'rgba(235, 198, 128, 0.45)';
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(cx + 78, ny);
    ctx.lineTo(w - 205, ny);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillText(label, w - 198, ny + 4);
  });
}

function drawKatyuriReliefPlate(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const cx = w * 0.5;
  const cy = h * 0.52;

  // Carved Chaitya-arch (Gavaksh) horseshoe stone niche
  ctx.strokeStyle = '#e7c37c';
  ctx.fillStyle = 'rgba(130, 118, 102, 0.24)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(cx, cy - 16, 124, Math.PI * 0.88, Math.PI * 2.12);
  ctx.lineTo(cx + 122, h - 56);
  ctx.lineTo(cx - 122, h - 56);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner scalloped arch frame
  ctx.strokeStyle = 'rgba(240, 206, 138, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(cx, cy - 14, 96, Math.PI * 0.9, Math.PI * 2.1);
  ctx.stroke();

  // Stylized Dvarapala silhouette & sacred attributes
  ctx.fillStyle = 'rgba(218, 186, 132, 0.25)';
  ctx.strokeStyle = '#f0cc82';
  ctx.lineWidth = 1.8;
  // Halo nimbus
  ctx.beginPath();
  ctx.arc(cx, cy - 42, 34, 0, Math.PI * 2);
  ctx.stroke();
  // Crown & head
  ctx.beginPath();
  ctx.arc(cx, cy - 42, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Shoulders & draped torso
  ctx.beginPath();
  ctx.moveTo(cx - 42, cy + 4);
  ctx.quadraticCurveTo(cx, cy - 22, cx + 42, cy + 4);
  ctx.lineTo(cx + 30, cy + 108);
  ctx.lineTo(cx - 30, cy + 108);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Marigold garland curve draped across chest
  ctx.strokeStyle = '#e88b2a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(cx, cy - 4, 28, 0.25, Math.PI - 0.25);
  ctx.stroke();

  // Sacred Trishula staff beside sentinel
  ctx.strokeStyle = '#efc878';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx + 68, h - 62);
  ctx.lineTo(cx + 68, cy - 84);
  ctx.moveTo(cx + 52, cy - 66);
  ctx.quadraticCurveTo(cx + 68, cy - 42, cx + 84, cy - 66);
  ctx.stroke();

  ctx.fillStyle = '#c8bca6';
  ctx.font = '12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CHAITYA ARCH & THRESHOLD GUARDIAN STUDY · PLATE II', 44, h - 34);
}

function drawEpigraphyPlate(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  // Charcoal stone-rubbing slab
  ctx.fillStyle = '#2a2620';
  ctx.strokeStyle = '#b99f72';
  ctx.lineWidth = 2;
  ctx.fillRect(92, 46, w - 184, h - 98);
  ctx.strokeRect(92, 46, w - 184, h - 98);

  // Decorative carved lotus header medallion
  const cx = w * 0.5;
  ctx.strokeStyle = '#e7c47a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(cx, 88, 22, 0, Math.PI * 2);
  ctx.stroke();
  for (let a = 0; a < 8; a++) {
    const ang = (a / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(ang) * 8, 88 + Math.sin(ang) * 8);
    ctx.lineTo(cx + Math.cos(ang) * 20, 88 + Math.sin(ang) * 20);
    ctx.stroke();
  }

  // Chiseled Sanskrit / Early Nagari epigraphic lines (artistic homage)
  ctx.fillStyle = 'rgba(242, 226, 194, 0.85)';
  ctx.font = '600 20px "Noto Sans Devanagari", Georgia, serif';
  ctx.textAlign = 'center';
  const lines = [
    'ॐ नमः शिवाय · श्री जागेश्वर धाम',
    'दारुकवन हिमालय पाषाण देवालय समूह',
    'कत्यूरी एवं चंद काल शिल्प परंपरा',
    'महामृत्युंजय · पुष्टि माता · केदारनाथ',
  ];
  lines.forEach((line, idx) => {
    ctx.fillText(line, cx, 152 + idx * 46);
    ctx.strokeStyle = 'rgba(220, 192, 140, 0.22)';
    ctx.beginPath();
    ctx.moveTo(140, 164 + idx * 46);
    ctx.lineTo(w - 140, 164 + idx * 46);
    ctx.stroke();
  });
  ctx.textAlign = 'left';
  ctx.fillStyle = '#b8ac97';
  ctx.font = '12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('EPIGRAPHIC STONE RUBBING HOMAGE · PLATE III', 44, h - 32);
}

function drawSanctumVesselsPlate(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const base = h - 78;

  // Warm lamp glow halo
  const halo = ctx.createRadialGradient(w * 0.5, base - 130, 12, w * 0.5, base - 130, 160);
  halo.addColorStop(0, 'rgba(255, 198, 92, 0.34)');
  halo.addColorStop(1, 'rgba(255, 168, 52, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(40, 40, w - 80, h - 80);

  // Left: Copper Kalash vessel
  ctx.strokeStyle = '#d98c4a';
  ctx.fillStyle = 'rgba(186, 108, 54, 0.32)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(210, base - 64, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillRect(184, base - 132, 52, 24);
  ctx.strokeRect(184, base - 132, 52, 24);

  // Center: Multi-tier Brass Aarti Diya Stand
  ctx.strokeStyle = '#efc874';
  ctx.fillStyle = 'rgba(222, 174, 82, 0.28)';
  ctx.beginPath();
  ctx.moveTo(w * 0.5 - 48, base);
  ctx.lineTo(w * 0.5 + 48, base);
  ctx.lineTo(w * 0.5 + 14, base - 26);
  ctx.lineTo(w * 0.5 + 10, base - 140);
  ctx.lineTo(w * 0.5 - 10, base - 140);
  ctx.lineTo(w * 0.5 - 14, base - 26);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Flame crest
  ctx.fillStyle = '#ffcb62';
  ctx.beginPath();
  ctx.moveTo(w * 0.5, base - 208);
  ctx.quadraticCurveTo(w * 0.5 + 22, base - 170, w * 0.5, base - 144);
  ctx.quadraticCurveTo(w * 0.5 - 22, base - 170, w * 0.5, base - 208);
  ctx.fill();

  // Right: Hanging Tamta Bronze Bell
  ctx.strokeStyle = '#dfb568';
  ctx.fillStyle = 'rgba(202, 156, 74, 0.3)';
  ctx.beginPath();
  ctx.moveTo(510, 74);
  ctx.lineTo(510, 128);
  ctx.moveTo(474, base - 52);
  ctx.quadraticCurveTo(476, 134, 510, 128);
  ctx.quadraticCurveTo(544, 134, 546, base - 52);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(510, base - 46, 10, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#c8bca6';
  ctx.font = '12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TAMTA METALCRAFT: KALASH, AARTI DEEP & BRONZE BELL · PLATE IV', 44, h - 32);
}

function drawValleyTopographyPlate(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  // Contour rings representing Himalayan valley hills
  ctx.strokeStyle = 'rgba(130, 168, 136, 0.24)';
  ctx.lineWidth = 1.2;
  for (let i = 1; i <= 7; i++) {
    ctx.beginPath();
    ctx.ellipse(w * 0.45, h * 0.5, 90 + i * 38, 60 + i * 24, -0.08, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Jataganga stream ribbon on right
  ctx.strokeStyle = '#4ea2b8';
  ctx.lineWidth = 18;
  ctx.beginPath();
  ctx.moveTo(w - 155, 34);
  ctx.bezierCurveTo(w - 190, 150, w - 125, 290, w - 165, h - 34);
  ctx.stroke();

  // Courtyard rectangular enclosure
  ctx.fillStyle = 'rgba(120, 108, 92, 0.34)';
  ctx.strokeStyle = '#e7c47a';
  ctx.lineWidth = 2;
  ctx.fillRect(150, 96, 330, 246);
  ctx.strokeRect(150, 96, 330, 246);

  // Main Jageshwar Temple, Mahamrityunjaya, Right Mandapa & Sunken Kund blocks
  ctx.fillStyle = '#5e7e94';
  ctx.fillRect(252, 134, 68, 92); // Main Jageshwar
  ctx.fillStyle = '#d3b278';
  ctx.fillRect(184, 146, 48, 52); // Mahamrityunjaya
  ctx.fillStyle = '#c47c54';
  ctx.fillRect(354, 178, 56, 46); // Right Mandapa
  ctx.fillStyle = '#367582';
  ctx.fillRect(306, 254, 52, 52); // Sunken Stepped Brahma Kund
  ctx.strokeStyle = '#e6d4b3';
  ctx.strokeRect(316, 264, 32, 32);

  // Red-and-white bridge crossing Jataganga
  ctx.strokeStyle = '#d95348';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(480, 218);
  ctx.lineTo(w - 92, 218);
  ctx.stroke();

  ctx.fillStyle = '#e8d7b7';
  ctx.font = '12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('COURTYARD PLAN · BRAHMA KUND & JATAGANGA STREAM · PLATE V', 44, h - 32);
}

function drawDeodarBotanyPlate(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  // Left: Tall layered Himalayan Deodar Cedar silhouette
  const tx = 225;
  ctx.strokeStyle = '#9a7e5c';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(tx, h - 62);
  ctx.lineTo(tx, 76);
  ctx.stroke();

  for (let tier = 0; tier < 9; tier++) {
    const y = 96 + tier * 28;
    const span = 24 + tier * 13;
    ctx.fillStyle = tier % 2 === 0 ? 'rgba(72, 118, 86, 0.56)' : 'rgba(56, 98, 72, 0.56)';
    ctx.strokeStyle = '#8cc49a';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(tx, y - 16);
    ctx.lineTo(tx + span, y + 10);
    ctx.lineTo(tx - span, y + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Right: Sacred Brahmakamal blossom botanical drawing
  const bx = 505;
  const by = 220;
  ctx.strokeStyle = '#8cc49a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(bx, h - 72);
  ctx.quadraticCurveTo(bx - 12, by + 65, bx, by + 18);
  ctx.stroke();

  for (let p = 0; p < 7; p++) {
    const ang = -Math.PI * 0.85 + (p / 6) * Math.PI * 0.7;
    ctx.save();
    ctx.translate(bx, by + 12);
    ctx.rotate(ang);
    ctx.fillStyle = 'rgba(244, 232, 198, 0.28)';
    ctx.strokeStyle = '#f2dca0';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.ellipse(0, -44, 18, 46, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  ctx.fillStyle = '#c8bca6';
  ctx.font = '12px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('CEDRUS DEODARA & BRAHMAKAMAL BOTANICAL PLATE · PLATE VI', 44, h - 32);
}
