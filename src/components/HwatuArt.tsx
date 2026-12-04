import React from 'react';
import { Card } from '../engine/types';

interface HwatuArtProps {
  card: Card;
}

const INK = '#151515';
const RED = '#e01e1e';
const RED_DARK = '#9e1111';
const PINK = '#ff7b93';
const GOLD = '#fbbf24';
const YELLOW = '#fde047';
const BLUE = '#1d5fd6';
const BLUE_LIGHT = '#60a5fa';
const WHITE = '#ffffff';

/** Traditional round red & gold 光 seal */
function GwangSeal({ x = 78, y = 128 }: { x?: number; y?: number }) {
  return (
    <g>
      <circle cx={x} cy={y} r="13.5" fill={RED} stroke={GOLD} strokeWidth="2.4" />
      <circle cx={x} cy={y} r="10.5" fill="none" stroke="#fff3bf" strokeWidth="0.9" opacity="0.7" />
      <text
        x={x}
        y={y + 5.2}
        textAnchor="middle"
        fill="#fffbeb"
        fontSize="14.5"
        fontWeight="900"
        fontFamily="'Batang', 'Gungsuh', Georgia, serif"
      >
        光
      </text>
    </g>
  );
}

/** Flowing Hwatu ribbon (홍단, 청단, 초단, 비띠) matching the crisp reference style */
function TraditionalRibbon({
  type,
  rotate = -14,
  x = 50,
  y = 66,
}: {
  type: 'hongdan' | 'cheongdan' | 'chodan' | 'bi';
  rotate?: number;
  x?: number;
  y?: number;
}) {
  const isBlue = type === 'cheongdan';
  const fill = isBlue ? BLUE : RED;
  const label = type === 'hongdan' ? '홍단' : type === 'cheongdan' ? '청단' : null;

  return (
    <g transform={`translate(${x},${y}) rotate(${rotate})`}>
      {/* Soft drop shadow for pop */}
      <path
        d="M-17 -50 Q-12 -14 -16 18 Q-19 42 -12 52 L14 48 Q9 28 13 0 Q17 -26 12 -52 Z"
        fill="rgba(0,0,0,0.22)"
        transform="translate(2.5, 3)"
      />
      {/* Main wavy ribbon */}
      <path
        d="M-17 -50 Q-12 -14 -16 18 Q-19 42 -12 52 L14 48 Q9 28 13 0 Q17 -26 12 -52 Z"
        fill={fill}
        stroke={INK}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      {/* Subtle sheen highlight */}
      <path
        d="M-10 -45 Q-7 -14 -10 18 Q-12 36 -8 45"
        fill="none"
        stroke="rgba(255,255,255,0.34)"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* Stylized Korean brush calligraphy for 홍단 / 청단 */}
      {label && (
        <g>
          <text
            x="-1"
            y="-14"
            textAnchor="middle"
            fill={INK}
            fontSize="16"
            fontWeight="900"
            fontFamily="'Apple SD Gothic Neo', 'Malgun Gothic', serif"
          >
            {label[0]}
          </text>
          <text
            x="0"
            y="16"
            textAnchor="middle"
            fill={INK}
            fontSize="16"
            fontWeight="900"
            fontFamily="'Apple SD Gothic Neo', 'Malgun Gothic', serif"
          >
            {label[1]}
          </text>
          {/* Decorative brush swirl beneath text */}
          <path
            d="M-6 27 Q0 34 6 28 Q2 38 -5 40"
            fill="none"
            stroke={INK}
            strokeWidth="2"
            strokeLinecap="round"
          />
        </g>
      )}
      {type === 'bi' && (
        <path
          d="M-8 -30 L8 -20 M-8 -10 L8 0 M-8 12 L8 22"
          stroke={GOLD}
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.85"
        />
      )}
    </g>
  );
}

/** Cute 5-petal plum / cherry blossom */
function CuteBlossom({
  cx,
  cy,
  r = 10,
  color = RED,
  inner = PINK,
  center = YELLOW,
  notched = false,
}: {
  cx: number;
  cy: number;
  r?: number;
  color?: string;
  inner?: string;
  center?: string;
  notched?: boolean;
}) {
  return (
    <g transform={`translate(${cx},${cy})`}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <g key={deg} transform={`rotate(${deg})`}>
          {notched ? (
            <path
              d={`M0 0 C${-r * 0.52} ${-r * 0.35}, ${-r * 0.62} ${-r * 1.08}, ${-r * 0.16} ${-r * 1.06} L0 ${-r * 0.85} L${r * 0.16} ${-r * 1.06} C${r * 0.62} ${-r * 1.08}, ${r * 0.52} ${-r * 0.35}, 0 0 Z`}
              fill={color}
              stroke={INK}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          ) : (
            <circle
              cx="0"
              cy={-r * 0.58}
              r={r * 0.48}
              fill={color}
              stroke={INK}
              strokeWidth="1.5"
            />
          )}
        </g>
      ))}
      <circle cx="0" cy="0" r={r * 0.44} fill={inner} opacity="0.55" />
      <circle cx="0" cy="0" r={r * 0.28} fill={center} stroke={INK} strokeWidth="1.2" />
    </g>
  );
}

/** Pine hill needle fan (yellow spiky tufts along black pine hills) */
function PineTuft({ x, y, scale = 1, rot = 0 }: { x: number; y: number; scale?: number; rot?: number }) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${scale})`}>
      {[-34, -17, 0, 17, 34].map((a) => (
        <line
          key={a}
          x1="0"
          y1="0"
          x2={Math.sin((a * Math.PI) / 180) * 11}
          y2={-Math.cos((a * Math.PI) / 180) * 11}
          stroke={GOLD}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      ))}
    </g>
  );
}

/** 1월 송학 */
function Month1({ card }: { card: Card }) {
  if (card.kind === 'gwang') {
    return (
      <g>
        {/* Big bright red rising sun */}
        <circle cx="72" cy="24" r="30" fill={RED} />
        {/* Black pine tree hills on right & bottom-left */}
        <path
          d="M58 152 Q62 96 72 64 Q83 38 102 36 L102 152 Z"
          fill={INK}
        />
        <path d="M-2 152 L-2 122 Q14 102 26 152 Z" fill={INK} />
        <PineTuft x={73} y={66} scale={0.95} rot={-22} />
        <PineTuft x={88} y={46} scale={0.9} rot={-10} />
        <PineTuft x={12} y={118} scale={0.8} rot={10} />

        {/* Cute detailed white crane standing proudly */}
        <g transform="translate(42, 93)">
          {/* Slender legs */}
          <line x1="-2" y1="22" x2="-4" y2="54" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          <line x1="6" y1="22" x2="10" y2="54" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
          {/* Black tail bustle */}
          <path
            d="M8 2 Q28 4 30 22 Q18 28 4 20 Z"
            fill={INK}
            stroke={INK}
            strokeWidth="1.5"
          />
          {/* Plump white body */}
          <ellipse cx="0" cy="6" rx="22" ry="16" fill={WHITE} stroke={INK} strokeWidth="2.3" />
          {/* Cute layered feather scallops */}
          <path d="M-10 4 Q-2 10 8 4" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
          <path d="M-6 11 Q2 16 12 10" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
          {/* Graceful S-neck */}
          <path
            d="M-12 -4 C-26 -18, -28 -44, -14 -50 C-8 -52, -4 -46, -8 -36 C-12 -24, -4 -14, 0 -6"
            fill={WHITE}
            stroke={INK}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          {/* Black neck stripe */}
          <path d="M-20 -36 Q-24 -22 -14 -10" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          {/* Head + cute red crown */}
          <circle cx="-13" cy="-49" r="7.5" fill={WHITE} stroke={INK} strokeWidth="2.1" />
          <path d="M-17 -55 Q-13 -61 -8 -55 Z" fill={RED} stroke={INK} strokeWidth="1.2" />
          {/* Cute eye & cheek */}
          <circle cx="-15.5" cy="-49.5" r="1.9" fill={INK} />
          <circle cx="-16.1" cy="-50.2" r="0.65" fill={WHITE} />
          <circle cx="-12.5" cy="-46.8" r="1.6" fill={PINK} opacity="0.7" />
          {/* Pointed golden-black beak */}
          <polygon points="-20,-50 -34,-45 -20,-45" fill={GOLD} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        </g>

        <GwangSeal x={79} y={130} />
      </g>
    );
  }

  if (card.kind === 'tti') {
    return (
      <g>
        {/* Bold black pine hill ridges */}
        <path
          d="M-4 152 L-4 72 Q12 36 28 84 Q48 118 68 78 Q86 42 104 70 L104 152 Z"
          fill={INK}
        />
        <PineTuft x={12} y={56} scale={0.9} rot={-8} />
        <PineTuft x={86} y={55} scale={0.95} rot={10} />
        <PineTuft x={48} y={100} scale={0.85} />
        <TraditionalRibbon type="hongdan" rotate={-16} x={48} y={64} />
      </g>
    );
  }

  // 피 1 & 피 2: iconic black pine peaks with golden needle fans
  const flip = card.variant === 3;
  return (
    <g transform={flip ? 'translate(100,0) scale(-1,1)' : undefined}>
      {/* Background peak */}
      <path
        d="M-4 152 L-4 82 Q12 42 26 98 Q46 122 58 64 Q76 12 94 56 L104 82 L104 152 Z"
        fill={INK}
      />
      {/* Subtle ridge highlight lines */}
      <path d="M58 66 Q72 28 86 64" fill="none" stroke="#2d2d2d" strokeWidth="2" />
      <PineTuft x={12} y={64} scale={0.95} rot={-6} />
      <PineTuft x={76} y={32} scale={1.08} rot={4} />
      <PineTuft x={42} y={102} scale={0.9} rot={-4} />
      <PineTuft x={92} y={64} scale={0.85} rot={18} />
    </g>
  );
}

/** 2월 매조 */
function Month2({ card }: { card: Card }) {
  if (card.kind === 'yeol') {
    return (
      <g>
        {/* Sweeping dark plum branches */}
        <path
          d="M-4 136 Q28 118 48 92 Q72 64 104 42"
          fill="none"
          stroke={INK}
          strokeWidth="9"
          strokeLinecap="round"
        />
        <path
          d="M42 98 Q68 106 96 126"
          fill="none"
          stroke={INK}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d="M52 86 Q28 46 6 20"
          fill="none"
          stroke={INK}
          strokeWidth="5"
          strokeLinecap="round"
        />
        {/* Plum blossoms framing the bird */}
        <CuteBlossom cx={82} cy={30} r={13} color={RED} inner={PINK} />
        <CuteBlossom cx={54} cy={22} r={10.5} color={RED} inner={PINK} />
        <CuteBlossom cx={18} cy={126} r={13} color={RED} inner={PINK} />
        <CuteBlossom cx={44} cy={136} r={11} color={RED} inner={PINK} />
        <CuteBlossom cx={84} cy={112} r={12} color={RED} inner={PINK} />
        <CuteBlossom cx={92} cy={78} r={9.5} color={RED} inner={PINK} />

        {/* Adorable Blue & Yellow Bush Warbler (고도리) */}
        <g transform="translate(50, 68)">
          {/* Little feet gripping branch */}
          <path d="M-2 18 L-6 27 M6 18 L4 27" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          {/* Blue tail feathers */}
          <path
            d="M16 4 L40 20 L34 26 L12 14 Z"
            fill={BLUE}
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Plump yellow belly + blue back */}
          <ellipse cx="0" cy="4" rx="22" ry="15" fill={YELLOW} stroke={INK} strokeWidth="2.3" />
          <path
            d="M-18 -2 Q-4 -18 18 -6 Q22 4 10 8 Q-4 4 -18 -2 Z"
            fill={BLUE}
            stroke={INK}
            strokeWidth="2.1"
          />
          {/* Cute wing feather */}
          <path
            d="M-4 -2 Q12 -6 20 5 Q8 12 -4 5 Z"
            fill={BLUE_LIGHT}
            stroke={INK}
            strokeWidth="1.9"
          />
          {/* Cute round head */}
          <circle cx="-16" cy="-12" r="12" fill={BLUE} stroke={INK} strokeWidth="2.2" />
          {/* Yellow cheek patch */}
          <path d="M-25 -10 Q-18 -2 -8 -6 Q-12 -14 -25 -10 Z" fill={YELLOW} />
          {/* Big shiny cute eye + rosy blush */}
          <circle cx="-19" cy="-14" r="3" fill={INK} />
          <circle cx="-20" cy="-15.2" r="1.1" fill={WHITE} />
          <circle cx="-15" cy="-9.5" r="2.2" fill={PINK} opacity="0.8" />
          {/* Cute orange beak */}
          <polygon points="-27,-13 -37,-10 -27,-7" fill={GOLD} stroke={INK} strokeWidth="1.7" strokeLinejoin="round" />
        </g>
      </g>
    );
  }

  if (card.kind === 'tti') {
    return (
      <g>
        <path
          d="M6 148 Q26 106 42 74 Q64 38 96 14"
          fill="none"
          stroke={INK}
          strokeWidth="8"
          strokeLinecap="round"
        />
        <path
          d="M36 86 Q64 96 92 118"
          fill="none"
          stroke={INK}
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <CuteBlossom cx={22} cy={128} r={13} />
        <CuteBlossom cx={76} cy={128} r={12} />
        <CuteBlossom cx={82} cy={32} r={12.5} />
        <CuteBlossom cx={20} cy={38} r={10.5} />
        <CuteBlossom cx={52} cy={138} r={10} />
        <TraditionalRibbon type="hongdan" rotate={-14} x={50} y={70} />
      </g>
    );
  }

  // 피 1 & 피 2: lush cute red plum blossoms on dark ink branches
  const alt = card.variant === 3;
  return (
    <g transform={alt ? 'translate(100,0) scale(-1,1)' : undefined}>
      <path
        d="M-4 148 Q32 132 54 106 Q74 80 86 24"
        fill="none"
        stroke={INK}
        strokeWidth="8.5"
        strokeLinecap="round"
      />
      <path
        d="M42 118 Q24 88 22 44"
        fill="none"
        stroke={INK}
        strokeWidth="5.5"
        strokeLinecap="round"
      />
      <path
        d="M54 104 Q76 112 96 100"
        fill="none"
        stroke={INK}
        strokeWidth="5"
        strokeLinecap="round"
      />
      <CuteBlossom cx={24} cy={112} r={13.5} />
      <CuteBlossom cx={52} cy={124} r={14} />
      <CuteBlossom cx={78} cy={114} r={12.5} />
      <CuteBlossom cx={34} cy={80} r={12} />
      <CuteBlossom cx={66} cy={82} r={13} />
      <CuteBlossom cx={82} cy={52} r={11.5} />
      <CuteBlossom cx={22} cy={54} r={10} />
      {/* Tiny cute crimson buds */}
      <circle cx={60} cy={46} r="4.5" fill={RED} stroke={INK} strokeWidth="1.4" />
      <circle cx={40} cy={34} r="4" fill={RED} stroke={INK} strokeWidth="1.4" />
    </g>
  );
}

/** 3월 벚꽃 */
function Month3({ card }: { card: Card }) {
  if (card.kind === 'gwang') {
    return (
      <g>
        {/* Top cherry blossom canopy */}
        <path d="M-2 -2 L102 -2 L102 64 Q50 78 -2 62 Z" fill="#ffe4e8" />
        <path d="M0 16 Q50 38 100 18" fill="none" stroke={INK} strokeWidth="5" />
        <CuteBlossom cx={18} cy={22} r={12.5} color={RED} inner={WHITE} notched />
        <CuteBlossom cx={48} cy={16} r={13.5} color={PINK} inner={WHITE} notched />
        <CuteBlossom cx={80} cy={20} r={13} color={RED} inner={WHITE} notched />
        <CuteBlossom cx={32} cy={44} r={12.5} color={RED} inner={WHITE} notched />
        <CuteBlossom cx={66} cy={42} r={13} color={PINK} inner={WHITE} notched />
        <CuteBlossom cx={88} cy={50} r={10} color={RED} inner={WHITE} notched />

        {/* Iconic camp curtain (만막 / 휘장) */}
        <g>
          {/* Curtain top red/white scalloped drape */}
          <path
            d="M0 72 L100 72 L100 152 L0 152 Z"
            fill={INK}
          />
          {/* White & red curtain band */}
          <path
            d="M0 72 Q25 84 50 72 Q75 84 100 72 L100 96 Q75 106 50 96 Q25 106 0 96 Z"
            fill={WHITE}
            stroke={INK}
            strokeWidth="2.2"
          />
          <path
            d="M0 80 Q25 91 50 80 Q75 91 100 80 L100 90 Q75 100 50 90 Q25 100 0 90 Z"
            fill={RED}
          />
          {/* Decorative golden rope & knots */}
          <path
            d="M0 73 Q25 83 50 73 Q75 83 100 73"
            fill="none"
            stroke={GOLD}
            strokeWidth="3.5"
          />
          <circle cx="50" cy="75" r="4.5" fill={RED} stroke={GOLD} strokeWidth="1.5" />
          {/* Vertical curtain pleats & red bottom band */}
          <rect x="0" y="132" width="100" height="20" fill={RED} />
          {[20, 40, 60, 80].map((lx) => (
            <line key={lx} x1={lx} y1="98" x2={lx} y2="132" stroke="#333" strokeWidth="1.5" />
          ))}
        </g>

        <GwangSeal x={22} y={132} />
      </g>
    );
  }

  if (card.kind === 'tti') {
    return (
      <g>
        <path d="M8 148 Q38 110 56 76 Q76 40 94 10" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
        <path d="M44 96 Q20 82 6 58" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
        <CuteBlossom cx={20} cy={28} r={12.5} color={RED} inner={WHITE} notched />
        <CuteBlossom cx={80} cy={24} r={13} color={PINK} inner={WHITE} notched />
        <CuteBlossom cx={82} cy={78} r={12.5} color={RED} inner={WHITE} notched />
        <CuteBlossom cx={18} cy={104} r={12} color={PINK} inner={WHITE} notched />
        <CuteBlossom cx={76} cy={128} r={13} color={RED} inner={WHITE} notched />
        <CuteBlossom cx={34} cy={136} r={11} color={RED} inner={WHITE} notched />
        <TraditionalRibbon type="hongdan" rotate={-10} x={48} y={70} />
      </g>
    );
  }

  // 피 1 & 피 2: lush cherry blossoms on graceful dark branches
  const alt = card.variant === 3;
  return (
    <g transform={alt ? 'translate(100,0) scale(-1,1)' : undefined}>
      <path d="M84 152 Q66 106 54 68 Q44 36 16 14" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d="M62 96 Q26 108 8 128" fill="none" stroke={INK} strokeWidth="5.5" strokeLinecap="round" />
      <path d="M52 64 Q76 46 92 26" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <CuteBlossom cx={24} cy={26} r={13} color={RED} inner={WHITE} notched />
      <CuteBlossom cx={64} cy={22} r={12} color={PINK} inner={WHITE} notched />
      <CuteBlossom cx={84} cy={46} r={13} color={RED} inner={WHITE} notched />
      <CuteBlossom cx={36} cy={62} r={13.5} color={PINK} inner={WHITE} notched />
      <CuteBlossom cx={72} cy={84} r={12.5} color={RED} inner={WHITE} notched />
      <CuteBlossom cx={22} cy={108} r={13.5} color={RED} inner={WHITE} notched />
      <CuteBlossom cx={54} cy={126} r={12.5} color={PINK} inner={WHITE} notched />
      <CuteBlossom cx={84} cy={124} r={11} color={RED} inner={WHITE} notched />
    </g>
  );
}

/** Cascading black wisteria vine column for 4월 흑싸리 */
function WisteriaStrand({ x, yStart, count }: { x: number; yStart: number; count: number }) {
  return (
    <g>
      <path
        d={`M${x} ${yStart} Q${x - 4} ${yStart + count * 10} ${x + 2} ${yStart + count * 17}`}
        fill="none"
        stroke={INK}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {Array.from({ length: count }).map((_, i) => {
        const y = yStart + 10 + i * 15;
        return (
          <g key={i}>
            <ellipse
              cx={x - 6.5}
              cy={y}
              rx="6"
              ry="3.6"
              fill={INK}
              transform={`rotate(-24 ${x - 6.5} ${y})`}
            />
            <ellipse
              cx={x + 6.5}
              cy={y + 4}
              rx="6"
              ry="3.6"
              fill={INK}
              transform={`rotate(24 ${x + 6.5} ${y + 4})`}
            />
          </g>
        );
      })}
    </g>
  );
}

/** 4월 흑싸리 */
function Month4({ card }: { card: Card }) {
  if (card.kind === 'yeol') {
    return (
      <g>
        {/* Warm red moon/cloud corner accent */}
        <path d="M0 0 L42 0 Q30 22 0 34 Z" fill={RED} opacity="0.9" />
        {/* Cascading wisteria vines */}
        <WisteriaStrand x={24} yStart={8} count={4} />
        <WisteriaStrand x={78} yStart={4} count={7} />
        <WisteriaStrand x={50} yStart={88} count={3} />

        {/* Adorable Golden Cuckoo Bird flying upward-left (고도리) */}
        <g transform="translate(50, 56) rotate(-18)">
          {/* Back wing */}
          <path
            d="M2 -6 Q18 -34 38 -20 Q24 -4 8 -2 Z"
            fill={GOLD}
            stroke={INK}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Tail */}
          <path d="M18 4 L40 16 L32 22 L12 10 Z" fill={GOLD} stroke={INK} strokeWidth="2" />
          {/* Chubby body */}
          <ellipse cx="0" cy="4" rx="21" ry="11.5" fill={YELLOW} stroke={INK} strokeWidth="2.2" />
          {/* Front wing */}
          <path
            d="M-6 2 Q12 -14 28 -2 Q14 14 -6 8 Z"
            fill={GOLD}
            stroke={INK}
            strokeWidth="2"
          />
          {/* Head */}
          <circle cx="-18" cy="-2" r="9.5" fill={YELLOW} stroke={INK} strokeWidth="2.1" />
          {/* Cute eye & cheek */}
          <circle cx="-20.5" cy="-3.5" r="2.4" fill={INK} />
          <circle cx="-21.3" cy="-4.3" r="0.85" fill={WHITE} />
          <circle cx="-17" cy="1" r="2" fill={PINK} opacity="0.8" />
          {/* Cute beak */}
          <polygon points="-27,-3 -37,-1 -27,2" fill={RED} stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        </g>
      </g>
    );
  }

  if (card.kind === 'tti') {
    return (
      <g>
        <WisteriaStrand x={16} yStart={4} count={8} />
        <WisteriaStrand x={44} yStart={2} count={7} />
        <WisteriaStrand x={76} yStart={6} count={8} />
        <TraditionalRibbon type="chodan" rotate={-16} x={50} y={70} />
      </g>
    );
  }

  // 피 1 & 피 2
  const alt = card.variant === 3;
  return (
    <g>
      <WisteriaStrand x={16} yStart={alt ? 22 : 8} count={alt ? 7 : 8} />
      <WisteriaStrand x={40} yStart={4} count={8} />
      <WisteriaStrand x={64} yStart={12} count={8} />
      <WisteriaStrand x={86} yStart={4} count={7} />
      {alt && (
        /* Cute decorative little cloud wisp matching reference 4월 피2 */
        <path
          d="M6 18 Q10 10 18 14 Q24 8 28 16 Q26 24 16 24 Q8 26 6 18 Z"
          fill={WHITE}
          stroke={INK}
          strokeWidth="1.6"
        />
      )}
    </g>
  );
}

/** Crisp cobalt-blue Iris bloom */
function IrisFlower({ cx, cy, scale = 1 }: { cx: number; cy: number; scale?: number }) {
  return (
    <g transform={`translate(${cx},${cy}) scale(${scale})`}>
      {/* Top upright petal */}
      <path
        d="M0 0 C-10 -12, -8 -28, 0 -30 C8 -28, 10 -12, 0 0 Z"
        fill={BLUE}
        stroke={INK}
        strokeWidth="2"
      />
      {/* Left & right drooping petals */}
      <path
        d="M0 -4 C-14 -12, -26 -2, -22 10 C-14 14, -4 8, 0 -4 Z"
        fill={BLUE}
        stroke={INK}
        strokeWidth="2"
      />
      <path
        d="M0 -4 C14 -12, 26 -2, 22 10 C14 14, 4 8, 0 -4 Z"
        fill={BLUE}
        stroke={INK}
        strokeWidth="2"
      />
      {/* Center yellow highlights */}
      <ellipse cx="0" cy="-10" rx="3.2" ry="6.5" fill={YELLOW} />
      <ellipse cx="-8" cy="2" rx="4.5" ry="2.5" fill={BLUE_LIGHT} transform="rotate(-25 -8 2)" />
      <ellipse cx="8" cy="2" rx="4.5" ry="2.5" fill={BLUE_LIGHT} transform="rotate(25 8 2)" />
    </g>
  );
}

/** 5월 난초 */
function Month5({ card }: { card: Card }) {
  const blades = (
    <g>
      <path d="M6 152 Q18 92 10 22 Q24 72 22 152 Z" fill={INK} />
      <path d="M26 152 Q36 86 48 16 Q46 84 42 152 Z" fill={INK} />
      <path d="M52 152 Q62 94 78 24 Q72 88 68 152 Z" fill={INK} />
      <path d="M78 152 Q86 102 96 42 Q94 98 92 152 Z" fill={INK} />
    </g>
  );

  if (card.kind === 'yeol') {
    return (
      <g>
        {blades}
        <IrisFlower cx={28} cy={52} scale={0.9} />
        <IrisFlower cx={70} cy={44} scale={0.95} />
        {/* Crisp blue pond water */}
        <path d="M0 118 Q25 112 50 118 Q75 124 100 118 L100 152 L0 152 Z" fill={BLUE_LIGHT} opacity="0.55" />
        {/* Iconic bright yellow wooden zig-zag bridge (팔교) */}
        <g>
          {/* Bridge posts */}
          <rect x="14" y="122" width="7" height="30" fill="#b45309" stroke={INK} strokeWidth="1.8" />
          <rect x="74" y="114" width="7" height="38" fill="#b45309" stroke={INK} strokeWidth="1.8" />
          {/* First plank span */}
          <polygon
            points="-4,116 66,94 82,106 12,132"
            fill={GOLD}
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Second plank span */}
          <polygon
            points="44,110 104,128 96,146 32,126"
            fill={YELLOW}
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* Plank joint lines */}
          <line x1="20" y1="108" x2="34" y2="122" stroke={INK} strokeWidth="1.5" />
          <line x1="42" y1="102" x2="56" y2="115" stroke={INK} strokeWidth="1.5" />
          <line x1="64" y1="116" x2="56" y2="134" stroke={INK} strokeWidth="1.5" />
          <line x1="84" y1="122" x2="76" y2="140" stroke={INK} strokeWidth="1.5" />
        </g>
      </g>
    );
  }

  if (card.kind === 'tti') {
    return (
      <g>
        {blades}
        <IrisFlower cx={26} cy={46} scale={0.85} />
        <IrisFlower cx={74} cy={52} scale={0.9} />
        <TraditionalRibbon type="chodan" rotate={-16} x={50} y={76} />
      </g>
    );
  }

  const alt = card.variant === 3;
  return (
    <g transform={alt ? 'translate(100,0) scale(-1,1)' : undefined}>
      {blades}
      <IrisFlower cx={34} cy={72} scale={1.05} />
      <IrisFlower cx={72} cy={56} scale={0.92} />
    </g>
  );
}

/** Lush multi-layered red peony bloom */
function PeonyBloom({ cx, cy, r = 24 }: { cx: number; cy: number; r?: number }) {
  return (
    <g transform={`translate(${cx},${cy})`}>
      {/* Outer scalloped petals */}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <circle
          key={deg}
          cx={Math.cos((deg * Math.PI) / 180) * r * 0.56}
          cy={Math.sin((deg * Math.PI) / 180) * r * 0.56}
          r={r * 0.48}
          fill={RED}
          stroke={INK}
          strokeWidth="1.9"
        />
      ))}
      {/* Middle ruffled petals */}
      {[22, 82, 142, 202, 262, 322].map((deg) => (
        <circle
          key={deg}
          cx={Math.cos((deg * Math.PI) / 180) * r * 0.34}
          cy={Math.sin((deg * Math.PI) / 180) * r * 0.34}
          r={r * 0.36}
          fill="#f43f5e"
          stroke={INK}
          strokeWidth="1.6"
        />
      ))}
      {/* Center golden stamen */}
      <circle cx="0" cy="0" r={r * 0.25} fill={GOLD} stroke={INK} strokeWidth="1.6" />
      <circle cx="-2" cy="-2" r={r * 0.08} fill={YELLOW} />
    </g>
  );
}

/** Bold black scalloped peony leaves radiating neatly behind a flower */
function PeonyLeafCluster({ cx, cy, scale = 1 }: { cx: number; cy: number; scale?: number }) {
  return (
    <g transform={`translate(${cx},${cy}) scale(${scale})`}>
      {[
        [-22, -16, -42],
        [22, -18, 40],
        [-24, 14, -125],
        [24, 16, 128],
        [0, 26, 180],
      ].map(([lx, ly, rot], idx) => (
        <path
          key={idx}
          d="M0 0 C-10 -6, -15 -18, -6 -24 C-2 -20, 0 -27, 5 -25 C12 -20, 15 -10, 6 -3 Z"
          fill={INK}
          transform={`translate(${lx * 0.55},${ly * 0.55}) rotate(${rot})`}
        />
      ))}
    </g>
  );
}

/** Cute butterfly for 6월 모란 */
function CuteButterfly({ x, y, rot = 0, scale = 1 }: { x: number; y: number; rot?: number; scale?: number }) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${scale})`}>
      {/* Upper wings */}
      <ellipse cx="-12" cy="-6" rx="13" ry="9" fill={GOLD} stroke={INK} strokeWidth="1.9" transform="rotate(-18 -12 -6)" />
      <ellipse cx="12" cy="-6" rx="13" ry="9" fill={GOLD} stroke={INK} strokeWidth="1.9" transform="rotate(18 12 -6)" />
      {/* Lower wings */}
      <ellipse cx="-9" cy="7" rx="9" ry="7" fill={YELLOW} stroke={INK} strokeWidth="1.8" />
      <ellipse cx="9" cy="7" rx="9" ry="7" fill={YELLOW} stroke={INK} strokeWidth="1.8" />
      {/* Red wing spots */}
      <circle cx="-13" cy="-6" r="4" fill={RED} />
      <circle cx="13" cy="-6" r="4" fill={RED} />
      <circle cx="-9" cy="7" r="2.6" fill={RED} />
      <circle cx="9" cy="7" r="2.6" fill={RED} />
      {/* Body & cute antennae */}
      <ellipse cx="0" cy="1" rx="3" ry="11" fill={INK} />
      <path d="M-1 -9 Q-6 -16 -9 -15 M1 -9 Q6 -16 9 -15" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" />
    </g>
  );
}

/** 6월 모란 */
function Month6({ card }: { card: Card }) {
  if (card.kind === 'yeol') {
    return (
      <g>
        <PeonyLeafCluster cx={62} cy={42} scale={1.15} />
        <PeonyLeafCluster cx={20} cy={22} scale={0.78} />
        <PeonyBloom cx={62} cy={42} r={25} />
        <PeonyBloom cx={20} cy={22} r={16} />
        {/* Two adorable fluttering butterflies at bottom */}
        <CuteButterfly x={36} y={108} rot={-18} scale={0.95} />
        <CuteButterfly x={72} y={128} rot={16} scale={0.82} />
      </g>
    );
  }

  if (card.kind === 'tti') {
    return (
      <g>
        <PeonyLeafCluster cx={72} cy={38} scale={1.0} />
        <PeonyLeafCluster cx={28} cy={112} scale={1.12} />
        <PeonyBloom cx={72} cy={38} r={22} />
        <PeonyBloom cx={28} cy={112} r={24} />
        <TraditionalRibbon type="cheongdan" rotate={-16} x={52} y={76} />
      </g>
    );
  }

  const alt = card.variant === 3;
  return (
    <g transform={alt ? 'translate(100,0) scale(-1,1)' : undefined}>
      <PeonyLeafCluster cx={72} cy={36} scale={0.95} />
      <PeonyLeafCluster cx={42} cy={96} scale={1.25} />
      <PeonyBloom cx={42} cy={96} r={27} />
      <PeonyBloom cx={72} cy={36} r={20} />
    </g>
  );
}

/** Alternating red & black bush-clover strand for 7월 홍싸리 */
function RedCloverStrand({
  x,
  yStart,
  count,
  curve = 8,
}: {
  x: number;
  yStart: number;
  count: number;
  curve?: number;
}) {
  return (
    <g>
      <path
        d={`M${x} ${yStart} Q${x + curve} ${yStart + count * 9} ${x - curve * 0.4} ${yStart + count * 17}`}
        fill="none"
        stroke={INK}
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      {Array.from({ length: count }).map((_, i) => {
        const y = yStart + 9 + i * 15;
        const dx = Math.sin((i / Math.max(1, count)) * Math.PI) * curve * 0.45;
        const leftRed = i % 2 === 0;
        return (
          <g key={i}>
            <ellipse
              cx={x + dx - 6.5}
              cy={y}
              rx="6.2"
              ry="3.6"
              fill={leftRed ? RED : INK}
              transform={`rotate(-26 ${x + dx - 6.5} ${y})`}
            />
            <ellipse
              cx={x + dx + 6.5}
              cy={y + 4}
              rx="6.2"
              ry="3.6"
              fill={leftRed ? INK : RED}
              transform={`rotate(26 ${x + dx + 6.5} ${y + 4})`}
            />
          </g>
        );
      })}
    </g>
  );
}

/** 7월 홍싸리 */
function Month7({ card }: { card: Card }) {
  if (card.kind === 'yeol') {
    return (
      <g>
        <RedCloverStrand x={20} yStart={4} count={5} curve={10} />
        <RedCloverStrand x={54} yStart={2} count={4} curve={-8} />
        <RedCloverStrand x={84} yStart={6} count={6} curve={-10} />

        {/* Adorable Chubby Golden Wild Boar (멧돼지) */}
        <g transform="translate(50, 102)">
          {/* Cute little legs */}
          <path d="M-16 14 L-20 28 M-6 16 L-8 28 M12 16 L10 28 M22 14 L26 27" stroke={INK} strokeWidth="4.2" strokeLinecap="round" />
          {/* Curly cute tail */}
          <path d="M29 0 Q37 -6 35 -12" fill="none" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
          {/* Plump golden body */}
          <ellipse cx="4" cy="2" rx="28" ry="18" fill={GOLD} stroke={INK} strokeWidth="2.4" />
          {/* Cute dark boar stripes along back */}
          <path d="M-8 -12 Q4 -8 18 -11" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M-4 -6 Q8 -2 22 -5" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" />
          <path d="M0 0 Q10 3 22 1" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
          {/* Perky ear */}
          <ellipse cx="-12" cy="-14" rx="5.5" ry="7.5" fill={GOLD} stroke={INK} strokeWidth="2" transform="rotate(-25 -12 -14)" />
          {/* Cute snout */}
          <path
            d="M-22 -8 L-36 -2 L-34 8 L-18 10 Z"
            fill={GOLD}
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <ellipse cx="-35" cy="3" rx="3.2" ry="5" fill={PINK} stroke={INK} strokeWidth="1.7" />
          {/* Tiny cute white upturned tusk */}
          <path d="M-26 9 Q-34 6 -32 -1" fill="none" stroke={WHITE} strokeWidth="3.2" strokeLinecap="round" />
          <path d="M-26 9 Q-34 6 -32 -1" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
          {/* Cute shiny eye & blush */}
          <circle cx="-18" cy="-3" r="2.6" fill={INK} />
          <circle cx="-18.8" cy="-4" r="0.9" fill={WHITE} />
          <circle cx="-13" cy="2.5" r="2.4" fill={PINK} opacity="0.75" />
        </g>
      </g>
    );
  }

  if (card.kind === 'tti') {
    return (
      <g>
        <RedCloverStrand x={18} yStart={4} count={8} curve={8} />
        <RedCloverStrand x={50} yStart={2} count={8} curve={-8} />
        <RedCloverStrand x={82} yStart={6} count={8} curve={-10} />
        <TraditionalRibbon type="chodan" rotate={14} x={48} y={70} />
      </g>
    );
  }

  const alt = card.variant === 3;
  return (
    <g transform={alt ? 'translate(100,0) scale(-1,1)' : undefined}>
      <RedCloverStrand x={18} yStart={4} count={8} curve={10} />
      <RedCloverStrand x={44} yStart={8} count={8} curve={-8} />
      <RedCloverStrand x={70} yStart={2} count={8} curve={9} />
      <RedCloverStrand x={90} yStart={16} count={7} curve={-6} />
    </g>
  );
}

/** Cute flying wild goose for 8월 열끗 (고도리) */
function CuteGoose({ x, y, scale = 1, rot = 0 }: { x: number; y: number; scale?: number; rot?: number }) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${scale})`}>
      {/* Back wing */}
      <path d="M-2 -3 Q-14 -20 -26 -14 Q-16 -2 -4 0 Z" fill={GOLD} stroke={INK} strokeWidth="1.8" />
      {/* Body */}
      <ellipse cx="0" cy="2" rx="13" ry="6" fill={RED} stroke={INK} strokeWidth="1.9" />
      {/* Front wing */}
      <path d="M2 0 Q16 -18 28 -10 Q18 4 4 4 Z" fill={YELLOW} stroke={INK} strokeWidth="1.8" />
      {/* Neck & cute head */}
      <path d="M-11 0 Q-18 -6 -22 -4" fill="none" stroke={RED} strokeWidth="4.5" strokeLinecap="round" />
      <circle cx="-22" cy="-4" r="4" fill={RED} stroke={INK} strokeWidth="1.6" />
      <circle cx="-23" cy="-4.5" r="1.2" fill={INK} />
      <polygon points="-26,-4 -31,-2 -26,-1" fill={GOLD} stroke={INK} strokeWidth="1.1" />
    </g>
  );
}

/** 8월 공산 */
function Month8({ card }: { card: Card }) {
  if (card.kind === 'gwang') {
    return (
      <g>
        {/* Vivid iconic crimson sky */}
        <rect x="0" y="0" width="100" height="150" fill={RED} />
        {/* Huge crisp pure white full moon */}
        <circle cx="50" cy="48" r="30" fill={WHITE} />
        {/* Smooth jet-black mountain dome */}
        <path d="M-8 152 Q50 56 108 152 Z" fill={INK} />
        <GwangSeal x={23} y={128} />
      </g>
    );
  }

  if (card.kind === 'yeol') {
    return (
      <g>
        {/* Smooth jet-black mountain dome */}
        <path d="M-8 152 Q50 58 108 152 Z" fill={INK} />
        {/* 3 adorable soaring red-and-gold geese (고도리) */}
        <CuteGoose x={34} y={28} scale={0.78} rot={-6} />
        <CuteGoose x={74} y={32} scale={0.75} rot={-12} />
        <CuteGoose x={54} y={62} scale={0.85} rot={-8} />
      </g>
    );
  }

  // 피 1 & 피 2: iconic bold minimalist black mountain dome
  const hillTop = card.variant === 3 ? 66 : 56;
  return (
    <g>
      <path d={`M-8 152 Q50 ${hillTop} 108 152 Z`} fill={INK} />
    </g>
  );
}

/** Vibrant spiky chrysanthemum bloom for 9월 국화 */
function ChrysanthemumBloom({
  cx,
  cy,
  r = 22,
  primary = GOLD,
  secondary = RED,
}: {
  cx: number;
  cy: number;
  r?: number;
  primary?: string;
  secondary?: string;
}) {
  return (
    <g transform={`translate(${cx},${cy})`}>
      {/* Outer spiky petals */}
      {Array.from({ length: 12 }).map((_, i) => (
        <ellipse
          key={`o_${i}`}
          cx="0"
          cy={-r * 0.64}
          rx={r * 0.22}
          ry={r * 0.44}
          fill={primary}
          stroke={INK}
          strokeWidth="1.5"
          transform={`rotate(${i * 30})`}
        />
      ))}
      {/* Inner contrasting petals */}
      {Array.from({ length: 8 }).map((_, i) => (
        <ellipse
          key={`i_${i}`}
          cx="0"
          cy={-r * 0.36}
          rx={r * 0.18}
          ry={r * 0.3}
          fill={secondary}
          stroke={INK}
          strokeWidth="1.3"
          transform={`rotate(${i * 45 + 22})`}
        />
      ))}
      <circle cx="0" cy="0" r={r * 0.22} fill={YELLOW} stroke={INK} strokeWidth="1.4" />
    </g>
  );
}

/** 9월 국화 (국진) */
function Month9({ card }: { card: Card }) {
  const leaves = (
    <g>
      <ellipse cx="22" cy="134" rx="22" ry="14" fill={INK} transform="rotate(-18 22 134)" />
      <ellipse cx="78" cy="136" rx="22" ry="14" fill={INK} transform="rotate(18 78 136)" />
      <ellipse cx="50" cy="144" rx="24" ry="14" fill={INK} />
    </g>
  );

  if (card.kind === 'yeol') {
    return (
      <g>
        {leaves}
        <ChrysanthemumBloom cx={26} cy={52} r={22} primary={YELLOW} secondary={RED} />
        <ChrysanthemumBloom cx={76} cy={104} r={22} primary={RED} secondary={YELLOW} />
        <ChrysanthemumBloom cx={24} cy={112} r={18} primary={GOLD} secondary={RED} />

        {/* Iconic tilted red & black lacquer sake cup (국진 술잔) with 壽 */}
        <g transform="translate(52, 74) rotate(-14)">
          <ellipse cx="0" cy="10" rx="26" ry="15" fill={INK} />
          <ellipse cx="0" cy="0" rx="29" ry="19" fill={RED} stroke={INK} strokeWidth="2.4" />
          <ellipse cx="0" cy="-2" rx="22" ry="13.5" fill="#f03e3e" stroke={GOLD} strokeWidth="2" />
          <text
            x="0"
            y="4"
            textAnchor="middle"
            fill={YELLOW}
            fontSize="16"
            fontWeight="900"
            fontFamily="'Batang', Georgia, serif"
          >
            壽
          </text>
        </g>
      </g>
    );
  }

  if (card.kind === 'tti') {
    return (
      <g>
        {leaves}
        <ChrysanthemumBloom cx={28} cy={36} r={20} primary={YELLOW} secondary={RED} />
        <ChrysanthemumBloom cx={76} cy={114} r={22} primary={RED} secondary={GOLD} />
        <ChrysanthemumBloom cx={24} cy={118} r={17} primary={GOLD} secondary={RED} />
        <TraditionalRibbon type="cheongdan" rotate={14} x={52} y={74} />
      </g>
    );
  }

  const alt = card.variant === 3;
  return (
    <g transform={alt ? 'translate(100,0) scale(-1,1)' : undefined}>
      {leaves}
      <ChrysanthemumBloom cx={32} cy={36} r={21} primary={GOLD} secondary={RED} />
      <ChrysanthemumBloom cx={66} cy={88} r={25} primary={RED} secondary={YELLOW} />
      <ChrysanthemumBloom cx={24} cy={108} r={19} primary={YELLOW} secondary={RED} />
    </g>
  );
}

/** Authentic 5-pointed palmate Japanese maple leaf */
function MapleLeaf({
  x,
  y,
  scale = 1,
  rot = 0,
  fill = RED,
}: {
  x: number;
  y: number;
  scale?: number;
  rot?: number;
  fill?: string;
}) {
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${scale})`}>
      <path
        d="M0 9 L-4 2 L-16 8 L-9 -1 L-23 -8 L-8 -7 L-14 -21 L-4 -11 L0 -26 L4 -11 L14 -21 L8 -7 L23 -8 L9 -1 L16 8 L4 2 Z"
        fill={fill}
        stroke={INK}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M0 6 L0 -15 M0 2 L-13 -6 M0 2 L13 -6" stroke={INK} strokeWidth="1" opacity="0.55" />
      <path d="M0 8 Q2 16 -2 22" fill="none" stroke={INK} strokeWidth="1.9" strokeLinecap="round" />
    </g>
  );
}

/** 10월 단풍 */
function Month10({ card }: { card: Card }) {
  if (card.kind === 'yeol') {
    return (
      <g>
        {/* Maple canopy at top */}
        <MapleLeaf x={22} y={24} scale={0.95} rot={-18} fill={RED} />
        <MapleLeaf x={58} y={18} scale={0.9} rot={14} fill={INK} />
        <MapleLeaf x={82} y={36} scale={0.95} rot={28} fill={RED} />
        <MapleLeaf x={84} y={128} scale={0.85} rot={-22} fill={GOLD} />

        {/* Adorable Golden Spotted Deer looking back (사슴) */}
        <g transform="translate(48, 96)">
          {/* Slender legs */}
          <path
            d="M-16 14 L-18 44 M-6 16 L-4 44 M10 16 L8 44 M20 14 L24 44"
            stroke={GOLD}
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M-16 14 L-18 44 M-6 16 L-4 44 M10 16 L8 44 M20 14 L24 44"
            stroke={INK}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Cute little white tail */}
          <ellipse cx="26" cy="0" rx="5" ry="3.5" fill={WHITE} stroke={INK} strokeWidth="1.6" transform="rotate(-20 26 0)" />
          {/* Golden body */}
          <ellipse cx="2" cy="4" rx="24" ry="14" fill={GOLD} stroke={INK} strokeWidth="2.3" />
          {/* Cute creamy spots */}
          <circle cx="-4" cy="1" r="2.7" fill="#fef3c7" />
          <circle cx="6" cy="4" r="2.7" fill="#fef3c7" />
          <circle cx="13" cy="-2" r="2.4" fill="#fef3c7" />
          <circle cx="2" cy="-5" r="2.2" fill="#fef3c7" />
          {/* Graceful neck */}
          <path
            d="M-15 -2 L-19 -28"
            stroke={GOLD}
            strokeWidth="10"
            strokeLinecap="round"
          />
          <path
            d="M-20 -4 L-23 -26 M-10 -4 L-14 -26"
            stroke={INK}
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Cute head turning gracefully */}
          <ellipse cx="-16" cy="-31" rx="11" ry="8.5" fill={GOLD} stroke={INK} strokeWidth="2.1" />
          {/* Cute ears */}
          <ellipse cx="-24" cy="-37" rx="3.5" ry="6" fill={GOLD} stroke={INK} strokeWidth="1.7" transform="rotate(-35 -24 -37)" />
          <ellipse cx="-10" cy="-38" rx="3.5" ry="6" fill={GOLD} stroke={INK} strokeWidth="1.7" transform="rotate(20 -10 -38)" />
          {/* Charming antlers */}
          <path
            d="M-19 -39 L-26 -54 M-23 -47 L-29 -49 M-14 -39 L-8 -54 M-11 -47 L-4 -49"
            fill="none"
            stroke={INK}
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          {/* Big cute eye, rosy cheek, cute nose */}
          <circle cx="-13" cy="-32" r="2.4" fill={INK} />
          <circle cx="-13.7" cy="-32.8" r="0.85" fill={WHITE} />
          <circle cx="-11" cy="-27.5" r="2.1" fill={PINK} opacity="0.75" />
          <circle cx="-6" cy="-30" r="2.2" fill={INK} />
        </g>
      </g>
    );
  }

  if (card.kind === 'tti') {
    return (
      <g>
        <MapleLeaf x={22} y={28} scale={1} rot={-20} fill={RED} />
        <MapleLeaf x={78} y={32} scale={0.95} rot={24} fill={INK} />
        <MapleLeaf x={22} y={118} scale={1.05} rot={18} fill={RED} />
        <MapleLeaf x={76} y={122} scale={0.95} rot={-24} fill={GOLD} />
        <MapleLeaf x={52} y={136} scale={0.8} rot={8} fill={INK} />
        <TraditionalRibbon type="cheongdan" rotate={-14} x={50} y={72} />
      </g>
    );
  }

  const alt = card.variant === 3;
  return (
    <g transform={alt ? 'translate(100,0) scale(-1,1)' : undefined}>
      <MapleLeaf x={26} y={30} scale={1.08} rot={-18} fill={RED} />
      <MapleLeaf x={74} y={36} scale={1} rot={28} fill={INK} />
      <MapleLeaf x={48} y={76} scale={1.15} rot={-8} fill={RED} />
      <MapleLeaf x={24} y={118} scale={1} rot={24} fill={INK} />
      <MapleLeaf x={76} y={116} scale={1.08} rot={-22} fill={RED} />
      <MapleLeaf x={52} y={134} scale={0.78} rot={16} fill={GOLD} />
    </g>
  );
}

/** Iconic Paulownia leaves + delicate blue blossom spikes for 11월 오동 */
function PaulowniaBase({ yShift = 0, flowerColor = BLUE }: { yShift?: number; flowerColor?: string }) {
  return (
    <g transform={`translate(0,${yShift})`}>
      {/* 3 slender flower stems with delicate blue 4-petal blossoms */}
      {[26, 50, 74].map((fx, i) => {
        const topY = i === 1 ? 24 : 38;
        return (
          <g key={fx}>
            <path
              d={`M${fx} 94 Q${fx + (i === 0 ? -5 : i === 2 ? 5 : 0)} 62 ${fx} ${topY}`}
              fill="none"
              stroke={INK}
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            {[0, 1, 2].map((step) => {
              const fy = topY + 12 + step * 15;
              return (
                <g key={step}>
                  <ellipse cx={fx - 6.5} cy={fy} rx="5.2" ry="3.2" fill={flowerColor} stroke={INK} strokeWidth="1.3" transform={`rotate(-25 ${fx - 6.5} ${fy})`} />
                  <ellipse cx={fx + 6.5} cy={fy + 2} rx="5.2" ry="3.2" fill={flowerColor} stroke={INK} strokeWidth="1.3" transform={`rotate(25 ${fx + 6.5} ${fy + 2})`} />
                </g>
              );
            })}
            {/* Cute 3-petal top bloom */}
            <circle cx={fx - 4} cy={topY + 2} r="3.8" fill={flowerColor} stroke={INK} strokeWidth="1.3" />
            <circle cx={fx + 4} cy={topY + 2} r="3.8" fill={flowerColor} stroke={INK} strokeWidth="1.3" />
            <circle cx={fx} cy={topY - 3} r="4.2" fill={flowerColor} stroke={INK} strokeWidth="1.3" />
            <circle cx={fx} cy={topY + 1} r="1.8" fill={YELLOW} />
          </g>
        );
      })}
      {/* Iconic 3 broad jet-black paulownia leaves */}
      <path
        d="M-2 152 L-2 110 Q16 84 36 98 Q50 74 64 98 Q84 84 102 110 L102 152 Z"
        fill={INK}
      />
      <path d="M50 144 L50 96 M20 142 L20 106 M80 142 L80 106" stroke="#2f2f2f" strokeWidth="1.5" />
    </g>
  );
}

/** 11월 오동 */
function Month11({ card }: { card: Card }) {
  if (card.kind === 'gwang') {
    return (
      <g>
        {/* Phoenix sweeping down from top */}
        <g transform="translate(50, 48)">
          {/* Sweeping crimson & gold tail plumes */}
          <path
            d="M-8 4 C14 -24, 40 -26, 48 -4 C34 8, 12 12, -8 4 Z"
            fill={RED}
            stroke={INK}
            strokeWidth="2.1"
          />
          <path
            d="M-2 10 C20 -6, 42 0, 46 20 C28 24, 10 22, -2 10 Z"
            fill={GOLD}
            stroke={INK}
            strokeWidth="2"
          />
          <path
            d="M-10 -6 C4 -36, 28 -44, 42 -30 C26 -18, 8 -8, -10 -6 Z"
            fill={YELLOW}
            stroke={INK}
            strokeWidth="1.9"
          />
          {/* Phoenix body & proud curved neck */}
          <ellipse cx="-14" cy="8" rx="16" ry="11" fill={RED} stroke={INK} strokeWidth="2.1" />
          <path d="M-22 2 C-34 -12, -32 -28, -20 -30" fill="none" stroke={RED} strokeWidth="8.5" strokeLinecap="round" />
          <circle cx="-20" cy="-30" r="8" fill={RED} stroke={INK} strokeWidth="2" />
          {/* Cute golden crest */}
          <path d="M-20 -38 L-14 -45 L-17 -37 L-9 -42 L-14 -34" fill={GOLD} stroke={INK} strokeWidth="1.4" />
          <circle cx="-22" cy="-31" r="2.1" fill={INK} />
          <circle cx="-22.6" cy="-31.7" r="0.7" fill={WHITE} />
          <polygon points="-28,-30 -37,-27 -28,-25" fill={GOLD} stroke={INK} strokeWidth="1.4" />
        </g>

        {/* Bottom iconic black paulownia foliage */}
        <path
          d="M-2 152 L-2 110 Q20 88 38 104 Q50 86 62 104 Q80 88 102 110 L102 152 Z"
          fill={INK}
        />
        <GwangSeal x={78} y={130} />
      </g>
    );
  }

  // 11월 쌍피: iconic vibrant crimson lower backdrop like the reference image!
  if (card.piValue >= 2) {
    return (
      <g>
        <rect x="0" y="90" width="100" height="60" fill={RED} />
        <PaulowniaBase yShift={-4} flowerColor={BLUE} />
        {/* Crisp crimson-gold accent strip so 쌍피 is unmistakable */}
        <path
          d="M0 124 Q25 114 50 124 Q75 134 100 124 L100 152 L0 152 Z"
          fill={RED}
          stroke={INK}
          strokeWidth="2"
        />
        <circle cx="50" cy="138" r="9.5" fill={GOLD} stroke={INK} strokeWidth="1.8" />
        <text
          x="50"
          y="142.5"
          textAnchor="middle"
          fill={INK}
          fontSize="11.5"
          fontWeight="900"
          fontFamily="serif"
        >
          雙
        </text>
      </g>
    );
  }

  // 피 1 & 피 2
  return <PaulowniaBase yShift={card.variant === 3 ? -8 : 0} flowerColor={BLUE} />;
}

/** 12월 비 */
function Month12({ card }: { card: Card }) {
  if (card.kind === 'gwang') {
    return (
      <g>
        {/* Top crimson cloud / willow border */}
        <path d="M0 0 L100 0 L100 32 Q66 44 34 28 Q16 20 0 32 Z" fill={RED} />
        {/* Drooping willow fronds */}
        <path d="M98 10 Q74 36 72 88 M98 22 Q84 52 84 104" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
        <path d="M2 16 Q18 42 16 86" fill="none" stroke={INK} strokeWidth="2.8" strokeLinecap="round" />
        {/* Winding blue stream at bottom */}
        <path
          d="M0 124 Q28 112 52 126 Q76 138 100 120 L100 152 L0 152 Z"
          fill={BLUE}
          stroke={INK}
          strokeWidth="2"
        />
        <path d="M12 134 Q36 126 56 136 Q78 144 94 134" fill="none" stroke={WHITE} strokeWidth="2.2" strokeLinecap="round" />

        {/* Cute Scholar in bright red hanbok holding patterned umbrella */}
        <g transform="translate(56, 78)">
          {/* Umbrella canopy */}
          <path
            d="M-28 -22 Q0 -48 28 -22 Z"
            fill={WHITE}
            stroke={INK}
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M-18 -22 Q0 -42 18 -22 Z" fill={BLUE_LIGHT} opacity="0.65" />
          <path d="M-28 -22 Q0 -30 28 -22" fill="none" stroke={INK} strokeWidth="1.6" />
          <line x1="0" y1="-22" x2="0" y2="8" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
          {/* Cute scholar face & hat */}
          <circle cx="-4" cy="-6" r="8.5" fill="#fed7aa" stroke={INK} strokeWidth="2" />
          <circle cx="-7" cy="-7" r="1.6" fill={INK} />
          <circle cx="-1" cy="-7" r="1.6" fill={INK} />
          <circle cx="-8.5" cy="-4.5" r="1.6" fill={PINK} opacity="0.7" />
          <path d="M-5.5 -3.5 Q-4 -1.5 -2.5 -3.5" fill="none" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
          {/* Bright red hanbok robe */}
          <path
            d="M-16 42 L-12 4 L8 4 L15 42 Z"
            fill={RED}
            stroke={INK}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          {/* White sash collar */}
          <path d="M-8 4 L-2 16 L4 4" fill="none" stroke={WHITE} strokeWidth="2.6" strokeLinejoin="round" />
        </g>

        {/* Adorable tiny golden frog sitting at bottom-left! */}
        <g transform="translate(20, 128)">
          <ellipse cx="0" cy="4" rx="11" ry="8" fill={GOLD} stroke={INK} strokeWidth="2" />
          <circle cx="-5" cy="-3" r="3.4" fill={GOLD} stroke={INK} strokeWidth="1.7" />
          <circle cx="4" cy="-3" r="3.4" fill={GOLD} stroke={INK} strokeWidth="1.7" />
          <circle cx="-5" cy="-3.2" r="1.3" fill={INK} />
          <circle cx="4" cy="-3.2" r="1.3" fill={INK} />
          <path d="M-4 4 Q0 7 4 4" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
        </g>

        <GwangSeal x={22} y={24} />
      </g>
    );
  }

  if (card.kind === 'yeol') {
    return (
      <g>
        {/* Dramatic curved black & red willow fronds */}
        <path d="M88 -2 Q72 52 94 152" fill="none" stroke={INK} strokeWidth="8" />
        <path d="M74 -2 Q54 58 76 152" fill="none" stroke={RED} strokeWidth="5" />
        <path d="M14 -2 Q28 54 12 152" fill="none" stroke={INK} strokeWidth="5" />
        <path d="M26 -2 Q38 44 26 116" fill="none" stroke={INK} strokeWidth="3" />

        {/* Cute swooping Swallow */}
        <g transform="translate(50, 72) rotate(-18)">
          {/* Forked black tail */}
          <path d="M12 6 L34 15 L22 9 L31 21 L9 11 Z" fill={INK} />
          {/* Sleek crescent upper wings */}
          <path
            d="M-2 -4 C-10 -22, -26 -24, -30 -12 C-20 -6, -10 -2, -2 2 Z"
            fill={INK}
            stroke={INK}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M4 -4 C14 -24, 30 -24, 34 -10 C22 -2, 12 2, 4 4 Z"
            fill={GOLD}
            stroke={INK}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Plump red-chested body */}
          <ellipse cx="0" cy="4" rx="13" ry="8.5" fill={RED} stroke={INK} strokeWidth="2" />
          {/* Cute round head */}
          <circle cx="-11" cy="-2" r="7" fill={INK} />
          <circle cx="-13" cy="-3.5" r="2.2" fill={WHITE} />
          <circle cx="-13.6" cy="-3.5" r="1.1" fill={INK} />
          <circle cx="-9" cy="0.5" r="1.7" fill={PINK} opacity="0.8" />
          <polygon points="-18,-3 -26,-1 -18,1" fill={GOLD} stroke={INK} strokeWidth="1.1" />
        </g>
      </g>
    );
  }

  if (card.kind === 'tti') {
    return (
      <g>
        {/* Rain & sweeping black willow branches */}
        <path d="M8 -2 Q24 64 12 152" fill="none" stroke={INK} strokeWidth="6" />
        <path d="M24 -2 Q40 60 28 152" fill="none" stroke={INK} strokeWidth="3.5" />
        <path d="M78 -2 Q64 64 84 152" fill="none" stroke={INK} strokeWidth="6" />
        <path d="M92 -2 Q78 58 96 152" fill="none" stroke={INK} strokeWidth="4" />
        {[18, 42, 66, 86].map((rx) => (
          <line key={rx} x1={rx} y1="6" x2={rx - 10} y2="144" stroke={BLUE_LIGHT} strokeWidth="1.5" strokeDasharray="6 7" opacity="0.7" />
        ))}
        <TraditionalRibbon type="bi" rotate={-10} x={50} y={76} />
      </g>
    );
  }

  // 12월 쌍피: iconic dramatic crimson & black rainstorm pillar/vortex from the reference image
  return (
    <g>
      <rect x="0" y="0" width="100" height="150" fill={INK} />
      {/* Bold crimson storm gate/pillars */}
      <rect x="8" y="12" width="16" height="138" fill={RED} />
      <rect x="76" y="12" width="16" height="138" fill={RED} />
      <rect x="0" y="18" width="100" height="18" fill={RED} />
      <rect x="24" y="36" width="52" height="114" fill="#1b0707" />
      {/* Iconic red rainstorm swirl & lightning streak */}
      <path
        d="M14 54 Q50 38 86 58 Q50 76 14 96 Q50 112 86 130"
        fill="none"
        stroke={RED}
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.78"
      />
      <polygon
        points="54,42 36,78 50,78 40,116 68,70 53,70"
        fill={GOLD}
        stroke={RED_DARK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="78" cy="130" r="10.5" fill={GOLD} stroke={INK} strokeWidth="2" />
      <text
        x="78"
        y="134.5"
        textAnchor="middle"
        fill={INK}
        fontSize="12"
        fontWeight="900"
        fontFamily="serif"
      >
        雙
      </text>
    </g>
  );
}

/** Cute traditional-styled Bonus cards (+2피, +3피) */
function BonusCardArt({ card }: { card: Card }) {
  const isThree = card.piValue >= 3;
  return (
    <svg viewBox="0 0 100 150" className="hwatu-svg" aria-hidden="true">
      <defs>
        <linearGradient id={`bonusBg_${card.id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={isThree ? '#fff3bf' : '#ffe8cc'} />
          <stop offset="55%" stopColor={isThree ? '#fcc419' : '#ff922b'} />
          <stop offset="100%" stopColor={isThree ? '#e67700' : '#d9480f'} />
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="100" height="150" fill={`url(#bonusBg_${card.id})`} />
      {/* Cute decorative inner frame */}
      <rect
        x="6"
        y="6"
        width="88"
        height="138"
        rx="6"
        fill="none"
        stroke={INK}
        strokeWidth="2"
      />
      <rect
        x="10"
        y="10"
        width="80"
        height="130"
        rx="4"
        fill="none"
        stroke="#fffbeb"
        strokeWidth="1.6"
        strokeDasharray="4 3"
      />
      {/* Corner blossoms */}
      <CuteBlossom cx={20} cy={22} r={7.5} color={RED} inner={WHITE} />
      <CuteBlossom cx={80} cy={22} r={7.5} color={RED} inner={WHITE} />
      {/* Center medallion */}
      <circle cx="50" cy="66" r="30" fill={RED} stroke={INK} strokeWidth="2.6" />
      <circle cx="50" cy="66" r="24" fill="none" stroke={YELLOW} strokeWidth="2" />
      <text
        x="50"
        y="76"
        textAnchor="middle"
        fill="#fffbeb"
        fontSize="26"
        fontWeight="900"
        fontFamily="'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif"
      >
        +{card.piValue}피
      </text>
      {/* Cute ribbon banner at bottom */}
      <rect x="12" y="106" width="76" height="24" rx="12" fill={INK} />
      <text
        x="50"
        y="122"
        textAnchor="middle"
        fill={YELLOW}
        fontSize="13"
        fontWeight="900"
      >
        {isThree ? '★ 쓰리피 ★' : '★ 보너스 ★'}
      </text>
    </svg>
  );
}

export const HwatuArt: React.FC<HwatuArtProps> = ({ card }) => {
  if (card.kind === 'bonus') {
    return <BonusCardArt card={card} />;
  }

  return (
    <svg viewBox="0 0 100 150" className="hwatu-svg" aria-hidden="true">
      {/* Crisp clean white traditional Hwatu card face */}
      <rect x="0" y="0" width="100" height="150" fill={WHITE} />

      {card.month === 1 && <Month1 card={card} />}
      {card.month === 2 && <Month2 card={card} />}
      {card.month === 3 && <Month3 card={card} />}
      {card.month === 4 && <Month4 card={card} />}
      {card.month === 5 && <Month5 card={card} />}
      {card.month === 6 && <Month6 card={card} />}
      {card.month === 7 && <Month7 card={card} />}
      {card.month === 8 && <Month8 card={card} />}
      {card.month === 9 && <Month9 card={card} />}
      {card.month === 10 && <Month10 card={card} />}
      {card.month === 11 && <Month11 card={card} />}
      {card.month === 12 && <Month12 card={card} />}
    </svg>
  );
};
