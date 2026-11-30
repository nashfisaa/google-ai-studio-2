import * as THREE from 'three';
import { ProceduralTextureSet } from './textures';

export interface MaterialLibrary {
  steelDark: THREE.MeshStandardMaterial;
  steelBrushed: THREE.MeshStandardMaterial;
  machineBlue: THREE.MeshStandardMaterial;
  machineTeal: THREE.MeshStandardMaterial;
  safetyAmber: THREE.MeshStandardMaterial;
  safetyHazard: THREE.MeshStandardMaterial;
  wallPanel: THREE.MeshStandardMaterial;
  wallTrim: THREE.MeshStandardMaterial;
  teakWood: THREE.MeshStandardMaterial;
  mahoganyWood: THREE.MeshStandardMaterial;
  sawdust: THREE.MeshStandardMaterial;
  fabricCream: THREE.MeshStandardMaterial;
  fabricSlate: THREE.MeshStandardMaterial;
  fabricTerracotta: THREE.MeshStandardMaterial;
  fabricSage: THREE.MeshStandardMaterial;
  foamBlock: THREE.MeshStandardMaterial;
  cardboard: THREE.MeshStandardMaterial;
  glassAC: THREE.MeshPhysicalMaterial;
  rubberBlack: THREE.MeshStandardMaterial;
  skinTone: THREE.MeshStandardMaterial;
  vestOrange: THREE.MeshStandardMaterial;
  shirtNavy: THREE.MeshStandardMaterial;
  shirtTeal: THREE.MeshStandardMaterial;
  shirtWhite: THREE.MeshStandardMaterial;
  pantsDark: THREE.MeshStandardMaterial;
  clipboardPaper: THREE.MeshStandardMaterial;
  ledGreen: THREE.MeshStandardMaterial;
  ledRed: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  dispose: () => void;
}

export function createMaterialLibrary(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean
): MaterialLibrary {
  const all: THREE.Material[] = [];
  const reg = <T extends THREE.Material>(m: T): T => {
    all.push(m);
    return m;
  };

  const steelDark = reg(
    new THREE.MeshStandardMaterial({
      color: 0x334155,
      metalness: 0.78,
      roughness: 0.34,
    })
  );

  const steelBrushed = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xcbd5e1,
      metalness: 0.92,
      roughness: 0.18,
      anisotropy: 0.6,
    })
  );

  const machineBlue = reg(
    new THREE.MeshStandardMaterial({
      color: 0x2563eb,
      metalness: 0.35,
      roughness: 0.42,
    })
  );

  const machineTeal = reg(
    new THREE.MeshStandardMaterial({
      color: 0x0d9488,
      metalness: 0.3,
      roughness: 0.45,
    })
  );

  const safetyAmber = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      metalness: 0.15,
      roughness: 0.5,
    })
  );

  const safetyHazard = reg(
    new THREE.MeshStandardMaterial({
      map: textures.safetyStripe,
      metalness: 0.1,
      roughness: 0.6,
    })
  );

  const wallPanel = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdbe2ea,
      metalness: 0.08,
      roughness: 0.78,
    })
  );

  const wallTrim = reg(
    new THREE.MeshStandardMaterial({
      color: 0x475569,
      metalness: 0.65,
      roughness: 0.35,
    })
  );

  const teakWood = reg(
    new THREE.MeshStandardMaterial({
      map: textures.teakWood,
      metalness: 0.02,
      roughness: 0.72,
    })
  );

  const mahoganyWood = reg(
    new THREE.MeshStandardMaterial({
      map: textures.mahoganyWood,
      metalness: 0.05,
      roughness: 0.58,
    })
  );

  const sawdust = reg(
    new THREE.MeshStandardMaterial({
      color: 0xd9b382,
      metalness: 0.0,
      roughness: 0.95,
    })
  );

  const fabricCream = reg(
    new THREE.MeshStandardMaterial({
      color: 0xe7e0d2,
      map: textures.fabricWoven,
      metalness: 0.0,
      roughness: 0.9,
    })
  );

  const fabricSlate = reg(
    new THREE.MeshStandardMaterial({
      color: 0x475569,
      map: textures.fabricWoven,
      metalness: 0.0,
      roughness: 0.88,
    })
  );

  const fabricTerracotta = reg(
    new THREE.MeshStandardMaterial({
      color: 0xc2654a,
      map: textures.fabricWoven,
      metalness: 0.0,
      roughness: 0.88,
    })
  );

  const fabricSage = reg(
    new THREE.MeshStandardMaterial({
      color: 0x5c8270,
      map: textures.fabricWoven,
      metalness: 0.0,
      roughness: 0.88,
    })
  );

  const foamBlock = reg(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      metalness: 0.0,
      roughness: 0.96,
    })
  );

  const cardboard = reg(
    new THREE.MeshStandardMaterial({
      map: textures.cardboard,
      metalness: 0.0,
      roughness: 0.85,
    })
  );

  const glassAC = reg(
    new THREE.MeshPhysicalMaterial({
      color: 0xbae6fd,
      metalness: 0.05,
      roughness: 0.08,
      transparent: true,
      opacity: isSoftwareGl ? 0.36 : 0.42,
      ior: 1.5,
      clearcoat: 1.0,
      depthWrite: false,
    })
  );

  const rubberBlack = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.05,
      roughness: 0.85,
    })
  );

  const skinTone = reg(
    new THREE.MeshStandardMaterial({
      color: 0xdba987,
      metalness: 0.0,
      roughness: 0.72,
    })
  );

  const vestOrange = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      metalness: 0.0,
      roughness: 0.75,
    })
  );

  const shirtNavy = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1d4ed8,
      metalness: 0.0,
      roughness: 0.82,
    })
  );

  const shirtTeal = reg(
    new THREE.MeshStandardMaterial({
      color: 0x0f766e,
      metalness: 0.0,
      roughness: 0.82,
    })
  );

  const shirtWhite = reg(
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.0,
      roughness: 0.78,
    })
  );

  const pantsDark = reg(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.0,
      roughness: 0.88,
    })
  );

  const clipboardPaper = reg(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.0,
      roughness: 0.7,
    })
  );

  const ledGreen = reg(
    new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x10b981,
      emissiveIntensity: 0.8,
      roughness: 0.2,
    })
  );

  const ledRed = reg(
    new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xef4444,
      emissiveIntensity: 0.8,
      roughness: 0.2,
    })
  );

  const contactShadow = reg(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    })
  );

  return {
    steelDark,
    steelBrushed,
    machineBlue,
    machineTeal,
    safetyAmber,
    safetyHazard,
    wallPanel,
    wallTrim,
    teakWood,
    mahoganyWood,
    sawdust,
    fabricCream,
    fabricSlate,
    fabricTerracotta,
    fabricSage,
    foamBlock,
    cardboard,
    glassAC,
    rubberBlack,
    skinTone,
    vestOrange,
    shirtNavy,
    shirtTeal,
    shirtWhite,
    pantsDark,
    clipboardPaper,
    ledGreen,
    ledRed,
    contactShadow,
    dispose: () => {
      all.forEach((m) => m.dispose());
    },
  };
}
