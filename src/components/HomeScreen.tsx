import React from 'react';
import {Difficulty, GuestProfile, Mark} from '../types';

interface HomeScreenProps {
  profile: GuestProfile;
  difficulty: Difficulty;
  humanMark: Mark;
  onChangeDifficulty: (diff: Difficulty) => void;
  onChangeMark: (mark: Mark) => void;
  onStartAi: () => void;
  onStartTwoPlayer: () => void;
  onOpenOnline: () => void;
  onOpenTournaments: () => void;
  onOpenLeaderboard: () => void;
  onOpenProfile: () => void;
  onOpenThemeShop: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  profile,
  difficulty,
  humanMark,
  onChangeDifficulty,
  onChangeMark,
  onStartAi,
  onStartTwoPlayer,
  onOpenOnline,
  onOpenTournaments,
  onOpenLeaderboard,
  onOpenProfile,
  onOpenThemeShop,
}) => {
  const difficulties: {id: Difficulty; label: string}[] = [
    {id: 'easy', label: 'Easy'},
    {id: 'medium', label: 'Medium'},
    {id: 'hard', label: 'Hard'},
  ];

  return (
    <div className="min-h-screen flex flex-col justify-between max-w-2xl mx-auto px-page-margin py-gutter-xl gap-gutter-xl">
      {/* Header */}
      <header className="flex items-center justify-between gap-gutter-md">
        <div className="flex items-center gap-gutter-md">
          <div
            className="w-11 h-11 rounded-md bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shadow-sm shrink-0"
            aria-hidden="true"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="M5 5L11 11M11 5L5 11"
                stroke="currentColor"
                strokeWidth="2.75"
                strokeLinecap="round"
              />
              <circle cx="16.5" cy="16.5" r="3.5" stroke="#FFB3B6" strokeWidth="2.75" />
            </svg>
          </div>
          <div className="flex flex-col">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface leading-none">
              QuickTac
            </h1>
            <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Play in under 5 seconds
            </span>
          </div>
        </div>

        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={onOpenProfile}
            className="hidden sm:inline-flex items-center px-gutter-md py-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant font-label text-label-sm hover:bg-light-surface-container-high dark:hover:bg-dark-surface-container-high transition-colors duration-state-change whitespace-nowrap"
          >
            Guest: {profile.name}
          </button>
          <button
            type="button"
            onClick={onOpenProfile}
            aria-label="Guest profile and stats"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface dark:focus-visible:ring-offset-dark-surface transition-transform duration-tile-tap ease-tile-tap"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              person
            </span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex flex-col gap-gutter-xl flex-1">
        {/* Primary Card: Play vs Computer */}
        <article className="w-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl shadow-sm flex flex-col gap-gutter-lg">
          <header className="flex items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-headline text-headline-md text-light-on-surface dark:text-dark-on-surface text-balance">
                Play vs Computer
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
                Pick a difficulty and tap to start. Works offline, no sign-up needed.
              </p>
            </div>
            <span
              className="material-symbols-outlined text-[28px] text-light-primary dark:text-dark-primary shrink-0"
              aria-hidden="true"
            >
              smart_toy
            </span>
          </header>

          {/* Difficulty Selector */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Difficulty
            </span>
            <div className="grid grid-cols-3 gap-gutter-sm" role="group" aria-label="Select AI difficulty">
              {difficulties.map((d) => {
                const active = difficulty === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChangeDifficulty(d.id)}
                    className={`inline-flex items-center justify-center min-h-[44px] px-gutter-md py-gutter-sm rounded-full border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change whitespace-nowrap ${
                      active
                        ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                        : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                    }`}
                  >
                    <span className="font-label text-label-md">{d.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mark Selector */}
          <div className="flex items-center justify-between gap-gutter-md pt-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Your mark
            </span>
            <div className="flex items-center gap-gutter-sm" role="group" aria-label="Choose X or O">
              <button
                type="button"
                aria-pressed={humanMark === 'X'}
                onClick={() => onChangeMark('X')}
                className={`inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-lg py-gutter-xs rounded-full border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap ${
                  humanMark === 'X'
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                }`}
              >
                <span className="font-headline text-title-md" aria-hidden="true">
                  ✕
                </span>
                <span className="font-label text-label-md">First</span>
              </button>
              <button
                type="button"
                aria-pressed={humanMark === 'O'}
                onClick={() => onChangeMark('O')}
                className={`inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-lg py-gutter-xs rounded-full border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap ${
                  humanMark === 'O'
                    ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                    : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
                }`}
              >
                <span
                  className={`font-headline text-title-md ${
                    humanMark === 'O'
                      ? 'text-light-on-primary dark:text-dark-on-primary'
                      : 'text-light-secondary dark:text-dark-secondary'
                  }`}
                  aria-hidden="true"
                >
                  ○
                </span>
                <span className="font-label text-label-md">Second</span>
              </button>
            </div>
          </div>

          <footer className="pt-gutter-xs">
            <button
              type="button"
              onClick={onStartAi}
              className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[52px] px-gutter-xl py-gutter-md rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm hover:bg-light-primary-container dark:hover:opacity-95 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 focus-visible:ring-offset-light-surface dark:focus-visible:ring-offset-dark-surface transition-transform duration-tile-tap ease-tile-tap cursor-pointer"
            >
              <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                play_arrow
              </span>
              <span className="font-label text-label-lg">Start Match vs AI</span>
            </button>
          </footer>
        </article>

        {/* Secondary Modes Grid */}
        <section className="flex flex-col gap-gutter-md" aria-labelledby="more-modes-heading">
          <h2
            id="more-modes-heading"
            className="font-title text-title-lg text-light-on-surface dark:text-dark-on-surface px-gutter-xs"
          >
            Play with friends &amp; compete
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md items-stretch">
            <button
              type="button"
              onClick={onStartTwoPlayer}
              className="text-left h-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm hover:border-light-primary dark:hover:border-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change flex flex-col justify-between gap-gutter-sm cursor-pointer"
            >
              <header className="w-full flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span
                    className="material-symbols-outlined text-[22px] text-light-primary dark:text-dark-primary"
                    aria-hidden="true"
                  >
                    group
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Two Players
                  </h3>
                </div>
                <span
                  className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant text-[20px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </header>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Pass and play together on this device.
              </p>
            </button>

            <button
              type="button"
              onClick={onOpenOnline}
              className="text-left h-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm hover:border-light-primary dark:hover:border-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change flex flex-col justify-between gap-gutter-sm cursor-pointer"
            >
              <header className="w-full flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span
                    className="material-symbols-outlined text-[22px] text-light-secondary dark:text-dark-secondary"
                    aria-hidden="true"
                  >
                    link
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Online Room
                  </h3>
                </div>
                <span
                  className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant text-[20px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </header>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Create a 6-digit code and invite a friend.
              </p>
            </button>

            <button
              type="button"
              onClick={onOpenTournaments}
              className="text-left h-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm hover:border-light-primary dark:hover:border-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change flex flex-col justify-between gap-gutter-sm cursor-pointer"
            >
              <header className="w-full flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span
                    className="material-symbols-outlined text-[22px] text-light-tertiary dark:text-dark-tertiary"
                    aria-hidden="true"
                  >
                    account_tree
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Tournaments
                  </h3>
                </div>
                <span
                  className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant text-[20px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </header>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Run quick friend brackets with auto-advance.
              </p>
            </button>

            <button
              type="button"
              onClick={onOpenLeaderboard}
              className="text-left h-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-lg shadow-sm hover:border-light-primary dark:hover:border-dark-primary hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change flex flex-col justify-between gap-gutter-sm cursor-pointer"
            >
              <header className="w-full flex items-center justify-between gap-gutter-sm">
                <div className="flex items-center gap-gutter-sm">
                  <span
                    className="material-symbols-outlined text-[22px] text-light-primary dark:text-dark-primary"
                    aria-hidden="true"
                  >
                    leaderboard
                  </span>
                  <h3 className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
                    Leaderboards
                  </h3>
                </div>
                <span
                  className="material-symbols-outlined text-light-on-surface-variant dark:text-dark-on-surface-variant text-[20px]"
                  aria-hidden="true"
                >
                  arrow_forward
                </span>
              </header>
              <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Weekly and all-time global &amp; friend ranks.
              </p>
            </button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
        <div className="flex items-center gap-gutter-xs text-light-on-surface-variant dark:text-dark-on-surface-variant">
          <span className="material-symbols-outlined text-[18px] text-success" aria-hidden="true">
            verified_user
          </span>
          <span className="font-label text-label-sm">Family-safe · No chat · No ads</span>
        </div>

        <button
          type="button"
          onClick={onOpenThemeShop}
          className="inline-flex items-center justify-center gap-gutter-xs min-h-[44px] px-gutter-lg py-gutter-xs rounded-full bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change ease-state-change whitespace-nowrap cursor-pointer"
        >
          <span
            className="material-symbols-outlined text-[18px] text-light-secondary dark:text-dark-secondary"
            aria-hidden="true"
          >
            palette
          </span>
          <span className="font-label text-label-md">Theme Shop</span>
        </button>
      </footer>
    </div>
  );
};
