import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { soundEngine } from './audio/soundEngine';
import { AuditWorkbookModal } from './components/AuditWorkbookModal';
import { BottomDock } from './components/BottomDock';
import { InspectorDrawer } from './components/InspectorDrawer';
import { TitleOverlay } from './components/TitleOverlay';
import { CATALOG_MAP, FACTORY_ZONES } from './data/factoryCatalog';
import { PT_ABC_PRESET_ENTITIES } from './data/ptAbcPreset';
import { IsometricSceneManager } from './three/IsometricSceneManager';
import {
  AppScreen,
  AuditCaseId,
  AuditCaseProgress,
  BuilderItemId,
  BuilderTool,
  CameraPreset,
  ItemCategory,
  PlacedEntity,
  RotationStep,
  SimulationPeriod,
  WorkspaceMode,
  ZoneId,
} from './types/factory';
import { evaluateSegregationOfDuties } from './utils/segregationCheck';

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const sceneManagerRef = useRef<IsometricSceneManager | null>(null);

  const [screen, setScreen] = useState<AppScreen>('title');
  const [workspaceMode, setWorkspaceMode] = useState<WorkspaceMode>('builder');
  const [builderTool, setBuilderTool] = useState<BuilderTool>('select');
  const [category, setCategory] = useState<ItemCategory>('all');
  const [selectedBuildItem, setSelectedBuildItem] = useState<BuilderItemId | null>('timber_rack');
  const [rotation, setRotation] = useState<RotationStep>(0);
  const [dockCollapsed, setDockCollapsed] = useState(false);

  const [entities, setEntities] = useState<PlacedEntity[]>(() => PT_ABC_PRESET_ENTITIES);
  const [selectedEntityUid, setSelectedEntityUid] = useState<string | null>(null);
  const [selectedZoneId, setSelectedZoneId] = useState<ZoneId | null>(null);
  const [movingEntityUid, setMovingEntityUid] = useState<string | null>(null);

  const [period, setPeriod] = useState<SimulationPeriod>('normal');
  const [cameraPreset, setCameraPreset] = useState<CameraPreset>('ne');
  const [muted, setMuted] = useState(false);
  const [workbookOpen, setWorkbookOpen] = useState(false);
  const [webglError, setWebglError] = useState<string | null>(null);
  const [hoverInfo, setHoverInfo] = useState<{
    x: number;
    z: number;
    zoneId: ZoneId | null;
  } | null>(null);

  const [auditProgress, setAuditProgress] = useState<AuditCaseProgress>({
    vouching: { physicalCountEntered: '', verdict: 'pending', note: '' },
    test_of_control: { checkedAuthorization: false, verdict: 'pending', note: '' },
    cutoff_wip: { calculatedTotalCost: '', verdict: 'pending', note: '' },
  });

  // Refs for stable Three.js callbacks without re-mounting WebGL canvas
  const builderToolRef = useRef(builderTool);
  builderToolRef.current = builderTool;
  const selectedBuildItemRef = useRef(selectedBuildItem);
  selectedBuildItemRef.current = selectedBuildItem;
  const rotationRef = useRef(rotation);
  rotationRef.current = rotation;

  const segregation = useMemo(() => evaluateSegregationOfDuties(entities), [entities]);

  const completedCasesCount = useMemo(() => {
    let count = 0;
    if (auditProgress.vouching.verdict !== 'pending') count++;
    if (auditProgress.test_of_control.verdict !== 'pending') count++;
    if (auditProgress.cutoff_wip.verdict !== 'pending') count++;
    return count;
  }, [auditProgress]);

  const selectedEntity = useMemo(
    () => entities.find((e) => e.uid === selectedEntityUid) ?? null,
    [entities, selectedEntityUid]
  );

  // Initialize Three.js Isometric Scene once inside dedicated ref container
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const manager = new IsometricSceneManager(container, {
      onSelectEntity: (uid) => {
        if (builderToolRef.current === 'move' && uid) {
          setMovingEntityUid(uid);
          setSelectedEntityUid(uid);
          setSelectedZoneId(null);
          soundEngine.playSelect();
          return;
        }
        setSelectedEntityUid(uid);
        setSelectedZoneId(null);
        if (uid) soundEngine.playSelect();
      },
      onSelectZone: (zoneId) => {
        setSelectedEntityUid(null);
        setSelectedZoneId(zoneId);
        if (zoneId) soundEngine.playSelect();
      },
      onPlaceAtGrid: (gridX, gridZ) => {
        const itemId = selectedBuildItemRef.current;
        if (!itemId) return;
        const rot = rotationRef.current;
        const newEntity: PlacedEntity = {
          uid: `ent-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          itemId,
          gridX,
          gridZ,
          rotation: rot,
        };
        setEntities((prev) => [...prev, newEntity]);
        setSelectedEntityUid(newEntity.uid);
        setSelectedZoneId(null);
        soundEngine.playPlace();
      },
      onMoveToGrid: (uid, gridX, gridZ) => {
        setEntities((prev) =>
          prev.map((ent) => (ent.uid === uid ? { ...ent, gridX, gridZ } : ent))
        );
        setMovingEntityUid(null);
        setBuilderTool('select');
        soundEngine.playPlace();
      },
      onDeleteEntity: (uid) => {
        setEntities((prev) => prev.filter((e) => e.uid !== uid));
        setSelectedEntityUid((cur) => (cur === uid ? null : cur));
        soundEngine.playDelete();
      },
      onHoverCell: (cell) => {
        setHoverInfo(cell);
      },
      onWebGLContextError: (msg) => {
        setWebglError(msg);
      },
    });

    sceneManagerRef.current = manager;
    return () => {
      manager.dispose();
      sceneManagerRef.current = null;
    };
  }, []);

  // Sync entities to Three.js scene
  useEffect(() => {
    sceneManagerRef.current?.syncEntities(entities);
  }, [entities]);

  // Sync builder / selection state to Three.js scene
  useEffect(() => {
    sceneManagerRef.current?.setBuilderState({
      isTitleScreen: screen === 'title',
      tool: builderTool,
      buildItem: selectedBuildItem,
      rotation,
      movingUid: movingEntityUid,
      selectedUid: selectedEntityUid,
    });
  }, [screen, builderTool, selectedBuildItem, rotation, movingEntityUid, selectedEntityUid]);

  // Sync period lighting
  useEffect(() => {
    sceneManagerRef.current?.setSimulationPeriod(period);
  }, [period]);

  const handleRotate = useCallback(() => {
    soundEngine.playRotate();
    if (selectedEntityUid && builderTool !== 'build') {
      setEntities((prev) =>
        prev.map((ent) =>
          ent.uid === selectedEntityUid
            ? { ...ent, rotation: ((ent.rotation + 1) % 4) as RotationStep }
            : ent
        )
      );
    } else {
      setRotation((prev) => ((prev + 1) % 4) as RotationStep);
    }
  }, [selectedEntityUid, builderTool]);

  // Global keyboard shortcuts (R rotate, H hide dock, Esc clear selection/modal, Delete remove)
  useEffect(() => {
    if (screen === 'title') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'r' || e.key === 'R') {
        e.preventDefault();
        handleRotate();
      } else if (e.key === 'h' || e.key === 'H') {
        e.preventDefault();
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (workbookOpen) {
          setWorkbookOpen(false);
        } else if (movingEntityUid) {
          setMovingEntityUid(null);
          setBuilderTool('select');
        } else if (builderTool === 'build') {
          setBuilderTool('select');
        } else {
          setSelectedEntityUid(null);
          setSelectedZoneId(null);
        }
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedEntityUid) {
        setEntities((prev) => prev.filter((item) => item.uid !== selectedEntityUid));
        setSelectedEntityUid(null);
        soundEngine.playDelete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, handleRotate, workbookOpen, movingEntityUid, builderTool, selectedEntityUid]);

  const handleStartPreset = useCallback(() => {
    setEntities(PT_ABC_PRESET_ENTITIES);
    setScreen('workspace');
    setWorkspaceMode('builder');
    setBuilderTool('select');
    sceneManagerRef.current?.setCameraPreset('ne');
    soundEngine.playSelect();
  }, []);

  const handleStartEmpty = useCallback(() => {
    setEntities([]);
    setSelectedEntityUid(null);
    setSelectedZoneId(null);
    setScreen('workspace');
    setWorkspaceMode('builder');
    setBuilderTool('build');
    setSelectedBuildItem('partition_wall');
    sceneManagerRef.current?.setCameraPreset('ne');
    soundEngine.playSelect();
  }, []);

  const handleTriggerAuditCase = useCallback(
    (caseId: AuditCaseId) => {
      setWorkspaceMode('audit');
      setBuilderTool('select');
      setMovingEntityUid(null);

      let target: PlacedEntity | undefined;
      if (caseId === 'vouching') {
        target = entities.find(
          (e) => e.scenarioTag === 'vouching_fabric' || e.itemId === 'fabric_ac_rack'
        );
        if (!target) {
          sceneManagerRef.current?.focusOnZone('raw_material');
          setSelectedZoneId('raw_material');
          setSelectedEntityUid(null);
          return;
        }
      } else if (caseId === 'test_of_control') {
        target = entities.find(
          (e) => e.scenarioTag === 'toc_dept3_worker' || e.itemId === 'npc_dept3_worker'
        );
        if (!target) {
          sceneManagerRef.current?.focusOnZone('raw_material');
          setSelectedZoneId('raw_material');
          setSelectedEntityUid(null);
          return;
        }
      } else if (caseId === 'cutoff_wip') {
        setPeriod('cutoff_dec31');
        target = entities.find(
          (e) => e.scenarioTag === 'cutoff_wip' || e.itemId === 'wip_rack'
        );
        if (!target) {
          sceneManagerRef.current?.focusOnZone('wip');
          setSelectedZoneId('wip');
          setSelectedEntityUid(null);
          return;
        }
      }

      if (target) {
        setSelectedEntityUid(target.uid);
        setSelectedZoneId(null);
        sceneManagerRef.current?.focusOnEntity(target.uid);
        soundEngine.playSelect();
      }
    },
    [entities]
  );

  const hoverZone = hoverInfo?.zoneId
    ? FACTORY_ZONES.find((z) => z.id === hoverInfo.zoneId)
    : null;

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-slate-950">
      {/* Isolated Three.js WebGL Mount Container */}
      <div ref={canvasMountRef} className="w-full h-full" />

      {/* WebGL Context Lost Fallback Banner */}
      {webglError && (
        <div className="fixed inset-x-0 top-16 z-50 mx-auto max-w-md px-4 py-3 rounded-lg bg-rose-950 border border-rose-700 text-xs text-rose-100 text-center">
          {webglError}
        </div>
      )}

      {/* Title Screen */}
      {screen === 'title' && (
        <TitleOverlay
          onStartPreset={handleStartPreset}
          onStartEmpty={handleStartEmpty}
        />
      )}

      {/* Active Workspace Minimal Top-Left HUD */}
      {screen === 'workspace' && (
        <>
          <header className="fixed top-4 left-4 z-20 pointer-events-none flex flex-col gap-1.5">
            <div className="pointer-events-auto inline-flex items-center gap-3 px-3.5 py-2 rounded-lg bg-slate-950/92 border border-slate-800 shadow-lg">
              <button
                type="button"
                onClick={() => setScreen('title')}
                className="text-sm font-bold text-slate-50 hover:text-amber-400 transition-colors cursor-pointer whitespace-nowrap"
              >
                PT. ABC Isometric
              </button>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-mono text-amber-400 tabular-nums whitespace-nowrap">
                SoD {segregation.complianceScore}%
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-xs font-mono text-slate-300 tabular-nums whitespace-nowrap">
                {entities.length} Modul
              </span>
            </div>

            {/* Quiet Coordinate / Active Tool Readout */}
            <div className="px-3 py-1.5 rounded-md bg-slate-950/88 border border-slate-800/80 text-[11px] font-mono text-slate-300 inline-flex items-center gap-2 w-fit">
              {hoverInfo ? (
                <>
                  <span className="tabular-nums text-slate-400">
                    ({hoverInfo.x}, {hoverInfo.z})
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{hoverZone ? `${hoverZone.code} ${hoverZone.shortName}` : 'Lantai'}</span>
                </>
              ) : (
                <span>
                  {builderTool === 'build' && selectedBuildItem
                    ? `Pasang: ${CATALOG_MAP[selectedBuildItem]?.shortName}`
                    : builderTool === 'move'
                      ? movingEntityUid
                        ? 'Klik petak tujuan untuk memindahkan objek'
                        : 'Klik objek yang ingin dipindahkan'
                      : builderTool === 'delete'
                        ? 'Klik objek untuk menghapus'
                        : 'Klik objek, NPC, atau zona untuk inspeksi'}
                </span>
              )}
            </div>
          </header>

          {/* Contextual Inspector / Audit Drawer (Only when entity or zone is selected) */}
          <InspectorDrawer
            selectedEntity={selectedEntity}
            selectedZoneId={selectedZoneId}
            period={period}
            segregation={segregation}
            auditProgress={auditProgress}
            onUpdateAuditProgress={setAuditProgress}
            onRotateEntity={(uid) => {
              soundEngine.playRotate();
              setEntities((prev) =>
                prev.map((ent) =>
                  ent.uid === uid
                    ? { ...ent, rotation: ((ent.rotation + 1) % 4) as RotationStep }
                    : ent
                )
              );
            }}
            onStartMoveEntity={(uid) => {
              setBuilderTool('move');
              setMovingEntityUid(uid);
              soundEngine.playSelect();
            }}
            onDeleteEntity={(uid) => {
              setEntities((prev) => prev.filter((e) => e.uid !== uid));
              setSelectedEntityUid(null);
              soundEngine.playDelete();
            }}
            onClose={() => {
              setSelectedEntityUid(null);
              setSelectedZoneId(null);
            }}
            onPlayAuditSound={(isFinding) => soundEngine.playAuditLog(isFinding)}
          />

          {/* Collapsible Bottom Control Dock */}
          <BottomDock
            collapsed={dockCollapsed}
            onToggleCollapse={() => setDockCollapsed((p) => !p)}
            workspaceMode={workspaceMode}
            onChangeWorkspaceMode={(mode) => {
              setWorkspaceMode(mode);
              if (mode === 'audit') {
                setBuilderTool('select');
                setMovingEntityUid(null);
              }
              soundEngine.playSelect();
            }}
            builderTool={builderTool}
            onChangeBuilderTool={(tool) => {
              setBuilderTool(tool);
              if (tool !== 'move') setMovingEntityUid(null);
              soundEngine.playSelect();
            }}
            category={category}
            onChangeCategory={setCategory}
            selectedBuildItem={selectedBuildItem}
            onSelectBuildItem={(id) => {
              setSelectedBuildItem(id);
              setBuilderTool('build');
              setMovingEntityUid(null);
              soundEngine.playSelect();
            }}
            rotation={rotation}
            onRotate={handleRotate}
            period={period}
            onTogglePeriod={() => {
              setPeriod((p) => (p === 'normal' ? 'cutoff_dec31' : 'normal'));
              soundEngine.playSelect();
            }}
            cameraPreset={cameraPreset}
            onChangeCameraPreset={(preset) => {
              setCameraPreset(preset);
              sceneManagerRef.current?.setCameraPreset(preset);
              soundEngine.playRotate();
            }}
            muted={muted}
            onToggleMute={() => {
              const next = !muted;
              setMuted(next);
              soundEngine.setMuted(next);
            }}
            onResetPreset={() => {
              setEntities(PT_ABC_PRESET_ENTITIES);
              setSelectedEntityUid(null);
              setSelectedZoneId(null);
              setMovingEntityUid(null);
              soundEngine.playPlace();
            }}
            onClearFloor={() => {
              setEntities([]);
              setSelectedEntityUid(null);
              setSelectedZoneId(null);
              setMovingEntityUid(null);
              soundEngine.playDelete();
            }}
            onOpenWorkbook={() => {
              setWorkbookOpen(true);
              soundEngine.playSelect();
            }}
            onFocusZone={(zoneId) => {
              sceneManagerRef.current?.focusOnZone(zoneId);
              setSelectedZoneId(zoneId);
              setSelectedEntityUid(null);
              soundEngine.playSelect();
            }}
            onTriggerAuditCase={handleTriggerAuditCase}
            completedCasesCount={completedCasesCount}
          />

          {/* Audit Workbook Summary Modal */}
          <AuditWorkbookModal
            open={workbookOpen}
            onClose={() => setWorkbookOpen(false)}
            segregation={segregation}
            auditProgress={auditProgress}
            onJumpToCase={handleTriggerAuditCase}
          />
        </>
      )}
    </div>
  );
}
