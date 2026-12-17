import React, {useState} from 'react';
import {GuestProfile, Mark, OnlineRoom} from '../types';

interface OnlineRoomModalProps {
  profile: GuestProfile;
  onClose: () => void;
  onEnterRoom: (roomCode: string) => void;
}

export const OnlineRoomModal: React.FC<OnlineRoomModalProps> = ({
  profile,
  onClose,
  onEnterRoom,
}) => {
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [hostMark, setHostMark] = useState<Mark>('X');
  const [joinCode, setJoinCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/rooms', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          clientId: profile.clientId,
          name: profile.name,
          mark: hostMark,
        }),
      });
      const json = (await res.json()) as {room?: OnlineRoom; error?: string};
      if (!res.ok || !json.room) {
        setError(json.error || 'Could not create room.');
        setLoading(false);
        return;
      }
      onEnterRoom(json.room.code);
    } catch {
      setError('Could not connect to server.');
      setLoading(false);
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = joinCode.replace(/\D/g, '').slice(0, 6);
    if (cleaned.length !== 6) {
      setError('Please enter a valid 6-digit room code.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/rooms/${encodeURIComponent(cleaned)}/join`, {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          clientId: profile.clientId,
          name: profile.name,
        }),
      });
      const json = (await res.json()) as {room?: OnlineRoom; error?: string};
      if (!res.ok || !json.room) {
        setError(json.error || 'Room not found.');
        setLoading(false);
        return;
      }
      onEnterRoom(json.room.code);
    } catch {
      setError('Could not connect to server.');
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-page-margin bg-light-on-surface/40 dark:bg-black/60"
      role="dialog"
      aria-modal="true"
      aria-labelledby="online-modal-title"
    >
      <div className="modal-enter w-full max-w-sm rounded-xl bg-light-surface-container-lowest dark:bg-dark-surface-container-low text-light-on-surface dark:text-dark-on-surface border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl shadow-lg flex flex-col gap-gutter-lg">
        <header className="flex items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <h2 id="online-modal-title" className="font-headline text-headline-md">
              Online Room
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
              Play live with a friend using a 6-digit code. No chat, family-safe.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close online room dialog"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full text-light-on-surface-variant dark:text-dark-on-surface-variant hover:bg-light-surface-container-low dark:hover:bg-dark-surface-container cursor-pointer"
          >
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {/* Segmented Tab */}
        <div
          className="grid grid-cols-2 gap-gutter-xs p-gutter-xs rounded-full bg-light-surface-container dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant"
          role="group"
          aria-label="Online room mode"
        >
          <button
            type="button"
            aria-pressed={tab === 'create'}
            onClick={() => {
              setTab('create');
              setError(null);
            }}
            className={`min-h-[44px] px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer ${
              tab === 'create'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Create Room
          </button>
          <button
            type="button"
            aria-pressed={tab === 'join'}
            onClick={() => {
              setTab('join');
              setError(null);
            }}
            className={`min-h-[44px] px-gutter-md py-gutter-xs rounded-full font-label text-label-md transition-colors duration-state-change cursor-pointer ${
              tab === 'join'
                ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary shadow-sm'
                : 'text-light-on-surface-variant dark:text-dark-on-surface-variant'
            }`}
          >
            Join Code
          </button>
        </div>

        {tab === 'create' ? (
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between gap-gutter-md">
              <span className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant">
                Your mark
              </span>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setHostMark('X')}
                  aria-pressed={hostMark === 'X'}
                  className={`inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-lg py-gutter-xs rounded-full border font-label text-label-md cursor-pointer ${
                    hostMark === 'X'
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  <span aria-hidden="true">✕</span>
                  <span>First</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHostMark('O')}
                  aria-pressed={hostMark === 'O'}
                  className={`inline-flex items-center gap-gutter-xs min-h-[44px] px-gutter-lg py-gutter-xs rounded-full border font-label text-label-md cursor-pointer ${
                    hostMark === 'O'
                      ? 'bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary border-light-primary dark:border-dark-primary'
                      : 'bg-light-surface-container-low dark:bg-dark-surface-container border-light-outline-variant dark:border-dark-outline-variant'
                  }`}
                >
                  <span
                    className={hostMark === 'O' ? '' : 'text-light-secondary dark:text-dark-secondary'}
                    aria-hidden="true"
                  >
                    ○
                  </span>
                  <span>Second</span>
                </button>
              </div>
            </div>

            {error && (
              <p className="font-label text-label-sm text-light-error dark:text-dark-error">{error}</p>
            )}

            <button
              type="button"
              disabled={loading}
              onClick={handleCreate}
              className="w-full min-h-[48px] px-gutter-xl py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Creating room…' : 'Generate 6-Digit Code'}
            </button>
          </div>
        ) : (
          <form onSubmit={handleJoin} className="flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <label
                htmlFor="room-code-input"
                className="font-label text-label-md text-light-on-surface-variant dark:text-dark-on-surface-variant"
              >
                Enter 6-digit code
              </label>
              <input
                id="room-code-input"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="482910"
                className="w-full min-h-[48px] px-gutter-lg py-gutter-sm rounded-md bg-light-surface-container-low dark:bg-dark-surface-container border border-light-outline-variant dark:border-dark-outline-variant text-center font-mono text-mono-lg tracking-widest text-light-on-surface dark:text-dark-on-surface focus:outline-none focus:ring-2 focus:ring-light-primary dark:focus:ring-dark-primary"
              />
            </div>

            {error && (
              <p className="font-label text-label-sm text-light-error dark:text-dark-error">{error}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] px-gutter-xl py-gutter-sm rounded-full bg-light-primary dark:bg-dark-primary text-light-on-primary dark:text-dark-on-primary font-label text-label-lg hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              {loading ? 'Joining…' : 'Join Room'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
