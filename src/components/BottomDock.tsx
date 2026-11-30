import React from 'react';
import {
  Box,
  CalendarClock,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Compass,
  Eraser,
  Hammer,
  MousePointer,
  Move,
  RotateCw,
  ShieldAlert,
  Trash2,
  Volume2,
  VolumeX,
  RotateCcw,
} from 'lucide-react';
import { BUILDER_CATALOG, FACTORY_ZONES } from '../data/factoryCatalog';
import {
  AuditCaseId,
  BuilderItemId,
  BuilderTool,
  CameraPreset,
  ItemCategory,
  RotationStep,
  SimulationPeriod,
  WorkspaceMode,
  ZoneId,
} from '../types/factory';

interface BottomDockProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  workspaceMode: WorkspaceMode;
  onChangeWorkspaceMode: (mode: WorkspaceMode) => void;
  builderTool: BuilderTool;
  onChangeBuilderTool: (tool: BuilderTool) => void;
  category: ItemCategory;
  onChangeCategory: (cat: ItemCategory) => void;
  selectedBuildItem: BuilderItemId | null;
  onSelectBuildItem: (id: BuilderItemId) => void;
  rotation: RotationStep;
  onRotate: () => void;
  period: SimulationPeriod;
  onTogglePeriod: () => void;
  cameraPreset: CameraPreset;
  onChangeCameraPreset: (preset: CameraPreset) => void;
  muted: boolean;
  onToggleMute: () => void;
  onResetPreset: () => void;
  onClearFloor: () => void;
  onOpenWorkbook: () => void;
  onFocusZone: (zoneId: ZoneId) => void;
  onTriggerAuditCase: (caseId: AuditCaseId) => void;
  completedCasesCount: number;
}

const CATEGORIES: { id: ItemCategory; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'zones', label: 'Zona & Sekat' },
  { id: 'warehouse', label: 'Gudang' },
  { id: 'production', label: 'Mesin & QC' },
  { id: 'npc', label: 'NPC & Audit' },
];

export const BottomDock: React.FC<BottomDockProps> = ({
  collapsed,
  onToggleCollapse,
  workspaceMode,
  onChangeWorkspaceMode,
  builderTool,
  onChangeBuilderTool,
  category,
  onChangeCategory,
  selectedBuildItem,
  onSelectBuildItem,
  rotation,
  onRotate,
  period,
  onTogglePeriod,
  cameraPreset,
  onChangeCameraPreset,
  muted,
  onToggleMute,
  onResetPreset,
  onClearFloor,
  onOpenWorkbook,
  onFocusZone,
  onTriggerAuditCase,
  completedCasesCount,
}) => {
  const filteredItems =
    category === 'all'
      ? BUILDER_CATALOG
      : BUILDER_CATALOG.filter((item) => item.category === category);

  return (
    <div
      className={`fixed bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(980px,95vw)] transition-transform duration-200 ease-out pointer-events-none ${
        collapsed ? 'translate-y-[calc(100%-34px)]' : 'translate-y-0'
      }`}
    >
      {/* Collapse / Expand Tab */}
      <div className="flex justify-center mb-1.5">
        <button
          type="button"
          onClick={onToggleCollapse}
          className="pointer-events-auto inline-flex items-center gap-1.5 px-3 py-1 rounded-t-lg bg-slate-950/95 border border-b-0 border-slate-700/80 text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {collapsed ? (
            <>
              <ChevronUp className="w-3.5 h-3.5 text-amber-400" />
              <span>Tampilkan Kontrol (H)</span>
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              <span>Sembunyikan Kontrol (H)</span>
            </>
          )}
        </button>
      </div>

      {/* Main Dock Container — NO backdrop-filter over WebGL */}
      <div className="pointer-events-auto rounded-xl bg-slate-950/95 border border-slate-700/80 shadow-2xl px-3.5 py-2.5 flex flex-col gap-2.5">
        {/* Top Row: Mode Switch + Tool / Case Bar + Utility Cluster */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
          {/* Mode Segmented Switch */}
          <div className="flex items-center gap-1 p-0.5 rounded-lg bg-slate-900 border border-slate-800">
            <button
              type="button"
              onClick={() => onChangeWorkspaceMode('builder')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                workspaceMode === 'builder'
                  ? 'bg-amber-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Hammer className="w-3.5 h-3.5" />
              <span>Isometric Builder</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeWorkspaceMode('audit')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                workspaceMode === 'audit'
                  ? 'bg-teal-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              <span>Praktikum Audit</span>
            </button>
          </div>

          {/* Center Context Tools */}
          {workspaceMode === 'builder' ? (
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => onChangeBuilderTool('select')}
                title="Pilih & Inspeksi Objek"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  builderTool === 'select'
                    ? 'bg-slate-800 text-amber-400 border border-amber-500/40'
                    : 'text-slate-300 hover:bg-slate-900 border border-transparent'
                }`}
              >
                <MousePointer className="w-3.5 h-3.5" />
                <span>Pilih</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeBuilderTool('build')}
                title="Pasang Modul Baru"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  builderTool === 'build'
                    ? 'bg-slate-800 text-emerald-400 border border-emerald-500/40'
                    : 'text-slate-300 hover:bg-slate-900 border border-transparent'
                }`}
              >
                <Box className="w-3.5 h-3.5" />
                <span>Bangun</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeBuilderTool('move')}
                title="Pindahkan Objek"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  builderTool === 'move'
                    ? 'bg-slate-800 text-sky-400 border border-sky-500/40'
                    : 'text-slate-300 hover:bg-slate-900 border border-transparent'
                }`}
              >
                <Move className="w-3.5 h-3.5" />
                <span>Pindah</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeBuilderTool('delete')}
                title="Hapus Objek"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  builderTool === 'delete'
                    ? 'bg-slate-800 text-rose-400 border border-rose-500/40'
                    : 'text-slate-300 hover:bg-slate-900 border border-transparent'
                }`}
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus</span>
              </button>

              <span className="h-4 w-px bg-slate-800 mx-0.5" aria-hidden="true" />

              <button
                type="button"
                onClick={onRotate}
                title="Putar 90° (Tombol R)"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <RotateCw className="w-3.5 h-3.5 text-amber-400" />
                <span className="font-mono tabular-nums">{rotation * 90}°</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => onTriggerAuditCase('vouching')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-sky-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>1. Vouching Kain</span>
              </button>
              <button
                type="button"
                onClick={() => onTriggerAuditCase('test_of_control')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-amber-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>2. Uji Kontrol Dept 3</span>
              </button>
              <button
                type="button"
                onClick={() => onTriggerAuditCase('cutoff_wip')}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-teal-300 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <span>3. Cut-off WIP 31 Des</span>
              </button>
            </div>
          )}

          {/* Right Utility Cluster */}
          <div className="flex items-center gap-1.5">
            {/* Period Toggle */}
            <button
              type="button"
              onClick={onTogglePeriod}
              title="Ubah Periode Simulasi"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                period === 'cutoff_dec31'
                  ? 'bg-indigo-950 border-indigo-500/50 text-indigo-200'
                  : 'bg-slate-900 border-slate-700 text-slate-300 hover:text-white'
              }`}
            >
              <CalendarClock className="w-3.5 h-3.5" />
              <span>{period === 'cutoff_dec31' ? '31 Des Cut-off' : 'Operasi Normal'}</span>
            </button>

            {/* Camera Angle Presets */}
            <div className="hidden md:flex items-center gap-0.5 p-0.5 rounded-md bg-slate-900 border border-slate-800">
              <Compass className="w-3.5 h-3.5 text-slate-500 mx-1.5" />
              {(['ne', 'nw', 'se', 'sw', 'top'] as CameraPreset[]).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onChangeCameraPreset(preset)}
                  className={`px-2 py-1 rounded text-[11px] font-mono uppercase transition-colors cursor-pointer ${
                    cameraPreset === preset
                      ? 'bg-slate-700 text-white font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {preset}
                </button>
              ))}
            </div>

            {/* Kertas Kerja Audit Button */}
            <button
              type="button"
              onClick={onOpenWorkbook}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-teal-600 hover:bg-teal-500 text-slate-950 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Kertas Kerja</span>
              <span className="font-mono tabular-nums">({completedCasesCount}/3)</span>
            </button>

            {/* Mute Toggle */}
            <button
              type="button"
              onClick={onToggleMute}
              title={muted ? 'Aktifkan Audio' : 'Bisukan Audio'}
              className="p-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
            >
              {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Bottom Strip: Builder Item Tray OR Zone Quick Focus in Audit Mode */}
        {workspaceMode === 'builder' ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              {/* Category Filter Tabs */}
              <div className="flex items-center gap-1">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => onChangeCategory(cat.id)}
                    className={`px-2.5 py-1 rounded text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      category === cat.id
                        ? 'bg-slate-800 text-amber-400'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Preset / Clear Actions */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={onResetPreset}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-slate-300 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>Reset Preset PT. ABC</span>
                </button>
                <button
                  type="button"
                  onClick={onClearFloor}
                  className="inline-flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-rose-300 hover:text-rose-200 hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Eraser className="w-3 h-3" />
                  <span>Kosongkan Lahan</span>
                </button>
              </div>
            </div>

            {/* Horizontal Scrollable Module Cards */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 builder-scroll">
              {filteredItems.map((item) => {
                const active = builderTool === 'build' && selectedBuildItem === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectBuildItem(item.id)}
                    className={`flex flex-col items-start justify-between min-w-[132px] max-w-[144px] px-2.5 py-2 rounded-lg border text-left transition-colors cursor-pointer shrink-0 ${
                      active
                        ? 'bg-amber-500/15 border-amber-400 text-slate-50'
                        : 'bg-slate-900/90 hover:bg-slate-800 border-slate-800 text-slate-300'
                    }`}
                  >
                    <div className="flex items-center justify-between w-full gap-1 mb-1">
                      <span className="text-[10px] font-mono text-slate-400 tabular-nums">
                        {item.sizeX}×{item.sizeZ}
                      </span>
                      <span className="text-[10px] font-mono text-amber-400/90">
                        {item.isNPC ? 'NPC' : item.zoneAffinity === 'any' ? 'UMUM' : item.zoneAffinity.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-xs font-semibold truncate w-full">
                      {item.shortName}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 overflow-x-auto pb-0.5 builder-scroll">
            <span className="text-xs text-slate-400 whitespace-nowrap shrink-0">
              Fokus Zona Pabrik:
            </span>
            <div className="flex items-center gap-1.5">
              {FACTORY_ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => onFocusZone(z.id)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md bg-slate-900 hover:bg-slate-800 border border-slate-800 text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span
                    className="w-2 h-2 rounded-sm shrink-0"
                    style={{ backgroundColor: z.borderColor }}
                    aria-hidden="true"
                  />
                  <span className="font-mono text-[11px] text-slate-400">{z.code}</span>
                  <span>{z.shortName}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
