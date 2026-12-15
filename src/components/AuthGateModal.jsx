import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Lock, X, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GoogleSignInModal } from './GoogleSignInModal';

export function AuthGateModal({ open, onClose, actionLabel = 'generate content' }) {
  const { loginWithGoogle } = useAuth();
  const [googlePickerOpen, setGooglePickerOpen] = useState(false);

  if (!open && !googlePickerOpen) return null;

  return createPortal(
    <>
      {open && !googlePickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sign in required"
          className="fixed inset-0 z-[200] bg-black/80 backdrop-blur-md grid place-items-center p-6"
        >
          <div className="w-full max-w-md glass-card p-7 border-[#c8a45d]/30 shadow-2xl pop-open">
            <div className="flex items-center justify-between mb-5">
              <span className="w-10 h-10 rounded-full bg-[#c8a45d]/15 border border-[#c8a45d]/30 text-[#dfc07c] grid place-items-center">
                <Lock size={18} />
              </span>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="btn-obsidian w-9 h-9 p-0"
              >
                <X size={16} />
              </button>
            </div>

            <h2 className="font-display text-xl font-bold text-[#f2f0eb]">
              Sign in to continue
            </h2>
            <p className="mt-2 text-sm text-[#a29e95]">
              Create a free account or log in to {actionLabel} and save your work.
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setGooglePickerOpen(true)}
                className="btn-obsidian w-full py-2.5 text-sm font-semibold"
              >
                Continue with Google
              </button>

              <Link
                to="/signup"
                onClick={onClose}
                className="btn-gold w-full py-2.5 text-sm"
              >
                <span>Create account</span>
                <ArrowRight size={15} />
              </Link>

              <Link
                to="/login"
                onClick={onClose}
                className="btn-obsidian w-full py-2.5 text-sm text-[#a29e95]"
              >
                Log in with email
              </Link>
            </div>
          </div>
        </div>
      )}

      <GoogleSignInModal
        open={googlePickerOpen}
        onClose={() => setGooglePickerOpen(false)}
        onSelectAccount={async (account) => {
          await loginWithGoogle(account);
          setGooglePickerOpen(false);
          onClose();
        }}
      />
    </>,
    document.body,
  );
}
