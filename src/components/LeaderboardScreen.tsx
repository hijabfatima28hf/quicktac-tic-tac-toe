import React, {useCallback, useEffect, useState} from 'react';
import {GuestProfile, LeaderboardPayload} from '../types';

interface LeaderboardScreenProps {
  profile: GuestProfile;
  onBack: () => void;
}

const FALLBACK_DATA: Record<'global' | 'friends', Record<'weekly' | 'all', LeaderboardPayload>> = {
  global: {
    weekly: {
      note: 'Resets Sunday 00:00',
      me: {id: 'local', name: 'QuietOtter42', inviteCode: 'QT-4200', rank: '#42', rating: 1240, record: '18W · 7D · 5L'},
      rows: [
        {id: '1', rank: 1, name: 'BriskFalcon19', record: '41W · 6D · 2L', rating: 1685},
        {id: '2', rank: 2, name: 'CalmPanda88', record: '37W · 9D · 4L', rating: 1610},
        {id: '3', rank: 3, name: 'SwiftLynx04', record: '34W · 8D · 6L', rating: 1558},
        {id: '4', rank: 4, name: 'BrightFox31', record: '29W · 11D · 7L', rating: 1492},
        {id: '5', rank: 5, name: 'GentleSeal62', record: '27W · 5D · 8L', rating: 1460},
        {id: '6', rank: 6, name: 'CleverWren15', record: '25W · 9D · 9L', rating: 1418},
        {id: '7', rank: 7, name: 'SteadyKoala73', record: '22W · 10D · 8L', rating: 1384},
      ],
    },
    all: {
      note: 'All-time online standings',
      me: {id: 'local', name: 'QuietOtter42', inviteCode: 'QT-4200', rank: '#128', rating: 1315, record: '94W · 31D · 28L'},
      rows: [
        {id: '1', rank: 1, name: 'NorthStar09', record: '312W · 44D · 19L', rating: 1940},
        {id: '2', rank: 2, name: 'BriskFalcon19', record: '284W · 51D · 27L', rating: 1895},
        {id: '3', rank: 3, name: 'MellowBadger50', record: '261W · 39D · 33L', rating: 1842},
        {id: '4', rank: 4, name: 'CalmPanda88', record: '240W · 48D · 41L', rating: 1790},
        {id: '5', rank: 5, name: 'SunnyFinch22', record: '218W · 62D · 38L', rating: 1745},
        {id: '6', rank: 6, name: 'SwiftLynx04', record: '195W · 40D · 45L', rating: 1712},
        {id: '7', rank: 7, name: 'KindHeron11', record: '182W · 55D · 49L', rating: 1688},
      ],
    },
  },
  friends: {
    weekly: {
      note: 'Resets Sunday 00:00',
      me: {id: 'local', name: 'QuietOtter42', inviteCode: 'QT-4200', rank: '#3', rating: 1240, record: '18W · 7D · 5L'},
      rows: [
        {id: '1', rank: 1, name: 'SunnyFinch22', record: '24W · 5D · 4L', rating: 1390},
        {id: '2', rank: 2, name: 'BrightFox31', record: '21W · 6D · 6L', rating: 1312},
        {id: '3', rank: 3, name: 'QuietOtter42', record: '18W · 7D · 5L', rating: 1240, isMe: true},
        {id: '4', rank: 4, name: 'HappyTurtle08', record: '14W · 9D · 9L', rating: 1185},
        {id: '5', rank: 5, name: 'CrispMaple64', record: '11W · 4D · 10L', rating: 1120},
      ],
    },
    all: {
      note: 'All-time friend group',
      me: {id: 'local', name: 'QuietOtter42', inviteCode: 'QT-4200', rank: '#2', rating: 1315, record: '94W · 31D · 28L'},
      rows: [
        {id: '1', rank: 1, name: 'SunnyFinch22', record: '218W · 62D · 38L', rating: 1745},
        {id: '2', rank: 2, name: 'QuietOtter42', record: '94W · 31D · 28L', rating: 1315, isMe: true},
        {id: '3', rank: 3, name: 'BrightFox31', record: '87W · 29D · 34L', rating: 1290},
        {id: '4', rank: 4, name: 'HappyTurtle08', record: '63W · 22D · 41L', rating: 1198},
        {id: '5', rank: 5, name: 'CrispMaple64', record: '48W · 18D · 37L', rating: 1142},
      ],
    },
  },
};

export const LeaderboardScreen: React.FC<LeaderboardScreenProps> = ({profile, onBack}) => {
  const [scope, setScope] = useState<'global' | 'friends'>('global');
  const [period, setPeriod] = useState<'weekly' | 'all'>('weekly');
  const [data, setData] = useState<LeaderboardPayload>(FALLBACK_DATA.global.weekly);
  const [showAddFriend, setShowAddFriend] = useState(false);
  const [friendInput, setFriendInput] = useState('');
  const [friendStatus, setFriendStatus] = useState<{type: 'ok' | 'err'; text: string} | null>(null);
  const [copiedInvite, setCopiedInvite] = useState(false);

  const loadStandings = useCallback(async () => {
    try {
      const qs = new URLSearchParams({
        clientId: profile.clientId,
        name: profile.name,
        scope,
        period,
      });
      const res = await fetch(`/api/leaderboard?${qs.toString()}`);
      if (!res.ok) throw new Error('Network error');
      const json = (await res.json()) as LeaderboardPayload;
      setData(json);
    } catch {
      const fb = FALLBACK_DATA[scope][period];
      setData({
        ...fb,
        me: {
          ...fb.me,
          name: profile.name,
          inviteCode: profile.inviteCode,
          rating: profile.rating,
          record: `${profile.wins}W · ${profile.draws}D · ${profile.losses}L`,
        },
      });
    }
  }, [period, profile.clientId, profile.draws, profile.inviteCode, profile.losses, profile.name, profile.rating, profile.wins, scope]);

  useEffect(() => {
    loadStandings();
  }, [loadStandings]);

  const handleAddFriend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!friendInput.trim()) return;
    setFriendStatus(null);
    try {
      const res = await fetch('/api/leaderboard/friends', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          clientId: profile.clientId,
          name: profile.name,
          inviteCode: friendInput.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFriendStatus({type: 'err', text: json.error || 'Could not add friend.'});
        return;
      }
      setFriendStatus({type: 'ok', text: `Added ${json.added.name} (${json.added.inviteCode})!`});
      setFriendInput('');
      setScope('friends');
      loadStandings();
    } catch {
      setFriendStatus({type: 'err', text: 'Offline — connect to add friends by code.'});
    }
  };

  const handleCopyInvite = async () => {
    try {
      await navigator.clipboard.writeText(data.me.inviteCode || profile.inviteCode);
      setCopiedInvite(true);
      window.setTimeout(() => setCopiedInvite(false), 1800);
    } catch {
      // ignore
    }
  };

  const rankCircleClasses = (rank: number) => {
    if (rank === 1) return 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary';
    if (rank === 2) return 'bg-light-secondary dark:bg-dark-secondary text-light-on-secondary dark:text-dark-on-secondary';
    if (rank === 3) return 'bg-light-tertiary dark:bg-dark-tertiary text-light-on-tertiary dark:text-dark-on-tertiary';
    return 'bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface-variant dark:text-dark-on-surface-variant';
  };

  return (
    <div className="min-h-screen flex flex-col max-w-xl mx-auto px-page-margin py-gutter-xl gap-gutter-lg">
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
          <span className="font-label text-label-lg">Menu</span>
        </button>

        <div className="inline-flex items-center gap-gutter-xs px-gutter-lg py-gutter-sm rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface">
          <span
            className="material-symbols-outlined text-[18px] text-light-primary dark:text-dark-primary"
            aria-hidden="true"
          >
            leaderboard
          </span>
          <span className="font-label text-label-md">Leaderboards</span>
        </div>

        <button
          type="button"
          onClick={() => {
            setFriendStatus(null);
            setShowAddFriend(true);
          }}
          aria-label="Add friend by invite code"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container-high active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-transform duration-tile-tap ease-tile-tap cursor-pointer"
        >
          <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
            person_add
          </span>
        </button>
      </header>

      {/* Main Content */}
      <main className="flex flex-col gap-gutter-lg flex-1">
        {/* Title & Segmented Toggles */}
        <section className="flex flex-col gap-gutter-md" aria-label="Leaderboard filters">
          <div className="flex items-center justify-between gap-gutter-sm">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface dark:text-dark-on-surface">
              Rankings
            </h1>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {data.note}
            </span>
          </div>

          {/* Scope Segmented Control */}
          <div
            className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
            role="group"
            aria-label="Leaderboard scope"
          >
            <button
              type="button"
              aria-pressed={scope === 'global'}
              onClick={() => setScope('global')}
              className={`min-h-[44px] px-gutter-lg py-gutter-xs rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                scope === 'global'
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                  : 'bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="font-label text-label-lg">Global</span>
            </button>
            <button
              type="button"
              aria-pressed={scope === 'friends'}
              onClick={() => setScope('friends')}
              className={`min-h-[44px] px-gutter-lg py-gutter-xs rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                scope === 'friends'
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                  : 'bg-transparent text-light-on-surface-variant dark:text-dark-on-surface-variant hover:text-light-on-surface dark:hover:text-dark-on-surface'
              }`}
            >
              <span className="font-label text-label-lg">Friends</span>
            </button>
          </div>

          {/* Period Filter Chips */}
          <div className="flex items-center gap-gutter-sm" role="group" aria-label="Time period">
            <button
              type="button"
              aria-pressed={period === 'weekly'}
              onClick={() => setPeriod('weekly')}
              className={`inline-flex items-center justify-center min-h-[44px] px-gutter-lg py-gutter-xs rounded-full border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                period === 'weekly'
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
              }`}
            >
              <span className="font-label text-label-md">Weekly</span>
            </button>

            <button
              type="button"
              aria-pressed={period === 'all'}
              onClick={() => setPeriod('all')}
              className={`inline-flex items-center justify-center min-h-[44px] px-gutter-lg py-gutter-xs rounded-full border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary dark:focus-visible:ring-dark-primary focus-visible:ring-offset-2 transition-colors duration-state-change whitespace-nowrap cursor-pointer ${
                period === 'all'
                  ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                  : 'bg-light-surface-container-low dark:bg-dark-surface-container text-light-on-surface dark:text-dark-on-surface border-light-outline-variant dark:border-dark-outline-variant hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high'
              }`}
            >
              <span className="font-label text-label-md">All-time</span>
            </button>
          </div>
        </section>

        {/* Pinned Player Row (Own Rank) */}
        <section aria-label="Your current ranking">
          <article className="w-full rounded-lg bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-2 border-light-primary dark:border-dark-primary p-gutter-lg shadow-sm flex items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-md min-w-0">
              <div className="w-11 h-11 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary flex items-center justify-center shrink-0">
                <span className="font-mono text-mono-md tabular-nums">{data.me.rank}</span>
              </div>
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-gutter-xs">
                  <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                    {data.me.name}
                  </span>
                  <span className="px-gutter-sm py-0.5 rounded-full bg-light-surface-container dark:bg-dark-surface-container text-light-primary dark:text-dark-primary font-label text-label-sm">
                    You
                  </span>
                </div>
                <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                  {data.me.record}
                </span>
              </div>
            </div>

            <div className="flex flex-col items-end shrink-0">
              <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary tabular-nums">
                {data.me.rating.toLocaleString()}
              </span>
              <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Rating
              </span>
            </div>
          </article>
        </section>

        {/* Ranked List */}
        <section className="flex flex-col gap-gutter-sm" aria-labelledby="standings-heading">
          <div className="flex items-center justify-between px-gutter-xs">
            <h2 id="standings-heading" className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface">
              Top Players
            </h2>
            <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Anonymized · Family-safe
            </span>
          </div>

          <ol className="flex flex-col gap-gutter-sm" aria-live="polite">
            {data.rows.map((row) => (
              <li
                key={row.id}
                className={`rounded-lg border px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md shadow-sm ${
                  row.isMe
                    ? 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-primary dark:border-dark-primary'
                    : 'bg-light-surface-container-lowest dark:bg-dark-surface-container-low border-light-outline-variant dark:border-dark-outline-variant'
                }`}
              >
                <div className="flex items-center gap-gutter-md min-w-0">
                  <span
                    className={`w-9 h-9 rounded-full ${rankCircleClasses(
                      row.rank
                    )} flex items-center justify-center font-mono text-mono-md tabular-nums shrink-0`}
                  >
                    {row.rank}
                  </span>
                  <div className="flex flex-col min-w-0">
                    <div className="flex items-center gap-gutter-xs">
                      <span className="font-title text-title-md text-light-on-surface dark:text-dark-on-surface truncate">
                        {row.name}
                      </span>
                      {row.isMe && (
                        <span className="px-gutter-sm py-0.5 rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-sm">
                          You
                        </span>
                      )}
                    </div>
                    <span className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant tabular-nums">
                      {row.record}
                    </span>
                  </div>
                </div>
                <span className="font-mono text-mono-md text-light-on-surface dark:text-dark-on-surface tabular-nums shrink-0">
                  {row.rating.toLocaleString()}
                </span>
              </li>
            ))}
          </ol>
        </section>
      </main>

      {/* Footer */}
      <footer className="flex items-center justify-center pt-gutter-md border-t border-light-outline-variant dark:border-dark-outline-variant">
        <p className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant text-center text-balance">
          Online &amp; Tournament matches count toward leaderboard rating.
        </p>
      </footer>

      {/* Add Friend Modal */}
      {showAddFriend && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-page-margin bg-light-on-surface/40 dark:bg-black/60"
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-friend-title"
        >
          <div className="modal-enter w-full max-w-sm rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl shadow-lg flex flex-col gap-gutter-lg">
            <header className="flex items-start justify-between gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <h2 id="add-friend-title" className="font-headline text-headline-md">
                  Add Friend
                </h2>
                <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Compare weekly and all-time scores with friends using their invite code.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddFriend(false)}
                aria-label="Close dialog"
                className="inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
                  close
                </span>
              </button>
            </header>

            <div className="rounded-lg bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant p-gutter-md flex items-center justify-between gap-gutter-sm">
              <div className="flex flex-col">
                <span className="font-label text-label-sm text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  Your invite code
                </span>
                <span className="font-mono text-mono-md text-light-primary dark:text-dark-primary">
                  {data.me.inviteCode || profile.inviteCode}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyInvite}
                className="inline-flex items-center gap-gutter-xs min-h-[40px] px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-lowest dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-sm hover:bg-light-surface-container dark:hover:bg-dark-surface-container-high cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  {copiedInvite ? 'check' : 'content_copy'}
                </span>
                <span>{copiedInvite ? 'Copied' : 'Copy'}</span>
              </button>
            </div>

            <form onSubmit={handleAddFriend} className="flex flex-col gap-gutter-md">
              <div className="flex flex-col gap-gutter-xs">
                <label
                  htmlFor="friend-code-input"
                  className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
                >
                  Friend code or handle (try QT-1942)
                </label>
                <input
                  id="friend-code-input"
                  type="text"
                  value={friendInput}
                  onChange={(e) => setFriendInput(e.target.value)}
                  placeholder="e.g. QT-1942 or BriskFalcon19"
                  className="w-full min-h-[44px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-light-on-surface dark:text-dark-on-surface font-body text-body-md focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
                />
              </div>

              {friendStatus && (
                <p
                  className={`font-label text-label-sm ${
                    friendStatus.type === 'ok'
                      ? 'text-success'
                      : 'text-light-error dark:text-dark-error'
                  }`}
                >
                  {friendStatus.text}
                </p>
              )}

              <footer className="flex justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setShowAddFriend(false)}
                  className="min-h-[44px] px-gutter-lg py-gutter-xs rounded-full border border-light-outline-variant dark:border-dark-outline-variant font-label text-label-md cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-gutter-xl py-gutter-xs rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-md cursor-pointer"
                >
                  Add Friend
                </button>
              </footer>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
