import * as THREE from 'three';
import { TILE_SIZE, CATALOG_MAP } from '../data/factoryCatalog';
import { BuilderItemId } from '../types/factory';
import { MaterialLibrary } from './materials';

function addShadow(
  group: THREE.Group,
  mats: MaterialLibrary,
  radiusX: number,
  radiusZ: number
) {
  const geo = new THREE.PlaneGeometry(radiusX * 2, radiusZ * 2);
  const disc = new THREE.Mesh(geo, mats.contactShadow);
  disc.rotation.x = -Math.PI / 2;
  disc.position.y = 0.016;
  disc.renderOrder = 1;
  group.add(disc);
}

function enableShadows(group: THREE.Group) {
  group.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      const m = obj as THREE.Mesh;
      if (m.material !== undefined && !(m.material as THREE.MeshBasicMaterial).transparent) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    }
  });
}

function makeRoundedBoxGeometry(w: number, h: number, d: number, bevel = 0.04): THREE.ExtrudeGeometry {
  const hw = Math.max(0.02, w / 2 - bevel);
  const hd = Math.max(0.02, d / 2 - bevel);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw, hd);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.02, h - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  geo.translate(0, bevel, 0);
  return geo;
}

function buildPartitionWall(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // 1. Concrete/Hazard Baseboard
  const base = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.24, 0.26), mats.safetyHazard);
  base.position.y = 0.12;
  g.add(base);

  // 2. Insulated Wall Panel
  const panel = new THREE.Mesh(new THREE.BoxGeometry(1.88, 1.45, 0.18), mats.wallPanel);
  panel.position.y = 0.96;
  g.add(panel);

  // 3. Upper Safety Window / Mesh Frame
  const topFrame = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.12, 0.22), mats.wallTrim);
  topFrame.position.y = 1.74;
  g.add(topFrame);

  // 4 & 5. Steel Columns left & right
  const colGeo = new THREE.BoxGeometry(0.16, 1.88, 0.28);
  const colL = new THREE.Mesh(colGeo, mats.steelDark);
  colL.position.set(-0.9, 0.94, 0);
  const colR = new THREE.Mesh(colGeo, mats.steelDark);
  colR.position.set(0.9, 0.94, 0);
  g.add(colL, colR);

  addShadow(g, mats, 1.0, 0.32);
  enableShadows(g);
  return g;
}

function buildAccessGate(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // 1 & 2. Heavy Gate Pillars
  const pillarGeo = new THREE.BoxGeometry(0.22, 2.15, 0.3);
  const pL = new THREE.Mesh(pillarGeo, mats.steelDark);
  pL.position.set(-0.86, 1.075, 0);
  const pR = new THREE.Mesh(pillarGeo, mats.steelDark);
  pR.position.set(0.86, 1.075, 0);
  g.add(pL, pR);

  // 3. Top Header Beam
  const beam = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.26, 0.34), mats.safetyAmber);
  beam.position.y = 2.08;
  g.add(beam);

  // 4. Sliding Security Turnstile / Glass Door
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.75, 0.08), mats.glassAC);
  door.position.y = 0.95;
  g.add(door);

  // 5. Door Metallic Push Bar
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.25, 10), mats.steelBrushed);
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, 0.95, 0.06);
  g.add(bar);

  // 6 & 7. Keycard Reader Post + Status LED
  const reader = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.24, 0.14), mats.rubberBlack);
  reader.position.set(0.86, 1.15, 0.2);
  const led = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.04, 0.03), mats.ledGreen);
  led.position.set(0.86, 1.23, 0.27);
  g.add(reader, led);

  // 8. Floor Threshold
  const thresh = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.04, 0.36), mats.safetyHazard);
  thresh.position.y = 0.02;
  g.add(thresh);

  addShadow(g, mats, 1.0, 0.35);
  enableShadows(g);
  return g;
}

function buildLoadingDock(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // 1. Concrete Ramp Platform
  const platform = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.22, 1.75), mats.steelDark);
  platform.position.y = 0.11;
  g.add(platform);

  // 2 & 3. Dock Frame Columns
  const colGeo = new THREE.BoxGeometry(0.28, 2.55, 0.38);
  const colL = new THREE.Mesh(colGeo, mats.wallTrim);
  colL.position.set(-1.72, 1.38, 0);
  const colR = new THREE.Mesh(colGeo, mats.wallTrim);
  colR.position.set(1.72, 1.38, 0);
  g.add(colL, colR);

  // 4. Overhead Canopy / Header
  const header = new THREE.Mesh(new THREE.BoxGeometry(3.82, 0.38, 0.72), mats.machineBlue);
  header.position.set(0, 2.6, 0.12);
  g.add(header);

  // 5. Roll-up Shutter Door (partially raised)
  const shutter = new THREE.Mesh(new THREE.BoxGeometry(3.16, 1.1, 0.1), mats.steelBrushed);
  shutter.position.set(0, 2.0, -0.05);
  g.add(shutter);

  // 6 & 7. Rubber Dock Bumpers
  const bumpGeo = new THREE.BoxGeometry(0.26, 0.42, 0.18);
  const bL = new THREE.Mesh(bumpGeo, mats.rubberBlack);
  bL.position.set(-1.35, 0.4, 0.85);
  const bR = new THREE.Mesh(bumpGeo, mats.rubberBlack);
  bR.position.set(1.35, 0.4, 0.85);
  g.add(bL, bR);

  // 8. Hazard Floor Apron
  const apron = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.04, 0.35), mats.safetyHazard);
  apron.position.set(0, 0.23, 0.7);
  g.add(apron);

  addShadow(g, mats, 2.0, 0.95);
  enableShadows(g);
  return g;
}

function buildTimberRack(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // 1-4. Four Heavy Vertical Steel Uprights
  const postGeo = new THREE.BoxGeometry(0.12, 2.25, 0.12);
  const postPositions = [
    [-1.7, 1.125, -0.65],
    [1.7, 1.125, -0.65],
    [-1.7, 1.125, 0.65],
    [1.7, 1.125, 0.65],
  ];
  postPositions.forEach(([x, y, z]) => {
    const p = new THREE.Mesh(postGeo, mats.machineBlue);
    p.position.set(x, y, z);
    g.add(p);
  });

  // 5-7. Three Shelf Tiers (Orange Beams)
  const shelfHeights = [0.22, 1.05, 1.88];
  shelfHeights.forEach((y, idx) => {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(3.54, 0.09, 1.42), mats.safetyAmber);
    beam.position.y = y;
    g.add(beam);

    // Stacked Teak & Mahogany Planks per tier
    const plankMat = idx % 2 === 0 ? mats.teakWood : mats.mahoganyWood;
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 3; col++) {
        const plank = new THREE.Mesh(
          makeRoundedBoxGeometry(1.02, 0.16, 0.56, 0.02),
          plankMat
        );
        plank.position.set(-1.1 + col * 1.1, y + 0.05 + row * 0.18, row === 0 ? -0.3 : 0.25);
        g.add(plank);
      }
    }
  });

  addShadow(g, mats, 1.9, 0.85);
  enableShadows(g);
  return g;
}

function buildFabricACRack(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // 1. Insulated Cabinet Base
  const base = new THREE.Mesh(makeRoundedBoxGeometry(3.65, 0.24, 1.55, 0.03), mats.steelDark);
  g.add(base);

  // 2. Back & Side Enclosure Panels
  const back = new THREE.Mesh(new THREE.BoxGeometry(3.55, 1.9, 0.12), mats.wallPanel);
  back.position.set(0, 1.18, -0.68);
  const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 1.42), mats.wallPanel);
  sideL.position.set(-1.72, 1.18, 0);
  const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.9, 1.42), mats.wallPanel);
  sideR.position.set(1.72, 1.18, 0);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.62, 0.14, 1.52), mats.wallTrim);
  roof.position.set(0, 2.18, 0);
  g.add(back, sideL, sideR, roof);

  // 3. AC Cooling Unit Mounted on Top
  const acBody = new THREE.Mesh(makeRoundedBoxGeometry(1.25, 0.34, 0.72, 0.03), mats.shirtWhite);
  acBody.position.set(0, 2.25, -0.1);
  const acVent = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.06), mats.steelDark);
  acVent.position.set(0, 2.42, 0.26);
  g.add(acBody, acVent);

  // 4. Inner Shelves + Colorful Fabric Rolls (Cream, Slate, Terracotta, Sage)
  const rollMats = [mats.fabricCream, mats.fabricSlate, mats.fabricTerracotta, mats.fabricSage];
  const rollGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.92, 14);
  rollGeo.rotateZ(Math.PI / 2);

  [0.45, 1.25].forEach((shelfY, sIdx) => {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(3.32, 0.06, 1.2), mats.steelBrushed);
    shelf.position.set(0, shelfY, 0);
    g.add(shelf);

    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 2; j++) {
        const roll = new THREE.Mesh(rollGeo, rollMats[(i + j + sIdx) % rollMats.length]);
        roll.position.set(-1.05 + i * 1.05, shelfY + 0.17 + j * 0.24, -0.15 + j * 0.25);
        g.add(roll);
      }
    }
  });

  // 5. Front Glass Sliding Doors
  const glassFront = new THREE.Mesh(new THREE.BoxGeometry(3.32, 1.82, 0.04), mats.glassAC);
  glassFront.position.set(0, 1.18, 0.68);
  glassFront.renderOrder = 2;
  g.add(glassFront);

  addShadow(g, mats, 1.9, 0.85);
  enableShadows(g);
  return g;
}

function buildWipRack(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // 1-4. Steel Frame Posts
  const postGeo = new THREE.BoxGeometry(0.1, 1.85, 0.1);
  [
    [-1.65, 0.925, -0.6],
    [1.65, 0.925, -0.6],
    [-1.65, 0.925, 0.6],
    [1.65, 0.925, 0.6],
  ].forEach(([x, y, z]) => {
    const p = new THREE.Mesh(postGeo, mats.machineTeal);
    p.position.set(x, y, z);
    g.add(p);
  });

  // 5 & 6. Two Shelving Decks with Semi-Finished Chair Frames (Unupholstered)
  [0.2, 1.02].forEach((y) => {
    const deck = new THREE.Mesh(new THREE.BoxGeometry(3.42, 0.07, 1.32), mats.steelDark);
    deck.position.y = y;
    g.add(deck);

    // 3 semi-finished wooden chair frames per shelf
    for (let i = -1; i <= 1; i++) {
      const frameGroup = new THREE.Group();
      frameGroup.position.set(i * 1.05, y + 0.04, 0);
      const seat = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.06, 0.52), mats.teakWood);
      seat.position.y = 0.28;
      const back = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 0.06), mats.teakWood);
      back.position.set(0, 0.48, -0.22);
      const legGeo = new THREE.BoxGeometry(0.06, 0.28, 0.06);
      [
        [-0.22, 0.14, -0.2],
        [0.22, 0.14, -0.2],
        [-0.22, 0.14, 0.2],
        [0.22, 0.14, 0.2],
      ].forEach(([lx, ly, lz]) => {
        const leg = new THREE.Mesh(legGeo, mats.teakWood);
        leg.position.set(lx, ly, lz);
        frameGroup.add(leg);
      });
      frameGroup.add(seat, back);
      g.add(frameGroup);
    }
  });

  addShadow(g, mats, 1.85, 0.8);
  enableShadows(g);
  return g;
}

function buildFinishedPallet(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // 1. Wooden Shipping Pallet Base
  const palletBase = new THREE.Mesh(new THREE.BoxGeometry(3.45, 0.14, 1.55), mats.teakWood);
  palletBase.position.y = 0.07;
  g.add(palletBase);

  // 2. Upholstered Sofa (Completed Product) wrapped on Left Side
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(-0.78, 0.14, 0);
  const sofaBase = new THREE.Mesh(makeRoundedBoxGeometry(1.55, 0.36, 0.92, 0.06), mats.fabricSage);
  const sofaBack = new THREE.Mesh(makeRoundedBoxGeometry(1.55, 0.56, 0.24, 0.06), mats.fabricSage);
  sofaBack.position.set(0, 0.28, -0.34);
  const armL = new THREE.Mesh(makeRoundedBoxGeometry(0.22, 0.48, 0.9, 0.05), mats.fabricSage);
  armL.position.set(-0.66, 0.12, 0);
  const armR = new THREE.Mesh(makeRoundedBoxGeometry(0.22, 0.48, 0.9, 0.05), mats.fabricSage);
  armR.position.set(0.66, 0.12, 0);
  sofaGroup.add(sofaBase, sofaBack, armL, armR);
  g.add(sofaGroup);

  // 3. Protective Shrink-Wrap / Plastic Shell Hint
  const wrap = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.9, 1.02), mats.glassAC);
  wrap.position.set(-0.78, 0.59, 0);
  wrap.renderOrder = 2;
  g.add(wrap);

  // 4 & 5. Stacked Cardboard Cartons on Right Side
  const crate1 = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.72, 1.05), mats.cardboard);
  crate1.position.set(0.9, 0.5, 0);
  const crate2 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.52, 0.85), mats.cardboard);
  crate2.position.set(0.88, 1.12, -0.04);
  g.add(crate1, crate2);

  // 6. QC Passed Green Tag
  const qcTag = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.04), mats.ledGreen);
  qcTag.position.set(0.9, 0.72, 0.54);
  g.add(qcTag);

  addShadow(g, mats, 1.85, 0.9);
  enableShadows(g);
  return g;
}

function buildBandSaw(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // 1. Cast Iron Pedestal Base
  const base = new THREE.Mesh(makeRoundedBoxGeometry(1.1, 0.42, 1.1, 0.04), mats.steelDark);
  g.add(base);

  // 2. C-Frame Spine Column
  const spine = new THREE.Mesh(makeRoundedBoxGeometry(0.32, 1.65, 0.44, 0.04), mats.machineBlue);
  spine.position.set(-0.32, 0.4, 0);
  g.add(spine);

  // 3 & 4. Lower & Upper Wheel Housings (Animated Pulleys)
  const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.16, 18);
  wheelGeo.rotateX(Math.PI / 2);
  const lowerWheel = new THREE.Mesh(wheelGeo, mats.safetyAmber);
  lowerWheel.position.set(0.08, 0.56, 0);
  const upperWheel = new THREE.Mesh(wheelGeo, mats.safetyAmber);
  upperWheel.position.set(0.08, 1.72, 0);
  g.add(lowerWheel, upperWheel);

  // 5. Sawing Work Table (Brushed Steel)
  const table = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.88), mats.steelBrushed);
  table.position.set(0.14, 0.96, 0);
  g.add(table);

  // 6. Vertical Band Saw Blade
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.03, 1.18, 0.05), mats.steelBrushed);
  blade.position.set(0.3, 1.14, 0);
  g.add(blade);

  // 7. Wood Plank on Table
  const plank = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.08, 0.36), mats.teakWood);
  plank.position.set(0.18, 1.04, 0.1);
  g.add(plank);

  // 8. Sawdust Pile beside base
  const dust = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.18, 12), mats.sawdust);
  dust.position.set(0.48, 0.09, 0.45);
  g.add(dust);

  g.userData.animateFn = (t: number) => {
    upperWheel.rotation.z = -t * 6.0;
    lowerWheel.rotation.z = -t * 6.0;
    blade.position.y = 1.14 + Math.sin(t * 28) * 0.015;
  };

  addShadow(g, mats, 0.85, 0.85);
  enableShadows(g);
  return g;
}

function buildWoodPlaner(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // 1. Heavy Machine Bed
  const bed = new THREE.Mesh(makeRoundedBoxGeometry(3.2, 0.68, 1.22, 0.04), mats.machineBlue);
  g.add(bed);

  // 2. Planer Infeed/Outfeed Steel Rollers Table
  const table = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.1, 1.05), mats.steelBrushed);
  table.position.y = 0.72;
  g.add(table);

  // 3. Cutter Head Hood
  const hood = new THREE.Mesh(makeRoundedBoxGeometry(0.95, 0.62, 1.18, 0.05), mats.safetyAmber);
  hood.position.set(0, 0.78, 0);
  g.add(hood);

  // 4. Dust Extraction Tube (TubeGeometry!)
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.38, 0),
    new THREE.Vector3(0, 1.85, -0.15),
    new THREE.Vector3(-0.65, 2.05, -0.45),
    new THREE.Vector3(-1.15, 1.55, -0.55),
  ]);
  const duct = new THREE.Mesh(new THREE.TubeGeometry(curve, 20, 0.11, 10, false), mats.steelDark);
  g.add(duct);

  // 5. Sawdust Collection Bag / Drum
  const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 14), mats.fabricCream);
  drum.position.set(-1.15, 0.5, -0.55);
  g.add(drum);

  // 6. Adjustment Handwheel (Lathe/Torus)
  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 8, 18), mats.steelBrushed);
  wheel.position.set(0.35, 1.08, 0.62);
  g.add(wheel);

  // 7. Timber Beam Feeding Through
  const beam = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.11, 0.34), mats.mahoganyWood);
  beam.position.set(0.1, 0.83, 0);
  g.add(beam);

  addShadow(g, mats, 1.85, 0.85);
  enableShadows(g);
  return g;
}

function buildAssemblyBench(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // 1-4. Heavy Steel Workbench Legs
  const legGeo = new THREE.BoxGeometry(0.12, 0.85, 0.12);
  [
    [-1.45, 0.425, -0.55],
    [1.45, 0.425, -0.55],
    [-1.45, 0.425, 0.55],
    [1.45, 0.425, 0.55],
  ].forEach(([x, y, z]) => {
    const l = new THREE.Mesh(legGeo, mats.steelDark);
    l.position.set(x, y, z);
    g.add(l);
  });

  // 5. Thick Solid Butcher-Block Tabletop
  const top = new THREE.Mesh(makeRoundedBoxGeometry(3.25, 0.12, 1.38, 0.03), mats.teakWood);
  top.position.y = 0.85;
  g.add(top);

  // 6 & 7. Wood Press Clamps (Alat Pres Kayu)
  const clampGeo = new THREE.BoxGeometry(0.14, 0.55, 0.85);
  const clampL = new THREE.Mesh(clampGeo, mats.machineBlue);
  clampL.position.set(-0.75, 1.22, 0);
  const clampR = new THREE.Mesh(clampGeo, mats.machineBlue);
  clampR.position.set(0.15, 1.22, 0);
  g.add(clampL, clampR);

  // 8. Half-Assembled Sofa Frame in Press
  const frame = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.38, 0.64), mats.mahoganyWood);
  frame.position.set(-0.3, 1.16, 0);
  g.add(frame);

  // 9. Pneumatic Nail Gun & Yellow Air Hose
  const nailGun = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.18, 0.08), mats.safetyAmber);
  nailGun.position.set(0.95, 1.05, 0.22);
  nailGun.rotation.y = 0.4;
  g.add(nailGun);

  // 10. Transfer Ticket Clipboard Stand
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.04, 0.36), mats.clipboardPaper);
  board.position.set(1.22, 0.99, -0.35);
  g.add(board);

  addShadow(g, mats, 1.8, 0.85);
  enableShadows(g);
  return g;
}

function buildSprayBooth(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // 1. Floor Grate Base
  const floor = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.12, 3.65), mats.steelDark);
  floor.position.y = 0.06;
  g.add(floor);

  // 2-4. Left, Right & Back Industrial Booth Walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(3.6, 2.35, 0.16), mats.wallPanel);
  backWall.position.set(0, 1.28, -1.72);
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, 3.55), mats.wallPanel);
  leftWall.position.set(-1.72, 1.28, 0);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.35, 3.55), mats.wallPanel);
  rightWall.position.set(1.72, 1.28, 0);
  g.add(backWall, leftWall, rightWall);

  // 5. Roof Enclosure + Safety Accent Trim
  const roof = new THREE.Mesh(new THREE.BoxGeometry(3.68, 0.18, 3.68), mats.machineTeal);
  roof.position.y = 2.48;
  g.add(roof);

  // 6. Exhaust Ventilation Duct & Spinning Fan
  const fanHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.4, 16), mats.steelDark);
  fanHousing.position.set(0, 2.75, -0.85);
  const ductPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.95, 14), mats.steelBrushed);
  ductPipe.position.set(0, 3.25, -0.85);
  const fanBlades = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.05, 0.14), mats.safetyAmber);
  fanBlades.position.set(0, 2.85, -0.85);
  g.add(fanHousing, ductPipe, fanBlades);

  // 7. Varnished Chair on Turntable inside Booth
  const turn = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.7, 0.16, 18), mats.steelBrushed);
  turn.position.set(0, 0.2, 0.1);
  const chairSeat = new THREE.Mesh(makeRoundedBoxGeometry(0.62, 0.08, 0.6, 0.02), mats.mahoganyWood);
  chairSeat.position.set(0, 0.72, 0.1);
  const chairBack = new THREE.Mesh(makeRoundedBoxGeometry(0.62, 0.54, 0.08, 0.02), mats.mahoganyWood);
  chairBack.position.set(0, 1.0, -0.16);
  g.add(turn, chairSeat, chairBack);

  g.userData.animateFn = (t: number) => {
    fanBlades.rotation.y = t * 8.5;
  };

  addShadow(g, mats, 1.95, 1.95);
  enableShadows(g);
  return g;
}

function buildSewingStation(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // 1-4. Legs
  const legGeo = new THREE.BoxGeometry(0.1, 0.8, 0.1);
  [
    [-1.45, 0.4, -0.55],
    [1.45, 0.4, -0.55],
    [-1.45, 0.4, 0.55],
    [1.45, 0.4, 0.55],
  ].forEach(([x, y, z]) => {
    const l = new THREE.Mesh(legGeo, mats.steelDark);
    l.position.set(x, y, z);
    g.add(l);
  });

  // 5. Fabric Cutting & Sewing Table Surface
  const top = new THREE.Mesh(makeRoundedBoxGeometry(3.2, 0.1, 1.35, 0.02), mats.wallPanel);
  top.position.y = 0.8;
  g.add(top);

  // 6. Industrial Sewing Machine Head (Lathe/Extrude silhouette)
  const machBase = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 0.26), mats.steelBrushed);
  machBase.position.set(-0.9, 0.92, 0.1);
  const machArm = new THREE.Mesh(makeRoundedBoxGeometry(0.45, 0.34, 0.16, 0.03), mats.machineTeal);
  machArm.position.set(-0.85, 0.96, 0.1);
  const spool = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 10), mats.fabricTerracotta);
  spool.position.set(-0.7, 1.38, 0.1);
  g.add(machBase, machArm, spool);

  // 7. Unrolled Upholstery Fabric Sheet & Foam Cushion
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.04, 0.9), mats.fabricCream);
  cloth.position.set(0.35, 0.92, 0.05);
  const roll = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, 0.92, 14),
    mats.fabricTerracotta
  );
  roll.rotation.x = Math.PI / 2;
  roll.position.set(1.1, 1.02, 0.05);
  const foam = new THREE.Mesh(makeRoundedBoxGeometry(0.58, 0.16, 0.58, 0.03), mats.foamBlock);
  foam.position.set(0.35, 0.94, -0.2);
  g.add(cloth, roll, foam);

  addShadow(g, mats, 1.8, 0.82);
  enableShadows(g);
  return g;
}

function buildQCStation(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  // 1. Inspection Desk Body
  const desk = new THREE.Mesh(makeRoundedBoxGeometry(1.35, 0.92, 0.92, 0.03), mats.steelDark);
  g.add(desk);

  // 2. Desk Top Surface
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.08, 0.98), mats.wallPanel);
  top.position.y = 0.94;
  g.add(top);

  // 3. Inspection Overhead Arch Lamp
  const archPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.85, 10), mats.steelBrushed);
  archPost.position.set(-0.55, 1.38, -0.35);
  const lampHead = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.1, 0.22), mats.machineTeal);
  lampHead.position.set(0, 1.8, -0.2);
  g.add(archPost, lampHead);

  // 4. QC Checklist Stand + Green Pass Stamp Light
  const ledger = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.04, 0.32), mats.clipboardPaper);
  ledger.position.set(0.15, 1.0, 0.1);
  const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.16, 12), mats.ledGreen);
  beacon.position.set(0.52, 1.86, -0.2);
  g.add(ledger, beacon);

  addShadow(g, mats, 0.9, 0.72);
  enableShadows(g);
  return g;
}

function buildNPC(
  mats: MaterialLibrary,
  shirtMat: THREE.MeshStandardMaterial,
  hatColorMat: THREE.MeshStandardMaterial,
  hasVest: boolean,
  holdingProp: 'clipboard' | 'fabric_roll' | 'wrench' | 'none',
  phaseOffset: number
): THREE.Group {
  const g = new THREE.Group();

  // 1 & 2. Boots / Legs
  const legGeo = new THREE.CapsuleGeometry(0.1, 0.42, 4, 8);
  const legL = new THREE.Mesh(legGeo, mats.pantsDark);
  legL.position.set(-0.12, 0.31, 0);
  const legR = new THREE.Mesh(legGeo, mats.pantsDark);
  legR.position.set(0.12, 0.31, 0);
  g.add(legL, legR);

  // 3. Torso
  const torsoGroup = new THREE.Group();
  torsoGroup.position.y = 0.62;
  const torso = new THREE.Mesh(makeRoundedBoxGeometry(0.46, 0.56, 0.28, 0.05), shirtMat);
  torsoGroup.add(torso);

  if (hasVest) {
    const vest = new THREE.Mesh(makeRoundedBoxGeometry(0.49, 0.44, 0.3, 0.04), mats.vestOrange);
    vest.position.y = 0.06;
    torsoGroup.add(vest);
  }

  // 4 & 5. Arms
  const armGeo = new THREE.CapsuleGeometry(0.075, 0.36, 4, 8);
  const armL = new THREE.Mesh(armGeo, shirtMat);
  armL.position.set(-0.31, 0.3, 0.05);
  armL.rotation.x = holdingProp !== 'none' ? -0.65 : 0;
  const armR = new THREE.Mesh(armGeo, shirtMat);
  armR.position.set(0.31, 0.3, 0.05);
  armR.rotation.x = holdingProp !== 'none' ? -0.65 : 0;
  torsoGroup.add(armL, armR);

  // 6. Head + Safety Helmet / Cap
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.72, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.19, 14, 12), mats.skinTone);
  const helmet = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hatColorMat
  );
  helmet.position.y = 0.03;
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 0.16), hatColorMat);
  brim.position.set(0, 0.05, 0.17);
  headGroup.add(head, helmet, brim);
  torsoGroup.add(headGroup);

  // 7. Role Prop (Clipboard / Fabric Roll / Tool)
  if (holdingProp === 'clipboard') {
    const cb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.03, 0.36), mats.teakWood);
    cb.position.set(0, 0.18, 0.32);
    cb.rotation.x = 0.35;
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.035, 0.28), mats.clipboardPaper);
    paper.position.set(0, 0.19, 0.32);
    paper.rotation.x = 0.35;
    torsoGroup.add(cb, paper);
  } else if (holdingProp === 'fabric_roll') {
    const roll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.11, 0.72, 14),
      mats.fabricCream
    );
    roll.rotation.z = Math.PI / 2;
    roll.position.set(0, 0.18, 0.3);
    torsoGroup.add(roll);
  } else if (holdingProp === 'wrench') {
    const tool = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.42), mats.steelBrushed);
    tool.position.set(0.28, 0.15, 0.28);
    torsoGroup.add(tool);
  }

  g.add(torsoGroup);

  g.userData.animateFn = (t: number) => {
    const w = t * 2.2 + phaseOffset;
    torsoGroup.position.y = 0.62 + Math.sin(w) * 0.02;
    headGroup.rotation.y = Math.sin(w * 0.55) * 0.18;
  };

  addShadow(g, mats, 0.45, 0.45);
  enableShadows(g);
  return g;
}

export function createEntityModel(
  itemId: BuilderItemId,
  mats: MaterialLibrary
): THREE.Group {
  let model: THREE.Group;

  switch (itemId) {
    case 'partition_wall':
      model = buildPartitionWall(mats);
      break;
    case 'access_gate':
      model = buildAccessGate(mats);
      break;
    case 'loading_dock':
      model = buildLoadingDock(mats);
      break;
    case 'timber_rack':
      model = buildTimberRack(mats);
      break;
    case 'fabric_ac_rack':
      model = buildFabricACRack(mats);
      break;
    case 'wip_rack':
      model = buildWipRack(mats);
      break;
    case 'finished_pallet':
      model = buildFinishedPallet(mats);
      break;
    case 'band_saw':
      model = buildBandSaw(mats);
      break;
    case 'wood_planer':
      model = buildWoodPlaner(mats);
      break;
    case 'assembly_bench':
      model = buildAssemblyBench(mats);
      break;
    case 'spray_booth':
      model = buildSprayBooth(mats);
      break;
    case 'sewing_station':
      model = buildSewingStation(mats);
      break;
    case 'qc_station':
      model = buildQCStation(mats);
      break;
    case 'npc_warehouse_head':
      model = buildNPC(mats, mats.shirtWhite, mats.machineBlue, false, 'clipboard', 0.2);
      break;
    case 'npc_dept1_worker':
      model = buildNPC(mats, mats.shirtNavy, mats.safetyAmber, true, 'none', 1.1);
      break;
    case 'npc_dept2_worker':
      model = buildNPC(mats, mats.shirtTeal, mats.safetyAmber, true, 'wrench', 2.4);
      break;
    case 'npc_dept3_worker':
      model = buildNPC(mats, mats.shirtNavy, mats.ledRed, false, 'fabric_roll', 3.6);
      break;
    case 'npc_qc_inspector':
      model = buildNPC(mats, mats.shirtWhite, mats.machineTeal, false, 'clipboard', 4.8);
      break;
  }

  // Add invisible simplified proxy collision box on layer 1 for high-speed raycasting
  const def = CATALOG_MAP[itemId];
  const w = (def?.sizeX ?? 1) * TILE_SIZE * 0.92;
  const d = (def?.sizeZ ?? 1) * TILE_SIZE * 0.92;
  const h = def?.isNPC ? 1.8 : 2.1;
  const hitMesh = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hitMesh.position.y = h / 2;
  hitMesh.layers.set(1);
  hitMesh.userData.isHitProxy = true;
  model.add(hitMesh);

  return model;
}
