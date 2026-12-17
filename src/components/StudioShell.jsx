import { useEffect } from 'react';
import { NavLink, Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, ArrowLeft, Lock, Coins, X, MessageSquare, Plus } from 'lucide-react';
import { STUDIO_LINKS } from './Navbar';
import { useAuth } from '../context/AuthContext';
import { useStudio } from '../context/StudioContext';

export function StudioShell({
  title,
  subtitle,
  children,
  centered = false,
  bottomDocked = false,
  hideHeader = false,
  backgroundLayer = null,
}) {
  const { user } = useAuth();
  const {
    conversations,
    activeConversationId,
    setActiveConversationId,
    startNewConversation,
    drawerOpen,
    setDrawerOpen,
  } = useStudio();
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    setDrawerOpen(false);
  }, [location.pathname, setDrawerOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape' && drawerOpen) {
        setDrawerOpen(false);
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        setDrawerOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, setDrawerOpen]);

  const handleNewChat = () => {
    startNewConversation();
    setDrawerOpen(false);
    if (location.pathname !== '/generate-video' && location.pathname !== '/text-to-photo') {
      navigate('/generate-video');
    }
  };

  const handleSelectConversation = (conv) => {
    setActiveConversationId(conv.id);
    setDrawerOpen(false);
    const targetRoute = conv.tool === 'text-to-photo' ? '/text-to-photo' : '/generate-video';
    if (location.pathname !== targetRoute) {
      navigate(targetRoute);
    }
  };

  return (
    <div className="min-h-[100dvh] bg-[#141519] text-[#f5f6f8] relative overflow-x-clip">
      <div
        className="bubble-orb w-80 h-80 bg-[#7c8cff]/14 -top-20 -left-20"
        style={{ animationDelay: '0s' }}
      />
      <div
        className="bubble-orb w-96 h-96 bg-[#d8b86a]/10 bottom-10 -right-24"
        style={{ animationDelay: '4s' }}
      />

      {backgroundLayer}

      {/* Backdrop Scrim */}
      {drawerOpen && (
        <div
          aria-hidden="true"
          onClick={() => setDrawerOpen(false)}
          className="fixed inset-0 z-[35] bg-black/60 backdrop-blur-[2px] transition-opacity duration-200"
        />
      )}

      {/* Slide-In / Slide-Out Side Menu Drawer (shifted upward right below navbar) */}
      <aside
        id="studio-side-drawer"
        aria-label="Workspace navigation"
        className={`fixed top-[64px] sm:top-[72px] left-0 bottom-0 w-[290px] max-w-[85vw] z-40 bg-[#141519]/96 backdrop-blur-xl border-r border-white/12 pt-3 pb-5 px-4 flex flex-col justify-between gap-4 overflow-y-auto no-scrollbar transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform ${
          drawerOpen ? 'translate-x-0 shadow-[24px_0_60px_rgba(0,0,0,0.75)]' : '-translate-x-full pointer-events-none'
        }`}
      >
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <button
              type="button"
              onClick={handleNewChat}
              className="btn-gold min-h-[38px] px-3.5 py-1.5 text-xs flex-1 justify-start"
            >
              <Plus size={14} />
              <span>New Chat</span>
            </button>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close workspace menu"
              className="ml-2 w-9 h-9 rounded-full hover:bg-white/10 grid place-items-center text-[#a1a6b3] hover:text-white transition-colors cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          <nav className="flex flex-col gap-1">
            <NavLink
              to="/home"
              className={({ isActive }) => `nav-pill min-h-[42px] ${isActive ? 'active' : ''}`}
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
                  className={({ isActive }) => `nav-pill min-h-[42px] ${isActive ? 'active' : ''}`}
                >
                  <Icon size={15} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}

            <NavLink
              to="/credits"
              className={({ isActive }) => `nav-pill min-h-[42px] ${isActive ? 'active' : ''}`}
            >
              <Coins size={15} />
              <span>Credits &amp; Plans</span>
            </NavLink>

            <div className="h-px bg-white/10 my-1.5" />

            <Link to="/" className="nav-pill min-h-[42px]">
              <ArrowLeft size={14} />
              <span>Overview</span>
            </Link>
          </nav>

          {/* Conversation Headlines & History */}
          <div className="rounded-2xl bg-white/[0.03] border border-white/10 p-3 flex flex-col gap-2">
            <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#a1a6b3]">
              <span className="inline-flex items-center gap-1.5">
                <MessageSquare size={11} className="text-[#ead191]" />
                <span>Conversations</span>
              </span>
              <span className="text-[#707584]">{conversations.length}</span>
            </div>

            {conversations.length === 0 ? (
              <p className="text-[11px] text-[#707584] py-1">
                Your prompt history will appear here.
              </p>
            ) : (
              <div className="flex flex-col gap-1 max-h-48 overflow-y-auto prompt-scrollbar pr-0.5">
                {conversations.map((conv) => {
                  const isActive = conv.id === activeConversationId;
                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => handleSelectConversation(conv)}
                      className={`w-full text-left px-2.5 py-2 rounded-xl border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#8429ff]/20 border-[#8429ff]/50 text-white'
                          : 'bg-[#101216] border-white/[0.06] text-[#d0d4e0] hover:border-white/20 hover:text-white'
                      }`}
                    >
                      <div className="text-xs font-medium truncate">{conv.title}</div>
                      <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] text-[#707584]">
                        <span>{conv.tool === 'text-to-photo' ? 'Photo' : 'Video'}</span>
                        <span>{conv.updatedAt}</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Bottom Pricing & Credit Details */}
        <div className="glass-card p-3.5 flex flex-col gap-2.5 border-white/15">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#ead191]">
              Studio Plan
            </span>
            <span className="font-mono text-xs text-[#f2f0eb]">
              {user ? `${user.credits} cr` : 'Free'}
            </span>
          </div>
          <Link to="/credits" className="btn-gold w-full min-h-[40px] py-1.5 text-xs">
            Manage Plans
          </Link>
        </div>
      </aside>

      {/* Main Full-Screen Stage */}
      <main
        className={`relative z-10 w-full ${
          bottomDocked
            ? 'min-h-[100dvh] pt-24 pb-6 px-4 sm:px-6 flex flex-col items-center justify-end'
            : centered
              ? 'min-h-[100dvh] pt-24 pb-10 px-4 sm:px-6 flex flex-col items-center justify-center'
              : 'max-w-6xl mx-auto px-4 sm:px-6 pt-28 pb-16'
        }`}
      >
        {!hideHeader && (
          <div
            className={`mb-6 flex flex-wrap items-end justify-between gap-4 ${
              centered ? 'w-full max-w-3xl text-center justify-center flex-col items-center' : ''
            }`}
          >
            <div>
              <h1 className="font-bold-display uppercase text-3xl sm:text-4xl tracking-wide text-white">
                {title}
              </h1>
              {subtitle && <p className="mt-1.5 text-sm text-[#a1a6b3]">{subtitle}</p>}
            </div>

            {!user && !centered && (
              <Link
                to="/signup"
                className="btn-obsidian min-h-[44px] px-4 py-2 text-xs border-white/15"
              >
                <Lock size={13} className="text-[#ead191]" />
                <span>Sign in to render</span>
              </Link>
            )}
          </div>
        )}

        <div className={centered ? 'w-full flex flex-col items-center' : 'w-full'}>{children}</div>
      </main>
    </div>
  );
}
