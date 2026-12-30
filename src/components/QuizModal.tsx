import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { QUIZ_QUESTIONS } from '../data/quiz';
import { UI_COPY } from '../data/translations';
import { Language, QuizProgress } from '../data/types';

interface QuizModalProps {
  language: Language;
  quizProgress: QuizProgress;
  onLanguageChange: (lang: Language) => void;
  onSaveResult: (score: number, answers: Record<string, number>) => void;
  onClose: () => void;
}

export const QuizModal: React.FC<QuizModalProps> = ({
  language,
  quizProgress,
  onLanguageChange,
  onSaveResult,
  onClose,
}) => {
  const copy = UI_COPY[language];
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  const currentQ = QUIZ_QUESTIONS[step];
  const isOptionalLoreQ = Boolean(
    currentQ &&
      (currentQ.id.startsWith('q7-') ||
        currentQ.id.startsWith('q8-') ||
        currentQ.id.startsWith('q9-'))
  );
  const selected = currentQ ? answers[currentQ.id] : undefined;
  const hasAnsweredCurrent = selected !== undefined;

  const handleSelectOption = (e: React.MouseEvent, optionIdx: number) => {
    e.stopPropagation();
    if (hasAnsweredCurrent || !currentQ) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optionIdx }));
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (step + 1 < QUIZ_QUESTIONS.length) {
      setStep((s) => s + 1);
    } else {
      const score = QUIZ_QUESTIONS.reduce(
        (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
        0
      );
      onSaveResult(score, answers);
      setFinished(true);
    }
  };

  const handleRetake = (e: React.MouseEvent) => {
    e.stopPropagation();
    setStep(0);
    setAnswers({});
    setFinished(false);
  };

  const finalScore = QUIZ_QUESTIONS.reduce(
    (acc, q) => acc + (answers[q.id] === q.correctIndex ? 1 : 0),
    0
  );

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quiz-modal-title"
      onPointerDown={(e) => e.stopPropagation()}
      onTouchStart={(e) => e.stopPropagation()}
      onWheel={(e) => e.stopPropagation()}
    >
      <div className="modal-card modal-card-medium">
        <div className="modal-header">
          <div>
            <p className="modal-kicker">
              {finished ? (
                <span>{copy.quizScoreLabel}</span>
              ) : (
                <span className="tabular-nums">
                  {step + 1} / {QUIZ_QUESTIONS.length}
                </span>
              )}
              {!finished && isOptionalLoreQ && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="quiz-optional-tag">
                    {language === 'hi' ? 'वैकल्पिक कथा' : 'Optional Lore'}
                  </span>
                </>
              )}
              {quizProgress.completed && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    Best: {quizProgress.bestScore}/{QUIZ_QUESTIONS.length}
                  </span>
                </>
              )}
            </p>
            <h2 id="quiz-modal-title" className="modal-title">
              {copy.quizTitle}
            </h2>
          </div>

          <div className="modal-header-actions">
            <div className="segmented-control">
              <button
                type="button"
                className={`seg-btn ${language === 'en' ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onLanguageChange('en');
                }}
              >
                EN
              </button>
              <button
                type="button"
                className={`seg-btn ${language === 'hi' ? 'is-active' : ''}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onLanguageChange('hi');
                }}
              >
                हिंदी
              </button>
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
        </div>

        <div className="modal-body">
          {!finished && currentQ ? (
            <>
              <p className="quiz-intro">{copy.quizIntro}</p>
              <h3 className="quiz-question">{currentQ.question[language]}</h3>

              <div className="quiz-options">
                {currentQ.options.map((opt, idx) => {
                  const isChosen = selected === idx;
                  const isCorrect = idx === currentQ.correctIndex;
                  let cls = 'quiz-option';
                  if (hasAnsweredCurrent) {
                    if (isCorrect) cls += ' is-correct';
                    else if (isChosen) cls += ' is-wrong';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={cls}
                      disabled={hasAnsweredCurrent}
                      onClick={(e) => handleSelectOption(e, idx)}
                    >
                      <span className="quiz-opt-index tabular-nums">
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="quiz-opt-text">{opt[language]}</span>
                      {hasAnsweredCurrent && isCorrect && <Check size={16} />}
                    </button>
                  );
                })}
              </div>

              {hasAnsweredCurrent && (
                <div className="modal-note-block">
                  <p className="quiz-feedback-label">
                    {selected === currentQ.correctIndex ? copy.quizCorrect : copy.quizIncorrect}
                  </p>
                  <p>{currentQ.explanation[language]}</p>
                </div>
              )}
            </>
          ) : (
            <div className="quiz-summary">
              <div className="quiz-score-big tabular-nums">
                {finalScore} / {QUIZ_QUESTIONS.length}
              </div>
              <p className="discovery-prose">{copy.asiNotice}</p>
            </div>
          )}
        </div>

        <div className="modal-footer modal-footer-split">
          {!finished ? (
            <>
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
              <button
                type="button"
                className="btn-primary"
                disabled={!hasAnsweredCurrent}
                onClick={handleNext}
              >
                {step + 1 < QUIZ_QUESTIONS.length ? copy.quizNext : copy.quizFinish}
              </button>
            </>
          ) : (
            <>
              <button type="button" className="btn-secondary" onClick={handleRetake}>
                {copy.quizRetake}
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={(e) => {
                  e.stopPropagation();
                  onClose();
                }}
              >
                {copy.continueExploring}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
