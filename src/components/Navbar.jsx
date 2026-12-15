import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Film,
  Image as ImageIcon,
  Clapperboard,
  Mic,
  Volume2,
  LogOut,
  Play,
  Coins,
  Plus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const STUDIO_LINKS = [
  {
    to: '/text-to-video',
    label: 'Text to Video',
    desc: 'Generate 1080p motion clips with camera direction and lighting presets.',
    icon: Film,
  },
  {
    to: '/text-to-photo',
    label: 'Text to Photo',
    desc: 'Render four studio lighting variants from a single prompt.',
    icon: ImageIcon,
  },
  {
    to: '/photo-to-video',
    label: 'Photo to Video',
    desc: 'Animate still images with zoom, pan, or parallax drift.',
    icon: Clapperboard,
  },
  {
    to: '/clone-voices',
    label: 'Clone Voices',
    desc: 'Record or upload audio samples to save reusable voice profiles.',
    icon: Mic,
  },
  {
    to: '/text-to-speech',
    label: 'Text to Speech',
    desc: 'Convert scripts into WAV voiceovers with pitch and speed control.',
    icon: Volume2,
  },
];

function hasVisitedCookie() {
  if (typeof document === 'undefined') return false;
  return document.cookie.split(';').some((part) => part.trim().startsWith('anajak_visited=1'));
}

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [returningVisitor] = useState(() => hasVisitedCookie());

  const barRef = useRef(null);
  const navRef = useRef(null);
  const [liquidPill, setLiquidPill] = useState({ left: 0, width: 0, opacity: 0 });
  const [cursorGlow, setCursorGlow] = useState({ x: 0, opacity: 0 });

  useEffect(() => {
    if (typeof document !== 'undefined' && !hasVisitedCookie()) {
      document.cookie = 'anajak_visited=1; max-age=31536000; path=/; SameSite=Lax';
    }
  }, []);

  const movePillToEl = (el) => {
    if (!el || !navRef.current) return;
    setLiquidPill({
      left: el.offsetLeft,
      width: el.offsetWidth,
      opacity: 1,
    });
  };

  const resetPillToActive = () => {
    if (!navRef.current) return;
    const activeEl = navRef.current.querySelector('[data-active="true"]');
    if (activeEl) {
      movePillToEl(activeEl);
    } else {
      setLiquidPill((p) => ({ ...p, opacity: 0 }));
    }
  };

  useEffect(() => {
    resetPillToActive();
  }, [location.pathname]);

  const handleBarMouseMove = (e) => {
    if (!barRef.current) return;
    const rect = barRef.current.getBoundingClientRect();
    setCursorGlow({ x: e.clientX - rect.left, opacity: 1 });
  };

  return (
    <header className="fixed top-0 inset-x-0 z-50 px-4 pt-3 pb-2 pointer-events-none">
      <div
        ref={barRef}
        onMouseMove={handleBarMouseMove}
        onMouseLeave={() => setCursorGlow((g) => ({ ...g, opacity: 0 }))}
        className="liquid-nav pointer-events-auto relative overflow-hidden max-w-6xl mx-auto h-14 px-3 rounded-full flex items-center justify-between gap-3"
      >
        {/* Cursor-following liquid sheen */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-0 bottom-0 w-36 -translate-x-1/2 rounded-full transition-opacity duration-300"
          style={{
            left: cursorGlow.x,
            opacity: cursorGlow.opacity,
            background:
              'radial-gradient(circle at center, rgba(223,192,124,0.22) 0%, rgba(223,192,124,0) 72%)',
          }}
        />

        <Link
          to="/"
          className="relative z-10 inline-flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full hover:bg-white/5 hover:scale-[1.02] transition-all"
        >
          <span className="w-7 h-7 rounded-full bg-gradient-to-br from-[#dfc07c] to-[#c8a45d] text-[#070709] grid place-items-center shadow-sm">
            <Play size={12} fill="#070709" />
          </span>
          <span className="font-display font-bold tracking-tight text-base text-[#f2f0eb]">
            Anajak.dev
          </span>
        </Link>

        <nav
          ref={navRef}
          onMouseLeave={resetPillToActive}
          aria-label="Studio navigation"
          className="hidden md:flex items-center gap-1 relative p-1 rounded-full z-10"
        >
          <span
            aria-hidden="true"
            className="absolute top-1 bottom-1 rounded-full bg-white/10 border border-white/15 backdrop-blur-md transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none"
            style={{
              left: liquidPill.left,
              width: liquidPill.width,
              opacity: liquidPill.opacity,
            }}
          />

          {STUDIO_LINKS.map((item) => {
            const Icon = item.icon;
            const isCurrent = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                data-active={isCurrent ? 'true' : 'false'}
                onMouseEnter={(e) => movePillToEl(e.currentTarget)}
                className={({ isActive }) =>
                  `relative z-10 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 ${
                    isActive
                      ? 'text-[#070709] bg-gradient-to-r from-[#dfc07c] to-[#c8a45d] font-semibold shadow-sm'
                      : 'text-[#a29e95] hover:text-[#f2f0eb]'
                  }`
                }
              >
                <Icon size={14} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="relative z-10 flex items-center gap-2">
          {user ? (
            <>
              <Link
                to="/credits"
                title="Credits & Billing"
                className="btn-obsidian px-3 py-1.5 text-xs font-mono border-[#c8a45d]/30 bg-[#c8a45d]/10"
              >
                <Coins size={13} className="text-[#dfc07c]" />
                <span>{user.credits}</span>
                <Plus size={12} className="text-[#dfc07c]" />
              </Link>

              <Link to="/home" className="btn-obsidian px-2.5 py-1 text-xs">
                <span className="w-6 h-6 rounded-full bg-[#c8a45d] text-[#070709] font-bold text-[11px] grid place-items-center">
                  {user.avatarInitials}
                </span>
                <span className="hidden sm:inline max-w-[100px] truncate">{user.name}</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                aria-label="Log out"
                className="btn-obsidian w-8 h-8 p-0"
              >
                <LogOut size={14} />
              </button>
            </>
          ) : (
            <Link
              to={returningVisitor ? '/login' : '/signup'}
              className="btn-gold px-4 py-1.5 text-xs"
            >
              {returningVisitor ? 'Log in' : 'Get started'}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
