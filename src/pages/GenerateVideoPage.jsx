import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Play, Pause, Download, Volume2, Sparkles, User as UserIcon } from 'lucide-react';
import { StudioShell } from '../components/StudioShell';
import { PromptBar } from '../components/PromptBar';
import { TemplateStrip } from '../components/TemplateStrip';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { AuthGateModal } from '../components/AuthGateModal';
import { useStudio } from '../context/StudioContext';
import { useAuth } from '../context/AuthContext';
import {
  renderVideoFrame,
  renderPhotoMotionFrame,
  recordCanvasToWebm,
  downloadBlob,
} from '../utils/canvasMedia';
import { backend } from '../services/backend';

const SKY_STARS = [
  { top: '8%', left: '12%', size: 2.5, opacity: 0.8 },
  { top: '14%', left: '28%', size: 2, opacity: 0.65 },
  { top: '11%', left: '48%', size: 3, opacity: 0.85 },
  { top: '16%', left: '68%', size: 2, opacity: 0.7 },
  { top: '10%', left: '84%', size: 3.5, opacity: 0.9 },
  { top: '23%', left: '18%', size: 2, opacity: 0.6 },
  { top: '26%', left: '38%', size: 2.5, opacity: 0.75 },
  { top: '21%', left: '58%', size: 2, opacity: 0.7 },
  { top: '28%', left: '78%', size: 3, opacity: 0.85 },
  { top: '25%', left: '92%', size: 2, opacity: 0.65 },
  { top: '35%', left: '8%', size: 3, opacity: 0.8 },
  { top: '38%', left: '24%', size: 2, opacity: 0.6 },
  { top: '33%', left: '44%', size: 2.5, opacity: 0.75 },
  { top: '40%', left: '64%', size: 2, opacity: 0.65 },
  { top: '36%', left: '86%', size: 3, opacity: 0.85 },
  { top: '47%', left: '14%', size: 2, opacity: 0.7 },
  { top: '52%', left: '34%', size: 3, opacity: 0.8 },
  { top: '49%', left: '54%', size: 2, opacity: 0.6 },
  { top: '55%', left: '72%', size: 2.5, opacity: 0.75 },
  { top: '51%', left: '90%', size: 2, opacity: 0.7 },
  { top: '63%', left: '20%', size: 2.5, opacity: 0.75 },
  { top: '68%', left: '46%', size: 2, opacity: 0.6 },
  { top: '65%', left: '66%', size: 3, opacity: 0.85 },
  { top: '72%', left: '82%', size: 2, opacity: 0.65 },
];

function VideoRenderCard({ render }) {
  const canvasRef = useRef(null);
  const imgRef = useRef(null);
  const [imgVersion, setImgVersion] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportError, setExportError] = useState('');

  useEffect(() => {
    if (!render.photoUrl) {
      imgRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      imgRef.current = img;
      setImgVersion((v) => v + 1);
    };
    img.src = render.photoUrl;
  }, [render.photoUrl]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const loop = (now) => {
      const elapsed = isPlaying ? (now - start) / 1000 : 1.5;
      if (render.mode === 'photo' && imgRef.current) {
        renderPhotoMotionFrame(
          ctx,
          imgRef.current,
          canvas.width,
          canvas.height,
          (elapsed / 4) % 1,
          'Zoom In',
          70,
        );
      } else {
        renderVideoFrame(ctx, canvas.width, canvas.height, elapsed, {
          prompt: render.prompt,
          cameraMove: 'Push In',
          model: render.model,
          durationSec: 5,
        });
      }
      if (isPlaying) rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [render, isPlaying, imgVersion]);

  const handleExport = async () => {
    if (!canvasRef.current) return;
    setIsExporting(true);
    setExportError('');
    try {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const blob = await recordCanvasToWebm(
        canvas,
        (t) => {
          if (render.mode === 'photo' && imgRef.current) {
            return renderPhotoMotionFrame(
              ctx,
              imgRef.current,
              canvas.width,
              canvas.height,
              (t / 3) % 1,
              'Zoom In',
              70,
            );
          }
          return renderVideoFrame(ctx, canvas.width, canvas.height, t, {
            prompt: render.prompt,
            cameraMove: 'Push In',
            model: render.model,
            durationSec: 5,
          });
        },
        3,
      );
      downloadBlob(blob, 'anajak-generate-video.webm');
    } catch (err) {
      setExportError(err?.message || 'Video export is not supported in this browser.');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] text-[#ead191]">
          {render.model} · {render.effort} · {render.ratio}
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="btn-obsidian min-h-[36px] px-3.5 py-1 text-xs font-bold"
          >
            {isPlaying ? <Pause size={12} /> : <Play size={12} />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>

          <button
            type="button"
            onClick={handleExport}
            disabled={isExporting}
            className="btn-gold min-h-[36px] px-3.5 py-1 text-xs"
          >
            <Download size={12} />
            <span>{isExporting ? 'Exporting...' : 'Export WebM'}</span>
          </button>

          <Link
            to="/text-to-speech"
            className="btn-obsidian min-h-[36px] px-3 py-1 text-xs font-bold text-[#c299ff] border-[#8429ff]/35"
          >
            <Volume2 size={12} />
            <span>Voiceover</span>
          </Link>
        </div>
      </div>

      {exportError && (
        <p className="text-xs text-[#ff6b78]" role="alert">
          {exportError}
        </p>
      )}

      <div className="rounded-2xl overflow-hidden bg-[#101216] border border-white/10 flex justify-center">
        <canvas
          ref={canvasRef}
          width={render.w}
          height={render.h}
          className={`${
            render.ratio === '9:16'
              ? 'max-h-[400px] w-auto'
              : 'w-full h-auto max-h-[400px]'
          } object-contain`}
        />
      </div>
    </div>
  );
}

export function GenerateVideoPage() {
  const location = useLocation();
  const {
    stagedPhotoUrl,
    addCreation,
    conversations,
    activeConversationId,
    upsertConversation,
  } = useStudio();
  const { user, spendCredits, hasEnoughCredits } = useAuth();

  const [prompt, setPrompt] = useState(location.state?.prompt || '');
  const [ratioOverride, setRatioOverride] = useState('16:9');
  const [sourcePhotoUrl, setSourcePhotoUrl] = useState(() => stagedPhotoUrl || null);
  const [promptFocused, setPromptFocused] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [messages, setMessages] = useState([]);
  const [convId, setConvId] = useState(null);
  const [creditNotice, setCreditNotice] = useState('');
  const [authGateOpen, setAuthGateOpen] = useState(false);

  const inputRef = useRef(null);
  const chatEndRef = useRef(null);

  // Sync with selected conversation from Side Menu
  useEffect(() => {
    if (!activeConversationId) {
      setConvId(null);
      setMessages([]);
      return;
    }
    const found = conversations.find((c) => c.id === activeConversationId);
    if (found && found.tool === 'generate-video') {
      setConvId(found.id);
      setMessages(found.messages || []);
    }
  }, [activeConversationId, conversations]);

  useEffect(() => {
    if (messages.length > 0) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages]);

  const handleGenerate = async ({
    ratio = '16:9',
    model = 'Anajak Empire',
    modelId = 'empire',
    effort = 'Medium',
    referencePhoto = null,
  } = {}) => {
    if (!user) {
      setAuthGateOpen(true);
      return;
    }

    const activePhotoUrl = referencePhoto?.url || sourcePhotoUrl;
    const activeMode = activePhotoUrl ? 'photo' : 'text';
    const cost = modelId === 'soldier' ? 0 : activeMode === 'photo' ? 8 : 12;

    if (cost > 0 && !hasEnoughCredits(cost)) {
      setCreditNotice(`Not enough credits for ${model}. Switch to Anajak Soldier or top up.`);
      return;
    }
    setCreditNotice('');

    const clean = prompt.trim() || 'Golden light sweeping across obsidian water';
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsgId = `msg_u_${Date.now()}`;
    const aiMsgId = `msg_a_${Date.now() + 1}`;

    const userMsg = {
      id: userMsgId,
      role: 'user',
      text: clean,
      attachmentUrl: activePhotoUrl || null,
      model,
      effort,
      ratio,
      createdAt: nowTime,
    };

    const pendingAiMsg = {
      id: aiMsgId,
      role: 'assistant',
      status: 'generating',
      text: 'Directing frames and rendering motion clip...',
      createdAt: nowTime,
    };

    const nextWithPending = [...messages, userMsg, pendingAiMsg];
    setMessages(nextWithPending);
    setPrompt('');
    setSourcePhotoUrl(null);
    setIsGenerating(true);

    const activeId = upsertConversation({
      id: convId,
      tool: 'generate-video',
      title: messages[0]?.text || clean,
      messages: nextWithPending,
    });
    setConvId(activeId);

    try {
      await backend.submitGeneration({
        tool: activeMode === 'photo' ? 'photo-to-video' : 'text-to-video',
        prompt: clean,
        ratio,
        model,
        effort,
      });
      if (cost > 0) spendCredits(cost);

      const renderConfig = {
        mode: activeMode,
        photoUrl: activePhotoUrl || null,
        prompt: clean,
        ratio,
        model,
        effort,
        w: ratio === '9:16' ? 540 : 960,
        h: ratio === '9:16' ? 960 : 540,
      };

      const completedMessages = nextWithPending.map((m) =>
        m.id === aiMsgId
          ? {
              ...m,
              status: 'done',
              text: `Rendered ${ratio} clip with ${model} (${effort} effort).`,
              renderConfig,
            }
          : m,
      );
      setMessages(completedMessages);
      upsertConversation({
        id: activeId,
        tool: 'generate-video',
        title: messages[0]?.text || clean,
        messages: completedMessages,
      });

      addCreation({
        tool: 'generate-video',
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

  const hasChat = messages.length > 0;
  const isPrompting = promptFocused || prompt.trim().length > 0 || Boolean(sourcePhotoUrl) || hasChat;

  const skyBackground = (
    <div aria-hidden="true" className="pointer-events-none select-none fixed inset-0 z-0 overflow-hidden">
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 60% at 50% 105%, rgba(124,140,255,0.2) 0%, rgba(20,21,25,0.35) 55%, #141519 100%)',
        }}
      />
      <div
        className="sky-aurora-layer absolute -top-[10%] -left-[25%] w-[150%] h-[65%] rounded-full blur-[72px]"
        style={{
          background:
            'radial-gradient(circle at 38% 52%, rgba(132, 41, 255, 0.25) 0%, rgba(124, 140, 255, 0.16) 38%, rgba(234, 209, 145, 0.1) 68%, transparent 100%)',
        }}
      />
      <div className="sky-stars-layer absolute inset-0">
        {SKY_STARS.map((star, idx) => (
          <span
            key={idx}
            className="absolute rounded-full bg-white"
            style={{
              top: star.top,
              left: star.left,
              width: `${star.size}px`,
              height: `${star.size}px`,
              opacity: star.opacity,
              boxShadow: '0 0 8px rgba(255, 255, 255, 0.55)',
            }}
          />
        ))}
      </div>
    </div>
  );

  return (
    <StudioShell
      centered={!isPrompting}
      bottomDocked={isPrompting}
      hideHeader
      title="Generate video"
      subtitle="Describe a scene or attach a frame with + to animate."
      backgroundLayer={skyBackground}
    >
      <div className="w-full max-w-4xl mx-auto flex flex-col items-center gap-5">
        {/* Idle Center Title (before user clicks prompt bar) */}
        {!isPrompting && (
          <div className="text-center fade-up">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.05] border border-white/10 font-mono text-[11px] text-[#ead191] mb-3">
              <Sparkles size={12} />
              <span>ANAJAK VIDEO STUDIO</span>
            </div>
            <h1 className="font-bold-display uppercase text-3xl sm:text-5xl tracking-wide text-white leading-none">
              Generate{' '}
              <span className="font-sunday normal-case text-[#ead191]">video.</span>
            </h1>
            <p className="mt-2 text-sm text-[#a1a6b3]">
              Describe your scene or attach a still frame with + to animate it.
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
              Type your prompt below to start generating
            </p>
          </div>
        )}

        {/* Normal Chatbot Conversation Thread */}
        {hasChat && (
          <div className="w-full max-w-3xl flex flex-col gap-4 pb-2">
            {messages.map((msg) =>
              msg.role === 'user' ? (
                <div key={msg.id} className="flex justify-end fade-up">
                  <div className="max-w-[85%] rounded-3xl rounded-br-md bg-[#23262f]/95 border border-white/15 px-4 py-3 shadow-lg flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-[11px] font-mono text-[#a1a6b3]">
                      <UserIcon size={12} className="text-[#ead191]" />
                      <span>You · {msg.createdAt}</span>
                    </div>
                    {msg.attachmentUrl && (
                      <img
                        src={msg.attachmentUrl}
                        alt="Prompt reference"
                        className="w-36 h-24 object-cover rounded-xl border border-white/10"
                      />
                    )}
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
                      <SkeletonLoader variant="video" label="Generating video frames..." />
                    ) : msg.renderConfig ? (
                      <VideoRenderCard render={msg.renderConfig} />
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
            initialReferencePhoto={
              sourcePhotoUrl ? { name: 'Staged frame', url: sourcePhotoUrl } : null
            }
            onAttachmentChange={(photo) => {
              setSourcePhotoUrl(photo?.url || null);
            }}
            placeholder="Describe your video scene, camera movement, or attach a photo with +..."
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

        {/* Scrollable Style Templates (hidden when prompting) */}
        {!isPrompting && (
          <div className="w-full mt-2 fade-up">
            <TemplateStrip
              variant="composer"
              category="video"
              onSelect={handleSelectTemplate}
            />
          </div>
        )}
      </div>

      <AuthGateModal
        open={authGateOpen}
        onClose={() => setAuthGateOpen(false)}
        actionLabel="generate video clips"
      />
    </StudioShell>
  );
}
