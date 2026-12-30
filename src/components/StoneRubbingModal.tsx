import React, { useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, Sparkles, Volume2, VolumeX, X } from 'lucide-react';
import { UI_COPY } from '../data/translations';
import { Language } from '../data/types';
import { isSpeechSupported, speakBilingual, stopSpeech } from '../game/PhotoAndVoice';

interface StoneRubbingModalProps {
  language: Language;
  onComplete: () => void;
  onClose: () => void;
}

const CANVAS_W = 560;
const CANVAS_H = 340;
const GRID_COLS = 18;
const GRID_ROWS = 11;

/**
 * Draws the hidden carved North Indian Nagara relief motif onto an offscreen canvas.
 * Pure procedural geometric art inspired by Himalayan stone craft (artistic approximation).
 */
function createReliefCanvas(): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = CANVAS_W;
  c.height = CANVAS_H;
  const ctx = c.getContext('2d')!;

  // Charcoal-rubbed parchment base
  ctx.fillStyle = '#36302a';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

  // Fine mineral grain
  for (let i = 0; i < 1600; i++) {
    const gx = (i * 73) % CANVAS_W;
    const gy = (i * 137) % CANVAS_H;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(235, 220, 194, 0.09)' : 'rgba(18, 15, 12, 0.16)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  // Carved double border frame (appears bright where stone stands raised)
  ctx.strokeStyle = '#efe3cc';
  ctx.lineWidth = 4;
  ctx.strokeRect(22, 20, CANVAS_W - 44, CANVAS_H - 40);
  ctx.lineWidth = 1.6;
  ctx.strokeRect(32, 30, CANVAS_W - 64, CANVAS_H - 60);

  // Corner lotus rosettes
  const corners = [
    [52, 50],
    [CANVAS_W - 52, 50],
    [52, CANVAS_H - 50],
    [CANVAS_W - 52, CANVAS_H - 50],
  ];
  for (const [cx, cy] of corners) {
    ctx.strokeStyle = '#e5d4b6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 11, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Center-left: Nagara Shikhara & Amalaka architectural elevation relief
  ctx.save();
  ctx.translate(162, 174);
  ctx.strokeStyle = '#f3e8d2';
  ctx.lineWidth = 2.6;
  // Base plinth
  ctx.strokeRect(-62, 64, 124, 18);
  ctx.strokeRect(-50, 12, 100, 52);
  // Sanctum doorway arch
  ctx.beginPath();
  ctx.moveTo(-16, 64);
  ctx.lineTo(-16, 30);
  ctx.quadraticCurveTo(0, 16, 16, 30);
  ctx.lineTo(16, 64);
  ctx.stroke();
  // Stacked horizontal stone shikhara tiers
  for (let t = 0; t < 6; t++) {
    const w = 96 - t * 11;
    const y = -2 - t * 13;
    ctx.strokeRect(-w * 0.5, y, w, 10);
  }
  // Ribbed Amalaka crown & Kalasha
  ctx.beginPath();
  ctx.ellipse(0, -84, 22, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -98, 6, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Center-right: 8-Petal Carved Himalayan Lotus Medallion + Epigraphic bands
  ctx.save();
  ctx.translate(390, 134);
  ctx.strokeStyle = '#f3e8d2';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.arc(0, 0, 60, 0, Math.PI * 2);
  ctx.stroke();
  for (let p = 0; p < 8; p++) {
    ctx.save();
    ctx.rotate((p / 8) * Math.PI * 2);
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.quadraticCurveTo(14, -34, 0, -56);
    ctx.quadraticCurveTo(-14, -34, 0, -14);
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Stylized Devanagari-inspired carved heritage band (conservative fact label)
  ctx.fillStyle = '#f5ead6';
  ctx.textAlign = 'center';
  ctx.font = '600 17px Georgia, "Noto Sans Devanagari", serif';
  ctx.fillText('NAGARA SHIKHARA · c. 7TH–13TH CE', 390, 232);
  ctx.font = '500 15px "Noto Sans Devanagari", Georgia, serif';
  ctx.fillText('नागर शैली पाषाण शिल्प · जटागंगा घाटी', 390, 260);

  return c;
}

export const StoneRubbingModal: React.FC<StoneRubbingModalProps> = ({
  language,
  onComplete,
  onClose,
}) => {
  const copy = UI_COPY[language];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const reliefRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef<boolean>(false);
  const cellsRef = useRef<Set<number>>(new Set());
  const completedRef = useRef<boolean>(false);

  const [revealPct, setRevealPct] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const speechAvailable = isSpeechSupported();

  const initParchment = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    // Warm unrubbed handmade Himalayan lokta parchment
    const grad = ctx.createLinearGradient(0, 0, CANVAS_W, CANVAS_H);
    grad.addColorStop(0, '#e8dcc4');
    grad.addColorStop(0.5, '#dfd0b3');
    grad.addColorStop(1, '#d6c4a4');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    // Subtle paper fiber lines
    ctx.strokeStyle = 'rgba(130, 108, 78, 0.14)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 48; i++) {
      const y = (i * 29) % CANVAS_H;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(CANVAS_W, y + ((i % 3) - 1) * 14);
      ctx.stroke();
    }

    // Gentle centered watermark hint
    ctx.fillStyle = 'rgba(92, 74, 52, 0.35)';
    ctx.textAlign = 'center';
    ctx.font = '500 16px Georgia, "Noto Sans Devanagari", serif';
    ctx.fillText(
      language === 'hi'
        ? 'कोयला/गेरू से उभारने हेतु यहाँ ड्रैग करें'
        : 'Drag across the parchment to rub charcoal over the stone relief',
      CANVAS_W * 0.5,
      CANVAS_H * 0.5
    );

    cellsRef.current.clear();
    setRevealPct(0);
    setRevealed(false);
  };

  useEffect(() => {
    reliefRef.current = createReliefCanvas();
    initParchment();
    return () => {
      stopSpeech();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rubAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    const relief = reliefRef.current;
    if (!canvas || !relief) return;
    const rect = canvas.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * CANVAS_W;
    const y = ((clientY - rect.top) / rect.height) * CANVAS_H;

    const ctx = canvas.getContext('2d')!;
    const brushR = 30;

    // Stamp circular soft charcoal rubbing from the hidden relief canvas
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, brushR, 0, Math.PI * 2);
    ctx.clip();
    ctx.globalAlpha = 0.72;
    ctx.drawImage(relief, 0, 0);
    ctx.restore();

    // Track coverage grid cells
    const cMin = Math.max(0, Math.floor(((x - brushR) / CANVAS_W) * GRID_COLS));
    const cMax = Math.min(GRID_COLS - 1, Math.floor(((x + brushR) / CANVAS_W) * GRID_COLS));
    const rMin = Math.max(0, Math.floor(((y - brushR) / CANVAS_H) * GRID_ROWS));
    const rMax = Math.min(GRID_ROWS - 1, Math.floor(((y + brushR) / CANVAS_H) * GRID_ROWS));
    for (let r = rMin; r <= rMax; r++) {
      for (let c = cMin; c <= cMax; c++) {
        cellsRef.current.add(r * GRID_COLS + c);
      }
    }

    const pct = Math.min(
      100,
      Math.round((cellsRef.current.size / (GRID_COLS * GRID_ROWS)) * 100)
    );
    setRevealPct(pct);

    if (pct >= 72 && !completedRef.current) {
      completedRef.current = true;
      setRevealed(true);
      onComplete();
    }
  };

  const handleRevealFull = () => {
    const canvas = canvasRef.current;
    const relief = reliefRef.current;
    if (!canvas || !relief) return;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(relief, 0, 0);
    setRevealPct(100);
    setRevealed(true);
    if (!completedRef.current) {
      completedRef.current = true;
      onComplete();
    }
  };

  const historicalFact =
    language === 'hi'
      ? 'जागेश्वर मंदिर समूह के पाषाण शिल्प में उत्तर भारतीय नागर शैली के स्तरीय शिखर, आमलक मुकुट, कमल पदक और प्राचीन शिलालेख मिलते हैं। लगभग 7वीं से 13वीं शताब्दी ईस्वी के मध्य निर्मित इस ASI संरक्षित समूह के ऐतिहासिक विवरण आधिकारिक अभिलेखों से सत्यापित किए जाने चाहिए।'
      : 'Stone reliefs across the Jageshwar temple group feature North Indian Nagara shikhara elevations, ribbed amalaka crowns, lotus medallions, and weathered epigraphic panels spanning roughly the 7th to 13th century CE. Historical inscriptions should always be verified against official Archaeological Survey of India (ASI) records.';

  const handleToggleVoice = () => {
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
    } else {
      speakBilingual(historicalFact, language, setSpeaking);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="rubbing-modal-title"
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="modal-card modal-card-large">
        <div className="modal-header">
          <div>
            <p className="modal-kicker">
              <span>{language === 'hi' ? 'पाषाण शिल्प अध्ययन' : 'Ancient Relief Parchment Study'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{revealPct}%</span>
            </p>
            <h2 id="rubbing-modal-title" className="modal-title">
              {copy.rubbingTitle}
            </h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={() => {
              stopSpeech();
              onClose();
            }}
            aria-label={copy.close}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body modal-scroll">
          <div className="activity-canvas-frame">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="rubbing-canvas"
              onPointerDown={(e) => {
                e.stopPropagation();
                e.currentTarget.setPointerCapture(e.pointerId);
                drawingRef.current = true;
                rubAt(e.clientX, e.clientY);
              }}
              onPointerMove={(e) => {
                if (!drawingRef.current) return;
                e.stopPropagation();
                rubAt(e.clientX, e.clientY);
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                drawingRef.current = false;
              }}
              onPointerCancel={() => {
                drawingRef.current = false;
              }}
            />
          </div>

          {revealed ? (
            <div className="rubbing-fact-box">
              <div className="rubbing-fact-head">
                <strong>
                  {language === 'hi'
                    ? 'उजागर पाषाण शिल्प विवरण'
                    : 'Carved Stone Relief Revealed'}
                </strong>
                {speechAvailable && (
                  <button
                    type="button"
                    className={`btn-secondary ${speaking ? 'is-speaking' : ''}`}
                    onClick={handleToggleVoice}
                  >
                    {speaking ? <VolumeX size={14} /> : <Volume2 size={14} />}
                    <span>{speaking ? copy.stopListeningButton : copy.listenButton}</span>
                  </button>
                )}
              </div>
              <p className="modal-body-text">{historicalFact}</p>
              <p className="footer-muted">{copy.approximationNotice}</p>
            </div>
          ) : (
            <p className="activity-status-text">
              {language === 'hi'
                ? 'प्रायोगिक चर्मपत्र पर अपनी उंगली या माउस घुमाएँ ताकि प्राचीन नागर शैली की नक्काशी उभर आए (72% पर इतिहास विवरण खुलेगा)।'
                : 'Drag your mouse or finger gently across the parchment to reveal the carved Nagara relief and historical note (unlocks at 72%).'}
            </p>
          )}
        </div>

        <div className="modal-footer modal-footer-split">
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              completedRef.current = false;
              initParchment();
            }}
          >
            <RotateCcw size={15} />
            <span>{language === 'hi' ? 'नया कागज़' : 'Fresh Sheet'}</span>
          </button>

          <div className="modal-footer-actions">
            {!revealed && revealPct >= 35 && (
              <button type="button" className="btn-secondary" onClick={handleRevealFull}>
                <Sparkles size={15} />
                <span>{language === 'hi' ? 'पूर्ण छाप उभारें' : 'Reveal Full Print'}</span>
              </button>
            )}
            <button
              type="button"
              className="btn-primary"
              onClick={() => {
                stopSpeech();
                onClose();
              }}
            >
              {revealed && <Check size={15} />}
              <span>{copy.continueExploring}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
