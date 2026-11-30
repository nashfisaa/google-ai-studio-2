import { getZoneAtGrid } from '../three/IsometricSceneManager';
import { PlacedEntity, SegregationMetrics } from '../types/factory';

export function evaluateSegregationOfDuties(entities: PlacedEntity[]): SegregationMetrics {
  let hasRawMaterialZone = false;
  let hasWipZone = false;
  let hasFinishedZone = false;
  let hasDept1 = false;
  let hasDept2 = false;
  let hasDept3 = false;
  let partitionCount = 0;
  let accessGateCount = 0;
  let hasWarehouseHead = false;
  let hasQcGate = false;

  // Track row z=7 between Raw Material (x:0..6) and Dept 3 (z:8)
  const rawDept3BoundaryTiles = new Set<number>();

  for (const e of entities) {
    const zone = getZoneAtGrid(e.gridX, e.gridZ);

    if (e.itemId === 'partition_wall') {
      partitionCount++;
      if (e.gridZ === 7 && e.gridX >= 0 && e.gridX <= 6) {
        rawDept3BoundaryTiles.add(e.gridX);
      }
    }
    if (e.itemId === 'access_gate') {
      accessGateCount++;
      if (e.gridZ === 7 && e.gridX >= 0 && e.gridX <= 6) {
        rawDept3BoundaryTiles.add(e.gridX);
      }
    }

    if (zone === 'raw_material' && (e.itemId === 'timber_rack' || e.itemId === 'fabric_ac_rack')) {
      hasRawMaterialZone = true;
    }
    if (zone === 'wip' && e.itemId === 'wip_rack') {
      hasWipZone = true;
    }
    if (zone === 'finished_goods' && e.itemId === 'finished_pallet') {
      hasFinishedZone = true;
    }
    if (zone === 'dept_1' && (e.itemId === 'band_saw' || e.itemId === 'wood_planer')) {
      hasDept1 = true;
    }
    if (zone === 'dept_2' && e.itemId === 'assembly_bench') {
      hasDept2 = true;
    }
    if (zone === 'dept_3' && (e.itemId === 'spray_booth' || e.itemId === 'sewing_station')) {
      hasDept3 = true;
    }

    if (e.itemId === 'npc_warehouse_head') hasWarehouseHead = true;
    if (e.itemId === 'qc_station' || e.itemId === 'npc_qc_inspector') hasQcGate = true;
  }

  const hasAllDepartments = hasDept1 && hasDept2 && hasDept3;
  // Full boundary x=0..6 sealed (7 tiles) AND at least 8 partitions total
  const isRawToDept3Sealed = rawDept3BoundaryTiles.size >= 7;
  const hasPartitionSeparation = partitionCount >= 8 && isRawToDept3Sealed;
  const hasAccessControlGate = accessGateCount >= 2;

  let score = 0;
  if (hasRawMaterialZone) score += 15;
  if (hasWipZone) score += 15;
  if (hasFinishedZone) score += 15;
  if (hasAllDepartments) score += 20;
  if (hasPartitionSeparation) score += 15;
  if (hasAccessControlGate) score += 10;
  if (hasWarehouseHead) score += 5;
  if (hasQcGate) score += 5;

  return {
    hasRawMaterialZone,
    hasWipZone,
    hasFinishedZone,
    hasAllDepartments,
    hasPartitionSeparation,
    hasAccessControlGate,
    hasWarehouseHead,
    hasQcGate,
    totalEntities: entities.length,
    complianceScore: score,
  };
}

export function formatIDR(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}
