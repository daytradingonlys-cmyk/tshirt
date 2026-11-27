import React from 'react';
import {
  Sparkles,
  Layers,
  Feather,
  Scale,
  Palette,
  Sliders,
  ShoppingBag,
  Info,
} from 'lucide-react';

export type StepId = 'ai' | 'cut' | 'material' | 'gsm' | 'color' | 'placement' | 'summary';

interface HeaderNavProps {
  currentStep: StepId;
  onSelectStep: (step: StepId) => void;
  onOpenDeck: () => void;
  cutName: string;
  gsmValue: number;
  colorHex: string;
}

export const HeaderNav: React.FC<HeaderNavProps> = ({
  currentStep,
  onSelectStep,
  onOpenDeck,
  cutName,
  gsmValue,
  colorHex,
}) => {
  const STEPS: { id: StepId; label: string; icon: React.ReactNode }[] = [
    { id: 'ai', label: '1. AI Graphic', icon: <Sparkles className="w-3.5 h-3.5" /> },
    { id: 'cut', label: '2. 3D Cut & Fit', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'material', label: '3. Fabric', icon: <Feather className="w-3.5 h-3.5" /> },
    { id: 'gsm', label: '4. GSM Quality', icon: <Scale className="w-3.5 h-3.5" /> },
    { id: 'color', label: '5. 100+ Colors', icon: <Palette className="w-3.5 h-3.5" /> },
    { id: 'placement', label: '6. Details & Decals', icon: <Sliders className="w-3.5 h-3.5" /> },
    { id: 'summary', label: '7. Order & Price', icon: <ShoppingBag className="w-3.5 h-3.5" /> },
  ];

  return (
    <header className="sticky top-0 z-40 w-full glass-panel border-b border-amber-200/40 px-4 py-3 backdrop-blur-2xl bg-white/85">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Brand Logo & Presentation Deck Launcher */}
        <div className="flex items-center justify-between w-full md:w-auto gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/25">
              <Sparkles className="w-5 h-5 text-slate-950 font-black" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-base tracking-tight text-slate-900 font-['Space_Grotesk']">
                  WearYourArt
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-300">
                  One UI 3D
                </span>
              </div>
              <p className="text-[10px] text-slate-500 -mt-0.5 hidden sm:block">
                Custom Apparel 3D Platform • DTG/DTF Sourcing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenDeck}
              className="text-xs px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200/80 text-amber-900 flex items-center gap-1.5 transition-all border border-amber-300 shadow-sm"
            >
              <Info className="w-3.5 h-3.5 text-amber-700" />
              <span className="font-bold">5 Whys PPT</span>
            </button>
          </div>
        </div>

        {/* iOS / One UI Smooth Stepper Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none justify-start md:justify-center">
          {STEPS.map((step) => {
            const isActive = currentStep === step.id;
            return (
              <button
                key={step.id}
                onClick={() => onSelectStep(step.id)}
                className={`text-xs px-3 py-2 rounded-2xl font-bold whitespace-nowrap flex items-center gap-1.5 transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-500 to-yellow-400 text-slate-950 shadow-md shadow-amber-500/30 border border-amber-400 scale-[1.02]'
                    : 'bg-white/90 text-slate-700 hover:text-slate-950 hover:bg-amber-50/80 border border-amber-200/50 shadow-xs'
                }`}
              >
                {step.icon}
                <span>{step.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </header>
  );
};
