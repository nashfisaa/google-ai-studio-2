import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CATALOG_MAP,
  FACTORY_ZONES,
  GRID_COLS,
  GRID_ROWS,
  TILE_SIZE,
} from '../data/factoryCatalog';
import {
  BuilderItemId,
  BuilderTool,
  CameraPreset,
  PlacedEntity,
  RotationStep,
  SimulationPeriod,
  ZoneId,
} from '../types/factory';
import { createMaterialLibrary, MaterialLibrary } from './materials';
import { createEntityModel } from './models';
import { createProceduralTextures, ProceduralTextureSet } from './textures';

export interface SceneInteractionCallbacks {
  onSelectEntity: (uid: string | null) => void;
  onSelectZone: (zoneId: ZoneId | null) => void;
  onPlaceAtGrid: (gridX: number, gridZ: number) => void;
  onMoveToGrid: (uid: string, gridX: number, gridZ: number) => void;
  onDeleteEntity: (uid: string) => void;
  onHoverCell: (cell: { x: number; z: number; zoneId: ZoneId | null } | null) => void;
  onWebGLContextError: (msg: string | null) => void;
}

const _vec3 = new THREE.Vector3();
const _targetVec3 = new THREE.Vector3();
const _mat4 = new THREE.Matrix4();
const _dummy = new THREE.Object3D();
const _color = new THREE.Color();
const _groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

const FACTORY_W = GRID_COLS * TILE_SIZE; // 48
const FACTORY_D = GRID_ROWS * TILE_SIZE; // 32

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export function getRotatedFootprint(
  itemId: BuilderItemId,
  rotation: RotationStep
): { sx: number; sz: number } {
  const def = CATALOG_MAP[itemId];
  const baseX = def?.sizeX ?? 1;
  const baseZ = def?.sizeZ ?? 1;
  if (rotation % 2 === 1) {
    return { sx: baseZ, sz: baseX };
  }
  return { sx: baseX, sz: baseZ };
}

export function gridToWorldCenter(
  gridX: number,
  gridZ: number,
  sx: number,
  sz: number,
  out: THREE.Vector3
): THREE.Vector3 {
  const wx = -FACTORY_W / 2 + (gridX + sx / 2) * TILE_SIZE;
  const wz = -FACTORY_D / 2 + (gridZ + sz / 2) * TILE_SIZE;
  return out.set(wx, 0, wz);
}

export function getZoneAtGrid(gridX: number, gridZ: number): ZoneId | null {
  for (const z of FACTORY_ZONES) {
    const [minX, minZ, maxX, maxZ] = z.bounds;
    if (gridX >= minX && gridX <= maxX && gridZ >= minZ && gridZ <= maxZ) {
      return z.id;
    }
  }
  return null;
}

export class IsometricSceneManager {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.OrthographicCamera;
  private controls: OrbitControls;
  private textures: ProceduralTextureSet;
  private mats: MaterialLibrary;
  private isSoftwareGl: boolean;
  private callbacks: SceneInteractionCallbacks;

  private raycaster = new THREE.Raycaster();
  private pointerNDC = new THREE.Vector2();
  private entityGroups = new Map<string, { group: THREE.Group; spawnAnim: number }>();
  private entityRoot = new THREE.Group();
  private ghostGroup = new THREE.Group();
  private ghostFootprintMesh: THREE.Mesh;
  private selectionRing: THREE.Mesh;
  private flowCart: THREE.Group;
  private keyLight!: THREE.DirectionalLight;
  private hemiLight!: THREE.HemisphereLight;
  private period: SimulationPeriod = 'normal';

  private frameId = 0;
  private disposed = false;
  private clock = new THREE.Clock();
  private lastHoverCheck = 0;
  private pointerDownPos = { x: 0, y: 0 };

  // State mirrored from React
  private isTitleScreen = true;
  private activeTool: BuilderTool = 'select';
  private activeBuildItem: BuilderItemId | null = null;
  private activeRotation: RotationStep = 0;
  private movingEntityUid: string | null = null;
  private selectedEntityUid: string | null = null;
  private entities: PlacedEntity[] = [];

  // Smooth camera transition
  private camTransitionActive = false;
  private camDesiredPos = new THREE.Vector3(36, 32, 36);
  private camDesiredTarget = new THREE.Vector3(0, 0, 0);
  private camDesiredZoom = 1.05;
  private frustumSize = 42;

  constructor(container: HTMLElement, callbacks: SceneInteractionCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareWebGL();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const aspect = width / height;

    this.scene = new THREE.Scene();
    const bgHex = 0x121923;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(bgHex, 0.0048);

    this.camera = new THREE.OrthographicCamera(
      (-this.frustumSize * aspect) / 2,
      (this.frustumSize * aspect) / 2,
      this.frustumSize / 2,
      -this.frustumSize / 2,
      0.5,
      280
    );
    this.camera.position.set(42, 36, 42);
    this.camera.zoom = 1.05;
    this.camera.updateProjectionMatrix();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2)
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    container.appendChild(this.renderer.domElement);

    // WebGL context loss safety
    this.renderer.domElement.addEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.addEventListener('webglcontextrestored', this.handleContextRestored);

    // Mandatory RoomEnvironment IBL
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    // Textures & Materials
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.mats = createMaterialLibrary(this.textures, this.isSoftwareGl);

    // Controls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.08;
    this.controls.minZoom = 0.52;
    this.controls.maxZoom = 2.8;
    this.controls.minPolarAngle = 0.28;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.14;
    this.controls.screenSpacePanning = true;
    this.controls.target.set(0, 0, 0);
    this.controls.addEventListener('start', () => {
      this.camTransitionActive = false;
    });

    // Raycaster only intersects layer 1 proxy hitboxes for entities
    this.raycaster.layers.set(1);

    // Build Environment, Lights, Floorplate, Ghost & Cart
    this.setupLighting();
    this.buildCampusEnvironment();
    this.buildFactoryFloorplate();

    this.scene.add(this.entityRoot);

    this.ghostFootprintMesh = new THREE.Mesh(
      new THREE.PlaneGeometry(TILE_SIZE, TILE_SIZE),
      new THREE.MeshBasicMaterial({
        color: 0x10b981,
        transparent: true,
        opacity: 0.38,
        side: THREE.DoubleSide,
        depthWrite: false,
      })
    );
    this.ghostFootprintMesh.rotation.x = -Math.PI / 2;
    this.ghostFootprintMesh.position.y = 0.04;
    this.ghostGroup.add(this.ghostFootprintMesh);
    this.ghostGroup.visible = false;
    this.scene.add(this.ghostGroup);

    const ringGeo = new THREE.RingGeometry(0.92, 1.12, 32);
    ringGeo.rotateX(-Math.PI / 2);
    this.selectionRing = new THREE.Mesh(
      ringGeo,
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        transparent: true,
        opacity: 0.92,
        depthWrite: false,
      })
    );
    this.selectionRing.position.y = 0.045;
    this.selectionRing.visible = false;
    this.scene.add(this.selectionRing);

    this.flowCart = this.buildLogisticsCart();
    this.scene.add(this.flowCart);

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    // Bind DOM Events
    window.addEventListener('resize', this.handleResize);
    this.renderer.domElement.addEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.addEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.addEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.addEventListener('pointerleave', this.handlePointerLeave);

    this.clock.start();
    this.tick();
  }

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onWebGLContextError(
      'Konteks WebGL terhenti sementara. Mencoba memulihkan tampilan 3D...'
    );
  };

  private handleContextRestored = () => {
    this.callbacks.onWebGLContextError(null);
  };

  private setupLighting() {
    this.hemiLight = new THREE.HemisphereLight(0xc2dcf7, 0x263140, 0.85);
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(0xfff1d6, 2.05);
    this.keyLight.position.set(28, 42, 22);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(2048, 2048);
    this.keyLight.shadow.camera.near = 5;
    this.keyLight.shadow.camera.far = 115;
    const d = 34;
    this.keyLight.shadow.camera.left = -d;
    this.keyLight.shadow.camera.right = d;
    this.keyLight.shadow.camera.top = d;
    this.keyLight.shadow.camera.bottom = -d;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.02;
    this.scene.add(this.keyLight);

    // Cool Rim Light from opposite corner
    const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.65);
    rimLight.position.set(-28, 18, -24);
    this.scene.add(rimLight);
  }

  private buildCampusEnvironment() {
    // 1. Expansive Ground Terrain extending into horizon fog (no floating box in void)
    const groundGeo = new THREE.PlaneGeometry(340, 340);
    groundGeo.rotateX(-Math.PI / 2);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.94,
      metalness: 0.04,
    });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.y = -0.08;
    ground.receiveShadow = true;
    this.scene.add(ground);

    // 2. Logistics Approach Road along North-West & South-East Docks
    const roadMat = new THREE.MeshStandardMaterial({
      map: this.textures.asphaltRoad,
      roughness: 0.88,
      metalness: 0.05,
    });
    const northRoad = new THREE.Mesh(new THREE.PlaneGeometry(110, 7.5), roadMat);
    northRoad.rotation.x = -Math.PI / 2;
    northRoad.position.set(0, -0.05, -FACTORY_D / 2 - 4.4);
    northRoad.receiveShadow = true;

    const southRoad = new THREE.Mesh(new THREE.PlaneGeometry(110, 7.5), roadMat);
    southRoad.rotation.x = -Math.PI / 2;
    southRoad.position.set(0, -0.05, FACTORY_D / 2 + 4.4);
    southRoad.receiveShadow = true;
    this.scene.add(northRoad, southRoad);

    // 3. InstancedMesh Campus Pine Trees & Perimeter Bollards (> 20 repeated items)
    const treeCount = 28;
    const trunkGeo = new THREE.CylinderGeometry(0.16, 0.24, 1.3, 8);
    trunkGeo.translate(0, 0.65, 0);
    const trunkMat = new THREE.MeshStandardMaterial({ color: 0x5c3a21, roughness: 0.9 });
    const trunks = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCount);

    const crownGeo = new THREE.ConeGeometry(1.05, 2.7, 9);
    crownGeo.translate(0, 2.35, 0);
    const crownMat = new THREE.MeshStandardMaterial({ color: 0x2d5a43, roughness: 0.85 });
    const crowns = new THREE.InstancedMesh(crownGeo, crownMat, treeCount);

    const ringCoords: [number, number][] = [];
    for (let i = 0; i < 14; i++) {
      ringCoords.push([-FACTORY_W / 2 - 4.5, -FACTORY_D / 2 + i * 2.4]);
      ringCoords.push([FACTORY_W / 2 + 4.5, -FACTORY_D / 2 + i * 2.4]);
    }
    ringCoords.forEach(([tx, tz], idx) => {
      const s = 0.85 + ((idx * 37) % 30) * 0.01;
      _dummy.position.set(tx, -0.08, tz);
      _dummy.rotation.y = idx * 0.7;
      _dummy.scale.set(s, s, s);
      _dummy.updateMatrix();
      trunks.setMatrixAt(idx, _dummy.matrix);
      crowns.setMatrixAt(idx, _dummy.matrix);

      _color.setHSL(0.39 + ((idx % 5) - 2) * 0.015, 0.35, 0.26 + (idx % 3) * 0.03);
      crowns.setColorAt(idx, _color);
    });
    trunks.instanceMatrix.needsUpdate = true;
    crowns.instanceMatrix.needsUpdate = true;
    if (crowns.instanceColor) crowns.instanceColor.needsUpdate = true;
    trunks.computeBoundingSphere();
    crowns.computeBoundingSphere();
    trunks.castShadow = true;
    crowns.castShadow = true;
    this.scene.add(trunks, crowns);

    // 4. InstancedMesh Safety Bollards around slab perimeter (28 bollards)
    const bollardCount = 28;
    const bollardGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.75, 10);
    bollardGeo.translate(0, 0.375, 0);
    const bollards = new THREE.InstancedMesh(bollardGeo, this.mats.safetyAmber, bollardCount);
    for (let i = 0; i < bollardCount; i++) {
      const side = i < 14 ? -1 : 1;
      const offset = (i % 14) * 3.6 - FACTORY_W / 2 + 0.6;
      _dummy.position.set(offset, 0, side * (FACTORY_D / 2 + 0.55));
      _dummy.rotation.set(0, 0, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      bollards.setMatrixAt(i, _dummy.matrix);
    }
    bollards.instanceMatrix.needsUpdate = true;
    bollards.computeBoundingSphere();
    bollards.castShadow = true;
    this.scene.add(bollards);
  }

  private buildFactoryFloorplate() {
    // 1. Concrete Slab Base
    const slabGeo = new THREE.BoxGeometry(FACTORY_W + 0.8, 0.22, FACTORY_D + 0.8);
    const slabMat = new THREE.MeshStandardMaterial({
      map: this.textures.concreteFloor,
      bumpMap: this.textures.concreteBump,
      bumpScale: 0.015,
      roughness: 0.82,
      metalness: 0.08,
    });
    const slab = new THREE.Mesh(slabGeo, slabMat);
    slab.position.y = -0.11;
    slab.receiveShadow = true;
    this.scene.add(slab);

    // 2. Color-Coded Zone Floor Plates (Segregation of Duties visual zoning)
    FACTORY_ZONES.forEach((zone) => {
      const [minX, minZ, maxX, maxZ] = zone.bounds;
      const w = (maxX - minX + 1) * TILE_SIZE;
      const d = (maxZ - minZ + 1) * TILE_SIZE;
      const cx = -FACTORY_W / 2 + (minX + (maxX - minX + 1) / 2) * TILE_SIZE;
      const cz = -FACTORY_D / 2 + (minZ + (maxZ - minZ + 1) / 2) * TILE_SIZE;

      const zoneMat = new THREE.MeshStandardMaterial({
        color: zone.floorColor,
        roughness: 0.86,
        metalness: 0.06,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const plate = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.14, d - 0.14), zoneMat);
      plate.rotation.x = -Math.PI / 2;
      plate.position.set(cx, 0.008, cz);
      plate.receiveShadow = true;
      this.scene.add(plate);

      // Colored perimeter strip
      const edges = new THREE.EdgesGeometry(new THREE.PlaneGeometry(w - 0.14, d - 0.14));
      const border = new THREE.LineSegments(
        edges,
        new THREE.LineBasicMaterial({ color: zone.borderColor, transparent: true, opacity: 0.72 })
      );
      border.rotation.x = -Math.PI / 2;
      border.position.set(cx, 0.014, cz);
      this.scene.add(border);

      // Painted Zone Label Plaque on floor corner
      const labelTex = this.createZoneFloorLabel(zone.code, zone.shortName, zone.borderColor);
      const labelMat = new THREE.MeshBasicMaterial({
        map: labelTex,
        transparent: true,
        depthWrite: false,
      });
      const labelPlane = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 1.45), labelMat);
      labelPlane.rotation.x = -Math.PI / 2;
      labelPlane.position.set(cx - w / 2 + 3.2, 0.018, cz + d / 2 - 0.95);
      labelPlane.renderOrder = 1;
      this.scene.add(labelPlane);
    });

    // 3. Subtle Builder Snap Grid Lines across the 24x16 Factory Floor
    const gridPoints: THREE.Vector3[] = [];
    for (let x = 0; x <= GRID_COLS; x++) {
      const wx = -FACTORY_W / 2 + x * TILE_SIZE;
      gridPoints.push(new THREE.Vector3(wx, 0.012, -FACTORY_D / 2));
      gridPoints.push(new THREE.Vector3(wx, 0.012, FACTORY_D / 2));
    }
    for (let z = 0; z <= GRID_ROWS; z++) {
      const wz = -FACTORY_D / 2 + z * TILE_SIZE;
      gridPoints.push(new THREE.Vector3(-FACTORY_W / 2, 0.012, wz));
      gridPoints.push(new THREE.Vector3(FACTORY_W / 2, 0.012, wz));
    }
    const gridGeo = new THREE.BufferGeometry().setFromPoints(gridPoints);
    const gridLines = new THREE.LineSegments(
      gridGeo,
      new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.18 })
    );
    this.scene.add(gridLines);
  }

  private createZoneFloorLabel(code: string, name: string, accent: string): THREE.CanvasTexture {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;
    ctx.clearRect(0, 0, 512, 128);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
    ctx.fillRect(8, 22, 496, 84);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 22, 496, 84);

    ctx.fillStyle = accent;
    ctx.font = 'bold 28px "JetBrains Mono", monospace';
    ctx.fillText(code, 26, 74);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(name, 110, 74);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    return tex;
  }

  private buildLogisticsCart(): THREE.Group {
    const g = new THREE.Group();
    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.16, 0.72), this.mats.safetyAmber);
    chassis.position.y = 0.22;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.78, 8), this.mats.steelBrushed);
    handle.position.set(-0.5, 0.6, 0);
    const wheelGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.08, 12);
    wheelGeo.rotateX(Math.PI / 2);
    [
      [-0.4, 0.11, -0.34],
      [0.4, 0.11, -0.34],
      [-0.4, 0.11, 0.34],
      [0.4, 0.11, 0.34],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(wheelGeo, this.mats.rubberBlack);
      w.position.set(wx, wy, wz);
      g.add(w);
    });
    const cargo = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.32, 0.52), this.mats.teakWood);
    cargo.position.set(0.06, 0.46, 0);
    g.add(chassis, handle, cargo);
    g.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
      }
    });
    return g;
  }

  // --- Public Sync APIs from React ---

  public syncEntities(entities: PlacedEntity[]) {
    this.entities = entities;
    const nextIds = new Set(entities.map((e) => e.uid));

    // Remove deleted
    for (const [uid, entry] of this.entityGroups.entries()) {
      if (!nextIds.has(uid)) {
        this.entityRoot.remove(entry.group);
        this.disposeObject(entry.group);
        this.entityGroups.delete(uid);
      }
    }

    // Add or update
    for (const entity of entities) {
      let entry = this.entityGroups.get(entity.uid);
      const { sx, sz } = getRotatedFootprint(entity.itemId, entity.rotation);
      gridToWorldCenter(entity.gridX, entity.gridZ, sx, sz, _vec3);

      if (!entry) {
        const model = createEntityModel(entity.itemId, this.mats);
        model.userData.uid = entity.uid;
        model.userData.itemId = entity.itemId;
        model.traverse((child) => {
          child.userData.uid = entity.uid;
        });
        model.position.copy(_vec3);
        model.rotation.y = (entity.rotation * Math.PI) / 2;
        model.scale.set(0.01, 0.01, 0.01);
        this.entityRoot.add(model);
        entry = { group: model, spawnAnim: 0 };
        this.entityGroups.set(entity.uid, entry);
      } else {
        entry.group.position.copy(_vec3);
        entry.group.rotation.y = (entity.rotation * Math.PI) / 2;
      }
    }

    this.updateSelectionRing();
  }

  public setBuilderState(params: {
    isTitleScreen: boolean;
    tool: BuilderTool;
    buildItem: BuilderItemId | null;
    rotation: RotationStep;
    movingUid: string | null;
    selectedUid: string | null;
  }) {
    this.isTitleScreen = params.isTitleScreen;
    this.activeTool = params.tool;
    this.activeBuildItem = params.buildItem;
    this.activeRotation = params.rotation;
    this.movingEntityUid = params.movingUid;
    this.selectedEntityUid = params.selectedUid;

    this.rebuildGhostModel();
    this.updateSelectionRing();
  }

  public setSimulationPeriod(period: SimulationPeriod) {
    this.period = period;
    if (period === 'cutoff_dec31') {
      // Cool crisp year-end night audit lighting
      const nightBg = 0x0b1220;
      (this.scene.background as THREE.Color).setHex(nightBg);
      (this.scene.fog as THREE.FogExp2).color.setHex(nightBg);
      this.keyLight.color.setHex(0xdbeafe);
      this.keyLight.intensity = 1.65;
      this.hemiLight.intensity = 0.65;
    } else {
      const dayBg = 0x121923;
      (this.scene.background as THREE.Color).setHex(dayBg);
      (this.scene.fog as THREE.FogExp2).color.setHex(dayBg);
      this.keyLight.color.setHex(0xfff1d6);
      this.keyLight.intensity = 2.05;
      this.hemiLight.intensity = 0.85;
    }
  }

  public setCameraPreset(preset: CameraPreset) {
    this.camDesiredTarget.set(0, 0, 0);
    this.camDesiredZoom = 1.05;
    switch (preset) {
      case 'ne':
        this.camDesiredPos.set(42, 36, 42);
        break;
      case 'nw':
        this.camDesiredPos.set(-42, 36, 42);
        break;
      case 'se':
        this.camDesiredPos.set(42, 36, -42);
        break;
      case 'sw':
        this.camDesiredPos.set(-42, 36, -42);
        break;
      case 'top':
        this.camDesiredPos.set(0.01, 56, 0.01);
        this.camDesiredZoom = 0.92;
        break;
    }
    this.camTransitionActive = true;
  }

  public focusOnZone(zoneId: ZoneId) {
    const z = FACTORY_ZONES.find((item) => item.id === zoneId);
    if (!z) return;
    const [minX, minZ, maxX, maxZ] = z.bounds;
    const cx = -FACTORY_W / 2 + ((minX + maxX + 1) / 2) * TILE_SIZE;
    const cz = -FACTORY_D / 2 + ((minZ + maxZ + 1) / 2) * TILE_SIZE;
    this.camDesiredTarget.set(cx, 0, cz);
    this.camDesiredPos.set(cx + 28, 28, cz + 28);
    this.camDesiredZoom = 1.48;
    this.camTransitionActive = true;
  }

  public focusOnEntity(uid: string) {
    const ent = this.entities.find((e) => e.uid === uid);
    if (!ent) return;
    const { sx, sz } = getRotatedFootprint(ent.itemId, ent.rotation);
    gridToWorldCenter(ent.gridX, ent.gridZ, sx, sz, _vec3);
    this.camDesiredTarget.copy(_vec3);
    this.camDesiredPos.set(_vec3.x + 24, 24, _vec3.z + 24);
    this.camDesiredZoom = 1.65;
    this.camTransitionActive = true;
  }

  private updateSelectionRing() {
    if (!this.selectedEntityUid) {
      this.selectionRing.visible = false;
      return;
    }
    const ent = this.entities.find((e) => e.uid === this.selectedEntityUid);
    if (!ent) {
      this.selectionRing.visible = false;
      return;
    }
    const { sx, sz } = getRotatedFootprint(ent.itemId, ent.rotation);
    gridToWorldCenter(ent.gridX, ent.gridZ, sx, sz, _vec3);
    this.selectionRing.position.set(_vec3.x, 0.045, _vec3.z);
    this.selectionRing.scale.set(Math.max(1, sx * 0.85), 1, Math.max(1, sz * 0.85));
    this.selectionRing.visible = true;
  }

  private rebuildGhostModel() {
    // Clear previous ghost preview mesh (keep ghostFootprintMesh)
    for (let i = this.ghostGroup.children.length - 1; i >= 0; i--) {
      const child = this.ghostGroup.children[i];
      if (child !== this.ghostFootprintMesh) {
        this.ghostGroup.remove(child);
        this.disposeObject(child);
      }
    }

    const targetItem = this.getActiveGhostItemId();
    if (!targetItem) {
      this.ghostGroup.visible = false;
      return;
    }

    const preview = createEntityModel(targetItem, this.mats);
    preview.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const m = obj as THREE.Mesh;
        m.castShadow = false;
        m.receiveShadow = false;
        m.layers.set(0); // never intercept raycast
      }
    });
    this.ghostGroup.add(preview);
  }

  private getActiveGhostItemId(): BuilderItemId | null {
    if (this.activeTool === 'build' && this.activeBuildItem) {
      return this.activeBuildItem;
    }
    if (this.activeTool === 'move' && this.movingEntityUid) {
      const found = this.entities.find((e) => e.uid === this.movingEntityUid);
      return found ? found.itemId : null;
    }
    return null;
  }

  private canPlaceAt(
    itemId: BuilderItemId,
    gridX: number,
    gridZ: number,
    rotation: RotationStep,
    ignoreUid?: string | null
  ): boolean {
    const { sx, sz } = getRotatedFootprint(itemId, rotation);
    if (gridX < 0 || gridZ < 0 || gridX + sx > GRID_COLS || gridZ + sz > GRID_ROWS) {
      return false;
    }
    for (const ent of this.entities) {
      if (ignoreUid && ent.uid === ignoreUid) continue;
      const fp = getRotatedFootprint(ent.itemId, ent.rotation);
      const overlapX = gridX < ent.gridX + fp.sx && gridX + sx > ent.gridX;
      const overlapZ = gridZ < ent.gridZ + fp.sz && gridZ + sz > ent.gridZ;
      if (overlapX && overlapZ) return false;
    }
    return true;
  }

  private updatePointerNDC(e: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private getHoveredGridCell(): { x: number; z: number } | null {
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    if (!this.raycaster.ray.intersectPlane(_groundPlane, _vec3)) return null;
    const gx = Math.floor((_vec3.x + FACTORY_W / 2) / TILE_SIZE);
    const gz = Math.floor((_vec3.z + FACTORY_D / 2) / TILE_SIZE);
    if (gx < 0 || gz < 0 || gx >= GRID_COLS || gz >= GRID_ROWS) return null;
    return { x: gx, z: gz };
  }

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (this.isTitleScreen) return;
    const now = performance.now();
    if (now - this.lastHoverCheck < 30) return;
    this.lastHoverCheck = now;

    this.updatePointerNDC(e);
    const cell = this.getHoveredGridCell();
    if (cell) {
      this.callbacks.onHoverCell({
        x: cell.x,
        z: cell.z,
        zoneId: getZoneAtGrid(cell.x, cell.z),
      });
    } else {
      this.callbacks.onHoverCell(null);
    }

    const ghostItem = this.getActiveGhostItemId();
    if (ghostItem && cell) {
      const rot =
        this.activeTool === 'move' && this.movingEntityUid
          ? this.entities.find((en) => en.uid === this.movingEntityUid)?.rotation ?? this.activeRotation
          : this.activeRotation;
      const { sx, sz } = getRotatedFootprint(ghostItem, rot);
      const valid = this.canPlaceAt(ghostItem, cell.x, cell.z, rot, this.movingEntityUid);
      gridToWorldCenter(cell.x, cell.z, sx, sz, _vec3);
      this.ghostGroup.position.copy(_vec3);
      this.ghostGroup.rotation.y = (rot * Math.PI) / 2;
      this.ghostFootprintMesh.scale.set(sx, sz, 1);
      (this.ghostFootprintMesh.material as THREE.MeshBasicMaterial).color.setHex(
        valid ? 0x10b981 : 0xef4444
      );
      this.ghostGroup.visible = true;
    } else {
      this.ghostGroup.visible = false;
    }
  };

  private handlePointerLeave = () => {
    this.ghostGroup.visible = false;
    this.callbacks.onHoverCell(null);
  };

  private handlePointerUp = (e: PointerEvent) => {
    if (this.isTitleScreen || e.button !== 0) return;
    const dist = Math.hypot(
      e.clientX - this.pointerDownPos.x,
      e.clientY - this.pointerDownPos.y
    );
    if (dist > 6) return; // Was an orbit/pan drag, not a click

    this.updatePointerNDC(e);

    // Check entity intersection on layer 1
    this.raycaster.setFromCamera(this.pointerNDC, this.camera);
    const hits = this.raycaster.intersectObjects(this.entityRoot.children, true);
    const hitUid = hits.length > 0 ? (hits[0].object.userData.uid as string | undefined) : undefined;

    if (this.activeTool === 'delete') {
      if (hitUid) {
        this.callbacks.onDeleteEntity(hitUid);
      }
      return;
    }

    if (this.activeTool === 'build' && this.activeBuildItem) {
      const cell = this.getHoveredGridCell();
      if (
        cell &&
        this.canPlaceAt(this.activeBuildItem, cell.x, cell.z, this.activeRotation, null)
      ) {
        this.callbacks.onPlaceAtGrid(cell.x, cell.z);
      }
      return;
    }

    if (this.activeTool === 'move') {
      if (!this.movingEntityUid) {
        if (hitUid) {
          this.callbacks.onSelectEntity(hitUid);
        }
      } else {
        const ent = this.entities.find((en) => en.uid === this.movingEntityUid);
        const cell = this.getHoveredGridCell();
        if (
          ent &&
          cell &&
          this.canPlaceAt(ent.itemId, cell.x, cell.z, ent.rotation, ent.uid)
        ) {
          this.callbacks.onMoveToGrid(ent.uid, cell.x, cell.z);
        } else if (hitUid && hitUid !== this.movingEntityUid) {
          this.callbacks.onSelectEntity(hitUid);
        }
      }
      return;
    }

    // Default 'select' / Audit inspection mode
    if (hitUid) {
      this.callbacks.onSelectEntity(hitUid);
    } else {
      const cell = this.getHoveredGridCell();
      if (cell) {
        const zone = getZoneAtGrid(cell.x, cell.z);
        this.callbacks.onSelectZone(zone);
      } else {
        this.callbacks.onSelectEntity(null);
      }
    }
  };

  private handleResize = () => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    const aspect = width / height;
    this.camera.left = (-this.frustumSize * aspect) / 2;
    this.camera.right = (this.frustumSize * aspect) / 2;
    this.camera.top = this.frustumSize / 2;
    this.camera.bottom = -this.frustumSize / 2;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private tick = () => {
    if (this.disposed) return;

    const rawDt = this.clock.getDelta();
    const dt = Math.min(rawDt, 0.05);
    const elapsed = this.clock.elapsedTime;

    // 1. Title screen gentle isometric orbit pan
    if (this.isTitleScreen) {
      const angle = elapsed * 0.08 + Math.PI / 4;
      const radius = 52;
      _targetVec3.set(Math.cos(angle) * radius, 34, Math.sin(angle) * radius);
      this.camera.position.lerp(_targetVec3, 1 - Math.exp(-3 * dt));
      this.controls.target.set(0, 0, 0);
      this.camera.zoom = THREE.MathUtils.damp(this.camera.zoom, 1.0, 4, dt);
      this.camera.updateProjectionMatrix();
    } else if (this.camTransitionActive) {
      const k = 7.5;
      this.camera.position.x = THREE.MathUtils.damp(
        this.camera.position.x,
        this.camDesiredPos.x,
        k,
        dt
      );
      this.camera.position.y = THREE.MathUtils.damp(
        this.camera.position.y,
        this.camDesiredPos.y,
        k,
        dt
      );
      this.camera.position.z = THREE.MathUtils.damp(
        this.camera.position.z,
        this.camDesiredPos.z,
        k,
        dt
      );
      this.controls.target.x = THREE.MathUtils.damp(
        this.controls.target.x,
        this.camDesiredTarget.x,
        k,
        dt
      );
      this.controls.target.y = THREE.MathUtils.damp(
        this.controls.target.y,
        this.camDesiredTarget.y,
        k,
        dt
      );
      this.controls.target.z = THREE.MathUtils.damp(
        this.controls.target.z,
        this.camDesiredTarget.z,
        k,
        dt
      );
      this.camera.zoom = THREE.MathUtils.damp(this.camera.zoom, this.camDesiredZoom, k, dt);
      this.camera.updateProjectionMatrix();

      if (
        this.camera.position.distanceTo(this.camDesiredPos) < 0.08 &&
        this.controls.target.distanceTo(this.camDesiredTarget) < 0.08 &&
        Math.abs(this.camera.zoom - this.camDesiredZoom) < 0.01
      ) {
        this.camTransitionActive = false;
      }
    }

    this.controls.update();

    // 2. Animate placed entities (spawn spring pop-in + machine pulleys/fans + NPC idle)
    for (const entry of this.entityGroups.values()) {
      if (entry.spawnAnim < 1) {
        entry.spawnAnim = Math.min(1, entry.spawnAnim + dt * 4.5);
        // Overshoot ease-out spring curve
        const t = entry.spawnAnim;
        const s = 1 + Math.sin(t * Math.PI) * 0.14 * (1 - t);
        const eased = (1 - Math.pow(1 - t, 3)) * s;
        entry.group.scale.setScalar(eased);
      }
      const fn = entry.group.userData.animateFn as ((time: number) => void) | undefined;
      if (fn) fn(elapsed);
    }

    // 3. Animate Logistics Cart along PT. ABC flow corridor:
    // Raw Material (-14, 0, -4) -> Dept 1 (0, 0, -4) -> Dept 2 (14, 0, -4) -> WIP (4, 0, 6) -> Dept 3 (-10, 0, 6) -> Finished Goods (16, 0, 6)
    const cycle = (elapsed * 0.075) % 1;
    const waypoints = [
      [-14, -4],
      [0, -4],
      [14, -4],
      [4, 4],
      [-10, 6],
      [16, 6],
    ];
    const segFloat = cycle * (waypoints.length - 1);
    const segIdx = Math.floor(segFloat);
    const segT = segFloat - segIdx;
    const pA = waypoints[segIdx];
    const pB = waypoints[Math.min(segIdx + 1, waypoints.length - 1)];
    const cx = THREE.MathUtils.lerp(pA[0], pB[0], segT);
    const cz = THREE.MathUtils.lerp(pA[1], pB[1], segT);
    this.flowCart.position.set(cx, 0, cz);
    this.flowCart.rotation.y = Math.atan2(pB[0] - pA[0], pB[1] - pA[1]);

    // 4. Selection Ring gentle pulse scale (no UI dot)
    if (this.selectionRing.visible) {
      const mat = this.selectionRing.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.68 + Math.sin(elapsed * 4.0) * 0.22;
    }

    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  };

  private disposeObject(obj: THREE.Object3D) {
    obj.traverse((child) => {
      const m = child as THREE.Mesh;
      if (m.isMesh && m.geometry) {
        m.geometry.dispose();
      }
      if (m.userData.isHitProxy && m.material) {
        (m.material as THREE.Material).dispose();
      }
    });
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    this.renderer.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    this.renderer.domElement.removeEventListener('pointermove', this.handlePointerMove);
    this.renderer.domElement.removeEventListener('pointerup', this.handlePointerUp);
    this.renderer.domElement.removeEventListener('pointerleave', this.handlePointerLeave);
    this.renderer.domElement.removeEventListener('webglcontextlost', this.handleContextLost);
    this.renderer.domElement.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.controls.dispose();
    this.scene.traverse((obj) => {
      const m = obj as THREE.Mesh;
      if (m.isMesh && m.geometry) m.geometry.dispose();
    });
    this.mats.dispose();
    Object.values(this.textures).forEach((tex) => {
      if (tex && typeof tex.dispose === 'function') tex.dispose();
    });

    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
