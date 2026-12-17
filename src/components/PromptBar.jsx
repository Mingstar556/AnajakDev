import { useEffect, useRef, useState } from 'react';
import {
  ArrowUp,
  Lock,
  Plus,
  Image as ImageIcon,
  Cpu,
  ChevronDown,
  Check,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createSampleStudioPhotoDataUrl } from '../utils/canvasMedia';

export const ANAJAK_MODELS = [
  {
    id: 'empire',
    name: 'Anajak Empire',
    tier: 'Flagship · MMO & Business plans',
  },
  {
    id: 'next-gen',
    name: 'Anajak Next Gen',
    tier: 'Balanced · Fast motion',
  },
  {
    id: 'engineer',
    name: 'Anajak Engineer',
    tier: 'Precision · Entrance',
  },
  {
    id: 'soldier',
    name: 'Anajak Soldier',
    tier: 'Lite · Instant draft',
  },
];

export const EFFORT_STAGES = ['Low', 'Medium', 'High', 'Ultra'];

const RATIO_OPTIONS = [
  { value: '16:9', label: '16:9' },
  { value: '9:16', label: '9:16' },
];

const ALLOWED_IMAGE_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;

export function PromptBar({
  value,
  onChange,
  onGenerate,
  placeholder = 'Describe your scene...',
  isGenerating = false,
  compact = false,
  popoverUp = false,
  onFocusChange,
  onAttachmentChange,
  inputRef: externalInputRef,
  ratioOverride,
  onRatioChange,
  initialReferencePhoto = null,
}) {
  const { user } = useAuth();
  const [model, setModel] = useState(ANAJAK_MODELS[0]);
  const [internalRatio, setInternalRatio] = useState('16:9');
  const ratio = ratioOverride || internalRatio;
  const setRatio = (next) => {
    setInternalRatio(next);
    onRatioChange?.(next);
  };

  const [effortIdx, setEffortIdx] = useState(1); // 0: Low, 1: Medium, 2: High, 3: Ultra
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [referencePhoto, setReferencePhoto] = useState(initialReferencePhoto);
  const [isFocused, setIsFocused] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const wrapperRef = useRef(null);
  const fileInputRef = useRef(null);
  const localInputRef = useRef(null);
  const textareaRef = externalInputRef || localInputRef;

  useEffect(() => {
    if (initialReferencePhoto) {
      setReferencePhoto(initialReferencePhoto);
    }
  }, [initialReferencePhoto]);

  // Auto-resize textarea cleanly up to max-h-44 with custom scrollbar for long text
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const maxH = compact ? 96 : 176;
    el.style.height = `${Math.min(el.scrollHeight, maxH)}px`;
  }, [value, compact, textareaRef]);

  useEffect(() => {
    const onPointerDown = (e) => {
      if (!wrapperRef.current?.contains(e.target)) {
        setModelMenuOpen(false);
        setAddMenuOpen(false);
        setIsFocused(false);
        onFocusChange?.(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setModelMenuOpen(false);
        setAddMenuOpen(false);
        if (isFocused) {
          setIsFocused(false);
          onFocusChange?.(false);
          textareaRef.current?.blur();
        }
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isFocused, onFocusChange, textareaRef]);

  const updateReferencePhoto = (nextPhoto) => {
    setReferencePhoto(nextPhoto);
    onAttachmentChange?.(nextPhoto);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setUploadError('Use PNG, JPG, or WebP images.');
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setUploadError('Image must be 10 MB or smaller.');
      return;
    }
    setUploadError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateReferencePhoto({ name: file.name, url: reader.result });
      }
    };
    reader.readAsDataURL(file);
    setAddMenuOpen(false);
  };

  const submitPrompt = () => {
    setModelMenuOpen(false);
    setAddMenuOpen(false);
    onGenerate({
      ratio,
      model: model.name,
      modelId: model.id,
      effort: EFFORT_STAGES[effortIdx],
      referencePhoto,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    submitPrompt();
  };

  const isElevated = addMenuOpen || modelMenuOpen || isFocused;
  const popoverPosClass = popoverUp ? 'bottom-[calc(100%+10px)]' : 'top-12';

  return (
    <div
      ref={wrapperRef}
      className={`w-full mx-auto relative transition-[max-width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        compact ? 'max-w-[600px]' : 'max-w-3xl'
      } ${isElevated ? 'z-30' : 'z-20'}`}
    >
      <form
        onSubmit={handleSubmit}
        onClick={() => {
          if (!isFocused) {
            setIsFocused(true);
            onFocusChange?.(true);
            textareaRef.current?.focus();
          }
        }}
        className={`glass-card relative flex flex-col gap-2.5 transition-[border-color,box-shadow] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          compact ? 'p-3 rounded-3xl' : 'p-3.5 sm:p-4 rounded-[26px]'
        } ${
          isFocused
            ? 'border-white/30 ring-1 ring-[#7c8cff]/35 shadow-[0_24px_80px_rgba(0,0,0,0.85)]'
            : 'border-white/15 shadow-2xl hover:border-white/28 cursor-text'
        }`}
      >
        {referencePhoto && (
          <div className="flex items-center gap-2.5 px-1 pt-0.5 pop-open">
            <div className="relative inline-flex items-center gap-2 pl-1.5 pr-1.5 py-1 rounded-full bg-[#15151b] border border-white/20">
              <img
                src={referencePhoto.url}
                alt="Reference frame"
                className="w-6 h-6 rounded-full object-cover"
              />
              <span className="text-xs text-[#f5f6f8] max-w-[180px] truncate">
                {referencePhoto.name}
              </span>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  updateReferencePhoto(null);
                }}
                aria-label="Remove reference photo"
                className="w-7 h-7 rounded-full hover:bg-white/10 grid place-items-center text-[#a1a6b3] hover:text-white transition-colors cursor-pointer"
              >
                <X size={13} />
              </button>
            </div>
          </div>
        )}

        {uploadError && (
          <div className="px-2 text-xs text-[#ff6b78]" role="alert">
            {uploadError}
          </div>
        )}

        {/* Top Area: Spacious Long-Text AI Composer with Scrollbar */}
        <textarea
          ref={textareaRef}
          rows={compact ? 1 : 2}
          maxLength={2000}
          value={value}
          onFocus={() => {
            setIsFocused(true);
            setModelMenuOpen(false);
            setAddMenuOpen(false);
            onFocusChange?.(true);
          }}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              submitPrompt();
            }
          }}
          placeholder={placeholder}
          aria-label="Prompt input"
          className={`prompt-scrollbar w-full bg-transparent border-0 text-[#f5f6f8] placeholder-[#707584] text-base outline-none px-1.5 py-1 resize-none overflow-y-auto leading-relaxed ${
            compact ? 'min-h-[44px] max-h-24' : 'min-h-[54px] max-h-44'
          }`}
        />

        {/* Bottom Toolbar: Left = Attach + Model (+ Effort Slider inside), Right = Ratio + Generate */}
        <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-white/[0.08]">
          {/* Left Side: + Attach & Model Selection (with Effort bar inside) */}
          <div className="flex items-center gap-2 min-w-0">
            <div className={popoverUp ? '' : 'relative'}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAddMenuOpen((o) => !o);
                  setModelMenuOpen(false);
                }}
                aria-label="Add reference photo"
                aria-expanded={addMenuOpen}
                aria-haspopup="menu"
                title="Add reference photo"
                className={`w-10 h-10 shrink-0 rounded-full border grid place-items-center transition-[transform,background-color,border-color] duration-200 cursor-pointer ${
                  addMenuOpen
                    ? 'bg-white text-[#141519] border-white rotate-45'
                    : 'bg-[#1f2129] text-white border-white/15 hover:border-white/35'
                }`}
              >
                <Plus size={16} />
              </button>

              {addMenuOpen && (
                <div
                  role="menu"
                  onClick={(e) => e.stopPropagation()}
                  className={`absolute left-0 ${popoverPosClass} z-50 w-56 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#1b1d23] p-2 border border-white/15 shadow-2xl pop-open flex flex-col gap-1`}
                >
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full min-h-[42px] text-left px-3 py-2 rounded-xl text-xs text-white hover:bg-white/10 transition-colors flex items-center gap-2.5 cursor-pointer"
                  >
                    <ImageIcon size={14} className="text-[#ead191]" />
                    <span>Upload reference photo</span>
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      updateReferencePhoto({
                        name: 'Studio sample frame',
                        url: createSampleStudioPhotoDataUrl(0),
                      });
                      setAddMenuOpen(false);
                    }}
                    className="w-full min-h-[42px] text-left px-3 py-2 rounded-xl text-xs text-[#a1a6b3] hover:text-white hover:bg-white/10 transition-colors flex items-center gap-2.5 cursor-pointer"
                  >
                    <ImageIcon size={14} className="text-[#a1a6b3]" />
                    <span>Use studio sample</span>
                  </button>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {/* Model Selection + Effort Slider Inside */}
            <div className={`${popoverUp ? '' : 'relative'} min-w-0`}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setModelMenuOpen((o) => !o);
                  setAddMenuOpen(false);
                }}
                aria-label="Select model and effort"
                aria-expanded={modelMenuOpen}
                aria-haspopup="dialog"
                className="btn-obsidian px-3 h-10 text-xs font-bold shrink-0 whitespace-nowrap"
              >
                <Cpu size={13} className="text-[#ead191] shrink-0" />
                <span className="max-w-[110px] sm:max-w-none truncate">{model.name}</span>
                <span className="hidden sm:inline font-mono text-[10px] text-[#a1a6b3]">
                  · {EFFORT_STAGES[effortIdx]}
                </span>
                <ChevronDown
                  size={13}
                  className={`shrink-0 transition-transform duration-200 ${
                    modelMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {modelMenuOpen && (
                <div
                  role="dialog"
                  aria-label="Model and effort settings"
                  onClick={(e) => e.stopPropagation()}
                  className={`absolute left-0 ${popoverPosClass} z-50 w-72 max-w-[calc(100vw-2rem)] rounded-2xl bg-[#1b1d23] p-2.5 border border-white/15 shadow-2xl pop-open flex flex-col gap-2 text-left`}
                >
                  <div className="flex flex-col gap-1">
                    {ANAJAK_MODELS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setModel(opt)}
                        className={`w-full min-h-[42px] px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                          model.id === opt.id
                            ? 'bg-[#8429ff]/25 text-white border border-[#8429ff]/50'
                            : 'text-[#d0d4e0] hover:bg-white/10'
                        }`}
                      >
                        <div>
                          <div className="font-bold leading-tight">{opt.name}</div>
                          <div className="text-[10px] text-[#a1a6b3]">{opt.tier}</div>
                        </div>
                        {model.id === opt.id && <Check size={13} className="text-[#22e56b] shrink-0" />}
                      </button>
                    ))}
                  </div>

                  {/* Effort Scroll / Range Bar inside Model Selection */}
                  <div className="pt-2 border-t border-white/10 px-1">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#a1a6b3]">
                        Effort Level
                      </span>
                      <span className="font-mono text-[11px] font-bold text-[#ead191]">
                        {EFFORT_STAGES[effortIdx]}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={3}
                      step={1}
                      value={effortIdx}
                      onChange={(e) => setEffortIdx(Number(e.target.value))}
                      aria-label="Effort level slider"
                      className="w-full accent-[#8429ff] cursor-pointer"
                    />
                    <div className="flex justify-between font-mono text-[10px] text-[#707584] mt-0.5">
                      {EFFORT_STAGES.map((stage, idx) => (
                        <button
                          key={stage}
                          type="button"
                          onClick={() => setEffortIdx(idx)}
                          className={`cursor-pointer transition-colors ${
                            effortIdx === idx ? 'text-white font-bold' : 'hover:text-[#a1a6b3]'
                          }`}
                        >
                          {stage}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Side: Ratio Selection (left of Generate) + Generate Button */}
          <div className="flex items-center gap-2 shrink-0">
            <div
              className="inline-flex items-center p-0.5 rounded-full bg-[#101216] border border-white/12"
              role="group"
              aria-label="Aspect ratio"
            >
              {RATIO_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  aria-pressed={ratio === opt.value}
                  onClick={(e) => {
                    e.stopPropagation();
                    setRatio(opt.value);
                  }}
                  className={`min-h-[34px] px-2.5 py-1 rounded-full font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                    ratio === opt.value
                      ? 'bg-white text-[#141519]'
                      : 'text-[#a1a6b3] hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <button
              type="submit"
              disabled={isGenerating}
              onClick={(e) => e.stopPropagation()}
              className="btn-gold min-h-[40px] px-4 sm:px-5 text-xs sm:text-sm shrink-0 whitespace-nowrap"
            >
              {isGenerating ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 rounded-full border-2 border-[#141519]/30 border-t-[#141519] animate-spin" />
                  <span className="hidden sm:inline">Rendering</span>
                </span>
              ) : user ? (
                <>
                  <span>Generate</span>
                  <ArrowUp size={15} />
                </>
              ) : (
                <>
                  <Lock size={13} />
                  <span>Generate</span>
                </>
              )}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
