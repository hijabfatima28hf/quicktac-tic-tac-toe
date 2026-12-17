import React, {useState} from 'react';
import {GuestProfile, TournamentMatch, TournamentState} from '../types';

interface TournamentScreenProps {
  profile: GuestProfile;
  tournament: TournamentState | null;
  onSaveTournament: (t: TournamentState | null) => void;
  onPlayMatch: (match: TournamentMatch) => void;
  onBack: () => void;
}

export function buildBracket(title: string, playerNames: string[]): TournamentState {
  const size = playerNames.length === 8 ? 8 : 4;
  if (size === 4) {
    const matches: TournamentMatch[] = [
      {
        id: 'sf1',
        round: 0,
        roundLabel: 'Semi-Final 1',
        player1: playerNames[0],
        player2: playerNames[1],
        winner: null,
        isDrawRematchCount: 0,
        nextMatchId: 'final',
        nextSlot: 'player1',
      },
      {
        id: 'sf2',
        round: 0,
        roundLabel: 'Semi-Final 2',
        player1: playerNames[2],
        player2: playerNames[3],
        winner: null,
        isDrawRematchCount: 0,
        nextMatchId: 'final',
        nextSlot: 'player2',
      },
      {
        id: 'final',
        round: 1,
        roundLabel: 'Championship Final',
        player1: null,
        player2: null,
        winner: null,
        isDrawRematchCount: 0,
        nextMatchId: null,
        nextSlot: null,
      },
    ];
    return {
      id: `t-${Date.now()}`,
      title,
      size: 4,
      players: playerNames,
      matches,
      champion: null,
    };
  }

  const matches: TournamentMatch[] = [
    {
      id: 'qf1',
      round: 0,
      roundLabel: 'Quarter-Final 1',
      player1: playerNames[0],
      player2: playerNames[1],
      winner: null,
      isDrawRematchCount: 0,
      nextMatchId: 'sf1',
      nextSlot: 'player1',
    },
    {
      id: 'qf2',
      round: 0,
      roundLabel: 'Quarter-Final 2',
      player1: playerNames[2],
      player2: playerNames[3],
      winner: null,
      isDrawRematchCount: 0,
      nextMatchId: 'sf1',
      nextSlot: 'player2',
    },
    {
      id: 'qf3',
      round: 0,
      roundLabel: 'Quarter-Final 3',
      player1: playerNames[4],
      player2: playerNames[5],
      winner: null,
      isDrawRematchCount: 0,
      nextMatchId: 'sf2',
      nextSlot: 'player1',
    },
    {
      id: 'qf4',
      round: 0,
      roundLabel: 'Quarter-Final 4',
      player1: playerNames[6],
      player2: playerNames[7],
      winner: null,
      isDrawRematchCount: 0,
      nextMatchId: 'sf2',
      nextSlot: 'player2',
    },
    {
      id: 'sf1',
      round: 1,
      roundLabel: 'Semi-Final 1',
      player1: null,
      player2: null,
      winner: null,
      isDrawRematchCount: 0,
      nextMatchId: 'final',
      nextSlot: 'player1',
    },
    {
      id: 'sf2',
      round: 1,
      roundLabel: 'Semi-Final 2',
      player1: null,
      player2: null,
      winner: null,
      isDrawRematchCount: 0,
      nextMatchId: 'final',
      nextSlot: 'player2',
    },
    {
      id: 'final',
      round: 2,
      roundLabel: 'Championship Final',
      player1: null,
      player2: null,
      winner: null,
      isDrawRematchCount: 0,
      nextMatchId: null,
      nextSlot: null,
    },
  ];
  return {
    id: `t-${Date.now()}`,
    title,
    size: 8,
    players: playerNames,
    matches,
    champion: null,
  };
}

export const TournamentScreen: React.FC<TournamentScreenProps> = ({
  profile,
  tournament,
  onSaveTournament,
  onPlayMatch,
  onBack,
}) => {
  const [size, setSize] = useState<4 | 8>(4);
  const [title, setTitle] = useState('Friday Cup');
  const [names, setNames] = useState<string[]>([
    profile.name,
    'BrightFox31',
    'SunnyFinch22',
    'QuickBot (AI)',
    'CalmPanda88',
    'SwiftLynx04',
    'HappyTurtle08',
    'CleverWren15',
  ]);

  const handleStartBracket = (e: React.FormEvent) => {
    e.preventDefault();
    const roster = names.slice(0, size).map((n, idx) => n.trim() || `Player ${idx + 1}`);
    const bracket = buildBracket(title.trim() || 'QuickTac Cup', roster);
    onSaveTournament(bracket);
  };

  const rounds = tournament
    ? Array.from(new Set(tournament.matches.map((m) => m.round))).sort((a, b) => a - b)
    : [];

  return (
    <div className="min-h-screen flex flex-col max-w-2xl mx-auto px-page-margin py-gutter-xl gap-gutter-lg">
      {/* Header */}
      <header className="flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center justify-center gap-gutter-xs min-h-[48px] px-gutter-xl py-gutter-sm rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary transition-transform duration-tile-tap ease-tile-tap whitespace-nowrap cursor-pointer"
        >
          <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
            arrow_back
          </span>
          <span className="font-label text-label-lg">Menu</span>
        </button>

        <div className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface">
          <span
            className="material-symbols-outlined text-[18px] text-light-tertiary dark:text-dark-tertiary"
            aria-hidden="true"
          >
            account_tree
          </span>
          <span className="font-label text-label-md">Tournaments</span>
        </div>

        {tournament ? (
          <button
            type="button"
            onClick={() => onSaveTournament(null)}
            className="inline-flex items-center justify-center min-h-[44px] px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high font-label text-label-sm whitespace-nowrap cursor-pointer"
          >
            New Cup
          </button>
        ) : (
          <div className="w-11" aria-hidden="true" />
        )}
      </header>

      {!tournament ? (
        <main className="flex flex-col gap-gutter-lg flex-1">
          <div className="flex flex-col gap-gutter-xs">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Create Friend Bracket
            </h1>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Run a quick pass-and-play tournament with automatic winner advancement. Name any slot
              with &ldquo;AI&rdquo; to include a computer challenger.
            </p>
          </div>

          <form
            onSubmit={handleStartBracket}
            className="rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl shadow-sm flex flex-col gap-gutter-lg"
          >
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="cup-title"
                className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Tournament Name
              </label>
              <input
                id="cup-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={30}
                className="w-full min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Bracket Size
              </span>
              <div className="grid grid-cols-2 gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setSize(4)}
                  aria-pressed={size === 4}
                  className={`min-h-[44px] rounded-full border font-label text-label-md cursor-pointer ${
                    size === 4
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  4 Players (Quick)
                </button>
                <button
                  type="button"
                  onClick={() => setSize(8)}
                  aria-pressed={size === 8}
                  className={`min-h-[44px] rounded-full border font-label text-label-md cursor-pointer ${
                    size === 8
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  8 Players
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Players
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-sm">
                {Array.from({length: size}).map((_, idx) => (
                  <input
                    key={idx}
                    type="text"
                    value={names[idx]}
                    aria-label={`Player ${idx + 1} name`}
                    maxLength={22}
                    onChange={(e) => {
                      const next = [...names];
                      next[idx] = e.target.value;
                      setNames(next);
                    }}
                    className="w-full min-h-[44px] px-gutter-md py-gutter-xs rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:opacity-95 font-label text-label-lg cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                emoji_events
              </span>
              <span>Start Bracket</span>
            </button>
          </form>
        </main>
      ) : (
        <main className="flex flex-col gap-gutter-lg flex-1">
          <div className="flex items-center justify-between gap-gutter-sm">
            <div>
              <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
                {tournament.title}
              </h1>
              <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                {tournament.size}-Player Knockout · Auto-advance
              </span>
            </div>
          </div>

          {tournament.champion && (
            <div className="rounded-lg bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary p-gutter-xl shadow-sm flex items-center justify-between gap-gutter-md">
              <div className="flex items-center gap-gutter-md">
                <span className="material-symbols-outlined text-[32px]" aria-hidden="true">
                  emoji_events
                </span>
                <div className="flex flex-col">
                  <span className="font-label text-label-sm opacity-90">Tournament Champion</span>
                  <span className="font-headline text-headline-md">{tournament.champion}</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onSaveTournament(null)}
                className="min-h-[44px] px-gutter-lg py-gutter-xs rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface font-label text-label-md whitespace-nowrap cursor-pointer"
              >
                Play Again
              </button>
            </div>
          )}

          <div className="flex flex-col gap-gutter-lg">
            {rounds.map((roundNum) => {
              const roundMatches = tournament.matches.filter((m) => m.round === roundNum);
              const roundHeading =
                roundNum === rounds[rounds.length - 1]
                  ? 'Final'
                  : roundNum === rounds[rounds.length - 2]
                    ? 'Semi-Finals'
                    : 'Quarter-Finals';
              return (
                <section key={roundNum} className="flex flex-col gap-gutter-sm">
                  <h2 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface px-gutter-xs">
                    {roundHeading}
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
                    {roundMatches.map((match) => {
                      const ready = Boolean(match.player1 && match.player2 && !match.winner);
                      return (
                        <article
                          key={match.id}
                          className={`rounded-lg border p-gutter-lg flex flex-col gap-gutter-md shadow-sm ${
                            ready
                              ? 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-primary dark:border-dark-primary'
                              : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-gutter-sm">
                            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                              {match.roundLabel}
                            </span>
                            {match.winner && (
                              <span className="font-label text-label-sm text-success">
                                Winner: {match.winner}
                              </span>
                            )}
                          </div>

                          <div className="flex flex-col gap-gutter-xs">
                            <div className="flex items-center justify-between px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container">
                              <span className="font-title text-title-md truncate">
                                {match.player1 || 'TBD'}
                              </span>
                              <span className="font-headline text-title-md text-light-primary dark:text-dark-primary">
                                ✕
                              </span>
                            </div>
                            <div className="flex items-center justify-between px-gutter-md py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container">
                              <span className="font-title text-title-md truncate">
                                {match.player2 || 'TBD'}
                              </span>
                              <span className="font-headline text-title-md text-light-secondary dark:text-dark-secondary">
                                ○
                              </span>
                            </div>
                          </div>

                          {ready && (
                            <button
                              type="button"
                              onClick={() => onPlayMatch(match)}
                              className="w-full min-h-[44px] px-gutter-lg py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md hover:opacity-95 cursor-pointer"
                            >
                              Play Match
                            </button>
                          )}
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        </main>
      )}
    </div>
  );
};
