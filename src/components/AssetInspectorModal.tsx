import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ChevronDown, ChevronUp, RotateCw, Grid3X3, X } from 'lucide-react';
import { buildEnemyRig, buildSovereignRig, buildWeaponMesh } from '../game/models';
import { buildSculptedChest, buildSculptedThrone } from '../game/sculpt';
import { createDarkOakTexture, createForgedMetalTexture } from '../game/textures';
import { REGIONS } from '../game/data';
import { WeaponId } from '../game/types';

type CameraPresetId = 'front' | 'side' | 'rear' | 'three_quarter' | 'closeup';
type AssetId = 'sovereign' | 'weapon' | 'boss' | 'hound' | 'throne' | 'chest';

interface PresetDef {
  id: CameraPresetId;
  label: string;
  pos: [number, number, number];
  target: [number, number, number];
}

const ASSET_PRESETS: Record<AssetId, PresetDef[]> = {
  sovereign: [
    { id: 'front', label: '1. Front', pos: [0, 1.48, 4.65], target: [0, 1.24, 0] },
    { id: 'side', label: '2. Side', pos: [4.65, 1.48, 0.05], target: [0, 1.24, 0] },
    { id: 'rear', label: '3. Rear', pos: [0, 1.5, -4.65], target: [0, 1.24, 0] },
    { id: 'three_quarter', label: '4. Three-Quarter', pos: [3.2, 1.95, 3.65], target: [0, 1.24, 0] },
    { id: 'closeup', label: '5. Close-Up', pos: [0.58, 1.96, 1.42], target: [0, 1.72, 0.04] },
  ],
  weapon: [
    { id: 'front', label: '1. Front', pos: [0, 1.35, 4.9], target: [0, 1.35, 0] },
    { id: 'side', label: '2. Side', pos: [4.8, 1.35, 0], target: [0, 1.35, 0] },
    { id: 'rear', label: '3. Rear', pos: [0, 1.35, -4.9], target: [0, 1.35, 0] },
    { id: 'three_quarter', label: '4. Three-Quarter', pos: [2.8, 2.05, 3.8], target: [0, 1.32, 0] },
    { id: 'closeup', label: '5. Close-Up', pos: [0.46, 0.72, 1.55], target: [0, 0.62, 0] },
  ],
  boss: [
    { id: 'front', label: '1. Front', pos: [0, 2.1, 6.2], target: [0, 1.72, 0] },
    { id: 'side', label: '2. Side', pos: [6.2, 2.1, 0.1], target: [0, 1.72, 0] },
    { id: 'rear', label: '3. Rear', pos: [0, 2.15, -6.2], target: [0, 1.72, 0] },
    { id: 'three_quarter', label: '4. Three-Quarter', pos: [4.2, 2.6, 4.8], target: [0, 1.72, 0] },
    { id: 'closeup', label: '5. Close-Up', pos: [0.95, 2.65, 2.15], target: [0, 2.35, 0.05] },
  ],
  hound: [
    { id: 'front', label: '1. Front', pos: [0, 1.25, 4.2], target: [0, 0.95, 0.15] },
    { id: 'side', label: '2. Side', pos: [4.2, 1.25, 0.1], target: [0, 0.95, 0.1] },
    { id: 'rear', label: '3. Rear', pos: [0, 1.3, -4.2], target: [0, 0.95, 0] },
    { id: 'three_quarter', label: '4. Three-Quarter', pos: [2.8, 1.65, 3.2], target: [0, 0.95, 0.15] },
    { id: 'closeup', label: '5. Close-Up', pos: [0.85, 1.32, 2.05], target: [0, 1.08, 1.05] },
  ],
  throne: [
    { id: 'front', label: '1. Front', pos: [0, 2.4, 7.6], target: [0, 1.9, -0.1] },
    { id: 'side', label: '2. Side', pos: [7.6, 2.4, 0], target: [0, 1.9, -0.1] },
    { id: 'rear', label: '3. Rear', pos: [0, 2.5, -7.6], target: [0, 1.9, -0.1] },
    { id: 'three_quarter', label: '4. Three-Quarter', pos: [4.8, 3.1, 5.8], target: [0, 1.85, -0.1] },
    { id: 'closeup', label: '5. Close-Up', pos: [1.55, 2.05, 2.45], target: [0, 1.35, 0.15] },
  ],
  chest: [
    { id: 'front', label: '1. Front', pos: [0, 0.95, 3.1], target: [0, 0.55, 0] },
    { id: 'side', label: '2. Side', pos: [3.1, 0.95, 0], target: [0, 0.55, 0] },
    { id: 'rear', label: '3. Rear', pos: [0, 0.95, -3.1], target: [0, 0.55, 0] },
    { id: 'three_quarter', label: '4. Three-Quarter', pos: [2.1, 1.45, 2.3], target: [0, 0.52, 0] },
    { id: 'closeup', label: '5. Close-Up', pos: [0.55, 0.72, 1.25], target: [0, 0.55, 0.42] },
  ],
};

interface AssetInspectorModalProps {
  initialWeapon: WeaponId;
  onClose: () => void;
}

const isSoftwareGl = (() => {
  if (typeof document === 'undefined') return false;
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
  const gpu = String(gl.getParameter(param));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
})();

const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();

export const AssetInspectorModal: React.FC<AssetInspectorModalProps> = ({
  initialWeapon,
  onClose,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [asset, setAsset] = useState<AssetId>('sovereign');
  const [preset, setPreset] = useState<CameraPresetId>('three_quarter');
  const [turntable, setTurntable] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const [dockOpen, setDockOpen] = useState(true);
  const [stats, setStats] = useState<{ tris: number; verts: number; meshes: number }>({
    tris: 0,
    verts: 0,
    meshes: 0,
  });

  const assetRef = useRef(asset);
  const presetRef = useRef(preset);
  const turntableRef = useRef(turntable);
  const wireframeRef = useRef(wireframe);
  const transitionActiveRef = useRef(true);
  const weaponIdRef = useRef(initialWeapon);

  assetRef.current = asset;
  presetRef.current = preset;
  turntableRef.current = turntable;
  wireframeRef.current = wireframe;

  const sceneApiRef = useRef<{
    loadAsset: (id: AssetId) => void;
    applyWireframe: (wf: boolean) => void;
    jumpPreset: (a: AssetId, p: CameraPresetId) => void;
  } | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x0c0b12);
    scene.fog = new THREE.FogExp2(0x0c0b12, 0.042);

    // Mandatory Studio PMREM Environment Reflections
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(
      36,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.08,
      60,
    );
    camera.position.set(3.2, 1.95, 3.65);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.minDistance = 0.65;
    controls.maxDistance = 12;
    controls.maxPolarAngle = Math.PI * 0.56;
    controls.target.set(0, 1.24, 0);
    controls.update();

    controls.addEventListener('start', () => {
      transitionActiveRef.current = false;
    });

    // Balanced 3-point warm/cool studio lighting rig
    const hemi = new THREE.HemisphereLight(0xb8c8f0, 0x2a2024, 1.05);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff0dc, 2.8);
    key.position.set(4.5, 7.2, 5.2);
    key.castShadow = !isSoftwareGl;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.near = 1;
    key.shadow.camera.far = 20;
    key.shadow.camera.left = -3.8;
    key.shadow.camera.right = 3.8;
    key.shadow.camera.top = 4.6;
    key.shadow.camera.bottom = -1.2;
    key.shadow.bias = -0.0005;
    key.shadow.normalBias = 0.025;
    scene.add(key);

    const fill = new THREE.DirectionalLight(0x889ed8, 1.15);
    fill.position.set(-5.2, 3.2, 2.8);
    scene.add(fill);

    const rim = new THREE.DirectionalLight(0xe6b8ff, 1.85);
    rim.position.set(-1.6, 4.8, -5.6);
    scene.add(rim);

    // Subtle dark architectural studio floor + beveled stone turntable plinth
    const floor = new THREE.Mesh(
      new THREE.CircleGeometry(18, 48),
      new THREE.MeshStandardMaterial({ color: 0x100f16, roughness: 0.78, metalness: 0.16 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.18;
    floor.receiveShadow = true;
    scene.add(floor);

    const plinthProfile = [
      new THREE.Vector2(0.01, -0.18),
      new THREE.Vector2(1.42, -0.18),
      new THREE.Vector2(1.42, -0.11),
      new THREE.Vector2(1.34, -0.06),
      new THREE.Vector2(1.28, -0.06),
      new THREE.Vector2(1.24, 0.0),
      new THREE.Vector2(0.01, 0.0),
    ];
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0x1e1a26,
      roughness: 0.56,
      metalness: 0.34,
    });
    const plinth = new THREE.Mesh(new THREE.LatheGeometry(plinthProfile, 48), plinthMat);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    scene.add(plinth);

    const plinthRing = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.012, 8, 64),
      new THREE.MeshStandardMaterial({ color: 0xc8a86b, metalness: 0.92, roughness: 0.24 }),
    );
    plinthRing.rotation.x = Math.PI / 2;
    plinthRing.position.y = 0.002;
    scene.add(plinthRing);

    const holder = new THREE.Group();
    scene.add(holder);

    const originalMaterials = new WeakMap<THREE.Material, boolean>();

    const applyWireframe = (wf: boolean) => {
      holder.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const m = obj as THREE.Mesh;
          const mats = Array.isArray(m.material) ? m.material : [m.material];
          mats.forEach((mat) => {
            if ('wireframe' in mat) {
              const sm = mat as THREE.MeshStandardMaterial;
              if (!originalMaterials.has(sm)) originalMaterials.set(sm, sm.wireframe);
              sm.wireframe = wf || originalMaterials.get(sm) || false;
              sm.needsUpdate = true;
            }
          });
        }
      });
    };

    const loadAsset = (id: AssetId) => {
      while (holder.children.length > 0) holder.remove(holder.children[0]);
      holder.rotation.set(0, 0, 0);

      if (id === 'sovereign') {
        const rig = buildSovereignRig(weaponIdRef.current, maxAnisotropy);
        // Natural heroic contrapposto pose for inspection
        rig.rightArm.rotation.set(-0.28, -0.1, 0.14);
        rig.leftArm.rotation.set(0.12, 0.1, -0.12);
        rig.auraRing.visible = false;
        rig.root.position.y = 0.02;
        holder.add(rig.root);
      } else if (id === 'weapon') {
        const glowMat = new THREE.MeshStandardMaterial({
          color: 0xb47bff,
          emissive: 0x8f4de6,
          emissiveIntensity: 1.45,
          metalness: 0.4,
          roughness: 0.24,
        });
        const w = buildWeaponMesh('griefbringer', glowMat, false);
        w.position.set(0, 0.92, 0);
        w.rotation.set(0, 0, -0.18);
        w.scale.setScalar(0.92);
        w.traverse((o) => {
          if ((o as THREE.Mesh).isMesh) {
            o.castShadow = true;
            o.receiveShadow = true;
          }
        });
        holder.add(w);
      } else if (id === 'boss') {
        const region = REGIONS[0];
        const boss = buildEnemyRig('boss', region);
        boss.hpBarGroup.visible = false;
        boss.root.position.y = 0.02;
        holder.add(boss.root);
      } else if (id === 'hound') {
        const region = REGIONS[0];
        const hound = buildEnemyRig('hound', region);
        hound.hpBarGroup.visible = false;
        hound.root.position.y = 0.02;
        holder.add(hound.root);
      } else if (id === 'throne') {
        const metalTex = createForgedMetalTexture(maxAnisotropy);
        const ironMat = new THREE.MeshStandardMaterial({
          color: 0x262934,
          normalMap: metalTex.normalMap,
          roughnessMap: metalTex.roughnessMap,
          metalness: 0.86,
          roughness: 0.34,
        });
        const brassMat = new THREE.MeshStandardMaterial({
          color: 0xc8a45c,
          normalMap: metalTex.normalMap,
          roughnessMap: metalTex.roughnessMap,
          metalness: 0.9,
          roughness: 0.24,
        });
        const velvetMat = new THREE.MeshStandardMaterial({
          color: 0x621826,
          roughness: 0.92,
          metalness: 0.04,
        });
        const throne = buildSculptedThrone(ironMat, brassMat, velvetMat, 0.72);
        throne.position.y = 0.01;
        holder.add(throne);
      } else {
        const oakTex = createDarkOakTexture(maxAnisotropy);
        const metalTex = createForgedMetalTexture(maxAnisotropy);
        const woodMat = new THREE.MeshStandardMaterial({
          color: 0x6e4a32,
          map: oakTex.map,
          normalMap: oakTex.normalMap,
          roughnessMap: oakTex.roughnessMap,
          roughness: 0.82,
        });
        const goldMat = new THREE.MeshStandardMaterial({
          color: 0xd4aa52,
          normalMap: metalTex.normalMap,
          roughnessMap: metalTex.roughnessMap,
          metalness: 0.88,
          roughness: 0.24,
        });
        const { baseGroup } = buildSculptedChest(woodMat, goldMat);
        baseGroup.position.y = 0.01;
        holder.add(baseGroup);
      }

      // Compute exact triangle & vertex metrics directly from reconstructed BufferGeometry
      let tris = 0;
      let verts = 0;
      let meshes = 0;
      holder.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh && obj.visible) {
          const geo = (obj as THREE.Mesh).geometry;
          if (geo?.attributes?.position) {
            verts += geo.attributes.position.count;
            tris += geo.index ? geo.index.count / 3 : geo.attributes.position.count / 3;
            meshes++;
          }
        }
      });
      setStats({ tris: Math.round(tris), verts, meshes });
      applyWireframe(wireframeRef.current);
    };

    const jumpPreset = (a: AssetId, p: CameraPresetId) => {
      const def = ASSET_PRESETS[a].find((x) => x.id === p) ?? ASSET_PRESETS[a][3];
      _targetPos.set(def.pos[0], def.pos[1], def.pos[2]);
      _targetLook.set(def.target[0], def.target[1], def.target[2]);
      transitionActiveRef.current = true;
    };

    sceneApiRef.current = { loadAsset, applyWireframe, jumpPreset };
    loadAsset(assetRef.current);
    jumpPreset(assetRef.current, presetRef.current);
    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'h' || e.key === 'H') setDockOpen((v) => !v);
      else if (e.key === '1') { setPreset('front'); jumpPreset(assetRef.current, 'front'); }
      else if (e.key === '2') { setPreset('side'); jumpPreset(assetRef.current, 'side'); }
      else if (e.key === '3') { setPreset('rear'); jumpPreset(assetRef.current, 'rear'); }
      else if (e.key === '4') { setPreset('three_quarter'); jumpPreset(assetRef.current, 'three_quarter'); }
      else if (e.key === '5') { setPreset('closeup'); jumpPreset(assetRef.current, 'closeup'); }
      else if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    let frameId = 0;
    let lastTime = performance.now();
    let disposed = false;

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = () => {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (turntableRef.current) {
        holder.rotation.y += dt * 0.55;
      }
      if (transitionActiveRef.current) {
        const lambda = 7.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetPos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetPos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetPos.z, lambda, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetLook.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetLook.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetLook.z, lambda, dt);
        if (
          camera.position.distanceTo(_targetPos) < 0.02 &&
          controls.target.distanceTo(_targetLook) < 0.02
        ) {
          transitionActiveRef.current = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('keydown', onKeyDown);
      controls.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [onClose]);

  const selectAsset = (id: AssetId) => {
    setAsset(id);
    setPreset('three_quarter');
    sceneApiRef.current?.loadAsset(id);
    sceneApiRef.current?.jumpPreset(id, 'three_quarter');
  };

  const selectPreset = (p: CameraPresetId) => {
    setPreset(p);
    setTurntable(false);
    sceneApiRef.current?.jumpPreset(asset, p);
  };

  const toggleWireframe = () => {
    setWireframe((v) => {
      const next = !v;
      sceneApiRef.current?.applyWireframe(next);
      return next;
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0c0b12]">
      {/* Isolated Fullscreen WebGL Viewport */}
      <div ref={mountRef} className="w-full h-full" />

      {/* Minimal Top-Left Title / Mesh Spec Badge */}
      <div className="fixed top-5 left-5 z-10 pointer-events-none select-none">
        <div className="bg-[#0a0810]/88 border border-[#c8a86b]/40 px-4 py-2.5">
          <div className="font-display text-xs tracking-[0.22em] uppercase text-[#f0d28d]">
            3D Asset Turntable Studio
          </div>
          <div className="mt-1 flex items-center gap-3 text-[10px] font-mono text-[#c8beb0] tabular-nums">
            <span>{stats.tris.toLocaleString()} tris</span>
            <span>·</span>
            <span>{stats.verts.toLocaleString()} verts</span>
            <span>·</span>
            <span>{stats.meshes} meshes</span>
          </div>
        </div>
      </div>

      {/* Top-Right Close Button */}
      <button
        onClick={onClose}
        className="fixed top-5 right-5 z-10 flex items-center gap-2 px-3.5 py-2 text-xs font-display tracking-[0.16em] uppercase bg-[#0a0810]/90 text-[#f2e7cf] border border-[#c8a86b]/55 hover:border-[#f5d58c] hover:bg-[#1a1428] transition-colors cursor-pointer"
      >
        <X className="w-3.5 h-3.5" />
        Close
      </button>

      {/* Unified Collapsible Bottom Control Dock (Zero Viewport Occlusion) */}
      <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center max-w-[94vw]">
        <button
          onClick={() => setDockOpen((v) => !v)}
          className="flex items-center gap-1.5 px-3.5 py-1 text-[10px] font-mono tracking-[0.16em] uppercase bg-[#0a0810]/92 text-[#c8beb0] border border-b-0 border-[#c8a86b]/40 hover:text-[#f0d28d] cursor-pointer"
        >
          {dockOpen ? (
            <>
              <ChevronDown className="w-3 h-3" /> Hide Controls [H]
            </>
          ) : (
            <>
              <ChevronUp className="w-3 h-3" /> Show Controls [H]
            </>
          )}
        </button>

        {dockOpen && (
          <div className="bg-[#0a0810]/94 border border-[#c8a86b]/45 px-3 py-2.5 flex flex-wrap items-center justify-center gap-2 shadow-[0_14px_40px_rgba(0,0,0,0.85)]">
            {/* Asset Switcher */}
            <div className="flex items-center border border-[#c8a86b]/25">
              {(
                [
                  { id: 'sovereign', label: 'Sovereign' },
                  { id: 'weapon', label: 'Griefbringer' },
                  { id: 'boss', label: 'Boss' },
                  { id: 'hound', label: 'Hound' },
                  { id: 'throne', label: 'Throne' },
                  { id: 'chest', label: 'Chest' },
                ] as { id: AssetId; label: string }[]
              ).map((item) => (
                <button
                  key={item.id}
                  onClick={() => selectAsset(item.id)}
                  className={`px-2.5 py-1.5 text-[10.5px] font-display tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                    asset === item.id
                      ? 'bg-[#c8a86b]/24 text-[#f5d58c]'
                      : 'text-[#c8beb0] hover:bg-white/5 hover:text-[#f2ece1]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <div className="h-5 w-px bg-[#c8a86b]/25 hidden sm:block" />

            {/* 5 Mandatory Camera Presets */}
            <div className="flex flex-wrap items-center justify-center gap-1">
              {ASSET_PRESETS[asset].map((p) => (
                <button
                  key={p.id}
                  onClick={() => selectPreset(p.id)}
                  className={`px-2.5 py-1.5 text-[10.5px] font-mono border transition-colors cursor-pointer ${
                    preset === p.id
                      ? 'bg-[#b47bff]/22 border-[#b47bff]/70 text-[#efe6ff]'
                      : 'bg-[#120f1a]/90 border-white/10 text-[#c8beb0] hover:border-[#c8a86b]/55 hover:text-[#f2ece1]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>

            <div className="h-5 w-px bg-[#c8a86b]/25 hidden sm:block" />

            {/* Turntable & Wireframe Topology Toggles */}
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setTurntable((v) => !v)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[10.5px] font-mono border transition-colors cursor-pointer ${
                  turntable
                    ? 'bg-[#c8a86b]/22 border-[#c8a86b]/70 text-[#f5d58c]'
                    : 'bg-[#120f1a]/90 border-white/10 text-[#c8beb0] hover:text-[#f2ece1]'
                }`}
              >
                <RotateCw className="w-3 h-3" /> Spin
              </button>
              <button
                onClick={toggleWireframe}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[10.5px] font-mono border transition-colors cursor-pointer ${
                  wireframe
                    ? 'bg-[#c8382b]/28 border-[#e6485e]/70 text-[#ffd6dc]'
                    : 'bg-[#120f1a]/90 border-white/10 text-[#c8beb0] hover:text-[#f2ece1]'
                }`}
              >
                <Grid3X3 className="w-3 h-3" /> Wireframe
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
