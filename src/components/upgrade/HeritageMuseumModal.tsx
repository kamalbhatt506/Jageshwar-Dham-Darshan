import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Compass, Maximize2, Volume2, VolumeX, X } from 'lucide-react';
import { MUSEUM_EXHIBITS } from '../../data/museumExhibits';
import { Language } from '../../data/types';
import { MuseumCategory, MuseumExhibit } from '../../data/upgradeTypes';
import { getMuseumArtworkDataUrl } from '../../game/modules/MuseumArtworkGenerator';
import { isSpeechSupported, speakBilingual, stopSpeech } from '../../game/PhotoAndVoice';

interface HeritageMuseumModalProps {
  language: Language;
  viewedIds: string[];
  onMarkViewed: (id: string) => void;
  onVisitIn3D: (x: number, z: number, labelEn: string, labelHi: string) => void;
  onClose: () => void;
}

const CATEGORIES: Array<{ id: 'all' | MuseumCategory; en: string; hi: string }> = [
  { id: 'all', en: 'All Exhibits', hi: 'सभी प्रदर्शनी' },
  { id: 'architecture', en: 'Architecture', hi: 'स्थापत्य' },
  { id: 'sculpture', en: 'Sculpture & Craft', hi: 'मूर्तिकला व शिल्प' },
  { id: 'epigraphy', en: 'Epigraphy', hi: 'शिलालेख' },
  { id: 'ecology', en: 'Ecology', hi: 'पर्यावरण' },
];

function stopAll(e: React.SyntheticEvent) {
  e.stopPropagation();
}

export const HeritageMuseumModal: React.FC<HeritageMuseumModalProps> = ({
  language,
  viewedIds,
  onMarkViewed,
  onVisitIn3D,
  onClose,
}) => {
  const isHi = language === 'hi';
  const [category, setCategory] = useState<'all' | MuseumCategory>('all');
  const [selectedId, setSelectedId] = useState<string>(MUSEUM_EXHIBITS[0].id);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const filteredExhibits = useMemo(() => {
    if (category === 'all') return MUSEUM_EXHIBITS;
    return MUSEUM_EXHIBITS.filter((e) => e.category === category);
  }, [category]);

  const activeExhibit: MuseumExhibit = useMemo(() => {
    return (
      filteredExhibits.find((e) => e.id === selectedId) ||
      filteredExhibits[0] ||
      MUSEUM_EXHIBITS[0]
    );
  }, [filteredExhibits, selectedId]);

  const artworkUrl = useMemo(
    () => getMuseumArtworkDataUrl(activeExhibit.artworkKey),
    [activeExhibit.artworkKey]
  );

  useEffect(() => {
    onMarkViewed(activeExhibit.id);
    stopSpeech();
    setSpeaking(false);
  }, [activeExhibit.id, onMarkViewed]);

  useEffect(() => {
    return () => {
      stopSpeech();
    };
  }, []);

  const handleToggleVoice = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
    } else {
      speakBilingual(
        `${activeExhibit.title[language]}. ${activeExhibit.essay[language]}`,
        language,
        setSpeaking
      );
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={isHi ? 'वर्चुअल विरासत संग्रहालय' : 'Virtual Heritage Museum'}
      onPointerDown={stopAll}
      onTouchStart={stopAll}
      onMouseDown={stopAll}
      onWheel={stopAll}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card modal-card-large upg-museum-card">
        <div className="modal-header">
          <div>
            <p className="upg-modal-kicker">
              {isHi
                ? 'जागेश्वर विरासत संग्रह · अभिलिखित प्रदर्शनी'
                : 'Jageshwar Heritage Archive · Curated Gallery'}
              <span className="upg-sep">·</span>
              <span className="tabular-nums">
                {viewedIds.length}/{MUSEUM_EXHIBITS.length} {isHi ? 'अध्ययन पूर्ण' : 'Studied'}
              </span>
            </p>
            <h2 className="modal-title">
              {isHi ? 'वर्चुअल विरासत संग्रहालय' : 'Virtual Heritage Museum'}
            </h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label={isHi ? 'बंद करें' : 'Close'}
          >
            <X size={18} />
          </button>
        </div>

        {/* Category filter bar */}
        <div className="upg-tab-row" role="tablist" aria-label="Museum Categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={category === cat.id}
              className={`upg-tab-btn ${category === cat.id ? 'is-active' : ''}`}
              onClick={() => {
                setCategory(cat.id);
                const firstInCat =
                  cat.id === 'all'
                    ? MUSEUM_EXHIBITS[0]
                    : MUSEUM_EXHIBITS.find((e) => e.category === cat.id);
                if (firstInCat) setSelectedId(firstInCat.id);
              }}
            >
              {isHi ? cat.hi : cat.en}
            </button>
          ))}
        </div>

        <div className="modal-body upg-museum-layout">
          {/* Left archival index */}
          <aside className="upg-museum-sidebar" aria-label="Exhibit Catalog">
            {filteredExhibits.map((exhibit) => {
              const isSelected = exhibit.id === activeExhibit.id;
              const isViewed = viewedIds.includes(exhibit.id);
              return (
                <button
                  key={exhibit.id}
                  type="button"
                  className={`upg-museum-item ${isSelected ? 'is-active' : ''}`}
                  onClick={() => setSelectedId(exhibit.id)}
                >
                  <div className="upg-museum-item-meta">
                    <span className="tabular-nums">{exhibit.accessionNo}</span>
                    {isViewed && <span className="upg-check-mark">✓</span>}
                  </div>
                  <div className="upg-museum-item-title">{exhibit.title[language]}</div>
                  <div className="upg-museum-item-era">{exhibit.era[language]}</div>
                </button>
              );
            })}
          </aside>

          {/* Right exhibit plate & essay */}
          <article className="upg-museum-detail">
            <div className="upg-museum-plate-frame">
              <img
                src={artworkUrl}
                alt={activeExhibit.title[language]}
                className="upg-museum-plate-img"
                onClick={() => setLightboxOpen(true)}
              />
              <button
                type="button"
                className="upg-plate-zoom-btn"
                onClick={() => setLightboxOpen(true)}
                aria-label={isHi ? 'चित्र बड़ा करें' : 'Inspect Plate Fullscreen'}
              >
                <Maximize2 size={14} />
                <span>{isHi ? 'पूर्ण दृश्य' : 'Inspect Plate'}</span>
              </button>
            </div>

            <div className="upg-museum-meta-strip">
              <span className="tabular-nums">{activeExhibit.accessionNo}</span>
              <span className="upg-sep">·</span>
              <span>{activeExhibit.era[language]}</span>
              <span className="upg-sep">·</span>
              <span>{activeExhibit.dimensions}</span>
            </div>

            <h3 className="upg-museum-heading">{activeExhibit.title[language]}</h3>
            <p className="upg-museum-subtitle">{activeExhibit.subtitle[language]}</p>

            <p className="upg-museum-summary">{activeExhibit.summary[language]}</p>
            <p className="upg-museum-essay">{activeExhibit.essay[language]}</p>

            <div className="upg-curatorial-box">
              <BookOpen size={15} className="upg-curatorial-icon" />
              <p>{activeExhibit.curatorialNote[language]}</p>
            </div>

            <div className="upg-museum-actions">
              {isSpeechSupported() && (
                <button type="button" className="btn-secondary" onClick={handleToggleVoice}>
                  {speaking ? <VolumeX size={15} /> : <Volume2 size={15} />}
                  <span>
                    {speaking
                      ? isHi
                        ? 'वाचन रोकें'
                        : 'Stop Reading'
                      : isHi
                        ? 'विवरण सुनें'
                        : 'Listen to Essay'}
                  </span>
                </button>
              )}
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  onVisitIn3D(
                    activeExhibit.worldTarget.x,
                    activeExhibit.worldTarget.z,
                    activeExhibit.title.en,
                    activeExhibit.title.hi
                  );
                  onClose();
                }}
              >
                <Compass size={15} />
                <span>{isHi ? '3D परिसर में देखें' : 'Visit in 3D Complex'}</span>
              </button>
            </div>
          </article>
        </div>
      </div>

      {/* High-resolution Plate Lightbox */}
      {lightboxOpen && (
        <div
          className="upg-lightbox"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-label="Artwork Plate Inspection"
        >
          <div className="upg-lightbox-inner" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="upg-lightbox-close"
              onClick={() => setLightboxOpen(false)}
              aria-label="Close Lightbox"
            >
              <X size={18} />
            </button>
            <img
              src={artworkUrl}
              alt={activeExhibit.title[language]}
              className="upg-lightbox-img"
            />
            <p className="upg-lightbox-caption">
              {activeExhibit.accessionNo} · {activeExhibit.title[language]}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
