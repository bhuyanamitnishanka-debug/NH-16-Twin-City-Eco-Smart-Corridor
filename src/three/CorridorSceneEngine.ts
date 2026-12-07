import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { CORRIDOR_ZONES, type CorridorZone } from '../data/corridorData.ts';
import { createCorridorMaterials } from './materials.ts';
import { buildCorridorInfrastructure } from './infrastructure.ts';
import { buildAllCorridorZones } from './zones.ts';

export interface EngineCallbacks {
  onSelectZone: (zone: CorridorZone | null) => void;
  onTourZoneChange?: (zone: CorridorZone) => void;
  onUserCancelTour?: () => void;
  onContextLossChange?: (lost: boolean) => void;
}

// Reusable zero-GC math helpers
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _skyDay = new THREE.Color(0xcfe4f2);
const _skyNight = new THREE.Color(0x0b1324);
const _skyCyclone = new THREE.Color(0x526273);
const _skyBlueprint = new THREE.Color(0x061024);
const _currentSky = new THREE.Color();
const _sunDayColor = new THREE.Color(0xfff4dc);
const _sunNightColor = new THREE.Color(0x6488cc);
const _hemiDaySky = new THREE.Color(0x9bd0f5);
const _hemiDayGround = new THREE.Color(0x4d6b3c);
const _hemiNightSky = new THREE.Color(0x1e293b);
const _hemiNightGround = new THREE.Color(0x0f172a);

export class CorridorSceneEngine {
  private container: HTMLElement;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private isSoftwareGl: boolean;
  private callbacks: EngineCallbacks;

  private materials: ReturnType<typeof createCorridorMaterials>;
  private infra: ReturnType<typeof buildCorridorInfrastructure>;
  private zones: ReturnType<typeof buildAllCorridorZones>;

  private sunLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private fog: THREE.FogExp2;

  private clock = new THREE.Clock();
  private frameId = 0;
  private disposed = false;

  // Interactive simulation targets & damped states
  private targetLightingNight = 0;
  private currentNightFactor = 0;
  private targetCyclone = 0;
  private currentCycloneFactor = 0;
  private targetExploded = 0;
  private currentExplodedFactor = 0;
  private wireframeActive = false;

  private cadWireframeMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    wireframe: true,
    transparent: true,
    opacity: 0.72,
  });
  private meshMaterialRecords: { mesh: THREE.Mesh; origMaterial: THREE.Material | THREE.Material[] }[] = [];
  private explodableItems: { obj: THREE.Object3D; baseY: number; offsetY: number }[] = [];

  // Camera transition & tour state
  private cameraGoalPos: THREE.Vector3 | null = null;
  private cameraGoalTarget: THREE.Vector3 | null = null;
  private autoTourActive = false;
  private tourProgress = 0;
  private lastTourZoneId = '';
  private tourCurve: THREE.CatmullRomCurve3;
  private tourLookCurve: THREE.CatmullRomCurve3;

  // Raycasting
  private raycaster = new THREE.Raycaster();
  private pointerDownPos = new THREE.Vector2();
  private pointerNdc = new THREE.Vector2();
  private lastHoverCheck = 0;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;

    this.isSoftwareGl = (() => {
      const probeCanvas = document.createElement('canvas');
      const gl = probeCanvas.getContext('webgl2');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
      const gpu = String(gl.getParameter(param));
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.setPixelRatio(
      this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2),
    );
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    this.renderer.setSize(width, height);
    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = _skyDay.clone();
    this.fog = new THREE.FogExp2(0xcfe4f2, 0.0021);
    this.scene.fog = this.fog;

    // Mandatory Studio Environment Reflection via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.scene.environment = pmremGenerator.fromScene(
      new RoomEnvironment(),
      0.04,
    ).texture;
    pmremGenerator.dispose();

    this.camera = new THREE.PerspectiveCamera(48, width / height, 0.5, 950);
    // Start at heroic aerial overview matching the reference concept render
    this.camera.position.set(-72, 62, 165);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.47;
    this.controls.minDistance = 12;
    this.controls.maxDistance = 320;
    this.controls.target.set(6, 4, 24);
    this.controls.update();

    // Cancel camera tween / tour immediately when user interacts
    this.controls.addEventListener('start', () => {
      this.cameraGoalPos = null;
      this.cameraGoalTarget = null;
      if (this.autoTourActive) {
        this.autoTourActive = false;
        this.callbacks.onUserCancelTour?.();
      }
    });

    // 3-Point Warm/Cool Lighting Rig
    this.hemiLight = new THREE.HemisphereLight(0x9bd0f5, 0x4d6b3c, 0.75);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xfff4dc, 2.2);
    this.sunLight.position.set(110, 140, 80);
    this.sunLight.castShadow = !this.isSoftwareGl;
    this.sunLight.shadow.mapSize.set(2048, 2048);
    this.sunLight.shadow.camera.near = 20;
    this.sunLight.shadow.camera.far = 420;
    const d = 175;
    this.sunLight.shadow.camera.left = -d;
    this.sunLight.shadow.camera.right = d;
    this.sunLight.shadow.camera.top = d;
    this.sunLight.shadow.camera.bottom = -d;
    this.sunLight.shadow.bias = -0.0005;
    this.sunLight.shadow.normalBias = 0.02;
    this.scene.add(this.sunLight);

    this.rimLight = new THREE.DirectionalLight(0xbfe3ff, 0.6);
    this.rimLight.position.set(-90, 60, -120);
    this.scene.add(this.rimLight);

    // Build Procedural Materials, Corridor Infrastructure, and 11 Zones
    this.materials = createCorridorMaterials(this.renderer, this.isSoftwareGl);
    this.infra = buildCorridorInfrastructure(this.scene, this.materials);
    this.zones = buildAllCorridorZones(this.scene, this.materials);

    // Index scene meshes for CAD Blueprint Wireframe & Exploded Assembly toggles
    this.scene.traverse((obj) => {
      if (typeof obj.userData.explodeOffsetY === 'number') {
        this.explodableItems.push({
          obj,
          baseY: obj.position.y,
          offsetY: obj.userData.explodeOffsetY,
        });
      }
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        if (mesh.material && !(mesh.material instanceof THREE.MeshBasicMaterial && !mesh.visible)) {
          this.meshMaterialRecords.push({ mesh, origMaterial: mesh.material });
        }
      }
    });
    // Also lift median solar canopies slightly in Exploded mode to reveal hinge mounts
    for (let i = 0; i < this.infra.solarWingPivots.length; i++) {
      const pivot = this.infra.solarWingPivots[i];
      this.explodableItems.push({ obj: pivot, baseY: pivot.position.y, offsetY: 3.2 });
    }

    // Configure Auto-Drive Corridor Tour Spline from Zone 1 -> Zone 11
    this.tourCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-18, 26, 178),
      new THREE.Vector3(-22, 22, 134),
      new THREE.Vector3(24, 22, 108),
      new THREE.Vector3(16, 24, 78),
      new THREE.Vector3(-22, 22, 54),
      new THREE.Vector3(26, 22, 16),
      new THREE.Vector3(-18, 22, -6),
      new THREE.Vector3(26, 24, -46),
      new THREE.Vector3(24, 22, -88),
      new THREE.Vector3(-24, 24, -112),
      new THREE.Vector3(28, 36, -138),
      new THREE.Vector3(-14, 34, -182),
    ]);

    this.tourLookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-16, 4, 135),
      new THREE.Vector3(8, 4, 114),
      new THREE.Vector3(12, 6, 82),
      new THREE.Vector3(-26, 5, 68),
      new THREE.Vector3(26, 4, 38),
      new THREE.Vector3(26, 6, 2),
      new THREE.Vector3(-24, 4, 12),
      new THREE.Vector3(34, 5, -42),
      new THREE.Vector3(26, 4, -86),
      new THREE.Vector3(-30, 2, -106),
      new THREE.Vector3(-8, 4, -158),
      new THREE.Vector3(0, 3, -205),
    ]);

    this.raycaster.layers.set(1);

    this.bindEvents();

    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.startLoop();
  }

  private bindEvents() {
    window.addEventListener('resize', this.handleResize);
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    canvas.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('webglcontextlost', this.handleContextLost);
    canvas.addEventListener('webglcontextrestored', this.handleContextRestored);
  }

  private handleResize = () => {
    if (this.disposed) return;
    const width = this.container.clientWidth || window.innerWidth;
    const height = this.container.clientHeight || window.innerHeight;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  };

  private handlePointerDown = (e: PointerEvent) => {
    this.pointerDownPos.set(e.clientX, e.clientY);
  };

  private handlePointerUp = (e: PointerEvent) => {
    const dx = e.clientX - this.pointerDownPos.x;
    const dy = e.clientY - this.pointerDownPos.y;
    if (dx * dx + dy * dy > 36) return; // Dragging orbit, not a click

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.zones.raycastTargets, false);
    if (hits.length > 0) {
      const zoneId = hits[0].object.userData.zoneId as string | undefined;
      const zone = CORRIDOR_ZONES.find((z) => z.id === zoneId);
      if (zone) {
        this.focusZone(zone);
        this.callbacks.onSelectZone(zone);
      }
    }
  };

  private handlePointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - this.lastHoverCheck < 65) return;
    this.lastHoverCheck = now;

    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.zones.raycastTargets, false);
    this.renderer.domElement.style.cursor = hits.length > 0 ? 'pointer' : 'grab';
  };

  private handleContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLossChange?.(true);
  };

  private handleContextRestored = () => {
    this.callbacks.onContextLossChange?.(false);
  };

  public focusZone(zone: CorridorZone) {
    this.autoTourActive = false;
    this.cameraGoalPos = new THREE.Vector3(...zone.cameraPos);
    this.cameraGoalTarget = new THREE.Vector3(...zone.cameraTarget);
  }

  public resetOverview() {
    this.autoTourActive = false;
    this.cameraGoalPos = new THREE.Vector3(-72, 62, 165);
    this.cameraGoalTarget = new THREE.Vector3(6, 4, 24);
  }

  public setAutoTour(active: boolean) {
    this.autoTourActive = active;
    if (active) {
      this.cameraGoalPos = null;
      this.cameraGoalTarget = null;
    }
  }

  public setLightingMode(mode: 'day' | 'night') {
    this.targetLightingNight = mode === 'night' ? 1 : 0;
  }

  public setCycloneMode(enabled: boolean) {
    this.targetCyclone = enabled ? 1 : 0;
  }

  public setExplodedMode(enabled: boolean) {
    this.targetExploded = enabled ? 1 : 0;
  }

  public setWireframeMode(enabled: boolean) {
    this.wireframeActive = enabled;
    for (let i = 0; i < this.meshMaterialRecords.length; i++) {
      const rec = this.meshMaterialRecords[i];
      rec.mesh.material = enabled ? this.cadWireframeMat : rec.origMaterial;
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) return;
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

  private startLoop() {
    const tick = () => {
      if (this.disposed) return;

      const delta = Math.min(this.clock.getDelta(), 0.08);
      const elapsed = this.clock.getElapsedTime();

      // 1. Damped Night & Cyclone Simulations
      this.currentNightFactor = THREE.MathUtils.damp(
        this.currentNightFactor,
        this.targetLightingNight,
        3.2,
        delta,
      );
      this.currentCycloneFactor = THREE.MathUtils.damp(
        this.currentCycloneFactor,
        this.targetCyclone,
        3.8,
        delta,
      );
      this.currentExplodedFactor = THREE.MathUtils.damp(
        this.currentExplodedFactor,
        this.targetExploded,
        4.2,
        delta,
      );

      // Apply smooth Exploded CAD Assembly vertical offset
      for (let i = 0; i < this.explodableItems.length; i++) {
        const item = this.explodableItems[i];
        item.obj.position.y = item.baseY + item.offsetY * this.currentExplodedFactor;
      }

      // Fold median mono-pole solar canopies flat (0 rad) in Cyclone Mode (200 km/h)
      const targetTilt = THREE.MathUtils.lerp(0.28, 0.0, this.currentCycloneFactor);
      for (let i = 0; i < this.infra.solarWingPivots.length; i++) {
        this.infra.solarWingPivots[i].rotation.z = targetTilt;
      }

      // Sky, fog & lights interpolation
      if (this.wireframeActive) {
        _currentSky.copy(_skyBlueprint);
      } else {
        _currentSky.copy(_skyDay).lerp(_skyNight, this.currentNightFactor);
        if (this.currentCycloneFactor > 0.01) {
          _currentSky.lerp(_skyCyclone, this.currentCycloneFactor * (1 - this.currentNightFactor * 0.6) * 0.65);
        }
      }
      (this.scene.background as THREE.Color).copy(_currentSky);
      this.fog.color.copy(_currentSky);
      this.fog.density = 0.0021 + this.currentCycloneFactor * 0.0014;

      this.sunLight.color.copy(_sunDayColor).lerp(_sunNightColor, this.currentNightFactor);
      this.sunLight.intensity =
        THREE.MathUtils.lerp(2.2, 0.45, this.currentNightFactor) *
        (1 - this.currentCycloneFactor * 0.35);
      this.hemiLight.color.copy(_hemiDaySky).lerp(_hemiNightSky, this.currentNightFactor);
      this.hemiLight.groundColor.copy(_hemiDayGround).lerp(_hemiNightGround, this.currentNightFactor);
      this.hemiLight.intensity = THREE.MathUtils.lerp(0.75, 0.38, this.currentNightFactor);

      // Nighttime emissive illumination on streetlights, glass pods, hydro racks & vehicle lights
      this.materials.streetLightBulb.emissiveIntensity = 0.25 + this.currentNightFactor * 2.4;
      this.materials.warmInteriorGlow.emissiveIntensity = 0.28 + this.currentNightFactor * 1.4;
      this.materials.hydroGrowGlow.emissiveIntensity = 0.65 + this.currentNightFactor * 1.1;
      this.materials.headlightGlow.emissiveIntensity = 0.5 + this.currentNightFactor * 2.1;
      this.materials.updateLedBillboard(elapsed, this.currentNightFactor);

      // 2. Dynamic Actors & Animations
      this.infra.updateTraffic(delta);
      this.infra.updatePalms(elapsed, this.currentCycloneFactor);
      this.infra.updateVawts(delta, this.currentCycloneFactor);
      this.zones.updateZones(elapsed, delta, this.currentCycloneFactor);

      // 3. Camera Transitions or Auto-Drive Tour
      if (this.autoTourActive) {
        this.tourProgress = (this.tourProgress + delta * 0.022) % 1;
        this.tourCurve.getPointAt(this.tourProgress, _vec3A);
        this.tourLookCurve.getPointAt(this.tourProgress, _vec3B);

        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, _vec3A.x, 3.0, delta);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, _vec3A.y, 3.0, delta);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, _vec3A.z, 3.0, delta);

        this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, _vec3B.x, 3.5, delta);
        this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, _vec3B.y, 3.5, delta);
        this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, _vec3B.z, 3.5, delta);

        // Identify closest zone to tour look target
        let nearest = CORRIDOR_ZONES[0];
        let minDist = Infinity;
        for (let i = 0; i < CORRIDOR_ZONES.length; i++) {
          const z = CORRIDOR_ZONES[i];
          const dist = Math.hypot(
            _vec3B.x - z.worldPos[0],
            _vec3B.z - z.worldPos[2],
          );
          if (dist < minDist) {
            minDist = dist;
            nearest = z;
          }
        }
        if (nearest.id !== this.lastTourZoneId) {
          this.lastTourZoneId = nearest.id;
          this.callbacks.onTourZoneChange?.(nearest);
        }
      } else if (this.cameraGoalPos && this.cameraGoalTarget) {
        this.camera.position.x = THREE.MathUtils.damp(this.camera.position.x, this.cameraGoalPos.x, 4.5, delta);
        this.camera.position.y = THREE.MathUtils.damp(this.camera.position.y, this.cameraGoalPos.y, 4.5, delta);
        this.camera.position.z = THREE.MathUtils.damp(this.camera.position.z, this.cameraGoalPos.z, 4.5, delta);

        this.controls.target.x = THREE.MathUtils.damp(this.controls.target.x, this.cameraGoalTarget.x, 5.0, delta);
        this.controls.target.y = THREE.MathUtils.damp(this.controls.target.y, this.cameraGoalTarget.y, 5.0, delta);
        this.controls.target.z = THREE.MathUtils.damp(this.controls.target.z, this.cameraGoalTarget.z, 5.0, delta);

        if (
          this.camera.position.distanceToSquared(this.cameraGoalPos) < 0.15 &&
          this.controls.target.distanceToSquared(this.cameraGoalTarget) < 0.15
        ) {
          this.cameraGoalPos = null;
          this.cameraGoalTarget = null;
        }
      }

      this.controls.update();
      this.renderer.render(this.scene, this.camera);

      if (this.isSoftwareGl) {
        this.afterDraw(tick);
      } else {
        this.frameId = requestAnimationFrame(tick);
      }
    };

    tick();
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);

    window.removeEventListener('resize', this.handleResize);
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
    canvas.removeEventListener('pointerup', this.handlePointerUp);
    canvas.removeEventListener('pointermove', this.handlePointerMove);
    canvas.removeEventListener('webglcontextlost', this.handleContextLost);
    canvas.removeEventListener('webglcontextrestored', this.handleContextRestored);

    this.controls.dispose();
    this.materials.dispose();
    this.cadWireframeMat.dispose();
    this.scene.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        const mesh = obj as THREE.Mesh;
        mesh.geometry?.dispose();
      }
    });
    this.renderer.dispose();
    if (canvas.parentElement === this.container) {
      this.container.removeChild(canvas);
    }
  }
}
