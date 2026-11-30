import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Move,
  RotateCw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import { CATALOG_MAP, FACTORY_ZONES } from '../data/factoryCatalog';
import { AUDIT_CASE_DATA } from '../data/ptAbcPreset';
import { getZoneAtGrid } from '../three/IsometricSceneManager';
import {
  AuditCaseProgress,
  AuditVerdict,
  PlacedEntity,
  SegregationMetrics,
  SimulationPeriod,
  ZoneId,
} from '../types/factory';
import { formatIDR } from '../utils/segregationCheck';

interface InspectorDrawerProps {
  selectedEntity: PlacedEntity | null;
  selectedZoneId: ZoneId | null;
  period: SimulationPeriod;
  segregation: SegregationMetrics;
  auditProgress: AuditCaseProgress;
  onUpdateAuditProgress: React.Dispatch<React.SetStateAction<AuditCaseProgress>>;
  onRotateEntity: (uid: string) => void;
  onStartMoveEntity: (uid: string) => void;
  onDeleteEntity: (uid: string) => void;
  onClose: () => void;
  onPlayAuditSound: (isFinding: boolean) => void;
}

export const InspectorDrawer: React.FC<InspectorDrawerProps> = ({
  selectedEntity,
  selectedZoneId,
  period,
  segregation,
  auditProgress,
  onUpdateAuditProgress,
  onRotateEntity,
  onStartMoveEntity,
  onDeleteEntity,
  onClose,
  onPlayAuditSound,
}) => {
  if (!selectedEntity && !selectedZoneId) return null;

  const entityDef = selectedEntity ? CATALOG_MAP[selectedEntity.itemId] : null;
  const resolvedZoneId = selectedEntity
    ? getZoneAtGrid(selectedEntity.gridX, selectedEntity.gridZ)
    : selectedZoneId;
  const zoneDef = resolvedZoneId
    ? FACTORY_ZONES.find((z) => z.id === resolvedZoneId) ?? null
    : null;

  // Determine if selected entity triggers one of the 3 Auditing Practicum Scenarios
  const isVouchingTarget =
    selectedEntity?.itemId === 'fabric_ac_rack' ||
    selectedEntity?.scenarioTag === 'vouching_fabric';
  const isTocTarget =
    selectedEntity?.itemId === 'npc_dept3_worker' ||
    selectedEntity?.scenarioTag === 'toc_dept3_worker';
  const isCutoffWipTarget =
    selectedEntity?.itemId === 'wip_rack' ||
    selectedEntity?.scenarioTag === 'cutoff_wip' ||
    (!selectedEntity && selectedZoneId === 'wip');

  const submitVouching = (verdict: AuditVerdict) => {
    onPlayAuditSound(verdict === 'finding');
    onUpdateAuditProgress((prev) => ({
      ...prev,
      vouching: {
        ...prev.vouching,
        verdict,
      },
    }));
  };

  const submitToc = (verdict: AuditVerdict) => {
    onPlayAuditSound(verdict === 'finding');
    onUpdateAuditProgress((prev) => ({
      ...prev,
      test_of_control: {
        ...prev.test_of_control,
        checkedAuthorization: true,
        verdict,
      },
    }));
  };

  const submitCutoff = (verdict: AuditVerdict) => {
    onPlayAuditSound(verdict === 'finding');
    onUpdateAuditProgress((prev) => ({
      ...prev,
      cutoff_wip: {
        ...prev.cutoff_wip,
        verdict,
      },
    }));
  };

  return (
    <aside
      aria-label="Inspektur Objek dan Praktikum Audit"
      className="fixed top-4 right-4 z-20 w-[min(390px,92vw)] max-h-[calc(100vh-185px)] overflow-y-auto builder-scroll rounded-xl bg-slate-950/95 border border-slate-700/80 shadow-2xl p-4 flex flex-col gap-4 pointer-events-auto"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3 pb-3 border-b border-slate-800">
        <div>
          <div className="text-xs font-mono text-amber-400 mb-0.5">
            {selectedEntity
              ? `Koordinat (${selectedEntity.gridX}, ${selectedEntity.gridZ}) · ${selectedEntity.rotation * 90}°`
              : zoneDef
                ? `Zona ${zoneDef.code}`
                : 'Inspeksi'}
          </div>
          <h2 className="text-base font-bold text-slate-50 leading-snug">
            {entityDef ? entityDef.name : zoneDef?.name}
          </h2>
          {zoneDef && selectedEntity && (
            <div className="text-xs text-slate-400 mt-0.5">
              Lokasi: {zoneDef.code} — {zoneDef.shortName}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          title="Tutup Panel (Esc)"
          className="p-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer shrink-0"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Builder Quick Actions for Selected Entity */}
      {selectedEntity && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onRotateEntity(selectedEntity.uid)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
          >
            <RotateCw className="w-3.5 h-3.5 text-amber-400" />
            <span>Putar</span>
          </button>
          <button
            type="button"
            onClick={() => onStartMoveEntity(selectedEntity.uid)}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-medium text-slate-200 transition-colors cursor-pointer"
          >
            <Move className="w-3.5 h-3.5 text-sky-400" />
            <span>Pindah</span>
          </button>
          <button
            type="button"
            onClick={() => onDeleteEntity(selectedEntity.uid)}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-rose-950/70 border border-slate-700 hover:border-rose-600/50 text-xs font-medium text-rose-300 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Hapus</span>
          </button>
        </div>
      )}

      {/* Description & Audit Role */}
      <div className="space-y-2.5 text-xs text-slate-300 leading-relaxed">
        <p>{entityDef ? entityDef.description : zoneDef?.description}</p>
        <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
          <div className="font-semibold text-teal-400 mb-1 flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Relevansi Pengendalian Internal</span>
          </div>
          <p>{entityDef ? entityDef.auditRelevance : zoneDef?.auditRole}</p>
        </div>
      </div>

      {/* Zone Audit Trail Documents */}
      {zoneDef && (
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-slate-400" />
            <span>Dokumen Audit Zona {zoneDef.code}</span>
          </div>
          <ul className="space-y-1 text-xs text-slate-400">
            {zoneDef.documents.map((doc) => (
              <li
                key={doc}
                className="px-2.5 py-1.5 rounded bg-slate-900/70 border border-slate-800/80"
              >
                {doc}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* CASE 1: VOUCHING & TRACING (Rak Kain Ber-AC) */}
      {isVouchingTarget && (
        <div className="pt-3 border-t border-slate-800 space-y-3">
          <div className="text-xs font-bold text-sky-400">
            {AUDIT_CASE_DATA.vouching.title}
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Bandingkan stok fisik pada Rak Kain Ber-AC (Gudang Bahan Baku) dengan catatan{' '}
            <span className="text-slate-100 font-medium">Inventory Ledger</span> berikut:
          </p>

          <div className="rounded-lg border border-slate-800 overflow-hidden text-[11px]">
            <table className="w-full text-left">
              <thead className="bg-slate-900 text-slate-400">
                <tr>
                  <th className="py-1.5 px-2 font-medium">Material</th>
                  <th className="py-1.5 px-2 font-medium text-right">Ledger</th>
                  <th className="py-1.5 px-2 font-medium text-right">Fisik 3D</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 font-mono tabular-nums">
                {AUDIT_CASE_DATA.vouching.ledgerRecords.map((row) => {
                  const mismatch = row.ledgerQty !== row.physicalCount;
                  return (
                    <tr key={row.code} className="bg-slate-950">
                      <td className="py-1.5 px-2 font-sans text-slate-200">{row.name}</td>
                      <td className="py-1.5 px-2 text-right text-slate-300">{row.ledgerQty}</td>
                      <td
                        className={`py-1.5 px-2 text-right font-semibold ${
                          mismatch ? 'text-amber-400' : 'text-emerald-400'
                        }`}
                      >
                        {row.physicalCount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs text-slate-300">
              Input hasil hitung fisik Kain Linen (Gulungan):
            </label>
            <input
              type="number"
              value={auditProgress.vouching.physicalCountEntered}
              onChange={(e) =>
                onUpdateAuditProgress((prev) => ({
                  ...prev,
                  vouching: { ...prev.vouching, physicalCountEntered: e.target.value },
                }))
              }
              placeholder="Contoh: 42"
              className="w-full px-3 py-1.5 rounded-md bg-slate-900 border border-slate-700 text-xs font-mono tabular-nums text-white focus:outline-none focus:border-sky-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => submitVouching('finding')}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                auditProgress.vouching.verdict === 'finding'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-900 hover:bg-slate-800 border border-amber-500/50 text-amber-300'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Catat Selisih (-6)</span>
            </button>
            <button
              type="button"
              onClick={() => submitVouching('pass')}
              className={`inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                auditProgress.vouching.verdict === 'pass'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Sesuai</span>
            </button>
          </div>
        </div>
      )}

      {/* CASE 2: TEST OF CONTROL (NPC Pekerja Dept 3) */}
      {isTocTarget && (
        <div className="pt-3 border-t border-slate-800 space-y-3">
          <div className="text-xs font-bold text-amber-400">
            {AUDIT_CASE_DATA.test_of_control.title}
          </div>
          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
            <div className="font-semibold text-slate-100">
              {AUDIT_CASE_DATA.test_of_control.documentTitle}
            </div>
            <div className="text-slate-400">
              Pemohon: {AUDIT_CASE_DATA.test_of_control.documentDetails.requester}
            </div>
            <div className="text-slate-300">
              Item: {AUDIT_CASE_DATA.test_of_control.documentDetails.item}
            </div>
            <div className="pt-1 border-t border-slate-800 flex items-center justify-between">
              <span className="text-slate-400">Otorisasi Manajer Produksi:</span>
              <span className="text-emerald-400 font-medium">Ada</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Tanda Tangan Kepala Gudang:</span>
              <span className="text-rose-400 font-semibold">TIDAK ADA (Kosong)</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-400">Sekat Fisik Gudang → Dept 3:</span>
              <span
                className={
                  segregation.hasPartitionSeparation
                    ? 'text-emerald-400 font-medium'
                    : 'text-amber-400 font-semibold'
                }
              >
                {segregation.hasPartitionSeparation ? 'Tertutup Rapat' : 'Ada Celah Terbuka'}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-300 leading-relaxed">
            Pekerja Dept 3 mengambil kain tanpa tanda tangan Kepala Gudang. Apa kesimpulan Test of Control Anda?
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => submitToc('finding')}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                auditProgress.test_of_control.verdict === 'finding'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-900 hover:bg-slate-800 border border-amber-500/50 text-amber-300'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Temuan Kelemahan IC</span>
            </button>
            <button
              type="button"
              onClick={() => submitToc('pass')}
              className={`inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                auditProgress.test_of_control.verdict === 'pass'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Efektif</span>
            </button>
          </div>
        </div>
      )}

      {/* CASE 3: CUT-OFF PERSEDIAAN 31 DESEMBER (Gudang WIP) */}
      {isCutoffWipTarget && (
        <div className="pt-3 border-t border-slate-800 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="text-xs font-bold text-teal-400">
              {AUDIT_CASE_DATA.cutoff_wip.title}
            </div>
            <span className="text-[11px] font-mono text-slate-400">
              {period === 'cutoff_dec31' ? '31 Des' : 'Berjalan'}
            </span>
          </div>

          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800 space-y-1.5 text-xs">
            <div className="font-semibold text-slate-100">
              {AUDIT_CASE_DATA.cutoff_wip.jobOrderCode}
            </div>
            <div className="flex justify-between font-mono tabular-nums text-slate-300">
              <span>Bahan Baku Kayu Jati</span>
              <span>{formatIDR(AUDIT_CASE_DATA.cutoff_wip.costBreakdown.directMaterial)}</span>
            </div>
            <div className="flex justify-between font-mono tabular-nums text-slate-300">
              <span>Tenaga Kerja Dept 1</span>
              <span>{formatIDR(AUDIT_CASE_DATA.cutoff_wip.costBreakdown.directLaborDept1)}</span>
            </div>
            <div className="flex justify-between font-mono tabular-nums text-amber-300">
              <span>Tenaga Kerja Dept 2 (Transfer Ticket)</span>
              <span>{formatIDR(AUDIT_CASE_DATA.cutoff_wip.costBreakdown.directLaborDept2)}</span>
            </div>
            <div className="flex justify-between font-mono tabular-nums text-amber-300">
              <span>BOP Dibebankan Dept 2</span>
              <span>{formatIDR(AUDIT_CASE_DATA.cutoff_wip.costBreakdown.overheadBOP)}</span>
            </div>
            <div className="pt-1.5 border-t border-slate-800 flex justify-between font-mono tabular-nums text-slate-400">
              <span>Tercatat di Neraca 31 Des:</span>
              <span className="text-rose-400 font-semibold">
                {formatIDR(AUDIT_CASE_DATA.cutoff_wip.costBreakdown.recordedInBook)}
              </span>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs text-slate-300">
              Hitung Nilai Wajar WIP Seharusnya (Rp):
            </label>
            <input
              type="number"
              value={auditProgress.cutoff_wip.calculatedTotalCost}
              onChange={(e) =>
                onUpdateAuditProgress((prev) => ({
                  ...prev,
                  cutoff_wip: { ...prev.cutoff_wip, calculatedTotalCost: e.target.value },
                }))
              }
              placeholder="Contoh: 31000000"
              className="w-full px-3 py-1.5 rounded-md bg-slate-900 border border-slate-700 text-xs font-mono tabular-nums text-white focus:outline-none focus:border-teal-400"
            />
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => submitCutoff('finding')}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                auditProgress.cutoff_wip.verdict === 'finding'
                  ? 'bg-amber-500 text-slate-950'
                  : 'bg-slate-900 hover:bg-slate-800 border border-amber-500/50 text-amber-300'
              }`}
            >
              <AlertTriangle className="w-3.5 h-3.5" />
              <span>Koreksi (+Rp 8,3 jt)</span>
            </button>
            <button
              type="button"
              onClick={() => submitCutoff('pass')}
              className={`inline-flex items-center justify-center gap-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                auditProgress.cutoff_wip.verdict === 'pass'
                  ? 'bg-emerald-500 text-slate-950'
                  : 'bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Wajar</span>
            </button>
          </div>
        </div>
      )}
    </aside>
  );
};
