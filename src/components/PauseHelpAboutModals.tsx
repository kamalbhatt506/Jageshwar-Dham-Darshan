import React from 'react';
import { X } from 'lucide-react';
import { appConfig } from '../data/appConfig';
import { UI_COPY } from '../data/translations';
import { ActiveModal, Language } from '../data/types';

interface PauseModalProps {
  language: Language;
  discoveredCount: number;
  totalCount: number;
  autoDarshanActive: boolean;
  onNavigate: (modal: ActiveModal) => void;
  onToggleAutoDarshan: () => void;
  onResetPosition: () => void;
  onResume: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  language,
  discoveredCount,
  totalCount,
  autoDarshanActive,
  onNavigate,
  onToggleAutoDarshan,
  onResetPosition,
  onResume,
}) => {
  const copy = UI_COPY[language];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pause-modal-title"
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="modal-card modal-card-narrow">
        <div className="modal-header">
          <div>
            <p className="modal-kicker">
              <span className="tabular-nums">
                {discoveredCount}/{totalCount}
              </span>
              <span aria-hidden="true">·</span>
              <span>{copy.discovered}</span>
            </p>
            <h2 id="pause-modal-title" className="modal-title">
              {copy.pauseTitle}
            </h2>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onResume}
            aria-label={copy.close}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body pause-menu-stack">
          <button type="button" className="btn-primary btn-block" onClick={onResume}>
            {copy.resumeDarshan}
          </button>
          <button
            type="button"
            className="btn-secondary btn-block"
            onClick={() => onNavigate('map')}
          >
            {copy.mapTitle} (M)
          </button>
          <button
            type="button"
            className="btn-secondary btn-block"
            onClick={() => {
              onToggleAutoDarshan();
              onResume();
            }}
          >
            {autoDarshanActive ? copy.autoDarshanOn : copy.autoDarshanOff}
          </button>
          <button
            type="button"
            className="btn-secondary btn-block"
            onClick={() => onNavigate('list')}
          >
            {copy.discoveryList}
          </button>
          <button
            type="button"
            className="btn-secondary btn-block"
            onClick={() => onNavigate('quiz')}
          >
            {copy.quizLabel}
          </button>
          <button
            type="button"
            className="btn-secondary btn-block"
            onClick={() => onNavigate('settings')}
          >
            {copy.settingsLabel}
          </button>
          <button
            type="button"
            className="btn-secondary btn-block"
            onClick={() => onNavigate('help')}
          >
            {copy.helpLabel}
          </button>
          <button
            type="button"
            className="btn-secondary btn-block"
            onClick={() => onNavigate('about')}
          >
            {copy.aboutLabel}
          </button>
          <button
            type="button"
            className="btn-secondary btn-block"
            onClick={() => onNavigate('completion')}
          >
            {copy.completionLabel}
          </button>
          <button
            type="button"
            className="btn-ghost btn-block"
            onClick={(e) => {
              e.stopPropagation();
              onResetPosition();
              onResume();
            }}
          >
            {copy.returnToSafePath}
          </button>
        </div>
      </div>
    </div>
  );
};

export const HelpModal: React.FC<{ language: Language; onClose: () => void }> = ({
  language,
  onClose,
}) => {
  const copy = UI_COPY[language];
  const isHi = language === 'hi';

  const desktopControls = isHi
    ? [
        ['W A S D / तीर कुंजियाँ', 'प्रांगण, सेतु और देवदार वन में शांतिपूर्वक चलें'],
        ['Shift (दबाए रखें)', 'थोड़ा तेज़ चलें'],
        ['माउस ड्रैग (बायाँ बटन)', 'कैमरा चारों ओर घुमाएँ'],
        ['माउस व्हील', 'कैमरा ज़ूम इन / ज़ूम आउट'],
        ['E कुंजी', 'स्थल जानकारी पढ़ें, सहयात्रियों से बात करें या दीपक प्रज्वलित करें'],
        ['M कुंजी', 'इंटरैक्टिव घाटी मानचित्र, GPS मार्ग और त्वरित यात्रा खोलें'],
        ['Esc कुंजी', 'दर्शन विराम मेनू खोलें या बंद करें'],
      ]
    : [
        ['W A S D / Arrow Keys', 'Walk gently across the courtyard, bridge, and forest'],
        ['Hold Shift', 'Walk briskly / Run'],
        ['Mouse Drag', 'Orbit camera around the pilgrim'],
        ['Scroll Wheel', 'Zoom camera in or out (3rd-person view)'],
        ['E Key', 'Read heritage notes, speak with pilgrims, or light oil diyas'],
        ['M Key', 'Open Interactive Valley Map for GPS waypoints & Fast Travel'],
        ['Esc Key', 'Open or close the Pause menu'],
      ];

  const mobileControls = isHi
    ? [
        ['बायाँ जॉयस्टिक', 'किसी भी दिशा में चलें (स्वतः दर्शन चलने पर स्पर्श से रुकता है)'],
        ['दायाँ स्क्रीन ड्रैग', 'कैमरा दृष्टिकोण घुमाएँ'],
        ['संवाद / दीपक बटन', 'मंदिर, सहयात्री या दीपक के समीप पहुँचने पर दिखता है'],
        ['मानचित्र, स्वतः दर्शन व पोस्टकार्ड', 'शीर्ष पट्टी या लघु मानचित्र टैप करें'],
      ]
    : [
        ['Left Virtual Joystick', 'Move smoothly in any direction (also cancels Auto-Darshan)'],
        ['Drag Right Side of Screen', 'Look around peacefully'],
        ['Interact / Speak / Light Diya', 'Appears when near shrines, pilgrims, or oil lamps'],
        ['Map, Auto-Darshan & Postcard', 'Tap the minimap or top-bar quick buttons anytime'],
      ];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-modal-title"
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="modal-card modal-card-medium">
        <div className="modal-header">
          <h2 id="help-modal-title" className="modal-title">
            {copy.helpTitle}
          </h2>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label={copy.close}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body modal-scroll">
          <h3 className="section-label">{isHi ? 'डेस्कटॉप नियंत्रण' : 'Desktop Controls'}</h3>
          <div className="control-table">
            {desktopControls.map(([k, v]) => (
              <div key={k} className="control-row">
                <span className="control-key">{k}</span>
                <span className="control-val">{v}</span>
              </div>
            ))}
          </div>

          <h3 className="section-label" style={{ marginTop: '1.25rem' }}>
            {isHi ? 'मोबाइल व टच नियंत्रण' : 'Mobile & Touch Controls'}
          </h3>
          <div className="control-table">
            {mobileControls.map(([k, v]) => (
              <div key={k} className="control-row">
                <span className="control-key">{k}</span>
                <span className="control-val">{v}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn-primary" onClick={onClose}>
            {copy.close}
          </button>
        </div>
      </div>
    </div>
  );
};

export const AboutModal: React.FC<{ language: Language; onClose: () => void }> = ({
  language,
  onClose,
}) => {
  const copy = UI_COPY[language];
  const isHi = language === 'hi';

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-modal-title"
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="modal-card modal-card-medium">
        <div className="modal-header">
          <h2 id="about-modal-title" className="modal-title">
            {copy.aboutTitle}
          </h2>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label={copy.close}
          >
            <X size={18} />
          </button>
        </div>

        <div className="modal-body modal-scroll">
          <p className="discovery-prose">
            {isHi
              ? 'जागेश्वर धाम वर्चुअल दर्शन उत्तराखंड के अल्मोड़ा जिले की शांत देवदार घाटी और जटागंगा धारा के समीप स्थित ASI संरक्षित उत्तर भारतीय नागर मंदिर समूह से प्रेरित एक शांतिपूर्ण 3D भ्रमण अनुभव है।'
              : 'Jageshwar Dham Virtual Darshan is a peaceful, contemplative 3D exploration experience inspired by the ASI-protected North Indian Nagara temple group nestled amid dense Himalayan deodar trees along the Jataganga stream in Almora district, Uttarakhand.'}
          </p>

          <div className="modal-note-block">
            <p>{copy.approximationNotice}</p>
            <p className="modal-note-sub">{copy.asiNotice}</p>
          </div>

          <p className="discovery-prose">
            {isHi
              ? 'सभी पाषाण टेक्सचर HTML5 Canvas द्वारा और सभी ध्वनियाँ (पर्वतीय वायु, वर्षा फुहार, पक्षी कलरव, पदचाप, पीतल मंदिर घंटी व वैकल्पिक नाद ड्रोन) WebAudio API द्वारा स्थानीय रूप से निर्मित की गई हैं।'
              : 'All stone, timber, roof, and water textures are generated procedurally via HTML5 Canvas, and the Himalayan soundscape (mountain wind, rain drizzle, bird chirps, surface footsteps, bronze temple bell, and optional harmonic drone) is synthesized locally via the WebAudio API without external media dependencies.'}
          </p>

          <div className="about-version-row">
            <span className="settings-version-badge tabular-nums">
              v{appConfig.version} · {appConfig.buildTag}
            </span>
          </div>
        </div>

        <div className="modal-footer">
          <button
            type="button"
            className="btn-primary"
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
  );
};
