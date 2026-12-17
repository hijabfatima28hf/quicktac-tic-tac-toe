import {GuestProfile, ThemeId, ThemeOption, TournamentState} from '../types';

const PROFILE_KEY = 'quicktac_profile_v1';
const TOURNAMENT_KEY = 'quicktac_tournament_v1';

export const THEMES: ThemeOption[] = [
  {
    id: 'classic-light',
    name: 'Classic Studio',
    description: 'Crisp lavender-white paper with cobalt X and crimson O.',
    isDark: false,
    previewBg: '#FAF8FF',
    previewX: '#0037B0',
    previewO: '#BA0035',
    xColorClass: 'text-light-primary dark:text-dark-primary',
    oColorClass: 'text-light-secondary dark:text-dark-secondary',
  },
  {
    id: 'midnight-dark',
    name: 'Midnight Slate',
    description: 'Low-glare dark arena with soft periwinkle X and rose O.',
    isDark: true,
    previewBg: '#11131B',
    previewX: '#B7C4FF',
    previewO: '#FFB3B6',
    xColorClass: 'text-light-primary dark:text-dark-primary',
    oColorClass: 'text-light-secondary dark:text-dark-secondary',
  },
  {
    id: 'emerald-club',
    name: 'Clubhouse Emerald',
    description: 'Fresh light board with tournament green X and amber O.',
    isDark: false,
    previewBg: '#F6FAF7',
    previewX: '#15803D',
    previewO: '#B45309',
    xColorClass: 'text-success',
    oColorClass: 'text-warning',
  },
  {
    id: 'sunset-amber',
    name: 'Warm Terracotta',
    description: 'Deep burnt-sienna X paired with bright cobalt O.',
    isDark: false,
    previewBg: '#FAF8FF',
    previewX: '#7F2500',
    previewO: '#1D4ED8',
    xColorClass: 'text-light-tertiary',
    oColorClass: 'text-light-primary-container',
  },
];

export function getThemeOption(id: ThemeId): ThemeOption {
  return THEMES.find((t) => t.id === id) ?? THEMES[0];
}

export function applyThemeToDocument(themeId: ThemeId) {
  if (typeof document === 'undefined') return;
  const theme = getThemeOption(themeId);
  if (theme.isDark) {
    document.documentElement.classList.add('dark');
  } else {
    document.documentElement.classList.remove('dark');
  }
}

const ADJECTIVES = ['Quiet', 'Brisk', 'Sunny', 'Clever', 'Gentle', 'Swift', 'Calm', 'Steady', 'Bright'];
const ANIMALS = ['Otter', 'Falcon', 'Fox', 'Panda', 'Lynx', 'Wren', 'Koala', 'Finch', 'Turtle'];

export function generateSafeHandle(): string {
  const adj = ADJECTIVES[Math.floor(Math.random() * ADJECTIVES.length)];
  const ani = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
  const num = Math.floor(10 + Math.random() * 89);
  return `${adj}${ani}${num}`;
}

function createDefaultProfile(): GuestProfile {
  const randomDigits = Math.floor(1000 + Math.random() * 9000);
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `qt-${crypto.randomUUID().slice(0, 8)}`
      : `qt-${Date.now().toString(36)}`;
  return {
    clientId: id,
    name: 'QuietOtter42',
    inviteCode: `QT-${randomDigits}`,
    wins: 18,
    draws: 7,
    losses: 5,
    rating: 1240,
    streak: 2,
    bestStreak: 6,
    soundEnabled: false,
    themeId: 'classic-light',
  };
}

export function loadProfile(): GuestProfile {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) {
      const created = createDefaultProfile();
      saveProfile(created);
      return created;
    }
    const parsed = JSON.parse(raw) as Partial<GuestProfile>;
    const fallback = createDefaultProfile();
    return {
      ...fallback,
      ...parsed,
    };
  } catch {
    return createDefaultProfile();
  }
}

export function saveProfile(profile: GuestProfile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // ignore storage errors
  }
}

export function loadTournament(): TournamentState | null {
  try {
    const raw = localStorage.getItem(TOURNAMENT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as TournamentState;
  } catch {
    return null;
  }
}

export function saveTournament(state: TournamentState | null) {
  try {
    if (!state) {
      localStorage.removeItem(TOURNAMENT_KEY);
    } else {
      localStorage.setItem(TOURNAMENT_KEY, JSON.stringify(state));
    }
  } catch {
    // ignore
  }
}
