import { useEffect, useRef, useState } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Film,
  Image as ImageIcon,
  Clapperboard,
  Mic,
  Volume2,
  LogOut,
  Coins,
  Plus,
  Menu,
  X,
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
    desc: 'Animate still images seamlessly with zoom, pan, or parallax drift.',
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
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navRef = useRef(null);
  const [liquidPill, setLiquidPill] = useState({ left: 0, width: 0, opacity: 0 });

  useEffect(() => {
    if (typeof document !== 'undefined' && !hasVisitedCookie()) {
      document.cookie = 'anajak_visited=1; max-age=31536000; path=/; SameSite=Lax';
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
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
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <header className={`fixed top-0 inset-x-0 z-50 w-full top-nav ${scrolled ? 'is-scrolled' : ''}`}>
      <div className="w-full max-w-[1480px] mx-auto h-[76px] sm:h-[86px] px-5 sm:px-10 flex items-center justify-between gap-5">
        <Link
          to="/"
          className="inline-flex items-center py-1 rounded-lg hover:opacity-90 transition-opacity shrink-0"
        >
          <span className="font-bold-display tracking-wide text-[1.75rem] sm:text-[2.1rem] text-white leading-none">
            anajak.dev
          </span>
        </Link>

        <nav
          ref={navRef}
          onMouseLeave={resetPillToActive}
          aria-label="Studio navigation"
          className="hidden lg:flex items-center gap-1 relative p-1 rounded-full"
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
            const isCurrent = location.pathname === item.to;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                data-active={isCurrent ? 'true' : 'false'}
                onMouseEnter={(e) => movePillToEl(e.currentTarget)}
                className={({ isActive }) =>
                  `relative z-10 inline-flex items-center px-4 py-2 rounded-full text-[15px] xl:text-base font-bold transition-colors duration-300 whitespace-nowrap ${
                    isActive
                      ? 'text-[#141519] bg-white shadow-sm'
                      : 'text-[#d0d4e0] hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            );
          })}

          <NavLink
            to="/credits"
            data-active={location.pathname === '/credits' ? 'true' : 'false'}
            onMouseEnter={(e) => movePillToEl(e.currentTarget)}
            className={({ isActive }) =>
              `relative z-10 inline-flex items-center px-4 py-2 rounded-full text-[15px] xl:text-base font-bold transition-colors duration-300 whitespace-nowrap ${
                isActive
                  ? 'text-[#141519] bg-white shadow-sm'
                  : 'text-[#d0d4e0] hover:text-white'
              }`
            }
          >
            Pricing
          </NavLink>
        </nav>

        <div className="flex items-center gap-2.5 shrink-0">
          {user ? (
            <>
              <Link
                to="/credits"
                title="Credits & Billing"
                className="btn-obsidian px-3.5 py-2 text-sm font-bold font-mono border-white/15"
              >
                <Coins size={14} className="text-[#d8b86a]" />
                <span>{user.credits}</span>
                <Plus size={13} className="text-[#d8b86a]" />
              </Link>

              <Link to="/home" className="btn-obsidian px-3 py-1.5 text-sm font-bold">
                <span className="w-6 h-6 rounded-full bg-white text-[#141519] font-extrabold text-xs grid place-items-center">
                  {user.avatarInitials}
                </span>
                <span className="hidden sm:inline max-w-[110px] truncate">{user.name}</span>
              </Link>

              <button
                type="button"
                onClick={() => {
                  logout();
                  navigate('/');
                }}
                aria-label="Log out"
                className="btn-obsidian w-9 h-9 p-0"
              >
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <>
              <Link
                to="/credits"
                className="hidden sm:inline-flex items-center px-5 py-2.5 rounded-full border border-white/25 text-[15px] font-bold text-white hover:bg-white/10 transition-colors"
              >
                Plans
              </Link>
              <Link
                to={returningVisitor ? '/login' : '/signup'}
                className="btn-gold px-6 py-2.5 text-[15px] font-bold"
              >
                {returningVisitor ? 'Log in' : 'Get started'}
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            className="lg:!hidden btn-obsidian w-10 h-10 p-0"
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-[#141519]/95 backdrop-blur-xl border-t border-white/10 px-5 py-4 flex flex-col gap-1.5 pop-open">
          {STUDIO_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                  isActive ? 'bg-white text-[#141519]' : 'text-[#c2c7d4] hover:bg-white/10 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <NavLink
            to="/credits"
            className={({ isActive }) =>
              `px-4 py-2.5 rounded-xl text-sm font-bold transition-colors ${
                isActive ? 'bg-white text-[#141519]' : 'text-[#c2c7d4] hover:bg-white/10 hover:text-white'
              }`
            }
          >
            Pricing &amp; Credits
          </NavLink>
        </div>
      )}
    </header>
  );
}
