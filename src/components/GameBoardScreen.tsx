import React, {useCallback, useEffect, useRef, useState} from 'react';
import {CellValue, GameConfig, GuestProfile, Mark, OnlineRoom} from '../types';
import {checkWinner, pickAiMove} from '../utils/gameLogic';
import {playDrawSound, playLoseSound, playMoveSound, playWinSound} from '../utils/sound';
import {getThemeOption} from '../utils/storage';

interface GameBoardScreenProps {
  config: GameConfig;
  profile: GuestProfile;
  onToggleSound: () => void;
  onBack: () => void;
  onRecordMatch: (outcome: 'win' | 'draw' | 'loss', mode: GameConfig['mode']) => void;
  onTournamentComplete?: (winnerName: string) => void;
}

export const GameBoardScreen: React.FC<GameBoardScreenProps> = ({
  config,
  profile,
  onToggleSound,
  onBack,
  onRecordMatch,
  onTournamentComplete,
}) => {
  const {mode, difficulty, humanMark, roomCode, playerXName, playerOName, playerOIsAi} = config;
  const aiMark: Mark = humanMark === 'X' ? 'O' : 'X';
  const theme = getThemeOption(profile.themeId);

  // Local state (AI, 2P, Tournament)
  const [board, setBoard] = useState<CellValue[]>(() => Array(9).fill(null));
  const [history, setHistory] = useState<CellValue[][]>([]);
  const [currentTurn, setCurrentTurn] = useState<Mark>('X');
  const [winLine, setWinLine] = useState<number[] | null>(null);
  const [winner, setWinner] = useState<Mark | 'draw' | null>(null);
  const [scores, setScores] = useState<{X: number; O: number; draw: number}>({X: 0, O: 0, draw: 0});

  // Online room state
  const [onlineRoom, setOnlineRoom] = useState<OnlineRoom | null>(null);
  const [onlineError, setOnlineError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const cellRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const aiTimeoutRef = useRef<number | null>(null);
  const modalTimeoutRef = useRef<number | null>(null);
  const lastRecordedRoomUpdateRef = useRef<number>(0);

  const clearTimers = useCallback(() => {
    if (aiTimeoutRef.current !== null) {
      window.clearTimeout(aiTimeoutRef.current);
      aiTimeoutRef.current = null;
    }
    if (modalTimeoutRef.current !== null) {
      window.clearTimeout(modalTimeoutRef.current);
      modalTimeoutRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearTimers();
  }, [clearTimers]);

  // Derived active board / turn / winner depending on mode
  const activeBoard = mode === 'online' && onlineRoom ? onlineRoom.board : board;
  const activeTurn = mode === 'online' && onlineRoom ? onlineRoom.currentTurn : currentTurn;
  const activeWinner = mode === 'online' && onlineRoom ? onlineRoom.winner : winner;
  const activeWinLine = mode === 'online' && onlineRoom ? onlineRoom.winLine : winLine;
  const activeScores = mode === 'online' && onlineRoom ? onlineRoom.scores : scores;
  const gameOver = activeWinner !== null;

  // Online Room determine my mark
  const myOnlineMark: Mark | null =
    mode === 'online' && onlineRoom
      ? onlineRoom.host.clientId === profile.clientId
        ? onlineRoom.host.mark
        : onlineRoom.guest?.clientId === profile.clientId
          ? onlineRoom.guest.mark
          : null
      : null;

  // Poll Online Room
  useEffect(() => {
    if (mode !== 'online' || !roomCode) return;
    let active = true;

    const fetchRoom = async () => {
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(roomCode)}`);
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          if (active) setOnlineError(data.error || 'Could not reach online room.');
          return;
        }
        const data = (await res.json()) as {room: OnlineRoom};
        if (!active) return;

        setOnlineError(null);
        setOnlineRoom((prev) => {
          // Play sound if opponent moved
          if (prev && prev.updatedAt !== data.room.updatedAt) {
            if (data.room.status === 'finished' && data.room.winner) {
              if (data.room.winner === 'draw') {
                playDrawSound(profile.soundEnabled);
              } else if (myOnlineMark && data.room.winner === myOnlineMark) {
                playWinSound(profile.soundEnabled);
              } else {
                playLoseSound(profile.soundEnabled);
              }
              if (lastRecordedRoomUpdateRef.current !== data.room.updatedAt) {
                lastRecordedRoomUpdateRef.current = data.room.updatedAt;
                if (myOnlineMark) {
                  const outcome =
                    data.room.winner === 'draw'
                      ? 'draw'
                      : data.room.winner === myOnlineMark
                        ? 'win'
                        : 'loss';
                  onRecordMatch(outcome, 'online');
                }
              }
              modalTimeoutRef.current = window.setTimeout(() => setShowModal(true), 280);
            } else if (data.room.status === 'playing') {
              playMoveSound(data.room.currentTurn === 'X' ? 'O' : 'X', profile.soundEnabled);
            }
          }
          if (prev && prev.status === 'finished' && data.room.status !== 'finished') {
            setShowModal(false);
          }
          return data.room;
        });
      } catch {
        if (active) setOnlineError('Connection lost. Retrying...');
      }
    };

    fetchRoom();
    const interval = window.setInterval(fetchRoom, 800);
    return () => {
      active = false;
      window.clearInterval(interval);
    };
  }, [mode, roomCode, profile.soundEnabled, myOnlineMark, onRecordMatch]);

  const finishLocalGame = useCallback(
    (res: {winner: Mark | 'draw'; line: number[] | null}) => {
      setWinner(res.winner);
      setWinLine(res.line);

      if (res.winner === 'draw') {
        setScores((s) => ({...s, draw: s.draw + 1}));
        playDrawSound(profile.soundEnabled);
        if (mode === 'ai') onRecordMatch('draw', 'ai');
      } else {
        const w = res.winner;
        setScores((s) => ({...s, [w]: s[w] + 1}));

        if (mode === 'ai') {
          if (w === humanMark) {
            playWinSound(profile.soundEnabled);
            onRecordMatch('win', 'ai');
          } else {
            playLoseSound(profile.soundEnabled);
            onRecordMatch('loss', 'ai');
          }
        } else if (mode === 'tournament') {
          playWinSound(profile.soundEnabled);
          const winnerName = w === 'X' ? playerXName || 'Player X' : playerOName || 'Player O';
          if (winnerName === profile.name) {
            onRecordMatch('win', 'tournament');
          } else if (playerXName === profile.name || playerOName === profile.name) {
            onRecordMatch('loss', 'tournament');
          }
        } else {
          playWinSound(profile.soundEnabled);
        }
      }

      modalTimeoutRef.current = window.setTimeout(() => {
        setShowModal(true);
      }, 280);
    },
    [humanMark, mode, onRecordMatch, playerOName, playerXName, profile.name, profile.soundEnabled]
  );

  const placeLocalMark = useCallback(
    (idx: number, currentBoardState: CellValue[], turnMark: Mark) => {
      if (currentBoardState[idx] !== null) return;
      const nextBoard = [...currentBoardState];
      nextBoard[idx] = turnMark;

      setHistory((prev) => [...prev, currentBoardState]);
      setBoard(nextBoard);
      playMoveSound(turnMark, profile.soundEnabled);

      const res = checkWinner(nextBoard);
      if (res) {
        finishLocalGame(res);
        return;
      }

      const nextTurn: Mark = turnMark === 'X' ? 'O' : 'X';
      setCurrentTurn(nextTurn);

      const shouldAiMove =
        (mode === 'ai' && nextTurn === aiMark) ||
        (mode === 'tournament' && playerOIsAi && nextTurn === 'O');

      if (shouldAiMove) {
        const botMark: Mark = mode === 'tournament' ? 'O' : aiMark;
        const oppMark: Mark = botMark === 'X' ? 'O' : 'X';
        aiTimeoutRef.current = window.setTimeout(() => {
          const move = pickAiMove(nextBoard, mode === 'tournament' ? 'medium' : difficulty, botMark, oppMark);
          if (move !== -1) {
            placeLocalMark(move, nextBoard, botMark);
          }
        }, 260);
      }
    },
    [aiMark, difficulty, finishLocalGame, mode, playerOIsAi, profile.soundEnabled]
  );

  // Trigger initial AI move if human plays O or tournament bot opens
  useEffect(() => {
    if (mode === 'ai' && humanMark === 'O' && board.every((c) => c === null) && winner === null) {
      aiTimeoutRef.current = window.setTimeout(() => {
        const emptyBoard = Array<CellValue>(9).fill(null);
        const move = pickAiMove(emptyBoard, difficulty, aiMark, humanMark);
        if (move !== -1) {
          placeLocalMark(move, emptyBoard, 'X');
        }
      }, 260);
      return () => clearTimers();
    }
  }, [mode, humanMark, difficulty, aiMark]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCellClick = async (idx: number) => {
    if (gameOver || activeBoard[idx] !== null) return;

    if (mode === 'online') {
      if (!onlineRoom || onlineRoom.status !== 'playing') return;
      if (!myOnlineMark || onlineRoom.currentTurn !== myOnlineMark) return;

      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(onlineRoom.code)}/move`, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
          body: JSON.stringify({clientId: profile.clientId, index: idx}),
        });
        if (!res.ok) return;
        const data = (await res.json()) as {room: OnlineRoom};
        setOnlineRoom(data.room);
        playMoveSound(myOnlineMark, profile.soundEnabled);
        if (data.room.status === 'finished' && data.room.winner) {
          lastRecordedRoomUpdateRef.current = data.room.updatedAt;
          if (data.room.winner === 'draw') {
            playDrawSound(profile.soundEnabled);
            onRecordMatch('draw', 'online');
          } else if (data.room.winner === myOnlineMark) {
            playWinSound(profile.soundEnabled);
            onRecordMatch('win', 'online');
          } else {
            playLoseSound(profile.soundEnabled);
            onRecordMatch('loss', 'online');
          }
          modalTimeoutRef.current = window.setTimeout(() => setShowModal(true), 280);
        }
      } catch {
        setOnlineError('Failed to send move. Check connection.');
      }
      return;
    }

    if (mode === 'ai' && activeTurn !== humanMark) return;
    if (mode === 'tournament' && playerOIsAi && activeTurn === 'O') return;

    placeLocalMark(idx, board, currentTurn);
  };

  const handleUndo = () => {
    if (mode !== 'ai' || history.length === 0 || gameOver) return;
    clearTimers();
    const nextHistory = [...history];
    let restoredBoard: CellValue[];
    if (nextHistory.length >= 2) {
      nextHistory.pop();
      restoredBoard = nextHistory.pop()!;
    } else {
      restoredBoard = nextHistory.pop()!;
    }
    setHistory(nextHistory);
    setBoard(restoredBoard);
    setCurrentTurn(humanMark);
  };

  const handleRestart = async () => {
    clearTimers();
    setShowModal(false);

    if (mode === 'online' && onlineRoom) {
      try {
        const res = await fetch(`/api/rooms/${encodeURIComponent(onlineRoom.code)}/rematch`, {
          method: 'POST',
          headers: {'Content-Type': 'application/json'},
        });
        if (res.ok) {
          const data = (await res.json()) as {room: OnlineRoom};
          setOnlineRoom(data.room);
        }
      } catch {
        setOnlineError('Could not start rematch.');
      }
      return;
    }

    const fresh = Array<CellValue>(9).fill(null);
    setBoard(fresh);
    setHistory([]);
    setCurrentTurn('X');
    setWinner(null);
    setWinLine(null);

    if (mode === 'ai' && humanMark === 'O') {
      aiTimeoutRef.current = window.setTimeout(() => {
        const move = pickAiMove(fresh, difficulty, aiMark, humanMark);
        if (move !== -1) {
          placeLocalMark(move, fresh, 'X');
        }
      }, 260);
    }
  };

  const handleCopyCode = async () => {
    if (!roomCode) return;
    try {
      const shareUrl = `${window.location.origin}/?room=${roomCode}`;
      await navigator.clipboard.writeText(shareUrl);
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleKeyDown = (idx: number, e: React.KeyboardEvent<HTMLButtonElement>) => {
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    let next = -1;
    if (e.key === 'ArrowRight') next = row * 3 + ((col + 1) % 3);
    else if (e.key === 'ArrowLeft') next = row * 3 + ((col + 2) % 3);
    else if (e.key === 'ArrowDown') next = ((row + 1) % 3) * 3 + col;
    else if (e.key === 'ArrowUp') next = ((row + 2) % 3) * 3 + col;
    if (next !== -1) {
      e.preventDefault();
      cellRefs.current[next]?.focus();
    }
  };

  // Labels
  const capDiff = difficulty.charAt(0).toUpperCase() + difficulty.slice(1);
  let modeBadgeIcon = 'smart_toy';
  let modeBadgeText = `vs AI · ${capDiff}`;
  let labelX = humanMark === 'X' ? 'You' : 'AI';
  let labelO = humanMark === 'O' ? 'You' : 'AI';

  if (mode === '2p') {
    modeBadgeIcon = 'group';
    modeBadgeText = 'Two Players · Same Device';
    labelX = 'Player X';
    labelO = 'Player O';
  } else if (mode === 'online') {
    modeBadgeIcon = 'link';
    modeBadgeText = `Online · #${roomCode || ''}`;
    if (onlineRoom) {
      const xPlayer = onlineRoom.host.mark === 'X' ? onlineRoom.host : onlineRoom.guest;
      const oPlayer = onlineRoom.host.mark === 'O' ? onlineRoom.host : onlineRoom.guest;
      labelX = xPlayer ? (xPlayer.clientId === profile.clientId ? 'You' : xPlayer.name) : 'Waiting…';
      labelO = oPlayer ? (oPlayer.clientId === profile.clientId ? 'You' : oPlayer.name) : 'Waiting…';
    }
  } else if (mode === 'tournament') {
    modeBadgeIcon = 'account_tree';
    modeBadgeText = 'Tournament Match';
    labelX = playerXName || 'Player X';
    labelO = playerOName || 'Player O';
  }

  // Turn banner & Modal copy
  const isWaitingOnline = mode === 'online' && (!onlineRoom || onlineRoom.status === 'waiting');
  let bannerText = '';
  let resultTitle = '';
  let resultDesc = '';

  if (isWaitingOnline) {
    bannerText = `Waiting for friend · Code ${roomCode}`;
  } else if (activeWinner === 'draw') {
    bannerText = "It's a Draw!";
    resultTitle = "It's a Draw!";
    resultDesc =
      mode === 'tournament'
        ? 'Brackets need a winner — play a quick tiebreaker round!'
        : 'Well played on both sides. Ready for a rematch?';
  } else if (activeWinner === 'X' || activeWinner === 'O') {
    if (mode === 'ai') {
      const humanWon = activeWinner === humanMark;
      resultTitle = humanWon ? 'You Win!' : 'AI Wins!';
      resultDesc = humanWon
        ? 'Clean strategy! Want to play another round?'
        : 'Close match — jump right back in for a rematch.';
    } else if (mode === 'online') {
      const iWon = myOnlineMark === activeWinner;
      resultTitle = iWon ? 'You Win!' : `${activeWinner === 'X' ? labelX : labelO} Wins!`;
      resultDesc = iWon
        ? 'Your online rating has been updated. Ready for another?'
        : 'Good round! Challenge them to an instant rematch.';
    } else if (mode === 'tournament') {
      const winName = activeWinner === 'X' ? labelX : labelO;
      resultTitle = `${winName} Wins!`;
      resultDesc = `${winName} advances to the next bracket stage.`;
    } else {
      resultTitle = `Player ${activeWinner} Wins!`;
      resultDesc = 'Nice line! Ready for another quick round?';
    }
    bannerText = resultTitle;
  } else {
    if (mode === 'ai') {
      bannerText = activeTurn === humanMark ? `Your turn (${humanMark})` : `AI thinking (${aiMark})…`;
    } else if (mode === 'online') {
      bannerText =
        myOnlineMark === activeTurn
          ? `Your turn (${myOnlineMark})`
          : `${activeTurn === 'X' ? labelX : labelO}'s turn (${activeTurn})`;
    } else if (mode === 'tournament') {
      bannerText = `${activeTurn === 'X' ? labelX : labelO} turn (${activeTurn})`;
    } else {
      bannerText = activeTurn === 'X' ? 'Player X turn' : 'Player O turn';
    }
  }

  const isXBanner = activeTurn === 'X';

  return (
    <div className="min-h-screen flex flex-col justify-between max-w-xl mx-auto px-page-margin py-gutter-xl gap-gutter-lg">
      {/* Top Contextual Header */}
      <header className="flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-xl py-gutter-sm rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-transform duration-tile-tap ease-tile-tap whitespace-nowrap cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_back
          </span>
          <span className="font-label text-label-lg">{mode === 'tournament' ? 'Bracket' : 'Menu'}</span>
        </button>

        <div className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface max-w-[220px]">
          <span
            className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary shrink-0"
            aria-hidden="true"
          >
            {modeBadgeIcon}
          </span>
          <span className="font-label text-label-md truncate">{modeBadgeText}</span>
        </div>

        <button
          type="button"
          onClick={onToggleSound}
          aria-label={profile.soundEnabled ? 'Sound effects on' : 'Sound effects off'}
          aria-pressed={profile.soundEnabled}
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-transform duration-tile-tap ease-tile-tap cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            {profile.soundEnabled ? 'volume_up' : 'volume_off'}
          </span>
        </button>
      </header>

      {/* Main Game Stage */}
      <main className="flex flex-col items-center justify-center gap-gutter-xl flex-1">
        {/* Player Score & Turn Indicator */}
        <section className="w-full flex flex-col items-center gap-gutter-md" aria-label="Match scoreboard and turn status">
          <div className="w-full grid grid-cols-3 gap-gutter-sm items-stretch">
            {/* Player X Card */}
            <div
              className={`rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-gutter-md flex flex-col items-center gap-gutter-xs shadow-sm transition-colors duration-state-change ${
                !gameOver && isXBanner
                  ? 'border-2 border-light-primary dark:border-dark-primary'
                  : 'border border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <div className="flex items-center gap-gutter-xs max-w-full">
                <span className={`font-headline text-title-md ${theme.xColorClass}`} aria-hidden="true">
                  ✕
                </span>
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                  {labelX}
                </span>
              </div>
              <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {activeScores.X}
              </span>
            </div>

            {/* Draws Card */}
            <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex flex-col items-center justify-center gap-gutter-xs">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Draws
              </span>
              <span className="font-mono text-mono-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                {activeScores.draw}
              </span>
            </div>

            {/* Player O Card */}
            <div
              className={`rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low p-gutter-md flex flex-col items-center gap-gutter-xs shadow-sm transition-colors duration-state-change ${
                !gameOver && !isXBanner
                  ? 'border-2 border-light-secondary dark:border-dark-secondary'
                  : 'border border-light-outline-variant dark:border-dark-outline-variant'
              }`}
            >
              <div className="flex items-center gap-gutter-xs max-w-full">
                <span className={`font-headline text-title-md ${theme.oColorClass}`} aria-hidden="true">
                  ○
                </span>
                <span className="font-label text-label-md text-light-on-surface dark:text-dark-on-surface truncate">
                  {labelO}
                </span>
              </div>
              <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums">
                {activeScores.O}
              </span>
            </div>
          </div>

          {/* Floating Turn Badge */}
          <div
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-gutter-sm px-gutter-xl py-gutter-sm rounded-full shadow-sm transition-colors duration-state-change ${
              isWaitingOnline
                ? 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant'
                : isXBanner
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary'
                  : 'bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary'
            }`}
          >
            {!isWaitingOnline && (
              <span className="font-headline text-title-md" aria-hidden="true">
                {isXBanner ? '✕' : '○'}
              </span>
            )}
            <span className="font-label text-label-lg whitespace-nowrap">{bannerText}</span>
          </div>

          {onlineError && (
            <p className="font-label text-label-sm text-light-error dark:text-dark-error text-center">
              {onlineError}
            </p>
          )}
        </section>

        {/* Online Waiting Invite Strip */}
        {isWaitingOnline && roomCode && (
          <div className="w-full max-w-[360px] rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg flex items-center justify-between gap-gutter-md shadow-sm">
            <div className="flex flex-col">
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Share 6-digit code
              </span>
              <span className="font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums">
                {roomCode}
              </span>
            </div>
            <button
              type="button"
              onClick={handleCopyCode}
              className="inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-lg py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-95 transition-opacity whitespace-nowrap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                {copiedCode ? 'check' : 'content_copy'}
              </span>
              <span>{copiedCode ? 'Copied' : 'Copy link'}</span>
            </button>
          </div>
        )}

        {/* Centered 3x3 Board */}
        <section
          aria-label="Tic Tac Toe 3 by 3 board"
          className="w-full max-w-[360px] rounded-xl bg-light-surface-container dark:bg-dark-surface-container p-gutter-lg border border-light-outline-variant dark:border-dark-outline-variant shadow-sm"
        >
          <div role="grid" aria-label="Game board" className="grid grid-cols-3 gap-gutter-md">
            {activeBoard.map((val, idx) => {
              const row = Math.floor(idx / 3) + 1;
              const col = (idx % 3) + 1;
              const isWin = activeWinLine ? activeWinLine.includes(idx) : false;
              const winCellClasses = isWin
                ? val === 'X'
                  ? 'bg-light-primary-container/15 dark:bg-dark-primary/20 border-light-primary dark:border-dark-primary'
                  : 'bg-light-secondary-container/15 dark:bg-dark-secondary/20 border-light-secondary dark:border-dark-secondary'
                : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high';

              return (
                <button
                  key={idx}
                  ref={(el) => {
                    cellRefs.current[idx] = el;
                  }}
                  type="button"
                  onClick={() => handleCellClick(idx)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  aria-label={`Row ${row}, Column ${col}, ${val || 'Empty'}`}
                  className={`aspect-square min-h-[88px] rounded-md border shadow-sm flex items-center justify-center active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-transform duration-tile-tap ease-tile-tap cursor-pointer ${winCellClasses}`}
                >
                  {val === 'X' && (
                    <svg
                      className={`mark-pop w-11 h-11 ${theme.xColorClass}`}
                      viewBox="0 0 48 48"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M12 12L36 36M36 12L12 36"
                        stroke="currentColor"
                        strokeWidth="5.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  )}
                  {val === 'O' && (
                    <svg
                      className={`mark-pop w-11 h-11 ${theme.oColorClass}`}
                      viewBox="0 0 48 48"
                      fill="none"
                      aria-hidden="true"
                    >
                      <circle cx="24" cy="24" r="13" stroke="currentColor" strokeWidth="5.5" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-center">
          Tip: Use arrow keys to move and Enter or Space to place your mark.
        </p>
      </main>

      {/* Bottom Action Bar */}
      <footer className="flex items-center justify-center gap-gutter-md">
        {mode === 'ai' && (
          <button
            type="button"
            disabled={history.length === 0 || gameOver}
            onClick={handleUndo}
            className="inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-xl py-gutter-sm rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high disabled:bg-light-surface-container dark:disabled:bg-dark-surface-container disabled:text-light-on-surface-variant dark:disabled:text-dark-on-surface-variant disabled:cursor-not-allowed active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-transform duration-tile-tap ease-tile-tap whitespace-nowrap cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              undo
            </span>
            <span className="font-label text-label-lg">Undo</span>
          </button>
        )}

        <button
          type="button"
          onClick={handleRestart}
          className="inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-xl py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:bg-light-primary-container dark:hover:opacity-95 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-transform duration-tile-tap ease-tile-tap whitespace-nowrap cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            refresh
          </span>
          <span className="font-label text-label-lg">Restart</span>
        </button>
      </footer>

      {/* Result Modal */}
      {showModal && activeWinner && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-page-margin bg-light-on-surface/40 dark:bg-black/60"
          role="dialog"
          aria-modal="true"
          aria-labelledby="result-modal-title"
          aria-describedby="result-modal-desc"
        >
          <div className="modal-enter w-full max-w-sm rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl shadow-lg">
            <header className="flex items-start justify-between gap-gutter-md mb-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h2 id="result-modal-title" className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface">
                  {resultTitle}
                </h2>
                <p id="result-modal-desc" className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {resultDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Close result dialog"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <footer className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-md">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center justify-center min-h-[44px] px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high whitespace-nowrap cursor-pointer"
              >
                <span className="font-label text-label-lg">
                  {mode === 'tournament' ? 'Back to Bracket' : 'Back to Home'}
                </span>
              </button>

              {mode === 'tournament' && activeWinner !== 'draw' && onTournamentComplete ? (
                <button
                  type="button"
                  onClick={() => onTournamentComplete(activeWinner === 'X' ? labelX : labelO)}
                  className="inline-flex items-center justify-center min-h-[44px] px-gutter-xl py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container dark:hover:opacity-95 whitespace-nowrap cursor-pointer"
                >
                  <span className="font-label text-label-lg">Advance Winner</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex items-center justify-center min-h-[44px] px-gutter-xl py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary hover:bg-light-primary-container dark:hover:opacity-95 whitespace-nowrap cursor-pointer"
                >
                  <span className="font-label text-label-lg">
                    {mode === 'tournament' ? 'Tiebreaker' : 'Rematch'}
                  </span>
                </button>
              )}
            </footer>
          </div>
        </div>
      )}
    </div>
  );
};
