import { CORRIDOR_OVERVIEW, CORRIDOR_ZONES } from '../data/corridorData.ts';

export function buildStandaloneCorridorHtml(): string {
  const zonesJson = JSON.stringify(CORRIDOR_ZONES);
  const overviewJson = JSON.stringify(CORRIDOR_OVERVIEW);

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>NH-16 Twin-City Eco-Smart Corridor — 3D Digital Twin</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;600&family=Outfit:wght@600;700&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; overflow: hidden; background: #0c121e; color: #f8fafc; font-family: 'Plus Jakarta Sans', system-ui, sans-serif; }
    #viewport { position: fixed; inset: 0; }
    .topbar {
      position: fixed; top: 16px; left: 20px; right: 20px; z-index: 20;
      display: flex; align-items: center; justify-content: space-between; gap: 16px;
      padding: 10px 18px; border-radius: 12px;
      background: rgba(12, 18, 30, 0.88); border: 1px solid rgba(255,255,255,0.12);
      pointer-events: auto;
    }
    .brand { font-family: 'Outfit', sans-serif; font-weight: 700; font-size: 16px; letter-spacing: -0.01em; white-space: nowrap; }
    .sub { font-size: 12px; color: #94a3b8; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .attr { font-size: 12px; font-weight: 600; color: #f59e0b; white-space: nowrap; }
    .cyclone-banner {
      position: fixed; top: 72px; left: 50%; transform: translateX(-50%); z-index: 25;
      padding: 8px 18px; border-radius: 8px; background: rgba(153, 27, 27, 0.94);
      border: 1px solid rgba(248, 113, 113, 0.5); font-size: 12px; font-weight: 600;
      display: none; white-space: nowrap;
    }
    .cyclone-banner.active { display: block; }
    .zone-card {
      position: fixed; top: 76px; right: 20px; width: min(375px, 90vw); max-height: calc(100vh - 190px); overflow-y: auto; z-index: 22;
      padding: 18px; border-radius: 14px; background: rgba(12, 18, 30, 0.92);
      border: 1px solid rgba(255,255,255,0.14); display: none;
    }
    .zone-card.active { display: block; }
    .zone-kicker { font-size: 11px; color: #f59e0b; font-weight: 600; margin-bottom: 4px; }
    .zone-title { font-family: 'Outfit', sans-serif; font-size: 19px; font-weight: 700; line-height: 1.2; margin-bottom: 4px; }
    .zone-loc { font-size: 12px; color: #94a3b8; margin-bottom: 8px; }
    .zone-story { font-size: 12px; font-weight: 600; color: #7dd3fc; margin-bottom: 6px; }
    .zone-desc { font-size: 12.5px; line-height: 1.55; color: #cbd5e1; margin-bottom: 12px; }
    .zone-specs { list-style: none; margin-bottom: 14px; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 10px; }
    .zone-specs li { font-size: 12px; color: #e2e8f0; padding: 3px 0; }
    .zone-metrics { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 10px; }
    .metric-label { font-size: 10px; color: #94a3b8; }
    .metric-val { font-family: 'JetBrains Mono', monospace; font-size: 13px; font-weight: 600; color: #f8fafc; margin-top: 2px; }
    .close-btn { position: absolute; top: 12px; right: 12px; background: rgba(255,255,255,0.08); color: #e2e8f0; border: none; border-radius: 6px; padding: 4px 9px; cursor: pointer; font-size: 12px; }
    .dock-wrap {
      position: fixed; bottom: 18px; left: 50%; transform: translateX(-50%); z-index: 25;
      width: min(980px, 94vw); display: flex; flex-direction: column; align-items: center;
      transition: transform 0.25s ease;
    }
    .dock-wrap.collapsed { transform: translate(-50%, calc(100% - 34px)); }
    .dock-toggle {
      background: rgba(12, 18, 30, 0.92); color: #cbd5e1; border: 1px solid rgba(255,255,255,0.14);
      border-bottom: none; border-radius: 8px 8px 0 0; padding: 5px 14px; font-size: 11px; font-weight: 600; cursor: pointer;
    }
    .dock {
      width: 100%; padding: 10px 14px; border-radius: 14px;
      background: rgba(12, 18, 30, 0.9); border: 1px solid rgba(255,255,255,0.14);
      display: flex; flex-direction: column; gap: 8px;
    }
    .zone-strip { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 4px; }
    .controls-row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 8px; }
    .btn {
      background: rgba(255,255,255,0.07); color: #e2e8f0; border: 1px solid rgba(255,255,255,0.12);
      border-radius: 8px; padding: 7px 12px; font-size: 12px; font-weight: 600; cursor: pointer; white-space: nowrap;
    }
    .btn:hover { background: rgba(255,255,255,0.14); }
    .btn.active { background: #f59e0b; color: #0c121e; border-color: #f59e0b; }
    .btn.danger { background: #dc2626; color: #fff; border-color: #ef4444; }
    .kpi-inline { font-family: 'JetBrains Mono', monospace; font-size: 11px; color: #94a3b8; }
  </style>
  <script type="importmap">
    {
      "imports": {
        "three": "https://unpkg.com/three@0.174.0/build/three.module.js",
        "three/addons/": "https://unpkg.com/three@0.174.0/examples/jsm/"
      }
    }
  </script>
</head>
<body>
  <div id="viewport"></div>

  <header class="topbar">
    <div>
      <div class="brand">NH-16 Twin-City Eco-Smart Corridor</div>
      <div class="sub">Cuttack-Gopalpur to Khandagiri-Bhubaneswar · 35 km MoRTH / NHAI Pilot Twin</div>
    </div>
    <div class="attr">Powered by Vasuki-Indicus-AI</div>
  </header>

  <div id="cycloneBanner" class="cyclone-banner">
    WIND ZONE V CYCLONE SAFETY MODE ACTIVE (200 km/h) — MEDIAN SOLAR CANOPIES FOLDED TO 0° AERODYNAMIC LOCK
  </div>

  <aside id="zoneCard" class="zone-card">
    <button id="closeCardBtn" class="close-btn">Close</button>
    <div id="zcKicker" class="zone-kicker"></div>
    <h2 id="zcTitle" class="zone-title"></h2>
    <div id="zcLoc" class="zone-loc"></div>
    <div id="zcStory" class="zone-story"></div>
    <p id="zcDesc" class="zone-desc"></p>
    <ul id="zcSpecs" class="zone-specs"></ul>
    <div class="zone-metrics">
      <div><div class="metric-label">CAPEX</div><div id="zcCapex" class="metric-val"></div></div>
      <div><div class="metric-label">Revenue / Yr</div><div id="zcRev" class="metric-val"></div></div>
      <div><div class="metric-label">Payback</div><div id="zcPayback" class="metric-val"></div></div>
    </div>
  </aside>

  <div id="dockWrap" class="dock-wrap">
    <button id="dockToggleBtn" class="dock-toggle">Hide Controls</button>
    <div class="dock">
      <div id="zoneStrip" class="zone-strip"></div>
      <div class="controls-row">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button id="overviewBtn" class="btn">Corridor Overview</button>
          <button id="tourBtn" class="btn">Auto-Drive Tour</button>
          <button id="lightingBtn" class="btn">Night Lighting</button>
          <button id="cycloneBtn" class="btn">Cyclone Mode: 200 km/h</button>
          <button id="wireframeBtn" class="btn">CAD Wireframe</button>
          <button id="explodeBtn" class="btn">Exploded View</button>
        </div>
        <div class="kpi-inline">CAPEX ₹118.45 Cr · Revenue ₹34.20 Cr/yr · EBITDA ₹21.90 Cr/yr</div>
      </div>
    </div>
  </div>

  <script type="module">
    import * as THREE from 'three';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
    import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

    const OVERVIEW = ${overviewJson};
    const ZONES = ${zonesJson};

    const container = document.getElementById('viewport');
    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(window.innerWidth, window.innerHeight);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const skyDay = new THREE.Color(0xcfe4f2);
    const skyNight = new THREE.Color(0x0b1324);
    const skyCyclone = new THREE.Color(0x526273);
    scene.background = skyDay.clone();
    const fog = new THREE.FogExp2(0xcfe4f2, 0.0021);
    scene.fog = fog;

    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.5, 950);
    camera.position.set(-72, 62, 165);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.minDistance = 12;
    controls.maxDistance = 320;
    controls.target.set(6, 4, 24);

    const hemi = new THREE.HemisphereLight(0x9bd0f5, 0x4d6b3c, 0.75);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff4dc, 2.2);
    sun.position.set(110, 140, 80);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -175; sun.shadow.camera.right = 175;
    sun.shadow.camera.top = 175; sun.shadow.camera.bottom = -175;
    sun.shadow.camera.far = 420;
    scene.add(sun);

    // Terrain & 6-Lane NH-16 Highway
    const grass = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), new THREE.MeshStandardMaterial({ color: 0x4b7f42, roughness: 0.92 }));
    grass.rotation.x = -Math.PI / 2;
    grass.position.y = -0.08;
    grass.receiveShadow = true;
    scene.add(grass);

    const roadMat = new THREE.MeshStandardMaterial({ color: 0x2c313a, roughness: 0.85 });
    const curbMat = new THREE.MeshStandardMaterial({ color: 0xb6bec8, roughness: 0.82 });
    const steelMat = new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.3, metalness: 0.85 });
    const solarMat = new THREE.MeshStandardMaterial({ color: 0x102f5c, roughness: 0.2, metalness: 0.7 });
    const glassMat = new THREE.MeshPhysicalMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.4, roughness: 0.08, clearcoat: 1, depthWrite: false });
    const terracottaMat = new THREE.MeshStandardMaterial({ color: 0xb45335, roughness: 0.78 });
    const lateriteMat = new THREE.MeshStandardMaterial({ color: 0x9f4a32, roughness: 0.85 });
    const warmGlowMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf59e0b, emissiveIntensity: 0.35 });
    const cyanGlowMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.8 });
    const bulbMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xfbbf24, emissiveIntensity: 0.25 });
    const waterMat = new THREE.MeshPhysicalMaterial({ color: 0x1d6f8a, roughness: 0.12, metalness: 0.2, clearcoat: 0.9 });

    [[-7.8, 44, 352], [7.8, 44, 352], [-7.8, -261, 158], [7.8, -261, 158]].forEach(([x, z, len]) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.16, len), roadMat);
      m.position.set(x, 0.02, z); m.receiveShadow = true; scene.add(m);
    });
    [-21, 21].forEach((x) => {
      const sr = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.16, 350), roadMat);
      sr.position.set(x, 0.02, 45); sr.receiveShadow = true; scene.add(sr);
    });

    // Median Solar Canopies (Cyclone Mode Foldable)
    const solarWings = [];
    for (let z = -120; z <= 192; z += 16) {
      if (Math.abs(z - 82) < 9) continue;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 6.2, 10), steelMat);
      pole.position.set(0, 3.1, z); pole.castShadow = true; scene.add(pole);
      const pivot = new THREE.Group();
      pivot.position.set(0, 6.3, z); pivot.rotation.z = 0.28;
      const panel = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.14, 9.6), solarMat);
      panel.castShadow = true; pivot.add(panel);
      scene.add(pivot); solarWings.push(pivot);
    }

    // Vehicle-Draft Vertical-Axis Wind Turbines (VAWT) along Median Spine
    const vawtRotors = [];
    const vawtBladeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.55 });
    for (let z = -112; z <= 184; z += 32) {
      if (Math.abs(z - 82) < 12) continue;
      const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 4.6, 8), curbMat);
      mast.position.set(0, 2.3, z + 8); scene.add(mast);
      const rotor = new THREE.Group();
      rotor.position.set(0, 4.9, z + 8);
      for (let b = 0; b < 3; b++) {
        const bp = new THREE.Group();
        bp.rotation.y = (b / 3) * Math.PI * 2;
        const foil = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 0.42), vawtBladeMat);
        foil.position.set(0.75, 0, 0); foil.rotation.y = 0.25;
        bp.add(foil); rotor.add(bp);
      }
      scene.add(rotor); vawtRotors.push(rotor);
    }

    // Streetlights
    for (let z = -124; z <= 200; z += 24) {
      [-15.2, 15.2].forEach((lx) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 7.6, 8), steelMat);
        post.position.set(lx, 3.8, z); scene.add(post);
        const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.12, 0.32), bulbMat);
        bulb.position.set(lx + (lx < 0 ? 1.4 : -1.4), 7.5, z); scene.add(bulb);
      });
    }

    // 11 Zone Landmarks & Turntable/Birds/Floating Solar
    let turntable = null;
    let medicalDrone = null;
    const droneRotors = [];
    const birds = [];
    const floats = [];
    const clickables = [];

    ZONES.forEach((zone) => {
      const [wx, , wz] = zone.worldPos;
      const g = new THREE.Group();
      g.position.set(wx, 0, wz);

      if (zone.id === 'zone-1') {
        const roof = new THREE.Mesh(new THREE.BoxGeometry(20, 0.25, 24), solarMat);
        roof.position.set(0, 6.2, 0); roof.rotation.z = -0.14; g.add(roof);
        const cafe = new THREE.Mesh(new THREE.BoxGeometry(11, 3.8, 14), glassMat);
        cafe.position.set(-2, 2.0, 0); g.add(cafe);

        // Kalinga Solar Welcome Arch spanning NH-16 + Piezoelectric Toll Strips
        const arch = new THREE.Group();
        arch.position.set(-wx, 0, 148 - wz);
        [-16.2, 16.2].forEach((ax) => {
          const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 9.6, 3.4), lateriteMat);
          base.position.set(ax, 4.8, 0); arch.add(base);
          const crown = new THREE.Mesh(new THREE.ConeGeometry(2.8, 3.2, 4), terracottaMat);
          crown.position.set(ax, 11.2, 0); crown.rotation.y = Math.PI / 4; arch.add(crown);
        });
        const span = new THREE.Mesh(new THREE.BoxGeometry(34, 1.4, 3.2), steelMat);
        span.position.set(0, 9.8, 0); arch.add(span);
        const archSolar = new THREE.Mesh(new THREE.BoxGeometry(32, 0.2, 3.8), solarMat);
        archSolar.position.set(0, 10.65, 0); archSolar.rotation.x = 0.2; arch.add(archSolar);
        [-12, -9, -6].forEach((pz) => [-7.8, 7.8].forEach((lx) => {
          const piezo = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.04, 0.55), cyanGlowMat);
          piezo.position.set(lx, 0.12, pz); arch.add(piezo);
        }));
        g.add(arch);
      } else if (zone.id === 'zone-2') {
        const dome = new THREE.Mesh(new THREE.SphereGeometry(10.5, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.5), glassMat);
        dome.position.y = 0.3; g.add(dome);
        for (let b = 0; b < 5; b++) {
          const bird = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.7, 5), new THREE.MeshStandardMaterial({ color: 0xf59e0b }));
          g.add(bird); birds.push({ mesh: bird, base: [wx, wz], phase: b * 1.2 });
        }
      } else if (zone.id === 'zone-3') {
        const fob = new THREE.Mesh(new THREE.BoxGeometry(40, 0.5, 3.8), curbMat);
        fob.position.set(-25, 7.2, 0); g.add(fob);
        const pod = new THREE.Mesh(new THREE.BoxGeometry(12, 3.4, 16), glassMat);
        pod.position.set(5, 1.7, 0); g.add(pod);
      } else if (zone.id === 'zone-4') {
        const wall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 9.2, 48), new THREE.MeshStandardMaterial({ color: 0x1e5e32 }));
        wall.position.set(0, 4.6, 0); g.add(wall);
        [-14, 0, 14].forEach((sz) => {
          const scr = new THREE.Mesh(new THREE.BoxGeometry(0.4, 4.4, 9.5), new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.9 }));
          scr.position.set(1.4, 4.8, sz); g.add(scr);
        });
      } else if (zone.id === 'zone-5') {
        [-5, 5].forEach((px) => [-5, 5].forEach((pz) => {
          const c = new THREE.Mesh(new THREE.CylinderGeometry(4, 3.6, 0.3, 6), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
          c.position.set(px, 3.8, pz); g.add(c);
        }));
        // Autonomous Medical Drone Vertiport Pad
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.5, 20), steelMat);
        pad.position.set(8.5, 0.35, -8.5); g.add(pad);
        const padRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.12, 8, 28), cyanGlowMat);
        padRing.rotation.x = Math.PI / 2; padRing.position.set(8.5, 0.64, -8.5); g.add(padRing);

        // Medical Drone Shuttle (Zone 1 <-> Zone 5)
        medicalDrone = new THREE.Group();
        const body = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 1.8), new THREE.MeshStandardMaterial({ color: 0xf8fafc }));
        const cargo = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.35, 0.9), new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 0.6 }));
        cargo.position.y = -0.35;
        medicalDrone.add(body, cargo);
        [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([rx, rz]) => {
          const rotor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.04, 0.12), cyanGlowMat);
          rotor.position.set(rx, 0.25, rz); medicalDrone.add(rotor); droneRotors.push(rotor);
        });
        scene.add(medicalDrone);
      } else if (zone.id === 'zone-6') {
        const drum = new THREE.Mesh(new THREE.CylinderGeometry(10.5, 10.5, 10.2, 32, 1, true), glassMat);
        drum.position.y = 5.2; g.add(drum);
        const roof = new THREE.Mesh(new THREE.CylinderGeometry(11.2, 11.2, 0.8, 32), steelMat);
        roof.position.y = 10.6; g.add(roof);
        turntable = new THREE.Group();
        const car = new THREE.Mesh(new THREE.BoxGeometry(6.4, 1.3, 2.6), new THREE.MeshPhysicalMaterial({ color: 0xdc2626, metalness: 0.8, roughness: 0.2 }));
        car.position.y = 1.2; turntable.add(car); g.add(turntable);
      } else if (zone.id === 'zone-7') {
        const dhaba = new THREE.Mesh(new THREE.ConeGeometry(8, 2.8, 4), terracottaMat);
        dhaba.position.set(0, 4.4, 6); dhaba.rotation.y = Math.PI / 4; g.add(dhaba);
        const hydro = new THREE.Mesh(new THREE.BoxGeometry(12, 5.4, 10), glassMat);
        hydro.position.set(0, 2.7, -5.5); g.add(hydro);
      } else if (zone.id === 'zone-8') {
        for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
          const roof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.2, 4.0), solarMat);
          roof.position.set(-7 + c * 6.8, 2.7, -12 + r * 8); g.add(roof);
          const stall = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.3, 3.0), warmGlowMat);
          stall.position.set(-7 + c * 6.8, 1.2, -12 + r * 8); g.add(stall);
        }
      } else if (zone.id === 'zone-9') {
        [-6, 4].forEach((px) => [-8, 0, 8].forEach((pz) => {
          const base = new THREE.Mesh(new THREE.BoxGeometry(6.6, 3.2, 5.4), new THREE.MeshStandardMaterial({ color: 0x9f4a32 }));
          base.position.set(px, 1.6, pz); g.add(base);
          const roof = new THREE.Mesh(new THREE.ConeGeometry(5.5, 2.4, 4), terracottaMat);
          roof.position.set(px, 4.4, pz); roof.rotation.y = Math.PI / 4; g.add(roof);
        }));
      } else if (zone.id === 'zone-10') {
        const canal = new THREE.Mesh(new THREE.PlaneGeometry(110, 20), waterMat);
        canal.rotation.x = -Math.PI / 2; canal.position.set(-6, 0.04, 0); g.add(canal);
        for (let c = 0; c < 8; c++) {
          const fp = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.25, 5.2), solarMat);
          fp.position.set(10 - c * 6.2, 0.3, 0); fp.rotation.x = 0.22; g.add(fp);
          floats.push({ mesh: fp, phase: c * 0.6 });
        }
      } else if (zone.id === 'zone-11') {
        const river = new THREE.Mesh(new THREE.PlaneGeometry(500, 50), waterMat);
        river.rotation.x = -Math.PI / 2; river.position.set(20, 0.02, 0); g.add(river);
        [-7.8, 7.8].forEach((bx) => {
          const br = new THREE.Mesh(new THREE.BoxGeometry(12, 1.4, 52), curbMat);
          br.position.set(bx + 20, 1.2, 0); g.add(br);
        });
      }

      const hitbox = new THREE.Mesh(new THREE.BoxGeometry(28, 14, 28), new THREE.MeshBasicMaterial({ visible: false }));
      hitbox.position.y = 7; hitbox.userData.zoneId = zone.id; g.add(hitbox);
      clickables.push(hitbox);
      scene.add(g);
    });

    // Moving Traffic
    const cars = [];
    const laneXs = [-11.4, -7.8, -4.2, 4.2, 7.8, 11.4];
    for (let i = 0; i < 24; i++) {
      const lx = laneXs[i % laneXs.length];
      const dir = lx < 0 ? 1 : -1;
      const car = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.0, 4.4), new THREE.MeshStandardMaterial({ color: i % 5 === 0 ? 0x0284c7 : 0xf8fafc }));
      const z = -200 + ((i * 17) % 390);
      car.position.set(lx, 0.65, z); scene.add(car);
      cars.push({ mesh: car, dir, speed: 15 + (i % 4) * 4, z });
    }

    // HUD Wiring
    let activeZone = null;
    let isNight = false;
    let isCyclone = false;
    let isWireframe = false;
    let isExploded = false;
    let isTour = false;
    let tourT = 0;
    let goalPos = null;
    let goalTarget = null;
    let nightMix = 0;
    let cycloneMix = 0;
    let explodeMix = 0;

    const wfMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true });
    const meshRecs = [];
    const explodeRecs = [];
    scene.traverse((obj) => {
      if (obj.isMesh && obj.material && obj.material.visible !== false) {
        meshRecs.push({ mesh: obj, orig: obj.material });
        if (obj.position.y >= 2.5 && obj.geometry && !(obj.geometry.type === 'PlaneGeometry')) {
          explodeRecs.push({ obj, baseY: obj.position.y, offsetY: 4.0 });
        }
      }
    });
    solarWings.forEach((w) => explodeRecs.push({ obj: w, baseY: w.position.y, offsetY: 3.2 }));

    const tourCurve = new THREE.CatmullRomCurve3(ZONES.map((z) => new THREE.Vector3(...z.cameraPos)));
    const lookCurve = new THREE.CatmullRomCurve3(ZONES.map((z) => new THREE.Vector3(...z.cameraTarget)));

    const zoneStrip = document.getElementById('zoneStrip');
    const zoneCard = document.getElementById('zoneCard');
    const selectZone = (z) => {
      activeZone = z;
      isTour = false;
      document.getElementById('tourBtn').classList.remove('active');
      goalPos = new THREE.Vector3(...z.cameraPos);
      goalTarget = new THREE.Vector3(...z.cameraTarget);
      document.getElementById('zcKicker').textContent = 'ZONE ' + z.index + ' · ' + z.category;
      document.getElementById('zcTitle').textContent = z.name;
      document.getElementById('zcLoc').textContent = z.locationContext;
      document.getElementById('zcStory').textContent = z.storyTitle || '';
      document.getElementById('zcDesc').textContent = z.engineeringEssay || z.summary;
      document.getElementById('zcSpecs').innerHTML = z.specs.map((s) => '<li>• ' + s + '</li>').join('');
      document.getElementById('zcCapex').textContent = '₹' + z.capexCr.toFixed(2) + ' Cr';
      document.getElementById('zcRev').textContent = '₹' + z.annualRevenueCr.toFixed(2) + ' Cr';
      document.getElementById('zcPayback').textContent = z.paybackYears.toFixed(1) + ' yrs';
      zoneCard.classList.add('active');
      Array.from(zoneStrip.children).forEach((el, idx) => el.classList.toggle('active', ZONES[idx].id === z.id));
    };

    ZONES.forEach((z) => {
      const btn = document.createElement('button');
      btn.className = 'btn';
      btn.textContent = z.index + '. ' + z.shortName;
      btn.onclick = () => selectZone(z);
      zoneStrip.appendChild(btn);
    });

    document.getElementById('closeCardBtn').onclick = () => zoneCard.classList.remove('active');
    document.getElementById('overviewBtn').onclick = () => {
      isTour = false; document.getElementById('tourBtn').classList.remove('active');
      goalPos = new THREE.Vector3(-72, 62, 165); goalTarget = new THREE.Vector3(6, 4, 24);
      zoneCard.classList.remove('active');
    };
    document.getElementById('tourBtn').onclick = (e) => {
      isTour = !isTour;
      e.currentTarget.classList.toggle('active', isTour);
      if (isTour) { goalPos = null; goalTarget = null; }
    };
    document.getElementById('lightingBtn').onclick = (e) => {
      isNight = !isNight;
      e.currentTarget.classList.toggle('active', isNight);
      e.currentTarget.textContent = isNight ? 'Daylight Mode' : 'Night Lighting';
    };
    document.getElementById('cycloneBtn').onclick = (e) => {
      isCyclone = !isCyclone;
      e.currentTarget.classList.toggle('danger', isCyclone);
      document.getElementById('cycloneBanner').classList.toggle('active', isCyclone);
    };
    document.getElementById('wireframeBtn').onclick = (e) => {
      isWireframe = !isWireframe;
      e.currentTarget.classList.toggle('active', isWireframe);
      meshRecs.forEach((r) => { r.mesh.material = isWireframe ? wfMat : r.orig; });
    };
    document.getElementById('explodeBtn').onclick = (e) => {
      isExploded = !isExploded;
      e.currentTarget.classList.toggle('active', isExploded);
    };
    document.getElementById('dockToggleBtn').onclick = (e) => {
      const wrap = document.getElementById('dockWrap');
      const collapsed = wrap.classList.toggle('collapsed');
      e.currentTarget.textContent = collapsed ? 'Show Controls' : 'Hide Controls';
    };

    controls.addEventListener('start', () => {
      goalPos = null; goalTarget = null;
      if (isTour) { isTour = false; document.getElementById('tourBtn').classList.remove('active'); }
    });

    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    renderer.domElement.addEventListener('click', (e) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const hits = raycaster.intersectObjects(clickables, false);
      if (hits.length > 0) {
        const z = ZONES.find((item) => item.id === hits[0].object.userData.zoneId);
        if (z) selectZone(z);
      }
    });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const clock = new THREE.Clock();
    const _sky = new THREE.Color();
    const _vA = new THREE.Vector3();
    const _vB = new THREE.Vector3();

    function animate() {
      requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.08);
      const t = clock.getElapsedTime();

      nightMix = THREE.MathUtils.damp(nightMix, isNight ? 1 : 0, 3.2, dt);
      cycloneMix = THREE.MathUtils.damp(cycloneMix, isCyclone ? 1 : 0, 3.8, dt);
      explodeMix = THREE.MathUtils.damp(explodeMix, isExploded ? 1 : 0, 4.2, dt);

      if (isWireframe) {
        _sky.setHex(0x061024);
      } else {
        _sky.copy(skyDay).lerp(skyNight, nightMix);
        if (cycloneMix > 0.01) _sky.lerp(skyCyclone, cycloneMix * 0.55);
      }
      scene.background.copy(_sky); fog.color.copy(_sky);
      explodeRecs.forEach((r) => { r.obj.position.y = r.baseY + r.offsetY * explodeMix; });
      sun.intensity = THREE.MathUtils.lerp(2.2, 0.45, nightMix);
      bulbMat.emissiveIntensity = 0.25 + nightMix * 2.2;
      warmGlowMat.emissiveIntensity = 0.35 + nightMix * 1.4;

      const tilt = THREE.MathUtils.lerp(0.28, 0, cycloneMix);
      solarWings.forEach((w) => { w.rotation.z = tilt; });

      const vawtSpin = THREE.MathUtils.lerp(4.6, 0.15, cycloneMix);
      vawtRotors.forEach((r) => { r.rotation.y += dt * vawtSpin; });

      if (turntable) turntable.rotation.y += dt * 0.55;
      if (medicalDrone) {
        const pingPong = (Math.sin(t * 0.28) + 1) * 0.5;
        medicalDrone.position.set(
          THREE.MathUtils.lerp(-24, 46.5, pingPong),
          2.0 + Math.sin(pingPong * Math.PI) * 16.5,
          THREE.MathUtils.lerp(128, 31.5, pingPong)
        );
        medicalDrone.rotation.y = Math.atan2(46.5 - (-24), 31.5 - 128);
        droneRotors.forEach((r) => { r.rotation.y += dt * 24; });
      }
      birds.forEach((b) => {
        const a = t * 1.3 + b.phase;
        b.mesh.position.set(Math.cos(a) * 4.5, 4.2 + Math.sin(a * 2) * 1.2, Math.sin(a) * 4.5);
      });
      floats.forEach((f) => { f.mesh.position.y = 0.3 + Math.sin(t * 2 + f.phase) * (0.06 + cycloneMix * 0.14); });
      cars.forEach((c) => {
        c.z += c.dir * c.speed * dt;
        if (c.z > 200) c.z = -220;
        if (c.z < -220) c.z = 200;
        c.mesh.position.z = c.z;
      });

      if (isTour) {
        tourT = (tourT + dt * 0.025) % 1;
        tourCurve.getPointAt(tourT, _vA);
        lookCurve.getPointAt(tourT, _vB);
        camera.position.lerp(_vA, 0.06);
        controls.target.lerp(_vB, 0.08);
      } else if (goalPos && goalTarget) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, goalPos.x, 4.5, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, goalPos.y, 4.5, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, goalPos.z, 4.5, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, goalTarget.x, 5.0, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, goalTarget.y, 5.0, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, goalTarget.z, 5.0, dt);
        if (camera.position.distanceToSquared(goalPos) < 0.2) { goalPos = null; goalTarget = null; }
      }

      controls.update();
      renderer.render(scene, camera);
    }
    animate();
  </script>
</body>
</html>`;
}
