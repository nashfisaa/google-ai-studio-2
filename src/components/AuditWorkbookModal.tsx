import React, { useEffect } from 'react';
import { CheckCircle2, ClipboardCheck, ShieldAlert, X } from 'lucide-react';
import { AuditCaseId, AuditCaseProgress, SegregationMetrics } from '../types/factory';

interface AuditWorkbookModalProps {
  open: boolean;
  onClose: () => void;
  segregation: SegregationMetrics;
  auditProgress: AuditCaseProgress;
  onJumpToCase: (caseId: AuditCaseId) => void;
}

export const AuditWorkbookModal: React.FC<AuditWorkbookModalProps> = ({
  open,
  onClose,
  segregation,
  auditProgress,
  onJumpToCase,
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const vouchCorrect =
    auditProgress.vouching.verdict === 'finding' &&
    Number(auditProgress.vouching.physicalCountEntered) === 42;
  const tocCorrect = auditProgress.test_of_control.verdict === 'finding';
  const cutoffCorrect =
    auditProgress.cutoff_wip.verdict === 'finding' &&
    Number(auditProgress.cutoff_wip.calculatedTotalCost) === 31000000;

  const caseChecks = [
    {
      id: 'vouching' as const,
      title: '1. Vouching & Tracing Kain (Gudang Bahan Baku)',
      verdict: auditProgress.vouching.verdict,
      isAccurate: vouchCorrect,
      expectedHint: 'Fisik 42 gulungan vs Ledger 48 gulungan (Selisih -6)',
    },
    {
      id: 'test_of_control' as const,
      title: '2. Uji Pengendalian (Pekerja Dept 3)',
      verdict: auditProgress.test_of_control.verdict,
      isAccurate: tocCorrect,
      expectedHint: 'Kelemahan IC: Tanpa tanda tangan Kepala Gudang & celah sekat terbuka',
    },
    {
      id: 'cutoff_wip' as const,
      title: '3. Cut-off Persediaan 31 Desember (Gudang WIP)',
      verdict: auditProgress.cutoff_wip.verdict,
      isAccurate: cutoffCorrect,
      expectedHint: 'Nilai wajar Rp 31.000.000 (Koreksi kurang catat +Rp 8.300.000)',
    },
  ];

  const segregationItems = [
    { label: 'Gudang Bahan Baku (Kayu & Kain AC)', ok: segregation.hasRawMaterialZone },
    { label: 'Gudang WIP (Buffer Transit)', ok: segregation.hasWipZone },
    { label: 'Gudang Barang Jadi & Outbound', ok: segregation.hasFinishedZone },
    { label: '3 Departemen Produksi Berurutan', ok: segregation.hasAllDepartments },
    { label: 'Sekat Fisik Penuh (Gudang ↔ Dept 3 Tertutup)', ok: segregation.hasPartitionSeparation },
    { label: 'Pintu Akses Terkontrol (>= 2 Gerbang)', ok: segregation.hasAccessControlGate },
  ];

  const correctCasesCount = caseChecks.filter((c) => c.isAccurate).length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Kertas Kerja Praktikum Auditing PT. ABC"
      className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/80 p-4 pointer-events-auto"
    >
      <div className="w-full max-w-2xl max-h-[88vh] overflow-y-auto builder-scroll rounded-xl bg-slate-950 border border-slate-700 shadow-2xl p-6 flex flex-col gap-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-teal-500/15 text-teal-400">
              <ClipboardCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-50">
                Kertas Kerja Audit &amp; Evaluasi Tata Letak PT. ABC
              </h2>
              <p className="text-xs text-slate-400">
                Ringkasan pemeriksaan fisik, uji pengendalian internal, cut-off WIP, dan kepatuhan
                Segregation of Duties.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-md bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800">
            <div className="text-xs text-slate-400">Kepatuhan Tata Letak SoD</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-amber-400 mt-1">
              {segregation.complianceScore}%
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800">
            <div className="text-xs text-slate-400">Temuan Audit Tepat</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-teal-400 mt-1">
              {correctCasesCount} / 3
            </div>
          </div>
          <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800">
            <div className="text-xs text-slate-400">Modul 3D Terpasang</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-100 mt-1">
              {segregation.totalEntities} Unit
            </div>
          </div>
        </div>

        {/* 3 Audit Cases Checklist */}
        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold text-slate-200">
            Status Kasus Praktikum Auditing
          </h3>
          <div className="space-y-2">
            {caseChecks.map((item) => (
              <div
                key={item.id}
                className="p-3 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center justify-between gap-3"
              >
                <div className="space-y-0.5">
                  <div className="text-xs font-semibold text-slate-100">{item.title}</div>
                  <div className="text-[11px] text-slate-400">
                    {item.verdict === 'pending'
                      ? 'Belum diinspeksi — klik tombol di samping untuk meninjau objek 3D.'
                      : item.isAccurate
                        ? `Terverifikasi akurat: ${item.expectedHint}`
                        : `Kesimpulan tercatat (${item.verdict}), tinjau ulang angka & otorisasi.`}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.isAccurate ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Tepat</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onJumpToCase(item.id);
                      }}
                      className="px-2.5 py-1 rounded-md bg-slate-800 hover:bg-slate-700 text-xs font-medium text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Inspeksi
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Physical Segregation of Duties Layout Verification */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-200">
              Verifikasi Fisik Tata Letak (Segregation of Duties)
            </h3>
            {!segregation.hasPartitionSeparation && (
              <span className="text-[11px] text-amber-400 inline-flex items-center gap-1">
                <ShieldAlert className="w-3.5 h-3.5" />
                <span>Tutup celah sekat Gudang ↔ Dept 3 di Mode Builder</span>
              </span>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {segregationItems.map((row) => (
              <div
                key={row.label}
                className="px-3 py-2 rounded-lg bg-slate-900/70 border border-slate-800 flex items-center justify-between gap-2 text-xs"
              >
                <span className="text-slate-300">{row.label}</span>
                <span
                  className={`font-semibold shrink-0 ${
                    row.ok ? 'text-emerald-400' : 'text-rose-400'
                  }`}
                >
                  {row.ok ? 'Terpenuhi' : 'Belum'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
