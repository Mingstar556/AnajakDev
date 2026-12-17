import { useEffect, useState } from 'react';
import { Cookie, ShieldCheck } from 'lucide-react';

const CONSENT_KEY = 'anajak_cookie_consent';

function setConsentCookie(value) {
  if (typeof document === 'undefined') return;
  const secure = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${CONSENT_KEY}=${value}; max-age=31536000; path=/; SameSite=Lax${secure}`;
}

export function CookieConsent() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CONSENT_KEY);
      if (!saved) setVisible(true);
    } catch {
      setVisible(true);
    }
  }, []);

  const accept = (level) => {
    try {
      localStorage.setItem(CONSENT_KEY, level);
    } catch {
      // Ignore storage errors
    }
    setConsentCookie(level);
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-5 sm:max-w-md z-[150] glass-card p-4 border-white/15 shadow-2xl pop-open flex flex-col gap-3"
    >
      <div className="flex items-start gap-3">
        <span className="w-9 h-9 rounded-full bg-[#ead191]/15 border border-[#ead191]/30 text-[#ead191] grid place-items-center shrink-0">
          <Cookie size={16} />
        </span>
        <div className="text-xs text-[#d0d4e0] leading-relaxed">
          <div className="font-semibold text-white flex items-center gap-1.5 mb-0.5">
            <span>Privacy &amp; Cookies</span>
            <ShieldCheck size={13} className="text-[#22e56b]" />
          </div>
          We use essential cookies to keep your studio session and preferences secure.
        </div>
      </div>

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => accept('essential')}
          className="btn-obsidian min-h-[36px] px-3.5 py-1 text-xs text-[#a1a6b3]"
        >
          Essential Only
        </button>
        <button
          type="button"
          onClick={() => accept('all')}
          className="btn-gold min-h-[36px] px-4 py-1 text-xs"
        >
          Accept All
        </button>
      </div>
    </div>
  );
}
