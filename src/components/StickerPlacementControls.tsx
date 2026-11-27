import React from 'react';
import {
  PlacedSticker,
  PlacementLocation,
  GarmentDetails,
  GarmentFitOption,
} from '../types/apparel';
import { PRINT_TECHNIQUES, GARMENT_FITS } from '../data/apparelData';
import {
  Move,
  Maximize2,
  RotateCw,
  Trash2,
  Layers,
  Crosshair,
  Printer,
  Sliders,
  Scissors,
} from 'lucide-react';

interface StickerPlacementControlsProps {
  stickers: PlacedSticker[];
  activeStickerIndex: number;
  onSelectStickerIndex: (index: number) => void;
  onUpdateSticker: (index: number, updated: Partial<PlacedSticker>) => void;
  onRemoveSticker: (index: number) => void;
  onPlacementChange: (placement: PlacementLocation) => void;
  garmentDetails: GarmentDetails;
  onUpdateGarmentDetails: (updated: Partial<GarmentDetails>) => void;
  onSelectFit: (fit: GarmentFitOption) => void;
}

export const StickerPlacementControls: React.FC<StickerPlacementControlsProps> = ({
  stickers,
  activeStickerIndex,
  onSelectStickerIndex,
  onUpdateSticker,
  onRemoveSticker,
  onPlacementChange,
  garmentDetails,
  onUpdateGarmentDetails,
  onSelectFit,
}) => {
  const currentSticker = stickers[activeStickerIndex];

  const PLACEMENT_OPTIONS: { id: PlacementLocation; label: string; tag: string }[] = [
    { id: 'chest-center', label: 'Center Chest', tag: 'Standard Graphic' },
    { id: 'left-chest', label: 'Left Chest', tag: 'Pocket Decal' },
    { id: 'large-front', label: 'Oversized Front', tag: 'Bold Statement' },
    { id: 'full-back', label: 'Full Back', tag: 'Streetwear Graphic' },
    { id: 'back-neck', label: 'Back Neck Tag', tag: 'Minimalist Label' },
    { id: 'left-sleeve', label: 'Left Sleeve', tag: 'Arm Badge' },
    { id: 'right-sleeve', label: 'Right Sleeve', tag: 'Arm Badge' },
  ];

  return (
    <div className="flex flex-col gap-5">
      {/* Garment Construction Details (Collar, Sleeve, Hem, Fit, Stitching) */}
      <div className="p-4 rounded-3xl border border-amber-200/80 bg-amber-50/40 flex flex-col gap-3.5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Scissors className="w-4 h-4 text-amber-600" />
            Garment Tailoring & Construction Details
          </h3>
          <span className="text-xs font-semibold text-amber-800">
            Live 3D Geometry
          </span>
        </div>

        {/* Fit Override */}
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-bold text-slate-700">Body Fit Profile:</span>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5">
            {GARMENT_FITS.map((fit) => {
              const active = garmentDetails.fit === fit.id;
              return (
                <button
                  key={fit.id}
                  onClick={() => onSelectFit(fit)}
                  className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-amber-400 text-slate-950 border border-amber-500 shadow-2xs'
                      : 'bg-white text-slate-700 border border-amber-200/70 hover:bg-amber-50'
                  }`}
                >
                  {fit.name.replace(' Fit', '')}
                </button>
              );
            })}
          </div>
        </div>

        {/* Collar, Sleeve Finish, Hem, Seam Stitching */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-slate-700">Collar Ribbing:</span>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'standard-rib', label: 'Standard Rib' },
                  { id: 'heavy-rib', label: 'Heavy Thick Rib' },
                  { id: 'bound-trim', label: 'Bound Trim' },
                  { id: 'raw-edge', label: 'Raw Edge' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => onUpdateGarmentDetails({ collarStyle: opt.id })}
                  className={`py-1.5 px-2.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                    garmentDetails.collarStyle === opt.id
                      ? 'bg-amber-400 text-slate-950 border border-amber-500'
                      : 'bg-white text-slate-700 border border-amber-200/70 hover:bg-amber-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-slate-700">Sleeve Cuff Finish:</span>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: 'double-needle', label: 'Double-Needle' },
                  { id: 'rolled-cuff', label: 'Rolled Cuff' },
                  { id: 'ribbed-cuff', label: 'Ribbed Cuff' },
                  { id: 'raw-hem', label: 'Raw Cut Hem' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => onUpdateGarmentDetails({ sleeveFinish: opt.id })}
                  className={`py-1.5 px-2.5 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                    garmentDetails.sleeveFinish === opt.id
                      ? 'bg-amber-400 text-slate-950 border border-amber-500'
                      : 'bg-white text-slate-700 border border-amber-200/70 hover:bg-amber-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-slate-700">Bottom Hem Construction:</span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'straight-double', label: 'Straight' },
                  { id: 'drop-tail', label: 'Drop Tail' },
                  { id: 'split-vent', label: 'Split Vent' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => onUpdateGarmentDetails({ hemStyle: opt.id })}
                  className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                    garmentDetails.hemStyle === opt.id
                      ? 'bg-amber-400 text-slate-950 border border-amber-500'
                      : 'bg-white text-slate-700 border border-amber-200/70 hover:bg-amber-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-bold text-slate-700">Seam Topstitching:</span>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: 'tonal', label: 'Tonal' },
                  { id: 'contrast-light', label: 'Light Stitch' },
                  { id: 'contrast-dark', label: 'Dark Stitch' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => onUpdateGarmentDetails({ stitchingContrast: opt.id })}
                  className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition-colors cursor-pointer ${
                    garmentDetails.stitchingContrast === opt.id
                      ? 'bg-amber-400 text-slate-950 border border-amber-500'
                      : 'bg-white text-slate-700 border border-amber-200/70 hover:bg-amber-50'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Decal Controls */}
      {!currentSticker ? (
        <div className="glass-panel p-6 rounded-3xl text-center flex flex-col items-center justify-center gap-2 bg-white border border-amber-200">
          <Layers className="w-8 h-8 text-amber-500" />
          <h4 className="text-sm font-extrabold text-slate-900">No Sticker Selected</h4>
          <p className="text-xs text-slate-500 max-w-sm">
            Generate an AI graphic or upload a sticker from Step 1 to position it on your 3D garment.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-600" />
                3D Decal Placement & Print Engine
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Conformal 3D surface placement, scale, rotation and print finish:
              </p>
            </div>

            {stickers.length > 1 && (
              <div className="flex items-center gap-1">
                {stickers.map((s, idx) => (
                  <button
                    key={s.id}
                    onClick={() => onSelectStickerIndex(idx)}
                    className={`text-xs px-2.5 py-1 rounded-lg font-black transition-all cursor-pointer ${
                      idx === activeStickerIndex
                        ? 'bg-amber-400 text-slate-950 shadow-xs border border-amber-500'
                        : 'bg-white text-slate-600 hover:text-slate-900 border border-amber-200'
                    }`}
                  >
                    #{idx + 1}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Preset Placement Locations */}
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Crosshair className="w-3.5 h-3.5 text-amber-600" />
              Placement Location on Garment:
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PLACEMENT_OPTIONS.map((pos) => {
                const isSelected = currentSticker.placement === pos.id;
                return (
                  <button
                    key={pos.id}
                    onClick={() => {
                      onUpdateSticker(activeStickerIndex, { placement: pos.id });
                      onPlacementChange(pos.id);
                    }}
                    className={`p-2.5 rounded-2xl text-left transition-all relative cursor-pointer ${
                      isSelected
                        ? 'bg-amber-50 border-2 border-amber-500 text-slate-950 shadow-xs ring-2 ring-amber-300/40'
                        : 'bg-white border border-amber-200/60 text-slate-700 hover:border-amber-400'
                    }`}
                  >
                    <span className="text-xs font-black block">{pos.label}</span>
                    <span className="text-[10px] text-slate-500 block mt-0.5 font-medium">{pos.tag}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Fine-Tuning Sliders */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 glass-panel p-4 rounded-3xl border border-amber-200/80 bg-white">
            {/* Scale Slider */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-700 flex items-center gap-1 font-bold">
                  <Maximize2 className="w-3.5 h-3.5 text-amber-600" />
                  Scale / Decal Size:
                </span>
                <span className="font-mono font-black text-amber-800 tabular-nums">
                  {(currentSticker.scale * 100).toFixed(0)}%
                </span>
              </div>
              <input
                type="range"
                min="0.3"
                max="2.0"
                step="0.05"
                value={currentSticker.scale}
                onChange={(e) =>
                  onUpdateSticker(activeStickerIndex, {
                    scale: parseFloat(e.target.value),
                  })
                }
                className="w-full h-1.5 bg-amber-100 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Rotation Slider */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-700 flex items-center gap-1 font-bold">
                  <RotateCw className="w-3.5 h-3.5 text-amber-600" />
                  Rotation Angle:
                </span>
                <span className="font-mono font-black text-amber-800 tabular-nums">
                  {currentSticker.rotation}°
                </span>
              </div>
              <input
                type="range"
                min="-180"
                max="180"
                step="5"
                value={currentSticker.rotation}
                onChange={(e) =>
                  onUpdateSticker(activeStickerIndex, {
                    rotation: parseInt(e.target.value),
                  })
                }
                className="w-full h-1.5 bg-amber-100 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Position X */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-700 flex items-center gap-1 font-bold">
                  <Move className="w-3.5 h-3.5 text-amber-600" />
                  Horizontal Offset (X):
                </span>
                <span className="font-mono font-black text-amber-800 tabular-nums">
                  {currentSticker.posX > 0 ? `+${currentSticker.posX}` : currentSticker.posX}
                </span>
              </div>
              <input
                type="range"
                min="-60"
                max="60"
                step="2"
                value={currentSticker.posX}
                onChange={(e) =>
                  onUpdateSticker(activeStickerIndex, {
                    posX: parseInt(e.target.value),
                  })
                }
                className="w-full h-1.5 bg-amber-100 rounded-lg appearance-none cursor-pointer"
              />
            </div>

            {/* Position Y */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-700 flex items-center gap-1 font-bold">
                  <Move className="w-3.5 h-3.5 text-amber-600 rotate-90" />
                  Vertical Offset (Y):
                </span>
                <span className="font-mono font-black text-amber-800 tabular-nums">
                  {currentSticker.posY > 0 ? `+${currentSticker.posY}` : currentSticker.posY}
                </span>
              </div>
              <input
                type="range"
                min="-60"
                max="60"
                step="2"
                value={currentSticker.posY}
                onChange={(e) =>
                  onUpdateSticker(activeStickerIndex, {
                    posY: parseInt(e.target.value),
                  })
                }
                className="w-full h-1.5 bg-amber-100 rounded-lg appearance-none cursor-pointer"
              />
            </div>
          </div>

          {/* Print Technique Selection */}
          <div className="flex flex-col gap-2">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
              <Printer className="w-3.5 h-3.5 text-amber-600" />
              Garment Printing Technique:
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {PRINT_TECHNIQUES.map((tech) => {
                const isSelected = currentSticker.printTechnique === tech.id;
                return (
                  <button
                    key={tech.id}
                    onClick={() =>
                      onUpdateSticker(activeStickerIndex, {
                        printTechnique: tech.id,
                      })
                    }
                    className={`p-3 rounded-2xl text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-amber-50 border-2 border-amber-500 shadow-xs ring-2 ring-amber-300/40'
                        : 'bg-white border border-amber-200/60 hover:border-amber-400'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-slate-900">{tech.name}</span>
                      <span className="text-[10px] font-mono font-bold text-amber-900 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded tabular-nums">
                        +${tech.unitCost.toFixed(2)}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 mt-1 line-clamp-1">
                      {tech.tagline}
                    </p>
                    <div className="flex items-center gap-2 mt-2 text-[10px] text-slate-700 font-semibold">
                      <span>{tech.badge}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-slate-500">{tech.durability}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Delete Action */}
          <div className="flex justify-end pt-1">
            <button
              onClick={() => onRemoveSticker(activeStickerIndex)}
              className="text-xs text-red-600 hover:text-red-700 font-bold flex items-center gap-1.5 py-1.5 px-3 rounded-xl hover:bg-red-50 transition-colors cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Remove Sticker from Garment</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
