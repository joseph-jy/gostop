import React from 'react';
import { calculateScore } from '../engine/scoring';
import { GukjinMode, PlayerState } from '../engine/types';
import { HwatuCard } from './HwatuCard';

interface CapturedStripProps {
  player: PlayerState;
  compact?: boolean;
  showLabels?: boolean;
  onToggleGukjin?: (mode: GukjinMode) => void;
}

export const CapturedStrip: React.FC<CapturedStripProps> = ({
  player,
  compact = false,
  showLabels = true,
  onToggleGukjin,
}) => {
  const score = calculateScore(player);
  const hasGukjin = player.captured.yeol.some((c) => c.gukjin);
  const cardSize = compact ? 'xs' : 'sm';

  const groups = [
    {
      key: 'gwang',
      label: '광',
      countText: `${score.gwangCount}`,
      cards: player.captured.gwang,
      subScore: score.gwangScore > 0 ? `+${score.gwangScore}점` : null,
    },
    {
      key: 'yeol',
      label: '열',
      countText: `${score.yeolCount}`,
      cards: player.captured.yeol,
      subScore: score.yeolScore > 0 ? `+${score.yeolScore}점` : null,
    },
    {
      key: 'tti',
      label: '띠',
      countText: `${score.ttiCount}`,
      cards: player.captured.tti,
      subScore: score.ttiScore > 0 ? `+${score.ttiScore}점` : null,
    },
    {
      key: 'pi',
      label: '피',
      countText: `${score.piCount}피`,
      cards: player.captured.pi,
      subScore: score.piScore > 0 ? `+${score.piScore}점` : null,
    },
  ];

  return (
    <div
      className={`captured-strip ${compact ? 'captured-strip--compact' : ''}`}
      data-captured-player={player.id}
    >
      {groups.map((g) => (
        <div key={g.key} className="captured-group">
          <div className="captured-group-header">
            <span className="captured-group-label">{g.label}</span>
            <span className="captured-group-count">{g.countText}</span>
            {g.subScore && <span className="captured-group-score">{g.subScore}</span>}
          </div>
          <div className="captured-cards-overlap">
            {g.cards.length === 0 ? (
              <span className="captured-empty">-</span>
            ) : (
              g.cards.map((card, i) => (
                <div
                  key={card.id}
                  className="captured-card-slot"
                  style={{ zIndex: i + 1 }}
                >
                  <HwatuCard card={card} size={cardSize} showLabels={showLabels && !compact} />
                </div>
              ))
            )}
          </div>
        </div>
      ))}

      {!compact && hasGukjin && onToggleGukjin && (
        <div className="gukjin-toggle-wrap">
          <span className="gukjin-label">9월 국진</span>
          <button
            type="button"
            className="gukjin-btn"
            onClick={() => onToggleGukjin(score.gukjinAsPi ? 'yeol' : 'pi')}
            title="클릭하여 열끗/쌍피를 전환할 수 있습니다"
          >
            현재: {score.gukjinAsPi ? '쌍피 (2피)' : '열끗 (1장)'} ⇄
          </button>
        </div>
      )}
    </div>
  );
};
