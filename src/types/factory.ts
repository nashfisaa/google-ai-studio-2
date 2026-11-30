export type ZoneId =
  | 'raw_material'
  | 'dept_1'
  | 'dept_2'
  | 'wip'
  | 'dept_3'
  | 'finished_goods';

export type ItemCategory =
  | 'all'
  | 'zones'
  | 'warehouse'
  | 'production'
  | 'npc';

export type BuilderItemId =
  | 'partition_wall'
  | 'access_gate'
  | 'loading_dock'
  | 'timber_rack'
  | 'fabric_ac_rack'
  | 'wip_rack'
  | 'finished_pallet'
  | 'band_saw'
  | 'wood_planer'
  | 'assembly_bench'
  | 'spray_booth'
  | 'sewing_station'
  | 'qc_station'
  | 'npc_warehouse_head'
  | 'npc_dept1_worker'
  | 'npc_dept2_worker'
  | 'npc_dept3_worker'
  | 'npc_qc_inspector';

export type AppScreen = 'title' | 'workspace';

export type WorkspaceMode = 'builder' | 'audit';

export type BuilderTool = 'select' | 'build' | 'move' | 'delete';

export type CameraPreset = 'ne' | 'nw' | 'se' | 'sw' | 'top';

export type SimulationPeriod = 'normal' | 'cutoff_dec31';

export type RotationStep = 0 | 1 | 2 | 3; // * 90 deg

export interface ZoneDefinition {
  id: ZoneId;
  code: string;
  name: string;
  shortName: string;
  description: string;
  auditRole: string;
  documents: string[];
  /** Grid bounds [minX, minZ, maxX, maxZ] inclusive in 0..GRID_W-1, 0..GRID_D-1 */
  bounds: [number, number, number, number];
  floorColor: string;
  borderColor: string;
}

export interface CatalogItem {
  id: BuilderItemId;
  name: string;
  shortName: string;
  category: Exclude<ItemCategory, 'all'>;
  zoneAffinity: ZoneId | 'any';
  sizeX: number;
  sizeZ: number;
  description: string;
  auditRelevance: string;
  costEstimate: number; // IDR thousands for costing realism
  isNPC?: boolean;
  npcRole?: string;
}

export interface PlacedEntity {
  uid: string;
  itemId: BuilderItemId;
  gridX: number;
  gridZ: number;
  rotation: RotationStep;
  /** Optional custom tag for audit scenario linking */
  scenarioTag?: 'vouching_fabric' | 'toc_dept3_worker' | 'cutoff_wip';
}

export type AuditCaseId = 'vouching' | 'test_of_control' | 'cutoff_wip';

export type AuditVerdict = 'pending' | 'pass' | 'finding';

export interface AuditCaseProgress {
  vouching: {
    physicalCountEntered: string;
    verdict: AuditVerdict;
    note: string;
  };
  test_of_control: {
    checkedAuthorization: boolean;
    verdict: AuditVerdict;
    note: string;
  };
  cutoff_wip: {
    calculatedTotalCost: string;
    verdict: AuditVerdict;
    note: string;
  };
}

export interface SegregationMetrics {
  hasRawMaterialZone: boolean;
  hasWipZone: boolean;
  hasFinishedZone: boolean;
  hasAllDepartments: boolean;
  hasPartitionSeparation: boolean;
  hasAccessControlGate: boolean;
  hasWarehouseHead: boolean;
  hasQcGate: boolean;
  totalEntities: number;
  complianceScore: number;
}
