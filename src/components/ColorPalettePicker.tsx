import React, { useState, useMemo } from 'react';
import { APPAREL_COLORS } from '../data/apparelData';
import { Palette, Search, Check, Pipette } from 'lucide-react';

interface ColorPalettePickerProps {
  selectedHex: string;
  selectedColorName: string;
  onSelectColor: (hex: string, name: string) => void;
}

export const ColorPalettePicker: React.FC<ColorPalettePickerProps> = ({
  selectedHex,
  selectedColorName,
  onSelectColor,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [customHex, setCustomHex] = useState<string>(selectedHex);

  const categories = ['All', 'Monochrome', 'Earth & Street', 'Pastel & Gentle', 'Cyber & Neon', 'Vintage Washed', 'Royals & Jewels', 'Varsity & Bright'];

  const filteredColors = useMemo(() => {
    return APPAREL_COLORS.filter((color) => {
      const matchesCat = activeCategory === 'All' || color.category === activeCategory;
      const matchesSearch =
        color.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        color.hex.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const handleCustomColorChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const hex = e.target.value;
    setCustomHex(hex);
    onSelectColor(hex, 'Custom Pantone Shade');
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Palette className="w-4 h-4 text-amber-600" />
            100+ Precision Apparel Color Spectrum
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Over 100 textile dyed shades + custom hex color picker:
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="glass-panel-light px-3 py-1.5 rounded-2xl flex items-center gap-2 border border-amber-200 bg-white shadow-xs">
            <div
              className="w-4 h-4 rounded-full border border-black/20 shadow-xs"
              style={{ backgroundColor: selectedHex }}
            />
            <span className="text-xs font-black text-slate-900">
              {selectedColorName}
            </span>
            <span className="text-[10px] font-mono text-slate-500">
              {selectedHex}
            </span>
          </div>

          <span className="text-xs font-mono font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">
            112 Colors
          </span>
        </div>
      </div>

      {/* Search and Custom Hex Eyedropper Row */}
      <div className="flex flex-col sm:flex-row items-center gap-2">
        <div className="relative flex-1 w-full">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by color name or hex code..."
            className="w-full bg-white border border-amber-200/80 rounded-2xl pl-9 pr-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-400 shadow-xs"
          />
        </div>

        <div className="glass-panel-light px-3 py-1.5 rounded-2xl flex items-center gap-2 border border-amber-200 bg-white shadow-xs w-full sm:w-auto">
          <Pipette className="w-3.5 h-3.5 text-amber-600" />
          <span className="text-xs text-slate-700 font-bold">Custom Hex:</span>
          <input
            type="color"
            value={customHex}
            onChange={handleCustomColorChange}
            className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0"
          />
          <input
            type="text"
            value={customHex}
            onChange={(e) => {
              setCustomHex(e.target.value);
              if (/^#[0-9A-Fa-f]{6}$/.test(e.target.value)) {
                onSelectColor(e.target.value, 'Custom Pantone Shade');
              }
            }}
            placeholder="#f59e0b"
            className="w-20 bg-amber-50 border border-amber-200 rounded-lg px-1.5 py-0.5 text-[11px] font-mono font-bold text-slate-800"
          />
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`text-xs px-3 py-1.5 rounded-xl font-bold whitespace-nowrap transition-all ${
              activeCategory === cat
                ? 'bg-amber-400 text-slate-950 shadow-sm border border-amber-500'
                : 'bg-white text-slate-600 hover:text-slate-900 hover:bg-amber-50 border border-amber-200/60'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* 100+ Color Swatches Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 max-h-[300px] overflow-y-auto p-2.5 rounded-2xl bg-white/90 border border-amber-200/70 shadow-xs">
        {filteredColors.map((col) => {
          const isSelected = selectedHex.toLowerCase() === col.hex.toLowerCase();
          return (
            <button
              key={`${col.name}-${col.hex}`}
              onClick={() => onSelectColor(col.hex, col.name)}
              title={`${col.name} (${col.hex})`}
              className={`group flex flex-col items-center gap-1 p-1.5 rounded-xl transition-all relative ${
                isSelected
                  ? 'bg-amber-100 scale-105 ring-2 ring-amber-500 shadow-sm'
                  : 'hover:bg-amber-50 hover:scale-105'
              }`}
            >
              <div
                className="w-8 h-8 rounded-full shadow-xs border border-black/15 flex items-center justify-center transition-transform"
                style={{ backgroundColor: col.hex }}
              >
                {isSelected && (
                  <Check
                    className={`w-4 h-4 stroke-[3] ${
                      ['#ffffff', '#f8fafc', '#f1f5f9', '#fefce8', '#f5f5f4', '#fef08a', '#fef9c3', '#bae6fd', '#a7f3d0'].includes(
                        col.hex.toLowerCase()
                      )
                        ? 'text-slate-900'
                        : 'text-white'
                    }`}
                  />
                )}
              </div>

              <span className="text-[9px] text-slate-700 font-bold truncate w-full text-center group-hover:text-amber-800">
                {col.name.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
