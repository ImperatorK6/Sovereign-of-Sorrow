import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { RegionId } from './types';
import {
  createAnimatedFlameSpriteTexture,
  createFoliageAlphaCutoutTexture,
  createLightmapBakeTexture,
  createParallaxHorizonTexture,
} from './textures';

/**
 * Custom GLSL Color Grading & Gothic Split-Toning ShaderPass.
 * Supports dynamic biome tinting, subtle vignette, S-curve contrast, lift/gamma/gain.
 */
export const GothicColorGradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTint: { value: new THREE.Vector3(1.02, 0.99, 1.03) },
    uShadowTint: { value: new THREE.Vector3(0.015, 0.012, 0.032) },
    uHighlightTint: { value: new THREE.Vector3(0.03, 0.02, 0.005) },
    uContrast: { value: 1.08 },
    uSaturation: { value: 1.06 },
    uVignette: { value: 0.24 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform vec3 uTint;
    uniform vec3 uShadowTint;
    uniform vec3 uHighlightTint;
    uniform float uContrast;
    uniform float uSaturation;
    uniform float uVignette;
    varying vec2 vUv;

    void main() {
      vec4 texel = texture2D(tDiffuse, vUv);
      vec3 col = max(texel.rgb, vec3(0.0));

      // Split toning: cool shadows, warm highlights
      float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
      vec3 shadowMask = vec3(1.0 - smoothstep(0.0, 0.45, lum));
      vec3 hiMask = vec3(smoothstep(0.45, 1.0, lum));
      col += shadowMask * uShadowTint + hiMask * uHighlightTint;

      // Subtle S-curve contrast
      col = mix(col, smoothstep(0.0, 1.0, clamp(col, 0.0, 1.0)), 0.14);
      col = (col - 0.5) * uContrast + 0.5;
      col *= uTint;

      // Saturation adjustment
      float g = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(g), col, uSaturation);

      // Soft optical edge vignette
      vec2 d = vUv - 0.5;
      float vig = 1.0 - dot(d, d) * uVignette * 2.2;
      col *= clamp(vig, 0.65, 1.0);

      gl_FragColor = vec4(max(col, vec3(0.0)), texel.a);
    }
  `,
};

export interface BiomeGradePreset {
  tint: [number, number, number];
  shadow: [number, number, number];
  highlight: [number, number, number];
  shaftColor: number;
  parallaxRidge: string;
  parallaxSpire: string;
  foliageTint: number;
  reflectOpacity: number;
  hasPlanarReflect: boolean;
}

export function getBiomeGradePreset(regionId: RegionId | 'fortress'): BiomeGradePreset {
  switch (regionId) {
    case 'fortress':
      return {
        tint: [1.0, 0.99, 1.04],
        shadow: [0.014, 0.014, 0.036],
        highlight: [0.028, 0.018, 0.008],
        shaftColor: 0xc2b8ff,
        parallaxRidge: 'rgba(18, 20, 34, 0.88)',
        parallaxSpire: 'rgba(10, 11, 20, 0.94)',
        foliageTint: 0x455a4c,
        reflectOpacity: 0.22,
        hasPlanarReflect: true,
      };
    case 'kingdom_of_greed':
      return {
        tint: [1.05, 1.01, 0.93],
        shadow: [0.025, 0.015, 0.005],
        highlight: [0.048, 0.032, 0.006],
        shaftColor: 0xffd27a,
        parallaxRidge: 'rgba(34, 24, 12, 0.9)',
        parallaxSpire: 'rgba(20, 14, 8, 0.95)',
        foliageTint: 0x9b823c,
        reflectOpacity: 0.28,
        hasPlanarReflect: true,
      };
    case 'crimson_marches':
      return {
        tint: [1.06, 0.96, 0.92],
        shadow: [0.03, 0.008, 0.008],
        highlight: [0.045, 0.018, 0.004],
        shaftColor: 0xff7042,
        parallaxRidge: 'rgba(34, 14, 12, 0.9)',
        parallaxSpire: 'rgba(18, 8, 8, 0.95)',
        foliageTint: 0x5c362c,
        reflectOpacity: 0.14,
        hasPlanarReflect: false,
      };
    case 'pale_kingdom':
      return {
        tint: [0.98, 1.0, 1.05],
        shadow: [0.012, 0.018, 0.032],
        highlight: [0.022, 0.026, 0.034],
        shaftColor: 0xdceeff,
        parallaxRidge: 'rgba(46, 52, 66, 0.85)',
        parallaxSpire: 'rgba(26, 30, 42, 0.92)',
        foliageTint: 0x8ea2a8,
        reflectOpacity: 0.26,
        hasPlanarReflect: true,
      };
    case 'weeping_forest':
      return {
        tint: [0.96, 1.03, 0.97],
        shadow: [0.006, 0.022, 0.016],
        highlight: [0.016, 0.028, 0.014],
        shaftColor: 0x9be8c2,
        parallaxRidge: 'rgba(18, 28, 24, 0.9)',
        parallaxSpire: 'rgba(10, 16, 14, 0.95)',
        foliageTint: 0x4b6e4e,
        reflectOpacity: 0.16,
        hasPlanarReflect: false,
      };
    case 'obsidian_depths':
      return {
        tint: [0.98, 0.95, 1.07],
        shadow: [0.018, 0.008, 0.042],
        highlight: [0.024, 0.012, 0.042],
        shaftColor: 0x9d7cff,
        parallaxRidge: 'rgba(18, 12, 34, 0.92)',
        parallaxSpire: 'rgba(10, 6, 20, 0.96)',
        foliageTint: 0x5c4c7a,
        reflectOpacity: 0.32,
        hasPlanarReflect: true,
      };
    case 'hollow_dominion':
      return {
        tint: [1.03, 1.01, 0.98],
        shadow: [0.016, 0.014, 0.022],
        highlight: [0.032, 0.026, 0.012],
        shaftColor: 0xf2e0b6,
        parallaxRidge: 'rgba(28, 26, 30, 0.88)',
        parallaxSpire: 'rgba(16, 14, 18, 0.94)',
        foliageTint: 0x6f685a,
        reflectOpacity: 0.2,
        hasPlanarReflect: false,
      };
    case 'imperial_citadel':
      return {
        tint: [1.03, 0.99, 1.02],
        shadow: [0.02, 0.01, 0.028],
        highlight: [0.042, 0.028, 0.01],
        shaftColor: 0xf5d288,
        parallaxRidge: 'rgba(20, 14, 24, 0.92)',
        parallaxSpire: 'rgba(10, 8, 14, 0.97)',
        foliageTint: 0x5c4e56,
        reflectOpacity: 0.28,
        hasPlanarReflect: true,
      };
    case 'ashen_throne':
    default:
      return {
        tint: [1.01, 0.97, 1.04],
        shadow: [0.022, 0.01, 0.034],
        highlight: [0.032, 0.014, 0.026],
        shaftColor: 0xc292ff,
        parallaxRidge: 'rgba(24, 16, 32, 0.9)',
        parallaxSpire: 'rgba(12, 8, 18, 0.95)',
        foliageTint: 0x544a5c,
        reflectOpacity: 0.2,
        hasPlanarReflect: true,
      };
  }
}

export interface VolumetricShaftHandle {
  group: THREE.Group;
  materials: THREE.ShaderMaterial[];
}

/**
 * Builds additive GLSL volumetric light shafts angled from cathedral windows/oculi.
 */
export function buildVolumetricLightShafts(
  colorHex: number,
  positions: Array<{ x: number; y: number; z: number; radiusTop: number; radiusBot: number; height: number; rotX?: number; rotZ?: number }>,
): VolumetricShaftHandle {
  const group = new THREE.Group();
  group.name = 'volumetric_light_shafts';
  const materials: THREE.ShaderMaterial[] = [];

  for (const p of positions) {
    const geo = new THREE.CylinderGeometry(p.radiusTop, p.radiusBot, p.height, 20, 1, true);
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(colorHex) },
        uOpacity: { value: 0.14 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormalV;
        varying vec3 vViewDir;
        void main() {
          vUv = uv;
          vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
          vNormalV = normalize(normalMatrix * normal);
          vViewDir = normalize(-mvPos.xyz);
          gl_Position = projectionMatrix * mvPos;
        }
      `,
      fragmentShader: /* glsl */ `
        uniform float uTime;
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        varying vec3 vNormalV;
        varying vec3 vViewDir;
        void main() {
          float edge = pow(1.0 - abs(dot(vNormalV, vViewDir)), 1.65);
          float vertFade = smoothstep(0.0, 0.28, vUv.y) * smoothstep(1.0, 0.65, vUv.y);
          float shimmer = 0.82 + 0.18 * sin(vUv.x * 18.84 + uTime * 0.65 + vUv.y * 6.0);
          float alpha = edge * vertFade * shimmer * uOpacity;
          gl_FragColor = vec4(uColor * (0.9 + 0.25 * shimmer), alpha);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(p.x, p.y, p.z);
    if (p.rotX) mesh.rotation.x = p.rotX;
    if (p.rotZ) mesh.rotation.z = p.rotZ;
    mesh.renderOrder = 3;
    group.add(mesh);
    materials.push(mat);
  }

  return { group, materials };
}

export interface AnimatedSpriteFlame {
  sprite: THREE.Sprite;
  phase: number;
  speed: number;
  tex: THREE.CanvasTexture;
}

/**
 * Attaches procedural animated 4x4 flame sprite-sheet billboards to existing flame meshes.
 */
export function buildAnimatedFlameSprites(
  flameAnchors: THREE.Object3D[],
  maxSprites = 16,
): AnimatedSpriteFlame[] {
  const baseTex = createAnimatedFlameSpriteTexture();
  const out: AnimatedSpriteFlame[] = [];
  const step = Math.max(1, Math.floor(flameAnchors.length / maxSprites));

  for (let i = 0; i < flameAnchors.length && out.length < maxSprites; i += step) {
    const anchor = flameAnchors[i];
    const tex = baseTex.clone();
    tex.needsUpdate = true;
    tex.repeat.set(1 / 4, 1 / 4);
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      opacity: 0.72,
    });
    const sp = new THREE.Sprite(mat);
    const wp = new THREE.Vector3();
    anchor.getWorldPosition(wp);
    sp.position.set(wp.x, wp.y + 0.35, wp.z);
    sp.scale.set(1.55, 1.95, 1);
    sp.renderOrder = 4;
    out.push({
      sprite: sp,
      phase: Math.random() * 16,
      speed: 11 + Math.random() * 4,
      tex,
    });
  }
  return out;
}

/**
 * Builds procedural InstancedMesh alpha-cutout foliage tufts with per-instance scale & tint jitter.
 */
export function buildInstancedCutoutFoliage(
  regionId: RegionId | 'fortress',
  maxAnisotropy: number,
  radius: number,
  count: number,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'instanced_cutout_foliage';

  const preset = getBiomeGradePreset(regionId);
  const cutoutTex = createFoliageAlphaCutoutTexture(maxAnisotropy);
  const mat = new THREE.MeshStandardMaterial({
    map: cutoutTex,
    alphaTest: 0.44,
    side: THREE.DoubleSide,
    roughness: 0.88,
    metalness: 0.04,
  });

  // Two crossed planes per tuft merged visually as two InstancedMesh batches
  const planeGeo = new THREE.PlaneGeometry(1.15, 1.25);
  planeGeo.translate(0, 0.58, 0);

  const instA = new THREE.InstancedMesh(planeGeo, mat, count);
  const instB = new THREE.InstancedMesh(planeGeo, mat, count);
  instA.castShadow = false;
  instA.receiveShadow = true;
  instB.castShadow = false;
  instB.receiveShadow = true;

  const dummy = new THREE.Object3D();
  const baseColor = new THREE.Color(preset.foliageTint);
  const colorVar = new THREE.Color();

  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2 + Math.sin(i * 12.7) * 0.35;
    const dist = radius * (0.48 + (Math.sin(i * 7.3) * 0.5 + 0.5) * 0.44);
    const x = Math.cos(ang) * dist;
    const z = Math.sin(ang) * dist;
    const sc = 0.72 + (Math.cos(i * 5.9) * 0.5 + 0.5) * 0.75;
    const rotY = (Math.sin(i * 19.1) * 0.5 + 0.5) * Math.PI;

    dummy.position.set(x, 0.02, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(sc, sc * (0.88 + (i % 3) * 0.1), sc);
    dummy.updateMatrix();
    instA.setMatrixAt(i, dummy.matrix);

    dummy.rotation.set(0, rotY + Math.PI * 0.5, 0);
    dummy.updateMatrix();
    instB.setMatrixAt(i, dummy.matrix);

    const lum = 0.8 + (Math.sin(i * 3.7) * 0.5 + 0.5) * 0.42;
    colorVar.copy(baseColor).multiplyScalar(lum);
    instA.setColorAt(i, colorVar);
    instB.setColorAt(i, colorVar);
  }
  instA.instanceMatrix.needsUpdate = true;
  instB.instanceMatrix.needsUpdate = true;
  if (instA.instanceColor) instA.instanceColor.needsUpdate = true;
  if (instB.instanceColor) instB.instanceColor.needsUpdate = true;
  instA.computeBoundingSphere();
  instB.computeBoundingSphere();

  group.add(instA, instB);
  return group;
}

/**
 * Builds a parallax mountain & spire horizon silhouette ring that sits inside the sky dome.
 */
export function buildParallaxHorizonRing(
  regionId: RegionId | 'fortress',
  maxAnisotropy: number,
  radius = 128,
): THREE.Mesh {
  const preset = getBiomeGradePreset(regionId);
  const tex = createParallaxHorizonTexture(preset.parallaxRidge, preset.parallaxSpire, maxAnisotropy);
  const geo = new THREE.CylinderGeometry(radius, radius, 48, 40, 1, true);
  const mat = new THREE.MeshBasicMaterial({
    map: tex,
    transparent: true,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    opacity: 0.78,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = 14;
  mesh.name = 'parallax_horizon_ring';
  return mesh;
}

/**
 * Builds a baked radial lightmap ground sheen overlay using uv2.
 */
export function buildBakedLightmapOverlay(radius: number, y = 0.03): THREE.Mesh {
  const geo = new THREE.CircleGeometry(radius, 48);
  geo.rotateX(-Math.PI / 2);
  geo.setAttribute('uv2', geo.attributes.uv);
  const bakeTex = createLightmapBakeTexture();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    lightMap: bakeTex,
    lightMapIntensity: 1.35,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
    roughness: 0.78,
    metalness: 0.08,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = y;
  mesh.name = 'baked_lightmap_overlay';
  return mesh;
}

/**
 * Builds a subtle hardware-GPU planar reflection mirror for wet/marble/gilded floors.
 */
export function buildPlanarReflectionFloor(
  regionId: RegionId | 'fortress',
  sizeX: number,
  sizeZ: number,
  y = 0.015,
): Reflector | null {
  const preset = getBiomeGradePreset(regionId);
  if (!preset.hasPlanarReflect) return null;

  const geo = new THREE.PlaneGeometry(sizeX, sizeZ);
  const reflector = new Reflector(geo, {
    clipBias: 0.004,
    textureWidth: 512,
    textureHeight: 512,
    color: 0x3b3848,
  });
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = y;

  // Blend subtly beneath semi-rough wet stone so it acts as realistic damp specular reflection
  const mat = reflector.material as THREE.ShaderMaterial;
  mat.transparent = true;
  mat.depthWrite = false;
  if (mat.fragmentShader && !mat.fragmentShader.includes('uReflectAlpha')) {
    mat.uniforms.uReflectAlpha = { value: preset.reflectOpacity };
    mat.fragmentShader =
      'uniform float uReflectAlpha;\n' +
      mat.fragmentShader.replace(
        'gl_FragColor = vec4( blendOverlay( base.rgb, color ), 1.0 );',
        'gl_FragColor = vec4( blendOverlay( base.rgb, color ), uReflectAlpha );',
      );
  }
  reflector.name = 'planar_reflection_floor';
  reflector.renderOrder = -1;
  return reflector;
}

export interface SkinnedCloakHandle {
  mesh: THREE.SkinnedMesh;
  bones: THREE.Bone[];
}

/**
 * Builds a genuine GPU-skinned Skeletal Animation royal cape (`THREE.SkinnedMesh` + `THREE.Skeleton`)
 * mounted to the Sovereign rig shoulders, waving smoothly with velocity and wind.
 */
export function buildSkinnedRoyalCloak(colorHex = 0x26122c, trimHex = 0xb47bff): SkinnedCloakHandle {
  const segW = 4;
  const segH = 8;
  const width = 0.92;
  const height = 1.65;
  const geo = new THREE.PlaneGeometry(width, height, segW, segH);
  geo.translate(0, -height * 0.5, 0);

  const pos = geo.attributes.position;
  const boneCount = 5;
  const boneStep = height / (boneCount - 1);
  const skinIndices: number[] = [];
  const skinWeights: number[] = [];

  for (let i = 0; i < pos.count; i++) {
    const y = -pos.getY(i);
    const t = Math.max(0, Math.min(boneCount - 1.001, y / boneStep));
    const b0 = Math.floor(t);
    const b1 = Math.min(boneCount - 1, b0 + 1);
    const w1 = t - b0;
    const w0 = 1 - w1;
    skinIndices.push(b0, b1, 0, 0);
    skinWeights.push(w0, w1, 0, 0);
  }

  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(skinIndices, 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(skinWeights, 4));

  const bones: THREE.Bone[] = [];
  let prev: THREE.Bone | null = null;
  for (let b = 0; b < boneCount; b++) {
    const bone = new THREE.Bone();
    bone.position.y = b === 0 ? 0 : -boneStep;
    if (prev) prev.add(bone);
    bones.push(bone);
    prev = bone;
  }

  const mat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: trimHex,
    emissiveIntensity: 0.08,
    roughness: 0.82,
    metalness: 0.14,
    side: THREE.DoubleSide,
  });

  const mesh = new THREE.SkinnedMesh(geo, mat);
  mesh.add(bones[0]);
  const skeleton = new THREE.Skeleton(bones);
  mesh.bind(skeleton);
  mesh.position.set(0, 1.54, -0.24);
  mesh.rotation.x = 0.12;
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  mesh.name = 'skinned_royal_cloak';

  return { mesh, bones };
}
