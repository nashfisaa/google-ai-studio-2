import { CatalogItem, ZoneDefinition } from '../types/factory';

export const GRID_COLS = 24;
export const GRID_ROWS = 16;
export const TILE_SIZE = 2.0; // World units per grid tile

export const FACTORY_ZONES: ZoneDefinition[] = [
  {
    id: 'raw_material',
    code: 'Z-01',
    name: 'Gudang Bahan Baku',
    shortName: 'Gudang Bahan Baku',
    description:
      'Area penerimaan dari Loading Dock dengan rak pallet kayu jati/mahoni dan rak tertutup ber-AC untuk gulungan kain pelapis sofa.',
    auditRole:
      'Segregation of Duties: Hanya Kepala Gudang yang berhak mengeluarkan bahan baku & penolong berdasarkan Bon Permintaan yang diotorisasi Manajer Produksi.',
    documents: [
      'Kartu Persediaan (Inventory Ledger)',
      'Laporan Penerimaan Barang (Receiving Report)',
      'Bon Permintaan Bahan Baku (Material Requisition Form)',
    ],
    bounds: [0, 0, 7, 7],
    floorColor: '#243447',
    borderColor: '#0EA5E9',
  },
  {
    id: 'dept_1',
    code: 'D-01',
    name: 'Dept. 1: Pemotongan & Pembentukan',
    shortName: 'Dept 1 · Cutting',
    description:
      'Pengukuran, pemotongan, penyerutan kayu jati/mahoni menggunakan band saw dan mesin serut menjadi komponen kaki kursi, sandaran, dan rangka sofa.',
    auditRole:
      'Melacak pemakaian Direct Material dan jam kerja langsung pada Job Order Cost Sheet.',
    documents: [
      'Laporan Penggunaan Bahan Baku',
      'Kartu Jam Kerja Karyawan (Time Ticket)',
    ],
    bounds: [8, 0, 15, 7],
    floorColor: '#332B22',
    borderColor: '#F59E0B',
  },
  {
    id: 'dept_2',
    code: 'D-02',
    name: 'Dept. 2: Perakitan',
    shortName: 'Dept 2 · Assembling',
    description:
      'Perakitan komponen kayu menjadi rangka kursi dan sofa utuh menggunakan meja kerja, alat pres kayu, lem, paku, dan nail gun.',
    auditRole:
      'Memverifikasi perpindahan fisik antar departemen dan pembebanan Biaya Overhead Pabrik (BOP).',
    documents: [
      'Tiket Transfer Barang (Dept 1 ke Dept 2)',
      'Kartu Pembebanan Biaya Overhead Pabrik (BOP)',
    ],
    bounds: [16, 0, 23, 7],
    floorColor: '#2E2D38',
    borderColor: '#A855F7',
  },
  {
    id: 'wip',
    code: 'Z-02',
    name: 'Gudang Barang Dalam Proses (WIP)',
    shortName: 'Gudang WIP',
    description:
      'Zona transit (buffer zone) di tengah pabrik antara Dept 2 dan Dept 3 untuk menyimpan rangka kayu & kursi setengah jadi sebelum tahap finishing.',
    auditRole:
      'Titik krusial Stock Opname & Cut-off Persediaan akhir periode (31 Desember) agar valuasi Bahan Baku + Tenaga Kerja + BOP akurat.',
    documents: [
      'Laporan Stock Opname WIP (31 Des)',
      'Job Order Cost Sheet (Akumulasi Dept 1 & 2)',
      'Tiket Transfer Barang ke Gudang WIP',
    ],
    bounds: [11, 8, 16, 15],
    floorColor: '#233330',
    borderColor: '#14B8A6',
  },
  {
    id: 'dept_3',
    code: 'D-03',
    name: 'Dept. 3: Penyelesaian & Pelapisan',
    shortName: 'Dept 3 · Finishing',
    description:
      'Terbagi 2 sub-area: Spray Booth (pengamplasan & pernis furnitur kayu) serta Area Menjahit & Pelapisan (potong kain, busa, jahit industri, stapler).',
    auditRole:
      'Memeriksa otorisasi pengambilan bahan penolong (kain/busa) dan pengendalian kain cacat/salah potong.',
    documents: [
      'Bon Permintaan Bahan Penolong (Kain & Busa)',
      'Laporan Produk Selesai (Completed Production Report)',
      'Laporan Produk Cacat/Rusak (Spoilage Report)',
    ],
    bounds: [0, 8, 10, 15],
    floorColor: '#2C2A3B',
    borderColor: '#EC4899',
  },
  {
    id: 'finished_goods',
    code: 'Z-03',
    name: 'Gudang Barang Jadi',
    shortName: 'Gudang Barang Jadi',
    description:
      'Berdekatan dengan Outbound/Shipping Dock. Sofa dan mebel kayu yang lolos QC dikemas kardus/plastik pelindung dan siap dikirim ke pelanggan.',
    auditRole:
      'Barang hanya boleh masuk jika disertai Laporan Produk Selesai dari Dept 3 dan persetujuan Quality Control (QC).',
    documents: [
      'Laporan Produk Selesai (Dari Dept 3)',
      'Sertifikat Lolos Quality Control (QC Pass)',
      'Surat Jalan / Dokumen Pengiriman Outbound',
    ],
    bounds: [17, 8, 23, 15],
    floorColor: '#1F332B',
    borderColor: '#10B981',
  },
];

export const BUILDER_CATALOG: CatalogItem[] = [
  // ZONA & SEKAT
  {
    id: 'partition_wall',
    name: 'Sekat Dinding Zona',
    shortName: 'Sekat Zona',
    category: 'zones',
    zoneAffinity: 'any',
    sizeX: 1,
    sizeZ: 1,
    description:
      'Sekat fisik pemisah antar gudang dan departemen produksi untuk menegakkan Segregation of Duties.',
    auditRelevance:
      'Mencegah akses langsung tanpa otorisasi antar bagian penyimpanan dan produksi.',
    costEstimate: 1200,
  },
  {
    id: 'access_gate',
    name: 'Pintu Akses Terkontrol',
    shortName: 'Pintu Akses',
    category: 'zones',
    zoneAffinity: 'raw_material',
    sizeX: 1,
    sizeZ: 1,
    description:
      'Gerbang akses terkunci dengan pembaca kartu otorisasi Kepala Gudang dan penanda jalur logistik.',
    auditRelevance:
      'Kontrol fisik kunci agar pekerja produksi tidak bisa mengambil kain/kayu tanpa tanda tangan Kepala Gudang.',
    costEstimate: 3500,
  },
  {
    id: 'loading_dock',
    name: 'Loading / Outbound Dock',
    shortName: 'Loading Dock',
    category: 'zones',
    zoneAffinity: 'raw_material',
    sizeX: 2,
    sizeZ: 1,
    description:
      'Pintu bongkar muat dengan bumper karet dan kanopi industri untuk penerimaan supplier atau pengiriman barang jadi.',
    auditRelevance:
      'Titik Cut-off penerimaan (Receiving Report) dan pengiriman (Shipping Document).',
    costEstimate: 6400,
  },

  // GUDANG & RAK
  {
    id: 'timber_rack',
    name: 'Rak Pallet Kayu Jati/Mahoni',
    shortName: 'Rak Kayu',
    category: 'warehouse',
    zoneAffinity: 'raw_material',
    sizeX: 2,
    sizeZ: 1,
    description:
      'Rak baja berat bertingkat berisi tumpukan papan kayu solid jati dan mahoni (Direct Material).',
    auditRelevance:
      'Objek pemeriksaan fisik persediaan bahan baku utama terhadap Kartu Persediaan.',
    costEstimate: 4800,
  },
  {
    id: 'fabric_ac_rack',
    name: 'Rak Kain Ber-AC Tertutup',
    shortName: 'Rak Kain AC',
    category: 'warehouse',
    zoneAffinity: 'raw_material',
    sizeX: 2,
    sizeZ: 1,
    description:
      'Lemari kaca tertutup dengan unit pendingin AC untuk menjaga gulungan kain pelapis sofa dan busa bebas jamur.',
    auditRelevance:
      'Titik Kasus 1 (Vouching & Tracing): Bandingkan jumlah fisik gulungan kain dengan Inventory Ledger.',
    costEstimate: 8200,
  },
  {
    id: 'wip_rack',
    name: 'Rak Transit Rangka WIP',
    shortName: 'Rak WIP',
    category: 'warehouse',
    zoneAffinity: 'wip',
    sizeX: 2,
    sizeZ: 1,
    description:
      'Rak penyimpanan sementara untuk rangka kursi kayu dan rangka sofa setengah jadi sebelum finishing.',
    auditRelevance:
      'Titik Kasus 3 (Cut-off 31 Des): Memverifikasi akumulasi biaya Bahan Baku, Tenaga Kerja Dept 1 & 2, dan BOP.',
    costEstimate: 4200,
  },
  {
    id: 'finished_pallet',
    name: 'Pallet Sofa & Mebel Jadi',
    shortName: 'Pallet Jadi',
    category: 'warehouse',
    zoneAffinity: 'finished_goods',
    sizeX: 2,
    sizeZ: 1,
    description:
      'Sofa berlapis kain dan kursi kayu solid yang telah dikemas plastik pelindung dan kardus siap kirim.',
    auditRelevance:
      'Memastikan hanya barang berstempel QC Pass & Laporan Produk Selesai yang masuk ke gudang akhir.',
    costEstimate: 5500,
  },

  // MESIN & STASIUN PRODUKSI
  {
    id: 'band_saw',
    name: 'Mesin Gergaji Pita (Band Saw)',
    shortName: 'Band Saw',
    category: 'production',
    zoneAffinity: 'dept_1',
    sizeX: 1,
    sizeZ: 1,
    description:
      'Mesin gergaji pita industri Dept 1 untuk memotong balok kayu jati/mahoni menjadi pola kaki kursi dan rangka.',
    auditRelevance:
      'Menghasilkan catatan pemakaian bahan baku dan potensi sisa potongan kayu (scrap).',
    costEstimate: 14500,
  },
  {
    id: 'wood_planer',
    name: 'Mesin Serut Kayu (Planer)',
    shortName: 'Mesin Serut',
    category: 'production',
    zoneAffinity: 'dept_1',
    sizeX: 2,
    sizeZ: 1,
    description:
      'Mesin penghalus permukaan kayu solid dilengkapi pengumpul serbuk kayu di Departemen 1.',
    auditRelevance:
      'Dicatat bersama Time Ticket operator untuk alokasi jam kerja langsung Dept 1.',
    costEstimate: 12800,
  },
  {
    id: 'assembly_bench',
    name: 'Meja Kerja & Alat Pres Kayu',
    shortName: 'Meja Perakitan',
    category: 'production',
    zoneAffinity: 'dept_2',
    sizeX: 2,
    sizeZ: 1,
    description:
      'Meja perakitan kokoh dengan klem pres kayu, nail gun pneumatik, dan jig rangka sofa di Departemen 2.',
    auditRelevance:
      'Titik penerbitan Transfer Ticket ke Gudang WIP dan pencatatan BOP Departemen 2.',
    costEstimate: 7900,
  },
  {
    id: 'spray_booth',
    name: 'Spray Booth & Ventilasi Cat',
    shortName: 'Spray Booth',
    category: 'production',
    zoneAffinity: 'dept_3',
    sizeX: 2,
    sizeZ: 2,
    description:
      'Bilik pengecatan dan pernis furnitur kayu solid dengan kipas hisap dan saluran ventilasi udara.',
    auditRelevance:
      'Bagian sub-area Finishing Dept 3 sebelum penyerahan Laporan Produk Selesai.',
    costEstimate: 18500,
  },
  {
    id: 'sewing_station',
    name: 'Meja Potong & Mesin Jahit Kain',
    shortName: 'Stasiun Jahit',
    category: 'production',
    zoneAffinity: 'dept_3',
    sizeX: 2,
    sizeZ: 1,
    description:
      'Meja potong gulungan kain pelapis sofa, mesin jahit industri, dan stapler tembak di sub-area Upholstery Dept 3.',
    auditRelevance:
      'Titik risiko pemborosan/kain salah potong (Spoilage Report) dan permintaan bahan penolong.',
    costEstimate: 9400,
  },
  {
    id: 'qc_station',
    name: 'Stasiun Quality Control (QC)',
    shortName: 'Stasiun QC',
    category: 'production',
    zoneAffinity: 'finished_goods',
    sizeX: 1,
    sizeZ: 1,
    description:
      'Meja inspeksi akhir dilengkapi lampu periksa dan formulir persetujuan mutu sebelum masuk Gudang Barang Jadi.',
    auditRelevance:
      'Validasi independen sebelum pencatatan Finished Goods dan otorisasi Laporan Produk Selesai.',
    costEstimate: 4100,
  },

  // NPC & TITIK AUDIT
  {
    id: 'npc_warehouse_head',
    name: 'NPC Kepala Gudang',
    shortName: 'Kepala Gudang',
    category: 'npc',
    zoneAffinity: 'raw_material',
    sizeX: 1,
    sizeZ: 1,
    description:
      'Penanggung jawab tunggal otorisasi pengeluaran kayu & kain dari Gudang Bahan Baku.',
    auditRelevance:
      'Verifikasi tanda tangan otorisasi pada setiap Material Requisition Form.',
    costEstimate: 0,
    isNPC: true,
    npcRole: 'Kepala Gudang Bahan Baku',
  },
  {
    id: 'npc_dept1_worker',
    name: 'NPC Operator Dept 1 (APD)',
    shortName: 'Pekerja Dept 1',
    category: 'npc',
    zoneAffinity: 'dept_1',
    sizeX: 1,
    sizeZ: 1,
    description:
      'Operator mesin gergaji pita dan serut mengenakan helm pengaman, kacamata, dan rompi APD.',
    auditRelevance:
      'Mengisi Kartu Jam Kerja (Time Ticket) dan Laporan Penggunaan Bahan Baku.',
    costEstimate: 0,
    isNPC: true,
    npcRole: 'Operator Pemotongan Dept 1',
  },
  {
    id: 'npc_dept2_worker',
    name: 'NPC Teknisi Perakitan Dept 2',
    shortName: 'Pekerja Dept 2',
    category: 'npc',
    zoneAffinity: 'dept_2',
    sizeX: 1,
    sizeZ: 1,
    description:
      'Teknisi perakitan rangka kursi & sofa yang memproses Transfer Ticket dari Dept 1 ke Gudang WIP.',
    auditRelevance:
      'Memastikan rangka selesai ditransfer disertai Transfer Ticket sah.',
    costEstimate: 0,
    isNPC: true,
    npcRole: 'Teknisi Perakitan Dept 2',
  },
  {
    id: 'npc_dept3_worker',
    name: 'NPC Pekerja Dept 3 (Pengambil Kain)',
    shortName: 'Pekerja Dept 3',
    category: 'npc',
    zoneAffinity: 'raw_material',
    sizeX: 1,
    sizeZ: 1,
    description:
      'Pekerja pelapisan sofa Dept 3 yang sedang mengambil gulungan kain pelapis di area Gudang Bahan Baku.',
    auditRelevance:
      'Titik Kasus 2 (Test of Control): Periksa apakah pengambilan kain memiliki tanda tangan Kepala Gudang.',
    costEstimate: 0,
    isNPC: true,
    npcRole: 'Pekerja Upholstery Dept 3',
  },
  {
    id: 'npc_qc_inspector',
    name: 'NPC Auditor / QC Inspector',
    shortName: 'Inspector QC',
    category: 'npc',
    zoneAffinity: 'finished_goods',
    sizeX: 1,
    sizeZ: 1,
    description:
      'Petugas Quality Control yang memvalidasi Laporan Produk Selesai sebelum furnitur masuk Gudang Barang Jadi.',
    auditRelevance:
      'Menjamin tidak ada produk cacat atau belum selesai tercatat sebagai Finished Goods.',
    costEstimate: 0,
    isNPC: true,
    npcRole: 'Inspector QC & Audit',
  },
];

export const CATALOG_MAP: Record<string, CatalogItem> = Object.fromEntries(
  BUILDER_CATALOG.map((item) => [item.id, item])
);
