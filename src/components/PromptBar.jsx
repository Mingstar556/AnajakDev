import { useRef, useState } from 'react';
import {
  ArrowRight,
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
    tier: 'Flagship · Highest tier',
    credits: '24 cr',
  },
  {
    id: 'next-gen',
    name: 'Anajak Next Gen',
    tier: 'Above medium',
    credits: '14 cr',
  },
  {
    id: 'engineer',
    name: 'Anajak Engineer',
    tier: 'Entrance model',
    credits: '6 cr',
  },
  {
    id: 'soldier',
    name: 'Anajak Soldier',
    tier: 'Free tier · Lite',
    credits: 'Free',
  },
];

export const EFFORT_STAGES = ['Low', 'Medium', 'High', 'Ultra'];

const RATIO_OPTIONS = [
  { value: '9:16', label: '9:16 Vertical' },
  { value: '16:9', label: '16:9 Horizontal' },
];

export function PromptBar({
  value,
  onChange,
  onGenerate,
  placeholder = 'Describe your scene...',
  isGenerating = false,
  compact = false,
}) {
  const { user } = useAuth();
  const [model, setModel] = useState(ANAJAK_MODELS[0]);
  const [ratio, setRatio] = useState('16:9');
  const [effortIdx, setEffortIdx] = useState(1); // 0: Low, 1: Medium, 2: High, 3: Ultra
  const [modelMenuOpen, setModelMenuOpen] = useState(false);
  const [addMenuOpen, setAddMenuOpen] = useState(false);
  const [referencePhoto, setReferencePhoto] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setReferencePhoto({ name: file.name, url: reader.result });
      }
    };
    reader.readAsDataURL(file);
    setAddMenuOpen(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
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

  return (
    <div className={`w-full ${compact ? 'max-w-[600px]' : 'max-w-4xl'} mx-auto relative`}>
      <form
        onSubmit={handleSubmit}
        className={`glass-card glass-card-hover ${compact ? 'p-3' : 'p-4'} rounded-3xl border-white/15 shadow-2xl flex flex-col gap-3`}
      >
        {referencePhoto && (
          <div className="flex items-center gap-2.5 px-1 pt-0.5 pop-open">
            <div className="relative inline-flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-[#15151b] border border-white/20">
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
                onClick={() => setReferencePhoto(null)}
                aria-label="Remove reference photo"
                className="w-5 h-5 rounded-full hover:bg-white/10 grid place-items-center text-[#a1a6b3] hover:text-white transition-colors cursor-pointer"
              >
                <X size={12} />
              </button>
            </div>
          </div>
        )}

        {/* Row 1: Add Photo + Prompt Input + Model Picker + Generate */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setAddMenuOpen((o) => !o);
                setModelMenuOpen(false);
              }}
              aria-label="Add reference photo"
              title="Add reference photo"
              className={`w-10 h-10 shrink-0 rounded-full border grid place-items-center transition-all cursor-pointer ${
                addMenuOpen
                  ? 'bg-white text-[#141519] border-white rotate-45'
                  : 'bg-[#1f2129] text-white border-white/15 hover:border-white/35 hover:scale-105'
              }`}
            >
              <Plus size={17} />
            </button>

            {addMenuOpen && (
              <div className="absolute left-0 top-12 z-50 w-56 rounded-2xl bg-[#1b1d23] p-2 border border-white/15 shadow-2xl pop-open flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-white hover:bg-white/10 transition-colors flex items-center gap-2.5 cursor-pointer"
                >
                  <ImageIcon size={14} className="text-[#ead191]" />
                  <span>Upload reference photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setReferencePhoto({
                      name: 'Studio sample frame',
                      url: createSampleStudioPhotoDataUrl(0),
                    });
                    setAddMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#a1a6b3] hover:text-white hover:bg-white/10 transition-colors flex items-center gap-2.5 cursor-pointer"
                >
                  <ImageIcon size={14} className="text-[#a1a6b3]" />
                  <span>Use studio sample</span>
                </button>
              </div>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            aria-label="Prompt input"
            className="order-first sm:order-none w-full sm:w-auto sm:flex-1 min-w-0 h-11 bg-transparent border-0 text-[#f5f6f8] placeholder-[#707584] text-sm sm:text-base outline-none px-1.5"
          />

          {/* Model Selection Dropdown Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setModelMenuOpen((o) => !o);
                setAddMenuOpen(false);
              }}
              aria-label="Select Anajak model"
              className="btn-obsidian px-3.5 h-10 text-xs font-bold shrink-0 whitespace-nowrap"
            >
              <Cpu size={13} className="text-[#ead191]" />
              <span>{model.name}</span>
              <ChevronDown
                size={13}
                className={`transition-transform duration-200 ${
                  modelMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {modelMenuOpen && (
              <div className="absolute right-0 top-12 z-50 w-64 rounded-2xl bg-[#1b1d23] p-1.5 border border-white/15 shadow-2xl pop-open flex flex-col gap-1 text-left">
                {ANAJAK_MODELS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setModel(opt);
                      setModelMenuOpen(false);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      model.id === opt.id
                        ? 'bg-[#8429ff]/25 text-white border border-[#8429ff]/50'
                        : 'text-[#d0d4e0] hover:bg-white/10'
                    }`}
                  >
                    <div>
                      <div className="font-bold leading-tight">{opt.name}</div>
                      <div className="text-[10px] text-[#a1a6b3]">{opt.tier}</div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="font-mono text-[10px] text-[#ead191]">{opt.credits}</span>
                      {model.id === opt.id && <Check size={12} className="text-[#22e56b]" />}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="btn-gold h-10 px-5 text-xs sm:text-sm shrink-0"
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full border-2 border-[#141519]/30 border-t-[#141519] animate-spin" />
                Rendering
              </span>
            ) : user ? (
              <>
                <span>Generate</span>
                <ArrowRight size={14} />
              </>
            ) : (
              <>
                <Lock size={13} />
                <span>Generate</span>
              </>
            )}
          </button>
        </div>

        {/* Row 2 Below Prompt Bar: 2 Ratios (9:16 & 16:9) + 4-Stage Effort Bar (Low -> Ultra) */}
        <div className="pt-2.5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          {/* 2 Ratio Options: Vertical 9:16 & Horizontal 16:9 */}
          <div className="flex items-center gap-1.5" role="group" aria-label="Aspect ratio">
            {RATIO_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => setRatio(opt.value)}
                className={`px-3 py-1 rounded-full font-mono text-[11px] font-bold transition-colors cursor-pointer ${
                  ratio === opt.value
                    ? 'bg-white text-[#141519]'
                    : 'bg-white/[0.05] text-[#a1a6b3] hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* 4-Stage Effort Bar: Low -> Medium -> High -> Ultra */}
          <div className="flex items-center gap-2" role="group" aria-label="Render effort level">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#a1a6b3]">
              Effort
            </span>
            <div className="inline-flex items-center p-0.5 rounded-full bg-[#101216] border border-white/10">
              {EFFORT_STAGES.map((stage, idx) => (
                <button
                  key={stage}
                  type="button"
                  onClick={() => setEffortIdx(idx)}
                  className={`px-2.5 py-0.5 rounded-full font-mono text-[10px] font-bold transition-all cursor-pointer ${
                    effortIdx === idx
                      ? 'bg-[#8429ff] text-white shadow-sm'
                      : idx < effortIdx
                        ? 'text-[#c299ff]'
                        : 'text-[#707584] hover:text-white'
                  }`}
                >
                  {stage}
                </button>
              ))}
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
