import React from 'react';
import {ThemeId} from '../types';
import {THEMES} from '../utils/storage';

interface ThemeShopModalProps {
  selectedThemeId: ThemeId;
  onSelectTheme: (themeId: ThemeId) => void;
  onClose: () => void;
}

export const ThemeShopModal: React.FC<ThemeShopModalProps> = ({
  selectedThemeId,
  onSelectTheme,
  onClose,
}) => {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-page-margin bg-light-on-surface/40 dark:bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="theme-shop-title"
    >
      <div className="modal-enter w-full max-w-md rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl shadow-lg flex flex-col gap-gutter-lg">
        <header className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 id="theme-shop-title" className="font-headline text-headline-md">
              Theme Shop
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Pick a board style and X / O palette. All themes are free for guests.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close theme shop"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        <div className="flex flex-col gap-gutter-sm">
          {THEMES.map((theme) => {
            const active = theme.id === selectedThemeId;
            return (
              <button
                key={theme.id}
                type="button"
                onClick={() => onSelectTheme(theme.id)}
                aria-pressed={active}
                className={`text-left w-full rounded-lg p-gutter-md border flex items-center justify-between gap-gutter-md transition-colors duration-state-change cursor-pointer ${
                  active
                    ? 'border-2 border-light-primary dark:border-dark-primary bg-light-surface-container-low dark:bg-dark-surface-container'
                    : 'border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-low hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container'
                }`}
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <div
                    className="w-12 h-12 rounded-md border border-light-outline-variant dark:border-dark-outline-variant flex items-center justify-center gap-1 shrink-0"
                    style={{backgroundColor: theme.previewBg}}
                    aria-hidden="true"
                  >
                    <span className="font-headline text-title-md" style={{color: theme.previewX}}>
                      ✕
                    </span>
                    <span className="font-headline text-title-md" style={{color: theme.previewO}}>
                      ○
                    </span>
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="font-title text-title-md truncate">{theme.name}</span>
                    <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                      {theme.description}
                    </span>
                  </div>
                </div>

                {active && (
                  <span
                    className="material-symbols-outlined text-[22px] text-light-primary dark:text-dark-primary shrink-0"
                    aria-hidden="true"
                  >
                    check_circle
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <footer className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] px-gutter-xl py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg cursor-pointer"
          >
            Done
          </button>
        </footer>
      </div>
    </div>
  );
};
