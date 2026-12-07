import * as THREE from 'three';
import { CORRIDOR_ZONES } from '../data/corridorData.ts';
import type { CorridorMaterials } from './materials.ts';

export interface ZonesHandles {
  raycastTargets: THREE.Object3D[];
  zoneMarkers: Map<string, THREE.Group>;
  updateZones: (elapsed: number, delta: number, cycloneFactor: number) => void;
}

export function buildAllCorridorZones(
  scene: THREE.Scene,
  mats: CorridorMaterials,
): ZonesHandles {
  const zonesRoot = new THREE.Group();
  zonesRoot.name = 'CorridorZones';

  const raycastTargets: THREE.Object3D[] = [];
  const zoneMarkers = new Map<string, THREE.Group>();

  // Animated actor references
  const aviaryBirds: { mesh: THREE.Group; phase: number; radius: number; speed: number }[] = [];
  let showroomTurntable: THREE.Group | null = null;
  const floatingSolarArrays: { mesh: THREE.Object3D; phase: number }[] = [];
  let medicalDrone: THREE.Group | null = null;
  let droneRotors: THREE.Object3D[] = [];

  const registerHitbox = (zoneId: string, w: number, h: number, d: number, x: number, y: number, z: number) => {
    const hitbox = new THREE.Mesh(
      new THREE.BoxGeometry(w, h, d),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    hitbox.position.set(x, y, z);
    hitbox.layers.set(1);
    hitbox.userData.zoneId = zoneId;
    zonesRoot.add(hitbox);
    raycastTargets.push(hitbox);
  };

  // Floating 3D beacon marker above each zone for intuitive spatial selection
  const createZoneMarker = (zoneId: string, index: number, accentHex: string, wx: number, wz: number, heightOffset = 15) => {
    const markerGroup = new THREE.Group();
    markerGroup.position.set(wx, heightOffset, wz);

    const accentColor = new THREE.Color(accentHex);
    const ringMat = new THREE.MeshStandardMaterial({
      color: accentColor,
      emissive: accentColor,
      emissiveIntensity: 0.7,
      roughness: 0.3,
      metalness: 0.5,
    });

    const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), ringMat);
    diamond.layers.set(1);
    diamond.userData.zoneId = zoneId;
    markerGroup.add(diamond);

    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.14, 10, 28), ringMat);
    ring.rotation.x = Math.PI / 2;
    markerGroup.add(ring);

    // Canvas badge sprite showing Z1..Z11
    const badgeCanvas = document.createElement('canvas');
    badgeCanvas.width = 128;
    badgeCanvas.height = 128;
    const bctx = badgeCanvas.getContext('2d')!;
    bctx.fillStyle = '#0f172a';
    bctx.beginPath();
    bctx.arc(64, 64, 54, 0, Math.PI * 2);
    bctx.fill();
    bctx.strokeStyle = accentHex;
    bctx.lineWidth = 8;
    bctx.stroke();
    bctx.fillStyle = '#ffffff';
    bctx.font = '700 48px sans-serif';
    bctx.textAlign = 'center';
    bctx.textBaseline = 'middle';
    bctx.fillText(`Z${index}`, 64, 66);

    const spriteTex = new THREE.CanvasTexture(badgeCanvas);
    spriteTex.colorSpace = THREE.SRGBColorSpace;
    const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: spriteTex, depthTest: false }));
    sprite.position.y = 3.2;
    sprite.scale.set(4.2, 4.2, 1);
    sprite.layers.set(1);
    sprite.userData.zoneId = zoneId;
    markerGroup.add(sprite);

    raycastTargets.push(diamond, sprite);
    zoneMarkers.set(zoneId, markerGroup);
    zonesRoot.add(markerGroup);
  };

  // ============================================================================
  // ZONE 1: Toll-Gate Cafeteria & EV Hub [-36, 0, 128]
  // ============================================================================
  {
    const g = new THREE.Group();
    g.position.set(-36, 0, 128);

    // Paved EV plaza apron & yellow drive-thru guide stripe
    const apron = new THREE.Mesh(new THREE.BoxGeometry(28, 0.14, 34), mats.serviceAsphalt);
    apron.position.y = 0.05;
    apron.receiveShadow = true;
    g.add(apron);

    const driveLine = new THREE.Mesh(
      new THREE.BoxGeometry(0.35, 0.16, 26),
      new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.7 }),
    );
    driveLine.position.set(10.5, 0.06, 0);
    g.add(driveLine);

    // Acoustic Glass Cafeteria Lounge (STC 41 dB)
    const cafeBase = new THREE.Mesh(new THREE.BoxGeometry(12, 0.5, 16), mats.lateriteBrick);
    cafeBase.position.set(-2, 0.3, 0);
    g.add(cafeBase);

    const cafeCore = new THREE.Mesh(new THREE.BoxGeometry(9.6, 3.6, 13.5), mats.warmInteriorGlow);
    cafeCore.position.set(-2, 2.3, 0);
    g.add(cafeCore);

    const cafeGlass = new THREE.Mesh(new THREE.BoxGeometry(11.4, 4.0, 15.2), mats.acousticGlass);
    cafeGlass.position.set(-2, 2.55, 0);
    cafeGlass.renderOrder = 2;
    g.add(cafeGlass);

    // Expansive Pitched Solar Canopy Roof (matching aerial render)
    const roofPivot = new THREE.Group();
    roofPivot.position.set(-1, 6.4, 0);
    roofPivot.rotation.z = -0.14;
    roofPivot.userData.explodeOffsetY = 5.5;
    const solarCanopy = new THREE.Mesh(new THREE.BoxGeometry(21, 0.24, 24), mats.solarPanel);
    solarCanopy.castShadow = true;
    roofPivot.add(solarCanopy);
    const canopyTrim = new THREE.Mesh(new THREE.BoxGeometry(21.4, 0.16, 24.4), mats.brushedAluminum);
    canopyTrim.position.y = -0.14;
    roofPivot.add(canopyTrim);
    g.add(roofPivot);

    // 6 Structural steel support columns
    [-8, 6].forEach((cx) => {
      [-9, 0, 9].forEach((cz) => {
        const col = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 6.3, 10), mats.steelGalv);
        col.position.set(cx, 3.15, cz);
        col.castShadow = true;
        g.add(col);
      });
    });

    // 6 DC Fast-Charging EV Bays & Parked EVs
    const evBodyMat = new THREE.MeshPhysicalMaterial({ color: 0xf1f5f9, roughness: 0.2, metalness: 0.7, clearcoat: 0.9 });
    for (let i = 0; i < 4; i++) {
      const bz = -10 + i * 6.5;
      const charger = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.8, 0.45), mats.darkSteel);
      charger.position.set(8.2, 0.9, bz);
      g.add(charger);
      const ledStrip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.9, 0.48), mats.evCyanGlow);
      ledStrip.position.set(8.2, 1.1, bz);
      g.add(ledStrip);

      const ev = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.95, 1.75), evBodyMat);
      ev.position.set(5.4, 0.62, bz);
      ev.castShadow = true;
      g.add(ev);
    }

    zonesRoot.add(g);

    // Kalinga Solar Welcome Arch spanning 6-Lane NH-16 Entry + Piezoelectric Strips
    const archGroup = new THREE.Group();
    archGroup.position.set(0, 0, 148);
    [-16.2, 16.2].forEach((ax) => {
      const base = new THREE.Mesh(new THREE.BoxGeometry(3.4, 9.6, 3.4), mats.lateriteBrick);
      base.position.set(ax, 4.8, 0);
      base.castShadow = true;
      archGroup.add(base);

      const crown = new THREE.Mesh(new THREE.ConeGeometry(2.8, 3.2, 4), mats.terracotta);
      crown.position.set(ax, 11.2, 0);
      crown.rotation.y = Math.PI / 4;
      crown.userData.explodeOffsetY = 4.5;
      archGroup.add(crown);
    });

    const archSpan = new THREE.Mesh(new THREE.BoxGeometry(34, 1.4, 3.2), mats.steelGalv);
    archSpan.position.set(0, 9.8, 0);
    archSpan.castShadow = true;
    archSpan.userData.explodeOffsetY = 4.5;
    archGroup.add(archSpan);

    const archSolar = new THREE.Mesh(new THREE.BoxGeometry(32, 0.2, 3.8), mats.solarPanel);
    archSolar.position.set(0, 10.65, 0);
    archSolar.rotation.x = 0.2;
    archSolar.userData.explodeOffsetY = 6.2;
    archGroup.add(archSolar);

    // Piezoelectric Vibration Energy Strips on Toll Approaches
    [-12, -9, -6].forEach((pz) => {
      [-7.8, 7.8].forEach((lx) => {
        const piezo = new THREE.Mesh(new THREE.BoxGeometry(10.6, 0.04, 0.55), mats.evCyanGlow);
        piezo.position.set(lx, 0.12, pz);
        archGroup.add(piezo);
      });
    });

    zonesRoot.add(archGroup);
    registerHitbox('zone-1', 34, 14, 42, -28, 7, 134);
    createZoneMarker('zone-1', 1, '#F59E0B', -36, 128, 12);
  }

  // ============================================================================
  // ZONE 2: Pahala Glass Aviary & Medicinal Gardens [38, 0, 114]
  // ============================================================================
  {
    const g = new THREE.Group();
    g.position.set(38, 0, 114);

    // Stone landscaped base plinth
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(13.5, 14.5, 0.4, 28), mats.plazaStone);
    plinth.position.y = 0.2;
    plinth.receiveShadow = true;
    g.add(plinth);

    // Medicinal garden beds & inner flora
    const gardenMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.9 });
    const innerFlora = new THREE.Mesh(new THREE.CylinderGeometry(9.6, 10.2, 0.55, 24), gardenMat);
    innerFlora.position.y = 0.45;
    g.add(innerFlora);

    const shrubMat = new THREE.MeshStandardMaterial({ color: 0x22c55e, roughness: 0.85 });
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const r = 4.2 + (i % 3) * 1.8;
      const shrub = new THREE.Mesh(new THREE.DodecahedronGeometry(0.95 + (i % 2) * 0.4, 1), shrubMat);
      shrub.position.set(Math.cos(ang) * r, 1.3, Math.sin(ang) * r);
      g.add(shrub);
    }

    // Curved acoustic glass dome
    const domeGeo = new THREE.SphereGeometry(10.5, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5);
    const dome = new THREE.Mesh(domeGeo, mats.aviaryGlass);
    dome.position.y = 0.4;
    dome.renderOrder = 3;
    dome.userData.explodeOffsetY = 6.5;
    g.add(dome);

    // Steel structural geodesic ribs
    for (let r = 0; r < 6; r++) {
      const rib = new THREE.Mesh(
        new THREE.TorusGeometry(10.55, 0.16, 8, 32, Math.PI),
        mats.steelGalv,
      );
      rib.position.y = 0.4;
      rib.rotation.y = (r / 6) * Math.PI;
      g.add(rib);
    }

    // Animated birds inside the aviary
    const birdMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.5 });
    for (let b = 0; b < 6; b++) {
      const bird = new THREE.Group();
      const body = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 6), birdMat);
      body.rotation.x = Math.PI / 2;
      bird.add(body);
      const wingL = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.22), birdMat);
      wingL.position.x = -0.32;
      const wingR = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.04, 0.22), birdMat);
      wingR.position.x = 0.32;
      bird.add(wingL, wingR);
      g.add(bird);
      aviaryBirds.push({
        mesh: bird,
        phase: b * 1.05,
        radius: 3.5 + (b % 3) * 1.7,
        speed: 1.1 + (b % 2) * 0.45,
      });
    }

    zonesRoot.add(g);
    registerHitbox('zone-2', 26, 13, 26, 38, 6.5, 114);
    createZoneMarker('zone-2', 2, '#10B981', 38, 114, 14);
  }

  // ============================================================================
  // ZONE 3: Decathlon & FOB Glass Play Pods [0 / 26, 0, 82]
  // ============================================================================
  {
    const g = new THREE.Group();
    g.position.set(0, 0, 82);

    // Pedestrian Foot Overbridge (FOB) spanning 6-lane highway
    const fobDeck = new THREE.Mesh(new THREE.BoxGeometry(40, 0.45, 3.8), mats.concreteCurb);
    fobDeck.position.set(1, 7.2, 0);
    fobDeck.castShadow = true;
    g.add(fobDeck);

    const fobGlassSides = new THREE.Mesh(new THREE.BoxGeometry(39.6, 2.4, 3.5), mats.acousticGlass);
    fobGlassSides.position.set(1, 8.6, 0);
    fobGlassSides.renderOrder = 2;
    g.add(fobGlassSides);

    const fobRoof = new THREE.Mesh(new THREE.BoxGeometry(40.8, 0.22, 4.4), mats.solarPanel);
    fobRoof.position.set(1, 9.95, 0);
    fobRoof.castShadow = true;
    fobRoof.userData.explodeOffsetY = 5.0;
    g.add(fobRoof);

    // Support towers on West & East service edges
    [-16.8, 18.8].forEach((tx) => {
      const tower = new THREE.Mesh(new THREE.BoxGeometry(3.4, 7.4, 4.2), mats.darkSteel);
      tower.position.set(tx, 3.7, 0);
      tower.castShadow = true;
      g.add(tower);
      const stairGlass = new THREE.Mesh(new THREE.BoxGeometry(3.6, 6.8, 4.4), mats.acousticGlass);
      stairGlass.position.set(tx, 3.6, 0);
      g.add(stairGlass);
    });

    // 3 Glass Recreational Play Pods on East Plaza (Chess, Carrom, Foosball)
    const podPad = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 20), mats.plazaStone);
    podPad.position.set(31, 0.08, 0);
    podPad.receiveShadow = true;
    g.add(podPad);

    [-6, 0, 6].forEach((pz, idx) => {
      const pod = new THREE.Group();
      pod.position.set(31, 0.18, pz);

      const frame = new THREE.Mesh(new THREE.BoxGeometry(5.6, 3.4, 4.6), mats.acousticGlass);
      frame.position.y = 1.7;
      frame.renderOrder = 2;
      pod.add(frame);

      const roof = new THREE.Mesh(new THREE.BoxGeometry(6.2, 0.2, 5.2), mats.brushedAluminum);
      roof.position.y = 3.5;
      roof.castShadow = true;
      roof.userData.explodeOffsetY = 4.0;
      pod.add(roof);

      // Miniature Play Table inside (Chess / Carrom / Foosball color accent)
      const tableColors = [0x1e293b, 0xd97706, 0x16a34a];
      const tableTop = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 0.14, 1.3),
        new THREE.MeshStandardMaterial({ color: tableColors[idx], roughness: 0.4 }),
      );
      tableTop.position.y = 0.95;
      pod.add(tableTop);

      const tableBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 0.8), mats.timberWpc);
      tableBase.position.y = 0.45;
      pod.add(tableBase);

      g.add(pod);
    });

    zonesRoot.add(g);
    registerHitbox('zone-3', 56, 12, 22, 12, 6, 82);
    createZoneMarker('zone-3', 3, '#38BDF8', 26, 82, 13);
  }

  // ============================================================================
  // ZONE 4: Zoological & Botanical LED Bio-Wall [-48, 0, 72]
  // ============================================================================
  {
    const g = new THREE.Group();
    g.position.set(-48, 0, 72);

    // Towering 52m Living Vertical Green Bio-Wall framing the west corridor
    const wall = new THREE.Mesh(new THREE.BoxGeometry(2.4, 9.2, 52), mats.bioWallGreen);
    wall.position.set(0, 4.6, 0);
    wall.castShadow = true;
    wall.receiveShadow = true;
    g.add(wall);

    // Top steel coping & solar crest
    const crest = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.45, 52.6), mats.darkSteel);
    crest.position.set(0, 9.35, 0);
    g.add(crest);

    // Structural buttress pillars
    for (let z = -24; z <= 24; z += 12) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(3.1, 9.4, 0.7), mats.steelGalv);
      col.position.set(0, 4.7, z);
      g.add(col);
    }

    // 3 Giant Glowing Animated LED DOOH Screens facing highway (+X)
    [-16, 0, 16].forEach((sz) => {
      const bezel = new THREE.Mesh(new THREE.BoxGeometry(0.45, 5.2, 10.6), mats.darkSteel);
      bezel.position.set(1.35, 4.9, sz);
      g.add(bezel);

      const screen = new THREE.Mesh(new THREE.PlaneGeometry(10.0, 4.6), mats.ledBillboardMat);
      screen.position.set(1.6, 4.9, sz);
      screen.rotation.y = Math.PI / 2;
      screen.userData.explodeOffsetY = 4.2;
      g.add(screen);
    });

    zonesRoot.add(g);
    registerHitbox('zone-4', 8, 12, 54, -48, 6, 72);
    createZoneMarker('zone-4', 4, '#10B981', -48, 72, 13.5);
  }

  // ============================================================================
  // ZONE 5: SUM Hospital Outdoor Consultation Pods [38, 0, 40]
  // ============================================================================
  {
    const g = new THREE.Group();
    g.position.set(38, 0, 40);

    const pad = new THREE.Mesh(new THREE.BoxGeometry(22, 0.2, 24), mats.plazaStone);
    pad.position.y = 0.08;
    pad.receiveShadow = true;
    g.add(pad);

    const whiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 });
    const medCrossMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: new THREE.Color(0xdc2626),
      emissiveIntensity: 0.55,
    });

    // 4 Shaded Consultation & Triage Pods
    [
      [-5, -5.5],
      [5, -5.5],
      [-5, 5.5],
      [5, 5.5],
    ].forEach(([px, pz]) => {
      const pod = new THREE.Group();
      pod.position.set(px, 0.18, pz);

      const canopy = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 3.8, 0.24, 6), whiteMat);
      canopy.position.y = 3.8;
      canopy.castShadow = true;
      canopy.userData.explodeOffsetY = 4.2;
      pod.add(canopy);

      const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.34, 3.8, 10), mats.steelGalv);
      spine.position.y = 1.9;
      pod.add(spine);

      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.45, 1.4), mats.timberWpc);
      bench.position.set(0, 0.45, 0);
      pod.add(bench);

      const triageDesk = new THREE.Mesh(new THREE.BoxGeometry(2.4, 2.2, 2.0), mats.acousticGlass);
      triageDesk.position.set(0, 1.15, -1.2);
      pod.add(triageDesk);

      g.add(pod);
    });

    // Medical Cross Beacon Totem
    const totem = new THREE.Mesh(new THREE.BoxGeometry(1.2, 5.8, 1.2), whiteMat);
    totem.position.set(-9.5, 2.9, 0);
    g.add(totem);
    const crossV = new THREE.Mesh(new THREE.BoxGeometry(0.4, 1.5, 1.35), medCrossMat);
    crossV.position.set(-9.5, 4.6, 0);
    const crossH = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.4, 1.35), medCrossMat);
    crossH.position.set(-9.5, 4.6, 0);
    g.add(crossV, crossH);

    // Autonomous Medical Drone Vertiport Pad
    const vertiPad = new THREE.Mesh(new THREE.CylinderGeometry(3.8, 4.1, 0.5, 20), mats.darkSteel);
    vertiPad.position.set(8.5, 0.35, -8.5);
    g.add(vertiPad);
    const padRing = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.12, 8, 28), mats.evCyanGlow);
    padRing.rotation.x = Math.PI / 2;
    padRing.position.set(8.5, 0.64, -8.5);
    g.add(padRing);
    const hBar1 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 2.6), whiteMat);
    hBar1.position.set(7.7, 0.63, -8.5);
    const hBar2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.05, 2.6), whiteMat);
    hBar2.position.set(9.3, 0.63, -8.5);
    const hCross = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.05, 0.4), whiteMat);
    hCross.position.set(8.5, 0.63, -8.5);
    g.add(hBar1, hBar2, hCross);

    // Autonomous Medical Drone Shuttle linking Zone 1 Toll Plaza <-> Zone 5 SUM Hospital
    medicalDrone = new THREE.Group();
    const droneBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.45, 1.8), whiteMat);
    medicalDrone.add(droneBody);
    const medCargo = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.35, 0.9), medCrossMat);
    medCargo.position.y = -0.35;
    medicalDrone.add(medCargo);

    [
      [-1.0, 0.15, -1.0],
      [1.0, 0.15, -1.0],
      [-1.0, 0.15, 1.0],
      [1.0, 0.15, 1.0],
    ].forEach(([rx, ry, rz]) => {
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.08, 0.1), mats.darkSteel);
      arm.position.set(rx * 0.5, 0.1, rz * 0.5);
      arm.rotation.y = Math.atan2(rz, rx);
      medicalDrone!.add(arm);
      const rotor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.03, 0.12), mats.evCyanGlow);
      rotor.position.set(rx, ry + 0.1, rz);
      medicalDrone!.add(rotor);
      droneRotors.push(rotor);
    });
    zonesRoot.add(medicalDrone);

    zonesRoot.add(g);
    registerHitbox('zone-5', 24, 10, 26, 38, 5, 40);
    createZoneMarker('zone-5', 5, '#10B981', 38, 40, 11);
  }

  // ============================================================================
  // ZONE 6: 360° Rotating Auto Showrooms [40, 0, 2]
  // ============================================================================
  {
    const g = new THREE.Group();
    g.position.set(40, 0, 2);

    const plaza = new THREE.Mesh(new THREE.BoxGeometry(28, 0.2, 30), mats.plazaStone);
    plaza.position.y = 0.08;
    plaza.receiveShadow = true;
    g.add(plaza);

    // Multi-level Cylindrical Glass Drum (matching aerial render)
    const baseRing = new THREE.Mesh(new THREE.CylinderGeometry(10.8, 11.2, 0.7, 36), mats.brushedAluminum);
    baseRing.position.y = 0.45;
    baseRing.receiveShadow = true;
    g.add(baseRing);

    const midRing = new THREE.Mesh(new THREE.TorusGeometry(10.5, 0.3, 10, 36), mats.brushedAluminum);
    midRing.rotation.x = Math.PI / 2;
    midRing.position.y = 5.6;
    g.add(midRing);

    const crownRoof = new THREE.Mesh(new THREE.CylinderGeometry(11.4, 11.4, 0.9, 36), mats.brushedAluminum);
    crownRoof.position.y = 10.8;
    crownRoof.castShadow = true;
    crownRoof.userData.explodeOffsetY = 6.5;
    g.add(crownRoof);

    const glassDrum = new THREE.Mesh(
      new THREE.CylinderGeometry(10.4, 10.4, 10.2, 36, 1, true),
      mats.acousticGlass,
    );
    glassDrum.position.y = 5.5;
    glassDrum.renderOrder = 3;
    glassDrum.userData.explodeOffsetY = 3.2;
    g.add(glassDrum);

    // Adjacent retail wing + glazed skybridge
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(10, 11.2, 18),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55 }),
    );
    wing.position.set(16, 5.6, -2);
    wing.castShadow = true;
    g.add(wing);

    const skybridge = new THREE.Mesh(new THREE.BoxGeometry(9, 2.4, 3.2), mats.acousticGlass);
    skybridge.position.set(10.5, 7.2, -1);
    g.add(skybridge);

    // Rotating 4-Ton Motorized Turntable + Sculpted Flagship Car inside
    showroomTurntable = new THREE.Group();
    showroomTurntable.position.y = 0.85;

    const platter = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 6.8, 0.35, 32), mats.darkSteel);
    showroomTurntable.add(platter);

    const ringGlow = new THREE.Mesh(new THREE.TorusGeometry(6.5, 0.12, 8, 36), mats.evCyanGlow);
    ringGlow.rotation.x = Math.PI / 2;
    ringGlow.position.y = 0.18;
    showroomTurntable.add(ringGlow);

    // Hero Car inside showroom
    const heroCar = new THREE.Group();
    heroCar.position.y = 0.25;
    const carPaint = new THREE.MeshPhysicalMaterial({
      color: 0xdc2626,
      metalness: 0.85,
      roughness: 0.2,
      clearcoat: 1.0,
    });
    const carBody = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.15, 2.7), carPaint);
    carBody.position.y = 0.78;
    heroCar.add(carBody);
    const carCanopy = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.85, 2.2), mats.darkSteel);
    carCanopy.position.set(-0.2, 1.68, 0);
    heroCar.add(carCanopy);
    const carWheelGeo = new THREE.CylinderGeometry(0.52, 0.52, 0.36, 14);
    carWheelGeo.rotateX(Math.PI / 2);
    [
      [-2.1, 0.52, 1.35],
      [2.1, 0.52, 1.35],
      [-2.1, 0.52, -1.35],
      [2.1, 0.52, -1.35],
    ].forEach(([wx, wy, wz]) => {
      const w = new THREE.Mesh(carWheelGeo, mats.darkSteel);
      w.position.set(wx, wy, wz);
      heroCar.add(w);
    });
    showroomTurntable.add(heroCar);

    // Second elevated display car on upper mezzanine ring
    const upperCar = heroCar.clone();
    upperCar.position.set(0, 5.2, 0);
    upperCar.rotation.y = Math.PI * 0.6;
    showroomTurntable.add(upperCar);

    g.add(showroomTurntable);

    zonesRoot.add(g);
    registerHitbox('zone-6', 28, 14, 28, 40, 7, 2);
    createZoneMarker('zone-6', 6, '#F59E0B', 40, 2, 14.5);
  }

  // ============================================================================
  // ZONE 7: Dhaba Hydroponic Greenhouses [-38, 0, 14]
  // ============================================================================
  {
    const g = new THREE.Group();
    g.position.set(-38, 0, 14);

    const pad = new THREE.Mesh(new THREE.BoxGeometry(24, 0.2, 26), mats.plazaStone);
    pad.position.y = 0.08;
    pad.receiveShadow = true;
    g.add(pad);

    // Traditional Odisha Dhaba Pavilion (South half)
    const dhabaWall = new THREE.Mesh(new THREE.BoxGeometry(11, 3.2, 9), mats.lateriteBrick);
    dhabaWall.position.set(-2, 1.7, 6.5);
    dhabaWall.castShadow = true;
    g.add(dhabaWall);

    const dhabaRoof = new THREE.Mesh(new THREE.ConeGeometry(8.5, 2.8, 4), mats.terracotta);
    dhabaRoof.position.set(-2, 4.7, 6.5);
    dhabaRoof.rotation.y = Math.PI / 4;
    dhabaRoof.castShadow = true;
    dhabaRoof.userData.explodeOffsetY = 4.8;
    g.add(dhabaRoof);

    // Vertical Hydroponic Glasshouse (North half)
    const hydroFrame = new THREE.Mesh(new THREE.BoxGeometry(12, 5.6, 10), mats.aviaryGlass);
    hydroFrame.position.set(0, 2.9, -5.5);
    hydroFrame.renderOrder = 2;
    g.add(hydroFrame);

    const hydroRoof = new THREE.Mesh(new THREE.BoxGeometry(12.6, 0.22, 10.6), mats.steelGalv);
    hydroRoof.position.set(0, 5.8, -5.5);
    hydroRoof.userData.explodeOffsetY = 5.2;
    g.add(hydroRoof);

    // Illuminated Multi-Tier Vertical Grow Racks inside
    for (let tier = 0; tier < 3; tier++) {
      [-2.5, 2.5].forEach((rz) => {
        const rack = new THREE.Mesh(new THREE.BoxGeometry(9.2, 0.35, 1.4), mats.hydroGrowGlow);
        rack.position.set(0, 1.2 + tier * 1.45, -5.5 + rz);
        g.add(rack);
      });
    }

    zonesRoot.add(g);
    registerHitbox('zone-7', 24, 10, 26, -38, 5, 14);
    createZoneMarker('zone-7', 7, '#10B981', -38, 14, 11);
  }

  // ============================================================================
  // ZONE 8: Esplanade & Symphony Smart Vendor Plazas [42, 0, -42]
  // ============================================================================
  {
    const g = new THREE.Group();
    g.position.set(42, 0, -42);

    // Wide paved urban plaza
    const plaza = new THREE.Mesh(new THREE.BoxGeometry(34, 0.22, 42), mats.plazaStone);
    plaza.position.y = 0.08;
    plaza.receiveShadow = true;
    g.add(plaza);

    // Modern Shopping Mall Facade on East Edge (matching aerial render)
    const mallBody = new THREE.Mesh(
      new THREE.BoxGeometry(14, 13.5, 38),
      new THREE.MeshStandardMaterial({ color: 0xd1d5db, roughness: 0.45, metalness: 0.15 }),
    );
    mallBody.position.set(22, 6.75, 0);
    mallBody.castShadow = true;
    g.add(mallBody);

    const mallAtrium = new THREE.Mesh(new THREE.BoxGeometry(1.2, 10.5, 18), mats.acousticGlass);
    mallAtrium.position.set(14.7, 5.5, 0);
    g.add(mallAtrium);

    // 12 Modular Timber-and-Solar-Roofed Smart Vendor Kiosks (3x4 grid)
    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 3; col++) {
        const kiosk = new THREE.Group();
        kiosk.position.set(-7 + col * 6.8, 0.2, -12 + row * 8);

        const body = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.3, 3.0), mats.timberWpc);
        body.position.y = 1.15;
        body.castShadow = true;
        kiosk.add(body);

        const windowFront = new THREE.Mesh(new THREE.BoxGeometry(3.5, 1.0, 2.4), mats.warmInteriorGlow);
        windowFront.position.y = 1.45;
        kiosk.add(windowFront);

        const solarRoof = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.16, 4.0), mats.solarPanel);
        solarRoof.position.y = 2.65;
        solarRoof.rotation.z = 0.12;
        solarRoof.castShadow = true;
        solarRoof.userData.explodeOffsetY = 3.5;
        kiosk.add(solarRoof);

        g.add(kiosk);
      }
    }

    zonesRoot.add(g);
    registerHitbox('zone-8', 38, 15, 42, 42, 7.5, -42);
    createZoneMarker('zone-8', 8, '#F59E0B', 42, -42, 15);
  }

  // ============================================================================
  // ZONE 9: Pahala Rasagola Heritage Arcade [38, 0, -84]
  // ============================================================================
  {
    const g = new THREE.Group();
    g.position.set(38, 0, -84);

    const courtyard = new THREE.Mesh(new THREE.BoxGeometry(28, 0.22, 30), mats.plazaStone);
    courtyard.position.y = 0.08;
    courtyard.receiveShadow = true;
    g.add(courtyard);

    // 6 Kalinga Terracotta Pitched-Roof Heritage Pavilions (matching foreground right in render)
    const pavOffsets: [number, number][] = [
      [-6.5, -8],
      [4.5, -8],
      [-6.5, 0],
      [4.5, 0],
      [-6.5, 8],
      [4.5, 8],
    ];

    pavOffsets.forEach(([px, pz]) => {
      const pav = new THREE.Group();
      pav.position.set(px, 0.2, pz);

      const masonry = new THREE.Mesh(new THREE.BoxGeometry(6.8, 3.4, 5.6), mats.lateriteBrick);
      masonry.position.y = 1.7;
      masonry.castShadow = true;
      pav.add(masonry);

      const archGlow = new THREE.Mesh(new THREE.BoxGeometry(7.0, 2.0, 3.6), mats.warmInteriorGlow);
      archGlow.position.y = 1.2;
      pav.add(archGlow);

      // Pitched Kalinga double-tier terracotta roof
      const roofLower = new THREE.Mesh(new THREE.ConeGeometry(5.6, 2.2, 4), mats.terracotta);
      roofLower.position.y = 4.4;
      roofLower.rotation.y = Math.PI / 4;
      roofLower.castShadow = true;
      roofLower.userData.explodeOffsetY = 4.0;
      pav.add(roofLower);

      const roofCap = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.4, 4), mats.terracotta);
      roofCap.position.y = 5.6;
      roofCap.rotation.y = Math.PI / 4;
      roofCap.userData.explodeOffsetY = 6.2;
      pav.add(roofCap);

      g.add(pav);
    });

    zonesRoot.add(g);
    registerHitbox('zone-9', 28, 12, 30, 38, 6, -84);
    createZoneMarker('zone-9', 9, '#F59E0B', 38, -84, 12);
  }

  // ============================================================================
  // ZONE 10: Canal-Front Eco-Deck & Floating Solar [-36, 0, -104]
  // ============================================================================
  {
    const g = new THREE.Group();
    g.position.set(0, 0, -104);

    // Canal Water Channel crossing under NH-16 culvert from x = -110 to +16
    const canalWater = new THREE.Mesh(new THREE.PlaneGeometry(110, 20), mats.water);
    canalWater.rotation.x = -Math.PI / 2;
    canalWater.position.set(-45, 0.04, 0);
    g.add(canalWater);

    // Highway Concrete Culvert Span carrying NH-16 over the canal
    const culvertBridge = new THREE.Mesh(new THREE.BoxGeometry(52, 1.1, 22), mats.concreteCurb);
    culvertBridge.position.set(0, 0.55, 0);
    culvertBridge.receiveShadow = true;
    g.add(culvertBridge);

    // Timber WPC Pedestrian Boardwalk along South Canal Bank
    const boardwalk = new THREE.Mesh(new THREE.BoxGeometry(56, 0.35, 3.6), mats.timberWpc);
    boardwalk.position.set(-48, 0.38, 11.8);
    boardwalk.receiveShadow = true;
    g.add(boardwalk);

    // 18 Tilted HDPE Floating Solar Pontoon Arrays gently bobbing
    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 9; col++) {
        const pontoon = new THREE.Group();
        pontoon.position.set(-26 - col * 6.2, 0.25, -4 + row * 7.8);

        const floatBase = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.22, 5.4), mats.darkSteel);
        pontoon.add(floatBase);

        const panel = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.12, 5.2), mats.solarPanel);
        panel.position.y = 0.28;
        panel.rotation.x = 0.22;
        pontoon.add(panel);

        g.add(pontoon);
        floatingSolarArrays.push({ mesh: pontoon, phase: col * 0.5 + row * 1.3 });
      }
    }

    zonesRoot.add(g);
    registerHitbox('zone-10', 64, 10, 26, -42, 5, -104);
    createZoneMarker('zone-10', 10, '#38BDF8', -36, -104, 10);
  }

  // ============================================================================
  // ZONE 11: Kathajodi & Kuakhai Riverfront Promenade [0, 0, -158]
  // ============================================================================
  {
    const g = new THREE.Group();
    g.position.set(0, 0, -158);

    // Wide Twin-River Basin
    const riverWater = new THREE.Mesh(new THREE.PlaneGeometry(520, 50), mats.water);
    riverWater.rotation.x = -Math.PI / 2;
    riverWater.position.set(0, 0.02, 0);
    g.add(riverWater);

    // Twin Concrete Box-Girder Highway Bridges spanning z = -25 to +25
    [-7.8, 7.8].forEach((bx) => {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.4, 52), mats.concreteCurb);
      deck.position.set(bx, 1.2, 0);
      deck.castShadow = true;
      deck.receiveShadow = true;
      g.add(deck);

      // Asphalt surface over bridge
      const bridgeRoad = new THREE.Mesh(new THREE.BoxGeometry(11.4, 0.15, 52), mats.asphalt);
      bridgeRoad.position.set(bx, 1.95, 0);
      g.add(bridgeRoad);

      // Cylindrical river piers
      [-14, 0, 14].forEach((pz) => {
        const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.3, 4.5, 14), mats.concreteCurb);
        pier.position.set(bx, -1.0, pz);
        g.add(pier);
      });
    });

    // 3-Tier Stepped Stone Gabion Retaining Walls along South Riverfront Bank (West & East)
    [-55, 55].forEach((gx) => {
      for (let tier = 0; tier < 3; tier++) {
        const gabion = new THREE.Mesh(
          new THREE.BoxGeometry(64, 1.1, 3.2),
          mats.gabionStone,
        );
        gabion.position.set(gx, 0.55 + tier * 1.0, 23 + tier * 2.8);
        gabion.receiveShadow = true;
        g.add(gabion);
      }
    });

    // Scenic Cantilevered Viewing Decks
    [-34, 34].forEach((vx) => {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 8), mats.timberWpc);
      deck.position.set(vx, 3.2, 22);
      deck.castShadow = true;
      g.add(deck);
    });

    zonesRoot.add(g);
    registerHitbox('zone-11', 90, 14, 54, -20, 7, -158);
    createZoneMarker('zone-11', 11, '#38BDF8', -20, -158, 14);
  }

  scene.add(zonesRoot);

  return {
    raycastTargets,
    zoneMarkers,
    updateZones: (elapsed: number, delta: number, cycloneFactor: number) => {
      // 1. Rotate 360° Auto Showroom turntable
      if (showroomTurntable) {
        showroomTurntable.rotation.y += delta * 0.55;
      }

      // 2. Animate birds flying inside Pahala Glass Aviary
      for (let i = 0; i < aviaryBirds.length; i++) {
        const b = aviaryBirds[i];
        const t = elapsed * b.speed + b.phase;
        b.mesh.position.set(
          Math.cos(t) * b.radius,
          4.2 + Math.sin(t * 2.1) * 1.4,
          Math.sin(t) * b.radius,
        );
        b.mesh.rotation.y = -t;
      }

      // 3. Gentle wave bob on Floating Solar Pontoons (stronger in Cyclone Mode)
      const waveAmp = 0.06 + cycloneFactor * 0.16;
      for (let i = 0; i < floatingSolarArrays.length; i++) {
        const item = floatingSolarArrays[i];
        item.mesh.position.y = 0.25 + Math.sin(elapsed * 2.2 + item.phase) * waveAmp;
        item.mesh.rotation.z = Math.cos(elapsed * 1.8 + item.phase) * (0.02 + cycloneFactor * 0.05);
      }

      // 4. Autonomous Medical Drone Shuttle flight between Toll Plaza (Zone 1) and SUM Vertiport (Zone 5)
      if (medicalDrone) {
        const pingPong = (Math.sin(elapsed * 0.28) + 1) * 0.5;
        const dx = THREE.MathUtils.lerp(-24, 46.5, pingPong);
        const dz = THREE.MathUtils.lerp(128, 31.5, pingPong);
        const dy = 2.0 + Math.sin(pingPong * Math.PI) * 16.5;
        medicalDrone.position.set(dx, dy, dz);
        medicalDrone.rotation.y = Math.atan2(46.5 - (-24), 31.5 - 128);
        for (let r = 0; r < droneRotors.length; r++) {
          droneRotors[r].rotation.y += delta * 24;
        }
      }

      // 5. Gentle vertical float on zone markers
      let idx = 0;
      zoneMarkers.forEach((marker, zoneId) => {
        const zMeta = CORRIDOR_ZONES.find((z) => z.id === zoneId);
        const baseH = zMeta ? (zoneId === 'zone-10' ? 10 : zoneId === 'zone-5' || zoneId === 'zone-7' ? 11 : 13.5) : 12;
        marker.position.y = baseH + Math.sin(elapsed * 2.0 + idx * 0.6) * 0.55;
        marker.children[0].rotation.y = elapsed * 1.1;
        idx++;
      });
    },
  };
}
