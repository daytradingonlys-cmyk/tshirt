import React from 'react';
import { GSMOption, GSMTier } from '../types/apparel';
import { GSM_OPTIONS } from '../data/apparelData';
import { Scale, Check, Eye } from 'lucide-react';

interface GSMSelectorProps {
  selectedGsm: GSMTier;
  onSelectGsm: (gsm: GSMOption) => void;
}

export const GSMSelector: React.FC<GSMSelectorProps> = ({
  selectedGsm,
  onSelectGsm,
}) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Scale className="w-4 h-4 text-amber-600" />
            GSM Fabric Weight & Density Transparency
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Grams per Square Meter (GSM) dictates garment thickness, boxiness & lifespan:
          </p>
        </div>
        <span className="text-xs font-mono font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">
          6 Weight Classes
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {GSM_OPTIONS.map((opt) => {
          const isSelected = opt.gsm === selectedGsm;
          return (
            <button
              key={opt.gsm}
              onClick={() => onSelectGsm(opt)}
              className={`p-4 rounded-3xl text-left transition-all relative flex flex-col justify-between ${
                isSelected
                  ? 'bg-amber-50/90 border-2 border-amber-500 shadow-lg shadow-amber-500/10 ring-2 ring-amber-300/40'
                  : 'bg-white border border-amber-200/60 hover:border-amber-400 hover:shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-black font-mono tracking-tight text-slate-900">
                      {opt.gsm}
                    </span>
                    <span className="text-xs font-bold text-amber-700 uppercase">
                      GSM
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {opt.priceDelta !== 0 && (
                      <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        opt.priceDelta > 0 
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                      }`}>
                        {opt.priceDelta > 0 ? `+$${opt.priceDelta.toFixed(2)}` : `-$${Math.abs(opt.priceDelta).toFixed(2)}`}
                      </span>
                    )}
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center text-slate-950 shadow-xs">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                </div>

                <h4 className="text-xs font-black text-amber-900 mt-1">
                  {opt.title.split(' - ')[1]}
                </h4>

                <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">
                  {opt.subtitle}
                </p>
              </div>

              {/* Transparency Visual Indicators */}
              <div className="mt-3 pt-2.5 border-t border-amber-100 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[10px]">
                  <span className="text-slate-500 flex items-center gap-1 font-semibold">
                    <Eye className="w-3 h-3 text-amber-600" />
                    Opacity:
                  </span>
                  <span className="font-mono font-bold text-slate-800">
                    {opt.opacityPercent}% {opt.opacityPercent === 100 ? '(Zero Sheer)' : ''}
                  </span>
                </div>
                <div className="w-full bg-amber-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-amber-400 to-yellow-400 rounded-full"
                    style={{ width: `${opt.opacityPercent}%` }}
                  />
                </div>

                <div className="flex items-center justify-between text-[10px] mt-1">
                  <span className="text-slate-500 font-semibold">Drape Feel:</span>
                  <span className="text-slate-900 font-bold">{opt.stiffnessIndex}</span>
                </div>

                <div className="text-[9px] text-slate-400 mt-0.5 truncate font-medium">
                  {opt.longevityRating}
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
