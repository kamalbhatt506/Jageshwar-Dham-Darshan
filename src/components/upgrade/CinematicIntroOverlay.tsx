import React from 'react';
import { SkipForward } from 'lucide-react';
import { Language } from '../../data/types';

interface CinematicIntroOverlayProps {
  language: Language;
  progress: number; // 0..1
  stageIndex: number; // 0..3
  onSkip: () => void;
}

const INTRO_STAGES = [
  {
    kickerEn: 'Almora · Uttarakhand · 1,870 m',
    kickerHi: 'अल्मोड़ा · उत्तराखंड · 1,870 मीटर',
    titleEn: 'Darukavana · The Sacred Cedar Valley',
    titleHi: 'दारुकवन · पावन देवदार घाटी',
    bodyEn:
      'Towering Himalayan deodars part gently to reveal the ancient stone spires of Jageshwar Dham.',
    bodyHi:
      'हिमालय के ऊँचे देवदार वृक्षों के मध्य प्राचीन जागेश्वर धाम के पाषाण शिखर शांत भाव से प्रकट होते हैं।',
  },
  {
    kickerEn: '7th – 14th Century CE · Katyuri & Chand Heritage',
    kickerHi: '7वीं – 14वीं शताब्दी ईस्वी · कत्यूरी व चंद विरासत',
    titleEn: 'Over a Hundred Clustered Nagara Shrines',
    titleHi: 'सौ से अधिक नागर शैली पाषाण देवालय',
    bodyEn:
      'Hand-fitted granite towers, ribbed amalaka crowns, and weathered slate canopies endure across centuries.',
    bodyHi:
      'बिना चूने के जुड़े ग्रेनाइट शिखर, धारीदार आमलक और सुरक्षात्मक छतरियाँ सदियों की शिल्पकला की साक्षी हैं।',
  },
  {
    kickerEn: 'Kamal Kund · Jataganga Stream',
    kickerHi: 'कमल कुंड · निर्मल जटागंगा धारा',
    titleEn: 'Waters of Quiet Reflection',
    titleHi: 'शांत जल और पर्वतीय निनाद',
    bodyEn:
      'Five stone steps descend into the lotus-filled mirror of Kamal Kund beside the living mountain stream.',
    bodyHi:
      'पाँच पाषाण सीढ़ियाँ खिलते कमलों वाले शांत कमल कुंड तक उतरती हैं और निकट ही निर्मल जटागंगा धारा प्रवाहित होती है।',
  },
  {
    kickerEn: 'Shri Jyotirlinga Jageshwar Temple',
    kickerHi: 'श्री ज्योतिर्लिंग जागेश्वर मंदिर',
    titleEn: 'Welcome to Your Virtual Darshan',
    titleHi: 'वर्चुअल दर्शन में आपका स्वागत है',
    bodyEn:
      'Walk peacefully at your own pace, listen to bronze temple bells, and explore every sacred corner.',
    bodyHi:
      'अपनी गति से शांतिपूर्वक भ्रमण करें, मंदिर की घंटियाँ सुनें और प्रत्येक पावन स्थल का दर्शन करें।',
  },
];

function stopAll(e: React.SyntheticEvent) {
  e.stopPropagation();
}

export const CinematicIntroOverlay: React.FC<CinematicIntroOverlayProps> = ({
  language,
  progress,
  stageIndex,
  onSkip,
}) => {
  const isHi = language === 'hi';
  const clampedStage = Math.max(0, Math.min(INTRO_STAGES.length - 1, stageIndex));
  const stage = INTRO_STAGES[clampedStage];
  const pct = Math.max(0, Math.min(100, Math.round(progress * 100)));

  return (
    <div
      className="upg-cinematic-layer"
      aria-label={isHi ? 'सिनेमैटिक परिचय' : 'Cinematic Welcome Sequence'}
    >
      <div className="upg-letterbox-bar upg-letterbox-top" aria-hidden="true" />

      <div
        className="upg-intro-top-actions"
        onPointerDown={stopAll}
        onTouchStart={stopAll}
        onMouseDown={stopAll}
      >
        <span className="upg-intro-tag">
          {isHi ? 'जागेश्वर धाम · सिनेमैटिक दर्शन' : 'Jageshwar Dham · Cinematic Prelude'}
        </span>
        <button
          type="button"
          className="upg-skip-btn"
          onClick={(e) => {
            e.stopPropagation();
            onSkip();
          }}
        >
          <span>{isHi ? 'परिचय छोड़ें' : 'Skip Intro'}</span>
          <SkipForward size={14} />
        </button>
      </div>

      <div
        className="upg-intro-caption-dock"
        aria-live="polite"
        onPointerDown={stopAll}
        onTouchStart={stopAll}
        onMouseDown={stopAll}
      >
        <p className="upg-intro-kicker">{isHi ? stage.kickerHi : stage.kickerEn}</p>
        <h2 className="upg-intro-title">{isHi ? stage.titleHi : stage.titleEn}</h2>
        <p className="upg-intro-body">{isHi ? stage.bodyHi : stage.bodyEn}</p>

        <div className="upg-intro-progress-wrap">
          <div className="upg-intro-progress-track">
            <div className="upg-intro-progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="upg-intro-progress-hint tabular-nums">
            {isHi ? 'Esc दबाकर कभी भी छोड़ें' : 'Press Esc anytime to enter courtyard'}
          </span>
        </div>
      </div>

      <div className="upg-letterbox-bar upg-letterbox-bottom" aria-hidden="true" />
    </div>
  );
};
