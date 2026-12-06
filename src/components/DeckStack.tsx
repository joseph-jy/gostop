import React from 'react';
import { HwatuCard } from './HwatuCard';

interface DeckStackProps {
  count: number;
  lifting?: boolean;
}

const MAX_RENDERED_CARDS = 24;
const STEP_Y = 1.0; // Exact 1px vertical step per card for crisp, shimmer-free card seams
const STEP_X = 0.34; // Subtle right-side 3D thickness per card (px)

export const DeckStack: React.FC<DeckStackProps> = ({ count, lifting = false }) => {
  const clampedCount = Math.max(0, Math.min(MAX_RENDERED_CARDS, count));
  const layerCount = Math.max(0, clampedCount - 1);
  const topOffsetX = layerCount * STEP_X;
  const topOffsetY = layerCount * STEP_Y;

  // Ground shadow scales with stack height for physical depth on the green felt
  const shadowX = 2.5 + layerCount * 0.38;
  const shadowY = 3.5 + layerCount * 0.44;
  const shadowBlur = 6 + layerCount * 0.55;
  const shadowAlpha = Math.min(0.68, 0.38 + layerCount * 0.014);

  return (
    <div className="deck-stack-box">
      <div
        className={`deck-stack ${lifting ? 'deck-stack--lifting' : ''} ${
          clampedCount === 0 ? 'deck-stack--empty' : ''
        }`}
        data-deck-stack
        data-deck-count={count}
      >
        {clampedCount === 0 ? (
          <div className="deck-base-outline">
            <span className="deck-empty-text">패 없음</span>
          </div>
        ) : (
          <>
            {/* Dynamic ambient contact shadow on the felt */}
            <div
              className="deck-felt-shadow"
              aria-hidden="true"
              style={{
                boxShadow: `${shadowX.toFixed(1)}px ${shadowY.toFixed(1)}px ${shadowBlur.toFixed(
                  1
                )}px rgba(0, 0, 0, ${shadowAlpha.toFixed(2)})`,
              }}
            />

            {/* Individual stacked plastic Hwatu card edges from bottom (0) up to layerCount - 1 */}
            {Array.from({ length: layerCount }, (_, idx) => {
              const progress = layerCount > 1 ? idx / (layerCount - 1) : 1;
              const isEven = idx % 2 === 0;
              // Ambient occlusion: lower cards near the felt are deeper crimson, upper cards brighter
              const rBottom = Math.round(136 + progress * 44 + (isEven ? 10 : -12));
              const rRight = Math.round(162 + progress * 42 + (isEven ? 8 : -10));
              const gVal = Math.round(12 + progress * 8);
              const bVal = Math.round(12 + progress * 6);

              return (
                <div
                  key={idx}
                  className={`deck-card-slice ${idx === 0 ? 'deck-card-slice--base' : ''}`}
                  aria-hidden="true"
                  style={{
                    zIndex: idx + 1,
                    background: `linear-gradient(155deg, rgb(${rRight}, ${gVal + 2}, ${bVal + 2}) 0%, rgb(${rBottom}, ${gVal}, ${bVal}) 100%)`,
                    transform: `translate3d(${(-idx * STEP_X).toFixed(2)}px, ${(-idx * STEP_Y).toFixed(
                      2
                    )}px, 0)`,
                  }}
                />
              );
            })}

            {/* Top face-down Hwatu card sitting at current stack elevation */}
            <div
              className="deck-top-wrap"
              data-deck-top
              style={{
                zIndex: layerCount + 2,
                transform: `translate3d(${(-topOffsetX).toFixed(2)}px, ${(-topOffsetY).toFixed(
                  2
                )}px, 0)`,
              }}
            >
              <HwatuCard faceDown size="md" className="deck-top-card" />
            </div>
          </>
        )}
      </div>

      <div className="deck-count-label">남은 패 {count}장</div>
    </div>
  );
};
