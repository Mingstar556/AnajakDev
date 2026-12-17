import { NavLink, Link } from 'react-router-dom';
import { Home, ArrowLeft, Lock, Coins } from 'lucide-react';
import { STUDIO_LINKS } from './Navbar';
import { useAuth } from '../context/AuthContext';

export function StudioShell({ title, subtitle, children }) {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-[#141519] text-[#f5f6f8] relative overflow-x-hidden">
      <div
        className="bubble-orb w-80 h-80 bg-[#7c8cff]/14 -top-20 -left-20"
        style={{ animationDelay: '0s' }}
      />
      <div
        className="bubble-orb w-96 h-96 bg-[#d8b86a]/10 bottom-10 -right-24"
        style={{ animationDelay: '4s' }}
      />

      <div className="max-w-6xl mx-auto px-4 pt-24 pb-16 grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-7 items-start">
        <aside className="lg:sticky lg:top-24 flex flex-col gap-4">
          <nav className="no-scrollbar glass-card p-3 flex flex-row lg:flex-col gap-1 overflow-x-auto">
            <div className="hidden lg:block font-mono text-[11px] uppercase tracking-widest text-[#6c6860] px-3 py-1.5">
              Workspace
            </div>

            <NavLink
              to="/home"
              className={({ isActive }) => `nav-pill shrink-0 ${isActive ? 'active' : ''}`}
            >
              <Home size={15} />
              <span>Home</span>
            </NavLink>

            {STUDIO_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) => `nav-pill shrink-0 ${isActive ? 'active' : ''}`}
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            <NavLink
              to="/credits"
              className={({ isActive }) => `nav-pill shrink-0 ${isActive ? 'active' : ''}`}
            >
              <Coins size={15} />
              <span>Credits &amp; Plans</span>
            </NavLink>

            <div className="hidden lg:block h-px bg-white/10 my-2" />

            <Link to="/" className="nav-pill shrink-0">
              <ArrowLeft size={14} />
              <span>Overview</span>
            </Link>
          </nav>

          {/* Left Sidebar Pricing & Credit Details */}
          <div className="hidden lg:flex glass-card p-4 flex-col gap-3 border-white/15">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#ead191]">
                Pricing &amp; Credits
              </span>
              <span className="font-mono text-xs text-[#f2f0eb]">
                {user ? `${user.credits} cr` : '0 cr'}
              </span>
            </div>

            <div className="flex flex-col gap-1.5 text-xs text-[#a29e95]">
              <div className="flex justify-between">
                <span>Text to Video</span>
                <span className="font-mono text-[#f2f0eb]">12 cr</span>
              </div>
              <div className="flex justify-between">
                <span>Photo to Video</span>
                <span className="font-mono text-[#f2f0eb]">8 cr</span>
              </div>
              <div className="flex justify-between">
                <span>Text to Photo</span>
                <span className="font-mono text-[#f2f0eb]">4 cr</span>
              </div>
              <div className="flex justify-between">
                <span>Clone Voices</span>
                <span className="font-mono text-[#f2f0eb]">6 cr</span>
              </div>
              <div className="flex justify-between">
                <span>Text to Speech</span>
                <span className="font-mono text-[#f2f0eb]">2 cr</span>
              </div>
            </div>

            <div className="h-px bg-white/10" />

            <div className="flex flex-col gap-1 text-[11px] text-[#a29e95]">
              <div className="flex justify-between">
                <span>Pro Plan</span>
                <span className="font-mono text-[#f3cc68]">$19/mo · 1,200 cr</span>
              </div>
              <div className="flex justify-between">
                <span>Studio Plan</span>
                <span className="font-mono text-[#f3cc68]">$49/mo · 4,000 cr</span>
              </div>
            </div>

            <Link to="/credits" className="btn-gold w-full py-2 text-xs mt-1">
              Manage Credits &amp; Plans
            </Link>
          </div>
        </aside>

        <main className="min-w-0">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#f2f0eb]">
                {title}
              </h1>
              <p className="mt-1.5 text-sm text-[#a29e95]">{subtitle}</p>
            </div>

            {!user && (
              <Link
                to="/signup"
                className="btn-obsidian px-4 py-2 text-xs border-[#e5b53b]/30"
              >
                <Lock size={13} className="text-[#f3cc68]" />
                <span>Sign in to render</span>
              </Link>
            )}
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
