import React from 'react';
import {
  TShirtCut,
  TShirtCutId,
  GarmentFitId,
  GarmentFitOption,
} from '../types/apparel';
import { TSHIRT_CUTS, GARMENT_FITS } from '../data/apparelData';
import { Check, Layers, Maximize2 } from 'lucide-react';

interface ModelCutSelectorProps {
  selectedCutId: TShirtCutId;
  onSelectCut: (cut: TShirtCut) => void;
  selectedFitId: GarmentFitId;
  onSelectFit: (fit: GarmentFitOption) => void;
}

export const ModelCutSelector: React.FC<ModelCutSelectorProps> = ({
  selectedCutId,
  onSelectCut,
  selectedFitId,
  onSelectFit,
}) => {
  return (
    <div className="flex flex-col gap-5">
      {/* 7 Real 3D Garment Fits */}
      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Maximize2 className="w-4 h-4 text-amber-600" />
              3D Garment Fit & Silhouette Drape
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Each fit dynamically reshapes shoulder drop, chest ease, waist taper, and sleeve geometry:
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-amber-900">
            7 Fits
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {GARMENT_FITS.map((fit) => {
            const isSelected = fit.id === selectedFitId;
            return (
              <button
                key={fit.id}
                onClick={() => onSelectFit(fit)}
                title={fit.tagline}
                className={`px-2.5 py-2.5 rounded-2xl text-center transition-all cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                  isSelected
                    ? 'bg-amber-400 text-slate-950 font-black border-2 border-amber-500 shadow-sm'
                    : 'bg-white border border-amber-200/70 text-slate-700 hover:border-amber-400 hover:bg-amber-50/50 font-bold'
                }`}
              >
                <span className="text-xs whitespace-nowrap">{fit.name.replace(' Fit', '')}</span>
                <span className="text-[10px] opacity-75 font-medium whitespace-nowrap">Fit</span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-amber-900/90 bg-amber-50/70 border border-amber-200/60 rounded-xl px-3 py-2 font-medium">
          {GARMENT_FITS.find((f) => f.id === selectedFitId)?.tagline}
        </p>
      </div>

      {/* 10 Global T-Shirt Cuts */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-amber-600" />
              Global T-Shirt Silhouettes & Cuts
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Every major apparel cut rendered with separate front/back panels, seams, and collar construction:
            </p>
          </div>
          <span className="text-xs font-mono font-semibold text-amber-900">
            10 Cuts
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[340px] overflow-y-auto pr-1">
          {TSHIRT_CUTS.map((cut) => {
            const isSelected = cut.id === selectedCutId;
            return (
              <button
                key={cut.id}
                onClick={() => onSelectCut(cut)}
                className={`p-4 rounded-3xl text-left transition-all relative flex flex-col justify-between cursor-pointer ${
                  isSelected
                    ? 'bg-amber-50/90 border-2 border-amber-500 shadow-lg shadow-amber-500/10 ring-2 ring-amber-300/40'
                    : 'bg-white border border-amber-200/60 hover:border-amber-400 hover:shadow-xs'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-black text-slate-900">
                        {cut.name}
                      </h4>
                      {isSelected && (
                        <span className="w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center text-slate-950 shadow-xs">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-1">
                      {cut.tagline}
                    </p>
                  </div>
                  <span className="text-xs font-mono font-extrabold text-amber-950 bg-amber-100 px-2 py-0.5 rounded-lg border border-amber-300 shadow-2xs tabular-nums">
                    ${cut.basePrice.toFixed(2)}
                  </span>
                </div>

                <div className="flex items-center gap-2 mt-3 pt-2.5 border-t border-amber-100 text-[11px] font-semibold text-slate-600">
                  <span>{cut.fitType}</span>
                  <span aria-hidden="true">·</span>
                  <span>{cut.collarType}</span>
                  <span aria-hidden="true">·</span>
                  <span>{cut.sleeveLength} Sleeve</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
