import {useCallback, useEffect, useState} from 'react';
import {GameBoardScreen} from './components/GameBoardScreen';
import {HomeScreen} from './components/HomeScreen';
import {LeaderboardScreen} from './components/LeaderboardScreen';
import {OnlineRoomModal} from './components/OnlineRoomModal';
import {ProfileModal} from './components/ProfileModal';
import {ThemeShopModal} from './components/ThemeShopModal';
import {TournamentScreen} from './components/TournamentScreen';
import {
  Difficulty,
  GameConfig,
  GuestProfile,
  Mark,
  ScreenView,
  ThemeId,
  TournamentMatch,
  TournamentState,
} from './types';
import {
  applyThemeToDocument,
  loadProfile,
  loadTournament,
  saveProfile,
  saveTournament,
} from './utils/storage';

export default function App() {
  const [profile, setProfile] = useState<GuestProfile>(() => loadProfile());
  const [screen, setScreen] = useState<ScreenView>('home');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [humanMark, setHumanMark] = useState<Mark>('X');
  const [gameConfig, setGameConfig] = useState<GameConfig>({
    mode: 'ai',
    difficulty: 'medium',
    humanMark: 'X',
  });

  const [tournament, setTournament] = useState<TournamentState | null>(() => loadTournament());
  const [activeTournamentMatchId, setActiveTournamentMatchId] = useState<string | null>(null);

  const [showOnlineModal, setShowOnlineModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showThemeModal, setShowThemeModal] = useState(false);

  // Sync theme class on <html>
  useEffect(() => {
    applyThemeToDocument(profile.themeId);
  }, [profile.themeId]);

  // Handle ?room=123456 invite links on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam && /^\d{6}$/.test(roomParam)) {
      fetch(`/api/rooms/${encodeURIComponent(roomParam)}/join`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          clientId: profile.clientId,
          name: profile.name,
        }),
      })
        .then(async (res) => {
          if (res.ok) {
            setGameConfig({
              mode: 'online',
              difficulty: 'medium',
              humanMark: 'O',
              roomCode: roomParam,
            });
            setScreen('game');
          }
        })
        .catch(() => {});
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const updateProfile = useCallback((updater: (prev: GuestProfile) => GuestProfile) => {
    setProfile((prev) => {
      const next = updater(prev);
      saveProfile(next);
      return next;
    });
  }, []);

  const handleToggleSound = useCallback(() => {
    updateProfile((prev) => ({...prev, soundEnabled: !prev.soundEnabled}));
  }, [updateProfile]);

  const handleSelectTheme = useCallback(
    (themeId: ThemeId) => {
      updateProfile((prev) => ({...prev, themeId}));
    },
    [updateProfile]
  );

  const handleUpdateName = useCallback(
    (name: string) => {
      updateProfile((prev) => ({...prev, name}));
    },
    [updateProfile]
  );

  const handleRecordMatch = useCallback(
    (outcome: 'win' | 'draw' | 'loss', mode: GameConfig['mode']) => {
      const countsFull = mode === 'online' || mode === 'tournament';
      const deltaWin = countsFull ? 24 : 8;
      const deltaDraw = countsFull ? 4 : 1;
      const deltaLoss = countsFull ? -14 : -4;

      updateProfile((prev) => {
        const nextStreak = outcome === 'win' ? prev.streak + 1 : outcome === 'draw' ? prev.streak : 0;
        const nextBest = Math.max(prev.bestStreak, nextStreak);
        const delta = outcome === 'win' ? deltaWin : outcome === 'draw' ? deltaDraw : deltaLoss;
        return {
          ...prev,
          wins: prev.wins + (outcome === 'win' ? 1 : 0),
          draws: prev.draws + (outcome === 'draw' ? 1 : 0),
          losses: prev.losses + (outcome === 'loss' ? 1 : 0),
          rating: Math.max(800, prev.rating + delta),
          streak: nextStreak,
          bestStreak: nextBest,
        };
      });

      fetch('/api/leaderboard/match', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          clientId: profile.clientId,
          name: profile.name,
          outcome,
          mode,
        }),
      }).catch(() => {});
    },
    [profile.clientId, profile.name, updateProfile]
  );

  const handleStartAi = () => {
    setGameConfig({
      mode: 'ai',
      difficulty,
      humanMark,
    });
    setScreen('game');
  };

  const handleStartTwoPlayer = () => {
    setGameConfig({
      mode: '2p',
      difficulty: 'medium',
      humanMark: 'X',
    });
    setScreen('game');
  };

  const handleEnterOnlineRoom = (roomCode: string) => {
    setShowOnlineModal(false);
    setGameConfig({
      mode: 'online',
      difficulty: 'medium',
      humanMark: 'X',
      roomCode,
    });
    setScreen('game');
  };

  const handleSaveTournament = (next: TournamentState | null) => {
    setTournament(next);
    saveTournament(next);
  };

  const handlePlayTournamentMatch = (match: TournamentMatch) => {
    if (!match.player1 || !match.player2) return;
    setActiveTournamentMatchId(match.id);
    const p2IsAi = /\bai\b|quickbot/i.test(match.player2);
    setGameConfig({
      mode: 'tournament',
      difficulty: 'medium',
      humanMark: 'X',
      tournamentMatchId: match.id,
      playerXName: match.player1,
      playerOName: match.player2,
      playerOIsAi: p2IsAi,
    });
    setScreen('game');
  };

  const handleTournamentMatchComplete = (winnerName: string) => {
    if (!tournament || !activeTournamentMatchId) {
      setScreen('tournament');
      return;
    }

    const updatedMatches = tournament.matches.map((m) => ({...m}));
    const currentMatch = updatedMatches.find((m) => m.id === activeTournamentMatchId);
    if (currentMatch) {
      currentMatch.winner = winnerName;
      if (currentMatch.nextMatchId && currentMatch.nextSlot) {
        const nextMatch = updatedMatches.find((m) => m.id === currentMatch.nextMatchId);
        if (nextMatch) {
          nextMatch[currentMatch.nextSlot] = winnerName;
        }
      }
    }

    const finalMatch = updatedMatches.find((m) => m.nextMatchId === null);
    const nextTournament: TournamentState = {
      ...tournament,
      matches: updatedMatches,
      champion: finalMatch?.winner || tournament.champion,
    };
    handleSaveTournament(nextTournament);
    setActiveTournamentMatchId(null);
    setScreen('tournament');
  };

  return (
    <div className="min-h-screen bg-light-surface dark:bg-dark-surface text-light-on-surface dark:text-dark-on-surface font-body antialiased selection:bg-light-primary selection:text-light-on-primary transition-colors duration-state-change">
      {screen === 'home' && (
        <HomeScreen
          profile={profile}
          difficulty={difficulty}
          humanMark={humanMark}
          onChangeDifficulty={setDifficulty}
          onChangeMark={setHumanMark}
          onStartAi={handleStartAi}
          onStartTwoPlayer={handleStartTwoPlayer}
          onOpenOnline={() => setShowOnlineModal(true)}
          onOpenTournaments={() => setScreen('tournament')}
          onOpenLeaderboard={() => setScreen('leaderboard')}
          onOpenProfile={() => setShowProfileModal(true)}
          onOpenThemeShop={() => setShowThemeModal(true)}
        />
      )}

      {screen === 'game' && (
        <GameBoardScreen
          config={gameConfig}
          profile={profile}
          onToggleSound={handleToggleSound}
          onBack={() =>
            setScreen(gameConfig.mode === 'tournament' ? 'tournament' : 'home')
          }
          onRecordMatch={handleRecordMatch}
          onTournamentComplete={handleTournamentMatchComplete}
        />
      )}

      {screen === 'leaderboard' && (
        <LeaderboardScreen profile={profile} onBack={() => setScreen('home')} />
      )}

      {screen === 'tournament' && (
        <TournamentScreen
          profile={profile}
          tournament={tournament}
          onSaveTournament={handleSaveTournament}
          onPlayMatch={handlePlayTournamentMatch}
          onBack={() => setScreen('home')}
        />
      )}

      {showOnlineModal && (
        <OnlineRoomModal
          profile={profile}
          onClose={() => setShowOnlineModal(false)}
          onEnterRoom={handleEnterOnlineRoom}
        />
      )}

      {showProfileModal && (
        <ProfileModal
          profile={profile}
          onUpdateName={handleUpdateName}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {showThemeModal && (
        <ThemeShopModal
          selectedThemeId={profile.themeId}
          onSelectTheme={handleSelectTheme}
          onClose={() => setShowThemeModal(false)}
        />
      )}
    </div>
  );
}
