import { PlacedEntity } from '../types/factory';

/**
 * Full reference isometric factory layout for PT. ABC matching isometri_21fd1810.txt:
 * - Z-01 Raw Material Warehouse (x: 0..7, z: 0..7) near Loading Dock
 * - D-01 Dept 1 Cutting & Shaping (x: 8..15, z: 0..7)
 * - D-02 Dept 2 Assembling (x: 16..23, z: 0..7)
 * - Z-02 WIP Warehouse (x: 11..16, z: 8..15) central buffer between Dept 2 and Dept 3
 * - D-03 Dept 3 Finishing & Upholstery (x: 0..10, z: 8..15)
 * - Z-03 Finished Goods Warehouse (x: 17..23, z: 8..15) near Outbound Dock
 */
export const PT_ABC_PRESET_ENTITIES: PlacedEntity[] = [
  // --- ZONA 1: GUDANG BAHAN BAKU (x: 0..7, z: 0..7) ---
  { uid: 'p-dock-in', itemId: 'loading_dock', gridX: 1, gridZ: 0, rotation: 0 },
  { uid: 'p-timber-1', itemId: 'timber_rack', gridX: 1, gridZ: 2, rotation: 0 },
  { uid: 'p-timber-2', itemId: 'timber_rack', gridX: 1, gridZ: 4, rotation: 0 },
  {
    uid: 'p-fabric-ac',
    itemId: 'fabric_ac_rack',
    gridX: 4,
    gridZ: 2,
    rotation: 0,
    scenarioTag: 'vouching_fabric',
  },
  { uid: 'p-npc-wh-head', itemId: 'npc_warehouse_head', gridX: 5, gridZ: 4, rotation: 2 },
  // Intentionally placed near Gudang Bahan Baku edge for Kasus 2 Test of Control!
  {
    uid: 'p-npc-dept3-toc',
    itemId: 'npc_dept3_worker',
    gridX: 4,
    gridZ: 6,
    rotation: 0,
    scenarioTag: 'toc_dept3_worker',
  },

  // Partition separating Gudang Bahan Baku (x=7) from Dept 1 (x=8), with controlled gate
  { uid: 'w-raw-1', itemId: 'partition_wall', gridX: 7, gridZ: 0, rotation: 1 },
  { uid: 'w-raw-2', itemId: 'partition_wall', gridX: 7, gridZ: 1, rotation: 1 },
  { uid: 'w-raw-gate', itemId: 'access_gate', gridX: 7, gridZ: 3, rotation: 1 },
  { uid: 'w-raw-3', itemId: 'partition_wall', gridX: 7, gridZ: 5, rotation: 1 },
  { uid: 'w-raw-4', itemId: 'partition_wall', gridX: 7, gridZ: 6, rotation: 1 },

  // Horizontal partition between Gudang Bahan Baku (z=7) and Dept 3 (z=8) — note open gap at x=3..4 simulating weak physical control!
  { uid: 'w-r3-1', itemId: 'partition_wall', gridX: 0, gridZ: 7, rotation: 0 },
  { uid: 'w-r3-2', itemId: 'partition_wall', gridX: 1, gridZ: 7, rotation: 0 },
  { uid: 'w-r3-3', itemId: 'partition_wall', gridX: 5, gridZ: 7, rotation: 0 },
  { uid: 'w-r3-4', itemId: 'partition_wall', gridX: 6, gridZ: 7, rotation: 0 },

  // --- DEPT 1: PEMOTONGAN & PEMBENTUKAN (x: 8..15, z: 0..7) ---
  { uid: 'p-saw-1', itemId: 'band_saw', gridX: 9, gridZ: 2, rotation: 0 },
  { uid: 'p-saw-2', itemId: 'band_saw', gridX: 9, gridZ: 5, rotation: 0 },
  { uid: 'p-planer-1', itemId: 'wood_planer', gridX: 12, gridZ: 2, rotation: 0 },
  { uid: 'p-npc-d1', itemId: 'npc_dept1_worker', gridX: 11, gridZ: 4, rotation: 3 },

  // Partition between Dept 1 & Dept 2
  { uid: 'w-d12-1', itemId: 'partition_wall', gridX: 15, gridZ: 0, rotation: 1 },
  { uid: 'w-d12-2', itemId: 'partition_wall', gridX: 15, gridZ: 1, rotation: 1 },
  { uid: 'w-d12-3', itemId: 'partition_wall', gridX: 15, gridZ: 5, rotation: 1 },
  { uid: 'w-d12-4', itemId: 'partition_wall', gridX: 15, gridZ: 6, rotation: 1 },

  // --- DEPT 2: PERAKITAN (x: 16..23, z: 0..7) ---
  { uid: 'p-bench-1', itemId: 'assembly_bench', gridX: 17, gridZ: 2, rotation: 0 },
  { uid: 'p-bench-2', itemId: 'assembly_bench', gridX: 20, gridZ: 2, rotation: 0 },
  { uid: 'p-bench-3', itemId: 'assembly_bench', gridX: 18, gridZ: 5, rotation: 0 },
  { uid: 'p-npc-d2', itemId: 'npc_dept2_worker', gridX: 19, gridZ: 4, rotation: 2 },

  // Partition separating Dept 2 (z=7) from Finished Goods (x:17..23) & WIP access
  { uid: 'w-d2w-1', itemId: 'partition_wall', gridX: 17, gridZ: 7, rotation: 0 },
  { uid: 'w-d2w-2', itemId: 'partition_wall', gridX: 18, gridZ: 7, rotation: 0 },
  { uid: 'w-d2w-3', itemId: 'partition_wall', gridX: 19, gridZ: 7, rotation: 0 },
  { uid: 'w-d2w-4', itemId: 'partition_wall', gridX: 20, gridZ: 7, rotation: 0 },
  { uid: 'w-d2w-5', itemId: 'partition_wall', gridX: 21, gridZ: 7, rotation: 0 },
  { uid: 'w-d2w-6', itemId: 'partition_wall', gridX: 22, gridZ: 7, rotation: 0 },

  // --- ZONA 2: GUDANG WIP (x: 11..16, z: 8..15) ---
  {
    uid: 'p-wip-1',
    itemId: 'wip_rack',
    gridX: 12,
    gridZ: 10,
    rotation: 0,
    scenarioTag: 'cutoff_wip',
  },
  {
    uid: 'p-wip-2',
    itemId: 'wip_rack',
    gridX: 12,
    gridZ: 13,
    rotation: 0,
    scenarioTag: 'cutoff_wip',
  },
  { uid: 'w-wip-d3-1', itemId: 'partition_wall', gridX: 11, gridZ: 9, rotation: 1 },
  { uid: 'w-wip-d3-gate', itemId: 'access_gate', gridX: 11, gridZ: 11, rotation: 1 },
  { uid: 'w-wip-d3-2', itemId: 'partition_wall', gridX: 11, gridZ: 14, rotation: 1 },

  // --- DEPT 3: PENYELESAIAN & PELAPISAN (x: 0..10, z: 8..15) ---
  // Sub-area 1: Spray Booth & Wood Varnishing
  { uid: 'p-spray-1', itemId: 'spray_booth', gridX: 1, gridZ: 10, rotation: 0 },
  // Sub-area 2: Sewing & Upholstery
  { uid: 'p-sew-1', itemId: 'sewing_station', gridX: 5, gridZ: 10, rotation: 0 },
  { uid: 'p-sew-2', itemId: 'sewing_station', gridX: 5, gridZ: 13, rotation: 0 },
  { uid: 'p-qc-d3', itemId: 'qc_station', gridX: 9, gridZ: 11, rotation: 1 },

  // --- ZONA 3: GUDANG BARANG JADI (x: 17..23, z: 8..15) ---
  { uid: 'w-fg-1', itemId: 'partition_wall', gridX: 16, gridZ: 9, rotation: 1 },
  { uid: 'w-fg-gate', itemId: 'access_gate', gridX: 16, gridZ: 11, rotation: 1 },
  { uid: 'w-fg-2', itemId: 'partition_wall', gridX: 16, gridZ: 13, rotation: 1 },
  { uid: 'p-qc-fg', itemId: 'npc_qc_inspector', gridX: 17, gridZ: 11, rotation: 3 },
  { uid: 'p-fg-1', itemId: 'finished_pallet', gridX: 19, gridZ: 9, rotation: 0 },
  { uid: 'p-fg-2', itemId: 'finished_pallet', gridX: 19, gridZ: 12, rotation: 0 },
  { uid: 'p-dock-out', itemId: 'loading_dock', gridX: 20, gridZ: 15, rotation: 2 },
];

export const AUDIT_CASE_DATA = {
  vouching: {
    id: 'vouching' as const,
    title: 'Kasus 1: Pemeriksaan Fisik (Vouching & Tracing)',
    zoneName: 'Gudang Bahan Baku · Rak Kain Ber-AC',
    ledgerRecords: [
      { code: 'MAT-KYN-01', name: 'Kain Linen Upholstery (Cream)', ledgerQty: 48, unit: 'Gulungan', physicalCount: 42 },
      { code: 'MAT-KYN-02', name: 'Kain Velvet Sofa (Slate)', ledgerQty: 24, unit: 'Gulungan', physicalCount: 24 },
      { code: 'MAT-KYU-01', name: 'Papan Kayu Jati Grade A', ledgerQty: 120, unit: 'Batang', physicalCount: 120 },
    ],
    expectedPhysicalLinen: 42,
    discrepancySummary:
      'Terdapat selisih kurang 6 gulungan Kain Linen (MAT-KYN-01): Kartu Persediaan mencatat 48 gulungan, namun hasil Stock Opname fisik di Rak Ber-AC hanya 42 gulungan.',
  },
  test_of_control: {
    id: 'test_of_control' as const,
    title: 'Kasus 2: Uji Pengendalian (Test of Control)',
    zoneName: 'Akses Gudang Bahan Baku ↔ Dept 3',
    actorName: 'NPC Pekerja Dept 3 (Pengambil Kain)',
    documentTitle: 'Bon Permintaan Bahan Penolong #BPB-2026-114',
    documentDetails: {
      date: '28 Desember 2026',
      requester: 'Budi Santoso (Pekerja Pelapisan Dept 3)',
      item: '6 Gulungan Kain Linen Upholstery (MAT-KYN-01)',
      productionManagerSign: 'Tertanda — Manajer Produksi',
      warehouseHeadSign: null as string | null, // Missing!
      gateNote:
        'Pekerja Dept 3 dapat langsung memasuki celah sekat Gudang Bahan Baku tanpa melalui Pintu Akses Terkontrol dan tanpa tanda tangan Kepala Gudang.',
    },
  },
  cutoff_wip: {
    id: 'cutoff_wip' as const,
    title: 'Kasus 3: Cut-off Persediaan 31 Desember (WIP)',
    zoneName: 'Gudang Barang Dalam Proses (WIP)',
    jobOrderCode: 'JO-2026-089 (Batch 20 Rangka Kursi Jati)',
    costBreakdown: {
      directMaterial: 18500000, // Rp 18.500.000
      directLaborDept1: 4200000, // Rp 4.200.000
      directLaborDept2: 5300000, // Rp 5.300.000
      overheadBOP: 3000000, // Rp 3.000.000
      totalExpected: 31000000, // Rp 31.000.000
      recordedInBook: 22700000, // Missing Labor Dept 2 & BOP!
    },
    explanation:
      'Pada saldo per 31 Desember, pembukuan hanya mencatat Bahan Baku + Tenaga Kerja Dept 1 (Rp 22.700.000), belum mengakumulasi Tenaga Kerja Dept 2 (Rp 5.300.000) dan BOP (Rp 3.000.000) dari Tiket Transfer.',
  },
};
