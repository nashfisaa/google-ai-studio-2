import * as THREE from 'three';

export interface ProceduralTextureSet {
  concreteFloor: THREE.CanvasTexture;
  concreteBump: THREE.CanvasTexture;
  teakWood: THREE.CanvasTexture;
  mahoganyWood: THREE.CanvasTexture;
  fabricWoven: THREE.CanvasTexture;
  cardboard: THREE.CanvasTexture;
  safetyStripe: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  asphaltRoad: THREE.CanvasTexture;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  // 1. Industrial Epoxy Concrete Floor
  const [concCanvas, concCtx] = makeCanvas(512, 512);
  concCtx.fillStyle = '#2d3748';
  concCtx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 38 + Math.floor(Math.random() * 24);
    concCtx.fillStyle = `rgb(${v},${v + 6},${v + 14})`;
    concCtx.fillRect(x, y, 2, 2);
  }
  concCtx.strokeStyle = 'rgba(255,255,255,0.06)';
  concCtx.lineWidth = 2;
  concCtx.strokeRect(1, 1, 510, 510);
  const concreteFloor = new THREE.CanvasTexture(concCanvas);
  concreteFloor.colorSpace = THREE.SRGBColorSpace;
  concreteFloor.wrapS = THREE.RepeatWrapping;
  concreteFloor.wrapT = THREE.RepeatWrapping;
  concreteFloor.repeat.set(12, 8);
  concreteFloor.anisotropy = maxAnisotropy;

  // 2. Concrete Bump Map (Linear)
  const [bumpCanvas, bumpCtx] = makeCanvas(256, 256);
  bumpCtx.fillStyle = '#808080';
  bumpCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const g = 100 + Math.floor(Math.random() * 60);
    bumpCtx.fillStyle = `rgb(${g},${g},${g})`;
    bumpCtx.fillRect(x, y, 2, 2);
  }
  const concreteBump = new THREE.CanvasTexture(bumpCanvas);
  concreteBump.wrapS = THREE.RepeatWrapping;
  concreteBump.wrapT = THREE.RepeatWrapping;
  concreteBump.repeat.set(12, 8);

  // 3. Teak Wood Grain
  const [teakCanvas, teakCtx] = makeCanvas(256, 256);
  teakCtx.fillStyle = '#a46a3e';
  teakCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    const shade = Math.sin(y * 0.14) * 14 + (Math.random() - 0.5) * 12;
    const r = Math.min(255, Math.max(0, 164 + shade));
    const g = Math.min(255, Math.max(0, 106 + shade * 0.7));
    const b = Math.min(255, Math.max(0, 62 + shade * 0.5));
    teakCtx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
    teakCtx.fillRect(0, y, 256, 3);
  }
  const teakWood = new THREE.CanvasTexture(teakCanvas);
  teakWood.colorSpace = THREE.SRGBColorSpace;
  teakWood.wrapS = THREE.RepeatWrapping;
  teakWood.wrapT = THREE.RepeatWrapping;
  teakWood.anisotropy = maxAnisotropy;

  // 4. Mahogany Wood Grain
  const [mahCanvas, mahCtx] = makeCanvas(256, 256);
  mahCtx.fillStyle = '#6d3225';
  mahCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 3) {
    const shade = Math.cos(y * 0.18) * 12 + (Math.random() - 0.5) * 10;
    const r = Math.min(255, Math.max(0, 109 + shade));
    const g = Math.min(255, Math.max(0, 50 + shade * 0.5));
    const b = Math.min(255, Math.max(0, 37 + shade * 0.4));
    mahCtx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
    mahCtx.fillRect(0, y, 256, 3);
  }
  const mahoganyWood = new THREE.CanvasTexture(mahCanvas);
  mahoganyWood.colorSpace = THREE.SRGBColorSpace;
  mahoganyWood.wrapS = THREE.RepeatWrapping;
  mahoganyWood.wrapT = THREE.RepeatWrapping;
  mahoganyWood.anisotropy = maxAnisotropy;

  // 5. Woven Upholstery Fabric Texture
  const [fabCanvas, fabCtx] = makeCanvas(128, 128);
  fabCtx.fillStyle = '#d6cfc2';
  fabCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 4) {
    for (let x = 0; x < 128; x += 4) {
      fabCtx.fillStyle = (x + y) % 8 === 0 ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.08)';
      fabCtx.fillRect(x, y, 3, 2);
    }
  }
  const fabricWoven = new THREE.CanvasTexture(fabCanvas);
  fabricWoven.colorSpace = THREE.SRGBColorSpace;
  fabricWoven.wrapS = THREE.RepeatWrapping;
  fabricWoven.wrapT = THREE.RepeatWrapping;
  fabricWoven.anisotropy = maxAnisotropy;

  // 6. Cardboard Shipping Box Texture
  const [boxCanvas, boxCtx] = makeCanvas(128, 128);
  boxCtx.fillStyle = '#c49a6c';
  boxCtx.fillRect(0, 0, 128, 128);
  boxCtx.strokeStyle = '#9c7348';
  boxCtx.lineWidth = 4;
  boxCtx.strokeRect(4, 4, 120, 120);
  boxCtx.fillStyle = '#d9c3a3';
  boxCtx.fillRect(54, 4, 20, 120); // Packing tape
  boxCtx.fillStyle = '#334155';
  boxCtx.fillRect(16, 20, 32, 18); // Shipping label
  const cardboard = new THREE.CanvasTexture(boxCanvas);
  cardboard.colorSpace = THREE.SRGBColorSpace;
  cardboard.anisotropy = maxAnisotropy;

  // 7. Industrial Safety Hazard Stripe
  const [strCanvas, strCtx] = makeCanvas(128, 128);
  strCtx.fillStyle = '#eab308';
  strCtx.fillRect(0, 0, 128, 128);
  strCtx.fillStyle = '#1e293b';
  for (let i = -128; i < 256; i += 32) {
    strCtx.beginPath();
    strCtx.moveTo(i, 0);
    strCtx.lineTo(i + 16, 0);
    strCtx.lineTo(i + 144, 128);
    strCtx.lineTo(i + 128, 128);
    strCtx.closePath();
    strCtx.fill();
  }
  const safetyStripe = new THREE.CanvasTexture(strCanvas);
  safetyStripe.colorSpace = THREE.SRGBColorSpace;
  safetyStripe.wrapS = THREE.RepeatWrapping;
  safetyStripe.wrapT = THREE.RepeatWrapping;
  safetyStripe.anisotropy = maxAnisotropy;

  // 8. Soft Radial Contact Shadow
  const [shadCanvas, shadCtx] = makeCanvas(128, 128);
  const grad = shadCtx.createRadialGradient(64, 64, 6, 64, 64, 60);
  grad.addColorStop(0, 'rgba(2, 6, 23, 0.55)');
  grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.24)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
  shadCtx.fillStyle = grad;
  shadCtx.fillRect(0, 0, 128, 128);
  const contactShadow = new THREE.CanvasTexture(shadCanvas);

  // 9. Exterior Asphalt Road
  const [aspCanvas, aspCtx] = makeCanvas(256, 256);
  aspCtx.fillStyle = '#1f2937';
  aspCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2000; i++) {
    const v = 25 + Math.floor(Math.random() * 22);
    aspCtx.fillStyle = `rgb(${v},${v + 4},${v + 10})`;
    aspCtx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2);
  }
  const asphaltRoad = new THREE.CanvasTexture(aspCanvas);
  asphaltRoad.colorSpace = THREE.SRGBColorSpace;
  asphaltRoad.wrapS = THREE.RepeatWrapping;
  asphaltRoad.wrapT = THREE.RepeatWrapping;
  asphaltRoad.repeat.set(8, 8);

  return {
    concreteFloor,
    concreteBump,
    teakWood,
    mahoganyWood,
    fabricWoven,
    cardboard,
    safetyStripe,
    contactShadow,
    asphaltRoad,
  };
}
