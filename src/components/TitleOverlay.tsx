import React, { useEffect } from 'react';
import { ArrowRight, Layers, ShieldCheck } from 'lucide-react';

interface TitleOverlayProps {
  onStartPreset: () => void;
  onStartEmpty: () => void;
}

export const TitleOverlay: React.FC<TitleOverlayProps> = ({
  onStartPreset,
  onStartEmpty,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStartPreset();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStartPreset]);

  return (
    <div className="fixed inset-0 z-30 flex items-center pointer-events-auto bg-gradient-to-r from-slate-950/92 via-slate-950/72 to-transparent">
      <div className="max-w-xl pl-8 sm:pl-14 pr-6 py-10 flex flex-col gap-6">
        {/* Bespoke inline SVG Isometric Factory Emblem */}
        <div className="flex items-center gap-3.5">
          <svg
            width="42"
            height="42"
            viewBox="0 0 42 42"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
            className="shrink-0"
          >
            <path
              d="M21 3L37 12.2V30.6L21 39.8L5 30.6V12.2L21 3Z"
              fill="#0F172A"
              stroke="#F59E0B"
              strokeWidth="1.75"
            />
            <path
              d="M21 3L37 12.2L21 21.4L5 12.2L21 3Z"
              fill="#1E293B"
              stroke="#38BDF8"
              strokeWidth="1.25"
            />
            <path
              d="M21 21.4V39.8"
              stroke="#F59E0B"
              strokeWidth="1.5"
            />
            <path
              d="M12 16.2V26.4M29 16.2V26.4"
              stroke="#94A3B8"
              strokeWidth="1.25"
              strokeLinecap="round"
            />
          </svg>
          <div className="text-xs font-medium tracking-wider text-amber-400 uppercase font-mono">
            PT. ABC · Manufaktur Mebel &amp; Sofa
          </div>
        </div>

        <div className="space-y-3">
          <h1
            className="text-4xl sm:text-5xl font-bold text-slate-50 leading-[1.12] tracking-tight"
            style={{ textWrap: 'balance' }}
          >
            Virtual Isometric Factory Builder &amp; Audit Simulator
          </h1>
          <p className="text-base text-slate-300 leading-relaxed max-w-lg">
            Rancang tata letak pabrik 3D isometric secara langsung, tegakkan pemisahan fungsi antar
            gudang dan departemen produksi, serta jalankan simulasi praktikum auditing.
          </p>
        </div>

        {/* Clean Primary & Secondary Actions */}
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="button"
            onClick={onStartPreset}
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Buka Pabrik PT. ABC</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onStartEmpty}
            className="inline-flex items-center gap-2 px-4 py-3 rounded-lg bg-slate-900/95 hover:bg-slate-800 border border-slate-700 text-slate-100 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-400"
          >
            <Layers className="w-4 h-4 text-teal-400" />
            <span>Bangun dari Lahan Kosong</span>
          </button>
        </div>

        {/* Single flat control-hint line */}
        <div className="pt-2 border-t border-slate-800/90 text-xs text-slate-400 font-mono">
          Klik Kiri Pilih/Bangun · Klik Kanan/Drag Putar · Scroll Zoom · R Rotasi · H Sembunyikan HUD
        </div>
      </div>
    </div>
  );
};
