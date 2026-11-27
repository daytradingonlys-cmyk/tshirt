import React, { useState } from 'react';
import {
  Sparkles,
  Upload,
  Image as ImageIcon,
  Wand2,
  CheckCircle2,
  RefreshCw,
  Tag,
  Palette,
  Lightbulb,
} from 'lucide-react';
import { PRESET_STICKERS, PresetSticker } from '../data/apparelData';
import { PlacedSticker } from '../types/apparel';

interface AIStudioStickerGeneratorProps {
  onAddSticker: (sticker: PlacedSticker) => void;
  activeStickersCount: number;
}

export const AIStudioStickerGenerator: React.FC<AIStudioStickerGeneratorProps> = ({
  onAddSticker,
  activeStickersCount,
}) => {
  const [activeTab, setActiveTab] = useState<'ai' | 'upload' | 'library'>('ai');
  const [prompt, setPrompt] = useState<string>('Cyberpunk robotic tiger with glowing neon circuitry');
  const [style, setStyle] = useState<string>('Streetwear Graffiti');
  const [colorMood, setColorMood] = useState<string>('Vibrant Neon');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [isEnhancing, setIsEnhancing] = useState<boolean>(false);
  const [enhancedSuggestions, setEnhancedSuggestions] = useState<string[]>([]);
  const [previewSvg, setPreviewSvg] = useState<string | null>(PRESET_STICKERS[0].svg);
  const [generatedMeta, setGeneratedMeta] = useState<{
    title: string;
    tags: string[];
    printAdvice: string;
  }>({
    title: 'Dead Inside, But Still Caffeinated',
    tags: ['Skeleton Coffee', 'Pop Graphic', 'DTG Print'],
    printAdvice: 'Perfect for crisp black screenprint or DTG transfer on snow white cotton.',
  });

  const STYLE_OPTIONS = [
    'Streetwear Graffiti',
    'Neo-Tokyo Anime',
    'Cyberpunk Glitch',
    'Vintage 90s Grunge',
    'Minimalist Bauhaus',
    'Acid Y2K Chrome',
    'Dark Botanical',
    'Varsity Athletic',
  ];

  const COLOR_MOODS = [
    'Vibrant Neon',
    'Pastel Muted',
    'High Contrast Monochrome',
    'Vintage Sun-Bleached',
    'Cyberpunk Acid',
  ];

  const handleEnhancePrompt = async () => {
    if (!prompt.trim()) return;
    setIsEnhancing(true);
    try {
      const res = await fetch('/api/ai/enhance-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea: prompt, style }),
      });
      const data = await res.json();
      if (data.enhancedPrompt) {
        setPrompt(data.enhancedPrompt);
      }
      if (data.suggestions) {
        setEnhancedSuggestions(data.suggestions);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsEnhancing(false);
    }
  };

  const handleGenerateSticker = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    try {
      const res = await fetch('/api/ai/generate-sticker', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, style, colorMood }),
      });
      const data = await res.json();
      if (data.svg) {
        setPreviewSvg(data.svg);
        setGeneratedMeta({
          title: data.title || `${prompt.slice(0, 18)} Graphic`,
          tags: data.tags || [style, 'Vector Decal'],
          printAdvice: data.printAdvice || 'Optimal for DTG or DTF on heavy combed cotton.',
        });

        const svgUrl = `data:image/svg+xml;utf8,${encodeURIComponent(data.svg)}`;
        const newSticker: PlacedSticker = {
          id: `ai-${Date.now()}`,
          url: svgUrl,
          name: data.title || 'AI Sticker',
          placement: 'chest-center',
          posX: 0,
          posY: 0,
          scale: 1.0,
          rotation: 0,
          printTechnique: 'DTG-Soft',
          hasDieCutBorder: true,
          borderWidth: 4,
          opacity: 1,
        };
        onAddSticker(newSticker);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setPreviewSvg(result);
      setGeneratedMeta({
        title: file.name.replace(/\.[^/.]+$/, ''),
        tags: ['Custom Upload', file.type.split('/')[1] || 'Image'],
        printAdvice: 'Ensure transparent background for optimal DTG ink laydown.',
      });

      const newSticker: PlacedSticker = {
        id: `upload-${Date.now()}`,
        url: result,
        name: file.name.slice(0, 16),
        placement: 'chest-center',
        posX: 0,
        posY: 0,
        scale: 1.0,
        rotation: 0,
        printTechnique: 'DTF-HighVibrancy',
        hasDieCutBorder: false,
        borderWidth: 0,
        opacity: 1,
      };
      onAddSticker(newSticker);
    };
    reader.readAsDataURL(file);
  };

  const handleSelectPreset = (preset: PresetSticker) => {
    setPreviewSvg(preset.svg);
    setGeneratedMeta({
      title: preset.name,
      tags: [preset.category, 'Vector Ready'],
      printAdvice: 'Perfect vector precision for Direct-to-Garment or heat transfer.',
    });

    const svgUrl = `data:image/svg+xml;utf8,${encodeURIComponent(preset.svg)}`;
    const newSticker: PlacedSticker = {
      id: `preset-${preset.id}-${Date.now()}`,
      url: svgUrl,
      name: preset.name,
      placement: 'chest-center',
      posX: 0,
      posY: 0,
      scale: 1.0,
      rotation: 0,
      printTechnique: 'DTG-Soft',
      hasDieCutBorder: true,
      borderWidth: 4,
      opacity: 1,
    };
    onAddSticker(newSticker);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* iOS Segmented Mode Tabs in Warm White & Amber */}
      <div className="glass-panel-light p-1.5 rounded-2xl flex items-center gap-1 border border-amber-200/60 shadow-xs">
        <button
          onClick={() => setActiveTab('ai')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
            activeTab === 'ai'
              ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 shadow-md border border-amber-300'
              : 'text-slate-600 hover:text-slate-950 hover:bg-amber-50/60'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-700" />
          <span>AI Graphic Studio</span>
        </button>
        <button
          onClick={() => setActiveTab('upload')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
            activeTab === 'upload'
              ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 shadow-md border border-amber-300'
              : 'text-slate-600 hover:text-slate-950 hover:bg-amber-50/60'
          }`}
        >
          <Upload className="w-4 h-4 text-amber-700" />
          <span>Upload Sticker</span>
        </button>
        <button
          onClick={() => setActiveTab('library')}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all ${
            activeTab === 'library'
              ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-slate-950 shadow-md border border-amber-300'
              : 'text-slate-600 hover:text-slate-950 hover:bg-amber-50/60'
          }`}
        >
          <ImageIcon className="w-4 h-4 text-amber-700" />
          <span>Sticker Vault</span>
        </button>
      </div>

      {/* Tab 1: AI Prompt Generator */}
      {activeTab === 'ai' && (
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-slate-700">
              <label htmlFor="promptInput" className="flex items-center gap-1.5">
                <Wand2 className="w-3.5 h-3.5 text-amber-600" />
                <span>Prompt Your Apparel Graphic:</span>
              </label>
              <button
                type="button"
                onClick={handleEnhancePrompt}
                disabled={isEnhancing}
                className="text-xs text-amber-700 hover:text-amber-800 flex items-center gap-1 font-extrabold transition-colors disabled:opacity-50"
              >
                <Sparkles className={`w-3.5 h-3.5 ${isEnhancing ? 'animate-spin text-amber-500' : ''}`} />
                <span>{isEnhancing ? 'Enhancing...' : 'AI Enhance Prompt'}</span>
              </button>
            </div>
            <div className="relative">
              <textarea
                id="promptInput"
                rows={3}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Describe your graphic (e.g., Cyberpunk tiger, retro sunflower skull, neon anime kanji)..."
                className="w-full bg-white border border-amber-200/80 rounded-2xl p-3.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-xs resize-none transition-all"
              />
            </div>

            {enhancedSuggestions.length > 0 && (
              <div className="flex flex-col gap-1.5 mt-1">
                <span className="text-[11px] text-slate-500 flex items-center gap-1 font-semibold">
                  <Lightbulb className="w-3 h-3 text-amber-500" />
                  Stylistic Variations (Click to use):
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {enhancedSuggestions.map((sug, i) => (
                    <button
                      key={i}
                      onClick={() => setPrompt(sug)}
                      className="text-xs bg-amber-50 hover:bg-amber-100 border border-amber-300 text-amber-900 px-2.5 py-1 rounded-lg text-left font-medium transition-all"
                    >
                      {sug}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Aesthetic Style Chips */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-amber-600" />
              Streetwear Aesthetic:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {STYLE_OPTIONS.map((st) => (
                <button
                  key={st}
                  onClick={() => setStyle(st)}
                  className={`text-xs px-3 py-1.5 rounded-xl font-bold transition-all ${
                    style === st
                      ? 'bg-amber-500 text-slate-950 shadow-sm border border-amber-600'
                      : 'bg-white border border-amber-200 text-slate-700 hover:text-slate-950 hover:bg-amber-50'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* Color Mood Chips */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-amber-600" />
              Palette Harmony:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {COLOR_MOODS.map((cm) => (
                <button
                  key={cm}
                  onClick={() => setColorMood(cm)}
                  className={`text-xs px-2.5 py-1 rounded-lg font-semibold transition-all ${
                    colorMood === cm
                      ? 'bg-yellow-400 text-slate-950 shadow-xs border border-yellow-500'
                      : 'bg-white/80 border border-amber-200 text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cm}
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button in Warm Yellow Gradient */}
          <button
            onClick={handleGenerateSticker}
            disabled={isGenerating || !prompt.trim()}
            className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-500 hover:to-yellow-500 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/25 border border-amber-300 flex items-center justify-center gap-2.5 transition-all transform active:scale-[0.98] disabled:opacity-60 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                <span>Generating Vector Graphic with AI...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-slate-950" />
                <span>Generate & Place on 3D Garment</span>
              </>
            )}
          </button>
        </div>
      )}

      {/* Tab 2: User Image Upload */}
      {activeTab === 'upload' && (
        <div className="flex flex-col gap-4">
          <label className="border-2 border-dashed border-amber-300 hover:border-amber-500 rounded-3xl p-8 flex flex-col items-center justify-center gap-3 cursor-pointer bg-amber-50/40 hover:bg-amber-50/80 transition-all group shadow-xs">
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/svg+xml"
              onChange={handleFileUpload}
              className="hidden"
            />
            <div className="w-14 h-14 rounded-2xl bg-amber-100 border border-amber-300 flex items-center justify-center text-amber-700 group-hover:scale-110 transition-transform shadow-sm">
              <Upload className="w-7 h-7" />
            </div>
            <div className="text-center">
              <p className="text-sm font-bold text-slate-800">
                Click to upload or drag & drop custom sticker
              </p>
              <p className="text-xs text-slate-500 mt-1">
                PNG, SVG, JPG, WebP (Transparent PNG recommended for best 3D drape)
              </p>
            </div>
          </label>
        </div>
      )}

      {/* Tab 3: Curated Sticker Library */}
      {activeTab === 'library' && (
        <div className="flex flex-col gap-3">
          <p className="text-xs text-slate-600 font-medium">
            Click any curated vector artwork to immediately test and position on your 3D t-shirt:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-h-[280px] overflow-y-auto pr-1">
            {PRESET_STICKERS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => handleSelectPreset(preset)}
                className="glass-card-interactive p-2.5 rounded-2xl flex flex-col items-center gap-2 group text-left border border-amber-200/60 hover:border-amber-400 bg-white"
              >
                <div
                  className="w-16 h-16 rounded-xl overflow-hidden bg-amber-50/70 border border-amber-100 flex items-center justify-center p-1.5 shadow-inner"
                  dangerouslySetInnerHTML={{ __html: preset.svg }}
                />
                <div className="w-full text-center">
                  <span className="text-xs font-bold text-slate-800 line-clamp-1 group-hover:text-amber-700">
                    {preset.name}
                  </span>
                  <span className="text-[10px] text-slate-500 block">
                    {preset.category}
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Current Active Graphic Preview Card */}
      {previewSvg && (
        <div className="glass-panel p-3.5 rounded-2xl flex items-center gap-3.5 border border-amber-200/70 bg-white shadow-xs">
          <div
            className="w-16 h-16 flex-shrink-0 rounded-xl bg-amber-50 p-1 flex items-center justify-center border border-amber-200 overflow-hidden shadow-xs"
            dangerouslySetInnerHTML={{
              __html: previewSvg.startsWith('data:')
                ? `<img src="${previewSvg}" alt="preview" style="max-height:100%;max-width:100%;object-fit:contain;" />`
                : previewSvg,
            }}
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-extrabold text-slate-900 truncate">
                {generatedMeta.title}
              </span>
              <span className="text-[10px] bg-emerald-100 text-emerald-800 border border-emerald-300 px-1.5 py-0.5 rounded font-bold flex items-center gap-1">
                <CheckCircle2 className="w-2.5 h-2.5" />
                Applied to 3D
              </span>
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">
              {generatedMeta.printAdvice}
            </p>
            <div className="flex items-center gap-1.5 mt-1.5">
              {generatedMeta.tags.map((tg, idx) => (
                <span
                  key={idx}
                  className="text-[9px] bg-amber-100 text-amber-900 font-semibold px-1.5 py-0.5 rounded border border-amber-200"
                >
                  #{tg}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
