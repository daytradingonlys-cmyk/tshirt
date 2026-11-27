import React, { useState } from 'react';
import {
  TShirtCut,
  FabricMaterial,
  GSMOption,
  PlacedSticker,
  GarmentFitOption,
  GarmentDetails,
} from '../types/apparel';
import { PRINT_TECHNIQUES } from '../data/apparelData';
import {
  Calculator,
  ShoppingBag,
  Sparkles,
  CheckCircle2,
  FileText,
  TrendingDown,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface PriceSummaryAndOrderProps {
  cut: TShirtCut;
  fit: GarmentFitOption;
  garmentDetails: GarmentDetails;
  material: FabricMaterial;
  gsm: GSMOption;
  colorHex: string;
  colorName: string;
  stickers: PlacedSticker[];
  onDownloadSnapshot?: () => void;
}

export const PriceSummaryAndOrder: React.FC<PriceSummaryAndOrderProps> = ({
  cut,
  fit,
  garmentDetails,
  material,
  gsm,
  colorHex,
  colorName,
  stickers,
}) => {
  const [quantity, setQuantity] = useState<number>(1);
  const [selectedSize, setSelectedSize] = useState<'XS' | 'S' | 'M' | 'L' | 'XL' | '2XL' | '3XL'>('L');
  const [orderModalOpen, setOrderModalOpen] = useState<boolean>(false);
  const [isCritiquing, setIsCritiquing] = useState<boolean>(false);
  const [critique, setCritique] = useState<{
    rating: number;
    badge: string;
    feedback: string;
    fabricFeel: string;
    recommendedWashCare: string;
  } | null>(null);

  const basePrice = cut.basePrice;
  const materialDelta = material.priceModifier;
  const gsmDelta = gsm.priceDelta;

  const printCostPerUnit = stickers.reduce((acc, st) => {
    const tech = PRINT_TECHNIQUES.find((t) => t.id === st.printTechnique);
    return acc + (tech ? tech.unitCost : 3.5);
  }, 0);

  const rawUnitCost = basePrice + materialDelta + gsmDelta + printCostPerUnit;

  let discountPercent = 0;
  if (quantity >= 250) discountPercent = 42;
  else if (quantity >= 100) discountPercent = 32;
  else if (quantity >= 50) discountPercent = 22;
  else if (quantity >= 10) discountPercent = 12;

  const unitDiscount = rawUnitCost * (discountPercent / 100);
  const finalUnitPrice = Math.max(9.99, rawUnitCost - unitDiscount);
  const totalOrderPrice = finalUnitPrice * quantity;

  const handleGetCritique = async () => {
    setIsCritiquing(true);
    try {
      const primaryTech = stickers[0]?.printTechnique || 'DTG-Soft';
      const res = await fetch('/api/ai/critique-design', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modelType: cut.name,
          material: material.name,
          gsm: gsm.gsm,
          color: colorName,
          printMethod: primaryTech,
        }),
      });
      const data = await res.json();
      setCritique(data);
    } catch (e) {
      console.error(e);
    } finally {
      setIsCritiquing(false);
    }
  };

  const handleDownloadTechPack = () => {
    const techPack = {
      brand: 'WearYourArt - Custom Apparel Platform',
      version: '1.0',
      timestamp: new Date().toISOString(),
      garment: {
        silhouette: cut.name,
        fitProfile: fit.name,
        collar: cut.collarType,
        collarStyle: garmentDetails.collarStyle,
        sleeve: cut.sleeveLength,
        sleeveFinish: garmentDetails.sleeveFinish,
        hemStyle: garmentDetails.hemStyle,
        stitching: garmentDetails.stitchingContrast,
      },
      textile: {
        fabric: material.name,
        composition: material.composition,
        gsm: gsm.gsm,
        color: { name: colorName, hex: colorHex },
      },
      printEngineering: stickers.map((s, idx) => ({
        decalNumber: idx + 1,
        decalName: s.name,
        placement: s.placement,
        printTechnique: s.printTechnique,
        coordinates: { x: s.posX, y: s.posY },
        scalePercentage: `${(s.scale * 100).toFixed(0)}%`,
        rotationDegrees: s.rotation,
      })),
      pricing: {
        quantity,
        unitPriceUSD: finalUnitPrice.toFixed(2),
        totalUSD: totalOrderPrice.toFixed(2),
        bulkDiscount: `${discountPercent}%`,
      },
      careInstructions: 'Machine wash cold inside out, hang dry or tumble low.',
    };

    const blob = new Blob([JSON.stringify(techPack, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `TechPack-${cut.id}-${gsm.gsm}GSM.json`;
    link.click();
  };

  const handlePlaceOrder = () => {
    setOrderModalOpen(true);
    confetti({
      particleCount: 120,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Dynamic Tiered Price Card */}
      <div className="glass-panel p-5 rounded-3xl border border-amber-200/80 bg-white relative overflow-hidden shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-amber-100">
          <div>
            <span className="text-xs uppercase tracking-wider font-extrabold text-amber-700 flex items-center gap-1.5">
              <Calculator className="w-4 h-4" />
              WearYourArt Dynamic Tiered Pricing
            </span>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-3xl font-black text-slate-900 font-mono">
                ${finalUnitPrice.toFixed(2)}
              </span>
              <span className="text-xs text-slate-500 font-medium">/ garment</span>
              {discountPercent > 0 && (
                <span className="text-xs font-bold text-emerald-800 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <TrendingDown className="w-3 h-3 text-emerald-700" />
                  {discountPercent}% Tier Discount
                </span>
              )}
            </div>
          </div>

          <div className="text-right">
            <span className="text-xs text-slate-500 font-semibold block">Total for {quantity} pcs:</span>
            <span className="text-2xl font-black text-amber-700 font-mono">
              ${totalOrderPrice.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Breakdown Items */}
        <div className="py-3 flex flex-col gap-1.5 text-xs font-medium">
          <div className="flex justify-between text-slate-700">
            <span>Base Garment ({cut.name} · {fit.name})</span>
            <span className="font-mono font-bold tabular-nums">${basePrice.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-700">
            <span>Fabric ({material.name})</span>
            <span className="font-mono font-bold">+${materialDelta.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-slate-700">
            <span>GSM Density Tier ({gsm.gsm} GSM)</span>
            <span className="font-mono font-bold">
              {gsmDelta >= 0 ? `+$${gsmDelta.toFixed(2)}` : `-$${Math.abs(gsmDelta).toFixed(2)}`}
            </span>
          </div>
          <div className="flex justify-between text-slate-700">
            <span>Custom Prints ({stickers.length} Decal{stickers.length === 1 ? '' : 's'})</span>
            <span className="font-mono font-bold">+${printCostPerUnit.toFixed(2)}</span>
          </div>
          {discountPercent > 0 && (
            <div className="flex justify-between text-emerald-700 font-bold pt-1 border-t border-amber-100">
              <span>Bulk Volume Tier Savings</span>
              <span className="font-mono">-${unitDiscount.toFixed(2)} / unit</span>
            </div>
          )}
        </div>

        {/* Quantity Slider */}
        <div className="pt-3 border-t border-amber-100 flex flex-col gap-2">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-800 font-bold">Order Quantity:</span>
            <div className="flex items-center gap-2">
              <input
                type="number"
                min="1"
                max="1000"
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-16 bg-amber-50 border border-amber-300 rounded-lg px-2 py-1 text-center font-mono font-black text-slate-900 text-xs shadow-2xs"
              />
              <span className="text-slate-500 font-semibold text-xs">pcs</span>
            </div>
          </div>
          <input
            type="range"
            min="1"
            max="300"
            step="1"
            value={quantity}
            onChange={(e) => setQuantity(parseInt(e.target.value))}
            className="w-full h-1.5 bg-amber-100 rounded-lg appearance-none cursor-pointer"
          />
          <div className="flex justify-between text-[10px] text-slate-500 font-mono font-medium">
            <span>1 (Sample)</span>
            <span>25 (Crew)</span>
            <span>100 (Brand Drop)</span>
            <span>250+ (Wholesale)</span>
          </div>
        </div>

        {/* Apparel Size Selector */}
        <div className="pt-3 flex flex-col gap-1.5">
          <span className="text-xs font-bold text-slate-800">Select Size:</span>
          <div className="flex items-center gap-1.5">
            {(['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL'] as const).map((sz) => (
              <button
                key={sz}
                onClick={() => setSelectedSize(sz)}
                className={`flex-1 py-1.5 rounded-xl text-xs font-black transition-all ${
                  selectedSize === sz
                    ? 'bg-amber-400 text-slate-950 shadow-xs border border-amber-500'
                    : 'bg-white border border-amber-200 text-slate-600 hover:text-slate-950'
                }`}
              >
                {sz}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AI Textile Director Critique Card */}
      <div className="glass-panel p-4 rounded-3xl border border-amber-200/80 bg-white flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-slate-900 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            AI Apparel Director Critique & Textile Harmony
          </span>
          <button
            onClick={handleGetCritique}
            disabled={isCritiquing}
            className="text-xs text-amber-800 hover:text-amber-900 font-extrabold flex items-center gap-1 transition-colors disabled:opacity-50"
          >
            <span>{isCritiquing ? 'Evaluating...' : 'Run Textile Audit'}</span>
          </button>
        </div>

        {critique ? (
          <div className="flex flex-col gap-2 pt-1 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-base font-black text-amber-800 font-mono">
                {critique.rating}/10
              </span>
              <span className="bg-amber-100 text-amber-900 border border-amber-300 px-2 py-0.5 rounded-full font-bold text-[10px]">
                {critique.badge}
              </span>
            </div>
            <p className="text-slate-700 text-xs leading-relaxed">
              {critique.feedback}
            </p>
            <div className="bg-amber-50/70 border border-amber-200/60 p-2.5 rounded-xl text-[11px] text-slate-700 flex flex-col gap-1">
              <div><strong className="text-slate-900">Hand-feel:</strong> {critique.fabricFeel}</div>
              <div><strong className="text-slate-900">Care:</strong> {critique.recommendedWashCare}</div>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            Click &quot;Run Textile Audit&quot; to have Gemini evaluate your GSM density, silhouette drape, and print ink compatibility.
          </p>
        )}
      </div>

      {/* Primary Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-2.5">
        <button
          onClick={handlePlaceOrder}
          className="w-full sm:flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-500 hover:to-yellow-500 text-slate-950 font-black text-sm shadow-lg shadow-amber-500/25 border border-amber-300 flex items-center justify-center gap-2 transition-all transform active:scale-[0.98] cursor-pointer"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>Place Production Order ({quantity} pcs)</span>
        </button>

        <button
          onClick={handleDownloadTechPack}
          title="Download Manufacturing Tech Pack"
          className="w-full sm:w-auto py-4 px-4 rounded-2xl bg-white hover:bg-amber-50 border border-amber-300 text-slate-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs"
        >
          <FileText className="w-4 h-4 text-amber-600" />
          <span>Tech Pack (JSON)</span>
        </button>
      </div>

      {/* Confirmation Modal */}
      {orderModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-md animate-fade-in">
          <div className="glass-panel max-w-md w-full p-6 rounded-3xl border border-amber-300 bg-white shadow-2xl flex flex-col gap-4 text-center">
            <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-300 flex items-center justify-center text-emerald-700 mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <div>
              <h3 className="text-xl font-black text-slate-900">Order Batch Dispatched!</h3>
              <p className="text-xs text-slate-500 mt-1">
                Your custom apparel order has been sent to our on-demand DTG/DTF printing hub.
              </p>
            </div>

            <div className="bg-amber-50/70 border border-amber-200 p-3.5 rounded-2xl text-left text-xs flex flex-col gap-1.5">
              <div className="flex justify-between">
                <span className="text-slate-500">Garment & Fit:</span>
                <span className="text-slate-900 font-bold">{cut.name} · {fit.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Fabric & GSM:</span>
                <span className="text-slate-900 font-bold">{gsm.gsm} GSM • {material.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Color Shade:</span>
                <span className="text-slate-900 font-bold flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full inline-block border border-black/20" style={{ backgroundColor: colorHex }} />
                  {colorName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Size & Qty:</span>
                <span className="text-slate-900 font-bold">{quantity}x (Size {selectedSize})</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-amber-200 font-mono text-sm">
                <span className="text-slate-700 font-semibold">Total Charged:</span>
                <span className="text-amber-700 font-black">${totalOrderPrice.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => setOrderModalOpen(false)}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-500 hover:to-yellow-500 text-slate-950 font-black text-xs transition-colors border border-amber-300 shadow-xs cursor-pointer"
            >
              Continue Designing
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
