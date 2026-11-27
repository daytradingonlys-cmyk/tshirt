import React, { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  TShirtCut,
  FabricMaterial,
  GSMTier,
  PlacedSticker,
  GarmentFitOption,
  GarmentDetails,
} from '../types/apparel';
import { GARMENT_FITS } from '../data/apparelData';
import { buildMaleFashionModel, MaleModelHandle } from '../three/maleModelBuilder';
import { createGarmentMaterialBundle, FabricMaterialBundle } from '../three/fabricMaterials';
import { buildThreeDTShirt, GarmentBuildResult } from '../three/garmentBuilder';
import { projectStickerOntoGarment } from '../three/decalProjector';
import { RotateCw, ZoomIn, ZoomOut, Camera, RotateCcw } from 'lucide-react';

interface ThreeTShirtViewerProps {
  selectedCut: TShirtCut;
  selectedFit: GarmentFitOption;
  selectedMaterial: FabricMaterial;
  selectedGsm: GSMTier;
  colorHex: string;
  garmentDetails: GarmentDetails;
  stickers: PlacedSticker[];
  activePlacementView?: string;
  onSnapshotTaken?: (dataUrl: string) => void;
}

type PresetView = 'full' | 'front' | 'back' | 'left' | 'right' | 'angle';

const CAMERA_PRESETS: Record<
  PresetView,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  full: { pos: [0.15, 1.05, 3.08], target: [0, 0.94, 0] },
  front: { pos: [0, 1.24, 1.92], target: [0, 1.20, 0] },
  back: { pos: [0, 1.24, -1.92], target: [0, 1.20, 0] },
  left: { pos: [1.85, 1.24, 0.15], target: [0.06, 1.20, 0] },
  right: { pos: [-1.85, 1.24, 0.15], target: [-0.06, 1.20, 0] },
  angle: { pos: [1.38, 1.26, 1.56], target: [0, 1.15, 0] },
};

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function createStudioContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(15, 23, 42, 0.36)');
  grad.addColorStop(0.45, 'rgba(15, 23, 42, 0.16)');
  grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export const ThreeTShirtViewer: React.FC<ThreeTShirtViewerProps> = ({
  selectedCut,
  selectedFit,
  selectedMaterial,
  selectedGsm,
  colorHex,
  garmentDetails,
  stickers,
  activePlacementView,
  onSnapshotTaken,
}) => {
  const mountRef = useRef<HTMLDivElement>(null);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);
  const maxAnisoRef = useRef<number>(4);
  const isSoftwareGlRef = useRef<boolean>(false);

  const maleModelRef = useRef<MaleModelHandle | null>(null);
  const garmentHandleRef = useRef<GarmentBuildResult | null>(null);
  const materialBundleRef = useRef<FabricMaterialBundle | null>(null);
  const decalsGroupRef = useRef<THREE.Group | null>(null);
  const decalDisposersRef = useRef<(() => void)[]>([]);
  const decalBuildIdRef = useRef<number>(0);

  // Camera smooth transition state
  const camTransitionRef = useRef<{
    active: boolean;
    targetPos: THREE.Vector3;
    targetLook: THREE.Vector3;
  }>({
    active: false,
    targetPos: new THREE.Vector3(...CAMERA_PRESETS.full.pos),
    targetLook: new THREE.Vector3(...CAMERA_PRESETS.full.target),
  });

  const [isRotatingAuto, setIsRotatingAuto] = useState<boolean>(false);
  const isRotatingAutoRef = useRef<boolean>(false);
  const [activePresetView, setActivePresetView] = useState<PresetView>('full');
  const [zoomPercent, setZoomPercent] = useState<number>(100);
  const [contextLost, setContextLost] = useState<boolean>(false);

  const requestRenderRef = useRef<() => void>(() => {});

  // Keep autoRotate synced with OrbitControls
  useEffect(() => {
    isRotatingAutoRef.current = isRotatingAuto;
    if (controlsRef.current) {
      controlsRef.current.autoRotate = !isSoftwareGlRef.current && isRotatingAuto;
      requestRenderRef.current();
    }
  }, [isRotatingAuto]);

  // Initialize Three.js Studio Scene once
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    isSoftwareGlRef.current = isSoftwareGl;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 560;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#f5f1ea');
    scene.fog = new THREE.Fog('#f5f1ea', 6.5, 14.0);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.08, 30);
    camera.position.set(...CAMERA_PRESETS.full.pos);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    maxAnisoRef.current = isSoftwareGl
      ? 1
      : Math.min(8, renderer.capabilities.getMaxAnisotropy());

    while (container.firstChild) {
      container.removeChild(container.firstChild);
    }
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // WebGL context safety listeners
    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRenderRef.current();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    // Studio Environment Reflection (RoomEnvironment via PMREM)
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced 360-degree Fashion Photography Studio Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0xfffbf2, 0xcbd5e1, 0.85);
    hemiLight.position.set(0, 4, 0);
    scene.add(hemiLight);

    // Warm Key Light (front-right 45°)
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.55);
    keyLight.position.set(2.4, 3.2, 2.8);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.width = 2048;
    keyLight.shadow.mapSize.height = 2048;
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 10;
    keyLight.shadow.camera.left = -1.2;
    keyLight.shadow.camera.right = 1.2;
    keyLight.shadow.camera.top = 2.2;
    keyLight.shadow.camera.bottom = -0.3;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.015;
    keyLight.target.position.set(0, 1.0, 0);
    scene.add(keyLight);
    scene.add(keyLight.target);

    // Cool Fill Light (front-left)
    const fillLight = new THREE.DirectionalLight(0xeef6ff, 0.78);
    fillLight.position.set(-2.6, 2.1, 2.2);
    fillLight.target.position.set(0, 1.0, 0);
    scene.add(fillLight);
    scene.add(fillLight.target);

    // Back / Rim Light (illuminates back graphic & sculpts hair/shoulders)
    const rimLight = new THREE.DirectionalLight(0xfffbeb, 1.05);
    rimLight.position.set(-0.6, 2.6, -2.8);
    rimLight.target.position.set(0, 1.1, 0);
    scene.add(rimLight);
    scene.add(rimLight.target);

    // Grounded Studio Floor & Radial Contact Shadow
    const floorGeo = new THREE.CircleGeometry(3.2, 64);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#ebe5da'),
      roughness: 0.92,
      metalness: 0.0,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.position.y = -0.001;
    floorMesh.receiveShadow = !isSoftwareGl;
    scene.add(floorMesh);

    const shadowTex = createStudioContactShadowTexture();
    const contactGeo = new THREE.PlaneGeometry(0.95, 0.95);
    contactGeo.rotateX(-Math.PI / 2);
    const contactMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    });
    const contactMesh = new THREE.Mesh(contactGeo, contactMat);
    contactMesh.position.y = 0.002;
    scene.add(contactMesh);

    // Build Adult Male Fashion Model (persistent across garment updates!)
    const modelHandle = buildMaleFashionModel(maxAnisoRef.current);
    scene.add(modelHandle.group);
    maleModelRef.current = modelHandle;

    // Decals container
    const decalsGroup = new THREE.Group();
    decalsGroup.name = 'GarmentDecalsGroup';
    scene.add(decalsGroup);
    decalsGroupRef.current = decalsGroup;

    // OrbitControls for full 360° horizontal & vertical orbit + zoom
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS.full.target);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.enablePan = false;
    controls.enableZoom = true;
    controls.minDistance = 0.95;
    controls.maxDistance = 4.1;
    controls.minPolarAngle = 0.25;
    controls.maxPolarAngle = Math.PI * 0.78;
    controls.rotateSpeed = 0.75;
    controls.zoomSpeed = 0.85;
    controls.autoRotateSpeed = 1.6;
    controls.update();
    controlsRef.current = controls;

    // Render-on-demand scheduler + software WebGL afterDraw pacing
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync?.(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      if (!sync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      gl.flush();
      const poll = () => {
        if (disposed) {
          gl.deleteSync(sync);
          return;
        }
        const state = gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const requestRender = () => {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      frameId = requestAnimationFrame(() => {
        if (disposed) return;
        renderDirty = false;
        const delta = Math.min(0.05, clock.getDelta());

        // Smooth camera preset damping
        let animating = false;
        if (camTransitionRef.current.active) {
          const lambda = 7.5;
          camera.position.x = THREE.MathUtils.damp(
            camera.position.x,
            camTransitionRef.current.targetPos.x,
            lambda,
            delta
          );
          camera.position.y = THREE.MathUtils.damp(
            camera.position.y,
            camTransitionRef.current.targetPos.y,
            lambda,
            delta
          );
          camera.position.z = THREE.MathUtils.damp(
            camera.position.z,
            camTransitionRef.current.targetPos.z,
            lambda,
            delta
          );
          controls.target.x = THREE.MathUtils.damp(
            controls.target.x,
            camTransitionRef.current.targetLook.x,
            lambda,
            delta
          );
          controls.target.y = THREE.MathUtils.damp(
            controls.target.y,
            camTransitionRef.current.targetLook.y,
            lambda,
            delta
          );
          controls.target.z = THREE.MathUtils.damp(
            controls.target.z,
            camTransitionRef.current.targetLook.z,
            lambda,
            delta
          );

          const posDist = camera.position.distanceTo(camTransitionRef.current.targetPos);
          const tgtDist = controls.target.distanceTo(camTransitionRef.current.targetLook);
          if (posDist < 0.004 && tgtDist < 0.004) {
            camera.position.copy(camTransitionRef.current.targetPos);
            controls.target.copy(camTransitionRef.current.targetLook);
            camTransitionRef.current.active = false;
          } else {
            animating = true;
          }
        }

        const updated = controls.update();
        if (updated || controls.autoRotate) {
          animating = true;
        }

        const dist = camera.position.distanceTo(controls.target);
        setZoomPercent(Math.round((3.08 / Math.max(0.95, dist)) * 100));

        renderer.render(scene, camera);

        const done = () => {
          renderBusy = false;
          if (renderDirty || animating || isRotatingAutoRef.current) {
            requestRender();
          }
        };
        if (isSoftwareGl) afterDraw(done);
        else done();
      });
    };
    requestRenderRef.current = requestRender;

    controls.addEventListener('start', () => {
      // Immediately yield scripted preset transition to manual user drag
      camTransitionRef.current.active = false;
      setIsRotatingAuto(false);
    });
    controls.addEventListener('change', () => {
      requestRender();
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    requestRender();

    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      const w = container.clientWidth || 600;
      const h = container.clientHeight || 560;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };
    window.addEventListener('resize', handleResize);

    return () => {
      disposed = true;
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      modelHandle.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      contactGeo.dispose();
      contactMat.dispose();
      shadowTex.dispose();
      envTarget.dispose();
      renderer.dispose();
    };
  }, []);

  // Rebuild 3D Garment & Materials whenever Cut, Fit, Material, GSM, Color, or Details change
  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene) return;

    // Clean up previous garment & materials
    if (garmentHandleRef.current) {
      scene.remove(garmentHandleRef.current.group);
      garmentHandleRef.current.dispose();
      garmentHandleRef.current = null;
    }
    if (materialBundleRef.current) {
      materialBundleRef.current.dispose();
      materialBundleRef.current = null;
    }

    const fitSpec =
      GARMENT_FITS.find((f) => f.id === selectedFit.id) || GARMENT_FITS[0];

    const bundle = createGarmentMaterialBundle(
      selectedMaterial,
      selectedGsm,
      colorHex,
      garmentDetails.stitchingContrast,
      maxAnisoRef.current
    );
    materialBundleRef.current = bundle;

    const garment = buildThreeDTShirt(
      selectedCut,
      fitSpec,
      bundle,
      garmentDetails
    );
    scene.add(garment.group);
    garmentHandleRef.current = garment;

    requestRenderRef.current();
  }, [
    selectedCut,
    selectedFit,
    selectedMaterial,
    selectedGsm,
    colorHex,
    garmentDetails,
  ]);

  // Project Stickers conformally onto the actual 3D Garment surfaces using DecalGeometry
  useEffect(() => {
    const decalsGroup = decalsGroupRef.current;
    const garment = garmentHandleRef.current;
    if (!decalsGroup || !garment) return;

    const buildId = ++decalBuildIdRef.current;

    // Clear old decals
    while (decalsGroup.children.length > 0) {
      decalsGroup.remove(decalsGroup.children[0]);
    }
    decalDisposersRef.current.forEach((d) => d());
    decalDisposersRef.current = [];

    if (!stickers || stickers.length === 0) {
      requestRenderRef.current();
      return;
    }

    (async () => {
      for (const sticker of stickers) {
        const result = await projectStickerOntoGarment(
          sticker,
          garment,
          colorHex,
          maxAnisoRef.current
        );
        if (decalBuildIdRef.current !== buildId) {
          result?.dispose();
          return;
        }
        if (result) {
          decalsGroup.add(result.mesh);
          decalDisposersRef.current.push(result.dispose);
        }
      }
      requestRenderRef.current();
    })();
  }, [
    stickers,
    selectedCut,
    selectedFit,
    selectedGsm,
    colorHex,
    garmentDetails,
  ]);

  const setPresetAngle = useCallback((view: PresetView) => {
    setActivePresetView(view);
    setIsRotatingAuto(false);
    const preset = CAMERA_PRESETS[view];
    camTransitionRef.current.targetPos.set(...preset.pos);
    camTransitionRef.current.targetLook.set(...preset.target);
    camTransitionRef.current.active = true;
    requestRenderRef.current();
  }, []);

  // Automatically frame the active sticker placement when user selects a placement zone
  useEffect(() => {
    if (!activePlacementView) return;
    if (activePlacementView === 'full-back' || activePlacementView === 'back-neck') {
      setPresetAngle('back');
    } else if (activePlacementView === 'left-sleeve') {
      setPresetAngle('left');
    } else if (activePlacementView === 'right-sleeve') {
      setPresetAngle('right');
    } else if (
      activePlacementView === 'left-chest' ||
      activePlacementView === 'chest-center' ||
      activePlacementView === 'large-front'
    ) {
      setPresetAngle('front');
    }
  }, [activePlacementView, setPresetAngle]);

  const handleZoomStep = (delta: number) => {
    const camera = cameraRef.current;
    const controls = controlsRef.current;
    if (!camera || !controls) return;

    camTransitionRef.current.active = false;
    const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
    const currentDist = dir.length();
    const nextDist = Math.max(0.95, Math.min(4.1, currentDist + delta));
    dir.normalize().multiplyScalar(nextDist);
    camera.position.copy(controls.target).add(dir);
    controls.update();
    requestRenderRef.current();
  };

  const captureSnapshot = () => {
    if (!rendererRef.current || !sceneRef.current || !cameraRef.current) return;
    rendererRef.current.render(sceneRef.current, cameraRef.current);
    const dataUrl = rendererRef.current.domElement.toDataURL('image/png');
    if (onSnapshotTaken) {
      onSnapshotTaken(dataUrl);
    }
    const link = document.createElement('a');
    link.download = `WearYourArt-${selectedCut.id}-${selectedFit.id}-${selectedGsm}GSM.png`;
    link.href = dataUrl;
    link.click();
  };

  return (
    <div className="relative w-full h-full flex flex-col items-center justify-center select-none overflow-hidden rounded-3xl border border-amber-200/70 bg-[#f5f1ea] shadow-lg">
      {/* Dedicated WebGL Mount Container (isolated from React HUD siblings) */}
      <div
        ref={mountRef}
        className="w-full h-[500px] md:h-[600px] cursor-grab active:cursor-grabbing relative"
      />

      {contextLost && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#f5f1ea]/95 text-slate-700 text-xs font-semibold">
          Restoring 3D studio viewport...
        </div>
      )}

      {/* Top Overlay: Compact Spec & Studio Actions (Solid surfaces, no backdrop-blur over WebGL) */}
      <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto px-3 py-1.5 rounded-xl bg-white/95 border border-amber-200/80 shadow-sm flex items-center gap-2 text-xs">
          <span
            className="w-3 h-3 rounded-full border border-black/20 shrink-0"
            style={{ backgroundColor: colorHex }}
          />
          <span className="font-bold text-slate-900 whitespace-nowrap">
            {selectedCut.name}
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="font-semibold text-slate-600 whitespace-nowrap">
            {selectedFit.name}
          </span>
          <span className="text-slate-300" aria-hidden="true">·</span>
          <span className="font-mono font-bold text-amber-800 whitespace-nowrap tabular-nums">
            {selectedGsm} GSM
          </span>
        </div>

        <div className="flex items-center gap-1.5 pointer-events-auto">
          <button
            onClick={() => setIsRotatingAuto((v) => !v)}
            title={isRotatingAuto ? 'Pause 360° Rotation' : 'Auto-Rotate 360°'}
            aria-label={isRotatingAuto ? 'Pause 360° Rotation' : 'Auto-Rotate 360°'}
            className={`p-2 rounded-xl transition-colors border shadow-sm cursor-pointer ${
              isRotatingAuto
                ? 'bg-amber-400 text-slate-950 border-amber-500'
                : 'bg-white/95 text-slate-700 hover:text-slate-950 hover:bg-amber-50 border-amber-200'
            }`}
          >
            <RotateCw className={`w-4 h-4 ${isRotatingAuto ? 'animate-spin' : ''}`} />
          </button>
          <button
            onClick={() => setPresetAngle('full')}
            title="Reset Camera (Full Body)"
            aria-label="Reset Camera"
            className="p-2 rounded-xl bg-white/95 hover:bg-amber-50 text-slate-700 hover:text-slate-950 border border-amber-200 transition-colors shadow-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={captureSnapshot}
            title="Download 3D Studio Snapshot"
            aria-label="Download 3D Studio Snapshot"
            className="p-2 rounded-xl bg-white/95 hover:bg-amber-50 text-slate-700 hover:text-slate-950 border border-amber-200 transition-colors shadow-sm cursor-pointer"
          >
            <Camera className="w-4 h-4 text-amber-700" />
          </button>
        </div>
      </div>

      {/* Bottom Viewpoint & Zoom Dock */}
      <div className="absolute bottom-3.5 left-3.5 right-3.5 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="p-1 rounded-xl flex items-center gap-0.5 pointer-events-auto shadow-md border border-amber-200/80 bg-white/95 overflow-x-auto max-w-full">
          {(
            [
              { id: 'full', label: 'Full' },
              { id: 'front', label: 'Front' },
              { id: 'back', label: 'Back' },
              { id: 'left', label: 'Left Arm' },
              { id: 'right', label: 'Right Arm' },
              { id: 'angle', label: '3/4 View' },
            ] as { id: PresetView; label: string }[]
          ).map((btn) => (
            <button
              key={btn.id}
              onClick={() => setPresetAngle(btn.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                activePresetView === btn.id
                  ? 'bg-amber-400 text-slate-950 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-950 hover:bg-amber-50'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="p-1 rounded-xl flex items-center gap-1 pointer-events-auto shadow-md border border-amber-200/80 bg-white/95">
          <button
            onClick={() => handleZoomStep(0.35)}
            title="Zoom Out"
            aria-label="Zoom Out"
            className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-600 hover:text-slate-950 cursor-pointer"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <span className="text-[11px] font-mono font-bold text-amber-900 px-1 tabular-nums min-w-[40px] text-center">
            {zoomPercent}%
          </span>
          <button
            onClick={() => handleZoomStep(-0.35)}
            title="Zoom In"
            aria-label="Zoom In"
            className="p-1.5 rounded-lg hover:bg-amber-50 text-slate-600 hover:text-slate-950 cursor-pointer"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
