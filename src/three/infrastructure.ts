import * as THREE from 'three';
import type { CorridorMaterials } from './materials.ts';

export interface InfrastructureHandles {
  solarWingPivots: THREE.Object3D[];
  updateTraffic: (delta: number) => void;
  updatePalms: (elapsed: number, cycloneFactor: number) => void;
  updateVawts: (delta: number, cycloneFactor: number) => void;
}

interface TrafficActor {
  group: THREE.Group;
  laneX: number;
  dir: 1 | -1;
  speed: number;
  z: number;
}

export function buildCorridorInfrastructure(
  scene: THREE.Scene,
  mats: CorridorMaterials,
): InfrastructureHandles {
  const infraGroup = new THREE.Group();
  infraGroup.name = 'CorridorInfrastructure';

  // 1. Vast Coastal Odisha Ground Plane (no abrupt floating edges)
  const terrainGeo = new THREE.PlaneGeometry(1400, 1400);
  terrainGeo.rotateX(-Math.PI / 2);
  const terrain = new THREE.Mesh(terrainGeo, mats.grassTerrain);
  terrain.position.set(0, -0.08, -20);
  terrain.receiveShadow = true;
  infraGroup.add(terrain);

  // 2. Main 6-Lane Divided NH-16 Carriageways (split around river bridge section z = -132 to -182)
  // South & Mid Corridor Stretch: z = -132 to +220 (len = 352)
  const buildRoadStrip = (width: number, len: number, x: number, z: number, mat: THREE.Material) => {
    const geo = new THREE.BoxGeometry(width, 0.16, len);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, 0.02, z);
    mesh.receiveShadow = true;
    infraGroup.add(mesh);
  };

  // Main carriageways (South of river: z = -132 to +220 -> center z = +44, len = 352)
  buildRoadStrip(11.6, 352, -7.8, 44, mats.asphalt);
  buildRoadStrip(11.6, 352, 7.8, 44, mats.asphalt);

  // North continuation beyond Twin-River Bridge (z = -182 to -340 -> center z = -261, len = 158)
  buildRoadStrip(11.6, 158, -7.8, -261, mats.asphalt);
  buildRoadStrip(11.6, 158, 7.8, -261, mats.asphalt);

  // Flanking Service Roads (East & West, z = -130 to +220)
  buildRoadStrip(6.2, 350, -21, 45, mats.serviceAsphalt);
  buildRoadStrip(6.2, 350, 21, 45, mats.serviceAsphalt);

  // Outer Concrete Shoulders / Curbs
  const curbGeoMain = new THREE.BoxGeometry(0.55, 0.24, 352);
  [-14.0, -1.9, 1.9, 14.0, -17.5, -24.5, 17.5, 24.5].forEach((cx) => {
    const curb = new THREE.Mesh(curbGeoMain, mats.concreteCurb);
    curb.position.set(cx, 0.08, 44);
    curb.receiveShadow = true;
    infraGroup.add(curb);
  });

  // 3. Galvanized W-Beam Crash Barriers along main outer shoulders
  const railGeo = new THREE.BoxGeometry(0.14, 0.28, 350);
  [-14.35, 14.35].forEach((rx) => {
    const rail = new THREE.Mesh(railGeo, mats.steelGalv);
    rail.position.set(rx, 0.62, 44);
    rail.castShadow = true;
    infraGroup.add(rail);
  });

  // Instanced W-beam barrier posts
  const postGeo = new THREE.BoxGeometry(0.12, 0.72, 0.12);
  const postCount = 220;
  const postsInst = new THREE.InstancedMesh(postGeo, mats.darkSteel, postCount);
  const dummy = new THREE.Object3D();
  let pIdx = 0;
  for (let z = -128; z <= 216; z += 3.2) {
    if (pIdx + 1 >= postCount) break;
    [-14.35, 14.35].forEach((rx) => {
      dummy.position.set(rx, 0.36, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      postsInst.setMatrixAt(pIdx++, dummy.matrix);
    });
  }
  postsInst.count = pIdx;
  postsInst.instanceMatrix.needsUpdate = true;
  postsInst.computeBoundingSphere();
  infraGroup.add(postsInst);

  // 4. Central Median Utility Spine: Bioswale + Flowering Anti-Glare Hedges + Mono-Pole Solar Canopies
  const bioswaleMat = new THREE.MeshStandardMaterial({
    color: 0x284b34,
    roughness: 0.95,
  });
  const medianSoil = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.22, 352), bioswaleMat);
  medianSoil.position.set(0, 0.08, 44);
  medianSoil.receiveShadow = true;
  infraGroup.add(medianSoil);

  // Instanced median hedges & flowering bougainvillea dots
  const hedgeGeo = new THREE.DodecahedronGeometry(0.65, 1);
  const hedgeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });
  const hedgeCount = 340;
  const hedges = new THREE.InstancedMesh(hedgeGeo, hedgeMat, hedgeCount);
  const color = new THREE.Color();
  let hIdx = 0;
  for (let z = -128; z <= 212; z += 2.1) {
    if (hIdx + 1 >= hedgeCount) break;
    [-0.75, 0.75].forEach((ox, side) => {
      dummy.position.set(ox, 0.55, z + (side * 0.4));
      const s = 0.75 + ((hIdx * 17) % 10) * 0.035;
      dummy.scale.set(s, s * 0.8, s * 1.15);
      dummy.rotation.set(0, (hIdx * 0.9) % Math.PI, 0);
      dummy.updateMatrix();
      hedges.setMatrixAt(hIdx, dummy.matrix);
      // Mix deep foliage green with bright pink/amber anti-glare flowers
      if (hIdx % 7 === 0) color.setHex(0xe11d48);
      else if (hIdx % 11 === 0) color.setHex(0xf59e0b);
      else color.setHSL(0.34, 0.55, 0.24 + (hIdx % 5) * 0.03);
      hedges.setColorAt(hIdx, color);
      hIdx++;
    });
  }
  hedges.count = hIdx;
  hedges.instanceMatrix.needsUpdate = true;
  if (hedges.instanceColor) hedges.instanceColor.needsUpdate = true;
  hedges.computeBoundingSphere();
  infraGroup.add(hedges);

  // Articulated Mono-Pole Median Solar Canopies (Wind Zone V Foldable)
  const solarWingPivots: THREE.Object3D[] = [];
  const poleGeo = new THREE.CylinderGeometry(0.22, 0.28, 6.2, 12);
  const bracketGeo = new THREE.BoxGeometry(0.55, 0.35, 1.4);
  const wingPanelGeo = new THREE.BoxGeometry(6.8, 0.14, 9.6);
  const wingFrameGeo = new THREE.BoxGeometry(7.0, 0.08, 9.8);

  for (let z = -120; z <= 192; z += 16) {
    // Leave clean opening directly over Zone 3 Pedestrian FOB at z = 82
    if (Math.abs(z - 82) < 9) continue;

    const canopyUnit = new THREE.Group();
    canopyUnit.position.set(0, 0, z);

    const pole = new THREE.Mesh(poleGeo, mats.steelGalv);
    pole.position.set(0, 3.1, 0);
    pole.castShadow = true;
    canopyUnit.add(pole);

    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.45, 12), mats.darkSteel);
    collar.position.set(0, 0.22, 0);
    canopyUnit.add(collar);

    const hingeBracket = new THREE.Mesh(bracketGeo, mats.darkSteel);
    hingeBracket.position.set(0, 6.15, 0);
    canopyUnit.add(hingeBracket);

    const wingPivot = new THREE.Group();
    wingPivot.position.set(0, 6.3, 0);
    wingPivot.rotation.z = 0.28; // Default sunlit solar tilt (~16 deg)

    const panel = new THREE.Mesh(wingPanelGeo, mats.solarPanel);
    panel.position.set(0, 0.06, 0);
    panel.castShadow = true;
    wingPivot.add(panel);

    const frame = new THREE.Mesh(wingFrameGeo, mats.brushedAluminum);
    frame.position.set(0, 0, 0);
    wingPivot.add(frame);

    canopyUnit.add(wingPivot);
    solarWingPivots.push(wingPivot);
    infraGroup.add(canopyUnit);
  }

  // 4b. Vehicle-Draft Vertical-Axis Wind Turbines (VAWT) along Median Spine
  const vawtRotors: THREE.Object3D[] = [];
  const vawtBladeMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.25, metalness: 0.55 });
  const vawtAccentMat = new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.35, metalness: 0.5 });

  for (let z = -112; z <= 184; z += 32) {
    if (Math.abs(z - 82) < 12) continue;
    const vawtUnit = new THREE.Group();
    vawtUnit.position.set(0, 0, z + 8);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.2, 4.6, 10), mats.darkSteel);
    mast.position.y = 2.3;
    mast.castShadow = true;
    vawtUnit.add(mast);

    const rotor = new THREE.Group();
    rotor.position.y = 4.9;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 2.2, 10), vawtAccentMat);
    rotor.add(hub);

    for (let b = 0; b < 3; b++) {
      const bladePivot = new THREE.Group();
      bladePivot.rotation.y = (b / 3) * Math.PI * 2;
      const armTop = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.1), mats.steelGalv);
      armTop.position.set(0.38, 0.85, 0);
      const armBot = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.08, 0.1), mats.steelGalv);
      armBot.position.set(0.38, -0.85, 0);
      const airfoil = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.1, 0.42), vawtBladeMat);
      airfoil.position.set(0.75, 0, 0);
      airfoil.rotation.y = 0.25;
      bladePivot.add(armTop, armBot, airfoil);
      rotor.add(bladePivot);
    }

    vawtUnit.add(rotor);
    vawtRotors.push(rotor);
    infraGroup.add(vawtUnit);
  }

  // 5. Highway LED Streetlights (along outer curbs)
  const lightPoleGeo = new THREE.CylinderGeometry(0.1, 0.14, 7.6, 8);
  const lightArmGeo = new THREE.BoxGeometry(1.8, 0.1, 0.12);
  const bulbGeo = new THREE.BoxGeometry(0.75, 0.12, 0.32);

  for (let z = -124; z <= 200; z += 24) {
    [-15.2, 15.2].forEach((lx) => {
      const dir = lx < 0 ? 1 : -1;
      const lamp = new THREE.Group();
      lamp.position.set(lx, 0, z);

      const post = new THREE.Mesh(lightPoleGeo, mats.steelGalv);
      post.position.y = 3.8;
      lamp.add(post);

      const arm = new THREE.Mesh(lightArmGeo, mats.steelGalv);
      arm.position.set(dir * 0.85, 7.55, 0);
      lamp.add(arm);

      const bulb = new THREE.Mesh(bulbGeo, mats.streetLightBulb);
      bulb.position.set(dir * 1.45, 7.46, 0);
      lamp.add(bulb);

      infraGroup.add(lamp);
    });
  }

  // 6. Tropical Corridor Trees & Palms (Instanced trunks + crowns for rich Twin-City backdrop)
  const palmGroups: THREE.Group[] = [];
  const trunkGeo = new THREE.CylinderGeometry(0.18, 0.3, 5.4, 7);
  const crownGeo = new THREE.DodecahedronGeometry(2.2, 1);
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x6b4f35, roughness: 0.9 });
  const treeCrownMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.85 });

  const treePositions: [number, number, number][] = [];
  for (let z = -220; z <= 200; z += 13) {
    // West flank trees outside zones
    treePositions.push([-64 - ((Math.abs(z) * 7) % 18), 0, z]);
    treePositions.push([-85 - ((Math.abs(z) * 11) % 30), 0, z + 5]);
    // East flank trees outside zones
    treePositions.push([66 + ((Math.abs(z) * 5) % 18), 0, z + 3]);
    treePositions.push([88 + ((Math.abs(z) * 13) % 32), 0, z - 4]);
  }

  const trunksInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treePositions.length);
  const crownsInst = new THREE.InstancedMesh(crownGeo, treeCrownMat, treePositions.length);

  treePositions.forEach(([tx, ty, tz], idx) => {
    const scale = 0.85 + (idx % 5) * 0.14;
    dummy.position.set(tx, ty + 2.5 * scale, tz);
    dummy.rotation.set(0, idx * 0.7, 0);
    dummy.scale.set(scale, scale, scale);
    dummy.updateMatrix();
    trunksInst.setMatrixAt(idx, dummy.matrix);

    dummy.position.set(tx, ty + 5.6 * scale, tz);
    dummy.scale.set(scale * 1.25, scale * 0.95, scale * 1.25);
    dummy.updateMatrix();
    crownsInst.setMatrixAt(idx, dummy.matrix);

    color.setHSL(0.28 + (idx % 4) * 0.02, 0.52, 0.25 + (idx % 5) * 0.03);
    crownsInst.setColorAt(idx, color);
  });
  trunksInst.instanceMatrix.needsUpdate = true;
  crownsInst.instanceMatrix.needsUpdate = true;
  if (crownsInst.instanceColor) crownsInst.instanceColor.needsUpdate = true;
  trunksInst.computeBoundingSphere();
  crownsInst.computeBoundingSphere();
  infraGroup.add(trunksInst, crownsInst);

  // Hero swaying palms near waterfront & gateways
  const palmSpotCoords: [number, number][] = [
    [-28, 146], [-28, 108], [28, 134], [28, 60], [-56, -135], [-44, -142], [44, -140], [56, -134],
  ];
  const palmFrondMat = new THREE.MeshStandardMaterial({ color: 0x3f8f3b, roughness: 0.78 });
  palmSpotCoords.forEach(([px, pz]) => {
    const palm = new THREE.Group();
    palm.position.set(px, 0, pz);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.26, 6.2, 8), trunkMat);
    stem.position.y = 3.1;
    stem.castShadow = true;
    palm.add(stem);

    const head = new THREE.Group();
    head.position.y = 6.2;
    for (let f = 0; f < 6; f++) {
      const frond = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 2.8), palmFrondMat);
      frond.position.set(0, 0, 1.3);
      const pivot = new THREE.Group();
      pivot.rotation.y = (f / 6) * Math.PI * 2;
      pivot.rotation.x = 0.28;
      pivot.add(frond);
      head.add(pivot);
    }
    palm.add(head);
    palmGroups.push(head);
    infraGroup.add(palm);
  });

  // 7. Background Twin-City Urban Context Blocks (distant Bhubaneswar/Cuttack skyline silhouettes)
  const bldgGeo = new THREE.BoxGeometry(1, 1, 1);
  const bldgMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.72, metalness: 0.12 });
  const bldgCount = 54;
  const cityInst = new THREE.InstancedMesh(bldgGeo, bldgMat, bldgCount);
  for (let i = 0; i < bldgCount; i++) {
    const side = i % 2 === 0 ? 1 : -1;
    const x = side * (96 + ((i * 29) % 68));
    const z = -110 + ((i * 37) % 310);
    const w = 10 + (i % 4) * 4;
    const d = 10 + ((i * 3) % 4) * 4;
    const h = 8 + ((i * 7) % 18);
    dummy.position.set(x, h / 2, z);
    dummy.rotation.set(0, 0, 0);
    dummy.scale.set(w, h, d);
    dummy.updateMatrix();
    cityInst.setMatrixAt(i, dummy.matrix);
    color.setHSL(0.58, 0.12, 0.65 - (i % 4) * 0.08);
    cityInst.setColorAt(i, color);
  }
  cityInst.instanceMatrix.needsUpdate = true;
  if (cityInst.instanceColor) cityInst.instanceColor.needsUpdate = true;
  cityInst.computeBoundingSphere();
  infraGroup.add(cityInst);

  // 8. Dynamic Moving Multi-Lane Highway Traffic (Cars, Buses, Trucks)
  const trafficActors: TrafficActor[] = [];
  const carColors = [0xe11d48, 0x2563eb, 0xf8fafc, 0x64748b, 0x0f766e, 0xf59e0b, 0x1e293b];

  const createVehicleGroup = (type: 'car' | 'bus' | 'truck', colorHex: number, dir: 1 | -1) => {
    const g = new THREE.Group();
    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      roughness: 0.25,
      metalness: 0.65,
      clearcoat: 0.8,
    });
    const wheelMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.9 });
    const cabinGlassMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.15,
      metalness: 0.4,
    });

    const length = type === 'car' ? 4.1 : type === 'bus' ? 9.4 : 8.2;
    const width = type === 'car' ? 1.75 : 2.35;
    const chassisH = type === 'car' ? 0.65 : type === 'bus' ? 2.2 : 1.7;

    if (type === 'car') {
      const base = new THREE.Mesh(new THREE.BoxGeometry(width, chassisH, length), bodyMat);
      base.position.y = 0.55;
      base.castShadow = true;
      g.add(base);

      const cabin = new THREE.Mesh(new THREE.BoxGeometry(width * 0.84, 0.52, length * 0.52), cabinGlassMat);
      cabin.position.set(0, 1.1, -0.15);
      g.add(cabin);
    } else if (type === 'bus') {
      const hull = new THREE.Mesh(new THREE.BoxGeometry(width, chassisH, length), bodyMat);
      hull.position.y = 1.4;
      hull.castShadow = true;
      g.add(hull);

      const windowBand = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.72, length * 0.88), cabinGlassMat);
      windowBand.position.y = 1.75;
      g.add(windowBand);
    } else {
      // Truck cab + cargo container
      const cargo = new THREE.Mesh(
        new THREE.BoxGeometry(width, 2.0, length * 0.68),
        new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.6 }),
      );
      cargo.position.set(0, 1.45, -length * 0.14);
      cargo.castShadow = true;
      g.add(cargo);

      const cab = new THREE.Mesh(new THREE.BoxGeometry(width * 0.94, 1.45, length * 0.25), bodyMat);
      cab.position.set(0, 1.15, length * 0.35);
      cab.castShadow = true;
      g.add(cab);
    }

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.22, 10);
    wheelGeo.rotateZ(Math.PI / 2);
    const wz = length * 0.31;
    const wx = width * 0.48;
    [
      [-wx, 0.32, wz],
      [wx, 0.32, wz],
      [-wx, 0.32, -wz],
      [wx, 0.32, -wz],
    ].forEach(([x, y, z]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(x, y, z);
      g.add(w);
    });

    // Headlights (+Z local front) & Taillights (-Z local rear)
    const lampGeo = new THREE.BoxGeometry(0.28, 0.14, 0.08);
    [-width * 0.32, width * 0.32].forEach((lx) => {
      const hl = new THREE.Mesh(lampGeo, mats.headlightGlow);
      hl.position.set(lx, 0.62, length * 0.5 + 0.02);
      g.add(hl);

      const tl = new THREE.Mesh(lampGeo, mats.taillightGlow);
      tl.position.set(lx, 0.62, -length * 0.5 - 0.02);
      g.add(tl);
    });

    if (dir === -1) {
      g.rotation.y = Math.PI;
    }
    return g;
  };

  const lanes: { x: number; dir: 1 | -1; baseSpeed: number }[] = [
    { x: -11.4, dir: 1, baseSpeed: 15 },
    { x: -7.8, dir: 1, baseSpeed: 21 },
    { x: -4.2, dir: 1, baseSpeed: 27 },
    { x: 4.2, dir: -1, baseSpeed: 26 },
    { x: 7.8, dir: -1, baseSpeed: 20 },
    { x: 11.4, dir: -1, baseSpeed: 14 },
  ];

  for (let i = 0; i < 30; i++) {
    const lane = lanes[i % lanes.length];
    const type: 'car' | 'bus' | 'truck' =
      i % 7 === 0 ? 'bus' : i % 9 === 0 ? 'truck' : 'car';
    const colorHex =
      type === 'bus' ? 0x0284c7 : carColors[i % carColors.length];
    const vehicle = createVehicleGroup(type, colorHex, lane.dir);
    const z = -220 + ((i * 15.2) % 420);
    vehicle.position.set(lane.x, 0.08, z);
    infraGroup.add(vehicle);
    trafficActors.push({
      group: vehicle,
      laneX: lane.x,
      dir: lane.dir,
      speed: lane.baseSpeed + (i % 3) * 2.2,
      z,
    });
  }

  scene.add(infraGroup);

  return {
    solarWingPivots,
    updateTraffic: (delta: number) => {
      const minZ = -240;
      const maxZ = 210;
      for (let i = 0; i < trafficActors.length; i++) {
        const actor = trafficActors[i];
        actor.z += actor.dir * actor.speed * delta;
        if (actor.dir === 1 && actor.z > maxZ) actor.z = minZ;
        if (actor.dir === -1 && actor.z < minZ) actor.z = maxZ;
        actor.group.position.z = actor.z;
      }
    },
    updatePalms: (elapsed: number, cycloneFactor: number) => {
      const swayAmp = 0.04 + cycloneFactor * 0.24;
      const swayFreq = 1.4 + cycloneFactor * 3.8;
      for (let i = 0; i < palmGroups.length; i++) {
        palmGroups[i].rotation.z = Math.sin(elapsed * swayFreq + i * 1.1) * swayAmp;
        palmGroups[i].rotation.x = Math.cos(elapsed * (swayFreq * 0.8) + i) * swayAmp * 0.6;
      }
    },
    updateVawts: (delta: number, cycloneFactor: number) => {
      // Auto-brake VAWT rotors in Wind Zone V Cyclone safety mode
      const spinSpeed = THREE.MathUtils.lerp(4.6, 0.15, cycloneFactor);
      for (let i = 0; i < vawtRotors.length; i++) {
        vawtRotors[i].rotation.y += delta * spinSpeed;
      }
    },
  };
}
