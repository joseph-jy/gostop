import React from 'react';
import { Card } from '../engine/types';
import { HwatuArt } from './HwatuArt';

export type CardSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface HwatuCardProps {
  card?: Card;
  faceDown?: boolean;
  size?: CardSize;
  showLabels?: boolean;
  highlighted?: boolean;
  matchable?: boolean;
  dimmed?: boolean;
  bombBadge?: boolean;
  shakeBadge?: boolean;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  className?: string;
}

function getRoleBadge(card: Card): { text: string; tone: string } | null {
  if (card.kind === 'bonus') return { text: `+${card.piValue}피`, tone: 'badge-bonus' };
  if (card.kind === 'gwang') return { text: card.biGwang ? '비광' : '광', tone: 'badge-gwang' };
  if (card.gukjin) return { text: '국진', tone: 'badge-gukjin' };
  if (card.godori) return { text: '고도리', tone: 'badge-godori' };
  if (card.ttiType === 'hongdan') return { text: '홍단', tone: 'badge-hongdan' };
  if (card.ttiType === 'cheongdan') return { text: '청단', tone: 'badge-cheongdan' };
  if (card.ttiType === 'chodan') return { text: '초단', tone: 'badge-chodan' };
  if (card.ttiType === 'bi') return { text: '비띠', tone: 'badge-chodan' };
  if (card.piValue >= 2) return { text: '쌍피', tone: 'badge-ssangpi' };
  return null;
}

export const HwatuCard: React.FC<HwatuCardProps> = ({
  card,
  faceDown = false,
  size = 'md',
  showLabels = true,
  highlighted = false,
  matchable = false,
  dimmed = false,
  bombBadge = false,
  shakeBadge = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
  className = '',
}) => {
  const interactive = Boolean(onClick);

  if (faceDown || !card) {
    return (
      <div
        className={`hwatu-card hwatu-card--${size} hwatu-card--back ${className}`}
        aria-label="뒷면 화투패"
      >
        <div className="hwatu-back-pattern" />
      </div>
    );
  }

  const roleBadge = getRoleBadge(card);
  const Tag = interactive ? 'button' : 'div';

  return (
    <Tag
      type={interactive ? 'button' : undefined}
      className={[
        'hwatu-card',
        `hwatu-card--${size}`,
        interactive ? 'hwatu-card--interactive' : '',
        highlighted ? 'hwatu-card--highlighted' : '',
        matchable ? 'hwatu-card--matchable' : '',
        dimmed ? 'hwatu-card--dimmed' : '',
        card.kind === 'bonus' ? 'hwatu-card--bonus' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      title={`${card.month > 0 ? `${card.month}월 ` : ''}${card.name}`}
    >
      <div className="hwatu-card-inner">
        <HwatuArt card={card} />
      </div>

      {showLabels && size !== 'xs' && (
        <>
          {card.month > 0 && <span className="hwatu-month-pill">{card.month}월</span>}
          {roleBadge && (
            <span className={`hwatu-role-pill ${roleBadge.tone}`}>{roleBadge.text}</span>
          )}
        </>
      )}

      {bombBadge && <span className="hwatu-special-pill hwatu-special-pill--bomb">폭탄!</span>}
      {!bombBadge && shakeBadge && (
        <span className="hwatu-special-pill hwatu-special-pill--shake">흔들기</span>
      )}
    </Tag>
  );
};
