import React, { useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { CapturedStrip } from './components/CapturedStrip';
import { HwatuCard } from './components/HwatuCard';
import {
  FloorSelectModal,
  GoStopModal,
  JokboGuideModal,
  RoundResultModal,
  ShakeModal,
  SettingsModal,
} from './components/Modals';
import { decideAIMove, executeAIAction } from './engine/ai';
import {
  canShakeMonth,
  chooseGoOrStop,
  getAvailableBombMonths,
  playBomb,
  playBombPass,
  playHandCard,
  resolveShakeChoice,
  selectFloorCard,
  setPlayerGukjinMode,
  startNewRound,
} from './engine/rules';
import { calculateScore, getTargetScore } from './engine/scoring';
import { Card, Difficulty, GameMode, GameState } from './engine/types';
import {
  AppSettings,
  DEFAULT_STATS,
  getSpeedDelayMs,
  loadSettings,
  loadStats,
  PlayerStats,
  saveSettings,
  saveStats,
} from './storage/persistence';

const DIFFICULTY_LABELS: Record<Difficulty, string> = {
  easy: '초급 (편하게)',
  medium: '중급 (재밌게)',
  hard: '고수 (진지하게)',
};

const SPEED_LABELS = {
  slow: '느리게',
  normal: '보통',
  fast: '빠르게',
} as const;

export const App: React.FC = () => {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());
  const [selectedMode, setSelectedMode] = useState<GameMode>('matgo');
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [hoveredMonth, setHoveredMonth] = useState<number | null>(null);
  const [calloutText, setCalloutText] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  const lastEventIdRef = useRef<number>(0);
  const recordedRoundRef = useRef<number>(-1);
  const calloutTimerRef = useRef<number | null>(null);

  // Sync sound engine settings & save settings
  useEffect(() => {
    soundEngine.sfxEnabled = settings.sfxEnabled;
    soundEngine.voiceEnabled = settings.voiceEnabled;
    saveSettings(settings);
  }, [settings]);

  // Save stats
  useEffect(() => {
    saveStats(stats);
  }, [stats]);

  const showCallout = (text: string) => {
    setCalloutText(text);
    if (calloutTimerRef.current) {
      window.clearTimeout(calloutTimerRef.current);
    }
    calloutTimerRef.current = window.setTimeout(() => {
      setCalloutText(null);
    }, 1500);
  };

  // Trigger audio + Korean voice for new game events
  useEffect(() => {
    if (!gameState) return;
    const newEvents = gameState.events.filter((e) => e.id > lastEventIdRef.current);
    if (newEvents.length === 0) return;

    lastEventIdRef.current = newEvents[newEvents.length - 1].id;

    let spoken: string | null = null;
    let playedSpecial = false;

    for (const ev of newEvents) {
      if (ev.voiceText) spoken = ev.voiceText;

      if (ev.type === 'ppuk') {
        soundEngine.playPpuk();
        showCallout(ev.label);
        playedSpecial = true;
      } else if (
        ev.type === 'jjok' ||
        ev.type === 'tdadak' ||
        ev.type === 'bomb' ||
        ev.type === 'shake' ||
        ev.type === 'ssakseuri' ||
        ev.type === 'eat_ppuk' ||
        ev.type === 'self_ppuk_eat' ||
        ev.type === 'bonus' ||
        ev.type === 'go' ||
        ev.type === 'godori' ||
        ev.type === 'hongdan' ||
        ev.type === 'cheongdan' ||
        ev.type === 'chodan' ||
        ev.type === 'chongtong' ||
        ev.type === 'three_ppuk_win'
      ) {
        soundEngine.playSpecial();
        showCallout(ev.label);
        playedSpecial = true;
      }
    }

    if (spoken) {
      soundEngine.speak(spoken);
    }
    if (!playedSpecial && gameState.lastTurn) {
      if (gameState.lastTurn.capturedCards.length > 0) {
        soundEngine.playCapture();
      }
    }
  }, [gameState]);

  // Record round stats & play win/lose sound once per completed round
  useEffect(() => {
    if (!gameState || gameState.phase !== 'round_over' || !gameState.roundResult) return;
    if (recordedRoundRef.current === gameState.roundNumber) return;
    recordedRoundRef.current = gameState.roundNumber;

    const res = gameState.roundResult;
    const humanMoney = gameState.players[0].money;

    if (res.type === 'nagari') {
      soundEngine.playLose();
      setStats((prev) => ({
        ...prev,
        money: humanMoney,
        nagaris: prev.nagaris + 1,
        totalRounds: prev.totalRounds + 1,
      }));
    } else if (res.winnerId === 0) {
      soundEngine.playWin();
      setStats((prev) => ({
        ...prev,
        money: humanMoney,
        wins: prev.wins + 1,
        totalRounds: prev.totalRounds + 1,
        highestScore: Math.max(prev.highestScore, res.totalWonPoints),
      }));
    } else {
      soundEngine.playLose();
      setStats((prev) => ({
        ...prev,
        money: humanMoney,
        losses: prev.losses + 1,
        totalRounds: prev.totalRounds + 1,
      }));
    }
  }, [gameState]);

  // AI turn scheduler
  useEffect(() => {
    if (!gameState) return;
    if (gameState.phase === 'round_over') return;
    const currentPlayer = gameState.players[gameState.currentPlayerIndex];
    if (!currentPlayer.isAI) return;

    const delay = getSpeedDelayMs(settings.speed);
    const timer = window.setTimeout(() => {
      setGameState((prev) => {
        if (!prev || prev.phase === 'round_over') return prev;
        const cp = prev.players[prev.currentPlayerIndex];
        if (!cp.isAI) return prev;

        const action = decideAIMove(prev);
        if (action.type === 'play' || action.type === 'bomb' || action.type === 'bonus') {
          soundEngine.playSlap();
        } else if (action.type === 'bomb_pass') {
          soundEngine.playFlip();
        }
        return executeAIAction(prev, action);
      });
    }, delay);

    return () => window.clearTimeout(timer);
  }, [gameState, settings.speed]);

  const startGame = (mode: GameMode) => {
    setSelectedMode(mode);
    const rules = mode === 'matgo' ? settings.matgoRules : settings.gostopRules;
    const initialPlayers = Array.from({ length: mode === 'matgo' ? 2 : 3 }, (_, idx) => ({
      id: idx,
      name: idx === 0 ? '아버지' : idx === 1 ? '김 기사 AI' : '박 여사 AI',
      isAI: idx !== 0,
      hand: [],
      bombPassTokens: 0,
      captured: { gwang: [], yeol: [], tti: [], pi: [] },
      goCount: 0,
      lastGoScore: 0,
      shakeCount: 0,
      bombCount: 0,
      ppukCount: 0,
      gukjinMode: 'auto' as const,
      money: idx === 0 ? stats.money : 100_000,
    }));

    lastEventIdRef.current = 0;
    recordedRoundRef.current = -1;
    setHoveredMonth(null);
    setCalloutText(null);
    soundEngine.playFlip();

    const fresh = startNewRound(rules, settings.difficulty, {
      roundNumber: 1,
      dealerIndex: 0,
      nagariMultiplier: 1,
      prevPlayers: initialPlayers,
    });
    setGameState(fresh);
  };

  const handleNextRound = () => {
    if (!gameState) return;
    const mode = gameState.rules.mode;
    const rules = mode === 'matgo' ? settings.matgoRules : settings.gostopRules;
    const wasNagari = gameState.roundResult?.type === 'nagari';
    const nextDealer =
      !wasNagari && gameState.roundResult?.winnerId !== null
        ? gameState.roundResult!.winnerId
        : (gameState.dealerIndex + 1) % gameState.players.length;
    const nextNagariMult =
      wasNagari && rules.useNagari ? Math.min(8, gameState.nagariMultiplier * 2) : 1;

    lastEventIdRef.current = 0;
    setHoveredMonth(null);
    setCalloutText(null);
    soundEngine.playFlip();

    const next = startNewRound(rules, settings.difficulty, {
      roundNumber: gameState.roundNumber + 1,
      dealerIndex: nextDealer,
      nagariMultiplier: nextNagariMult,
      prevPlayers: gameState.players,
    });
    setGameState(next);
  };

  const handleHumanPlayCard = (card: Card) => {
    if (!gameState) return;
    if (gameState.phase !== 'playing') return;
    if (gameState.currentPlayerIndex !== 0) return;

    setHoveredMonth(null);
    soundEngine.playSlap();
    setGameState((prev) => (prev ? playHandCard(prev, card.id) : prev));
  };

  const handleHumanBomb = (month: number) => {
    if (!gameState || gameState.phase !== 'playing' || gameState.currentPlayerIndex !== 0) return;
    setHoveredMonth(null);
    soundEngine.playSlap();
    setGameState((prev) => (prev ? playBomb(prev, month) : prev));
  };

  const handleHumanBombPass = () => {
    if (!gameState || gameState.phase !== 'playing' || gameState.currentPlayerIndex !== 0) return;
    soundEngine.playFlip();
    setGameState((prev) => (prev ? playBombPass(prev) : prev));
  };

  const cycleSpeed = () => {
    const order = ['slow', 'normal', 'fast'] as const;
    const next = order[(order.indexOf(settings.speed) + 1) % order.length];
    setSettings((s) => ({ ...s, speed: next }));
  };

  const handleResetStats = () => {
    setStats({ ...DEFAULT_STATS });
    if (gameState) {
      setGameState((prev) => {
        if (!prev) return prev;
        const players = prev.players.map((p) => ({ ...p, money: 100_000 }));
        return { ...prev, players };
      });
    }
  };

  // Group floor cards by month for super clean visual stacking
  const floorGroups = useMemo(() => {
    if (!gameState) return [];
    const map = new Map<number, Card[]>();
    for (const c of gameState.floor) {
      const list = map.get(c.month) ?? [];
      list.push(c);
      map.set(c.month, list);
    }
    return Array.from(map.entries()).sort((a, b) => a[0] - b[0]);
  }, [gameState]);

  const floorMonthSet = useMemo(() => {
    if (!gameState) return new Set<number>();
    return new Set(gameState.floor.map((c) => c.month));
  }, [gameState]);

  const rootClass = `app-root ${settings.largeText ? 'app-large-text' : ''}`;

  // ======================== HOME / LOBBY SCREEN ========================
  if (!gameState) {
    return (
      <div className={`${rootClass} home-screen`}>
        <div className="home-card">
          <div className="home-emblem">🎴</div>
          <h1 className="home-title">한판 고스톱</h1>
          <p className="home-subtitle">
            인터넷 없이 언제나 가볍게 즐기는 2인 맞고 · 3인 고스톱
          </p>

          <div className="home-stats-bar">
            <div className="stat-item">
              <span className="stat-label">보유 머니</span>
              <strong className="stat-value">{stats.money.toLocaleString()}원</strong>
            </div>
            <div className="stat-item">
              <span className="stat-label">전적</span>
              <strong className="stat-value">
                {stats.wins}승 {stats.losses}패
                {stats.nagaris > 0 ? ` (${stats.nagaris}무)` : ''}
              </strong>
            </div>
            <div className="stat-item">
              <span className="stat-label">최고 점수</span>
              <strong className="stat-value">{stats.highestScore}점</strong>
            </div>
          </div>

          <div className="home-section">
            <div className="home-section-label">1. AI 난이도 선택</div>
            <div className="difficulty-row">
              {(['easy', 'medium', 'hard'] as Difficulty[]).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  className={`diff-btn ${settings.difficulty === diff ? 'active' : ''}`}
                  onClick={() => setSettings((s) => ({ ...s, difficulty: diff }))}
                >
                  {DIFFICULTY_LABELS[diff]}
                </button>
              ))}
            </div>
          </div>

          <div className="home-section">
            <div className="home-section-label">2. 바로 게임 시작</div>
            <div className="mode-grid">
              <button
                type="button"
                className="mode-card mode-card--matgo"
                onClick={() => startGame('matgo')}
              >
                <div className="mode-card-badge">1 : 1 대전</div>
                <div className="mode-card-title">2인 맞고</div>
                <div className="mode-card-desc">
                  손패 10장 · 바닥 8장 · <strong>7점</strong> 스톱
                  <br />
                  {settings.matgoRules.useBonusCards ? '보너스패(2피·3피) 포함' : '기본 48장'}
                </div>
                <div className="mode-card-cta">맞고 치기 →</div>
              </button>

              <button
                type="button"
                className="mode-card mode-card--gostop"
                onClick={() => startGame('gostop')}
              >
                <div className="mode-card-badge">1 : 2 대전</div>
                <div className="mode-card-title">3인 고스톱</div>
                <div className="mode-card-desc">
                  손패 7장 · 바닥 6장 · <strong>3점</strong> 스톱
                  <br />
                  박·독박(고박) 정통 3인전
                </div>
                <div className="mode-card-cta">3인 고스톱 치기 →</div>
              </button>
            </div>
          </div>

          <div className="home-footer-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowSettings(true)}
            >
              ⚙️ 규칙 · 소리 설정
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowGuide(true)}
            >
              📖 족보 · 점수 안내
            </button>
          </div>
        </div>

        {showSettings && (
          <SettingsModal
            settings={settings}
            activeMode={selectedMode}
            onChange={setSettings}
            onResetStats={handleResetStats}
            onClose={() => setShowSettings(false)}
          />
        )}
        {showGuide && <JokboGuideModal onClose={() => setShowGuide(false)} />}
      </div>
    );
  }

  // ======================== GAME TABLE SCREEN ========================
  const human = gameState.players[0];
  const opponents = gameState.players.slice(1);
  const humanScore = calculateScore(human);
  const targetScore = getTargetScore(gameState.rules);
  const isHumanTurn =
    gameState.phase === 'playing' && gameState.currentPlayerIndex === 0;
  const availableBombs = isHumanTurn ? getAvailableBombMonths(gameState, 0) : [];
  const activePlayer = gameState.players[gameState.currentPlayerIndex];

  return (
    <div className={`${rootClass} table-screen`}>
      {/* TOP BAR */}
      <header className="top-bar">
        <div className="top-bar-left">
          <button
            type="button"
            className="top-btn"
            onClick={() => setGameState(null)}
          >
            ← 처음으로
          </button>
          <span className="mode-pill">
            {gameState.rules.mode === 'matgo' ? '2인 맞고' : '3인 고스톱'} · 제{' '}
            {gameState.roundNumber}판
          </span>
          <span className="diff-pill">{DIFFICULTY_LABELS[gameState.difficulty]}</span>
          {gameState.nagariMultiplier > 1 && (
            <span className="nagari-pill">나가리 ×{gameState.nagariMultiplier}배!</span>
          )}
        </div>

        <div className="top-bar-right">
          <button
            type="button"
            className={`top-btn ${settings.sfxEnabled ? 'top-btn--on' : ''}`}
            onClick={() => setSettings((s) => ({ ...s, sfxEnabled: !s.sfxEnabled }))}
            title="효과음 켜기/끄기"
          >
            {settings.sfxEnabled ? '🔊 효과음' : '🔇 효과음 끔'}
          </button>
          <button
            type="button"
            className={`top-btn ${settings.voiceEnabled ? 'top-btn--on' : ''}`}
            onClick={() => setSettings((s) => ({ ...s, voiceEnabled: !s.voiceEnabled }))}
            title="한국어 음성 안내 켜기/끄기"
          >
            {settings.voiceEnabled ? '🗣️ 음성' : '🗣️ 음성 끔'}
          </button>
          <button
            type="button"
            className="top-btn"
            onClick={cycleSpeed}
            title="게임 속도 변경"
          >
            ⚡ 속도: {SPEED_LABELS[settings.speed]}
          </button>
          <button type="button" className="top-btn" onClick={() => setShowGuide(true)}>
            📖 족보
          </button>
          <button type="button" className="top-btn" onClick={() => setShowSettings(true)}>
            ⚙️ 설정
          </button>
        </div>
      </header>

      {/* MAIN GREEN FELT TABLE */}
      <main className="felt-table">
        {/* OPPONENTS AREA */}
        <section
          className={`opponents-row ${
            opponents.length === 2 ? 'opponents-row--two' : 'opponents-row--one'
          }`}
        >
          {opponents.map((opp) => {
            const oppScore = calculateScore(opp);
            const isOppActive =
              gameState.phase !== 'round_over' &&
              gameState.currentPlayerIndex === opp.id;
            return (
              <div
                key={opp.id}
                className={`opponent-panel ${isOppActive ? 'opponent-panel--active' : ''}`}
              >
                <div className="opponent-header">
                  <div className="opponent-identity">
                    <span className="opponent-name">{opp.name}</span>
                    {isOppActive && <span className="turn-dot">생각중...</span>}
                    {opp.goCount > 0 && (
                      <span className="status-chip status-chip--red">{opp.goCount}고</span>
                    )}
                    {opp.shakeCount > 0 && (
                      <span className="status-chip status-chip--gold">흔들기</span>
                    )}
                    {opp.bombCount > 0 && (
                      <span className="status-chip status-chip--gold">폭탄</span>
                    )}
                    {opp.ppukCount > 0 && (
                      <span className="status-chip">{opp.ppukCount}뻑</span>
                    )}
                  </div>
                  <div className="opponent-score-box">
                    <span className="opponent-score">{oppScore.total}점</span>
                    <span className="opponent-hand-count">
                      패 {opp.hand.length}장
                      {opp.bombPassTokens > 0 ? ` (+폭탄패 ${opp.bombPassTokens})` : ''}
                    </span>
                  </div>
                </div>

                <div className="opponent-body">
                  <div className="opponent-backs">
                    {opp.hand.map((c, idx) => (
                      <div key={c.id} className="opponent-back-slot" style={{ zIndex: idx }}>
                        <HwatuCard faceDown size="xs" />
                      </div>
                    ))}
                  </div>
                  <CapturedStrip
                    player={opp}
                    compact
                    showLabels={settings.showCardLabels}
                  />
                </div>
              </div>
            );
          })}
        </section>

        {/* CENTER FLOOR + DECK */}
        <section className="center-board">
          {/* Deck & Last Action Column */}
          <div className="deck-column">
            <div className="deck-stack-box">
              <div className="deck-stack">
                {gameState.deck.length > 0 ? (
                  <>
                    <HwatuCard faceDown size="md" className="deck-shadow-2" />
                    <HwatuCard faceDown size="md" className="deck-top-card" />
                  </>
                ) : (
                  <div className="deck-empty">패 없음</div>
                )}
              </div>
              <div className="deck-count-label">남은 패 {gameState.deck.length}장</div>
            </div>

            {gameState.lastTurn && (gameState.lastTurn.handCard || gameState.lastTurn.deckCard) && (
              <div className="last-turn-box">
                <div className="last-turn-title">
                  {gameState.players[gameState.lastTurn.playerId].name} 최근 패
                </div>
                <div className="last-turn-cards">
                  {gameState.lastTurn.handCard && (
                    <div className="last-turn-item">
                      <HwatuCard
                        card={gameState.lastTurn.handCard}
                        size="sm"
                        showLabels={settings.showCardLabels}
                      />
                      <span>낸 패</span>
                    </div>
                  )}
                  {gameState.lastTurn.deckCard && (
                    <div className="last-turn-item">
                      <HwatuCard
                        card={gameState.lastTurn.deckCard}
                        size="sm"
                        showLabels={settings.showCardLabels}
                      />
                      <span>뒤집은 패</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Floor Cards Grouped By Month */}
          <div className="floor-area">
            {floorGroups.length === 0 ? (
              <div className="floor-empty-notice">바닥이 비었습니다!</div>
            ) : (
              floorGroups.map(([month, cards]) => {
                const isHighlighted = hoveredMonth === month;
                const isPpukStack = cards.length === 3;
                return (
                  <div
                    key={month}
                    className={[
                      'floor-group',
                      isHighlighted ? 'floor-group--highlighted' : '',
                      isPpukStack ? 'floor-group--ppuk' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                  >
                    {isPpukStack && <span className="ppuk-stack-badge">뻑! (3장)</span>}
                    <div className="floor-group-cards">
                      {cards.map((card, i) => (
                        <div
                          key={card.id}
                          className="floor-card-offset"
                          style={{
                            marginLeft: i === 0 ? 0 : cards.length >= 3 ? -34 : -24,
                            zIndex: i + 1,
                          }}
                        >
                          <HwatuCard
                            card={card}
                            size="md"
                            showLabels={settings.showCardLabels}
                            highlighted={isHighlighted}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* HUMAN PLAYER (FATHER) AREA */}
        <section className={`human-area ${isHumanTurn ? 'human-area--active' : ''}`}>
          {/* Human Info + Captured Strip */}
          <div className="human-top-row">
            <div className="human-status">
              <div className="human-name-row">
                <span className="human-name">아버지</span>
                <span className="human-score-pill">
                  <strong>{humanScore.total}점</strong>
                  <small> / 목표 {targetScore}점</small>
                </span>
                {human.goCount > 0 && (
                  <span className="status-chip status-chip--red">{human.goCount}고</span>
                )}
                {human.shakeCount > 0 && (
                  <span className="status-chip status-chip--gold">흔들기 ×{Math.pow(2, human.shakeCount)}</span>
                )}
                {human.bombCount > 0 && (
                  <span className="status-chip status-chip--gold">폭탄 ×{Math.pow(2, human.bombCount)}</span>
                )}
                {human.ppukCount > 0 && (
                  <span className="status-chip">{human.ppukCount}뻑</span>
                )}
                {humanScore.badges.map((b) => (
                  <span key={b} className="status-chip status-chip--jokbo">
                    {b}
                  </span>
                ))}
              </div>
              <div className="human-money">보유 {human.money.toLocaleString()}원</div>
            </div>

            <CapturedStrip
              player={human}
              showLabels={settings.showCardLabels}
              onToggleGukjin={(mode) =>
                setGameState((prev) => (prev ? setPlayerGukjinMode(prev, 0, mode) : prev))
              }
            />
          </div>

          {/* Turn prompt & Special Action Buttons */}
          <div className="turn-bar">
            <div className={`turn-prompt ${isHumanTurn ? 'turn-prompt--mine' : ''}`}>
              {isHumanTurn
                ? '👉 아버지 차례입니다 — 낼 화투패를 클릭하세요!'
                : gameState.phase === 'round_over'
                  ? '판이 끝났습니다.'
                  : `${activePlayer.name} 차례입니다...`}
            </div>

            {isHumanTurn && (
              <div className="special-actions">
                {availableBombs.map((month) => (
                  <button
                    key={month}
                    type="button"
                    className="btn-special btn-special--bomb"
                    onClick={() => handleHumanBomb(month)}
                  >
                    💣 {month}월 폭탄 치기! (×2배)
                  </button>
                ))}
                {human.bombPassTokens > 0 && (
                  <button
                    type="button"
                    className="btn-special btn-special--pass"
                    onClick={handleHumanBombPass}
                  >
                    🃏 폭탄패로 패 뒤집기 ({human.bombPassTokens}장 남음)
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Human Hand Cards */}
          <div className="human-hand">
            {human.hand.map((card) => {
              const isMatchable =
                isHumanTurn && (card.kind === 'bonus' || floorMonthSet.has(card.month));
              const isBombCard = isHumanTurn && availableBombs.includes(card.month);
              const isShakeCard =
                isHumanTurn && !isBombCard && canShakeMonth(gameState, 0, card.month);
              return (
                <HwatuCard
                  key={card.id}
                  card={card}
                  size="lg"
                  showLabels={settings.showCardLabels}
                  matchable={isMatchable}
                  dimmed={!isHumanTurn}
                  bombBadge={isBombCard}
                  shakeBadge={isShakeCard}
                  onClick={isHumanTurn ? () => handleHumanPlayCard(card) : undefined}
                  onMouseEnter={
                    isHumanTurn && card.month > 0
                      ? () => setHoveredMonth(card.month)
                      : undefined
                  }
                  onMouseLeave={() => setHoveredMonth(null)}
                />
              );
            })}
            {human.hand.length === 0 && human.bombPassTokens > 0 && (
              <div className="hand-empty-hint">
                손패를 모두 냈습니다. 위의 <strong>폭탄패로 패 뒤집기</strong> 버튼을 눌러주세요!
              </div>
            )}
          </div>
        </section>

        {/* DRAMATIC FLOATING CALLOUT BANNER */}
        {calloutText && (
          <div className="callout-overlay" aria-live="polite">
            <div className="callout-banner">{calloutText}</div>
          </div>
        )}
      </main>

      {/* INTERACTIVE MODALS */}
      {gameState.phase === 'choose_gostop' && gameState.currentPlayerIndex === 0 && (
        <GoStopModal
          state={gameState}
          onDecision={(dec) =>
            setGameState((prev) => (prev ? chooseGoOrStop(prev, dec) : prev))
          }
        />
      )}

      {gameState.phase === 'choose_floor' &&
        gameState.currentPlayerIndex === 0 &&
        gameState.pendingFloorSelection && (
          <FloorSelectModal
            sourceCard={gameState.pendingFloorSelection.sourceCard}
            choices={gameState.pendingFloorSelection.matchingCards}
            showLabels={settings.showCardLabels}
            onSelect={(cardId) => {
              soundEngine.playCapture();
              setGameState((prev) => (prev ? selectFloorCard(prev, cardId) : prev));
            }}
          />
        )}

      {gameState.phase === 'choose_shake' &&
        gameState.currentPlayerIndex === 0 &&
        gameState.pendingShake && (
          <ShakeModal
            cards={gameState.pendingShake.monthCards}
            showLabels={settings.showCardLabels}
            onChoice={(shouldShake) => {
              soundEngine.playSlap();
              setGameState((prev) => (prev ? resolveShakeChoice(prev, shouldShake) : prev));
            }}
          />
        )}

      {gameState.phase === 'round_over' && gameState.roundResult && (
        <RoundResultModal
          result={gameState.roundResult}
          humanMoney={human.money}
          nagariNextMultiplier={
            gameState.rules.useNagari ? Math.min(8, gameState.nagariMultiplier * 2) : 1
          }
          onNextRound={handleNextRound}
          onGoHome={() => setGameState(null)}
        />
      )}

      {showSettings && (
        <SettingsModal
          settings={settings}
          activeMode={gameState.rules.mode}
          onChange={setSettings}
          onResetStats={handleResetStats}
          onClose={() => setShowSettings(false)}
        />
      )}

      {showGuide && <JokboGuideModal onClose={() => setShowGuide(false)} />}
    </div>
  );
};

export default App;
