import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { UI_COPY } from '../data/translations';
import { Language } from '../data/types';

interface CairnGameModalProps {
  language: Language;
  alreadyCompleted: boolean;
  onStonePlace: (balanced: boolean) => void;
  onComplete: () => void;
  onClose: () => void;
}

interface PlacedStone {
  x: number;
  y: number;
  rx: number;
  ry: number;
  shade: string;
  highlight: string;
}

const STONE_SPECS = [
  { rx: 64, ry: 20, shade: '#6f6c66', highlight: '#99948b', speed: 1.55 },
  { rx: 53, ry: 18, shade: '#7c7870', highlight: '#a5a096', speed: 1.85 },
  { rx: 43, ry: 16, shade: '#686a6d', highlight: '#93979c', speed: 2.15 },
  { rx: 34, ry: 14, shade: '#877f74', highlight: '#b3aa9c', speed: 2.4 },
  { rx: 25, ry: 12, shade: '#998f82', highlight: '#c7bdb0', speed: 2.65 },
];

const CANVAS_W = 560;
const CANVAS_H = 360;
const BASE_Y = 304;

export const CairnGameModal: React.FC<CairnGameModalProps> = ({
  language,
  alreadyCompleted,
  onStonePlace,
  onComplete,
  onClose,
}) => {
  const copy = UI_COPY[language];
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [stackedCount, setStackedCount] = useState(0);
  const [statusMsg, setStatusMsg] = useState<'ready' | 'good' | 'slipped' | 'done'>('ready');

  const stateRef = useRef<{
    placed: PlacedStone[];
    activeIdx: number;
    phase: number;
    dropping: boolean;
    dropX: number;
    dropY: number;
    dropVy: number;
    slipStone: { x: number; y: number; vx: number; vy: number; rx: number; ry: number; shade: string } | null;
    done: boolean;
  }>({
    placed: [],
    activeIdx: 0,
    phase: 0,
    dropping: false,
    dropX: CANVAS_W * 0.5,
    dropY: 64,
    dropVy: 0,
    slipStone: null,
    done: false,
  });

  const handleReset = useCallback(() => {
    stateRef.current = {
      placed: [],
      activeIdx: 0,
      phase: 0,
      dropping: false,
      dropX: CANVAS_W * 0.5,
      dropY: 64,
      dropVy: 0,
      slipStone: null,
      done: false,
    };
    setStackedCount(0);
    setStatusMsg('ready');
  }, []);

  const triggerDrop = useCallback(() => {
    const st = stateRef.current;
    if (st.done || st.dropping || st.activeIdx >= STONE_SPECS.length) return;
    const spec = STONE_SPECS[st.activeIdx];
    const swingAmp = 148 - st.activeIdx * 8;
    st.dropX = CANVAS_W * 0.5 + Math.sin(st.phase) * swingAmp;
    st.dropY = 66;
    st.dropVy = 0;
    st.dropping = true;
    void spec;
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        triggerDrop();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [triggerDrop]);

  useEffect(() => {
    let rafId = 0;
    let lastTime = performance.now();

    const drawSmoothStone = (
      ctx: CanvasRenderingContext2D,
      x: number,
      y: number,
      rx: number,
      ry: number,
      shade: string,
      highlight: string
    ) => {
      ctx.save();
      const grad = ctx.createRadialGradient(x - rx * 0.25, y - ry * 0.35, 3, x, y, rx * 1.1);
      grad.addColorStop(0, highlight);
      grad.addColorStop(1, shade);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(20, 18, 15, 0.55)';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    };

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const st = stateRef.current;
      const spec = STONE_SPECS[Math.min(st.activeIdx, STONE_SPECS.length - 1)];

      if (!st.done && !st.dropping) {
        st.phase += dt * spec.speed;
      }

      // Compute landing target height & center
      const prev = st.placed.length > 0 ? st.placed[st.placed.length - 1] : null;
      const targetCenterX = prev ? prev.x : CANVAS_W * 0.5;
      const targetY = prev ? prev.y - prev.ry - spec.ry * 0.84 : BASE_Y - spec.ry * 0.85;

      if (st.dropping) {
        st.dropVy += 920 * dt;
        st.dropY += st.dropVy * dt;
        if (st.dropY >= targetY) {
          st.dropping = false;
          const tolerance = prev ? prev.rx * 0.72 + spec.rx * 0.16 : 82;
          const offset = Math.abs(st.dropX - targetCenterX);

          if (offset <= tolerance) {
            st.placed.push({
              x: st.dropX,
              y: targetY,
              rx: spec.rx,
              ry: spec.ry,
              shade: spec.shade,
              highlight: spec.highlight,
            });
            st.activeIdx += 1;
            setStackedCount(st.placed.length);
            onStonePlace(true);
            if (st.placed.length >= STONE_SPECS.length) {
              st.done = true;
              setStatusMsg('done');
              onComplete();
            } else {
              setStatusMsg('good');
            }
          } else {
            // Gently slip aside so player can retry this stone peacefully
            const dir = st.dropX >= targetCenterX ? 1 : -1;
            st.slipStone = {
              x: st.dropX,
              y: targetY,
              vx: dir * 135,
              vy: -55,
              rx: spec.rx,
              ry: spec.ry,
              shade: spec.shade,
            };
            onStonePlace(false);
            setStatusMsg('slipped');
          }
        }
      }

      if (st.slipStone) {
        st.slipStone.vy += 680 * dt;
        st.slipStone.x += st.slipStone.vx * dt;
        st.slipStone.y += st.slipStone.vy * dt;
        if (st.slipStone.y > CANVAS_H + 50) {
          st.slipStone = null;
        }
      }

      // Render Canvas
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        // Serene Himalayan valley sky & Jataganga stream backdrop
        const bg = ctx.createLinearGradient(0, 0, 0, CANVAS_H);
        bg.addColorStop(0, '#192623');
        bg.addColorStop(0.62, '#213638');
        bg.addColorStop(1, '#182b33');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

        // Soft animated river ripples
        ctx.strokeStyle = 'rgba(148, 214, 224, 0.22)';
        ctx.lineWidth = 1.4;
        for (let r = 0; r < 5; r++) {
          const ry = 264 + r * 20;
          const shift = ((now * 0.028 * (r % 2 === 0 ? 1 : 0.7) + r * 65) % (CANVAS_W + 140)) - 70;
          ctx.beginPath();
          ctx.moveTo(shift, ry);
          ctx.quadraticCurveTo(shift + 38, ry - 4, shift + 76, ry);
          ctx.stroke();
        }

        // Riverbank flat foundation boulder
        drawSmoothStone(ctx, CANVAS_W * 0.5, BASE_Y + 26, 128, 30, '#494742', '#6e6a62');

        // Subtle vertical alignment guide line
        if (!st.done) {
          ctx.save();
          ctx.setLineDash([4, 5]);
          ctx.strokeStyle = 'rgba(235, 192, 111, 0.24)';
          ctx.beginPath();
          ctx.moveTo(targetCenterX, 92);
          ctx.lineTo(targetCenterX, targetY);
          ctx.stroke();
          ctx.restore();
        }

        // Placed Cairn Stones
        for (const s of st.placed) {
          drawSmoothStone(ctx, s.x, s.y, s.rx, s.ry, s.shade, s.highlight);
        }

        // Slipping stone animation (if any)
        if (st.slipStone) {
          drawSmoothStone(
            ctx,
            st.slipStone.x,
            st.slipStone.y,
            st.slipStone.rx,
            st.slipStone.ry,
            st.slipStone.shade,
            '#9c968d'
          );
        }

        // Active swinging or dropping stone
        if (!st.done && st.activeIdx < STONE_SPECS.length) {
          const swingAmp = 148 - st.activeIdx * 8;
          const drawX = st.dropping
            ? st.dropX
            : CANVAS_W * 0.5 + Math.sin(st.phase) * swingAmp;
          const drawY = st.dropping ? st.dropY : 66;
          drawSmoothStone(ctx, drawX, drawY, spec.rx, spec.ry, spec.shade, spec.highlight);
        }

        // Warm golden halo when all 5 stones balanced
        if (st.done) {
          const glow = ctx.createRadialGradient(
            CANVAS_W * 0.5,
            190,
            16,
            CANVAS_W * 0.5,
            190,
            160
          );
          glow.addColorStop(0, 'rgba(240, 200, 108, 0.28)');
          glow.addColorStop(1, 'rgba(240, 200, 108, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [onComplete, onStonePlace]);

  const statusText = (() => {
    if (statusMsg === 'done') {
      return language === 'hi'
        ? 'पाँचों जटागंगा पाषाण शांतिपूर्वक संतुलित हुए! नदी तट पर आपका स्तूप स्थापित हो गया है।'
        : 'All five Jataganga river stones balanced in harmony! Your stone cairn now stands on the riverbank.';
    }
    if (statusMsg === 'slipped') {
      return language === 'hi'
        ? 'पत्थर धीरे से किनारे फिसल गया — शांत मन से केंद्र के ऊपर पुनः रखें।'
        : 'The stone slipped gently aside — take a calm breath and release near center.';
    }
    if (statusMsg === 'good') {
      return language === 'hi'
        ? 'संतुलित! अगला पाषाण धीरे से रखें।'
        : 'Steady balance! Release the next smooth river stone.';
    }
    return language === 'hi'
      ? 'कैनवास पर टैप करें या Space दबाकर 5 नदी के पत्थरों को एक के ऊपर एक संतुलित करें।'
      : 'Tap the canvas, click Drop Stone, or press Space to stack 5 smooth river stones.';
  })();

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cairn-modal-title"
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="modal-card modal-card-large">
        <div className="modal-header">
          <div>
            <p className="modal-kicker">
              <span>{language === 'hi' ? 'जटागंगा तट गतिविधि' : 'Jataganga Riverbank Activity'}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {stackedCount}/{STONE_SPECS.length}{' '}
                {language === 'hi' ? 'पाषाण' : 'Stones'}
              </span>
            </p>
            <h2 id="cairn-modal-title" className="modal-title">
              {copy.cairnTitle}
            </h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label={copy.close}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <div className="activity-canvas-frame">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              className="cairn-canvas"
              onPointerDown={(e) => {
                e.stopPropagation();
                triggerDrop();
              }}
            />
          </div>

          <p className={`activity-status-text ${statusMsg === 'done' ? 'is-complete' : ''}`}>
            {statusText}
          </p>
          {alreadyCompleted && statusMsg !== 'done' && (
            <p className="footer-muted">
              {language === 'hi'
                ? 'आप पहले भी यह पाषाण संतुलन पूर्ण कर चुके हैं — शांति के लिए पुनः अभ्यास कर सकते हैं।'
                : 'Milestone already unlocked — enjoy stacking again anytime.'}
            </p>
          )}
        </div>

        <div className="modal-footer modal-footer-split">
          <button type="button" className="btn-secondary" onClick={handleReset}>
            <RotateCcw size={15} />
            <span>{language === 'hi' ? 'पुनः प्रारंभ' : 'Reset Stack'}</span>
          </button>

          <div className="modal-footer-actions">
            {statusMsg !== 'done' ? (
              <button type="button" className="btn-primary" onClick={triggerDrop}>
                <span>{language === 'hi' ? 'पत्थर रखें' : 'Place Stone'}</span>
              </button>
            ) : (
              <button type="button" className="btn-primary" onClick={onClose}>
                <Check size={15} />
                <span>{copy.continueExploring}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
