import React from 'react';
import { calculateRoundResult, calculateScore } from '../engine/scoring';
import { Card, GameState, RoundResult } from '../engine/types';
import { AppSettings } from '../storage/persistence';
import { HwatuCard } from './HwatuCard';

export const GoStopModal: React.FC<{
  state: GameState;
  onDecision: (decision: 'go' | 'stop') => void;
}> = ({ state, onDecision }) => {
  const player = state.players[state.currentPlayerIndex];
  const score = calculateScore(player);
  const previewResult = calculateRoundResult(
    player,
    state.players,
    state.rules,
    state.nagariMultiplier,
    'win'
  );
  const nextGoCount = player.goCount + 1;
  const nextGoDesc =
    nextGoCount === 1
      ? '+1점 추가'
      : nextGoCount === 2
        ? '+2점 추가'
        : `+${nextGoCount}점, ×${Math.pow(2, nextGoCount - 2)}배!`;

  return (
    <div className="modal-backdrop">
      <div className="modal-card modal-gostop">
        <div className="modal-eyebrow">축하합니다! 점수가 났습니다</div>
        <h2 className="modal-title">고(GO) 하시겠습니까, 스톱(STOP) 하시겠습니까?</h2>

        <div className="gostop-score-summary">
          <div className="gostop-score-big">
            현재 점수 <strong>{score.total}점</strong>
          </div>
          <div className="gostop-badges">
            {score.badges.map((b) => (
              <span key={b} className="pill-badge">
                {b}
              </span>
            ))}
            {score.piScore > 0 && <span className="pill-badge">피 {score.piCount}장 (+{score.piScore}점)</span>}
            {player.goCount > 0 && <span className="pill-badge pill-badge--red">{player.goCount}고 진행중</span>}
          </div>
          <div className="gostop-payout-preview">
            지금 스톱 시 예상 획득:{' '}
            <strong>
              {previewResult.totalWonPoints}점 ({previewResult.totalWonAmount.toLocaleString()}원)
            </strong>
          </div>
        </div>

        <div className="gostop-actions">
          <button
            type="button"
            className="btn-giant btn-go"
            onClick={() => onDecision('go')}
          >
            <span className="btn-giant-main">고! (GO)</span>
            <span className="btn-giant-sub">
              {nextGoCount}고 도전 ({nextGoDesc})
            </span>
          </button>

          <button
            type="button"
            className="btn-giant btn-stop"
            onClick={() => onDecision('stop')}
          >
            <span className="btn-giant-main">스톱! (STOP)</span>
            <span className="btn-giant-sub">
              지금 승리 확정 ({previewResult.totalWonPoints}점)
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const FloorSelectModal: React.FC<{
  sourceCard: Card;
  choices: Card[];
  showLabels: boolean;
  onSelect: (cardId: string) => void;
}> = ({ sourceCard, choices, showLabels, onSelect }) => {
  return (
    <div className="modal-backdrop">
      <div className="modal-card modal-select-floor">
        <div className="modal-eyebrow">{sourceCard.month}월 바닥패가 2장 있습니다</div>
        <h2 className="modal-title">가져갈 패를 하나 선택하세요</h2>
        <div className="floor-select-grid">
          {choices.map((card) => (
            <button
              key={card.id}
              type="button"
              className="floor-select-option"
              onClick={() => onSelect(card.id)}
            >
              <HwatuCard card={card} size="xl" showLabels={showLabels} highlighted />
              <span className="floor-select-name">{card.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const ShakeModal: React.FC<{
  cards: Card[];
  showLabels: boolean;
  onChoice: (shouldShake: boolean) => void;
}> = ({ cards, showLabels, onChoice }) => {
  const month = cards[0]?.month ?? 0;
  return (
    <div className="modal-backdrop">
      <div className="modal-card modal-shake">
        <div className="modal-eyebrow">{month}월 패 3장을 모두 들고 계십니다!</div>
        <h2 className="modal-title">흔드시겠습니까?</h2>
        <p className="modal-desc">
          흔들기를 선언하면 상대에게 3장을 보여주고, 이번 판에 이기면 <strong>점수가 2배</strong>가 됩니다!
        </p>
        <div className="shake-cards-row">
          {cards.map((c) => (
            <HwatuCard key={c.id} card={c} size="lg" showLabels={showLabels} />
          ))}
        </div>
        <div className="gostop-actions">
          <button type="button" className="btn-giant btn-go" onClick={() => onChoice(true)}>
            <span className="btn-giant-main">흔들기! (×2배)</span>
            <span className="btn-giant-sub">패 공개 후 점수 2배</span>
          </button>
          <button type="button" className="btn-giant btn-neutral" onClick={() => onChoice(false)}>
            <span className="btn-giant-main">그냥 치기</span>
            <span className="btn-giant-sub">공개하지 않고 진행</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const RoundResultModal: React.FC<{
  result: RoundResult;
  humanMoney: number;
  nagariNextMultiplier: number;
  onNextRound: () => void;
  onGoHome: () => void;
}> = ({ result, humanMoney, nagariNextMultiplier, onNextRound, onGoHome }) => {
  const isHumanWin = result.winnerId === 0;
  const isNagari = result.type === 'nagari';

  return (
    <div className="modal-backdrop">
      <div className="modal-card modal-result">
        <div
          className={`result-banner ${
            isNagari
              ? 'result-banner--nagari'
              : isHumanWin
                ? 'result-banner--win'
                : 'result-banner--lose'
          }`}
        >
          {isNagari
            ? '나가리! (무승부)'
            : isHumanWin
              ? '아버지 승리! 🎉'
              : `${result.winnerName} 승리`}
        </div>

        <p className="result-summary">{result.summary}</p>

        {isNagari ? (
          <div className="result-nagari-box">
            다음 판은 <strong>×{nagariNextMultiplier}배</strong>로 진행됩니다!
          </div>
        ) : (
          <div className="result-details">
            {result.scoreBreakdown && result.type === 'win' && (
              <div className="result-breakdown-chips">
                {result.scoreBreakdown.gwangLabel && (
                  <span className="pill-badge">
                    {result.scoreBreakdown.gwangLabel} ({result.scoreBreakdown.gwangScore}점)
                  </span>
                )}
                {result.scoreBreakdown.godoriBonus > 0 && (
                  <span className="pill-badge">고도리 (+5점)</span>
                )}
                {result.scoreBreakdown.hongdanBonus > 0 && (
                  <span className="pill-badge">홍단 (+3점)</span>
                )}
                {result.scoreBreakdown.cheongdanBonus > 0 && (
                  <span className="pill-badge">청단 (+3점)</span>
                )}
                {result.scoreBreakdown.chodanBonus > 0 && (
                  <span className="pill-badge">초단 (+3점)</span>
                )}
                {result.scoreBreakdown.yeolCount >= 5 && (
                  <span className="pill-badge">
                    열끗 {result.scoreBreakdown.yeolCount}장 (+{result.scoreBreakdown.yeolCount - 4}점)
                  </span>
                )}
                {result.scoreBreakdown.ttiCount >= 5 && (
                  <span className="pill-badge">
                    띠 {result.scoreBreakdown.ttiCount}장 (+{result.scoreBreakdown.ttiCount - 4}점)
                  </span>
                )}
                {result.scoreBreakdown.piScore > 0 && (
                  <span className="pill-badge">
                    피 {result.scoreBreakdown.piCount}장 (+{result.scoreBreakdown.piScore}점)
                  </span>
                )}
                {result.scoreBreakdown.goBonus > 0 && (
                  <span className="pill-badge pill-badge--red">
                    {result.scoreBreakdown.goBonus}고 (+{result.scoreBreakdown.goBonus}점)
                  </span>
                )}
              </div>
            )}

            <div className="payout-table">
              {result.payouts.map((p) => (
                <div key={p.loserId} className="payout-row">
                  <div>
                    <strong>{p.loserName}</strong>
                    {p.reasons.length > 0 && (
                      <div className="payout-reasons">{p.reasons.join(' · ')}</div>
                    )}
                  </div>
                  <div className="payout-points">
                    {p.finalPoints}점 ({p.amount.toLocaleString()}원)
                  </div>
                </div>
              ))}
            </div>

            <div className="result-total-row">
              <span>총 정산</span>
              <strong>
                {isHumanWin ? '+' : '-'}
                {result.totalWonAmount.toLocaleString()}원 (보유: {humanMoney.toLocaleString()}원)
              </strong>
            </div>
          </div>
        )}

        <div className="result-actions">
          <button type="button" className="btn-primary btn-lg" onClick={onNextRound}>
            다음 판 치기
          </button>
          <button type="button" className="btn-secondary btn-lg" onClick={onGoHome}>
            처음 화면으로
          </button>
        </div>
      </div>
    </div>
  );
};

export const SettingsModal: React.FC<{
  settings: AppSettings;
  activeMode: 'matgo' | 'gostop';
  onChange: (next: AppSettings) => void;
  onResetStats: () => void;
  onClose: () => void;
}> = ({ settings, activeMode, onChange, onResetStats, onClose }) => {
  const rulesKey = activeMode === 'matgo' ? 'matgoRules' : 'gostopRules';
  const rules = settings[rulesKey];

  const updateRule = <K extends keyof typeof rules>(key: K, value: (typeof rules)[K]) => {
    onChange({
      ...settings,
      [rulesKey]: {
        ...rules,
        [key]: value,
      },
    });
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-settings" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-row">
          <h2 className="modal-title">게임 설정</h2>
          <button type="button" className="btn-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="settings-section">
          <h3>화면 · 소리 설정</h3>
          <label className="toggle-row">
            <span>효과음 (화투 찰싹 소리)</span>
            <input
              type="checkbox"
              checked={settings.sfxEnabled}
              onChange={(e) => onChange({ ...settings, sfxEnabled: e.target.checked })}
            />
          </label>
          <label className="toggle-row">
            <span>음성 안내 ("원고!", "쪽!", "따닥!")</span>
            <input
              type="checkbox"
              checked={settings.voiceEnabled}
              onChange={(e) => onChange({ ...settings, voiceEnabled: e.target.checked })}
            />
          </label>
          <label className="toggle-row">
            <span>화투패에 월·족보 이름 표시 (읽기 편함)</span>
            <input
              type="checkbox"
              checked={settings.showCardLabels}
              onChange={(e) => onChange({ ...settings, showCardLabels: e.target.checked })}
            />
          </label>
          <label className="toggle-row">
            <span>큰 글씨 모드</span>
            <input
              type="checkbox"
              checked={settings.largeText}
              onChange={(e) => onChange({ ...settings, largeText: e.target.checked })}
            />
          </label>

          <div className="option-row">
            <span>진행 속도</span>
            <div className="segmented">
              {(
                [
                  ['slow', '느리게'],
                  ['normal', '보통'],
                  ['fast', '빠르게'],
                ] as const
              ).map(([val, label]) => (
                <button
                  key={val}
                  type="button"
                  className={settings.speed === val ? 'active' : ''}
                  onClick={() => onChange({ ...settings, speed: val })}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h3>{activeMode === 'matgo' ? '2인 맞고' : '3인 고스톱'} 규칙 (다음 판부터 적용)</h3>
          <label className="toggle-row">
            <span>보너스패 사용 (2피, 3피)</span>
            <input
              type="checkbox"
              checked={rules.useBonusCards}
              onChange={(e) => updateRule('useBonusCards', e.target.checked)}
            />
          </label>
          <label className="toggle-row">
            <span>3뻑 즉시 승리</span>
            <input
              type="checkbox"
              checked={rules.threePpukInstantWin}
              onChange={(e) => updateRule('threePpukInstantWin', e.target.checked)}
            />
          </label>
          <label className="toggle-row">
            <span>광박 · 피박 · 멍박 적용</span>
            <input
              type="checkbox"
              checked={rules.useGwangBak && rules.usePiBak && rules.useMeongBak}
              onChange={(e) => {
                const v = e.target.checked;
                onChange({
                  ...settings,
                  [rulesKey]: {
                    ...rules,
                    useGwangBak: v,
                    usePiBak: v,
                    useMeongBak: v,
                  },
                });
              }}
            />
          </label>
          <label className="toggle-row">
            <span>고박 (독박) & 나가리 배수 적용</span>
            <input
              type="checkbox"
              checked={rules.useGoBak && rules.useNagari}
              onChange={(e) => {
                const v = e.target.checked;
                onChange({
                  ...settings,
                  [rulesKey]: {
                    ...rules,
                    useGoBak: v,
                    useNagari: v,
                  },
                });
              }}
            />
          </label>

          <div className="option-row">
            <span>점당 금액</span>
            <div className="segmented">
              {[100, 500, 1000].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  className={rules.pointValue === amt ? 'active' : ''}
                  onClick={() => updateRule('pointValue', amt)}
                >
                  {amt.toLocaleString()}원
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="settings-footer">
          <button type="button" className="btn-danger-outline" onClick={onResetStats}>
            전적·머니 초기화
          </button>
          <button type="button" className="btn-primary" onClick={onClose}>
            닫기
          </button>
        </div>
      </div>
    </div>
  );
};

export const JokboGuideModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card modal-guide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header-row">
          <h2 className="modal-title">고스톱 족보 · 점수 안내</h2>
          <button type="button" className="btn-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="guide-grid">
          <div className="guide-box">
            <h4>광 (光)</h4>
            <ul>
              <li>오광 (5장): <strong>15점</strong></li>
              <li>사광 (4장): <strong>4점</strong></li>
              <li>삼광 (비광 제외 3장): <strong>3점</strong></li>
              <li>비삼광 (비광 포함 3장): <strong>2점</strong></li>
            </ul>
          </div>
          <div className="guide-box">
            <h4>열끗 · 띠 · 피</h4>
            <ul>
              <li>고도리 (2·4·8월 새 3장): <strong>5점</strong></li>
              <li>홍단(1·2·3) / 청단(6·9·10) / 초단(4·5·7): 각 <strong>3점</strong></li>
              <li>열끗·띠 5장부터 <strong>1점씩 추가</strong></li>
              <li>피 10장부터 <strong>1점씩 추가</strong> (9월 국진은 쌍피 가능)</li>
            </ul>
          </div>
          <div className="guide-box">
            <h4>고(Go) · 특수규칙</h4>
            <ul>
              <li>2인 맞고 <strong>7점</strong> / 3인 고스톱 <strong>3점</strong>부터 스톱 가능</li>
              <li>1고 +1점, 2고 +2점, 3고 +3점 후 <strong>×2배</strong></li>
              <li>쪽 · 따닥 · 싹쓸이 · 폭탄 · 뻑 먹기: <strong>상대 피 1장 뺏기</strong></li>
              <li>3뻑 달성 시 <strong>즉시 승리</strong> (설정 가능)</li>
            </ul>
          </div>
          <div className="guide-box">
            <h4>배수 (박)</h4>
            <ul>
              <li><strong>광박 (×2)</strong>: 광 점수 냈는데 상대가 광 0장</li>
              <li><strong>피박 (×2)</strong>: 피 점수 냈는데 상대 피 1~7장(맞고) / 1~5장(3인)</li>
              <li><strong>멍박 (×2)</strong>: 열끗 7장 이상 획득</li>
              <li><strong>흔들기 / 폭탄 (×2)</strong> · <strong>고박</strong> (고 후 역전패)</li>
            </ul>
          </div>
        </div>

        <div className="settings-footer" style={{ justifyContent: 'flex-end' }}>
          <button type="button" className="btn-primary" onClick={onClose}>
            확인
          </button>
        </div>
      </div>
    </div>
  );
};
