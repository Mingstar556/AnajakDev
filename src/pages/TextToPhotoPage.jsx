import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { Download, Clapperboard, Sparkles, User as UserIcon } from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
import { PromptBar } from '../components/PromptBar';
import { TemplateStrip } from '../components/TemplateStrip';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { AuthGateModal } from '../components/AuthGateModal';
import {
  renderPhotoCanvas,
  downloadDataUrl,
  createSampleStudioPhotoDataUrl,
} from '../utils/canvasMedia';
import { BACKGROUND_GALLERY, generateShowcaseGallery } from '../utils/showcaseArt';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';
import { backend } from '../services/backend';

const FLOATING_CARDS = [
  {
    id: 'tl',
    pos: 'left-[2%] xl:left-[5%] top-[14%] w-36 xl:w-44 aspect-[3/4]',
    enterX: -110,
    enterY: -50,
    baseRotate: -6,
    restOpacity: 0.36,
    driftX: [14, -8],
    driftY: [-16, 10],
    driftRot: 1.6,
    period: 13.5,
  },
  {
    id: 'tr',
    pos: 'right-[2%] xl:right-[5%] top-[13%] w-36 xl:w-44 aspect-[3/4]',
    enterX: 110,
    enterY: -55,
    baseRotate: 5,
    restOpacity: 0.36,
    driftX: [-16, 10],
    driftY: [14, -12],
    driftRot: -1.6,
    period: 15.2,
  },
  {
    id: 'ml',
    pos: 'left-[1%] xl:left-[3%] top-[44%] w-32 xl:w-40 aspect-[4/5]',
    enterX: -125,
    enterY: 20,
    baseRotate: -3,
    restOpacity: 0.46,
    driftX: [10, -12],
    driftY: [-18, 8],
    driftRot: 1.4,
    period: 17.4,
  },
  {
    id: 'mr',
    pos: 'right-[1%] xl:right-[3%] top-[43%] w-32 xl:w-40 aspect-[4/5]',
    enterX: 125,
    enterY: -20,
    baseRotate: 4,
    restOpacity: 0.46,
    driftX: [-12, 14],
    driftY: [16, -10],
    driftRot: -1.5,
    period: 14.1,
  },
  {
    id: 'bl',
    pos: 'left-[4%] xl:left-[8%] bottom-[7%] w-36 xl:w-44 aspect-[4/3]',
    enterX: -95,
    enterY: 60,
    baseRotate: 3,
    restOpacity: 0.34,
    driftX: [15, -6],
    driftY: [-12, 14],
    driftRot: -1.8,
    period: 16.8,
  },
  {
    id: 'br',
    pos: 'right-[4%] xl:right-[8%] bottom-[7%] w-36 xl:w-44 aspect-[4/3]',
    enterX: 95,
    enterY: 60,
    baseRotate: -4,
    restOpacity: 0.34,
    driftX: [-14, 9],
    driftY: [-14, 12],
    driftRot: 1.7,
    period: 18.6,
  },
];

export function TextToPhotoPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    addCreation,
    setStagedPhotoUrl,
    conversations,
    activeConversationId,
    upsertConversation,
  } = useStudio();
  const { user, spendCredits, hasEnoughCredits } = useAuth();

  const [prompt, setPrompt] = useState(location.state?.prompt || '');
  const [ratioOverride, setRatioOverride] = useState('16:9');
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState([]);
  const [convId, setConvId] = useState(null);
  const [creditNotice, setCreditNotice] = useState('');
  const [authGateOpen, setAuthGateOpen] = useState(false);
  const [promptFocused, setPromptFocused] = useState(false);

  const bgLayerRef = useRef(null);
  const inputRef = useRef(null);
  const chatEndRef = useRef(null);
  const driftTweensRef = useRef([]);

  const artUrls = useMemo(() => {
    const gallery = generateShowcaseGallery();
    const galleryUrls = BACKGROUND_GALLERY.map((g) => gallery[g.id]).filter(Boolean);
    const sample0 = createSampleStudioPhotoDataUrl(0);
    const sample1 = createSampleStudioPhotoDataUrl(1);
    return [...galleryUrls, sample0, sample1];
  }, []);

  const hasChat = messages.length > 0;
  const isPrompting = promptFocused || prompt.trim().length > 0 || hasChat;

  useEffect(() => {
    if (!activeConversationId) {
      setConvId(null);
      setMessages([]);
      return;
    }
    const found = conversations.find((c) => c.id === activeConversationId);
    if (found && found.tool === 'text-to-photo') {
      setConvId(found.id);
      setMessages(found.messages || []);
    }
  }, [activeConversationId, conversations]);

  useEffect(() => {
    if (messages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages]);

  // Phase 1 & 2: Slow arrival + gentle continuous orbital drift
  useEffect(() => {
    const container = bgLayerRef.current;
    if (!container) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const enterEls = container.querySelectorAll('.ttp-photo-enter');
    const driftEls = container.querySelectorAll('.ttp-photo-drift');
    const reactEls = container.querySelectorAll('.ttp-photo-react');

    const ctx = gsap.context(() => {
      enterEls.forEach((el, idx) => {
        const cfg = FLOATING_CARDS[idx];
        gsap.fromTo(
          el,
          {
            opacity: 0,
            scale: 0.84,
            x: cfg.enterX,
            y: cfg.enterY,
            rotate: cfg.baseRotate + (idx % 2 === 0 ? -6 : 6),
          },
          {
            opacity: cfg.restOpacity,
            scale: 1,
            x: 0,
            y: 0,
            rotate: cfg.baseRotate,
            duration: 1.75 + (idx % 2) * 0.2,
            delay: 0.08 + idx * 0.12,
            ease: 'power3.out',
            force3D: true,
          },
        );
      });

      driftTweensRef.current = [];
      driftEls.forEach((el, idx) => {
        const cfg = FLOATING_CARDS[idx];
        const tl = gsap.timeline({
          repeat: -1,
          yoyo: true,
          delay: 0.9 + idx * 0.18,
          defaults: { ease: 'sine.inOut', force3D: true },
        });
        tl.to(el, {
          x: cfg.driftX[0],
          y: cfg.driftY[0],
          rotate: cfg.driftRot,
          scale: 1.02,
          duration: cfg.period / 2,
        }).to(el, {
          x: cfg.driftX[1],
          y: cfg.driftY[1],
          rotate: -cfg.driftRot,
          scale: 0.99,
          duration: cfg.period / 2,
        });
        driftTweensRef.current.push(tl);
      });
    }, container);

    const quickX = Array.from(reactEls).map((el) =>
      gsap.quickTo(el, 'x', { duration: 0.95, ease: 'power3.out' }),
    );
    const quickY = Array.from(reactEls).map((el) =>
      gsap.quickTo(el, 'y', { duration: 0.95, ease: 'power3.out' }),
    );

    const onPointerMove = (e) => {
      if (window.innerWidth < 1024) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      quickX.forEach((fn, idx) => fn(nx * (idx % 2 === 0 ? 10 : -12)));
      quickY.forEach((fn, idx) => fn(ny * (idx % 2 === 0 ? 8 : -10)));
    };

    const onVisibility = () => {
      const hidden = document.visibilityState === 'hidden';
      driftTweensRef.current.forEach((tl) => (hidden ? tl.pause() : tl.resume()));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('visibilitychange', onVisibility);
      ctx.revert();
    };
  }, []);

  // Phase 3: Recede softly on prompt focus or active chat
  useEffect(() => {
    const container = bgLayerRef.current;
    if (!container) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const reactEls = container.querySelectorAll('.ttp-photo-react');

    gsap.to(reactEls, {
      opacity: hasChat ? 0.35 : promptFocused ? 0.55 : 1,
      scale: hasChat ? 0.94 : promptFocused ? 0.96 : 1,
      duration: 0.6,
      ease: 'power3.out',
      force3D: true,
    });
  }, [promptFocused, hasChat]);

  const handleGenerate = async ({
    ratio = '16:9',
    model = 'Anajak Empire',
    modelId = 'empire',
    effort = 'Medium',
  } = {}) => {
    if (!user) {
      setAuthGateOpen(true);
      return;
    }

    const cost = modelId === 'soldier' ? 0 : 4;
    if (cost > 0 && !hasEnoughCredits(cost)) {
      setCreditNotice(`Not enough credits for ${model}. Switch to Anajak Soldier or top up.`);
      return;
    }
    setCreditNotice('');

    const clean = prompt.trim() || 'Minimalist matte monolith lit by warm studio rim light';
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsgId = `msg_u_${Date.now()}`;
    const aiMsgId = `msg_a_${Date.now() + 1}`;

    const userMsg = {
      id: userMsgId,
      role: 'user',
      text: clean,
      model,
      effort,
      ratio,
      createdAt: nowTime,
    };

    const pendingAiMsg = {
      id: aiMsgId,
      role: 'assistant',
      status: 'generating',
      text: 'Rendering 4 lighting variants...',
      createdAt: nowTime,
    };

    const nextWithPending = [...messages, userMsg, pendingAiMsg];
    setMessages(nextWithPending);
    setPrompt('');
    setIsGenerating(true);

    const activeId = upsertConversation({
      id: convId,
      tool: 'text-to-photo',
      title: messages[0]?.text || clean,
      messages: nextWithPending,
    });
    setConvId(activeId);

    try {
      await backend.submitGeneration({
        tool: 'text-to-photo',
        prompt: clean,
        style: 'Obsidian Gold',
        ratio,
        model,
        effort,
      });

      const canvas = document.createElement('canvas');
      canvas.width = ratio === '9:16' ? 480 : 720;
      canvas.height = ratio === '9:16' ? 854 : 405;
      const batch = [0, 1, 2, 3].map((idx) => {
        renderPhotoCanvas(canvas, clean, 'Obsidian Gold', idx);
        return canvas.toDataURL('image/png');
      });

      if (cost > 0) spendCredits(cost);

      const completedMessages = nextWithPending.map((m) =>
        m.id === aiMsgId
          ? {
              ...m,
              status: 'done',
              text: `Rendered 4 ${ratio} studio takes with ${model} (${effort} effort).`,
              photos: batch,
            }
          : m,
      );
      setMessages(completedMessages);
      upsertConversation({
        id: activeId,
        tool: 'text-to-photo',
        title: messages[0]?.text || clean,
        messages: completedMessages,
      });

      addCreation({
        tool: 'text-to-photo',
        prompt: clean,
        meta: `${model} · ${effort} · ${ratio}`,
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSelectTemplate = (templatePrompt, item) => {
    setPrompt(templatePrompt);
    if (item?.ratio) setRatioOverride(item.ratio);
    setPromptFocused(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
  };

  const backgroundPhotos = (
    <div
      ref={bgLayerRef}
      aria-hidden="true"
      className="hidden lg:block pointer-events-none select-none fixed inset-0 z-0 overflow-hidden"
    >
      {FLOATING_CARDS.map((card, idx) => {
        const imgUrl = artUrls[idx % artUrls.length];
        return (
          <div key={card.id} className={`ttp-photo-enter absolute ${card.pos} will-change-[transform,opacity]`}>
            <div className="ttp-photo-drift w-full h-full will-change-transform">
              <div className="ttp-photo-react w-full h-full rounded-2xl overflow-hidden border border-white/15 bg-[#1b1d23] shadow-[0_24px_60px_rgba(0,0,0,0.75)] will-change-[transform,opacity]">
                {imgUrl && (
                  <img
                    src={imgUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <StudioShell
      centered={!isPrompting}
      bottomDocked={isPrompting}
      hideHeader
      title="Text to Photo"
      subtitle="Generate four lighting variants per prompt and send any still to Generate video."
      backgroundLayer={backgroundPhotos}
    >
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center gap-5">
        {!isPrompting && (
          <div className="text-center fade-up">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 font-mono text-[11px] text-[#ead191] mb-3">
              <Sparkles size={12} />
              <span>4-UP STILL STUDIO</span>
            </div>
            <h1 className="font-bold-display uppercase text-3xl sm:text-5xl tracking-wide text-white leading-none">
              Text to{' '}
              <span className="font-sunday normal-case text-[#ead191]">photo.</span>
            </h1>
            <p className="mt-2 text-sm text-[#a1a6b3]">
              Render four studio lighting variants from a single prompt.
            </p>
          </div>
        )}

        {/* Center-Split "Welcome to Anajak.Dev" Reveal dead-center of the screen */}
        {isPrompting && !hasChat && (
          <div className="fixed inset-0 z-[5] flex flex-col items-center justify-center px-4 text-center select-none pointer-events-none">
            <h2 className="font-bold-display uppercase text-3xl sm:text-5xl tracking-wide text-white flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span className="welcome-split-left inline-block">Welcome</span>
              <span className="welcome-split-center inline-block font-sunday normal-case text-[#ead191]">
                to
              </span>
              <span className="welcome-split-right inline-block text-[#c299ff]">Anajak.Dev</span>
            </h2>
            <p className="welcome-split-center mt-2 text-xs sm:text-sm font-mono text-[#a1a6b3]">
              Type your prompt below to generate 4-up studio stills
            </p>
          </div>
        )}

        {/* Chatbot Conversation Thread */}
        {hasChat && (
          <div className="w-full max-w-3xl flex flex-col gap-4 pb-2">
            {messages.map((msg) =>
              msg.role === 'user' ? (
                <div key={msg.id} className="flex justify-end fade-up">
                  <div className="max-w-[85%] rounded-3xl rounded-br-md bg-[#23262f]/95 border border-white/15 px-4 py-3 shadow-lg flex flex-col gap-1.5">
                    <div className="flex items-center gap-2 text-[11px] font-mono text-[#a1a6b3]">
                      <UserIcon size={12} className="text-[#ead191]" />
                      <span>You · {msg.createdAt}</span>
                    </div>
                    <p className="text-sm text-white leading-relaxed whitespace-pre-wrap">
                      {msg.text}
                    </p>
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="flex justify-start fade-up">
                  <div className="w-full max-w-[95%] glass-card p-4 sm:p-5 border-white/15 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#ead191]">
                      <span className="inline-flex items-center gap-1.5">
                        <Sparkles size={12} />
                        <span>Anajak Studio · {msg.createdAt}</span>
                      </span>
                    </div>
                    {msg.status === 'generating' ? (
                      <SkeletonLoader variant="photo-grid" label="Rendering 4 variants..." />
                    ) : msg.photos && msg.photos.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {msg.photos.map((url, idx) => (
                          <div key={idx} className="rounded-2xl bg-[#101216] border border-white/10 p-2.5 flex flex-col gap-2.5">
                            <img
                              src={url}
                              alt={`Generated variant ${idx + 1}`}
                              className="w-full rounded-xl object-cover"
                            />
                            <div className="flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() => downloadDataUrl(url, `anajak-photo-${idx + 1}.png`)}
                                className="btn-obsidian min-h-[36px] px-3 py-1 text-xs font-bold"
                              >
                                <Download size={12} />
                                <span>Save PNG</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setStagedPhotoUrl(url);
                                  navigate('/generate-video');
                                }}
                                className="btn-gold min-h-[36px] px-3 py-1 text-xs"
                              >
                                <Clapperboard size={12} />
                                <span>Animate</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-[#d0d4e0]">{msg.text}</p>
                    )}
                  </div>
                </div>
              ),
            )}
            <div ref={chatEndRef} />
          </div>
        )}

        {/* Flow-down Ball -> Extend PromptBar */}
        <div className={isPrompting ? 'prompt-flow-down w-full relative z-30' : 'w-full relative z-30'}>
          <PromptBar
            value={prompt}
            onChange={setPrompt}
            onGenerate={handleGenerate}
            isGenerating={isGenerating}
            popoverUp={isPrompting}
            inputRef={inputRef}
            ratioOverride={ratioOverride}
            onRatioChange={setRatioOverride}
            onFocusChange={setPromptFocused}
            placeholder="Describe your still photograph..."
          />
        </div>

        {creditNotice && (
          <div className="w-full max-w-2xl rounded-2xl bg-[#ead191]/10 border border-[#ead191]/35 px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[#ead191]">
            <span>{creditNotice}</span>
            <Link to="/credits" className="font-bold underline hover:text-white">
              Top up →
            </Link>
          </div>
        )}

        {!isPrompting && (
          <div className="w-full mt-2 fade-up">
            <TemplateStrip
              variant="composer"
              category="photo"
              onSelect={handleSelectTemplate}
            />
          </div>
        )}
      </div>

      <AuthGateModal
        open={authGateOpen}
        onClose={() => setAuthGateOpen(false)}
        actionLabel="generate photos"
      />
    </StudioShell>
  );
}
