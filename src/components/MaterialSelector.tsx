import React from 'react';
import { FabricMaterial, FabricMaterialId } from '../types/apparel';
import { FABRIC_MATERIALS } from '../data/apparelData';
import { Check, Feather, Leaf } from 'lucide-react';

interface MaterialSelectorProps {
  selectedMaterialId: FabricMaterialId;
  onSelectMaterial: (material: FabricMaterial) => void;
}

export const MaterialSelector: React.FC<MaterialSelectorProps> = ({
  selectedMaterialId,
  onSelectMaterial,
}) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Feather className="w-4 h-4 text-amber-600" />
            Fabric Textile & Material Composition
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Real textile properties mapped onto the 3D model drape & texture:
          </p>
        </div>
        <span className="text-xs font-mono font-bold text-amber-900 bg-amber-100 border border-amber-300 px-2 py-0.5 rounded-full">
          8 Premium Blends
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
        {FABRIC_MATERIALS.map((mat) => {
          const isSelected = mat.id === selectedMaterialId;
          return (
            <button
              key={mat.id}
              onClick={() => onSelectMaterial(mat)}
              className={`p-4 rounded-3xl text-left transition-all relative flex flex-col justify-between ${
                isSelected
                  ? 'bg-amber-50/90 border-2 border-amber-500 shadow-lg shadow-amber-500/10 ring-2 ring-amber-300/40'
                  : 'bg-white border border-amber-200/60 hover:border-amber-400 hover:shadow-xs'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-black text-slate-900">
                      {mat.name}
                    </h4>
                    {mat.ecoFriendly && (
                      <span title="Eco-friendly Sustainable" className="text-emerald-600">
                        <Leaf className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    {mat.priceModifier > 0 && (
                      <span className="text-[11px] font-mono font-bold text-amber-950 bg-amber-100 border border-amber-300 px-1.5 py-0.5 rounded">
                        +${mat.priceModifier.toFixed(2)}
                      </span>
                    )}
                    {isSelected && (
                      <span className="w-5 h-5 rounded-full bg-amber-500 flex items-center justify-center text-slate-950 shadow-xs">
                        <Check className="w-3 h-3 stroke-[3]" />
                      </span>
                    )}
                  </div>
                </div>

                <p className="text-[11px] font-bold text-amber-800 mt-1">
                  {mat.composition}
                </p>

                <p className="text-xs text-slate-600 mt-1.5 line-clamp-2">
                  {mat.drapeDescription}
                </p>
              </div>

              {/* Textile performance metrics */}
              <div className="grid grid-cols-4 gap-1.5 mt-3 pt-2.5 border-t border-amber-100 text-center">
                <div className="bg-amber-50/70 border border-amber-200/50 rounded-xl p-1">
                  <span className="text-[9px] font-bold text-slate-500 block">Softness</span>
                  <span className="text-xs font-black text-slate-800">{mat.softnessScore}/10</span>
                </div>
                <div className="bg-amber-50/70 border border-amber-200/50 rounded-xl p-1">
                  <span className="text-[9px] font-bold text-slate-500 block">Airflow</span>
                  <span className="text-xs font-black text-slate-800">{mat.breathabilityScore}/10</span>
                </div>
                <div className="bg-amber-50/70 border border-amber-200/50 rounded-xl p-1">
                  <span className="text-[9px] font-bold text-slate-500 block">Lifespan</span>
                  <span className="text-xs font-black text-slate-800">{mat.durabilityScore}/10</span>
                </div>
                <div className="bg-amber-50/70 border border-amber-200/50 rounded-xl p-1">
                  <span className="text-[9px] font-bold text-slate-500 block">Stretch</span>
                  <span className="text-xs font-black text-slate-800">{mat.stretchScore}/10</span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
