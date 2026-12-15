import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

const GOOGLE_ACCOUNTS = [
  { name: 'Alex Mercer', email: 'alex.mercer@gmail.com' },
  { name: 'Studio Director', email: 'director@anajak.dev' },
];

export function GoogleSignInModal({ open, onClose, onSelectAccount }) {
  if (!open) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Choose a Google account"
      className="fixed inset-0 z-[220] bg-black/80 backdrop-blur-md grid place-items-center p-6"
    >
      <div className="w-full max-w-md glass-card p-6 border-[#c8a45d]/30 shadow-2xl pop-open">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2.5">
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.9C6.2 7.2 8.9 5 12 5z"
              />
              <path
                fill="#4285F4"
                d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
              />
              <path
                fill="#FBBC05"
                d="M5.3 14.7c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 6.8C.6 8.8 0 11 0 12.2s.6 3.5 1.6 5.4l3.7-2.9z"
              />
              <path
                fill="#34A853"
                d="M12 23.4c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.9C3.5 20.8 7.4 23.4 12 23.4z"
              />
            </svg>
            <h2 className="font-display text-lg font-semibold">Sign in with Google</h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn-obsidian w-8 h-8 p-0"
          >
            <X size={15} />
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {GOOGLE_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              onClick={() => onSelectAccount(acc)}
              className="w-full text-left p-3.5 rounded-2xl bg-[#15151b] hover:bg-[#1b1b23] border border-white/10 hover:border-[#c8a45d]/40 hover:scale-[1.01] transition-all flex items-center gap-3 cursor-pointer"
            >
              <span className="w-9 h-9 rounded-full bg-[#c8a45d] text-[#070709] font-bold text-xs grid place-items-center shrink-0">
                {acc.name
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)}
              </span>
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#f2f0eb]">{acc.name}</div>
                <div className="text-xs text-[#a29e95] truncate">{acc.email}</div>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body,
  );
}
