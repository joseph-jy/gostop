import React from 'react';
import { Card } from '../engine/types';
import { HwatuCard } from './HwatuCard';

export interface FlyingCardAnim {
  key: string;
  card: Card;
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  durationMs: number;
  tiltDeg: number;
  mode: 'throw_match' | 'throw_soft' | 'throw_bomb' | 'sweep';
  zIndex?: number;
  delayMs?: number;
}

export interface DeckFlipAnim {
  key: string;
  card: Card;
  x: number;
  y: number;
  durationMs: number;
}

export interface ImpactBurstAnim {
  key: string;
  x: number;
  y: number;
  text: string;
  variant: 'match' | 'heavy' | 'ppuk' | 'bonus';
}

interface TurnAnimationLayerProps {
  flyingCards: FlyingCardAnim[];
  deckFlip: DeckFlipAnim | null;
  impactBursts: ImpactBurstAnim[];
  showLabels: boolean;
}

const SPARK_ANGLES = [0, 36, 72, 108, 144, 180, 216, 252, 288, 324];
const STAR_OFFSETS = [
  { dx: -44, dy: -38, delay: 0 },
  { dx: 46, dy: -32, delay: 30 },
  { dx: -52, dy: 16, delay: 45 },
  { dx: 50, dy: 24, delay: 20 },
  { dx: 0, dy: -52, delay: 15 },
  { dx: 6, dy: 44, delay: 50 },
];

export const TurnAnimationLayer: React.FC<TurnAnimationLayerProps> = ({
  flyingCards,
  deckFlip,
  impactBursts,
  showLabels,
}) => {
  if (flyingCards.length === 0 && !deckFlip && impactBursts.length === 0) {
    return null;
  }

  return (
    <div className="turn-anim-layer" aria-hidden="true">
      {/* 1. Flying / Slamming / Sweeping Cards */}
      {flyingCards.map((item) => {
        const dx = item.fromX - item.toX;
        const dy = item.fromY - item.toY;
        const style = {
          left: `${item.toX}px`,
          top: `${item.toY}px`,
          zIndex: item.zIndex ?? 60,
          '--from-dx': `${dx}px`,
          '--from-dy': `${dy}px`,
          '--mid-dx': `${dx * 0.42}px`,
          '--mid-dy': `${dy * 0.42 - 36}px`,
          '--tilt': `${item.tiltDeg}deg`,
          '--anim-dur': `${item.durationMs}ms`,
          '--anim-delay': `${item.delayMs ?? 0}ms`,
        } as React.CSSProperties;

        const modeClass =
          item.mode === 'throw_bomb'
            ? 'anim-card--throw-bomb'
            : item.mode === 'throw_match'
              ? 'anim-card--throw-match'
              : item.mode === 'sweep'
                ? 'anim-card--sweep'
                : 'anim-card--throw-soft';

        return (
          <div key={item.key} className={`anim-card-wrap ${modeClass}`} style={style}>
            <HwatuCard
              card={item.card}
              size="md"
              showLabels={showLabels}
              highlighted={item.mode === 'throw_match' || item.mode === 'throw_bomb'}
            />
          </div>
        );
      })}

      {/* 2. True 3D Deck Flip Card */}
      {deckFlip && (
        <div
          key={deckFlip.key}
          className="deck-flip-stage"
          style={
            {
              left: `${deckFlip.x}px`,
              top: `${deckFlip.y}px`,
              '--flip-dur': `${deckFlip.durationMs}ms`,
            } as React.CSSProperties
          }
        >
          <div className="deck-flip-inner">
            <div className="deck-flip-face deck-flip-face--back">
              <HwatuCard faceDown size="md" />
            </div>
            <div className="deck-flip-face deck-flip-face--front">
              <HwatuCard card={deckFlip.card} size="md" showLabels={showLabels} highlighted />
            </div>
          </div>
        </div>
      )}

      {/* 3. Hangame-style Impact Bursts ("탁!", "착!", "쪽!", "쾅!", "뻑!") */}
      {impactBursts.map((burst) => (
        <div
          key={burst.key}
          className={`impact-burst impact-burst--${burst.variant}`}
          style={{ left: `${burst.x}px`, top: `${burst.y}px` }}
        >
          <div className="impact-flash" />
          <div className="impact-ring" />
          {burst.variant === 'heavy' && <div className="impact-ring impact-ring--outer" />}

          {/* Radial comic impact speed-lines */}
          <div className="impact-sparks">
            {SPARK_ANGLES.map((deg) => (
              <span
                key={deg}
                className="impact-spark-ray"
                style={{ '--ray-deg': `${deg}deg` } as React.CSSProperties}
              />
            ))}
          </div>

          {/* Twinkling star particles for matches / heavy / bonus */}
          {burst.variant !== 'ppuk' && (
            <div className="impact-stars">
              {STAR_OFFSETS.map((s, idx) => (
                <span
                  key={idx}
                  className="impact-star"
                  style={
                    {
                      '--star-x': `${s.dx}px`,
                      '--star-y': `${s.dy}px`,
                      '--star-delay': `${s.delay}ms`,
                    } as React.CSSProperties
                  }
                >
                  ✦
                </span>
              ))}
            </div>
          )}

          {/* Punchy Korean impact stamp */}
          <div className="impact-word">{burst.text}</div>
        </div>
      ))}
    </div>
  );
};
