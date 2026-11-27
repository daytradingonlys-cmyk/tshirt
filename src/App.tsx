import React, { useState } from 'react';
import {
  TShirtCut,
  FabricMaterial,
  GSMOption,
  PlacedSticker,
  GarmentFitOption,
  GarmentDetails,
} from './types/apparel';
import {
  TSHIRT_CUTS,
  FABRIC_MATERIALS,
  GSM_OPTIONS,
  PRESET_STICKERS,
  GARMENT_FITS,
  DEFAULT_GARMENT_DETAILS,
  getDefaultFitForCut,
} from './data/apparelData';
import { ThreeTShirtViewer } from './components/ThreeTShirtViewer';
import { AIStudioStickerGenerator } from './components/AIStudioStickerGenerator';
import { ModelCutSelector } from './components/ModelCutSelector';
import { MaterialSelector } from './components/MaterialSelector';
import { GSMSelector } from './components/GSMSelector';
import { ColorPalettePicker } from './components/ColorPalettePicker';
import { StickerPlacementControls } from './components/StickerPlacementControls';
import { PriceSummaryAndOrder } from './components/PriceSummaryAndOrder';
import { VentureInfoModal } from './components/VentureInfoModal';
import { HeaderNav, StepId } from './components/HeaderNav';
import {
  ArrowLeft,
  ArrowRight,
  Sparkles,
  Layers,
  Feather,
  Scale,
  Palette,
  Sliders,
  ShoppingBag,
} from 'lucide-react';

export default function App() {
  const [currentStep, setCurrentStep] = useState<StepId>('ai');

  // Customization State - Realistic male model wearing tailored 3D t-shirt
  const [selectedCut, setSelectedCut] = useState<TShirtCut>(TSHIRT_CUTS[0]); // Classic Crewneck
  const [selectedFit, setSelectedFit] = useState<GarmentFitOption>(GARMENT_FITS[0]); // Regular Fit
  const [garmentDetails, setGarmentDetails] = useState<GarmentDetails>(DEFAULT_GARMENT_DETAILS);
  const [selectedMaterial, setSelectedMaterial] = useState<FabricMaterial>(FABRIC_MATERIALS[0]); // Combed Ringspun
  const [selectedGsm, setSelectedGsm] = useState<GSMOption>(GSM_OPTIONS[2]); // 220 GSM Streetwear
  const [selectedColorHex, setSelectedColorHex] = useState<string>('#ffffff'); // Pure Snow White
  const [selectedColorName, setSelectedColorName] = useState<string>('Pure Snow White');

  // Placed Stickers on 3D Model
  const [stickers, setStickers] = useState<PlacedSticker[]>([
    {
      id: 'caffeinated-skeleton',
      url: `data:image/svg+xml;utf8,${encodeURIComponent(PRESET_STICKERS[0].svg)}`,
      name: 'Dead Inside, But Still Caffeinated',
      placement: 'chest-center',
      posX: 0,
      posY: 0,
      scale: 1.15,
      rotation: 0,
      printTechnique: 'DTG-Soft',
      hasDieCutBorder: false,
      borderWidth: 0,
      opacity: 1,
    },
  ]);
  const [activeStickerIndex, setActiveStickerIndex] = useState<number>(0);
  const [activePlacementView, setActivePlacementView] = useState<string>('chest-center');

  const [deckModalOpen, setDeckModalOpen] = useState<boolean>(false);

  const STEP_ORDER: StepId[] = [
    'ai',
    'cut',
    'material',
    'gsm',
    'color',
    'placement',
    'summary',
  ];
  const currentStepIndex = STEP_ORDER.indexOf(currentStep);

  const handleNextStep = () => {
    if (currentStepIndex < STEP_ORDER.length - 1) {
      setCurrentStep(STEP_ORDER[currentStepIndex + 1]);
    }
  };

  const handlePrevStep = () => {
    if (currentStepIndex > 0) {
      setCurrentStep(STEP_ORDER[currentStepIndex - 1]);
    }
  };

  const handleAddSticker = (newSticker: PlacedSticker) => {
    setStickers((prev) => {
      if (prev.length === 1 && prev[0].id === 'caffeinated-skeleton') {
        return [newSticker];
      }
      return [newSticker, ...prev.filter((s) => s.id !== newSticker.id)];
    });
    setActiveStickerIndex(0);
    setActivePlacementView(newSticker.placement);
  };

  const handleUpdateSticker = (index: number, updated: Partial<PlacedSticker>) => {
    setStickers((prev) => {
      const copy = [...prev];
      if (copy[index]) {
        copy[index] = { ...copy[index], ...updated };
      }
      return copy;
    });
  };

  const handleRemoveSticker = (index: number) => {
    setStickers((prev) => prev.filter((_, i) => i !== index));
    setActiveStickerIndex((prev) => Math.max(0, prev - 1));
  };

  const handleSelectCut = (cut: TShirtCut) => {
    setSelectedCut(cut);
    const defaultFitId = getDefaultFitForCut(cut.id);
    const matchedFit = GARMENT_FITS.find((f) => f.id === defaultFitId) || GARMENT_FITS[0];
    setSelectedFit(matchedFit);
    setGarmentDetails((prev) => ({
      ...prev,
      fit: matchedFit.id,
      sleeveFinish: cut.threeDConfig.isLongSleeve ? 'ribbed-cuff' : prev.sleeveFinish,
    }));
  };

  const handleSelectFit = (fit: GarmentFitOption) => {
    setSelectedFit(fit);
    setGarmentDetails((prev) => ({ ...prev, fit: fit.id }));
  };

  const handleUpdateGarmentDetails = (updated: Partial<GarmentDetails>) => {
    setGarmentDetails((prev) => ({ ...prev, ...updated }));
  };

  return (
    <div className="min-h-screen bg-[#faf8f5] text-slate-900 flex flex-col font-sans selection:bg-amber-400 selection:text-amber-950 relative overflow-x-hidden">
      {/* Background Warm Yellow Decorative Ambient Blobs */}
      <div className="fixed top-[-10%] left-[-10%] w-[550px] h-[550px] rounded-full bg-amber-300/25 blur-[140px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[600px] h-[600px] rounded-full bg-yellow-400/20 blur-[150px] pointer-events-none" />
      <div className="fixed top-[40%] right-[30%] w-[450px] h-[450px] rounded-full bg-orange-300/15 blur-[130px] pointer-events-none" />

      {/* Top Header */}
      <HeaderNav
        currentStep={currentStep}
        onSelectStep={setCurrentStep}
        onOpenDeck={() => setDeckModalOpen(true)}
        cutName={selectedCut.name}
        gsmValue={selectedGsm.gsm}
        colorHex={selectedColorHex}
      />

      {/* Main Studio Viewport */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column (5 Cols): 3D T-Shirt Viewport */}
          <div className="lg:col-span-5 xl:col-span-5 lg:sticky lg:top-24 flex flex-col gap-3">
            <ThreeTShirtViewer
              selectedCut={selectedCut}
              selectedFit={selectedFit}
              selectedMaterial={selectedMaterial}
              selectedGsm={selectedGsm.gsm}
              colorHex={selectedColorHex}
              garmentDetails={garmentDetails}
              stickers={stickers}
              activePlacementView={activePlacementView}
            />

            {/* Quick Garment Spec Summary Bar */}
            <div className="glass-panel p-3.5 rounded-2xl flex items-center justify-between text-xs border border-amber-200/70 bg-white/85 shadow-xs">
              <div className="flex items-center gap-2">
                <div
                  className="w-3.5 h-3.5 rounded-full border border-black/20 shadow-xs"
                  style={{ backgroundColor: selectedColorHex }}
                />
                <span className="font-extrabold text-slate-900">
                  {selectedColorName}
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-500 font-mono text-[11px] font-medium tabular-nums">
                <span>{selectedFit.name}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedGsm.gsm} GSM</span>
                <span aria-hidden="true">·</span>
                <span className="text-amber-800 font-bold">
                  {stickers.length} Decal{stickers.length === 1 ? '' : 's'}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column (7 Cols): Interactive Control Deck */}
          <div className="lg:col-span-7 xl:col-span-7 flex flex-col gap-5">
            <div className="glass-panel p-5 sm:p-7 rounded-3xl border border-amber-200/70 bg-white/90 shadow-xl relative">
              {/* Step 1: AI Prompt & Graphic Studio */}
              {currentStep === 'ai' && (
                <div className="animate-fade-in flex flex-col gap-4">
                  <div className="pb-3 border-b border-amber-100 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                        Step 1 of 7
                      </span>
                      <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <Sparkles className="w-5 h-5 text-amber-600" />
                        AI Graphic Studio & Custom Decal Creator
                      </h2>
                    </div>
                  </div>

                  <AIStudioStickerGenerator
                    onAddSticker={handleAddSticker}
                    activeStickersCount={stickers.length}
                  />
                </div>
              )}

              {/* Step 2: Global T-Shirt Cuts */}
              {currentStep === 'cut' && (
                <div className="animate-fade-in flex flex-col gap-4">
                  <div className="pb-3 border-b border-amber-100 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                        Step 2 of 7
                      </span>
                      <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <Layers className="w-5 h-5 text-amber-600" />
                        Select T-Shirt Silhouette & Cut
                      </h2>
                    </div>
                  </div>

                  <ModelCutSelector
                    selectedCutId={selectedCut.id}
                    onSelectCut={handleSelectCut}
                    selectedFitId={selectedFit.id}
                    onSelectFit={handleSelectFit}
                  />
                </div>
              )}

              {/* Step 3: Material & Textile Properties */}
              {currentStep === 'material' && (
                <div className="animate-fade-in flex flex-col gap-4">
                  <div className="pb-3 border-b border-amber-100 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                        Step 3 of 7
                      </span>
                      <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <Feather className="w-5 h-5 text-amber-600" />
                        Select Fabric & Textile Composition
                      </h2>
                    </div>
                  </div>

                  <MaterialSelector
                    selectedMaterialId={selectedMaterial.id}
                    onSelectMaterial={setSelectedMaterial}
                  />
                </div>
              )}

              {/* Step 4: GSM Quality & Density Transparency */}
              {currentStep === 'gsm' && (
                <div className="animate-fade-in flex flex-col gap-4">
                  <div className="pb-3 border-b border-amber-100 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                        Step 4 of 7
                      </span>
                      <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <Scale className="w-5 h-5 text-amber-600" />
                        Select GSM Fabric Weight & Density
                      </h2>
                    </div>
                  </div>

                  <GSMSelector
                    selectedGsm={selectedGsm.gsm}
                    onSelectGsm={setSelectedGsm}
                  />
                </div>
              )}

              {/* Step 5: 100+ Colors Spectrum */}
              {currentStep === 'color' && (
                <div className="animate-fade-in flex flex-col gap-4">
                  <div className="pb-3 border-b border-amber-100 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                        Step 5 of 7
                      </span>
                      <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <Palette className="w-5 h-5 text-amber-600" />
                        Garment Color Selection (100+ Options)
                      </h2>
                    </div>
                  </div>

                  <ColorPalettePicker
                    selectedHex={selectedColorHex}
                    selectedColorName={selectedColorName}
                    onSelectColor={(hex, name) => {
                      setSelectedColorHex(hex);
                      setSelectedColorName(name);
                    }}
                  />
                </div>
              )}

              {/* Step 6: 3D Sticker Placement */}
              {currentStep === 'placement' && (
                <div className="animate-fade-in flex flex-col gap-4">
                  <div className="pb-3 border-b border-amber-100 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                        Step 6 of 7
                      </span>
                      <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <Sliders className="w-5 h-5 text-amber-600" />
                        Garment Details & 3D Decal Positioning
                      </h2>
                    </div>
                  </div>

                  <StickerPlacementControls
                    stickers={stickers}
                    activeStickerIndex={activeStickerIndex}
                    onSelectStickerIndex={setActiveStickerIndex}
                    onUpdateSticker={handleUpdateSticker}
                    onRemoveSticker={handleRemoveSticker}
                    onPlacementChange={setActivePlacementView}
                    garmentDetails={garmentDetails}
                    onUpdateGarmentDetails={handleUpdateGarmentDetails}
                    onSelectFit={handleSelectFit}
                  />
                </div>
              )}

              {/* Step 7: Pricing, Tech Pack & Order */}
              {currentStep === 'summary' && (
                <div className="animate-fade-in flex flex-col gap-4">
                  <div className="pb-3 border-b border-amber-100 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-700">
                        Step 7 of 7
                      </span>
                      <h2 className="text-lg font-black text-slate-900 flex items-center gap-2">
                        <ShoppingBag className="w-5 h-5 text-amber-600" />
                        Dynamic Tiered Pricing & Order Proof
                      </h2>
                    </div>
                  </div>

                  <PriceSummaryAndOrder
                    cut={selectedCut}
                    fit={selectedFit}
                    garmentDetails={garmentDetails}
                    material={selectedMaterial}
                    gsm={selectedGsm}
                    colorHex={selectedColorHex}
                    colorName={selectedColorName}
                    stickers={stickers}
                  />
                </div>
              )}

              {/* Bottom Step Navigation Bar */}
              <div className="flex items-center justify-between gap-3 pt-6 mt-6 border-t border-amber-100">
                <button
                  onClick={handlePrevStep}
                  disabled={currentStepIndex === 0}
                  className="px-4 py-2.5 rounded-2xl bg-white hover:bg-amber-50 border border-amber-300 text-slate-700 hover:text-slate-950 text-xs font-bold flex items-center gap-1.5 transition-all shadow-xs disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Previous Step</span>
                </button>

                <div className="flex items-center gap-1.5">
                  {STEP_ORDER.map((step, idx) => (
                    <div
                      key={step}
                      className={`h-1.5 rounded-full transition-all duration-300 ${
                        idx === currentStepIndex
                          ? 'w-6 bg-amber-500'
                          : idx < currentStepIndex
                          ? 'w-2 bg-amber-300'
                          : 'w-2 bg-amber-100'
                      }`}
                    />
                  ))}
                </div>

                <button
                  onClick={handleNextStep}
                  disabled={currentStepIndex === STEP_ORDER.length - 1}
                  className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-500 hover:to-yellow-500 text-slate-950 text-xs font-black flex items-center gap-1.5 transition-all shadow-md shadow-amber-400/25 border border-amber-300 active:scale-95 disabled:opacity-30 disabled:pointer-events-none cursor-pointer"
                >
                  <span>Next Step</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Venture Info / 5 Whys Presentation Modal */}
      <VentureInfoModal
        isOpen={deckModalOpen}
        onClose={() => setDeckModalOpen(false)}
      />
    </div>
  );
}
