import React, { useState } from 'react';
import { CheckCircle2, Compass, Gem, Navigation, X } from 'lucide-react';
import { Language } from '../data/types';
import { TreasureCategory, TreasureCollectibleDef } from '../data/simulationTypes';
import { TREASURE_COLLECTIBLES } from '../data/collectibles';

interface TreasureCollectionModalProps {
  language: Language;
  collectedIds: string[];
  onSetTreasureHintPin: (item: TreasureCollectibleDef) => void;
  onClose: () => void;
}

type FilterKey = 'all' | TreasureCategory;

const stopEvt = (e: React.SyntheticEvent) => {
  e.stopPropagation();
};

const CATEGORY_LABELS: Record<FilterKey, { en: string; hi: string }> = {
  all: { en: 'All (20)', hi: 'सभी (20)' },
  rudraksha: { en: 'Rudraksha', hi: 'रुद्राक्ष' },
  brahmakamal: { en: 'Brahma Kamal', hi: 'ब्रह्मकमल' },
  'heritage-token': { en: 'Heritage Tokens', hi: 'विरासत मुद्राएँ' },
};

export const TreasureCollectionModal: React.FC<TreasureCollectionModalProps> = ({
  language,
  collectedIds,
  onSetTreasureHintPin,
  onClose,
}) => {
  const isHi = language === 'hi';
  const [filter, setFilter] = useState<FilterKey>('all');
  const collectedSet = new Set(collectedIds);

  const visibleItems =
    filter === 'all'
      ? TREASURE_COLLECTIBLES
      : TREASURE_COLLECTIBLES.filter((t) => t.category === filter);

  const totalCollected = collectedIds.length;
  const totalCount = TREASURE_COLLECTIBLES.length;

  return (
    <div
      className="sim-modal-backdrop"
      onPointerDown={stopEvt}
      onTouchStart={stopEvt}
      onWheel={stopEvt}
      onClick={onClose}
    >
      <div
        className="sim-modal-card sim-wide-card"
        role="dialog"
        aria-modal="true"
        onClick={stopEvt}
      >
        <div className="sim-modal-header">
          <div>
            <div className="sim-modal-kicker">
              <Gem size={14} />
              <span>
                {isHi
                  ? `${totalCollected} / ${totalCount} संकलित`
                  : `${totalCollected} / ${totalCount} Discovered`}
              </span>
            </div>
            <h2 className="sim-modal-title">
              {isHi ? 'पावन ट्रेज़र संग्रह एल्बम' : 'Valley Treasure Collection Album'}
            </h2>
          </div>
          <button
            type="button"
            className="sim-modal-close"
            onClick={onClose}
            aria-label={isHi ? 'बंद करें' : 'Close'}
          >
            <X size={18} />
          </button>
        </div>

        <div className="sim-tabs">
          {(['all', 'rudraksha', 'brahmakamal', 'heritage-token'] as FilterKey[]).map((key) => (
            <button
              key={key}
              type="button"
              className={`sim-tab ${filter === key ? 'is-active' : ''}`}
              onClick={() => setFilter(key)}
            >
              {isHi ? CATEGORY_LABELS[key].hi : CATEGORY_LABELS[key].en}
            </button>
          ))}
        </div>

        <div className="sim-modal-scroll">
          <div className="sim-treasure-grid">
            {visibleItems.map((item) => {
              const found = collectedSet.has(item.id);
              return (
                <div
                  key={item.id}
                  className={`sim-treasure-card ${found ? 'is-found' : 'is-unfound'}`}
                >
                  <div className="sim-treasure-head">
                    <span className="sim-treasure-cat">
                      {isHi
                        ? CATEGORY_LABELS[item.category].hi
                        : CATEGORY_LABELS[item.category].en}
                    </span>
                    {found ? (
                      <span className="sim-done-mark">
                        <CheckCircle2 size={14} />
                        <span>{isHi ? 'प्राप्त' : 'Found'}</span>
                      </span>
                    ) : (
                      <span className="sim-xp-tag">+{item.xpReward} XP</span>
                    )}
                  </div>

                  <h3 className="sim-card-title">
                    {found
                      ? isHi
                        ? item.title.hi
                        : item.title.en
                      : isHi
                        ? `अज्ञात संग्रह #${item.order}`
                        : `Unfound Item #${item.order}`}
                  </h3>

                  <div className="sim-card-sub">
                    <Compass size={12} />
                    <span>{isHi ? item.region.hi : item.region.en}</span>
                  </div>

                  <p className="sim-body-copy">
                    {found
                      ? isHi
                        ? item.description.hi
                        : item.description.en
                      : isHi
                        ? `संकेत: ${item.clue.hi}`
                        : `Clue: ${item.clue.en}`}
                  </p>

                  {!found && (
                    <button
                      type="button"
                      className="sim-mini-guide-btn"
                      onClick={() => {
                        onSetTreasureHintPin(item);
                        onClose();
                      }}
                    >
                      <Navigation size={13} />
                      <span>{isHi ? 'कम्पास संकेत सेट करें' : 'Set Compass Hint'}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
