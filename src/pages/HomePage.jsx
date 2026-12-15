import { Link } from 'react-router-dom';
import { ArrowUpRight, Coins } from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
import { STUDIO_LINKS } from '../components/Navbar';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';

export function HomePage() {
  const { creations } = useStudio();
  const { user } = useAuth();

  return (
    <StudioShell
      title="Studio Home"
      subtitle="Launch any generator, track your credits, and revisit recent renders."
    >
      <div className="glass-card p-5 mb-6 flex flex-wrap items-center justify-between gap-4 border-[#c8a45d]/25">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-full bg-[#c8a45d]/15 border border-[#c8a45d]/30 text-[#dfc07c] grid place-items-center">
            <Coins size={18} />
          </span>
          <div>
            <div className="text-sm font-semibold text-[#f2f0eb]">
              {user ? `${user.credits} credits available` : 'Sign in to track credits'}
            </div>
            <div className="text-xs text-[#a29e95]">
              Top up packages or manage your monthly subscription anytime.
            </div>
          </div>
        </div>

        <Link to="/credits" className="btn-gold px-5 py-2 text-xs">
          Credits &amp; Billing
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {STUDIO_LINKS.map((tool) => {
          const Icon = tool.icon;
          return (
            <Link
              key={tool.to}
              to={tool.to}
              className="glass-card glass-card-hover p-5 flex flex-col justify-between gap-3 group"
            >
              <div className="flex items-center justify-between">
                <span className="w-10 h-10 rounded-2xl bg-[#c8a45d]/12 border border-[#c8a45d]/25 text-[#dfc07c] grid place-items-center group-hover:scale-110 transition-transform">
                  <Icon size={18} />
                </span>
                <ArrowUpRight size={16} className="text-[#a29e95] group-hover:text-[#dfc07c] transition-colors" />
              </div>
              <div>
                <div className="font-display font-semibold text-sm text-[#f2f0eb]">
                  {tool.label}
                </div>
                <p className="mt-1 text-xs text-[#a29e95]">{tool.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <section className="glass-card p-6">
        <h2 className="font-display text-lg font-semibold text-[#f2f0eb] mb-4">
          Recent Activity
        </h2>

        {creations.length === 0 ? (
          <p className="text-sm text-[#a29e95]">
            No renders yet. Pick a tool above to create your first clip, photo, or voice track.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {creations.slice(0, 8).map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-[#15151b] border border-white/10 hover:border-[#c8a45d]/30 transition-colors flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#f2f0eb] truncate">
                    {item.prompt}
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-[#a29e95]">
                    {item.tool} · {item.meta}
                  </div>
                </div>
                <span className="font-mono text-xs text-[#6c6860]">{item.createdAt}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </StudioShell>
  );
}
