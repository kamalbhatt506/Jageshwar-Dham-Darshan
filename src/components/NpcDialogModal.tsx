import React, { useEffect, useState } from 'react';
import { Bell, Volume2, VolumeX, X } from 'lucide-react';
import { Language, NpcDialogSummary } from '../data/types';
import { UI_COPY } from '../data/translations';
import { isSpeechSupported, speakBilingual, stopSpeech } from '../game/PhotoAndVoice';

interface NpcDialogModalProps {
  npc: NpcDialogSummary;
  language: Language;
  onLanguageChange: (lang: Language) => void;
  onRingBell: () => void;
  onClose: () => void;
}

export const NpcDialogModal: React.FC<NpcDialogModalProps> = ({
  npc,
  language,
  onLanguageChange,
  onRingBell,
  onClose,
}) => {
  const copy = UI_COPY[language];
  const [speaking, setSpeaking] = useState(false);
  const speechAvailable = isSpeechSupported();

  const name = language === 'hi' ? npc.nameHi : npc.nameEn;
  const text = language === 'hi' ? npc.textHi : npc.textEn;
  const weatherRemark = language === 'hi' ? npc.weatherRemarkHi : npc.weatherRemarkEn;

  useEffect(() => {
    stopSpeech();
    setSpeaking(false);
    return () => {
      stopSpeech();
    };
  }, [language, npc.id]);

  const handleToggleSpeech = () => {
    if (speaking) {
      stopSpeech();
      setSpeaking(false);
    } else {
      const fullText = weatherRemark ? `${text} ${weatherRemark}` : text;
      speakBilingual(fullText, language, setSpeaking);
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="npc-modal-title"
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="modal-card modal-card-medium">
        <div className="modal-header">
          <div>
            <p className="modal-kicker">
              <span>{copy.npcGreetingKicker}</span>
            </p>
            <h2 id="npc-modal-title" className="modal-title">
              {name}
            </h2>
          </div>

          <div className="modal-header-actions">
            <div className="segmented-control" role="group" aria-label="Dialog Language">
              <button
                type="button"
                className={`seg-btn ${language === 'en' ? 'is-active' : ''}`}
                onClick={() => onLanguageChange('en')}
              >
                EN
              </button>
              <button
                type="button"
                className={`seg-btn ${language === 'hi' ? 'is-active' : ''}`}
                onClick={() => onLanguageChange('hi')}
              >
                हिंदी
              </button>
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
        </div>

        <div className="modal-body">
          <p className="discovery-prose">“{text}”</p>
          {weatherRemark && (
            <div className="modal-note-block">
              <p>{weatherRemark}</p>
            </div>
          )}
        </div>

        <div className="modal-footer modal-footer-split">
          <div className="modal-header-actions">
            {speechAvailable && (
              <button
                type="button"
                className={`btn-secondary ${speaking ? 'is-speaking' : ''}`}
                onClick={handleToggleSpeech}
              >
                {speaking ? <VolumeX size={15} /> : <Volume2 size={15} />}
                <span>{speaking ? copy.stopListeningButton : copy.listenButton}</span>
              </button>
            )}
            {npc.id === 'npc_priest' && (
              <button type="button" className="btn-secondary" onClick={onRingBell}>
                <Bell size={15} />
                <span>{copy.bellLabel}</span>
              </button>
            )}
          </div>
          <button type="button" className="btn-primary" onClick={onClose}>
            {copy.continueExploring}
          </button>
        </div>
      </div>
    </div>
  );
};
