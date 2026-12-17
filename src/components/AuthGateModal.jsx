import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { Lock, X, ArrowRight, Mail } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { GoogleSignInModal } from './GoogleSignInModal';
import { GoogleIcon } from './BrandIcons';

export function AuthGateModal({ open, onClose, actionLabel = 'generate content' }) {
  const { loginWithGoogle } = useAuth();
  const [googlePickerOpen, setGooglePickerOpen] = useState(false);

  useEffect(() => {
    if (!open && !googlePickerOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && !googlePickerOpen) onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, googlePickerOpen, onClose]);

  if (!open && !googlePickerOpen) return null;

  return createPortal(
    <>
      {open && !googlePickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Sign in required"
          onClick={(e) => {
            if (e.target === e.currentTarget) onClose();
          }}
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
                className="btn-obsidian w-11 h-11 p-0"
              >
                <X size={16} />
              </button>
            </div>

            <h2 className="font-display text-xl font-bold text-[#f2f0eb]">
              Claim 300 free studio credits to {actionLabel}
            </h2>
            <p className="mt-2 text-sm text-[#a29e95]">
              No card required · Takes 10 seconds to save your work and start rendering.
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => setGooglePickerOpen(true)}
                className="btn-obsidian w-full min-h-[44px] py-2.5 text-sm font-semibold"
              >
                <GoogleIcon size={16} />
                <span>Continue with Google</span>
              </button>

              <Link
                to="/signup"
                onClick={onClose}
                className="btn-gold w-full min-h-[44px] py-2.5 text-sm"
              >
                <span>Create account</span>
                <ArrowRight size={15} />
              </Link>

              <Link
                to="/login"
                onClick={onClose}
                className="btn-obsidian w-full min-h-[44px] py-2.5 text-sm text-[#a29e95]"
              >
                <Mail size={15} />
                <span>Log in with email</span>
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
