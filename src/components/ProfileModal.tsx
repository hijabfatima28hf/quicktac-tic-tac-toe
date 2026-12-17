import React, {useState} from 'react';
import {GuestProfile} from '../types';
import {generateSafeHandle} from '../utils/storage';

interface ProfileModalProps {
  profile: GuestProfile;
  onUpdateName: (name: string) => void;
  onClose: () => void;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
  profile,
  onUpdateName,
  onClose,
}) => {
  const [nameInput, setNameInput] = useState(profile.name);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nameInput.trim().slice(0, 24);
    if (cleaned) {
      onUpdateName(cleaned);
    }
    onClose();
  };

  const totalGames = profile.wins + profile.draws + profile.losses;
  const winRate = totalGames > 0 ? Math.round((profile.wins / totalGames) * 100) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-page-margin bg-light-on-surface/40 dark:bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="profile-modal-title"
    >
      <div className="modal-enter w-full max-w-sm rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl shadow-lg flex flex-col gap-gutter-lg">
        <header className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 id="profile-modal-title" className="font-headline text-headline-md">
              Guest Profile
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Invite code: <span className="font-mono">{profile.inviteCode}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close profile dialog"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {/* Stats Summary */}
        <div className="grid grid-cols-3 gap-gutter-sm">
          <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-md flex flex-col items-center">
            <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
              {profile.rating.toLocaleString()}
            </span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Rating
            </span>
          </div>
          <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-md flex flex-col items-center">
            <span className="font-mono text-mono-md tabular-nums">{winRate}%</span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Win Rate
            </span>
          </div>
          <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container p-gutter-md flex flex-col items-center">
            <span className="font-mono text-mono-md tabular-nums">{profile.bestStreak}</span>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Best Streak
            </span>
          </div>
        </div>

        <div className="text-center font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
          Career Record: {profile.wins}W · {profile.draws}D · {profile.losses}L
        </div>

        {/* Handle Form */}
        <form onSubmit={handleSave} className="flex flex-col gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <label
                htmlFor="guest-handle-input"
                className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Display handle
              </label>
              <button
                type="button"
                onClick={() => setNameInput(generateSafeHandle())}
                className="font-label text-label-sm text-light-primary dark:text-dark-primary hover:underline cursor-pointer"
              >
                Randomize
              </button>
            </div>
            <input
              id="guest-handle-input"
              type="text"
              maxLength={24}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
            />
          </div>

          <footer className="flex justify-end gap-gutter-sm">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-gutter-lg py-gutter-xs rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-gutter-xl py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer"
            >
              Save
            </button>
          </footer>
        </form>
      </div>
    </div>
  );
};
