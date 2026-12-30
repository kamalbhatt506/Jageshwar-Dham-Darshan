import React from 'react';
import { Camera, Download, Mountain, Sparkles, User, X, ZoomIn } from 'lucide-react';
import { Language, PhotoFilterId } from '../data/types';
import { UI_COPY } from '../data/translations';
import { downloadDataUrlPng } from '../game/PhotoAndVoice';

interface PhotoPostcardModalProps {
  language: Language;
  imageDataUrl: string | null;
  filter: PhotoFilterId;
  zoom: number;
  selfieMode: boolean;
  onFilterChange: (filter: PhotoFilterId) => void;
  onZoomChange: (zoom: number) => void;
  onSelfieModeChange: (selfie: boolean) => void;
  onRetake: () => void;
  onClose: () => void;
}

const FILTER_OPTIONS: Array<{ id: PhotoFilterId; swatch: string }> = [
  { id: 'natural', swatch: '#b7c7b5' },
  { id: 'golden-dawn', swatch: '#f2b85b' },
  { id: 'himalayan-mist', swatch: '#9bc3dd' },
  { id: 'classic-warmth', swatch: '#c58b51' },
];

export const PhotoPostcardModal: React.FC<PhotoPostcardModalProps> = ({
  language,
  imageDataUrl,
  filter,
  zoom,
  selfieMode,
  onFilterChange,
  onZoomChange,
  onSelfieModeChange,
  onRetake,
  onClose,
}) => {
  const copy = UI_COPY[language];

  const stop = (e: React.SyntheticEvent) => {
    e.stopPropagation();
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="postcard-modal-title"
      onPointerDown={stop}
      onMouseDown={stop}
      onTouchStart={stop}
    >
      <div className="modal-card modal-card-large">
        <div className="modal-header">
          <div>
            <p className="modal-kicker">
              <span>{copy.photoModeLabel}</span>
              <span aria-hidden="true">·</span>
              <span>PNG</span>
            </p>
            <h2 id="postcard-modal-title" className="modal-title">
              {copy.postcardTitle}
            </h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={(e) => {
              e.stopPropagation();
              onClose();
            }}
            aria-label={copy.close}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          {imageDataUrl ? (
            <div className="postcard-preview-frame">
              <img
                src={imageDataUrl}
                alt={copy.postcardTitle}
                className="postcard-preview-img"
              />
            </div>
          ) : (
            <p className="discovery-prose">Unable to capture WebGL frame in this browser.</p>
          )}

          {/* Photo Mode Studio Controls: Camera Angle (Selfie/Scenic) + Optical Zoom + 4 Color Mood Presets */}
          <div className="photo-controls-panel" onPointerDown={stop}>
            <div className="photo-angle-row">
              <span className="photo-control-label">
                <Camera size={14} />
                <span>{copy.photoAngleLabel}</span>
              </span>
              <div
                className="photo-angle-chips"
                role="radiogroup"
                aria-label={copy.photoAngleLabel}
              >
                <button
                  type="button"
                  role="radio"
                  aria-checked={!selfieMode}
                  className={`photo-angle-btn ${!selfieMode ? 'is-selected' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelfieModeChange(false);
                  }}
                >
                  <Mountain size={14} />
                  <span>{copy.photoSelfieOff}</span>
                </button>
                <button
                  type="button"
                  role="radio"
                  aria-checked={selfieMode}
                  className={`photo-angle-btn ${selfieMode ? 'is-selected' : ''}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelfieModeChange(true);
                  }}
                >
                  <User size={14} />
                  <span>{copy.photoSelfieOn}</span>
                </button>
              </div>
            </div>

            <div className="photo-zoom-row">
              <label htmlFor="photo-zoom-slider" className="photo-control-label">
                <ZoomIn size={14} />
                <span>{copy.photoZoomLabel}</span>
              </label>
              <input
                id="photo-zoom-slider"
                type="range"
                min={1}
                max={2.2}
                step={0.05}
                value={zoom}
                onChange={(e) => {
                  e.stopPropagation();
                  onZoomChange(parseFloat(e.target.value));
                }}
                className="photo-zoom-slider"
              />
              <span className="photo-zoom-value tabular-nums">{zoom.toFixed(1)}×</span>
            </div>

            <div className="photo-filter-row">
              <span className="photo-control-label">
                <Sparkles size={14} />
                <span>{copy.photoFilterLabel}</span>
              </span>
              <div className="photo-filter-chips" role="radiogroup" aria-label={copy.photoFilterLabel}>
                {FILTER_OPTIONS.map((opt) => {
                  const active = filter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      className={`photo-filter-btn ${active ? 'is-selected' : ''}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onFilterChange(opt.id);
                      }}
                    >
                      <span
                        className="photo-filter-swatch"
                        style={{ backgroundColor: opt.swatch }}
                        aria-hidden="true"
                      />
                      <span>{copy.photoFilters[opt.id]}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        <div className="modal-footer modal-footer-split">
          <button
            type="button"
            className="btn-secondary"
            onClick={(e) => {
              e.stopPropagation();
              onRetake();
            }}
          >
            <Camera size={15} />
            <span>{copy.retakePostcard}</span>
          </button>

          <div className="modal-header-actions">
            {imageDataUrl && (
              <button
                type="button"
                className="btn-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  downloadDataUrlPng(
                    imageDataUrl,
                    `jageshwar-dham-${selfieMode ? 'portrait-' : ''}${filter}.png`
                  );
                }}
              >
                <Download size={15} />
                <span>{copy.downloadPostcard}</span>
              </button>
            )}
            <button
              type="button"
              className="btn-secondary"
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
            >
              {copy.close}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
