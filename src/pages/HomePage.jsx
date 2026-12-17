import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Coins } from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
import { StudioShowcaseBanner } from '../components/StudioShowcaseBanner';
import { PromptBar } from '../components/PromptBar';
import { STUDIO_LINKS } from '../components/Navbar';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';

export function HomePage() {
  const navigate = useNavigate();
  const { creations } = useStudio();
  const { user } = useAuth();
  const [quickPrompt, setQuickPrompt] = useState('');

  const handleQuickLaunch = ({ modelId }) => {
    if (modelId === 'frames') navigate('/text-to-photo');
    else if (modelId === 'drift') navigate('/photo-to-video');
    else if (modelId === 'voice') navigate('/text-to-speech');
    else navigate('/text-to-video');
  };

  return (
    <StudioShell
      title="Studio Home"
      subtitle="Pick a model, set render effort, and launch any generator from one workspace."
    >
      <StudioShowcaseBanner
        variant="video"
        accentText="Select Anajak Empire, Next Gen, Engineer, or Soldier and jump straight into production."
      />

      <div className="mb-6">
        <PromptBar
          value={quickPrompt}
          onChange={setQuickPrompt}
          onGenerate={handleQuickLaunch}
          placeholder="Launch a scene, photo grid, or voice pass..."
        />
      </div>

      <div className="glass-card p-5 mb-6 flex flex-wrap items-center justify-between gap-4 border-white/15">
        <div className="flex items-center gap-3">
          <span className="w-10 h-10 rounded-full bg-white/10 border border-white/15 text-[#ead191] grid place-items-center">
            <Coins size={18} />
          </span>
          <div>
            <div className="text-sm font-semibold text-white">
              {user ? `${user.credits} credits available` : 'Sign in to track credits'}
            </div>
            <div className="text-xs text-[#a1a6b3]">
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
                <span className="w-10 h-10 rounded-2xl bg-white/[0.07] border border-white/12 text-white grid place-items-center group-hover:scale-110 transition-transform">
                  <Icon size={18} />
                </span>
                <ArrowUpRight size={16} className="text-[#a1a6b3] group-hover:text-white transition-colors" />
              </div>
              <div>
                <div className="font-athletic text-base text-white">
                  {tool.label}
                </div>
                <p className="mt-1 text-xs text-[#a1a6b3]">{tool.desc}</p>
              </div>
            </Link>
          );
        })}
      </div>

      <section className="glass-card p-6">
        <h2 className="font-athletic text-lg text-white mb-4">
          Recent Activity
        </h2>

        {creations.length === 0 ? (
          <p className="text-sm text-[#a1a6b3]">
            No renders yet. Pick a tool above to create your first clip, photo, or voice track.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {creations.slice(0, 8).map((item) => (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl bg-[#101216] border border-white/10 hover:border-white/25 transition-colors flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-white truncate">
                    {item.prompt}
                  </div>
                  <div className="mt-0.5 font-mono text-xs text-[#a1a6b3]">
                    {item.tool} · {item.meta}
                  </div>
                </div>
                <span className="font-mono text-xs text-[#707584]">{item.createdAt}</span>
              </div>
            ))}
          </div>
        )}
      </section>
    </StudioShell>
  );
}
