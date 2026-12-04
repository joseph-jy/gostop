import React from 'react';
import { Card } from '../engine/types';

interface HwatuArtProps {
  card: Card;
}

function GwangSeal({ x = 22, y = 26, bi = false }: { x?: number; y?: number; bi?: boolean }) {
  return (
    <g>
      <circle
        cx={x}
        cy={y}
        r="12.5"
        fill={bi ? '#c92a2a' : '#d41f1b'}
        stroke="#ffd43b"
        strokeWidth="2.2"
      />
      <text
        x={x}
        y={y + 5}
        textAnchor="middle"
        fill="#fff8dc"
        fontSize="14"
        fontWeight="900"
        fontFamily="serif"
      >
        光
      </text>
    </g>
  );
}

function Ribbon({
  type,
}: {
  type: 'hongdan' | 'cheongdan' | 'chodan' | 'bi';
}) {
  const isBlue = type === 'cheongdan';
  const fill = isBlue ? '#1c4ed8' : type === 'bi' ? '#b91c1c' : '#dc2626';
  const stroke = isBlue ? '#1e3a8a' : '#7f1d1d';
  const hasText = type === 'hongdan' || type === 'cheongdan';

  return (
    <g transform="rotate(-10 50 72)">
      <path
        d="M16 44 Q50 38 84 44 L80 96 Q50 102 20 96 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="2"
      />
      <path
        d="M21 49 Q50 44 79 49"
        fill="none"
        stroke="rgba(255,255,255,0.45)"
        strokeWidth="1.5"
      />
      {hasText && (
        <g stroke="#fff8dc" strokeWidth="2.2" strokeLinecap="round" fill="none">
          <path d="M40 56 L60 56 M50 51 L50 66 M42 66 Q50 62 58 66" />
          <path d="M42 75 L58 75 M46 75 L46 86 M54 75 L54 86 M40 86 L60 86" />
        </g>
      )}
      {type === 'bi' && (
        <g stroke="#ffd43b" strokeWidth="1.8">
          <line x1="28" y1="54" x2="72" y2="86" />
          <line x1="28" y1="70" x2="62" y2="92" />
        </g>
      )}
    </g>
  );
}

function SsangPiSeal({ label = '雙', y = 30 }: { label?: string; y?: number }) {
  return (
    <g>
      <circle cx="74" cy={y} r="13" fill="#f59f00" stroke="#7c2d12" strokeWidth="2" />
      <text
        x="74"
        y={y + 5}
        textAnchor="middle"
        fill="#fff"
        fontSize="13"
        fontWeight="900"
        fontFamily="serif"
      >
        {label}
      </text>
    </g>
  );
}

function PineNeedles({ yBase = 128 }: { yBase?: number }) {
  return (
    <g>
      <path
        d={`M0 ${yBase} L100 ${yBase} L100 150 L0 150 Z`}
        fill="#1a472a"
      />
      <path d="M12 145 L24 98 L36 145 Z" fill="#14532d" />
      <path d="M36 145 L50 92 L64 145 Z" fill="#166534" />
      <path d="M62 145 L78 100 L92 145 Z" fill="#14532d" />
      <path d="M46 148 L50 112 L54 148 Z" fill="#5c3a21" />
      {/* Pine fans */}
      {[20, 50, 80].map((cx) => (
        <g key={cx} stroke="#0f3d21" strokeWidth="2.2" strokeLinecap="round">
          <line x1={cx} y1="115" x2={cx - 12} y2="100" />
          <line x1={cx} y1="115" x2={cx - 5} y2="96" />
          <line x1={cx} y1="115" x2={cx + 5} y2="96" />
          <line x1={cx} y1="115" x2={cx + 12} y2="100" />
        </g>
      ))}
    </g>
  );
}

function PlumBranch() {
  return (
    <g>
      <path
        d="M6 142 Q34 114 48 86 Q64 58 92 34"
        fill="none"
        stroke="#4a2e1b"
        strokeWidth="6"
        strokeLinecap="round"
      />
      <path
        d="M44 90 Q24 72 14 52"
        fill="none"
        stroke="#4a2e1b"
        strokeWidth="4"
        strokeLinecap="round"
      />
      {[
        [24, 62],
        [46, 86],
        [72, 54],
        [82, 38],
        [30, 118],
        [68, 108],
      ].map(([cx, cy], i) => (
        <g key={i} transform={`translate(${cx},${cy})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle
              key={a}
              cx={Math.cos((a * Math.PI) / 180) * 6.5}
              cy={Math.sin((a * Math.PI) / 180) * 6.5}
              r="5.2"
              fill={i % 2 === 0 ? '#f43f5e' : '#fb7185'}
              stroke="#9f1239"
              strokeWidth="0.9"
            />
          ))}
          <circle cx="0" cy="0" r="3" fill="#fde047" />
        </g>
      ))}
    </g>
  );
}

function CherryCanopy() {
  return (
    <g>
      <path d="M0 0 L100 0 L100 60 Q50 76 0 58 Z" fill="#fecdd3" />
      {[
        [18, 22],
        [42, 18],
        [66, 24],
        [84, 18],
        [30, 40],
        [56, 42],
        [78, 44],
      ].map(([cx, cy], i) => (
        <g key={i} transform={`translate(${cx},${cy})`}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle
              key={a}
              cx={Math.cos((a * Math.PI) / 180) * 5.8}
              cy={Math.sin((a * Math.PI) / 180) * 5.8}
              r="4.8"
              fill="#fb7185"
              stroke="#fff1f2"
              strokeWidth="0.8"
            />
          ))}
          <circle cx="0" cy="0" r="2.6" fill="#fef08a" />
        </g>
      ))}
    </g>
  );
}

function WisteriaVines() {
  return (
    <g>
      <path d="M0 0 L100 0 L100 18 Q50 26 0 18 Z" fill="#1e1b4b" />
      {[18, 38, 62, 82].map((x, col) => (
        <g key={x}>
          <line x1={x} y1="12" x2={x} y2={col % 2 === 0 ? 122 : 100} stroke="#312e81" strokeWidth="2.5" />
          {[28, 44, 60, 76, 92, 108].slice(0, col % 2 === 0 ? 6 : 4).map((y) => (
            <g key={y}>
              <ellipse cx={x - 5} cy={y} rx="5.5" ry="3.8" fill="#1f2937" />
              <ellipse cx={x + 5} cy={y + 4} rx="5.5" ry="3.8" fill="#3730a3" />
            </g>
          ))}
        </g>
      ))}
    </g>
  );
}

function IrisPlants() {
  return (
    <g>
      <rect x="0" y="114" width="100" height="36" fill="#1d4ed8" opacity="0.22" />
      {[16, 36, 54, 72, 86].map((x, i) => (
        <path
          key={x}
          d={`M${x} 148 Q${x + (i % 2 === 0 ? -10 : 10)} 96 ${x + (i % 2 === 0 ? 6 : -6)} 46`}
          fill="none"
          stroke="#15803d"
          strokeWidth="5"
          strokeLinecap="round"
        />
      ))}
      {[
        [24, 52],
        [52, 42],
        [78, 56],
      ].map(([cx, cy], i) => (
        <g key={i} transform={`translate(${cx},${cy})`}>
          <ellipse cx="0" cy="-7" rx="5.5" ry="9" fill="#6d28d9" />
          <ellipse cx="-8" cy="2" rx="7" ry="4.5" fill="#4c1d95" transform="rotate(-20)" />
          <ellipse cx="8" cy="2" rx="7" ry="4.5" fill="#5b21b6" transform="rotate(20)" />
          <circle cx="0" cy="0" r="3" fill="#fde047" />
        </g>
      ))}
    </g>
  );
}

function PeonyFlowers() {
  return (
    <g>
      {[
        [24, 124],
        [54, 110],
        [78, 126],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <ellipse cx={cx - 12} cy={cy + 8} rx="12" ry="7" fill="#15803d" transform={`rotate(-25 ${cx - 12} ${cy + 8})`} />
          <ellipse cx={cx + 12} cy={cy + 8} rx="12" ry="7" fill="#166534" transform={`rotate(25 ${cx + 12} ${cy + 8})`} />
        </g>
      ))}
      {[
        [30, 108, 18],
        [68, 114, 16],
      ].map(([cx, cy, r], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r={r} fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
          <circle cx={cx} cy={cy} r={r * 0.68} fill="#ef4444" stroke="#fca5a5" strokeWidth="1.2" />
          <circle cx={cx} cy={cy} r={r * 0.34} fill="#fde047" />
        </g>
      ))}
    </g>
  );
}

function RedClover() {
  return (
    <g>
      <path d="M8 148 Q30 100 22 40" fill="none" stroke="#991b1b" strokeWidth="4" />
      <path d="M50 148 Q56 96 44 36" fill="none" stroke="#991b1b" strokeWidth="4" />
      <path d="M86 148 Q72 102 82 44" fill="none" stroke="#991b1b" strokeWidth="4" />
      {[
        [20, 48],
        [28, 72],
        [18, 96],
        [46, 46],
        [54, 76],
        [44, 106],
        [80, 56],
        [76, 86],
        [84, 114],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <ellipse cx={cx - 6} cy={cy} rx="6" ry="4" fill="#dc2626" />
          <ellipse cx={cx + 6} cy={cy - 3} rx="6" ry="4" fill="#b91c1c" />
          <circle cx={cx} cy={cy + 4} r="3.5" fill="#15803d" />
        </g>
      ))}
    </g>
  );
}

function MoonHill({ withMoon = false }: { withMoon?: boolean }) {
  return (
    <g>
      <rect x="0" y="0" width="100" height="150" fill="#dc2626" />
      {withMoon && <circle cx="34" cy="40" r="22" fill="#fffbeb" />}
      <path d="M-8 150 Q50 58 108 150 Z" fill="#111827" />
    </g>
  );
}

function Chrysanthemum() {
  return (
    <g>
      <path d="M0 116 L100 116 L100 150 L0 150 Z" fill="#14532d" />
      {[
        [26, 114, '#f59e0b'],
        [68, 118, '#dc2626'],
        [48, 90, '#eab308'],
      ].map(([cx, cy, color], idx) => (
        <g key={idx} transform={`translate(${cx as number},${cy as number})`}>
          {Array.from({ length: 12 }).map((_, i) => (
            <ellipse
              key={i}
              cx="0"
              cy="-12"
              rx="4"
              ry="9"
              fill={color as string}
              stroke="#78350f"
              strokeWidth="0.7"
              transform={`rotate(${i * 30})`}
            />
          ))}
          <circle cx="0" cy="0" r="6" fill="#fef08a" stroke="#b45309" strokeWidth="1" />
        </g>
      ))}
    </g>
  );
}

function MapleLeaves() {
  return (
    <g>
      {[
        [22, 34, '#dc2626', 1],
        [72, 30, '#ea580c', 0.9],
        [48, 62, '#b91c1c', 1.1],
        [26, 112, '#ea580c', 1],
        [74, 118, '#dc2626', 1.05],
      ].map(([cx, cy, color, sc], idx) => (
        <g key={idx} transform={`translate(${cx as number},${cy as number}) scale(${sc as number})`}>
          <polygon
            points="0,-16 4,-6 15,-8 7,0 13,10 2,6 0,16 -2,6 -13,10 -7,0 -15,-8 -4,-6"
            fill={color as string}
            stroke="#7c2d12"
            strokeWidth="1"
          />
        </g>
      ))}
    </g>
  );
}

function Paulownia() {
  return (
    <g>
      <rect x="0" y="96" width="100" height="54" fill="#111827" />
      {/* Iconic 3 broad paulownia leaves */}
      <ellipse cx="22" cy="118" rx="18" ry="12" fill="#1f2937" stroke="#f59e0b" strokeWidth="1.5" />
      <ellipse cx="50" cy="108" rx="20" ry="14" fill="#111827" stroke="#f59e0b" strokeWidth="1.5" />
      <ellipse cx="78" cy="118" rx="18" ry="12" fill="#1f2937" stroke="#f59e0b" strokeWidth="1.5" />
      {/* Flower spikes */}
      {[34, 50, 66].map((x) => (
        <g key={x}>
          <line x1={x} y1="94" x2={x} y2="62" stroke="#7c3aed" strokeWidth="3" />
          {[66, 74, 82].map((y) => (
            <circle key={y} cx={x} cy={y} r="4.2" fill="#9333ea" stroke="#fde047" strokeWidth="0.8" />
          ))}
        </g>
      ))}
    </g>
  );
}

function RainWillow() {
  return (
    <g>
      <rect x="0" y="0" width="100" height="150" fill="#dbeafe" />
      {/* Rain streaks */}
      {[12, 26, 40, 56, 70, 84].map((x) => (
        <line
          key={x}
          x1={x}
          y1="6"
          x2={x - 10}
          y2="144"
          stroke="#64748b"
          strokeWidth="1.2"
          strokeDasharray="6 6"
        />
      ))}
      {/* Willow branches */}
      <path d="M100 8 Q74 28 70 76" fill="none" stroke="#15803d" strokeWidth="3" />
      <path d="M100 18 Q84 44 82 96" fill="none" stroke="#166534" strokeWidth="2.5" />
      <rect x="0" y="128" width="100" height="22" fill="#1e3a8a" />
    </g>
  );
}

export const HwatuArt: React.FC<HwatuArtProps> = ({ card }) => {
  // Bonus cards
  if (card.kind === 'bonus') {
    const isThree = card.piValue >= 3;
    return (
      <svg viewBox="0 0 100 150" className="hwatu-svg" aria-hidden="true">
        <defs>
          <linearGradient id={`bonusBg_${card.id}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={isThree ? '#fef08a' : '#fde68a'} />
            <stop offset="50%" stopColor={isThree ? '#f59e0b' : '#f97316'} />
            <stop offset="100%" stopColor={isThree ? '#b45309' : '#c2410c'} />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="100" height="150" fill={`url(#bonusBg_${card.id})`} />
        <rect
          x="7"
          y="7"
          width="86"
          height="136"
          rx="6"
          fill="none"
          stroke="#fffbeb"
          strokeWidth="2.5"
          strokeDasharray="4 3"
        />
        <circle cx="50" cy="60" r="28" fill="#7c2d12" stroke="#fef08a" strokeWidth="3" />
        <text
          x="50"
          y="69"
          textAnchor="middle"
          fill="#fef08a"
          fontSize="26"
          fontWeight="900"
        >
          +{card.piValue}피
        </text>
        <text
          x="50"
          y="112"
          textAnchor="middle"
          fill="#fffbeb"
          fontSize="15"
          fontWeight="900"
        >
          {isThree ? '보너스 쓰리피' : '보너스 쌍피'}
        </text>
        <text x="50" y="130" textAnchor="middle" fill="#fef3c7" fontSize="10" fontWeight="700">
          ★ 즉시 피 획득 ★
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 100 150" className="hwatu-svg" aria-hidden="true">
      {/* Default warm cream paper */}
      <rect x="0" y="0" width="100" height="150" fill="#fdf6e7" />

      {/* 1월 송학 */}
      {card.month === 1 && (
        <>
          {card.kind === 'gwang' && (
            <>
              <circle cx="54" cy="36" r="22" fill="#dc2626" />
              {/* White crane */}
              <g transform="translate(54,84)">
                <ellipse cx="0" cy="0" rx="18" ry="11" fill="#ffffff" stroke="#111827" strokeWidth="2" />
                <path d="M-10 -6 Q-22 -24 -12 -30" fill="none" stroke="#ffffff" strokeWidth="6" strokeLinecap="round" />
                <path d="M-10 -6 Q-22 -24 -12 -30" fill="none" stroke="#111827" strokeWidth="2" strokeLinecap="round" />
                <circle cx="-11" cy="-31" r="4.5" fill="#dc2626" />
                <path d="M-16 -31 L-24 -29" stroke="#111827" strokeWidth="2" />
                <path d="M8 -2 L22 6 L10 9 Z" fill="#111827" />
              </g>
              <PineNeedles yBase={118} />
              <GwangSeal x={22} y={24} />
            </>
          )}
          {card.kind === 'tti' && (
            <>
              <PineNeedles yBase={118} />
              <Ribbon type="hongdan" />
            </>
          )}
          {card.kind === 'pi' && (
            <>
              <PineNeedles yBase={92} />
              <circle cx={card.variant === 2 ? 72 : 30} cy="40" r="14" fill="#15803d" opacity="0.2" />
            </>
          )}
        </>
      )}

      {/* 2월 매조 */}
      {card.month === 2 && (
        <>
          <PlumBranch />
          {card.kind === 'yeol' && (
            /* Bush warbler (고도리) */
            <g transform="translate(52,58)">
              <ellipse cx="0" cy="0" rx="18" ry="11" fill="#65a30d" stroke="#1a2e05" strokeWidth="2" />
              <ellipse cx="-2" cy="4" rx="12" ry="6" fill="#fef08a" />
              <circle cx="-14" cy="-7" r="8" fill="#84cc16" stroke="#1a2e05" strokeWidth="2" />
              <circle cx="-16" cy="-8" r="2" fill="#111827" />
              <polygon points="-22,-7 -30,-4 -22,-2" fill="#f59e0b" />
              <path d="M14 -2 L28 -10 L24 4 Z" fill="#3f6212" />
            </g>
          )}
          {card.kind === 'tti' && <Ribbon type="hongdan" />}
        </>
      )}

      {/* 3월 벚꽃 */}
      {card.month === 3 && (
        <>
          <CherryCanopy />
          {card.kind === 'gwang' && (
            <>
              {/* Striped camp curtain (만막) */}
              <rect x="6" y="76" width="88" height="70" fill="#fffbeb" stroke="#7f1d1d" strokeWidth="2" />
              {[16, 36, 56, 76].map((x) => (
                <rect key={x} x={x} y="76" width="10" height="70" fill="#dc2626" />
              ))}
              <path d="M6 76 Q28 92 50 76 Q72 92 94 76" fill="none" stroke="#f59e0b" strokeWidth="4" />
              <GwangSeal x={22} y={24} />
            </>
          )}
          {card.kind === 'tti' && <Ribbon type="hongdan" />}
          {card.kind === 'pi' && (
            <path d="M18 148 Q50 96 84 148" fill="none" stroke="#881337" strokeWidth="4" opacity="0.35" />
          )}
        </>
      )}

      {/* 4월 흑싸리 */}
      {card.month === 4 && (
        <>
          <WisteriaVines />
          {card.kind === 'yeol' && (
            /* Cuckoo (고도리) */
            <g transform="translate(52,78) rotate(-14)">
              <ellipse cx="0" cy="0" rx="20" ry="9" fill="#92400e" stroke="#111827" strokeWidth="2" />
              <path d="M-8 -4 Q4 -26 22 -14 Q8 -4 -2 -2 Z" fill="#b45309" stroke="#111827" strokeWidth="1.5" />
              <circle cx="-18" cy="-3" r="6.5" fill="#78350f" stroke="#111827" strokeWidth="1.8" />
              <circle cx="-20" cy="-4" r="1.8" fill="#fff" />
              <polygon points="-24,-3 -31,-1 -24,1" fill="#fde047" />
              <path d="M18 0 L32 6 L22 9 Z" fill="#451a03" />
            </g>
          )}
          {card.kind === 'tti' && <Ribbon type="chodan" />}
        </>
      )}

      {/* 5월 난초 */}
      {card.month === 5 && (
        <>
          <IrisPlants />
          {card.kind === 'yeol' && (
            /* Zig-zag wooden bridge */
            <g>
              <polygon points="0,104 68,84 100,98 34,122" fill="#b45309" stroke="#451a03" strokeWidth="2.5" />
              <line x1="20" y1="98" x2="48" y2="115" stroke="#78350f" strokeWidth="2" />
              <line x1="44" y1="91" x2="72" y2="108" stroke="#78350f" strokeWidth="2" />
              <rect x="16" y="114" width="6" height="30" fill="#78350f" />
              <rect x="70" y="102" width="6" height="36" fill="#78350f" />
            </g>
          )}
          {card.kind === 'tti' && <Ribbon type="chodan" />}
        </>
      )}

      {/* 6월 모란 */}
      {card.month === 6 && (
        <>
          <PeonyFlowers />
          {card.kind === 'yeol' && (
            /* Butterfly */
            <g transform="translate(54,48)">
              <ellipse cx="-14" cy="-8" rx="14" ry="10" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2" />
              <ellipse cx="14" cy="-8" rx="14" ry="10" fill="#2563eb" stroke="#1e3a8a" strokeWidth="2" />
              <ellipse cx="-11" cy="7" rx="10" ry="8" fill="#f59e0b" stroke="#78350f" strokeWidth="1.8" />
              <ellipse cx="11" cy="7" rx="10" ry="8" fill="#f59e0b" stroke="#78350f" strokeWidth="1.8" />
              <ellipse cx="0" cy="0" rx="3.5" ry="14" fill="#111827" />
              <circle cx="-14" cy="-8" r="3.5" fill="#fef08a" />
              <circle cx="14" cy="-8" r="3.5" fill="#fef08a" />
            </g>
          )}
          {card.kind === 'tti' && <Ribbon type="cheongdan" />}
        </>
      )}

      {/* 7월 홍싸리 */}
      {card.month === 7 && (
        <>
          <RedClover />
          {card.kind === 'yeol' && (
            /* Wild boar */
            <g transform="translate(52,82)">
              <ellipse cx="0" cy="0" rx="26" ry="16" fill="#78350f" stroke="#1c1917" strokeWidth="2.5" />
              <ellipse cx="-20" cy="2" rx="10" ry="9" fill="#92400e" stroke="#1c1917" strokeWidth="2" />
              <circle cx="-22" cy="-2" r="2.2" fill="#fff" />
              <path d="M-26 6 Q-32 0 -28 -5" fill="none" stroke="#fefce8" strokeWidth="3" strokeLinecap="round" />
              <line x1="-12" y1="14" x2="-15" y2="26" stroke="#451a03" strokeWidth="4.5" strokeLinecap="round" />
              <line x1="12" y1="14" x2="15" y2="26" stroke="#451a03" strokeWidth="4.5" strokeLinecap="round" />
            </g>
          )}
          {card.kind === 'tti' && <Ribbon type="chodan" />}
        </>
      )}

      {/* 8월 공산 */}
      {card.month === 8 && (
        <>
          <MoonHill withMoon={card.kind === 'gwang'} />
          {card.kind === 'gwang' && <GwangSeal x={74} y={28} />}
          {card.kind === 'yeol' && (
            /* 3 flying geese (고도리) */
            <g stroke="#111827" strokeWidth="2.5" fill="#fffbeb" strokeLinecap="round">
              {[
                [28, 34],
                [56, 48],
                [74, 28],
              ].map(([x, y], i) => (
                <path
                  key={i}
                  d={`M${x - 14} ${y + 3} Q${x - 5} ${y - 9} ${x} ${y} Q${x + 6} ${y - 9} ${x + 14} ${y + 3}`}
                  fill="none"
                  stroke="#fffbeb"
                  strokeWidth="4"
                />
              ))}
              {[
                [28, 34],
                [56, 48],
                [74, 28],
              ].map(([x, y], i) => (
                <path
                  key={`b_${i}`}
                  d={`M${x - 14} ${y + 3} Q${x - 5} ${y - 9} ${x} ${y} Q${x + 6} ${y - 9} ${x + 14} ${y + 3}`}
                  fill="none"
                  stroke="#111827"
                  strokeWidth="2"
                />
              ))}
            </g>
          )}
        </>
      )}

      {/* 9월 국화 */}
      {card.month === 9 && (
        <>
          <Chrysanthemum />
          {card.kind === 'yeol' && (
            /* 국진 Sake cup with 壽 */
            <g transform="translate(50,48)">
              <ellipse cx="0" cy="0" rx="26" ry="20" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2.5" />
              <ellipse cx="0" cy="-2" rx="20" ry="14" fill="#ef4444" stroke="#fde047" strokeWidth="1.8" />
              <text
                x="0"
                y="5"
                textAnchor="middle"
                fill="#fef08a"
                fontSize="18"
                fontWeight="900"
                fontFamily="serif"
              >
                壽
              </text>
            </g>
          )}
          {card.kind === 'tti' && <Ribbon type="cheongdan" />}
        </>
      )}

      {/* 10월 단풍 */}
      {card.month === 10 && (
        <>
          <MapleLeaves />
          {card.kind === 'yeol' && (
            /* Deer */
            <g transform="translate(52,86)">
              <ellipse cx="0" cy="4" rx="20" ry="12" fill="#d97706" stroke="#451a03" strokeWidth="2" />
              <circle cx="-6" cy="2" r="2.2" fill="#fef3c7" />
              <circle cx="4" cy="5" r="2.2" fill="#fef3c7" />
              <circle cx="10" cy="0" r="2.2" fill="#fef3c7" />
              <path d="M-12 -2 L-16 -22" stroke="#d97706" strokeWidth="7" strokeLinecap="round" />
              <circle cx="-14" cy="-24" r="7" fill="#b45309" stroke="#451a03" strokeWidth="1.8" />
              <path d="M-16 -30 L-22 -40 M-12 -30 L-6 -40" stroke="#451a03" strokeWidth="2.2" strokeLinecap="round" />
              <line x1="-10" y1="14" x2="-12" y2="30" stroke="#78350f" strokeWidth="3.5" />
              <line x1="10" y1="14" x2="12" y2="30" stroke="#78350f" strokeWidth="3.5" />
            </g>
          )}
          {card.kind === 'tti' && <Ribbon type="cheongdan" />}
        </>
      )}

      {/* 11월 오동 */}
      {card.month === 11 && (
        <>
          <Paulownia />
          {card.kind === 'gwang' && (
            <>
              {/* Phoenix */}
              <g transform="translate(54,44)">
                <path d="M-24 6 Q-8 -22 24 -12 Q10 6 -24 6 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
                <path d="M-16 8 Q6 -8 28 6 Q4 18 -16 8 Z" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
                <circle cx="-18" cy="-4" r="6" fill="#2563eb" />
                <polygon points="-24,-4 -30,-2 -24,0" fill="#fde047" />
              </g>
              <GwangSeal x={22} y={24} />
            </>
          )}
          {card.piValue === 2 && <SsangPiSeal label="雙" y={32} />}
        </>
      )}

      {/* 12월 비 */}
      {card.month === 12 && (
        <>
          <RainWillow />
          {card.kind === 'gwang' && (
            <>
              {/* Scholar with umbrella (비광) */}
              <g transform="translate(46,72)">
                <path d="M-24 -18 Q0 -42 24 -18 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
                <line x1="0" y1="-18" x2="0" y2="12" stroke="#451a03" strokeWidth="2.5" />
                <circle cx="-4" cy="-4" r="7" fill="#fed7aa" stroke="#111827" strokeWidth="1.5" />
                <path d="M-16 42 L-10 4 L8 4 L14 42 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="2" />
              </g>
              <GwangSeal x={22} y={24} bi />
            </>
          )}
          {card.kind === 'yeol' && (
            /* Swallow */
            <g transform="translate(50,62)">
              <path d="M-24 -6 L0 6 L24 -10 L6 12 L-10 12 Z" fill="#1e293b" stroke="#0f172a" strokeWidth="1.5" />
              <circle cx="0" cy="4" r="5" fill="#dc2626" />
            </g>
          )}
          {card.kind === 'tti' && <Ribbon type="bi" />}
          {card.piValue === 2 && (
            <>
              {/* Lightning & swirl */}
              <polygon
                points="48,22 30,66 48,66 36,112 72,56 52,56"
                fill="#facc15"
                stroke="#b91c1c"
                strokeWidth="2.5"
              />
              <SsangPiSeal label="雙" y={30} />
            </>
          )}
        </>
      )}
    </svg>
  );
};
