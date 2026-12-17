import { useRef, useState } from 'react';
import {
  ArrowRight,
  Lock,
  Plus,
  Image as ImageIcon,
  Maximize2,
  ChevronDown,
  Check,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createSampleStudioPhotoDataUrl } from '../utils/canvasMedia';

const RATIOS = [
  { value: '16:9', label: '16:9 Widescreen' },
  { value: '9:16', label: '9:16 Vertical' },
  { value: '1:1', label: '1:1 Square' },
];

export function PromptBar({
  value,
  onChange,
  onGenerate,
  placeholder = 'Describe your scene, camera move, or subject...',
  isGenerating = false,
  compact = false,
}) {
  const { user } = useAuth();
  const [ratio, setRatio] = useState('16:9');
  const [ratioMenuOpen, setRatioMenuOpen] = useState(false);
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
    e.target.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setRatioMenuOpen(false);
    setAddMenuOpen(false);
    onGenerate({ ratio, referencePhoto });
  };

  return (
    <div className={`w-full ${compact ? 'max-w-[540px]' : 'max-w-4xl'} mx-auto relative`}>
      <form
        onSubmit={handleSubmit}
        className={`glass-card glass-card-hover ${compact ? 'p-2.5 pl-3' : 'p-3.5 pl-4'} rounded-3xl border-white/15 shadow-2xl flex flex-col gap-3`}
      >
        {referencePhoto && (
          <div className="flex items-center gap-2.5 px-2 pt-1 pop-open">
            <div className="relative inline-flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-[#15151b] border border-[#c8a45d]/30">
              <img
                src={referencePhoto.url}
                alt="Reference frame"
                className="w-7 h-7 rounded-full object-cover"
              />
              <span className="text-xs text-[#f2f0eb] max-w-[180px] truncate">
                {referencePhoto.name}
              </span>
              <button
                type="button"
                onClick={() => setReferencePhoto(null)}
                aria-label="Remove reference photo"
                className="w-5 h-5 rounded-full hover:bg-white/10 grid place-items-center text-[#a29e95] hover:text-[#f2f0eb] transition-colors cursor-pointer"
              >
                <X size={12} />
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          {/* Add Reference Photo (+) Button */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setAddMenuOpen((o) => !o);
                setRatioMenuOpen(false);
              }}
              aria-label="Add reference photo"
              title="Add reference photo"
              className={`w-10 h-10 shrink-0 rounded-full border grid place-items-center transition-all cursor-pointer ${
                addMenuOpen
                  ? 'bg-white text-[#141519] border-white rotate-45'
                  : 'bg-[#1f2129] text-white border-white/15 hover:border-white/35 hover:scale-105'
              }`}
            >
              <Plus size={18} />
            </button>

            {addMenuOpen && (
              <div className="absolute left-0 top-12 z-50 w-56 rounded-2xl bg-[#1b1d23] p-2 border border-white/15 shadow-2xl pop-open flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#f2f0eb] hover:bg-white/10 transition-colors flex items-center gap-2.5 cursor-pointer"
                >
                  <ImageIcon size={14} className="text-[#dfc07c]" />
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
                  className="w-full text-left px-3 py-2 rounded-xl text-xs text-[#a29e95] hover:text-[#f2f0eb] hover:bg-white/10 transition-colors flex items-center gap-2.5 cursor-pointer"
                >
                  <ImageIcon size={14} className="text-[#a29e95]" />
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
            className="order-first sm:order-none w-full sm:w-auto sm:flex-1 min-w-0 h-11 bg-transparent border-0 text-[#f2f0eb] placeholder-[#6c6860] text-sm sm:text-base outline-none px-1"
          />

          {/* Selectable Ratio Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setRatioMenuOpen((o) => !o);
                setAddMenuOpen(false);
              }}
              className="btn-obsidian px-3.5 h-10 text-xs font-mono shrink-0"
            >
              <Maximize2 size={12} className="text-[#dfc07c]" />
              <span>{ratio}</span>
              <ChevronDown
                size={13}
                className={`transition-transform duration-200 ${
                  ratioMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {ratioMenuOpen && (
              <div className="absolute right-0 top-12 z-50 w-44 rounded-2xl bg-[#1b1d23] p-1.5 border border-white/15 shadow-2xl pop-open flex flex-col gap-1">
                {RATIOS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      setRatio(opt.value);
                      setRatioMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      ratio === opt.value
                        ? 'bg-[#c8a45d]/20 text-[#dfc07c] font-semibold'
                        : 'text-[#a29e95] hover:text-[#f2f0eb] hover:bg-white/10'
                    }`}
                  >
                    <span>{opt.label}</span>
                    {ratio === opt.value && <Check size={13} />}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={isGenerating}
            className="btn-gold h-11 px-6 text-sm shrink-0"
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">
                <span className="w-3.5 h-3.5 rounded-full border-2 border-[#070709]/30 border-t-[#070709] animate-spin" />
                Rendering
              </span>
            ) : user ? (
              <>
                <span>Generate</span>
                <ArrowRight size={15} />
              </>
            ) : (
              <>
                <Lock size={14} />
                <span>Generate</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
