import * as THREE from 'three';

export interface CorridorMaterials {
  asphalt: THREE.MeshStandardMaterial;
  serviceAsphalt: THREE.MeshStandardMaterial;
  concreteCurb: THREE.MeshStandardMaterial;
  steelGalv: THREE.MeshStandardMaterial;
  brushedAluminum: THREE.MeshStandardMaterial;
  darkSteel: THREE.MeshStandardMaterial;
  solarPanel: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshStandardMaterial;
  lateriteBrick: THREE.MeshStandardMaterial;
  timberWpc: THREE.MeshStandardMaterial;
  plazaStone: THREE.MeshStandardMaterial;
  gabionStone: THREE.MeshStandardMaterial;
  acousticGlass: THREE.MeshPhysicalMaterial;
  aviaryGlass: THREE.MeshPhysicalMaterial;
  water: THREE.MeshPhysicalMaterial;
  grassTerrain: THREE.MeshStandardMaterial;
  bioWallGreen: THREE.MeshStandardMaterial;
  streetLightBulb: THREE.MeshStandardMaterial;
  warmInteriorGlow: THREE.MeshStandardMaterial;
  hydroGrowGlow: THREE.MeshStandardMaterial;
  evCyanGlow: THREE.MeshStandardMaterial;
  headlightGlow: THREE.MeshStandardMaterial;
  taillightGlow: THREE.MeshStandardMaterial;
  ledBillboardMat: THREE.MeshStandardMaterial;
  ledBillboardCanvas: HTMLCanvasElement;
  ledBillboardTex: THREE.CanvasTexture;
  updateLedBillboard: (elapsed: number, nightFactor: number) => void;
  dispose: () => void;
}

function makeAsphaltTexture(anisotropy: number, lanes: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#2c313a';
  ctx.fillRect(0, 0, 512, 512);

  // Subtle asphalt grain
  for (let i = 0; i < 6500; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 38 + Math.floor(Math.random() * 26);
    ctx.fillStyle = `rgb(${v},${v + 2},${v + 5})`;
    ctx.fillRect(x, y, 2, 2);
  }

  // Outer yellow/white edge stripes
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(10, 0, 7, 512);
  ctx.fillRect(495, 0, 7, 512);

  // Dashed lane dividers
  ctx.fillStyle = '#f8fafc';
  for (let l = 1; l < lanes; l++) {
    const x = (512 / lanes) * l - 3;
    for (let y = 16; y < 512; y += 72) {
      ctx.fillRect(x, y, 6, 36);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

function makeSolarTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0f274c';
  ctx.fillRect(0, 0, 256, 256);

  // Cell grid
  ctx.strokeStyle = '#60a5fa';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 8; i++) {
    const p = i * 32;
    ctx.beginPath();
    ctx.moveTo(p, 0);
    ctx.lineTo(p, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, p);
    ctx.lineTo(256, p);
    ctx.stroke();
  }

  // Fine silver busbars
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 8; i < 256; i += 16) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

function makeTerracottaTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#b45335';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 16) {
    ctx.fillStyle = y % 32 === 0 ? '#9c4328' : '#c05e3e';
    ctx.fillRect(0, y, 256, 13);
    ctx.fillStyle = '#732e1a';
    ctx.fillRect(0, y + 13, 256, 3);
  }
  for (let x = 0; x < 256; x += 24) {
    ctx.fillStyle = 'rgba(70, 24, 12, 0.25)';
    ctx.fillRect(x, 0, 2, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = anisotropy;
  return tex;
}

function makePlazaStoneTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#d6d3cd';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#9ca3af';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  tex.anisotropy = anisotropy;
  return tex;
}

function makeGabionTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#64748b';
  ctx.fillRect(0, 0, 256, 256);

  for (let y = 0; y < 256; y += 14) {
    for (let x = 0; x < 256; x += 18) {
      const shade = 80 + Math.floor(Math.random() * 55);
      ctx.fillStyle = `rgb(${shade},${shade + 3},${shade + 6})`;
      ctx.fillRect(x + 1, y + 1, 15, 11);
    }
  }
  ctx.strokeStyle = 'rgba(203, 213, 225, 0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 256; i += 32) {
    ctx.strokeRect(i, 0, 32, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.anisotropy = anisotropy;
  return tex;
}

function makeBioWallTexture(anisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#1f512e';
  ctx.fillRect(0, 0, 256, 256);

  const greens = ['#2f7d41', '#3b944f', '#1c5c2d', '#4ead5b', '#226934'];
  for (let i = 0; i < 1200; i++) {
    ctx.fillStyle = greens[i % greens.length];
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    ctx.beginPath();
    ctx.arc(x, y, 3 + Math.random() * 5, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 2);
  tex.anisotropy = anisotropy;
  return tex;
}

export function createCorridorMaterials(
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
): CorridorMaterials {
  const anisotropy = Math.min(renderer.capabilities.getMaxAnisotropy(), 8);

  const mainRoadTex = makeAsphaltTexture(anisotropy, 3);
  mainRoadTex.repeat.set(1, 36);
  const serviceRoadTex = makeAsphaltTexture(anisotropy, 2);
  serviceRoadTex.repeat.set(1, 36);

  const solarTex = makeSolarTexture(anisotropy);
  solarTex.repeat.set(2, 2);

  const terracottaTex = makeTerracottaTexture(anisotropy);
  const plazaTex = makePlazaStoneTexture(anisotropy);
  const gabionTex = makeGabionTexture(anisotropy);
  const bioWallTex = makeBioWallTexture(anisotropy);

  const ledBillboardCanvas = document.createElement('canvas');
  ledBillboardCanvas.width = 512;
  ledBillboardCanvas.height = 256;
  const ledCtx = ledBillboardCanvas.getContext('2d')!;
  const ledBillboardTex = new THREE.CanvasTexture(ledBillboardCanvas);
  ledBillboardTex.colorSpace = THREE.SRGBColorSpace;
  ledBillboardTex.anisotropy = anisotropy;

  const asphalt = new THREE.MeshStandardMaterial({
    map: mainRoadTex,
    roughness: 0.85,
    metalness: 0.05,
  });

  const serviceAsphalt = new THREE.MeshStandardMaterial({
    map: serviceRoadTex,
    roughness: 0.88,
    metalness: 0.04,
  });

  const concreteCurb = new THREE.MeshStandardMaterial({
    color: 0xb6bec8,
    roughness: 0.82,
    metalness: 0.05,
  });

  const steelGalv = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    roughness: 0.32,
    metalness: 0.85,
  });

  const brushedAluminum = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.25,
    metalness: 0.9,
  });

  const darkSteel = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.45,
    metalness: 0.75,
  });

  const solarPanel = new THREE.MeshStandardMaterial({
    map: solarTex,
    color: 0xffffff,
    roughness: 0.18,
    metalness: 0.72,
  });

  const terracotta = new THREE.MeshStandardMaterial({
    map: terracottaTex,
    roughness: 0.76,
    metalness: 0.05,
  });

  const lateriteBrick = new THREE.MeshStandardMaterial({
    color: 0x9f4a32,
    roughness: 0.84,
    metalness: 0.04,
  });

  const timberWpc = new THREE.MeshStandardMaterial({
    color: 0x8f5d38,
    roughness: 0.72,
    metalness: 0.05,
  });

  const plazaStone = new THREE.MeshStandardMaterial({
    map: plazaTex,
    roughness: 0.78,
    metalness: 0.05,
  });

  const gabionStone = new THREE.MeshStandardMaterial({
    map: gabionTex,
    roughness: 0.9,
    metalness: 0.08,
  });

  const acousticGlass = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    roughness: 0.08,
    metalness: 0.1,
    transparent: true,
    opacity: isSoftwareGl ? 0.42 : 0.36,
    transmission: isSoftwareGl ? 0 : 0.65,
    ior: 1.5,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const aviaryGlass = new THREE.MeshPhysicalMaterial({
    color: 0xd1fae5,
    roughness: 0.1,
    metalness: 0.08,
    transparent: true,
    opacity: isSoftwareGl ? 0.38 : 0.32,
    transmission: isSoftwareGl ? 0 : 0.72,
    ior: 1.48,
    clearcoat: 1.0,
    depthWrite: false,
  });

  const water = new THREE.MeshPhysicalMaterial({
    color: 0x1d6f8a,
    roughness: 0.12,
    metalness: 0.18,
    clearcoat: 0.9,
    clearcoatRoughness: 0.1,
  });

  const grassTerrain = new THREE.MeshStandardMaterial({
    color: 0x4b7f42,
    roughness: 0.92,
    metalness: 0.02,
  });

  const bioWallGreen = new THREE.MeshStandardMaterial({
    map: bioWallTex,
    roughness: 0.88,
    metalness: 0.02,
  });

  const streetLightBulb = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: new THREE.Color(0xfbbf24),
    emissiveIntensity: 0.25,
    roughness: 0.3,
  });

  const warmInteriorGlow = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: new THREE.Color(0xf59e0b),
    emissiveIntensity: 0.3,
    roughness: 0.4,
  });

  const hydroGrowGlow = new THREE.MeshStandardMaterial({
    color: 0xe9d5ff,
    emissive: new THREE.Color(0xa855f7),
    emissiveIntensity: 0.65,
    roughness: 0.3,
  });

  const evCyanGlow = new THREE.MeshStandardMaterial({
    color: 0x67e8f9,
    emissive: new THREE.Color(0x06b6d4),
    emissiveIntensity: 0.85,
    roughness: 0.25,
  });

  const headlightGlow = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: new THREE.Color(0xfef9c3),
    emissiveIntensity: 0.6,
  });

  const taillightGlow = new THREE.MeshStandardMaterial({
    color: 0xef4444,
    emissive: new THREE.Color(0xdc2626),
    emissiveIntensity: 0.8,
  });

  const ledBillboardMat = new THREE.MeshStandardMaterial({
    map: ledBillboardTex,
    emissiveMap: ledBillboardTex,
    emissive: new THREE.Color(0xffffff),
    emissiveIntensity: 0.85,
    roughness: 0.35,
  });

  let lastDrawTime = -1;
  const updateLedBillboard = (elapsed: number, nightFactor: number) => {
    if (elapsed - lastDrawTime < 0.08 && lastDrawTime >= 0) return;
    lastDrawTime = elapsed;

    const w = 512;
    const h = 256;
    const grad = ledCtx.createLinearGradient(0, 0, w, h);
    const shift = (Math.sin(elapsed * 0.7) + 1) * 0.5;
    grad.addColorStop(0, '#042f2e');
    grad.addColorStop(0.5, shift > 0.5 ? '#065f46' : '#0369a1');
    grad.addColorStop(1, '#1e1b4b');
    ledCtx.fillStyle = grad;
    ledCtx.fillRect(0, 0, w, h);

    // Animated radial botanical spectrum rings
    for (let i = 0; i < 12; i++) {
      const r = ((elapsed * 45 + i * 24) % 220) + 10;
      ledCtx.strokeStyle = `hsla(${(i * 28 + elapsed * 40) % 360}, 85%, 62%, 0.45)`;
      ledCtx.lineWidth = 4;
      ledCtx.beginPath();
      ledCtx.arc(110, 128, r * 0.45, 0, Math.PI * 2);
      ledCtx.stroke();
    }

    // Wildlife & Eco-Smart headline
    ledCtx.fillStyle = '#ecfdf5';
    ledCtx.font = '700 28px sans-serif';
    ledCtx.fillText('ODISHA ECO-SMART CORRIDOR', 195, 94);
    ledCtx.fillStyle = '#34d399';
    ledCtx.font = '600 20px sans-serif';
    ledCtx.fillText('NANDANKANAN BIO-WALL · NH-16', 195, 134);
    ledCtx.fillStyle = '#fbbf24';
    ledCtx.font = '600 18px monospace';
    ledCtx.fillText('14.8 MWp SOLAR · WIND ZONE V', 195, 174);

    ledBillboardTex.needsUpdate = true;
    ledBillboardMat.emissiveIntensity = 0.75 + nightFactor * 0.85;
  };

  updateLedBillboard(0, 0);

  const allMaterials = [
    asphalt,
    serviceAsphalt,
    concreteCurb,
    steelGalv,
    brushedAluminum,
    darkSteel,
    solarPanel,
    terracotta,
    lateriteBrick,
    timberWpc,
    plazaStone,
    gabionStone,
    acousticGlass,
    aviaryGlass,
    water,
    grassTerrain,
    bioWallGreen,
    streetLightBulb,
    warmInteriorGlow,
    hydroGrowGlow,
    evCyanGlow,
    headlightGlow,
    taillightGlow,
    ledBillboardMat,
  ];
  const allTextures = [
    mainRoadTex,
    serviceRoadTex,
    solarTex,
    terracottaTex,
    plazaTex,
    gabionTex,
    bioWallTex,
    ledBillboardTex,
  ];

  return {
    asphalt,
    serviceAsphalt,
    concreteCurb,
    steelGalv,
    brushedAluminum,
    darkSteel,
    solarPanel,
    terracotta,
    lateriteBrick,
    timberWpc,
    plazaStone,
    gabionStone,
    acousticGlass,
    aviaryGlass,
    water,
    grassTerrain,
    bioWallGreen,
    streetLightBulb,
    warmInteriorGlow,
    hydroGrowGlow,
    evCyanGlow,
    headlightGlow,
    taillightGlow,
    ledBillboardMat,
    ledBillboardCanvas,
    ledBillboardTex,
    updateLedBillboard,
    dispose: () => {
      allMaterials.forEach((m) => m.dispose());
      allTextures.forEach((t) => t.dispose());
    },
  };
}
