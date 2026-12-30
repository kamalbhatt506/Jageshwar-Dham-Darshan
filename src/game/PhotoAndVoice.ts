import { Language, PhotoFilterId, SavedProgress } from '../data/types';

/**
 * Bilingual Web Speech API voice narration helper with calm pacing and clean cancellation.
 */
export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function stopSpeech(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore browser speech errors
  }
}

export function speakBilingual(
  text: string,
  lang: Language,
  onStateChange?: (speaking: boolean) => void
): void {
  if (!isSpeechSupported()) {
    onStateChange?.(false);
    return;
  }

  stopSpeech();

  try {
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = lang === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.lang = targetLang;
    utterance.rate = lang === 'hi' ? 0.92 : 0.94;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    const exactVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith(lang === 'hi' ? 'hi' : 'en-in')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(lang === 'hi' ? 'hi' : 'en'));
    if (exactVoice) {
      utterance.voice = exactVoice;
    }

    utterance.onstart = () => onStateChange?.(true);
    utterance.onend = () => onStateChange?.(false);
    utterance.onerror = () => onStateChange?.(false);

    window.speechSynthesis.speak(utterance);
  } catch {
    onStateChange?.(false);
  }
}

/**
 * Snapmatic-style procedural postcard framer:
 * Takes a raw WebGL canvas snapshot and composites an ornate golden double frame
 * with bilingual Jageshwar Dham Virtual Darshan caption.
 */
export function composePostcardFromCanvas(
  sourceCanvas: HTMLCanvasElement,
  filter: PhotoFilterId = 'natural'
): string {
  const outW = 1280;
  const outH = 820;
  const pad = 28;
  const footerH = 98;
  const photoW = outW - pad * 2;
  const photoH = outH - pad * 2 - footerH;

  const canvas = document.createElement('canvas');
  canvas.width = outW;
  canvas.height = outH;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#151310';
  ctx.fillRect(0, 0, outW, outH);

  const srcW = sourceCanvas.width || 1;
  const srcH = sourceCanvas.height || 1;
  const srcRatio = srcW / srcH;
  const dstRatio = photoW / photoH;

  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;
  if (srcRatio > dstRatio) {
    sw = srcH * dstRatio;
    sx = (srcW - sw) * 0.5;
  } else {
    sh = srcW / dstRatio;
    sy = (srcH - sh) * 0.5;
  }

  ctx.save();
  ctx.beginPath();
  ctx.rect(pad, pad, photoW, photoH);
  ctx.clip();

  // Apply clean per-mood Canvas color grading filter before drawing WebGL frame
  if (filter === 'golden-dawn') {
    ctx.filter = 'contrast(1.06) saturate(1.18) brightness(1.04) sepia(0.16)';
  } else if (filter === 'himalayan-mist') {
    ctx.filter = 'contrast(0.95) saturate(0.86) brightness(1.06)';
  } else if (filter === 'classic-warmth') {
    ctx.filter = 'contrast(1.09) saturate(0.92) sepia(0.32) brightness(0.99)';
  } else {
    ctx.filter = 'none';
  }
  ctx.drawImage(sourceCanvas, sx, sy, sw, sh, pad, pad, photoW, photoH);
  ctx.filter = 'none';

  // Cross-browser atmospheric tint & soft light-wash overlays for each mood preset
  if (filter === 'golden-dawn') {
    const dawnGlow = ctx.createRadialGradient(
      pad + photoW * 0.78,
      pad + photoH * 0.16,
      30,
      pad + photoW * 0.78,
      pad + photoH * 0.25,
      photoW * 0.85
    );
    dawnGlow.addColorStop(0, 'rgba(255, 206, 118, 0.28)');
    dawnGlow.addColorStop(0.5, 'rgba(244, 156, 72, 0.12)');
    dawnGlow.addColorStop(1, 'rgba(218, 124, 52, 0.04)');
    ctx.fillStyle = dawnGlow;
    ctx.fillRect(pad, pad, photoW, photoH);
  } else if (filter === 'himalayan-mist') {
    const mistGrad = ctx.createLinearGradient(0, pad, 0, pad + photoH);
    mistGrad.addColorStop(0, 'rgba(204, 224, 240, 0.24)');
    mistGrad.addColorStop(0.45, 'rgba(176, 206, 226, 0.12)');
    mistGrad.addColorStop(1, 'rgba(132, 168, 196, 0.08)');
    ctx.fillStyle = mistGrad;
    ctx.fillRect(pad, pad, photoW, photoH);
  } else if (filter === 'classic-warmth') {
    ctx.fillStyle = 'rgba(168, 112, 48, 0.14)';
    ctx.fillRect(pad, pad, photoW, photoH);
    const warmVig = ctx.createRadialGradient(
      pad + photoW * 0.5,
      pad + photoH * 0.48,
      photoW * 0.25,
      pad + photoW * 0.5,
      pad + photoH * 0.5,
      photoW * 0.72
    );
    warmVig.addColorStop(0, 'rgba(30, 18, 8, 0)');
    warmVig.addColorStop(1, 'rgba(28, 17, 8, 0.34)');
    ctx.fillStyle = warmVig;
    ctx.fillRect(pad, pad, photoW, photoH);
  }

  const vig = ctx.createLinearGradient(0, pad + photoH - 90, 0, pad + photoH);
  vig.addColorStop(0, 'rgba(21, 19, 16, 0)');
  vig.addColorStop(1, 'rgba(21, 19, 16, 0.55)');
  ctx.fillStyle = vig;
  ctx.fillRect(pad, pad + photoH - 90, photoW, 90);
  ctx.restore();

  ctx.strokeStyle = '#d9a45b';
  ctx.lineWidth = 3;
  ctx.strokeRect(12, 12, outW - 24, outH - 24);

  ctx.strokeStyle = 'rgba(235, 192, 111, 0.45)';
  ctx.lineWidth = 1.25;
  ctx.strokeRect(20, 20, outW - 40, outH - 40);

  ctx.strokeStyle = 'rgba(235, 192, 111, 0.65)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(pad, pad, photoW, photoH);

  const cornerLen = 18;
  ctx.strokeStyle = '#ebc06f';
  ctx.lineWidth = 2.5;
  const corners: Array<[number, number, number, number]> = [
    [12, 12, 1, 1],
    [outW - 12, 12, -1, 1],
    [12, outH - 12, 1, -1],
    [outW - 12, outH - 12, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * cornerLen);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * cornerLen, cy);
    ctx.stroke();
  }

  const captionY = pad + photoH + 40;
  ctx.fillStyle = '#f5eee0';
  ctx.textAlign = 'center';
  ctx.font = '600 26px Georgia, "Noto Sans Devanagari", serif';
  ctx.fillText('Jageshwar Dham Virtual Darshan  •  Almora, Uttarakhand', outW * 0.5, captionY);

  ctx.fillStyle = '#ebc06f';
  ctx.font = '500 17px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
  ctx.fillText(
    'जागेश्वर धाम वर्चुअल दर्शन · अल्मोड़ा, उत्तराखंड  ·  Procedural Artistic Tribute',
    outW * 0.5,
    captionY + 32
  );

  return canvas.toDataURL('image/png');
}

/**
 * Generates a raw crisp snapshot DataURL from the WebGL canvas (used inside Certificates).
 */
export function captureRawSnapshotFromCanvas(sourceCanvas: HTMLCanvasElement): string {
  const w = 960;
  const h = 540;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const srcW = sourceCanvas.width || 1;
  const srcH = sourceCanvas.height || 1;
  const srcRatio = srcW / srcH;
  const dstRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;
  if (srcRatio > dstRatio) {
    sw = srcH * dstRatio;
    sx = (srcW - sw) * 0.5;
  } else {
    sh = srcW / dstRatio;
    sy = (srcH - sh) * 0.5;
  }
  ctx.drawImage(sourceCanvas, sx, sy, sw, sh, 0, 0, w, h);
  return canvas.toDataURL('image/png');
}

export interface CertificateOptions {
  pilgrimName: string;
  progress: SavedProgress;
  totalDiscoveries: number;
  totalCollectibles: number;
  snapshotDataUrl: string | null;
}

/**
 * Generates a high-resolution (1600x1120) PNG Personalized Darshan Certificate & Greeting Card
 * featuring the user's name, 3D snapshot, completion badges, and bilingual blessing text.
 */
export function composeDarshanCertificatePng(opts: CertificateOptions): Promise<string> {
  return new Promise((resolve) => {
    const outW = 1600;
    const outH = 1120;
    const canvas = document.createElement('canvas');
    canvas.width = outW;
    canvas.height = outH;
    const ctx = canvas.getContext('2d')!;

    const drawAll = (img: HTMLImageElement | null) => {
      // Rich warm obsidian & deep bronze radial parchment gradient
      const bg = ctx.createRadialGradient(outW * 0.5, outH * 0.35, 80, outW * 0.5, outH * 0.5, 980);
      bg.addColorStop(0, '#221d16');
      bg.addColorStop(1, '#12100d');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, outW, outH);

      // Subtle procedural geometric mandala watermark ring at top center
      ctx.save();
      ctx.translate(outW * 0.5, 118);
      ctx.strokeStyle = 'rgba(235, 192, 111, 0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 62, 0, Math.PI * 2);
      ctx.stroke();
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 42, Math.sin(a) * 42);
        ctx.lineTo(Math.cos(a) * 62, Math.sin(a) * 62);
        ctx.stroke();
      }
      ctx.restore();

      // Ornate double frame & corner filigree
      ctx.strokeStyle = '#d9a45b';
      ctx.lineWidth = 4;
      ctx.strokeRect(24, 24, outW - 48, outH - 48);

      ctx.strokeStyle = 'rgba(235, 192, 111, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(38, 38, outW - 76, outH - 76);

      const cLen = 30;
      ctx.strokeStyle = '#f1cb7d';
      ctx.lineWidth = 3;
      const corners: Array<[number, number, number, number]> = [
        [24, 24, 1, 1],
        [outW - 24, 24, -1, 1],
        [24, outH - 24, 1, -1],
        [outW - 24, outH - 24, -1, -1],
      ];
      for (const [cx, cy, dx, dy] of corners) {
        ctx.beginPath();
        ctx.moveTo(cx, cy + dy * cLen);
        ctx.lineTo(cx, cy);
        ctx.lineTo(cx + dx * cLen, cy);
        ctx.stroke();
      }

      // Header Typography
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ebc06f';
      ctx.font = '600 18px "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif';
      ctx.fillText(
        'ALMORA DISTRICT, UTTARAKHAND  ·  HIMALAYAN DEODAR VALLEY',
        outW * 0.5,
        92
      );

      ctx.fillStyle = '#f7f0e2';
      ctx.font = '600 42px Georgia, "Noto Sans Devanagari", serif';
      ctx.fillText('Virtual Darshan & Heritage Explorer Certificate', outW * 0.5, 146);

      ctx.fillStyle = '#d9a45b';
      ctx.font = '500 22px "Noto Sans Devanagari", Georgia, serif';
      ctx.fillText('जागेश्वर धाम वर्चुअल दर्शन एवं विरासत प्रमाण-पत्र', outW * 0.5, 184);

      // Hairline divider
      ctx.strokeStyle = 'rgba(235, 192, 111, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(220, 208);
      ctx.lineTo(outW - 220, 208);
      ctx.stroke();

      // Left column: 3D Snapshot Frame
      const snapX = 82;
      const snapY = 246;
      const snapW = 730;
      const snapH = 445;

      ctx.fillStyle = '#181511';
      ctx.fillRect(snapX, snapY, snapW, snapH);
      if (img) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(snapX, snapY, snapW, snapH);
        ctx.clip();
        const ir = img.width / (img.height || 1);
        const tr = snapW / snapH;
        let sx = 0;
        let sy = 0;
        let sw = img.width;
        let sh = img.height;
        if (ir > tr) {
          sw = img.height * tr;
          sx = (img.width - sw) * 0.5;
        } else {
          sh = img.width / tr;
          sy = (img.height - sh) * 0.5;
        }
        ctx.drawImage(img, sx, sy, sw, sh, snapX, snapY, snapW, snapH);
        ctx.restore();
      } else {
        // Stylized Nagara Shikhara silhouette fallback if no snapshot yet
        ctx.fillStyle = '#252019';
        ctx.fillRect(snapX, snapY, snapW, snapH);
        ctx.strokeStyle = '#ebc06f';
        ctx.lineWidth = 2.5;
        const cx = snapX + snapW * 0.5;
        const cy = snapY + snapH * 0.5 + 30;
        ctx.beginPath();
        ctx.moveTo(cx - 90, cy + 90);
        ctx.lineTo(cx - 65, cy - 60);
        ctx.lineTo(cx - 28, cy - 125);
        ctx.lineTo(cx + 28, cy - 125);
        ctx.lineTo(cx + 65, cy - 60);
        ctx.lineTo(cx + 90, cy + 90);
        ctx.closePath();
        ctx.stroke();
      }

      ctx.strokeStyle = '#d9a45b';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(snapX, snapY, snapW, snapH);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#b9ae9a';
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        'Procedural 3D Artistic Tribute · Jageshwar Valley',
        snapX + snapW * 0.5,
        snapY + snapH + 28
      );

      // Right column: Pilgrim Name & Earned Badges
      const rx = 860;
      const rw = 658;
      ctx.textAlign = 'left';

      ctx.fillStyle = '#b9ae9a';
      ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('PRESENTED WITH PEACEFUL RESPECT TO', rx, 276);

      const displayName = opts.pilgrimName.trim() || 'Pilgrim Explorer / श्रद्धालु यात्री';
      ctx.fillStyle = '#fff7e6';
      ctx.font = '600 38px Georgia, "Noto Sans Devanagari", serif';
      ctx.fillText(displayName, rx, 326, rw);

      ctx.strokeStyle = 'rgba(235, 192, 111, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(rx, 344);
      ctx.lineTo(rx + rw, 344);
      ctx.stroke();

      ctx.fillStyle = '#d8cebb';
      ctx.font = '400 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        'For exploring the Himalayan deodar temple valley, stone',
        rx,
        382
      );
      ctx.fillText(
        'Nagara shrines, and peaceful heritage traditions.',
        rx,
        408
      );

      // Earned Heritage Badges Grid (2 columns x 4 rows)
      const badges: Array<{ label: string; earned: boolean }> = [
        {
          label: `Discoveries: ${opts.progress.discoveredIds.length}/${opts.totalDiscoveries}`,
          earned: opts.progress.discoveredIds.length >= opts.totalDiscoveries,
        },
        {
          label: `Offerings: ${opts.progress.collectedIds.length}/${opts.totalCollectibles}`,
          earned: opts.progress.collectedIds.length >= opts.totalCollectibles,
        },
        {
          label: `Heritage Quiz: ${opts.progress.quiz.bestScore}/6`,
          earned: opts.progress.quiz.bestScore >= 4,
        },
        {
          label: 'Clockwise Parikrama',
          earned: opts.progress.parikramaCompleted,
        },
        {
          label: 'Sanctum Aarti',
          earned: opts.progress.aartiPerformed,
        },
        {
          label: 'Jataganga Cairn',
          earned: opts.progress.cairnCompleted,
        },
        {
          label: 'Stone Relief Rubbing',
          earned: opts.progress.rubbingCompleted,
        },
        {
          label: `Riddle Trail: ${opts.progress.riddleStep}/5`,
          earned: opts.progress.riddleStep >= 5,
        },
      ];

      ctx.fillStyle = '#ebc06f';
      ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('DARSHAN MILESTONES & BADGES', rx, 456);

      const colW = 318;
      const rowH = 54;
      badges.forEach((b, i) => {
        const col = i % 2;
        const row = Math.floor(i / 2);
        const bx = rx + col * (colW + 18);
        const by = 472 + row * (rowH + 10);

        ctx.fillStyle = b.earned ? 'rgba(78, 140, 103, 0.22)' : 'rgba(255, 255, 255, 0.04)';
        ctx.fillRect(bx, by, colW, rowH);
        ctx.strokeStyle = b.earned ? 'rgba(121, 204, 149, 0.65)' : 'rgba(218, 186, 134, 0.2)';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(bx, by, colW, rowH);

        ctx.fillStyle = b.earned ? '#8be0a7' : '#857b6b';
        ctx.font = '700 17px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(b.earned ? '✓' : '·', bx + 16, by + 33);

        ctx.fillStyle = b.earned ? '#f5efe2' : '#9c9180';
        ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(b.label, bx + 40, by + 33);
      });

      // Bottom Bilingual Blessing & Date Footer
      ctx.strokeStyle = 'rgba(235, 192, 111, 0.3)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(82, 804);
      ctx.lineTo(outW - 82, 804);
      ctx.stroke();

      ctx.textAlign = 'center';
      ctx.fillStyle = '#f5e7c9';
      ctx.font = '500 24px Georgia, "Noto Sans Devanagari", serif';
      ctx.fillText(
        '“May the stillness of the Himalayan deodars and flowing Jataganga bring peace to your path.”',
        outW * 0.5,
        862
      );

      ctx.fillStyle = '#ebc06f';
      ctx.font = '500 22px "Noto Sans Devanagari", Georgia, serif';
      ctx.fillText(
        '“हिमालयी देवदार की शांति और पावन जटागंगा की निर्मल धारा आपके जीवन पथ को मंगलमय बनाए।”',
        outW * 0.5,
        908
      );

      const dateStr = new Date().toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
      ctx.fillStyle = '#a89d8a';
      ctx.font = '500 16px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        `Issued on ${dateStr}  ·  Jageshwar Dham Virtual Darshan  ·  Historical notes should be verified against official ASI records`,
        outW * 0.5,
        998
      );

      ctx.fillStyle = '#8b8171';
      ctx.font = '400 14px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        '100% Procedural Artistic Experience · Non-Commercial Cultural Tribute',
        outW * 0.5,
        1032
      );

      resolve(canvas.toDataURL('image/png'));
    };

    if (opts.snapshotDataUrl) {
      const img = new Image();
      img.onload = () => drawAll(img);
      img.onerror = () => drawAll(null);
      img.src = opts.snapshotDataUrl;
    } else {
      drawAll(null);
    }
  });
}

export function downloadDataUrlPng(dataUrl: string, filename = 'jageshwar-dham-postcard.png'): void {
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
