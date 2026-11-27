import React from 'react';
import { X, Lightbulb, Users, HelpCircle } from 'lucide-react';

interface VentureInfoModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VentureInfoModal: React.FC<VentureInfoModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-md animate-fade-in overflow-y-auto">
      <div className="glass-panel max-w-2xl w-full p-6 sm:p-8 rounded-3xl border border-amber-300 bg-white/95 shadow-2xl flex flex-col gap-6 relative my-8">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-amber-50 hover:bg-amber-100 text-slate-700 hover:text-slate-900 transition-colors border border-amber-200"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-400 via-yellow-400 to-amber-500 flex items-center justify-center text-slate-950 shadow-md shadow-amber-400/25 flex-shrink-0">
            <Lightbulb className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-mono font-bold text-amber-700 uppercase tracking-widest">
              Business Venture Blueprint
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              WearYourArt: Custom Apparel Platform
            </h2>
            <p className="text-xs text-slate-500 mt-1 font-medium">
              Engineered by Pradeep Kumar.P, Nithin Elango.T & Mohammed Rasheed Irfan.R (CSE-B)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div className="p-4 rounded-2xl border border-red-200 bg-red-50/70">
            <span className="text-red-700 font-extrabold uppercase tracking-wider text-[10px] block mb-1">
              Traditional Industry Flaws
            </span>
            <ul className="space-y-1.5 text-slate-700">
              <li>• Flat, inaccurate 2D preview boxes</li>
              <li>• Hidden fabric weights (GSM undisclosed)</li>
              <li>• Rigid pre-set bounding boxes</li>
              <li>• High customer return rates from unmet expectations</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl border border-amber-300 bg-amber-50/80">
            <span className="text-amber-800 font-extrabold uppercase tracking-wider text-[10px] block mb-1">
              WearYourArt Innovation
            </span>
            <ul className="space-y-1.5 text-slate-700">
              <li>• Real-time interactive 3D garment models</li>
              <li>• 100% GSM density & material transparency</li>
              <li>• Free-form 360° sticker & decal positioning</li>
              <li>• AI-powered vector graphics & prompt generation</li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
            The 5 Whys Root Cause Analysis
          </h3>
          <div className="bg-amber-50/60 border border-amber-200 p-4 rounded-2xl flex flex-col gap-2.5 text-xs">
            <div className="flex items-start gap-2">
              <span className="font-mono font-black text-amber-700">01</span>
              <div>
                <strong className="text-slate-900">Why high return rates in custom tees?</strong>
                <p className="text-slate-600 text-[11px]">Delivered apparel fails customer expectations in fabric hand-feel and visual placement.</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-mono font-black text-amber-700">02</span>
              <div>
                <strong className="text-slate-900">Why does visual appearance fail?</strong>
                <p className="text-slate-600 text-[11px]">Existing platforms use flat 2D templates that don&apos;t represent 3D drape on a human silhouette.</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-mono font-black text-amber-700">03</span>
              <div>
                <strong className="text-slate-900">Why restricted print locations?</strong>
                <p className="text-slate-600 text-[11px]">Legacy printing web apps limit users to rigid rectangular bounding boxes.</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-mono font-black text-amber-700">04</span>
              <div>
                <strong className="text-slate-900">Why disappointment in cloth quality?</strong>
                <p className="text-slate-600 text-[11px]">Traditional sites conceal exact fabric metrics like GSM, fiber staple length, and shrinkage.</p>
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="font-mono font-black text-amber-700">05</span>
              <div>
                <strong className="text-slate-900">Why did the market lack digital innovation?</strong>
                <p className="text-slate-600 text-[11px]">Solutions prioritized low-cost bulk manufacturing over customer-centric real-time 3D tech.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-amber-200 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-600 font-medium">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-amber-600" />
            <span>Founders: Pradeep Kumar • Nithin Elango • Mohammed Rasheed Irfan</span>
          </div>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-500 hover:to-yellow-500 text-slate-950 font-bold transition-all text-xs border border-amber-300 shadow-xs cursor-pointer"
          >
            Explore 3D Studio
          </button>
        </div>
      </div>
    </div>
  );
};
