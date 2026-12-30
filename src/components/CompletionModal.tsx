import React, { useState } from 'react';
import { Award, Camera, Check, Copy, Download, ExternalLink, Mail, X } from 'lucide-react';
import { appConfig } from '../data/appConfig';
import { COLLECTIBLES_DATA } from '../game/GameplayActivities';
import { composeDarshanCertificatePng, downloadDataUrlPng } from '../game/PhotoAndVoice';
import { UI_COPY } from '../data/translations';
import { Language, SavedProgress } from '../data/types';

interface CompletionModalProps {
  language: Language;
  progress: SavedProgress;
  totalCount: number;
  snapshotUrl: string | null;
  onCaptureSnapshot: () => void;
  onNameChange: (name: string) => void;
  onClose: () => void;
}

/**
 * Clean non-scannable geometric placeholder illustration (never a fake QR code).
 */
function PlaceholderQrFrame({ label }: { label: string }) {
  return (
    <div className="qr-placeholder" aria-label={label}>
      <svg viewBox="0 0 96 96" width="76" height="76" aria-hidden="true">
        <rect x="6" y="6" width="84" height="84" rx="6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="4 4" opacity="0.55" />
        <rect x="16" y="16" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" opacity="0.7" />
        <rect x="62" y="16" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" opacity="0.7" />
        <rect x="16" y="62" width="18" height="18" rx="2" fill="none" stroke="currentColor" strokeWidth="1.8" opacity="0.7" />
        <path d="M48 36 L54 48 L48 60 L42 48 Z" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      </svg>
      <span className="qr-placeholder-caption">{label}</span>
    </div>
  );
}

export const CompletionModal: React.FC<CompletionModalProps> = ({
  language,
  progress,
  totalCount,
  snapshotUrl,
  onCaptureSnapshot,
  onNameChange,
  onClose,
}) => {
  const copy = UI_COPY[language];
  const [feedback, setFeedback] = useState('');
  const [copied, setCopied] = useState(false);
  const [downloadingCert, setDownloadingCert] = useState(false);

  const discoveredCount = progress.discoveredIds.length;
  const quizBestScore = progress.quiz.bestScore;
  const hasReviewUrl = Boolean(appConfig.reviewUrl && appConfig.reviewUrl.trim().length > 0);
  const recipientDisplay = appConfig.supportRecipientName.trim();

  const handleDownloadCertificate = async () => {
    if (downloadingCert) return;
    setDownloadingCert(true);
    try {
      const pngDataUrl = await composeDarshanCertificatePng({
        pilgrimName: progress.pilgrimName,
        progress,
        totalDiscoveries: totalCount,
        totalCollectibles: COLLECTIBLES_DATA.length,
        snapshotDataUrl: snapshotUrl,
      });
      const safeName = (progress.pilgrimName.trim() || 'pilgrim')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      downloadDataUrlPng(pngDataUrl, `jageshwar-darshan-certificate-${safeName || 'keepsake'}.png`);
    } finally {
      setDownloadingCert(false);
    }
  };

  const handleCopyFeedback = async () => {
    const text = feedback.trim() || `${appConfig.appName} — ${discoveredCount}/${totalCount} discovered.`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const mailtoHref = (() => {
    const subject = encodeURIComponent(`Feedback: ${appConfig.appName}`);
    const body = encodeURIComponent(
      feedback.trim() || `Peaceful darshan feedback (${discoveredCount}/${totalCount} points discovered).`
    );
    return `mailto:${encodeURIComponent(appConfig.feedbackEmail)}?subject=${subject}&body=${body}`;
  })();

  const certBadges = [
    {
      id: 'b-disc',
      label: `${copy.discovered}: ${discoveredCount}/${totalCount}`,
      done: discoveredCount >= totalCount,
    },
    {
      id: 'b-off',
      label: `${copy.collectiblesLabel}: ${progress.collectedIds.length}/${COLLECTIBLES_DATA.length}`,
      done: progress.collectedIds.length >= COLLECTIBLES_DATA.length,
    },
    {
      id: 'b-quiz',
      label: `${copy.quizLabel}: ${quizBestScore}/6`,
      done: quizBestScore >= 4,
    },
    {
      id: 'b-pari',
      label: copy.parikramaLabel,
      done: progress.parikramaCompleted,
    },
    {
      id: 'b-aarti',
      label: copy.performAartiLabel,
      done: progress.aartiPerformed,
    },
    {
      id: 'b-cairn',
      label: copy.cairnTitle,
      done: progress.cairnCompleted,
    },
    {
      id: 'b-rub',
      label: copy.rubbingTitle,
      done: progress.rubbingCompleted,
    },
    {
      id: 'b-riddle',
      label: `${copy.riddleMode}: ${progress.riddleStep}/5`,
      done: progress.riddleStep >= 5,
    },
  ];

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="completion-modal-title"
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="modal-card modal-card-wide">
        <div className="modal-header">
          <div>
            <p className="modal-kicker">
              <span className="tabular-nums">
                {discoveredCount}/{totalCount} {copy.discovered}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {copy.quizScoreLabel}: {quizBestScore}/6
              </span>
            </p>
            <h2 id="completion-modal-title" className="modal-title">
              {copy.completionTitle}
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

        <div className="modal-body modal-scroll">
          <p className="completion-lead">{copy.completionSubtitle}</p>

          {/* PERSONALIZED DARSHAN CERTIFICATE & GREETING CARD STUDIO */}
          <section className="certificate-studio" aria-label={copy.certificateTitle}>
            <div className="certificate-studio-header">
              <div className="certificate-title-row">
                <Award size={18} className="cert-icon" />
                <h3 className="completion-card-title">{copy.certificateTitle}</h3>
              </div>
              <p className="completion-card-desc">{copy.certificateDesc}</p>
            </div>

            <div className="certificate-studio-grid">
              <div className="certificate-preview-col">
                <div className="cert-thumb-frame">
                  {snapshotUrl ? (
                    <img
                      src={snapshotUrl}
                      alt={copy.certificateTitle}
                      className="cert-thumb-img"
                    />
                  ) : (
                    <div className="cert-thumb-empty">
                      <span>
                        {language === 'hi'
                          ? '3D दृश्य कैप्चर करने के लिए नीचे क्लिक करें'
                          : 'Click below to include your live 3D view'}
                      </span>
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  className="btn-secondary btn-block"
                  onClick={onCaptureSnapshot}
                >
                  <Camera size={14} />
                  <span>{copy.certificateCaptureBtn}</span>
                </button>
              </div>

              <div className="certificate-form-col">
                <label className="feedback-field">
                  <span>{copy.certificateNameLabel}</span>
                  <input
                    type="text"
                    className="cert-name-input"
                    maxLength={48}
                    value={progress.pilgrimName}
                    onChange={(e) => onNameChange(e.target.value)}
                    placeholder={copy.certificateNamePlaceholder}
                  />
                </label>

                <div className="cert-badges-grid">
                  {certBadges.map((b) => (
                    <div key={b.id} className={`cert-badge-item ${b.done ? 'is-done' : ''}`}>
                      <span className="cert-badge-mark" aria-hidden="true">
                        {b.done ? '✓' : '·'}
                      </span>
                      <span className="tabular-nums">{b.label}</span>
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn-primary btn-block"
                  disabled={downloadingCert}
                  onClick={() => void handleDownloadCertificate()}
                >
                  <Download size={15} />
                  <span>
                    {downloadingCert
                      ? language === 'hi'
                        ? 'प्रमाण-पत्र बन रहा है…'
                        : 'Preparing Certificate…'
                      : copy.certificateDownloadBtn}
                  </span>
                </button>
              </div>
            </div>
          </section>

          <div className="completion-grid">
            {/* CARD 1: Feedback & Review (No Rewards) */}
            <section className="completion-card">
              <h3 className="completion-card-title">{copy.reviewCardTitle}</h3>
              <p className="completion-card-desc">{copy.reviewCardDesc}</p>

              <PlaceholderQrFrame label={copy.reviewQrPlaceholder} />

              {hasReviewUrl ? (
                <a
                  href={appConfig.reviewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary btn-block"
                >
                  <ExternalLink size={15} />
                  <span>{copy.reviewButtonOpen}</span>
                </a>
              ) : (
                <button type="button" className="btn-secondary btn-block" disabled>
                  <ExternalLink size={15} />
                  <span>{copy.reviewButtonDisabled}</span>
                </button>
              )}

              <p className="completion-quiet-note">{copy.noRewardNotice}</p>

              <label className="feedback-field">
                <span>{copy.feedbackLabel}</span>
                <textarea
                  rows={3}
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder={copy.feedbackPlaceholder}
                />
              </label>

              <div className="feedback-actions">
                <button type="button" className="btn-secondary" onClick={handleCopyFeedback}>
                  {copied ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copied ? copy.copied : copy.copyFeedback}</span>
                </button>
                <a href={mailtoHref} className="btn-secondary">
                  <Mail size={14} />
                  <span>{copy.emailFeedback}</span>
                </a>
              </div>
            </section>

            {/* CARD 2: 100% Voluntary Support */}
            <section className="completion-card">
              <h3 className="completion-card-title">{copy.supportCardTitle}</h3>
              <p className="completion-card-desc">{copy.supportCardDesc}</p>

              <PlaceholderQrFrame label={copy.supportQrPlaceholder} />

              <div className="recipient-box">
                <span className="recipient-label">{copy.supportRecipientLabel}</span>
                <span className="recipient-value">
                  {recipientDisplay || copy.supportRecipientEmpty}
                </span>
              </div>

              <div className="voluntary-notice">
                <strong>{copy.voluntaryNotice}</strong>
              </div>
            </section>
          </div>
        </div>

        <div className="modal-footer modal-footer-split">
          <span className="footer-muted">{copy.asiNotice}</span>
          <button type="button" className="btn-primary" onClick={onClose}>
            {copy.continueExploring}
          </button>
        </div>
      </div>
    </div>
  );
};

