import * as THREE from 'three';
import { FORTRESS_ZONE_DEF, JourneyShrineSpec, sampleTerrainBaseY, sampleZoneElevationY } from './journey';
import {
  EnemyKind,
  JourneyZoneDef,
  RegionDef,
  RetainerId,
  WeaponId,
  ZoneBossKey,
  ZoneBuildingSpec,
  ZoneChestSpec,
  ZoneDoorDef,
  ZoneTrapSpec,
} from './types';
import {
  createBannerTapestryTexture,
  createBarkTexture,
  createBoneTexture,
  createCarpetRunnerTexture,
  createChainmailTexture,
  createClothWeaveTexture,
  createDarkOakTexture,
  createEngravedArmorTexture,
  createForestFloorTexture,
  createForgedMetalTexture,
  createFurPeltTexture,
  createGothicStoneWallTexture,
  createHairStrandTexture,
  createKingPortraitTexture,
  createMarbleReliefTexture,
  createMirrorTexture,
  createMistTexture,
  createMossyStoneTexture,
  createRoofSlateTexture,
  createRunicCircleTexture,
  createSkinFaceTexture,
  createSkyDome,
  createSoftShadowTexture,
  createStainedGlassTexture,
  createStoneFloorTexture,
} from './textures';

export interface AnimatedProp {
  obj: THREE.Object3D;
  kind: 'banner' | 'cage' | 'orb' | 'censer' | 'bob' | 'spin' | 'sway';
  phase: number;
  baseRotX?: number;
  baseRotZ?: number;
  baseY?: number;
  amp?: number;
}

export interface ZoneObstacleCollider {
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
  maxY?: number;
  minY?: number;
}

export interface CharacterRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  cloakPanels: THREE.Mesh[];
  hairStrands: THREE.Mesh[];
  eyeMat: THREE.MeshStandardMaterial;
  auraMat: THREE.MeshBasicMaterial;
  auraRing: THREE.Mesh;
  weaponMount: THREE.Group;
  offhandMount: THREE.Group;
  apocalypseHalo: THREE.Group;
  apocalypseSigils: THREE.Group[];
  apocalypseWings: THREE.Group[];
  apocalypseMask: THREE.Group;
  guardWard: THREE.Group;
  guardWardMat: THREE.MeshBasicMaterial;
  contactShadow: THREE.Mesh;
  bodyMat: THREE.MeshPhysicalMaterial;
  trimMat: THREE.MeshStandardMaterial;
  bladeGlowMat: THREE.MeshStandardMaterial;
  setWeapon: (weaponId: WeaponId) => void;
  setFirstPersonVisible: (isFirstPerson: boolean) => void;
}

export interface EnemyRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  rightArm: THREE.Group;
  leftArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  bodyMat: THREE.MeshStandardMaterial;
  accentMat: THREE.MeshStandardMaterial;
  hpBarFill: THREE.Mesh;
  hpBarGroup: THREE.Group;
  bossHalo: THREE.Group | null;
  wings: THREE.Group[] | null;
  tail: THREE.Mesh | null;
  shieldGuard?: THREE.Mesh | null;
}

export interface ShrineVisual {
  id: string;
  flame: THREE.Mesh;
  light: THREE.PointLight;
  ring: THREE.Mesh;
}

export interface DoorVisual {
  id: string;
  door: ZoneDoorDef;
  veil: THREE.Mesh;
  ring: THREE.Mesh;
  light: THREE.PointLight;
  hitGroup: THREE.Group;
}

// ============================================================
// ORGANIC SCULPTING HELPERS
// ============================================================

function createSculptedTorso(mat: THREE.Material, scaleX = 1.0, scaleZ = 0.72): THREE.Mesh {
  const pts = [
    new THREE.Vector2(0.01, 0.0),
    new THREE.Vector2(0.24, 0.04),
    new THREE.Vector2(0.21, 0.24), // lean gothic waist
    new THREE.Vector2(0.31, 0.45), // ribcage
    new THREE.Vector2(0.41, 0.64), // broad chest
    new THREE.Vector2(0.36, 0.76), // clavicles
    new THREE.Vector2(0.18, 0.84), // neck base
  ];
  const geo = new THREE.LatheGeometry(pts, 20);
  geo.scale(scaleX, 1, scaleZ);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function createSculptedLimb(topR: number, midR: number, botR: number, len: number, mat: THREE.Material): THREE.Mesh {
  const pts = [
    new THREE.Vector2(0.01, 0),
    new THREE.Vector2(botR, len * 0.04),
    new THREE.Vector2(midR, len * 0.42),
    new THREE.Vector2(topR * 0.92, len * 0.78),
    new THREE.Vector2(topR, len * 0.96),
    new THREE.Vector2(0.01, len),
  ];
  const geo = new THREE.LatheGeometry(pts, 14);
  geo.translate(0, -len, 0);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function createSculptedHelm(mat: THREE.Material, radius = 0.2, height = 0.44, pointed = false): THREE.Mesh {
  const pts = pointed
    ? [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(radius * 0.9, 0.04),
        new THREE.Vector2(radius * 1.05, height * 0.35),
        new THREE.Vector2(radius * 0.88, height * 0.65),
        new THREE.Vector2(radius * 0.45, height * 0.9),
        new THREE.Vector2(0.01, height * 1.4),
      ]
    : [
        new THREE.Vector2(0.01, 0),
        new THREE.Vector2(radius * 0.88, 0.02),
        new THREE.Vector2(radius * 1.06, height * 0.28),
        new THREE.Vector2(radius * 1.02, height * 0.62),
        new THREE.Vector2(radius * 0.74, height * 0.88),
        new THREE.Vector2(0.01, height),
      ];
  const geo = new THREE.LatheGeometry(pts, 16);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function createCurvedHorn(
  side: number,
  length: number,
  spread: number,
  curl: number,
  radius: number,
  mat: THREE.Material,
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * spread * 0.55, length * 0.32, -curl * 0.25),
    new THREE.Vector3(side * spread, length * 0.68, -curl * 0.7),
    new THREE.Vector3(side * spread * 0.82, length * 1.05, -curl * 0.15),
  ]);
  const geo = new THREE.TubeGeometry(curve, 18, radius, 10, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const seg = Math.floor(i / 11);
    const t = seg / 18;
    const center = curve.getPoint(Math.min(1, t));
    const taper = Math.max(0.08, 1 - t * 0.88);
    pos.setXYZ(
      i,
      center.x + (pos.getX(i) - center.x) * taper,
      center.y + (pos.getY(i) - center.y) * taper,
      center.z + (pos.getZ(i) - center.z) * taper,
    );
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function createHeaterShield(mat: THREE.Material, rimMat: THREE.Material, scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(0, -0.58);
  s.quadraticCurveTo(0.32, -0.25, 0.34, 0.32);
  s.lineTo(0.32, 0.44);
  s.quadraticCurveTo(0, 0.52, -0.32, 0.44);
  s.lineTo(-0.34, 0.32);
  s.quadraticCurveTo(-0.32, -0.25, 0, -0.58);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.018,
    bevelSegments: 2,
  });
  geo.center();
  const plate = new THREE.Mesh(geo, mat);
  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), rimMat);
  boss.scale.set(1, 1, 0.55);
  boss.position.z = 0.05;
  const crossV = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.72, 4, 6), rimMat);
  crossV.position.z = 0.04;
  const crossH = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.42, 4, 6), rimMat);
  crossH.rotation.z = Math.PI / 2;
  crossH.position.set(0, 0.14, 0.04);
  g.add(plate, boss, crossV, crossH);
  g.scale.setScalar(scale);
  return g;
}

function createDemonWing(
  side: number,
  boneMat: THREE.Material,
  memMat: THREE.Material,
  scale = 1.0,
): THREE.Group {
  const wing = new THREE.Group();

  // Primary articulated shoulder → elbow → wrist → swept wingtip bone spar
  const sparCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * 0.62, 0.72, -0.14),
    new THREE.Vector3(side * 1.48, 1.42, -0.34),
    new THREE.Vector3(side * 2.28, 1.56, -0.44),
    new THREE.Vector3(side * 3.12, 0.86, -0.22),
  ]);
  const spar = new THREE.Mesh(new THREE.TubeGeometry(sparCurve, 22, 0.082, 8, false), boneMat);
  spar.castShadow = true;
  wing.add(spar);

  // Armored wrist joint nodule + curved vicious thumb talon claw
  const wrist = sparCurve.getPoint(0.55);
  const wristKnob = new THREE.Mesh(new THREE.DodecahedronGeometry(0.115, 0), boneMat);
  wristKnob.position.copy(wrist);
  wing.add(wristKnob);

  const thumbCurve = new THREE.CatmullRomCurve3([
    wrist,
    wrist.clone().add(new THREE.Vector3(side * 0.14, 0.42, 0.12)),
    wrist.clone().add(new THREE.Vector3(side * 0.02, 0.72, 0.24)),
  ]);
  const thumbClaw = new THREE.Mesh(new THREE.TubeGeometry(thumbCurve, 8, 0.036, 6, false), boneMat);
  wing.add(thumbClaw);
  const clawTip = new THREE.Mesh(new THREE.ConeGeometry(0.038, 0.24, 5), boneMat);
  clawTip.position.copy(wrist.clone().add(new THREE.Vector3(side * -0.02, 0.78, 0.26)));
  clawTip.rotation.x = 0.35;
  clawTip.rotation.z = side * 0.28;
  wing.add(clawTip);

  // Five arched finger-ribs fanning gracefully through the sculpted membrane
  const ribTargets: Array<[number, number, number]> = [
    [0.24, 0.62, -0.36],
    [0.42, 1.18, -0.58],
    [0.58, 1.78, -0.78],
    [0.74, 2.34, -0.68],
    [0.88, 2.86, -0.34],
  ];
  ribTargets.forEach(([t, tx, ty], idx) => {
    const start = sparCurve.getPoint(t);
    const tip = new THREE.Vector3(side * tx, ty, -0.18 - (idx % 2) * 0.05);
    const mid = start.clone().lerp(tip, 0.46).add(new THREE.Vector3(side * 0.14, 0.22, -0.04));
    const ribCurve = new THREE.CatmullRomCurve3([start, mid, tip]);
    const rib = new THREE.Mesh(
      new THREE.TubeGeometry(ribCurve, 12, 0.042 - idx * 0.004, 6, false),
      boneMat,
    );
    wing.add(rib);

    // Tapered razor spike at each rib tip
    const spike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.18, 5), boneMat);
    spike.position.copy(tip);
    spike.rotation.z = side * -0.45 + Math.PI;
    wing.add(spike);
  });

  // Primary tattered gothic dragon membrane with sharp scalloped webbing
  const m = new THREE.Shape();
  m.moveTo(0, 0);
  m.lineTo(side * 0.62, 0.72);
  m.lineTo(side * 1.48, 1.42);
  m.lineTo(side * 2.28, 1.56);
  m.lineTo(side * 3.12, 0.86);
  m.quadraticCurveTo(side * 2.94, 0.26, side * 2.86, -0.34);
  m.quadraticCurveTo(side * 2.52, 0.14, side * 2.34, -0.68);
  m.quadraticCurveTo(side * 2.02, -0.02, side * 1.78, -0.78);
  m.quadraticCurveTo(side * 1.42, 0.04, side * 1.18, -0.58);
  m.quadraticCurveTo(side * 0.84, 0.08, side * 0.62, -0.36);
  m.quadraticCurveTo(side * 0.30, 0.04, 0, -0.42);
  m.closePath();

  const mem = new THREE.Mesh(new THREE.ShapeGeometry(m, 16), memMat);
  mem.position.z = -0.05;
  wing.add(mem);

  // Secondary layered covert feather/armor plates along the upper leading edge for rich depth
  for (let fi = 0; fi < 6; fi++) {
    const t = 0.14 + fi * 0.12;
    const p = sparCurve.getPoint(t);
    const covert = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.56 + (fi % 2) * 0.14, 4), boneMat);
    covert.scale.set(0.42, 1.0, 0.24);
    covert.position.set(p.x, p.y - 0.16, p.z + 0.06);
    covert.rotation.z = side * (0.28 + fi * 0.11) + Math.PI;
    wing.add(covert);
  }

  // Inner translucent layered shadow veil slightly recessed behind the main web
  const innerMem = new THREE.Mesh(new THREE.ShapeGeometry(m, 10), memMat);
  innerMem.scale.set(0.86, 0.72, 1);
  innerMem.position.set(side * 0.04, 0.12, -0.14);
  wing.add(innerMem);

  wing.scale.setScalar(scale);
  return wing;
}

function createPointedGothicArch(
  span: number,
  height: number,
  thickness: number,
  mat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const half = span / 2;
  const curveL = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-half, 0, 0),
    new THREE.Vector3(-half, height * 0.56, 0),
    new THREE.Vector3(-half * 0.62, height * 0.86, 0),
    new THREE.Vector3(0, height, 0),
  ]);
  const curveR = new THREE.CatmullRomCurve3([
    new THREE.Vector3(half, 0, 0),
    new THREE.Vector3(half, height * 0.56, 0),
    new THREE.Vector3(half * 0.62, height * 0.86, 0),
    new THREE.Vector3(0, height, 0),
  ]);
  g.add(
    new THREE.Mesh(new THREE.TubeGeometry(curveL, 16, thickness, 8, false), mat),
    new THREE.Mesh(new THREE.TubeGeometry(curveR, 16, thickness, 8, false), mat),
  );
  return g;
}

function createBeardedAxeHead(bladeMat: THREE.Material, glowMat: THREE.Material, scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(0, -0.14);
  s.lineTo(0.32, -0.18);
  s.quadraticCurveTo(0.68, -0.45, 0.78, -0.68);
  s.quadraticCurveTo(0.92, -0.05, 0.76, 0.52);
  s.quadraticCurveTo(0.46, 0.28, 0.14, 0.18);
  s.lineTo(0, 0.14);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.025,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  geo.center();
  const blade = new THREE.Mesh(geo, bladeMat);
  blade.position.x = 0.36;

  const edgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.7, -0.64, 0),
    new THREE.Vector3(0.84, -0.08, 0),
    new THREE.Vector3(0.72, 0.48, 0),
  ]);
  const edge = new THREE.Mesh(new THREE.TubeGeometry(edgeCurve, 10, 0.024, 6, false), glowMat);
  g.add(blade, edge);
  g.scale.setScalar(scale);
  return g;
}

// ============================================================
// HIGH-DETAIL ANATOMY, HAIR, GAUNTLET & CHAIN HELPERS
// ============================================================

function createSculptedHairLock(
  points: THREE.Vector3[],
  startR: number,
  endR: number,
  mat: THREE.Material,
  tubularSegs = 12,
  flattenZ = 0.48,
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3(points);
  const radialSegs = 9;
  const geo = new THREE.TubeGeometry(curve, Math.max(16, tubularSegs), 1, radialSegs, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const seg = Math.floor(i / (radialSegs + 1));
    const t = Math.min(1, seg / Math.max(16, tubularSegs));
    const center = curve.getPoint(t);
    const r = THREE.MathUtils.lerp(startR, endR, Math.pow(t, 0.85)) * (t < 0.14 ? 0.68 + t * 2.2 : 1);
    const dx = pos.getX(i) - center.x;
    const dy = pos.getY(i) - center.y;
    const dz = pos.getZ(i) - center.z;
    pos.setXYZ(i, center.x + dx * r * 1.35, center.y + dy * r, center.z + dz * r * flattenZ);
  }
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function createLinkedChain(
  points: THREE.Vector3[],
  linkCount: number,
  linkRadius: number,
  tubeRadius: number,
  mat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3(points);
  const linkGeo = new THREE.TorusGeometry(linkRadius, tubeRadius, 5, 10);
  for (let i = 0; i <= linkCount; i++) {
    const t = i / linkCount;
    const p = curve.getPoint(t);
    const tan = curve.getTangent(t);
    const link = new THREE.Mesh(linkGeo, mat);
    link.position.copy(p);
    link.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tan.normalize());
    link.rotateY(i % 2 === 0 ? 0 : Math.PI / 2);
    g.add(link);
  }
  return g;
}

function createLeatherGripWrap(
  yStart: number,
  length: number,
  radius: number,
  coils: number,
  wrapMat: THREE.Material,
  ringMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.92, radius * 1.04, length, 10), wrapMat);
  core.position.y = yStart + length / 2;
  g.add(core);
  for (let i = 0; i < coils; i++) {
    const t = i / Math.max(1, coils - 1);
    const y = yStart + 0.04 + t * (length - 0.08);
    const r = THREE.MathUtils.lerp(radius * 1.05, radius * 0.94, t);
    const coil = new THREE.Mesh(new THREE.TorusGeometry(r, radius * 0.16, 5, 12), i % 3 === 0 ? ringMat : wrapMat);
    coil.rotation.x = Math.PI / 2 + 0.14;
    coil.position.y = y;
    g.add(coil);
  }
  return g;
}

function createDetailedGauntlet(
  armorMat: THREE.Material,
  trimMat: THREE.Material,
  side: number,
  scale = 1.0,
): THREE.Group {
  const g = new THREE.Group();
  // Armored palm & back-of-hand plate
  const palm = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.12, 0.075), armorMat);
  palm.position.set(0, -0.04, 0.02);
  const knuckleGuard = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.125, 6), trimMat);
  knuckleGuard.rotation.z = Math.PI / 2;
  knuckleGuard.position.set(0, -0.095, 0.055);
  g.add(palm, knuckleGuard);
  // Four articulated curved armored fingers with claws
  [-0.042, -0.014, 0.014, 0.042].forEach((fx, idx) => {
    const fLen = idx === 1 || idx === 2 ? 0.078 : 0.068;
    const prox = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, fLen * 0.65, 3, 5), armorMat);
    prox.position.set(fx, -0.12, 0.042);
    prox.rotation.x = 0.55;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.011, 0.042, 4), trimMat);
    tip.position.set(fx, -0.165, 0.062);
    tip.rotation.x = Math.PI + 0.9;
    g.add(prox, tip);
  });
  // Articulated thumb
  const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 0.055, 3, 5), armorMat);
  thumb.position.set(-side * 0.062, -0.07, 0.045);
  thumb.rotation.set(0.4, 0, side * 0.55);
  g.add(thumb);
  g.scale.setScalar(scale);
  return g;
}

interface RealisticHeadOptions {
  pointedEars?: boolean;
  beard?: boolean;
  beardColor?: number;
  browColor?: number;
  jawScale?: number;
  cheekWidth?: number;
  gaunt?: boolean;
  skull?: boolean;
}

function createRealisticHead(
  skinMat: THREE.Material,
  eyeMat: THREE.Material,
  darkMat: THREE.Material,
  opts: RealisticHeadOptions = {},
): THREE.Group {
  const g = new THREE.Group();
  const jw = opts.jawScale ?? 0.92;
  const cw = opts.cheekWidth ?? 0.9;

  // Sculpted neck & sternocleidomastoid collar base
  const neck = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.092, -0.22),
      new THREE.Vector2(0.072, -0.12),
      new THREE.Vector2(0.068, -0.04),
      new THREE.Vector2(0.076, 0.02),
    ], 12),
    skinMat,
  );
  neck.position.set(0, -0.08, -0.015);
  g.add(neck);

  // Sculpted cranial vault (rotated so face texture u=0.5 aligns directly forward +Z)
  const craniumGeo = new THREE.SphereGeometry(0.15, 22, 18);
  craniumGeo.scale(cw, 1.08, 0.98);
  const cranium = new THREE.Mesh(craniumGeo, skinMat);
  cranium.position.set(0, 0.03, -0.008);
  cranium.rotation.y = -Math.PI / 2;
  g.add(cranium);

  // Tapered aristocratic jawline & sculpted chin (replaces flat egg sphere)
  const jawShape = new THREE.Shape();
  jawShape.moveTo(-0.112 * cw, 0.04);
  jawShape.quadraticCurveTo(-0.1 * cw, -0.065, -0.048 * jw, -0.125);
  jawShape.quadraticCurveTo(0, -0.15, 0.048 * jw, -0.125);
  jawShape.quadraticCurveTo(0.1 * cw, -0.065, 0.112 * cw, 0.04);
  jawShape.closePath();
  const jawGeo = new THREE.ExtrudeGeometry(jawShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.024,
    bevelSegments: 3,
  });
  jawGeo.center();
  const jaw = new THREE.Mesh(jawGeo, skinMat);
  jaw.scale.set(1, 1, opts.gaunt ? 0.72 : 0.84);
  jaw.position.set(0, -0.035, 0.048);
  g.add(jaw);

  // Subtle cheekbone prominences
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(new THREE.SphereGeometry(0.042, 10, 8), skinMat);
    cheek.scale.set(1.15, 0.68, 0.72);
    cheek.position.set(side * 0.068 * cw, -0.014, 0.102);
    g.add(cheek);
  });

  // Sculpted straight nose bridge & delicate nose tip
  const noseBridge = new THREE.Mesh(new THREE.ConeGeometry(0.021, 0.072, 5), skinMat);
  noseBridge.scale.set(0.75, 1.0, 0.92);
  noseBridge.position.set(0, -0.008, 0.14);
  noseBridge.rotation.x = 0.28;
  const noseTip = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), skinMat);
  noseTip.scale.set(1.1, 0.82, 0.92);
  noseTip.position.set(0, -0.038, 0.148);
  g.add(noseBridge, noseTip);

  // Sculpted brow ridge & sharp eyelashes / dark brows
  const browMat = new THREE.MeshStandardMaterial({
    color: opts.browColor ?? 0x100d14,
    roughness: 0.72,
  });
  [-1, 1].forEach((side) => {
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.007, 0.044, 3, 5), browMat);
    brow.position.set(side * 0.048, 0.044, 0.128);
    brow.rotation.set(0.15, side * -0.25, side * (Math.PI / 2 - 0.14));
    g.add(brow);

    // Almond dark upper lash line
    const lash = new THREE.Mesh(new THREE.CapsuleGeometry(0.0055, 0.036, 3, 5), darkMat);
    lash.position.set(side * 0.048, 0.026, 0.132);
    lash.rotation.set(0, side * -0.22, Math.PI / 2 + side * 0.08);
    g.add(lash);

    // Sclera socket + glowing iris core
    if (!opts.skull) {
      const sclera = new THREE.Mesh(
        new THREE.SphereGeometry(0.02, 8, 6),
        new THREE.MeshStandardMaterial({ color: 0xe6dfe4, roughness: 0.2 }),
      );
      sclera.scale.set(1.15, 0.72, 0.55);
      sclera.position.set(side * 0.048, 0.018, 0.122);
      g.add(sclera);
    }
    const iris = new THREE.Mesh(new THREE.SphereGeometry(opts.skull ? 0.018 : 0.013, 8, 6), eyeMat);
    iris.scale.set(1.0, 0.92, 0.6);
    iris.position.set(side * 0.048, 0.017, 0.131);
    g.add(iris);

    // Ears (pointed gothic elven ears for Sovereign, subtle ears for humans)
    const earLen = opts.pointedEars ? 0.145 : 0.056;
    const ear = new THREE.Mesh(new THREE.ConeGeometry(opts.pointedEars ? 0.026 : 0.022, earLen, 5), skinMat);
    ear.scale.set(0.62, 1, 1.0);
    ear.position.set(side * (0.14 * cw + (opts.pointedEars ? 0.028 : 0.006)), 0.01, -0.015);
    ear.rotation.z = side * (opts.pointedEars ? -Math.PI * 0.62 : -Math.PI * 0.5);
    ear.rotation.y = side * -0.34;
    g.add(ear);
  });

  // Sculpted upper & lower lips (or skeletal teeth row for skull/thrall)
  if (opts.skull) {
    const teethMat = new THREE.MeshStandardMaterial({ color: 0xd0c4b0, roughness: 0.78 });
    for (let t = -2; t <= 2; t++) {
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.024, 0.01), teethMat);
      tooth.position.set(t * 0.016, -0.088, 0.122);
      g.add(tooth);
    }
  } else {
    const lipMat = new THREE.MeshStandardMaterial({ color: 0x8f5c66, roughness: 0.52 });
    const lip = new THREE.Mesh(new THREE.CapsuleGeometry(0.0085, 0.036, 3, 6), lipMat);
    lip.rotation.z = Math.PI / 2;
    lip.position.set(0, -0.08, 0.128);
    g.add(lip);
  }

  // Optional coarse warrior/inquisitor beard
  if (opts.beard) {
    const beardMat = new THREE.MeshStandardMaterial({
      color: opts.beardColor ?? 0x262022,
      roughness: 0.92,
    });
    const chinBeard = new THREE.Mesh(new THREE.ConeGeometry(0.075 * jw, 0.16, 7), beardMat);
    chinBeard.rotation.x = Math.PI - 0.18;
    chinBeard.scale.set(1.18, 1.0, 0.72);
    chinBeard.position.set(0, -0.145, 0.088);
    g.add(chinBeard);
    [-1, 1].forEach((side) => {
      const stache = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.044, 3, 5), beardMat);
      stache.position.set(side * 0.026, -0.072, 0.13);
      stache.rotation.z = side * (Math.PI / 2 + 0.35);
      g.add(stache);
    });
  }

  return g;
}

// ============================================================
// WEAPON BUILDER (All 7 sculpted filigree gothic weapons)
// ============================================================

export function buildWeaponMesh(
  weaponId: WeaponId,
  glowMat: THREE.MeshStandardMaterial,
  offhand = false,
): THREE.Group {
  const g = new THREE.Group();
  const metalTex = getSharedEnemyMetalTex();
  const obsidianSteel = new THREE.MeshPhysicalMaterial({
    color: 0x201b27,
    map: metalTex.map,
    roughnessMap: metalTex.roughnessMap,
    metalness: 0.94,
    roughness: 0.18,
    clearcoat: 0.62,
    clearcoatRoughness: 0.2,
  });
  const silverTrim = new THREE.MeshStandardMaterial({
    color: 0xb6aec0,
    roughnessMap: metalTex.roughnessMap,
    metalness: 0.95,
    roughness: 0.18,
  });
  const brassTrim = new THREE.MeshStandardMaterial({
    color: 0xc8a468,
    roughnessMap: metalTex.roughnessMap,
    metalness: 0.92,
    roughness: 0.24,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x1a1219,
    metalness: 0.08,
    roughness: 0.9,
  });

  if (weaponId === 'griefbringer') {
    // Directly modeled after the barbed gothic filigree greatsword in the Forsaken Sovereign sheet
    const gripWrap = createLeatherGripWrap(-0.34, 0.78, 0.044, 11, leatherMat, silverTrim);
    const pommel = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.008, -0.24),
        new THREE.Vector2(0.058, -0.14),
        new THREE.Vector2(0.098, -0.02),
        new THREE.Vector2(0.072, 0.08),
        new THREE.Vector2(0.01, 0.14),
      ], 10),
      silverTrim,
    );
    pommel.position.y = -0.44;
    const pommelGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.046, 0), glowMat);
    pommelGem.position.set(0, -0.48, 0.052);
    // Tiny hanging chain tassel from pommel
    const pommelChain = createLinkedChain([
      new THREE.Vector3(0, -0.68, 0),
      new THREE.Vector3(0.04, -0.84, 0),
      new THREE.Vector3(-0.02, -0.96, 0),
    ], 5, 0.022, 0.007, silverTrim);

    // Sweeping barbed wing crossguard with side quillon spikes & central ruby gem
    const guardCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.68, 0.72, 0),
      new THREE.Vector3(-0.32, 0.5, 0),
      new THREE.Vector3(0, 0.42, 0),
      new THREE.Vector3(0.32, 0.5, 0),
      new THREE.Vector3(0.68, 0.72, 0),
    ]);
    const guard = new THREE.Mesh(new THREE.TubeGeometry(guardCurve, 18, 0.052, 8, false), silverTrim);
    [-1, 1].forEach((side) => {
      const qSpike = createCurvedHorn(side, 0.34, 0.24, 0.08, 0.028, silverTrim);
      qSpike.position.set(side * 0.44, 0.58, 0);
      g.add(qSpike);
      const lowSpike = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.28, 4), obsidianSteel);
      lowSpike.position.set(side * 0.22, 0.34, 0);
      lowSpike.rotation.z = side * -2.6;
      g.add(lowSpike);
    });
    const hiltGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), glowMat);
    hiltGem.scale.set(0.82, 1.35, 0.78);
    hiltGem.position.set(0, 0.46, 0.042);

    // Jagged multi-barbed gothic greatsword blade matching reference art
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.22, 0);
    bladeShape.lineTo(0.22, 0);
    bladeShape.lineTo(0.26, 0.34);
    bladeShape.lineTo(0.16, 0.56);
    bladeShape.lineTo(0.21, 0.88);
    bladeShape.lineTo(0.14, 1.18);
    bladeShape.lineTo(0.18, 1.56);
    bladeShape.lineTo(0.11, 2.34);
    bladeShape.lineTo(0, 3.04);
    bladeShape.lineTo(-0.11, 2.34);
    bladeShape.lineTo(-0.18, 1.56);
    bladeShape.lineTo(-0.14, 1.18);
    bladeShape.lineTo(-0.21, 0.88);
    bladeShape.lineTo(-0.16, 0.56);
    bladeShape.lineTo(-0.26, 0.34);
    bladeShape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.046,
      bevelEnabled: true,
      bevelThickness: 0.034,
      bevelSize: 0.02,
      bevelSegments: 2,
    });
    bladeGeo.center();
    const blade = new THREE.Mesh(bladeGeo, obsidianSteel);
    blade.position.y = 1.94;

    // Raised silver central spine filigree & glowing cracked rune core
    const fuller = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 2.28, 4, 8), glowMat);
    fuller.position.y = 1.78;
    const runeRings = [0.95, 1.48, 2.02].map((ry) => {
      const rr = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), silverTrim);
      rr.scale.set(1.1, 1.4, 0.45);
      rr.position.set(0, ry, 0.04);
      return rr;
    });

    const edgeL = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.21, 0.36, 0),
        new THREE.Vector3(-0.17, 1.42, 0),
        new THREE.Vector3(-0.11, 2.34, 0),
        new THREE.Vector3(0, 3.04, 0),
      ]), 16, 0.018, 5, false),
      glowMat,
    );
    edgeL.position.y = 0.42;
    const edgeR = edgeL.clone();
    edgeR.scale.x = -1;

    g.add(gripWrap, pommel, pommelGem, pommelChain, guard, hiltGem, blade, fuller, edgeL, edgeR, ...runeRings);
  } else if (weaponId === 'ashfangs') {
    const handle = createLeatherGripWrap(-0.24, 0.48, 0.038, 7, leatherMat, silverTrim);
    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.056, 0), silverTrim);
    pommel.position.y = -0.28;
    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.028, 6, 14, Math.PI * 1.15), silverTrim);
    guard.position.y = 0.24;
    guard.rotation.z = -0.22;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.24, 0),
      new THREE.Vector3(offhand ? -0.18 : 0.18, 0.94, 0),
      new THREE.Vector3(offhand ? -0.02 : 0.02, 1.72, 0),
    ]);
    const blade = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.054, 6, false), obsidianSteel);
    blade.scale.set(1, 1, 0.34);
    const fuller = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.022, 5, false), glowMat);
    fuller.position.x = offhand ? 0.038 : -0.038;
    g.add(handle, pommel, guard, blade, fuller);
  } else if (weaponId === 'ruinbreaker') {
    const shaft = createLeatherGripWrap(-0.28, 2.52, 0.052, 16, leatherMat, brassTrim);
    const buttSpike = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.36, 5), silverTrim);
    buttSpike.rotation.x = Math.PI;
    buttSpike.position.y = -0.44;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.082, 0.34, 8), silverTrim);
    collar.position.y = 1.98;
    const head = createBeardedAxeHead(obsidianSteel, glowMat, 1.42);
    head.position.set(0.1, 2.0, 0);
    const spike = createCurvedHorn(-1, 0.58, 0.46, 0.12, 0.052, silverTrim);
    spike.position.set(0, 2.04, 0);
    spike.rotation.z = Math.PI * 0.42;
    const topSpike = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.52, 4), obsidianSteel);
    topSpike.position.y = 2.48;
    g.add(shaft, buttSpike, collar, head, spike, topSpike);
  } else if (weaponId === 'mourning_edge') {
    const shaftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.35, 0),
      new THREE.Vector3(-0.08, 1.2, 0),
      new THREE.Vector3(0.05, 2.8, 0),
    ]);
    const shaft = new THREE.Mesh(new THREE.TubeGeometry(shaftCurve, 16, 0.048, 8, false), leatherMat);
    const collar = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0.06, 0),
      new THREE.Vector2(0.12, 0.16),
      new THREE.Vector2(0.075, 0.32),
    ], 8), silverTrim);
    collar.position.set(0.05, 2.52, 0);
    const sc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.04, 2.7, 0),
      new THREE.Vector3(0.82, 2.94, 0),
      new THREE.Vector3(1.62, 2.5, 0),
      new THREE.Vector3(1.98, 1.88, 0),
    ]);
    const blade = new THREE.Mesh(new THREE.TubeGeometry(sc, 18, 0.092, 6, false), obsidianSteel);
    blade.scale.set(1, 1, 0.24);
    const glow = new THREE.Mesh(new THREE.TubeGeometry(sc, 18, 0.034, 6, false), glowMat);
    glow.position.y = -0.058;
    const charmChain = createLinkedChain([
      new THREE.Vector3(0.14, 2.55, 0),
      new THREE.Vector3(0.18, 2.15, 0),
      new THREE.Vector3(0.12, 1.82, 0),
    ], 6, 0.025, 0.008, silverTrim);
    g.add(shaft, collar, blade, glow, charmChain);
  } else if (weaponId === 'cataclysm_maul') {
    const shaft = createLeatherGripWrap(-0.28, 2.38, 0.058, 14, leatherMat, brassTrim);
    const head = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.01, -0.6),
        new THREE.Vector2(0.35, -0.54),
        new THREE.Vector2(0.28, -0.22),
        new THREE.Vector2(0.38, 0),
        new THREE.Vector2(0.28, 0.22),
        new THREE.Vector2(0.35, 0.54),
        new THREE.Vector2(0.01, 0.6),
      ], 10),
      obsidianSteel,
    );
    head.rotation.z = Math.PI / 2;
    head.position.y = 2.06;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.052, 8, 16), glowMat);
    band.rotation.y = Math.PI / 2;
    band.position.y = 2.06;
    // Heavy brutal striking flanges/spikes on both hammer faces
    [-1, 1].forEach((side) => {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const stud = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.18, 4), brassTrim);
        stud.position.set(side * 0.6, 2.06 + Math.cos(a) * 0.18, Math.sin(a) * 0.18);
        stud.rotation.z = side * -Math.PI / 2;
        g.add(stud);
      }
    });
    g.add(shaft, head, band);
  } else if (weaponId === 'hollow_fists') {
    const cuff = createSculptedLimb(0.18, 0.2, 0.16, 0.44, obsidianSteel);
    cuff.position.y = 0.28;
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.028, 6, 14), silverTrim);
    band.rotation.x = Math.PI / 2;
    band.position.y = 0.22;
    [-0.1, 0, 0.1].forEach((offset) => {
      const claw = createCurvedHorn(offset > 0 ? 1 : -1, 0.48, Math.abs(offset) * 0.4, 0.18, 0.036, glowMat);
      claw.position.set(offset, 0.3, 0.12);
      g.add(claw);
    });
    g.add(cuff, band);
  } else if (weaponId === 'soul_katana') {
    // Sleek curved gothic odachi katana with silver lotus tsuba & ghostly glowing edge
    const grip = createLeatherGripWrap(-0.42, 0.56, 0.036, 12, leatherMat, silverTrim);
    const pommel = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.09, 10), silverTrim);
    pommel.position.y = -0.45;
    const tsuba = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.035, 16), brassTrim);
    tsuba.position.y = 0.22;
    const bladeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.22, 0),
      new THREE.Vector3(0.06, 1.15, 0),
      new THREE.Vector3(0.18, 2.05, 0),
      new THREE.Vector3(0.32, 2.86, 0),
    ]);
    const spine = new THREE.Mesh(new THREE.TubeGeometry(bladeCurve, 22, 0.046, 6, false), obsidianSteel);
    spine.scale.set(1.3, 1.0, 0.24);
    const edgeGlow = new THREE.Mesh(new THREE.TubeGeometry(bladeCurve, 22, 0.02, 5, false), glowMat);
    edgeGlow.position.set(0.055, 0, 0);
    const charm = createLinkedChain([
      new THREE.Vector3(0, -0.48, 0),
      new THREE.Vector3(0.04, -0.7, 0),
      new THREE.Vector3(-0.02, -0.9, 0),
    ], 5, 0.02, 0.006, silverTrim);
    g.add(grip, pommel, tsuba, spine, edgeGlow, charm);
  } else if (weaponId === 'plague_halberd') {
    // Tall notched pole-axe halberd with dripping glowing censer & long spear point
    const shaft = createLeatherGripWrap(-0.38, 3.2, 0.048, 18, leatherMat, brassTrim);
    const butt = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.34, 5), silverTrim);
    butt.rotation.x = Math.PI;
    butt.position.y = -0.5;
    const head = createBeardedAxeHead(obsidianSteel, glowMat, 1.24);
    head.position.set(0.1, 2.52, 0);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.095, 1.05, 4), obsidianSteel);
    tip.position.y = 3.36;
    const hook = createCurvedHorn(-1, 0.56, 0.48, 0.08, 0.042, silverTrim);
    hook.position.set(-0.02, 2.66, 0);
    hook.rotation.z = Math.PI * 0.42;
    const censer = new THREE.Mesh(new THREE.OctahedronGeometry(0.12, 0), glowMat);
    censer.position.set(-0.42, 2.25, 0);
    const cChain = createLinkedChain([
      new THREE.Vector3(-0.32, 2.6, 0),
      new THREE.Vector3(-0.42, 2.38, 0),
    ], 4, 0.02, 0.006, brassTrim);
    g.add(shaft, butt, head, tip, hook, censer, cChain);
  } else if (weaponId === 'chain_whip') {
    // Spiked gothic scourge whip with curling glowing iron-thorn chain & heavy morningstar head
    const grip = createLeatherGripWrap(-0.28, 0.62, 0.044, 10, leatherMat, silverTrim);
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.028, 6, 14), brassTrim);
    collar.position.y = 0.36;
    const whipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.38, 0),
      new THREE.Vector3(0.16, 0.96, 0.08),
      new THREE.Vector3(-0.18, 1.62, -0.06),
      new THREE.Vector3(0.12, 2.26, 0.06),
      new THREE.Vector3(0, 2.84, 0),
    ]);
    const links = createLinkedChain([
      new THREE.Vector3(0, 0.38, 0),
      new THREE.Vector3(0.16, 0.96, 0.08),
      new THREE.Vector3(-0.18, 1.62, -0.06),
      new THREE.Vector3(0.12, 2.26, 0.06),
      new THREE.Vector3(0, 2.84, 0),
    ], 18, 0.056, 0.015, silverTrim);
    const core = new THREE.Mesh(new THREE.TubeGeometry(whipCurve, 22, 0.018, 5, false), glowMat);
    const flailHead = new THREE.Mesh(new THREE.OctahedronGeometry(0.17, 1), obsidianSteel);
    flailHead.position.set(0, 2.92, 0);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.22, 4), glowMat);
      sp.position.set(Math.cos(a) * 0.16, 2.92, Math.sin(a) * 0.16);
      sp.rotation.z = -Math.PI / 2;
      sp.rotation.y = -a;
      g.add(sp);
    }
    g.add(grip, collar, links, core, flailHead);
  } else if (weaponId === 'eclipse_bow') {
    // Tall gothic recurve longbow with glowing lunar string & nocked spectral arrow
    const riser = createLeatherGripWrap(-0.18, 0.42, 0.042, 8, leatherMat, brassTrim);
    const limbCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.08, 1.48, -0.26),
      new THREE.Vector3(0, 1.02, 0.22),
      new THREE.Vector3(0, 0.28, 0.18),
      new THREE.Vector3(0, 0.02, 0.04),
      new THREE.Vector3(0, -0.28, 0.18),
      new THREE.Vector3(0, -1.02, 0.22),
      new THREE.Vector3(-0.08, -1.48, -0.26),
    ]);
    const limbs = new THREE.Mesh(new THREE.TubeGeometry(limbCurve, 28, 0.046, 7, false), obsidianSteel);
    limbs.scale.set(0.7, 1.0, 1.15);
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 2.92, 4), glowMat);
    string.position.set(-0.08, 0, -0.26);
    const arrowShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.35, 5), silverTrim);
    arrowShaft.rotation.x = Math.PI / 2;
    arrowShaft.position.set(0, 0.06, 0.4);
    const arrowTip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.26, 4), glowMat);
    arrowTip.rotation.x = Math.PI / 2;
    arrowTip.position.set(0, 0.06, 1.14);
    [-1, 1].forEach((side) => {
      const hornTip = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.28, 4), brassTrim);
      hornTip.position.set(-0.08, side * 1.56, -0.32);
      hornTip.rotation.x = side > 0 ? -0.45 : Math.PI + 0.45;
      g.add(hornTip);
    });
    g.add(riser, limbs, string, arrowShaft, arrowTip);
  } else if (weaponId === 'obsidian_arbalest') {
    // Heavy steel repeating siege crossbow with brass sights & glowing heavy quarrel
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 1.65), obsidianSteel);
    stock.position.set(0, 0.18, 0.35);
    const grip = createLeatherGripWrap(-0.18, 0.36, 0.04, 6, leatherMat, brassTrim);
    grip.position.set(0, 0.0, 0.05);
    const prodCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.98, 0.2, 0.72),
      new THREE.Vector3(-0.48, 0.2, 1.02),
      new THREE.Vector3(0, 0.2, 1.1),
      new THREE.Vector3(0.48, 0.2, 1.02),
      new THREE.Vector3(0.98, 0.2, 0.72),
    ]);
    const prod = new THREE.Mesh(new THREE.TubeGeometry(prodCurve, 22, 0.052, 7, false), silverTrim);
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.96, 4), glowMat);
    string.rotation.z = Math.PI / 2;
    string.position.set(0, 0.2, 0.72);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 1.25), brassTrim);
    rail.position.set(0, 0.29, 0.56);
    const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.058, 0.62, 4), glowMat);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(0, 0.32, 1.2);
    const sight = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.014, 5, 12), brassTrim);
    sight.position.set(0, 0.39, 0.2);
    g.add(stock, grip, prod, string, rail, bolt, sight);
  } else if (weaponId === 'abyssal_scepter') {
    // Sovereign astral catalyst staff with orbiting brass astrolabe rings & radiant void crystal
    const shaft = createLeatherGripWrap(-0.34, 2.95, 0.042, 16, leatherMat, brassTrim);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.054, 0.32, 5), silverTrim);
    cap.rotation.x = Math.PI;
    cap.position.y = -0.46;
    const crownBase = new THREE.Mesh(new THREE.LatheGeometry([
      new THREE.Vector2(0.045, 0),
      new THREE.Vector2(0.14, 0.14),
      new THREE.Vector2(0.24, 0.34),
      new THREE.Vector2(0.1, 0.42),
    ], 10), brassTrim);
    crownBase.position.y = 2.52;
    const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), glowMat);
    crystal.scale.set(0.82, 1.48, 0.82);
    crystal.position.y = 3.1;
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.022, 6, 20), brassTrim);
    ring1.position.y = 3.1;
    ring1.rotation.x = 0.52;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.016, 6, 22), silverTrim);
    ring2.position.y = 3.1;
    ring2.rotation.y = Math.PI / 2;
    ring2.rotation.x = -0.35;
    [-1, 1].forEach((side) => {
      const prong = createCurvedHorn(side, 0.62, 0.3, 0.04, 0.028, obsidianSteel);
      prong.position.set(side * 0.16, 2.74, 0);
      g.add(prong);
    });
    g.add(shaft, cap, crownBase, crystal, ring1, ring2);
  } else if (weaponId === 'dusk_claymore') {
    // Undulating serrated gothic flamberge greatsword with twilight fuller & bat-wing crossguard
    const grip = createLeatherGripWrap(-0.36, 0.82, 0.044, 12, leatherMat, silverTrim);
    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.088, 0), silverTrim);
    pommel.scale.set(0.95, 1.32, 0.95);
    pommel.position.y = -0.46;
    const pommelCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.042, 0), glowMat);
    pommelCore.position.set(0, -0.46, 0.068);
    const guardCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.72, 0.66, 0),
      new THREE.Vector3(-0.28, 0.44, 0),
      new THREE.Vector3(0, 0.4, 0),
      new THREE.Vector3(0.28, 0.44, 0),
      new THREE.Vector3(0.72, 0.66, 0),
    ]);
    const guard = new THREE.Mesh(new THREE.TubeGeometry(guardCurve, 18, 0.048, 7, false), brassTrim);
    const waveShape = new THREE.Shape();
    waveShape.moveTo(-0.22, 0);
    waveShape.lineTo(0.22, 0);
    for (let i = 1; i <= 7; i++) {
      const y = i * 0.36;
      const w = i === 7 ? 0.0 : 0.14 + (i % 2 === 0 ? 0.08 : -0.02);
      waveShape.lineTo(w, y);
    }
    for (let i = 6; i >= 1; i--) {
      const y = i * 0.36;
      const w = 0.14 + (i % 2 === 0 ? 0.08 : -0.02);
      waveShape.lineTo(-w, y);
    }
    waveShape.closePath();
    const bladeGeo = new THREE.ExtrudeGeometry(waveShape, {
      depth: 0.042,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.018,
      bevelSegments: 2,
    });
    bladeGeo.center();
    const blade = new THREE.Mesh(bladeGeo, obsidianSteel);
    blade.position.y = 1.72;
    const fuller = new THREE.Mesh(new THREE.CapsuleGeometry(0.024, 1.98, 4, 8), glowMat);
    fuller.position.y = 1.56;
    const charm = createLinkedChain([
      new THREE.Vector3(0, -0.54, 0),
      new THREE.Vector3(0.05, -0.78, 0),
      new THREE.Vector3(-0.02, -0.96, 0),
    ], 5, 0.022, 0.007, brassTrim);
    g.add(grip, pommel, pommelCore, guard, blade, fuller, charm);
  } else if (weaponId === 'cinder_cleaver') {
    // Brutal monolithic volcanic basalt great-cleaver with ember-veined blade edge
    const grip = createLeatherGripWrap(-0.34, 0.92, 0.052, 11, leatherMat, brassTrim);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.12, 0.16), brassTrim);
    guard.position.y = 0.56;
    const cleaverShape = new THREE.Shape();
    cleaverShape.moveTo(-0.14, 0);
    cleaverShape.lineTo(0.28, 0.08);
    cleaverShape.quadraticCurveTo(0.48, 1.0, 0.34, 2.08);
    cleaverShape.lineTo(-0.18, 2.38);
    cleaverShape.lineTo(-0.26, 1.92);
    cleaverShape.lineTo(-0.16, 0.25);
    cleaverShape.closePath();
    const cGeo = new THREE.ExtrudeGeometry(cleaverShape, {
      depth: 0.095,
      bevelEnabled: true,
      bevelThickness: 0.036,
      bevelSize: 0.022,
      bevelSegments: 2,
    });
    cGeo.center();
    const blade = new THREE.Mesh(cGeo, obsidianSteel);
    blade.position.set(0.08, 1.72, 0);
    const emberEdge = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.28, 0.72, 0),
        new THREE.Vector3(0.42, 1.48, 0),
        new THREE.Vector3(0.32, 2.28, 0),
        new THREE.Vector3(-0.08, 2.86, 0),
      ]), 18, 0.03, 6, false),
      glowMat,
    );
    const ventRing = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.028, 6, 14), brassTrim);
    ventRing.position.set(0.02, 1.28, 0.075);
    const ventCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), glowMat);
    ventCore.position.set(0.02, 1.28, 0.075);
    g.add(grip, guard, blade, emberEdge, ventRing, ventCore);
  } else if (weaponId === 'seraph_rapier') {
    // Ornate royal swept-hilt duelist estoc with gilded cup guard & needle blade
    const grip = createLeatherGripWrap(-0.26, 0.44, 0.032, 8, leatherMat, brassTrim);
    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 8), brassTrim);
    pommel.position.y = -0.32;
    const cup = new THREE.Mesh(
      new THREE.SphereGeometry(0.2, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      brassTrim,
    );
    cup.rotation.x = Math.PI;
    cup.position.y = 0.28;
    const barL = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.018, 6, 14, Math.PI), brassTrim);
    barL.position.set(0, 0.2, 0);
    barL.rotation.z = -Math.PI * 0.5;
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.056, 2.85, 4), silverTrim);
    blade.position.y = 1.66;
    const edgeGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.022, 2.38, 4), glowMat);
    edgeGlow.position.y = 1.48;
    const collarGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.055, 0), glowMat);
    collarGem.position.set(0, 0.24, 0.19);
    g.add(grip, pommel, cup, barL, blade, edgeGlow, collarGem);
  } else if (weaponId === 'phantom_chakram') {
    // Spinning gothic crescent war-chakram with four razor finials & glowing lunar track
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.048, 8, 28), obsidianSteel);
    outerRing.position.set(0, 0.18, 0.12);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.02, 6, 24), glowMat);
    innerRing.position.set(0, 0.18, 0.12);
    const gripCross = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.072, 0.068), brassTrim);
    gripCross.position.set(0, 0.18, 0.12);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.28, 4), silverTrim);
      tooth.position.set(Math.cos(a) * 0.72, 0.18 + Math.sin(a) * 0.72, 0.12);
      tooth.rotation.z = a - Math.PI / 2;
      g.add(tooth);
    }
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowMat);
    core.position.set(0, 0.18, 0.12);
    g.add(outerRing, innerRing, gripCross, core);
  } else if (weaponId === 'ashen_handcannon') {
    // Ornate heavy bronze siege handcannon with flared muzzle, wood stock & ember furnace vent
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.34, 0.56), leatherMat);
    stock.position.set(0, -0.02, -0.14);
    stock.rotation.x = 0.28;
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.148, 1.32, 10), obsidianSteel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.22, 0.48);
    const muzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.13, 0.24, 10), brassTrim);
    muzzle.rotation.x = Math.PI / 2;
    muzzle.position.set(0, 0.22, 1.18);
    const bandA = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.024, 6, 14), brassTrim);
    bandA.position.set(0, 0.22, 0.24);
    const bandB = bandA.clone();
    bandB.position.set(0, 0.22, 0.76);
    const chamberGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.32, 8), glowMat);
    chamberGlow.rotation.x = Math.PI / 2;
    chamberGlow.position.set(0, 0.22, 0.46);
    const hammer = createCurvedHorn(1, 0.24, 0.08, -0.12, 0.022, silverTrim);
    hammer.position.set(0, 0.34, 0.05);
    g.add(stock, barrel, muzzle, bandA, bandB, chamberGlow, hammer);
  } else if (weaponId === 'requiem_harp') {
    // Sculpted gothic reliquary war-lyre with arched bone-brass horns & radiant spectral strings
    const frameCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.56, 0.56, 0.18),
      new THREE.Vector3(-0.62, 0.02, 0.12),
      new THREE.Vector3(-0.34, -0.44, 0.08),
      new THREE.Vector3(0, -0.56, 0.06),
      new THREE.Vector3(0.34, -0.44, 0.08),
      new THREE.Vector3(0.62, 0.02, 0.12),
      new THREE.Vector3(0.56, 0.56, 0.18),
    ]);
    const frame = new THREE.Mesh(new THREE.TubeGeometry(frameCurve, 28, 0.052, 8, false), brassTrim);
    const crownBar = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.09, 0.08), obsidianSteel);
    crownBar.position.set(0, 0.56, 0.18);
    [-0.36, -0.18, 0, 0.18, 0.36].forEach((sx, i) => {
      const h = 1.04 - Math.abs(i - 2) * 0.12;
      const str = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, h, 4), glowMat);
      str.position.set(sx, 0.04, 0.14);
      g.add(str);
    });
    const crestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), glowMat);
    crestGem.scale.set(0.85, 1.38, 0.72);
    crestGem.position.set(0, 0.76, 0.18);
    const hornL = createCurvedHorn(-1, 0.38, 0.22, 0.08, 0.032, silverTrim);
    hornL.position.set(-0.56, 0.56, 0.18);
    const hornR = createCurvedHorn(1, 0.38, 0.22, 0.08, 0.032, silverTrim);
    hornR.position.set(0.56, 0.56, 0.18);
    g.add(frame, crownBar, crestGem, hornL, hornR);
  } else if (weaponId === 'iron_glaive') {
    // Heavy crescent-blade polearm with brass counter-weights and tassel ring
    const shaft = createLeatherGripWrap(-0.36, 3.05, 0.048, 18, leatherMat, brassTrim);
    const butt = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.36, 5), silverTrim);
    butt.rotation.x = Math.PI;
    butt.position.y = -0.48;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.075, 0.32, 10), brassTrim);
    collar.position.y = 2.55;
    const glaiveShape = new THREE.Shape();
    glaiveShape.moveTo(-0.08, 0);
    glaiveShape.lineTo(0.1, 0);
    glaiveShape.quadraticCurveTo(0.32, 0.48, 0.26, 1.05);
    glaiveShape.quadraticCurveTo(0.12, 1.48, -0.02, 1.66);
    glaiveShape.lineTo(-0.1, 1.15);
    glaiveShape.lineTo(-0.08, 0);
    const gGeo = new THREE.ExtrudeGeometry(glaiveShape, {
      depth: 0.038,
      bevelEnabled: true,
      bevelThickness: 0.02,
      bevelSize: 0.014,
      bevelSegments: 2,
    });
    gGeo.center();
    const blade = new THREE.Mesh(gGeo, obsidianSteel);
    blade.position.set(0.08, 3.42, 0);
    const edgeGlow = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.16, 2.75, 0),
          new THREE.Vector3(0.34, 3.4, 0),
          new THREE.Vector3(0.22, 3.92, 0),
          new THREE.Vector3(-0.02, 4.24, 0),
        ]),
        16,
        0.022,
        6,
        false,
      ),
      glowMat,
    );
    const tasselChain = createLinkedChain(
      [new THREE.Vector3(-0.12, 2.48, 0), new THREE.Vector3(-0.18, 2.15, 0), new THREE.Vector3(-0.12, 1.88, 0)],
      5,
      0.024,
      0.008,
      glowMat,
    );
    g.add(shaft, butt, collar, blade, edgeGlow, tasselChain);
  } else if (weaponId === 'eclipse_twinaxes') {
    // Paired crescent war-hatchets with eclipse ring inlays
    const shaft = createLeatherGripWrap(-0.24, 1.38, 0.04, 11, leatherMat, silverTrim);
    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), silverTrim);
    pommel.position.y = -0.32;
    const head = createBeardedAxeHead(obsidianSteel, glowMat, 0.96);
    head.position.set(offhand ? -0.06 : 0.06, 0.94, 0);
    head.rotation.y = offhand ? Math.PI : 0;
    const backSpike = createCurvedHorn(offhand ? 1 : -1, 0.34, 0.28, 0.06, 0.032, silverTrim);
    backSpike.position.set(0, 0.98, 0);
    backSpike.rotation.z = (offhand ? -1 : 1) * Math.PI * 0.42;
    const topBlade = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.34, 4), obsidianSteel);
    topBlade.position.y = 1.3;
    g.add(shaft, pommel, head, backSpike, topBlade);
  } else if (weaponId === 'starfall_lance') {
    // Astral jousting great-lance with tiered fluted spiral cone & winged vamplate
    const grip = createLeatherGripWrap(-0.32, 0.72, 0.046, 10, leatherMat, brassTrim);
    const vamplate = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.08, 0),
        new THREE.Vector2(0.32, 0.14),
        new THREE.Vector2(0.28, 0.28),
        new THREE.Vector2(0.11, 0.42),
      ], 14),
      brassTrim,
    );
    vamplate.position.y = 0.32;
    const lanceCore = new THREE.Mesh(new THREE.ConeGeometry(0.17, 3.2, 8), obsidianSteel);
    lanceCore.position.y = 2.25;
    const glowSpiral = new THREE.Mesh(new THREE.ConeGeometry(0.18, 2.7, 4), glowMat);
    glowSpiral.scale.set(0.55, 1, 0.55);
    glowSpiral.position.y = 2.18;
    [-1, 1].forEach((side) => {
      const wing = createCurvedHorn(side, 0.48, 0.36, -0.05, 0.028, silverTrim);
      wing.position.set(side * 0.24, 0.56, 0);
      g.add(wing);
    });
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), glowMat);
    gem.position.set(0, 0.54, 0.24);
    g.add(grip, vamplate, lanceCore, glowSpiral, gem);
  } else if (weaponId === 'blood_crossbow') {
    // Crimson repeating repeater-crossbow with stacked bolt magazine
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.15, 1.5), obsidianSteel);
    stock.position.set(0, 0.18, 0.32);
    const grip = createLeatherGripWrap(-0.18, 0.36, 0.038, 6, leatherMat, brassTrim);
    grip.position.set(0, 0, 0.05);
    const magazine = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.24, 0.56), leatherMat);
    magazine.position.set(0, 0.36, 0.24);
    const magTrim = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.04, 0.58), brassTrim);
    magTrim.position.set(0, 0.48, 0.24);
    const prodCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.84, 0.2, 0.68),
      new THREE.Vector3(-0.42, 0.2, 0.96),
      new THREE.Vector3(0, 0.2, 1.02),
      new THREE.Vector3(0.42, 0.2, 0.96),
      new THREE.Vector3(0.84, 0.2, 0.68),
    ]);
    const prod = new THREE.Mesh(new THREE.TubeGeometry(prodCurve, 20, 0.042, 7, false), glowMat);
    const string = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.68, 4), silverTrim);
    string.rotation.z = Math.PI / 2;
    string.position.set(0, 0.2, 0.68);
    const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.56, 4), glowMat);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(0, 0.28, 1.12);
    g.add(stock, grip, magazine, magTrim, prod, string, bolt);
  } else if (weaponId === 'storm_orb') {
    // Floating tempest armillary sphere bound in orbiting lightning rings
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 2), glowMat);
    core.position.set(0, 0.28, 0.28);
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.026, 6, 24), brassTrim);
    ringA.position.set(0, 0.28, 0.28);
    ringA.rotation.set(0.6, 0.2, 0.4);
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.02, 6, 24), silverTrim);
    ringB.position.set(0, 0.28, 0.28);
    ringB.rotation.set(-0.5, 1.1, 0.2);
    const ringC = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.016, 6, 20), glowMat);
    ringC.position.set(0, 0.28, 0.28);
    ringC.rotation.set(Math.PI / 2, 0.35, 0);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), brassTrim);
      node.position.set(Math.cos(a) * 0.48, 0.28 + Math.sin(a) * 0.14, 0.28 + Math.sin(a) * 0.48);
      g.add(node);
    }
    g.add(core, ringA, ringB, ringC);
  } else if (weaponId === 'soul_flintlock') {
    // Twin engraved gothic soul-dueling flintlock pistols
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.32, 0.22), leatherMat);
    handle.position.set(0, -0.06, -0.08);
    handle.rotation.x = 0.42;
    const butt = new THREE.Mesh(new THREE.SphereGeometry(0.062, 8, 6), brassTrim);
    butt.position.set(0, -0.2, -0.18);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.085, 1.05, 8), obsidianSteel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.14, 0.42);
    const muzzle = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.016, 6, 12), brassTrim);
    muzzle.position.set(0, 0.14, 0.94);
    const lockPlate = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.28), silverTrim);
    lockPlate.position.set(0, 0.14, 0.1);
    const soulChamber = new THREE.Mesh(new THREE.OctahedronGeometry(0.064, 0), glowMat);
    soulChamber.position.set(0, 0.23, 0.26);
    g.add(handle, butt, barrel, muzzle, lockPlate, soulChamber);
  } else if (weaponId === 'nightmare_claws') {
    // Sculpted triple-blade gothic forearm razor talons (dual-wielded)
    const dir = offhand ? -1 : 1;
    const cuffGeo = new THREE.CylinderGeometry(0.115, 0.132, 0.42, 12);
    const cuff = new THREE.Mesh(cuffGeo, obsidianSteel);
    cuff.rotation.x = Math.PI * 0.5;
    cuff.position.set(0, 0.04, 0.08);
    const knucklePlate = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.12, 0.18), silverTrim);
    knucklePlate.position.set(0, 0.09, 0.28);
    const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.052, 0), glowMat);
    coreGem.position.set(0, 0.15, 0.26);
    g.add(cuff, knucklePlate, coreGem);
    [-0.088, 0, 0.088].forEach((ox, idx) => {
      const len = idx === 1 ? 1.18 : 0.96;
      const bladeShape = new THREE.Shape();
      bladeShape.moveTo(-0.028, 0);
      bladeShape.quadraticCurveTo(0.042 * dir, len * 0.45, 0.012 * dir, len);
      bladeShape.quadraticCurveTo(-0.038 * dir, len * 0.5, -0.028, 0);
      const bGeo = new THREE.ExtrudeGeometry(bladeShape, {
        depth: 0.022,
        bevelEnabled: true,
        bevelThickness: 0.012,
        bevelSize: 0.008,
        bevelSegments: 2,
      });
      bGeo.computeVertexNormals();
      const talon = new THREE.Mesh(bGeo, obsidianSteel);
      talon.rotation.x = Math.PI * 0.48;
      talon.position.set(ox, 0.08, 0.3);
      const edge = new THREE.Mesh(
        new THREE.BoxGeometry(0.014, 0.016, len * 0.85),
        glowMat,
      );
      edge.position.set(ox + dir * 0.012, 0.09, 0.32 + len * 0.42);
      g.add(talon, edge);
    });
  } else if (weaponId === 'seraph_fan') {
    // Pleated steel gothic war-fan with crescent razor arc
    const fanHandle = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.44, 10), brassTrim);
    fanHandle.position.y = 0.02;
    const pivot = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), glowMat);
    pivot.position.y = 0.24;
    g.add(fanHandle, pivot);
    for (let i = -3; i <= 3; i++) {
      const ang = i * 0.19;
      const rib = new THREE.Group();
      rib.position.y = 0.24;
      rib.rotation.z = ang;
      const bladeShape = new THREE.Shape();
      bladeShape.moveTo(0, 0);
      bladeShape.lineTo(0.09, 0.96);
      bladeShape.lineTo(0, 1.32);
      bladeShape.lineTo(-0.09, 0.96);
      bladeShape.closePath();
      const geo = new THREE.ExtrudeGeometry(bladeShape, {
        depth: 0.016,
        bevelEnabled: true,
        bevelThickness: 0.008,
        bevelSize: 0.006,
      });
      const leaf = new THREE.Mesh(geo, i % 2 === 0 ? obsidianSteel : silverTrim);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.22, 4), glowMat);
      tip.position.y = 1.4;
      rib.add(leaf, tip);
      g.add(rib);
    }
  } else if (weaponId === 'blight_censer') {
    // Swinging bronze cathedral plague censer on linked iron chain
    const haft = createLeatherGripWrap(-0.18, 1.65, 0.048, 12, leatherMat, brassTrim);
    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 8, 16), brassTrim);
    guard.rotation.x = Math.PI / 2;
    guard.position.y = 1.48;
    const chain = createLinkedChain(
      [
        new THREE.Vector3(0, 1.5, 0),
        new THREE.Vector3(0.08, 1.85, 0.18),
        new THREE.Vector3(0.12, 2.28, 0.26),
      ],
      8,
      0.036,
      0.011,
      silverTrim,
    );
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.32, 18, 14), brassTrim);
    ball.position.set(0.12, 2.6, 0.26);
    const glowCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), glowMat);
    glowCore.position.set(0.12, 2.6, 0.26);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.035, 8, 20), obsidianSteel);
    ring.position.set(0.12, 2.6, 0.26);
    ring.rotation.x = Math.PI * 0.35;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.26, 5), silverTrim);
      spike.position.set(0.12 + Math.cos(a) * 0.4, 2.6, 0.26 + Math.sin(a) * 0.4);
      spike.lookAt(0.12 + Math.cos(a) * 1.2, 2.6, 0.26 + Math.sin(a) * 1.2);
      spike.rotateX(Math.PI / 2);
      g.add(spike);
    }
    g.add(haft, guard, chain, ball, glowCore, ring);
  } else if (weaponId === 'void_kusarigama') {
    // Abyssal crescent sickle + trailing weighted iron plumb chain
    const haft = createLeatherGripWrap(-0.22, 1.85, 0.044, 14, leatherMat, silverTrim);
    const sickleShape = new THREE.Shape();
    sickleShape.moveTo(0, 0);
    sickleShape.quadraticCurveTo(0.86, 0.36, 1.28, -0.34);
    sickleShape.quadraticCurveTo(0.76, 0.1, 0, -0.18);
    sickleShape.closePath();
    const sGeo = new THREE.ExtrudeGeometry(sickleShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    const sickle = new THREE.Mesh(sGeo, obsidianSteel);
    sickle.position.set(0, 1.62, 0);
    const edgeGlow = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.08, 1.62, 0),
          new THREE.Vector3(0.78, 1.8, 0),
          new THREE.Vector3(1.24, 1.28, 0),
        ]),
        14,
        0.018,
        6,
        false,
      ),
      glowMat,
    );
    const chain = createLinkedChain(
      [
        new THREE.Vector3(0, -0.2, 0),
        new THREE.Vector3(-0.34, -0.55, 0.18),
        new THREE.Vector3(-0.56, -0.25, 0.56),
        new THREE.Vector3(-0.42, 0.25, 0.88),
      ],
      10,
      0.032,
      0.009,
      glowMat,
    );
    const plumb = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), obsidianSteel);
    plumb.position.set(-0.42, 0.25, 0.88);
    g.add(haft, sickle, edgeGlow, chain, plumb);
  } else if (weaponId === 'spine_greatbow') {
    // Monumental sculpted rib-bone greatbow with towering rail arrow
    const bowCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.55, -0.18),
      new THREE.Vector3(0, -0.82, 0.36),
      new THREE.Vector3(0, 0, 0.48),
      new THREE.Vector3(0, 0.82, 0.36),
      new THREE.Vector3(0, 1.55, -0.18),
    ]);
    const boneMat = new THREE.MeshStandardMaterial({
      color: 0xdccdb0,
      roughness: 0.44,
      metalness: 0.16,
    });
    const limb = new THREE.Mesh(new THREE.TubeGeometry(bowCurve, 28, 0.068, 10, false), boneMat);
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      const p = bowCurve.getPoint((i + 4) / 8);
      const ridge = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.018, 6, 12), brassTrim);
      ridge.position.copy(p);
      ridge.rotation.x = Math.PI * 0.4;
      g.add(ridge);
    }
    const string = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 3.05, 6),
      glowMat,
    );
    string.position.set(0, 0, -0.18);
    const arrow = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.35, 8), silverTrim);
    arrow.rotation.x = Math.PI / 2;
    arrow.position.set(0, 0, 0.72);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.38, 4), glowMat);
    tip.rotation.x = Math.PI / 2;
    tip.position.set(0, 0, 1.98);
    g.add(limb, string, arrow, tip);
  } else if (weaponId === 'solar_javelin') {
    // Winged gilded war javelin built to skewer airborne enemies
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.032, 3.4, 12), brassTrim);
    shaft.position.y = 1.25;
    const headShape = new THREE.Shape();
    headShape.moveTo(0, 0);
    headShape.lineTo(0.24, 0.2);
    headShape.lineTo(0.08, 0.56);
    headShape.lineTo(0, 1.05);
    headShape.lineTo(-0.08, 0.56);
    headShape.lineTo(-0.24, 0.2);
    headShape.closePath();
    const hGeo = new THREE.ExtrudeGeometry(headShape, {
      depth: 0.032,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.012,
    });
    hGeo.center();
    const head = new THREE.Mesh(hGeo, glowMat);
    head.position.y = 3.25;
    [-1, 1].forEach((side) => {
      const feather = createCurvedHorn(side, 0.52, 0.34, -0.04, 0.024, silverTrim);
      feather.position.set(side * 0.06, 2.75, 0);
      g.add(feather);
    });
    const tailRing = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.018, 8, 14), glowMat);
    tailRing.position.y = -0.35;
    g.add(shaft, head, tailRing);
  } else if (weaponId === 'blood_scythe') {
    // Colossal weeping-iron war-scythe with curved crescent blade
    const shaftCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.45, 0),
      new THREE.Vector3(-0.08, 1.0, 0.06),
      new THREE.Vector3(0.05, 2.35, -0.04),
      new THREE.Vector3(0, 3.2, 0),
    ]);
    const shaft = new THREE.Mesh(new THREE.TubeGeometry(shaftCurve, 22, 0.046, 8, false), obsidianSteel);
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(0, 0);
    bladeShape.quadraticCurveTo(0.85, 0.55, 1.65, -0.35);
    bladeShape.quadraticCurveTo(1.12, 0.08, 0.05, -0.22);
    bladeShape.closePath();
    const bGeo = new THREE.ExtrudeGeometry(bladeShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.012,
    });
    const blade = new THREE.Mesh(bGeo, obsidianSteel);
    blade.position.set(0, 3.08, -0.018);
    const edgeGlow = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.022, 6, 20, Math.PI * 0.72), glowMat);
    edgeGlow.position.set(0.72, 2.66, 0);
    edgeGlow.rotation.z = Math.PI * 0.14;
    const crown = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.52, 4), brassTrim);
    crown.position.set(0, 3.46, 0);
    g.add(shaft, blade, edgeGlow, crown);
  } else if (weaponId === 'iron_tonfa') {
    // Dual reinforced bladed steel forearm tonfas
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.095, 1.28, 0.14), obsidianSteel);
    body.position.set(0, 0.12, -0.04);
    const grip = createLeatherGripWrap(-0.14, 0.24, 0.048, 8, leatherMat, brassTrim);
    grip.rotation.x = Math.PI / 2;
    grip.position.set(0, 0.05, 0.12);
    const tipF = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.34, 4), glowMat);
    tipF.position.set(0, 0.88, -0.04);
    const tipB = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 4), brassTrim);
    tipB.rotation.x = Math.PI;
    tipB.position.set(0, -0.62, -0.04);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.24), brassTrim);
    guard.position.set(0, 0.06, 0.0);
    g.add(body, grip, tipF, tipB, guard);
  } else if (weaponId === 'eclipse_trident') {
    // Monumental three-prong abyssal tide trident
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.036, 3.45, 10), obsidianSteel);
    shaft.position.y = 1.25;
    const crossbar = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.042, 8, 16, Math.PI), brassTrim);
    crossbar.rotation.z = Math.PI;
    crossbar.position.y = 3.05;
    const midProng = new THREE.Mesh(new THREE.ConeGeometry(0.085, 1.15, 4), glowMat);
    midProng.position.y = 3.55;
    [-0.42, 0.42].forEach((px) => {
      const sideProng = new THREE.Mesh(new THREE.ConeGeometry(0.062, 0.88, 4), silverTrim);
      sideProng.position.set(px, 3.42, 0);
      sideProng.rotation.z = px > 0 ? -0.14 : 0.14;
      g.add(sideProng);
    });
    const collar = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowMat);
    collar.position.y = 2.75;
    g.add(shaft, crossbar, midProng, collar);
  } else if (weaponId === 'cinder_brazier') {
    // Caged furnace ember gauntlet launcher
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.72, 8, 1, true), brassTrim);
    cage.rotation.x = Math.PI / 2;
    cage.position.set(0, 0.05, 0.36);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 1), glowMat);
    core.position.set(0, 0.05, 0.44);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.76), obsidianSteel);
      rib.position.set(Math.cos(a) * 0.22, 0.05 + Math.sin(a) * 0.22, 0.36);
      g.add(rib);
    }
    const muzzle = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.038, 8, 16), brassTrim);
    muzzle.position.set(0, 0.05, 0.72);
    g.add(cage, core, muzzle);
  } else if (weaponId === 'astral_blades') {
    // Levitating violet rune chakram sawblade
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.052, 8, 28), obsidianSteel);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.1, 0.35);
    const glowRing = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.024, 6, 24), glowMat);
    glowRing.rotation.x = Math.PI / 2;
    glowRing.position.set(0, 0.1, 0.35);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.26, 4), glowMat);
      tooth.position.set(Math.cos(a) * 0.54, 0.1, 0.35 + Math.sin(a) * 0.54);
      tooth.rotation.set(0, -a, -Math.PI / 2);
      g.add(tooth);
    }
    g.add(ring, glowRing);
  } else if (weaponId === 'thorn_whip') {
    // Segmented living briar whip coiled from an engraved iron hilt
    const hilt = createLeatherGripWrap(-0.22, 0.56, 0.044, 10, leatherMat, brassTrim);
    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 6, 12), brassTrim);
    guard.position.set(0, 0.34, 0);
    g.add(hilt, guard);
    const whipCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.38, 0),
      new THREE.Vector3(0.06, 0.85, 0.14),
      new THREE.Vector3(-0.08, 1.48, 0.28),
      new THREE.Vector3(0.1, 2.08, 0.12),
      new THREE.Vector3(0.0, 2.75, 0.34),
    ]);
    const lash = new THREE.Mesh(new THREE.TubeGeometry(whipCurve, 26, 0.028, 7, false), obsidianSteel);
    g.add(lash);
    for (let i = 1; i <= 11; i++) {
      const t = i / 12;
      const p = whipCurve.getPoint(t);
      const thorn = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.18, 4), i % 2 === 0 ? glowMat : silverTrim);
      thorn.position.copy(p);
      thorn.rotation.set(0.4, i * 1.1, i % 2 === 0 ? 1.1 : -1.1);
      g.add(thorn);
    }
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.36, 4), glowMat);
    tip.position.set(0, 2.86, 0.38);
    tip.rotation.x = 0.28;
    g.add(tip);
  } else if (weaponId === 'grave_anchor') {
    // Colossal Abyssal Anchor with heavy shank, riveted stock, glowing chains & curved flukes
    const shank = new THREE.Mesh(new THREE.BoxGeometry(0.16, 2.65, 0.16), obsidianSteel);
    shank.position.y = 1.25;
    const stock = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.16, 0.2), brassTrim);
    stock.position.y = 2.18;
    [-0.58, 0.58].forEach((sx) => {
      const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), obsidianSteel);
      cap.position.set(sx, 2.18, 0);
      g.add(cap);
    });
    const eyeRing = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.048, 8, 16), brassTrim);
    eyeRing.position.y = 2.74;
    const flukeCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.92, 1.05, 0),
      new THREE.Vector3(-0.56, 0.38, 0),
      new THREE.Vector3(0, 0.08, 0),
      new THREE.Vector3(0.56, 0.38, 0),
      new THREE.Vector3(0.92, 1.05, 0),
    ]);
    const flukeArc = new THREE.Mesh(new THREE.TubeGeometry(flukeCurve, 22, 0.1, 8, false), obsidianSteel);
    const flukeGlow = new THREE.Mesh(new THREE.TubeGeometry(flukeCurve, 20, 0.045, 6, false), glowMat);
    flukeGlow.position.z = 0.09;
    [-1, 1].forEach((side) => {
      const palm = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.42, 4), silverTrim);
      palm.position.set(side * 0.96, 1.2, 0);
      palm.rotation.z = side * -0.45;
      g.add(palm);
    });
    const grip = createLeatherGripWrap(-0.24, 0.72, 0.068, 12, leatherMat, brassTrim);
    g.add(shank, stock, eyeRing, flukeArc, flukeGlow, grip);
  } else if (weaponId === 'eclipse_halberd') {
    // Tall ceremonial polearm with crescent eclipse axe blade & back spike
    const shaft = createLeatherGripWrap(-0.35, 3.25, 0.046, 22, leatherMat, brassTrim);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.075, 0.34, 8), brassTrim);
    collar.position.y = 2.55;
    const topSpike = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.92, 4), silverTrim);
    topSpike.position.y = 3.16;
    const axeShape = new THREE.Shape();
    axeShape.moveTo(0, 0);
    axeShape.quadraticCurveTo(0.68, 0.18, 0.84, -0.34);
    axeShape.quadraticCurveTo(0.58, -0.82, 0.02, -0.76);
    axeShape.quadraticCurveTo(0.24, -0.38, 0, 0);
    const axeGeo = new THREE.ExtrudeGeometry(axeShape, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.014 });
    axeGeo.translate(0.04, 2.75, -0.022);
    const axeBlade = new THREE.Mesh(axeGeo, obsidianSteel);
    const crescentGlow = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.026, 6, 18, Math.PI * 1.1), glowMat);
    crescentGlow.position.set(0.52, 2.38, 0);
    crescentGlow.rotation.z = -Math.PI * 0.55;
    const backHook = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.48, 4), brassTrim);
    backHook.position.set(-0.28, 2.48, 0);
    backHook.rotation.z = Math.PI * 0.48;
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), glowMat);
    orb.position.set(0.28, 2.4, 0.05);
    g.add(shaft, collar, topSpike, axeBlade, crescentGlow, backHook, orb);
  } else if (weaponId === 'bone_shotgun') {
    // Ossein Blunderbuss: flared ivory-ribbed wide-bore cannon stock
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.62), leatherMat);
    stock.position.set(0, -0.06, -0.18);
    stock.rotation.x = 0.22;
    const boneIvory = new THREE.MeshStandardMaterial({ color: 0xd4cbb8, roughness: 0.68, metalness: 0.08 });
    const receiver = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.22, 0.56), boneIvory);
    receiver.position.set(0, 0.06, 0.22);
    const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.095, 0.92, 10), obsidianSteel);
    barrel.rotation.x = Math.PI / 2;
    barrel.position.set(0, 0.08, 0.72);
    const bellMuzzle = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.12, 0.28, 10, 1, true), brassTrim);
    bellMuzzle.rotation.x = Math.PI / 2;
    bellMuzzle.position.set(0, 0.08, 1.24);
    const runeCore = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.06, 0.68), glowMat);
    runeCore.position.set(0, 0.19, 0.58);
    g.add(stock, receiver, barrel, bellMuzzle, runeCore);
  } else if (weaponId === 'soul_lance_rail') {
    // Voidpiercer Lance: twin split magnetic rails suspending a blazing plasma spine
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.2, 0.68), obsidianSteel);
    stock.position.set(0, -0.04, -0.2);
    const upperRail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.075, 1.56), obsidianSteel);
    upperRail.position.set(0, 0.16, 0.78);
    const lowerRail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.075, 1.56), obsidianSteel);
    lowerRail.position.set(0, -0.02, 0.78);
    const beamCore = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 1.48, 8), glowMat);
    beamCore.rotation.x = Math.PI / 2;
    beamCore.position.set(0, 0.07, 0.8);
    for (let i = 0; i < 3; i++) {
      const coil = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.024, 6, 14), brassTrim);
      coil.position.set(0, 0.07, 0.36 + i * 0.42);
      g.add(coil);
    }
    g.add(stock, upperRail, lowerRail, beamCore);
  } else if (weaponId === 'ribcage_flail') {
    // Ossuary Pendulum: articulated spine chain swinging a screaming glowing skull!
    const boneIvory = new THREE.MeshStandardMaterial({ color: 0xe2d8c2, roughness: 0.62, metalness: 0.08 });
    const grip = createLeatherGripWrap(-0.22, 0.92, 0.048, 12, leatherMat, brassTrim);
    const guard = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.025, 6, 12), boneIvory);
    guard.position.y = 0.72;
    g.add(grip, guard);
    const chainCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.78, 0),
      new THREE.Vector3(0.12, 1.32, 0.14),
      new THREE.Vector3(-0.08, 1.88, 0.24),
      new THREE.Vector3(0.06, 2.38, 0.16),
    ]);
    const spineChain = createLinkedChain(chainCurve.getPoints(5), 9, 0.065, 0.018, boneIvory);
    g.add(spineChain);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), boneIvory);
    skull.scale.set(0.92, 1.06, 1.04);
    skull.position.set(0.06, 2.52, 0.18);
    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 6, 6), glowMat);
      eye.position.set(0.06 + side * 0.11, 2.56, 0.42);
      const horn = createCurvedHorn(side, 0.36, 0.16, -0.05, 0.032, brassTrim);
      horn.position.set(0.06 + side * 0.18, 2.74, 0.14);
      g.add(eye, horn);
    });
    const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.12, 0.22), boneIvory);
    jaw.position.set(0.06, 2.26, 0.28);
    g.add(skull, jaw);
  } else if (weaponId === 'clockwork_saw') {
    // Chrono-Shredder: brass clock-gear buzzsaw spinning at the tip of a steam-shaft
    const shaft = createLeatherGripWrap(-0.24, 1.65, 0.052, 14, leatherMat, brassTrim);
    const yoke = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.48, 0.22), obsidianSteel);
    yoke.position.set(0, 1.56, 0);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.08, 18), brassTrim);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(0, 2.04, 0.06);
    wheel.userData.spinSaw = true;
    const core = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.05, 6, 16), glowMat);
    core.rotation.y = Math.PI / 2;
    core.position.set(0, 2.04, 0.06);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.28, 4), silverTrim);
      tooth.position.set(0, 2.04 + Math.cos(a) * 0.74, 0.06 + Math.sin(a) * 0.74);
      tooth.rotation.x = a;
      wheel.add(tooth);
    }
    g.add(shaft, yoke, wheel, core);
  } else if (weaponId === 'parasite_symbiote') {
    // Abyssal Tendril: writhing crimson-violet living flesh whip-blade with blinking eyes
    const fleshMat = new THREE.MeshStandardMaterial({ color: 0x4b1230, emissive: 0x6b0f3e, emissiveIntensity: 0.45, roughness: 0.28, metalness: 0.18 });
    const hiltPod = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 10), fleshMat);
    hiltPod.scale.set(0.95, 1.25, 0.95);
    hiltPod.position.y = 0.25;
    const tendrilCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.35, 0),
      new THREE.Vector3(0.14, 0.95, 0.18),
      new THREE.Vector3(-0.18, 1.62, 0.06),
      new THREE.Vector3(0.12, 2.28, 0.24),
      new THREE.Vector3(0.0, 2.95, 0.08),
    ]);
    const body = new THREE.Mesh(new THREE.TubeGeometry(tendrilCurve, 26, 0.075, 8, false), fleshMat);
    for (let i = 1; i <= 5; i++) {
      const p = tendrilCurve.getPoint(i / 6);
      const eyeOrb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), glowMat);
      eyeOrb.position.set(p.x + (i % 2 === 0 ? 0.06 : -0.06), p.y, p.z + 0.065);
      const barb = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.26, 4), obsidianSteel);
      barb.position.copy(p);
      barb.rotation.z = i % 2 === 0 ? -1.1 : 1.1;
      g.add(eyeOrb, barb);
    }
    const tipFang = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.48, 5), glowMat);
    tipFang.position.set(0, 3.12, 0.06);
    g.add(hiltPod, body, tipFang);
  } else if (weaponId === 'organ_pipe_cannon') {
    // Cathedral Dirge: brass shoulder-mounted pipe organ firing sonic shock-rings
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.56), leatherMat);
    box.position.set(0, 0.04, 0.12);
    g.add(box);
    const heights = [0.72, 1.05, 1.38, 1.12, 0.78];
    heights.forEach((h, idx) => {
      const px = (idx - 2) * 0.11;
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, h, 8), brassTrim);
      pipe.rotation.x = Math.PI / 2;
      pipe.position.set(px, 0.22 + Math.abs(idx - 2) * -0.03, 0.25 + h * 0.42);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.012, 5, 10), glowMat);
      lip.position.set(px, 0.22 + Math.abs(idx - 2) * -0.03, 0.25 + h * 0.9);
      g.add(pipe, lip);
    });
  } else if (weaponId === 'prism_kaleidoscope') {
    // Shattered Oculus: spinning brass astrolabe framing a refracting prism glass eye
    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.036, 8, 28), brassTrim);
    outerRing.position.set(0, 0.22, 0.45);
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 6, 22), silverTrim);
    innerRing.rotation.y = Math.PI / 3;
    innerRing.position.set(0, 0.22, 0.45);
    const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), glowMat);
    prism.position.set(0, 0.22, 0.45);
    const handle = createLeatherGripWrap(-0.18, 0.35, 0.04, 8, leatherMat, brassTrim);
    handle.position.set(0, -0.08, 0.12);
    g.add(outerRing, innerRing, prism, handle);
  } else if (weaponId === 'swarm_urn') {
    // Locust Ossuary: cursed jade-smoking funerary urn releasing spectral bone-moths
    const urnBody = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), obsidianSteel);
    urnBody.scale.set(0.9, 1.24, 0.9);
    urnBody.position.set(0, 0.08, 0.36);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.038, 6, 14), brassTrim);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(0, 0.42, 0.36);
    const lidSmoke = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 1), glowMat);
    lidSmoke.position.set(0, 0.46, 0.36);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const moth = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.16, 3), glowMat);
      moth.position.set(Math.cos(a) * 0.38, 0.52 + i * 0.08, 0.36 + Math.sin(a) * 0.28);
      moth.rotation.z = Math.PI / 2;
      g.add(moth);
    }
    g.add(urnBody, rim, lidSmoke);
  } else if (weaponId === 'astral_spellsword') {
    // Starlight Spellsword: sleek silver-moonlight blade ringed with floating arcane sigil arcs
    const grip = createLeatherGripWrap(-0.22, 0.48, 0.042, 10, leatherMat, silverTrim);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.06, 0.14), brassTrim);
    guard.position.y = 0.28;
    const guardWingL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 4), glowMat);
    guardWingL.position.set(-0.34, 0.36, 0);
    guardWingL.rotation.z = 0.72;
    const guardWingR = guardWingL.clone();
    guardWingR.position.x = 0.34;
    guardWingR.rotation.z = -0.72;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.35, 0.032), silverTrim);
    blade.position.y = 1.48;
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.045, 2.15, 0.046), glowMat);
    core.position.y = 1.46;
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.42, 4), glowMat);
    tip.position.y = 2.86;
    const halo = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 6, 20), glowMat);
    halo.position.set(0, 0.65, 0);
    halo.rotation.x = Math.PI / 2;
    g.add(grip, guard, guardWingL, guardWingR, blade, core, tip, halo);
  } else if (weaponId === 'sovereign_arsenal') {
    // Gate of Ash: floating golden crown ring surrounded by 5 phantom greatswords ready to launch
    const gateRing = new THREE.Mesh(new THREE.TorusGeometry(0.72, 0.032, 6, 28), brassTrim);
    gateRing.position.set(0, 1.35, -0.45);
    g.add(gateRing);
    for (let i = 0; i < 5; i++) {
      const a = (i / 4) * Math.PI - Math.PI;
      const sx = Math.cos(a) * 0.78;
      const sy = 1.35 + Math.sin(a * -1) * 0.42;
      const mini = new THREE.Group();
      const mb = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.15, 0.025), silverTrim);
      mb.position.y = 0.58;
      const mt = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.28, 4), glowMat);
      mt.position.y = 1.28;
      const mg = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.045, 0.06), brassTrim);
      mini.add(mb, mt, mg);
      mini.rotation.x = Math.PI / 2;
      mini.position.set(sx, sy, -0.35 + (i === 2 ? 0.22 : 0));
      g.add(mini);
    }
    const hilt = createLeatherGripWrap(-0.18, 0.42, 0.038, 8, leatherMat, brassTrim);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), glowMat);
    orb.position.set(0, 0.36, 0.1);
    g.add(hilt, orb);
  } else if (weaponId === 'eclipse_bladeswarm') {
    // Eclipse Volley: twin orbiting void-runed scabbards & 6 razor phantom claymores fanning out
    const coreEye = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 1), glowMat);
    coreEye.position.set(0, 1.05, -0.2);
    const ringA = new THREE.Mesh(new THREE.TorusGeometry(0.64, 0.024, 6, 26), obsidianSteel);
    ringA.position.copy(coreEye.position);
    ringA.rotation.x = 0.5;
    const ringB = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.02, 6, 28), glowMat);
    ringB.position.copy(coreEye.position);
    ringB.rotation.y = 0.65;
    g.add(coreEye, ringA, ringB);
    for (let i = 0; i < 6; i++) {
      const ang = (i / 6) * Math.PI * 2;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.02, 0.022), obsidianSteel);
      const edge = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.96, 0.03), glowMat);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.24, 4), glowMat);
      tip.position.y = 0.62;
      const phantom = new THREE.Group();
      phantom.add(blade, edge, tip);
      phantom.rotation.x = Math.PI / 2;
      phantom.position.set(Math.cos(ang) * 0.72, 1.05 + Math.sin(ang) * 0.58, -0.18);
      g.add(phantom);
    }
    const handle = createLeatherGripWrap(-0.18, 0.36, 0.036, 8, leatherMat, silverTrim);
    g.add(handle);
  } else if (weaponId === 'tarot_of_ash' || weaponId === 'phantom_deck') {
    // Floating Royal Tarot Deck: fanned razor-iron cards hovering above an ornate gilded palm-cradle
    const isVoid = weaponId === 'phantom_deck';
    const cardFaceMat = new THREE.MeshStandardMaterial({
      color: isVoid ? 0x160f26 : 0x2e0b14,
      emissive: glowMat.emissive,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.65,
    });
    const palmFrame = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 6, 18), brassTrim);
    palmFrame.rotation.x = Math.PI / 2;
    palmFrame.position.set(0, 0.24, 0);
    g.add(palmFrame);
    for (let i = 0; i < 5; i++) {
      const f = (i - 2) * 0.28;
      const card = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.5, 0.018), cardFaceMat);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.52, 0.01), glowMat);
      const sigil = new THREE.Mesh(new THREE.OctahedronGeometry(0.075, 0), isVoid ? glowMat : brassTrim);
      sigil.position.z = 0.016;
      const cg = new THREE.Group();
      cg.add(trim, card, sigil);
      cg.position.set(Math.sin(f) * 0.46, 0.72 + Math.cos(f) * 0.14, 0.04 * i);
      cg.rotation.z = -f * 0.85;
      cg.rotation.y = f * 0.18;
      g.add(cg);
    }
    const coreGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), glowMat);
    coreGem.position.set(0, 0.34, 0);
    g.add(coreGem);
  } else if (weaponId === 'gilded_kunai_fan') {
    // Triple fanned ringed throwing kunai gleaming with wind-silver edge runes
    for (let i = 0; i < 3; i++) {
      const ang = (i - 1) * 0.34;
      const kg = new THREE.Group();
      const blade = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.72, 4), silverTrim);
      blade.scale.set(1.25, 1, 0.24);
      blade.position.y = 0.68;
      const edge = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.68, 4), glowMat);
      edge.scale.set(1.2, 1, 0.28);
      edge.position.y = 0.68;
      const grip = createLeatherGripWrap(-0.08, 0.38, 0.028, 6, leatherMat, brassTrim);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.016, 6, 14), brassTrim);
      ring.position.y = -0.14;
      kg.add(blade, edge, grip, ring);
      kg.position.set((i - 1) * 0.2, 0.28, (i === 1 ? 0.05 : -0.02));
      kg.rotation.z = -ang;
      g.add(kg);
    }
  } else if (weaponId === 'requiem_warbell') {
    // Colossal Cathedral Greatbell mounted on an armored bronze war-haft
    const shaft = createLeatherGripWrap(-0.28, 2.3, 0.058, 16, leatherMat, brassTrim);
    const bellBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.68, 1.05, 16, 1, true), brassTrim);
    bellBody.position.y = 2.15;
    bellBody.material = brassTrim.clone();
    bellBody.material.side = THREE.DoubleSide;
    const bellTop = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8), brassTrim);
    bellTop.position.y = 2.66;
    const bellLip = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.055, 8, 20), glowMat);
    bellLip.rotation.x = Math.PI / 2;
    bellLip.position.y = 1.64;
    const clapper = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), glowMat);
    clapper.position.y = 1.7;
    const crownHalo = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.032, 6, 18), glowMat);
    crownHalo.position.y = 2.9;
    crownHalo.rotation.x = Math.PI / 2;
    g.add(shaft, bellBody, bellTop, bellLip, clapper, crownHalo);
  } else if (weaponId === 'astral_grimoire') {
    // Chained floating obsidian spellbook opened wide with glowing rune pages
    const coverMat = new THREE.MeshStandardMaterial({ color: 0x1a1426, roughness: 0.4, metalness: 0.65 });
    const pageMat = new THREE.MeshStandardMaterial({ color: 0xeadfb8, emissive: glowMat.emissive, emissiveIntensity: 0.35, roughness: 0.6 });
    const spine = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.14), brassTrim);
    spine.position.set(0, 0.78, 0);
    [-1, 1].forEach((side) => {
      const cover = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.74, 0.045), coverMat);
      cover.position.set(side * 0.25, 0.78, 0.06);
      cover.rotation.y = -side * 0.42;
      const page = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.66, 0.035), pageMat);
      page.position.set(side * 0.23, 0.78, 0.09);
      page.rotation.y = -side * 0.34;
      g.add(cover, page);
    });
    const sigil = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.018, 6, 20), glowMat);
    sigil.position.set(0, 0.78, 0.28);
    const orbitGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.1, 0), glowMat);
    orbitGem.position.set(0, 1.32, 0.14);
    const grip = createLeatherGripWrap(-0.1, 0.4, 0.03, 6, leatherMat, brassTrim);
    g.add(spine, sigil, orbitGem, grip);
  } else if (weaponId === 'mirror_parasol') {
    // Gothic razor-spoke frost parasol with sleek silver canopy and pointed ferrule
    const shaft = createLeatherGripWrap(-0.24, 2.35, 0.032, 16, silverTrim, brassTrim);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.46, 6), glowMat);
    tip.position.y = 2.32;
    const canopyMat = new THREE.MeshStandardMaterial({
      color: 0x1e2c44,
      emissive: glowMat.emissive,
      emissiveIntensity: 0.22,
      roughness: 0.3,
      metalness: 0.55,
      side: THREE.DoubleSide,
    });
    const canopy = new THREE.Mesh(new THREE.ConeGeometry(0.92, 0.52, 10, 1, true), canopyMat);
    canopy.position.y = 1.88;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.025, 6, 20), glowMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 1.62;
    g.add(shaft, tip, canopy, rim);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.28, 4), silverTrim);
      spoke.rotation.z = -Math.PI / 2;
      spoke.rotation.y = a;
      spoke.position.set(Math.cos(a) * 0.98, 1.62, Math.sin(a) * 0.98);
      g.add(spoke);
    }
  } else if (weaponId === 'chain_chakram_twin') {
    // Twin interlocked blazing eclipse ring-chakrams
    [-1, 1].forEach((side, idx) => {
      const ringGroup = new THREE.Group();
      const outer = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.052, 8, 28), obsidianSteel);
      const bladeEdge = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.022, 6, 28), glowMat);
      ringGroup.add(outer, bladeEdge);
      for (let t = 0; t < 10; t++) {
        const a = (t / 10) * Math.PI * 2;
        const tooth = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.2, 4), idx === 0 ? brassTrim : glowMat);
        tooth.position.set(Math.cos(a) * 0.62, Math.sin(a) * 0.62, 0);
        tooth.rotation.z = a - Math.PI / 2;
        ringGroup.add(tooth);
      }
      ringGroup.position.set(side * 0.26, 0.68 + idx * 0.22, idx * 0.08);
      ringGroup.rotation.y = side * 0.25;
      g.add(ringGroup);
    });
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.06), brassTrim);
    grip.position.y = 0.24;
    g.add(grip);
  } else if (weaponId === 'executioner_halberd') {
    // Towering spiked royal headsman poleaxe with crescent beard blade and crimson fuller
    const shaft = createLeatherGripWrap(-0.32, 3.25, 0.05, 20, leatherMat, brassTrim);
    const axeShape = new THREE.Shape();
    axeShape.moveTo(0, 0);
    axeShape.quadraticCurveTo(0.88, 0.28, 0.94, 0.92);
    axeShape.quadraticCurveTo(0.48, 0.66, 0.08, 0.62);
    axeShape.lineTo(0, 0);
    const axeGeo = new THREE.ExtrudeGeometry(axeShape, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.014 });
    axeGeo.center();
    const axe = new THREE.Mesh(axeGeo, obsidianSteel);
    axe.position.set(0.48, 2.75, 0);
    const axeEdge = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.88, 0.06), glowMat);
    axeEdge.position.set(0.88, 2.86, 0);
    axeEdge.rotation.z = -0.18;
    const rearHook = createCurvedHorn(-1, 0.56, 0.26, 0.07, 0.025, obsidianSteel);
    rearHook.position.set(-0.08, 2.78, 0);
    const topSpike = new THREE.Mesh(new THREE.ConeGeometry(0.09, 1.05, 4), glowMat);
    topSpike.position.set(0, 3.56, 0);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.34, 8), brassTrim);
    collar.position.set(0, 2.38, 0);
    g.add(shaft, axe, axeEdge, rearHook, topSpike, collar);
  } else {
    const shaft = createLeatherGripWrap(-0.28, 3.35, 0.046, 20, leatherMat, silverTrim);
    const buttCap = new THREE.Mesh(new THREE.ConeGeometry(0.056, 0.28, 5), silverTrim);
    buttCap.rotation.x = Math.PI;
    buttCap.position.y = -0.4;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.072, 0.32, 10), silverTrim);
    collar.position.y = 2.92;
    // Winged spear lugs framing the blade base
    [-1, 1].forEach((side) => {
      const wingLug = createCurvedHorn(side, 0.34, 0.26, 0.06, 0.026, silverTrim);
      wingLug.position.set(side * 0.08, 2.92, 0);
      g.add(wingLug);
    });
    const spearShape = new THREE.Shape();
    spearShape.moveTo(0, 0);
    spearShape.quadraticCurveTo(0.19, 0.3, 0.09, 0.78);
    spearShape.lineTo(0, 1.24);
    spearShape.lineTo(-0.09, 0.78);
    spearShape.quadraticCurveTo(-0.19, 0.3, 0, 0);
    const spearGeo = new THREE.ExtrudeGeometry(spearShape, {
      depth: 0.036,
      bevelEnabled: true,
      bevelThickness: 0.018,
      bevelSize: 0.012,
    });
    spearGeo.center();
    const spear = new THREE.Mesh(spearGeo, obsidianSteel);
    spear.position.y = 3.58;
    const rune = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.74, 4, 6), glowMat);
    rune.position.y = 3.5;
    g.add(shaft, buttCap, collar, spear, rune);
  }

  // Universal Sculpted Masterwork Details applied to EVERY weapon (forged collar runes, glowing energy core, metallic filigree rivets)
  const box = new THREE.Box3().setFromObject(g);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  if (size.length() > 0.25) {
    const isDisc = weaponId === 'phantom_chakram' || weaponId === 'seraph_fan';
    if (isDisc) {
      // Orbiting engraved halo & 4 razor studs around disc/fan weapons
      const halo = new THREE.Mesh(
        new THREE.TorusGeometry(Math.max(size.x, size.y) * 0.44, 0.016, 6, 28),
        silverTrim,
      );
      halo.position.set(center.x, center.y, center.z + 0.03);
      g.add(halo);
      for (let ri = 0; ri < 4; ri++) {
        const ra = (ri / 4) * Math.PI * 2 + Math.PI / 4;
        const stud = new THREE.Mesh(new THREE.OctahedronGeometry(0.038, 0), glowMat);
        stud.position.set(
          center.x + Math.cos(ra) * Math.max(size.x, size.y) * 0.34,
          center.y + Math.sin(ra) * Math.max(size.x, size.y) * 0.34,
          center.z + 0.055,
        );
        g.add(stud);
      }
    } else if (size.z > size.y * 1.15) {
      // Ranged / firearm / cannon / crossbow barrel engravings & sight jewel
      const sightBand = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.014, 6, 16), brassTrim);
      sightBand.position.set(center.x, center.y + 0.04, center.z + size.z * 0.22);
      const sightGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), glowMat);
      sightGem.position.set(center.x, center.y + Math.min(0.24, size.y * 0.42), center.z + size.z * 0.34);
      const rearBand = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.013, 6, 16), silverTrim);
      rearBand.position.set(center.x, center.y + 0.02, center.z - size.z * 0.16);
      g.add(sightBand, sightGem, rearBand);
    } else {
      // Melee / polearm / staff: twin filigree collars, spine rune studs & pommel gem ring
      const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.015, 6, 14), brassTrim);
      collarRing.rotation.x = Math.PI / 2;
      collarRing.position.set(center.x, box.min.y + size.y * 0.28, center.z);
      const midRune = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), glowMat);
      midRune.position.set(center.x, box.min.y + size.y * 0.56, center.z + 0.045);
      const midRuneBack = midRune.clone();
      midRuneBack.position.z = center.z - 0.045;
      const tipJewel = new THREE.Mesh(new THREE.OctahedronGeometry(0.028, 0), glowMat);
      tipJewel.position.set(center.x, box.max.y - size.y * 0.14, center.z);
      const pommelRing = new THREE.Mesh(new THREE.TorusGeometry(0.068, 0.013, 6, 12), silverTrim);
      pommelRing.rotation.x = Math.PI / 2;
      pommelRing.position.set(center.x, box.min.y + 0.06, center.z);
      g.add(collarRing, midRune, midRuneBack, tipJewel, pommelRing);
    }
  }

  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) o.castShadow = true;
  });
  return g;
}

// ============================================================
// THE FORSAKEN SOVEREIGN — Modeled after user's reference art!
// Pale face, crimson eyes, long black hair, jagged crown,
// spiked obsidian-silver armor, blood-crimson lined mantle,
// draping silver back-chains, and Unbound Apocalypse wings!
// ============================================================

export function buildSovereignRig(initialWeapon: WeaponId, maxAnisotropy: number): CharacterRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const metalTex = createEngravedArmorTexture('#1d1924', '#9e95a8', maxAnisotropy);
  const obsidianMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    map: metalTex.map,
    bumpMap: metalTex.bumpMap,
    bumpScale: 0.035,
    roughnessMap: metalTex.roughnessMap,
    metalness: 0.92,
    roughness: 0.24,
    clearcoat: 0.6,
    clearcoatRoughness: 0.22,
  });
  const silverTrimMat = new THREE.MeshStandardMaterial({
    color: 0xb6aec0,
    roughnessMap: metalTex.roughnessMap,
    metalness: 0.95,
    roughness: 0.18,
  });
  const skinTex = createSkinFaceTexture(
    '#e2d6dc',
    'rgba(182, 108, 128, 0.24)',
    '#8e5662',
    '#15111a',
    maxAnisotropy,
  );
  const skinMat = new THREE.MeshStandardMaterial({
    map: skinTex.map,
    roughnessMap: skinTex.roughnessMap,
    roughness: 0.56,
    metalness: 0.04,
  });
  const hairTex = createHairStrandTexture('#0c0a11', '#48405a', maxAnisotropy);
  const hairMat = new THREE.MeshStandardMaterial({
    map: hairTex.map,
    bumpMap: hairTex.bumpMap,
    bumpScale: 0.028,
    roughnessMap: hairTex.roughnessMap,
    roughness: 0.44,
    metalness: 0.28,
    side: THREE.DoubleSide,
  });
  const cloakOuterTex = createClothWeaveTexture('#0d0a12', '#8f7d99', maxAnisotropy);
  const cloakOuterMat = new THREE.MeshStandardMaterial({
    map: cloakOuterTex.map,
    bumpMap: cloakOuterTex.bumpMap,
    bumpScale: 0.035,
    roughnessMap: cloakOuterTex.roughnessMap,
    roughness: 0.92,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });
  const cloakInnerTex = createClothWeaveTexture('#591022', '#c8a46b', maxAnisotropy);
  const cloakInnerMat = new THREE.MeshStandardMaterial({
    map: cloakInnerTex.map,
    bumpMap: cloakInnerTex.bumpMap,
    bumpScale: 0.032,
    roughnessMap: cloakInnerTex.roughnessMap,
    roughness: 0.86,
    metalness: 0.1,
    side: THREE.DoubleSide,
  });
  const eyeMat = new THREE.MeshStandardMaterial({
    color: 0xe6294b, // glowing crimson irises
    emissive: 0xc81f3d,
    emissiveIntensity: 1.45,
    roughness: 0.22,
  });
  const bladeGlowMat = new THREE.MeshStandardMaterial({
    color: 0xb47bff, // amethyst Sorrow flame default
    emissive: 0x8f4de6,
    emissiveIntensity: 1.25,
    metalness: 0.4,
    roughness: 0.26,
  });
  const wingMemMat = new THREE.MeshStandardMaterial({
    color: 0x260914,
    emissive: 0x8f1832,
    emissiveIntensity: 0.62,
    roughness: 0.76,
    side: THREE.DoubleSide,
  });

  // Sculpted armored greaves with winged gothic knee poleyns & spurred sabatons
  const buildLeg = (side: number) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.2, 0.98, 0);
    const cuisse = createSculptedLimb(0.145, 0.132, 0.105, 0.48, obsidianMat);
    const knee = new THREE.Mesh(new THREE.ConeGeometry(0.102, 0.28, 4), silverTrimMat);
    knee.rotation.x = Math.PI * 0.32;
    knee.position.set(0, -0.44, 0.13);
    const kneeWing = createCurvedHorn(side, 0.22, 0.14, 0.08, 0.022, silverTrimMat);
    kneeWing.position.set(side * 0.08, -0.45, 0.07);
    const greave = createSculptedLimb(0.11, 0.102, 0.08, 0.46, obsidianMat);
    greave.position.y = -0.48;
    const shinRidge = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.32, 4, 5), silverTrimMat);
    shinRidge.position.set(0, -0.7, 0.098);
    const calfStrapUpper = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.013, 5, 14), silverTrimMat);
    calfStrapUpper.rotation.x = Math.PI / 2;
    calfStrapUpper.position.set(0, -0.56, 0.01);
    const calfStrapLower = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.012, 5, 14), obsidianMat);
    calfStrapLower.rotation.x = Math.PI / 2;
    calfStrapLower.position.set(0, -0.76, 0.01);
    const spur = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.14, 4), silverTrimMat);
    spur.rotation.x = -Math.PI * 0.56;
    spur.position.set(0, -0.89, -0.14);
    const sabaton = new THREE.Mesh(new THREE.CapsuleGeometry(0.078, 0.26, 5, 10), obsidianMat);
    sabaton.rotation.x = Math.PI / 2;
    sabaton.position.set(0, -0.92, 0.12);
    const toeCap = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.16, 4), silverTrimMat);
    toeCap.rotation.x = Math.PI / 2;
    toeCap.position.set(0, -0.93, 0.29);
    // Articulated hip, knee & ankle overlap spheres so joints stay seamless in every pose
    const hipBall = new THREE.Mesh(new THREE.SphereGeometry(0.138, 10, 8), obsidianMat);
    const kneeJoint = new THREE.Mesh(new THREE.SphereGeometry(0.108, 10, 8), obsidianMat);
    kneeJoint.position.set(0, -0.46, 0.01);
    const ankleJoint = new THREE.Mesh(new THREE.SphereGeometry(0.082, 8, 8), silverTrimMat);
    ankleJoint.position.set(0, -0.88, 0.02);
    leg.add(hipBall, kneeJoint, ankleJoint, cuisse, knee, kneeWing, greave, shinRidge, calfStrapUpper, calfStrapLower, spur, sabaton, toeCap);
    return leg;
  };
  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Lean sculpted obsidian cuirass with layered silver gothic filigree ribs & crimson ruby clasp
  const torso = createSculptedTorso(obsidianMat, 1.0, 0.68);
  torso.position.y = 1.06;

  // Multi-tier sweeping silver ribcage filigree blades
  [-1, 1].forEach((side) => {
    const ribTop = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.05, 1.38, 0.27),
        new THREE.Vector3(side * 0.19, 1.62, 0.27),
        new THREE.Vector3(side * 0.34, 1.78, 0.14),
      ]), 12, 0.024, 6, false),
      silverTrimMat,
    );
    const ribLow = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 0.06, 1.24, 0.24),
        new THREE.Vector3(side * 0.18, 1.42, 0.24),
        new THREE.Vector3(side * 0.29, 1.54, 0.14),
      ]), 10, 0.017, 5, false),
      silverTrimMat,
    );
    bodyPivot.add(ribTop, ribLow);
  });
  const gemFrame = new THREE.Mesh(new THREE.OctahedronGeometry(0.115, 0), silverTrimMat);
  gemFrame.scale.set(0.9, 1.42, 0.45);
  gemFrame.position.set(0, 1.62, 0.29);
  bodyPivot.add(gemFrame);
  const heartGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.082, 0), eyeMat);
  heartGem.scale.set(0.84, 1.35, 0.72);
  heartGem.position.set(0, 1.62, 0.32);

  // Sculpted Blender-style layered neck gorget & flared hip tasset armor plates
  const gorget = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.045, 10, 24, Math.PI * 1.4), silverTrimMat);
  gorget.rotation.x = Math.PI * 0.44;
  gorget.rotation.z = Math.PI * 0.8;
  gorget.position.set(0, 1.84, 0.06);
  [-1, 1].forEach((side) => {
    const tassetShape = new THREE.Shape();
    tassetShape.moveTo(0, 0);
    tassetShape.lineTo(0.22, -0.02);
    tassetShape.quadraticCurveTo(0.28, -0.26, 0.16, -0.44);
    tassetShape.lineTo(-0.02, -0.34);
    tassetShape.closePath();
    const tGeo = new THREE.ExtrudeGeometry(tassetShape, {
      depth: 0.028,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    const tasset = new THREE.Mesh(tGeo, obsidianMat);
    tasset.position.set(side * 0.16, 1.07, 0.12);
    tasset.scale.x = side;
    tasset.rotation.y = side * -0.45;
    tasset.rotation.z = side * 0.14;
    const tTrim = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 12), silverTrimMat);
    tTrim.position.set(side * 0.25, 0.94, 0.16);
    bodyPivot.add(tasset, tTrim);
  });
  bodyPivot.add(gorget);

  // Sculpted Gothic Waist Belt, Silver Diamond Buckle, Armored Hip Faulds & Split Tabard
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 8, 22), obsidianMat);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.04, 0.74, 1);
  belt.position.y = 1.09;
  const beltLower = new THREE.Mesh(new THREE.TorusGeometry(0.252, 0.018, 6, 22), silverTrimMat);
  beltLower.rotation.x = Math.PI / 2;
  beltLower.scale.set(1.05, 0.75, 1);
  beltLower.position.y = 1.04;
  const buckle = new THREE.Mesh(new THREE.OctahedronGeometry(0.082, 0), silverTrimMat);
  buckle.scale.set(0.92, 1.4, 0.48);
  buckle.position.set(0, 1.09, 0.22);
  // Subtle sovereign glowing chest sigil diamond + shoulder mantle cords
  const chestSigil = new THREE.Mesh(new THREE.OctahedronGeometry(0.045, 0), bladeGlowMat);
  chestSigil.scale.set(0.85, 1.65, 0.42);
  chestSigil.position.set(0, 1.38, 0.265);
  const mantleCord = createLinkedChain([
    new THREE.Vector3(-0.34, 1.74, 0.14),
    new THREE.Vector3(0, 1.56, 0.27),
    new THREE.Vector3(0.34, 1.74, 0.14),
  ], 14, 0.016, 0.005, silverTrimMat);
  bodyPivot.add(belt, beltLower, buckle, chestSigil, mantleCord);

  // Diagonal leather baldric cross-strap, silver strap buckle & twin waist relic pouches
  const baldricCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.26, 1.72, 0.2),
    new THREE.Vector3(-0.08, 1.44, 0.265),
    new THREE.Vector3(0.14, 1.2, 0.245),
    new THREE.Vector3(0.24, 1.09, 0.14),
  ]);
  const baldric = new THREE.Mesh(
    new THREE.TubeGeometry(baldricCurve, 14, 0.026, 6, false),
    new THREE.MeshStandardMaterial({ color: 0x1e1316, roughness: 0.78, metalness: 0.18 }),
  );
  const baldricBuckle = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.011, 6, 12), silverTrimMat);
  baldricBuckle.position.set(0.02, 1.32, 0.268);
  baldricBuckle.rotation.z = -0.62;
  const runeVLeft = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.22, 0.016), eyeMat);
  runeVLeft.position.set(-0.075, 1.54, 0.285);
  runeVLeft.rotation.z = 0.42;
  const runeVRight = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.22, 0.016), eyeMat);
  runeVRight.position.set(0.075, 1.54, 0.285);
  runeVRight.rotation.z = -0.42;
  [-1, 1].forEach((side) => {
    const pouch = new THREE.Mesh(
      new THREE.BoxGeometry(0.095, 0.12, 0.068),
      new THREE.MeshStandardMaterial({ color: 0x221518, roughness: 0.82, metalness: 0.14 }),
    );
    pouch.position.set(side * 0.23, 1.02, 0.16);
    pouch.rotation.y = side * 0.55;
    const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 0), silverTrimMat);
    clasp.position.set(side * 0.255, 1.04, 0.19);
    bodyPivot.add(pouch, clasp);
  });
  bodyPivot.add(baldric, baldricBuckle, runeVLeft, runeVRight);

  [-1, 1].forEach((side) => {
    const fauldShape = new THREE.Shape();
    fauldShape.moveTo(-0.12, 0.2);
    fauldShape.lineTo(0.12, 0.2);
    fauldShape.quadraticCurveTo(0.15, -0.05, 0.08, -0.22);
    fauldShape.lineTo(0, -0.32);
    fauldShape.lineTo(-0.08, -0.22);
    fauldShape.quadraticCurveTo(-0.15, -0.05, -0.12, 0.2);
    const fauldGeo = new THREE.ExtrudeGeometry(fauldShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.016,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    fauldGeo.center();
    const fauld = new THREE.Mesh(fauldGeo, obsidianMat);
    fauld.position.set(side * 0.25, 0.91, 0.04);
    fauld.rotation.set(0, side * Math.PI * 0.38, side * 0.18);
    const fauldTrim = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.095, 0.19, 0.03),
        new THREE.Vector3(0, -0.29, 0.04),
        new THREE.Vector3(0.095, 0.19, 0.03),
      ]), 10, 0.014, 5, false),
      silverTrimMat,
    );
    fauldTrim.position.copy(fauld.position);
    fauldTrim.rotation.copy(fauld.rotation);
    // Real linked silver front hip chain
    const hipChain = createLinkedChain([
      new THREE.Vector3(side * 0.08, 1.07, 0.21),
      new THREE.Vector3(side * 0.22, 0.84, 0.23),
      new THREE.Vector3(side * 0.28, 0.98, 0.08),
    ], 10, 0.02, 0.006, silverTrimMat);
    bodyPivot.add(fauld, fauldTrim, hipChain);
  });

  // Hanging Sovereign Waist Signet Seal & Ornate Reliquary Censer + Shoulder Tassels
  const waistChain = createLinkedChain([
    new THREE.Vector3(-0.26, 1.04, 0.06),
    new THREE.Vector3(-0.32, 0.78, 0.04),
    new THREE.Vector3(-0.28, 0.62, 0.06),
  ], 5, 0.018, 0.005, silverTrimMat);
  const waistSeal = new THREE.Mesh(new THREE.OctahedronGeometry(0.056, 0), eyeMat);
  waistSeal.scale.set(0.82, 1.4, 0.58);
  waistSeal.position.set(-0.28, 0.55, 0.06);
  const waistCage = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.012, 6, 12), silverTrimMat);
  waistCage.position.set(-0.28, 0.55, 0.06);
  bodyPivot.add(waistChain, waistSeal, waistCage);

  // Crimson-lined front split royal tabard ribbons
  [-0.1, 0.1].forEach((tx, idx) => {
    const tabard = new THREE.Mesh(new THREE.PlaneGeometry(0.17, 0.88, 2, 6), idx === 0 ? cloakOuterMat : cloakInnerMat);
    tabard.position.set(tx, 0.65, 0.195);
    tabard.rotation.x = -0.1;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.86, 0.018), silverTrimMat);
    trim.position.set(tx + (idx === 0 ? -0.085 : 0.085), 0.65, 0.205);
    trim.rotation.x = -0.1;
    bodyPivot.add(tabard, trim);
  });

  // High articulated upturned gothic gorget/collar framing his neck & jawline
  const collarCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 1.76, 0.08),
    new THREE.Vector3(-0.23, 2.0, -0.14),
    new THREE.Vector3(0, 2.12, -0.22),
    new THREE.Vector3(0.23, 2.0, -0.14),
    new THREE.Vector3(0.24, 1.76, 0.08),
  ]);
  const collar = new THREE.Mesh(new THREE.TubeGeometry(collarCurve, 16, 0.048, 7, false), obsidianMat);
  const collarRim = new THREE.Mesh(new THREE.TubeGeometry(collarCurve, 16, 0.022, 5, false), silverTrimMat);
  collarRim.position.y = 0.04;

  // Ornate silver back-clasp + ICONIC multi-tier linked silver catenary back chains!
  const backClasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.125, 0), silverTrimMat);
  backClasp.scale.set(1.25, 1.55, 0.45);
  backClasp.position.set(0, 1.68, -0.28);
  const backGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), eyeMat);
  backGem.position.set(0, 1.68, -0.325);

  const chainOuter = createLinkedChain([
    new THREE.Vector3(-0.46, 1.74, -0.17),
    new THREE.Vector3(-0.25, 1.15, -0.38),
    new THREE.Vector3(0, 0.8, -0.46),
    new THREE.Vector3(0.25, 1.15, -0.38),
    new THREE.Vector3(0.46, 1.74, -0.17),
  ], 24, 0.028, 0.008, silverTrimMat);
  const chainInner = createLinkedChain([
    new THREE.Vector3(-0.32, 1.69, -0.22),
    new THREE.Vector3(-0.16, 1.3, -0.36),
    new THREE.Vector3(0, 1.12, -0.41),
    new THREE.Vector3(0.16, 1.3, -0.36),
    new THREE.Vector3(0.32, 1.69, -0.22),
  ], 18, 0.024, 0.007, silverTrimMat);
  // Sculpted back reliquary cross emblem anchoring the rear royal chains
  const reliquaryV = new THREE.Mesh(new THREE.BoxGeometry(0.036, 0.54, 0.028), silverTrimMat);
  reliquaryV.position.set(0, 1.48, -0.3);
  const reliquaryH = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.034, 0.028), silverTrimMat);
  reliquaryH.position.set(0, 1.56, -0.3);
  bodyPivot.add(reliquaryV, reliquaryH);

  // Tiered spiky gothic pauldrons with layered blades
  const buildPauldron = (side: number) => {
    const p = new THREE.Group();
    p.position.set(side * 0.48, 1.72, 0);
    const shell = new THREE.Mesh(
      new THREE.SphereGeometry(0.29, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.56),
      obsidianMat,
    );
    shell.rotation.z = side * -0.42;
    const subShell = new THREE.Mesh(
      new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
      obsidianMat,
    );
    subShell.position.set(side * 0.08, -0.12, 0);
    subShell.rotation.z = side * -0.58;
    const ridge = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.028, 6, 18), silverTrimMat);
    ridge.rotation.set(Math.PI / 2, 0, side * -0.42);
    const spikeTop = createCurvedHorn(side, 0.46, 0.25, 0.1, 0.038, silverTrimMat);
    spikeTop.position.set(side * 0.08, 0.14, 0);
    const spikeOuter = createCurvedHorn(side, 0.36, 0.34, -0.12, 0.028, silverTrimMat);
    spikeOuter.position.set(side * 0.18, 0.06, 0.08);
    const spikeBack = createCurvedHorn(side, 0.38, 0.32, 0.28, 0.03, obsidianMat);
    spikeBack.position.set(side * 0.12, 0.12, -0.1);
    p.add(shell, subShell, ridge, spikeTop, spikeOuter, spikeBack);
    return p;
  };
  bodyPivot.add(buildPauldron(-1), buildPauldron(1));

  // Unmasked Realistic Pale Aristocratic Head (jaw, nose, lips, brows, crimson irises, pointed ears)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 2.05, 0.02);
  const sculptedFace = createRealisticHead(skinMat, eyeMat, hairMat, {
    pointedEars: true,
    browColor: 0x0f0b14,
    jawScale: 0.88,
    cheekWidth: 0.9,
  });
  headGroup.add(sculptedFace);

  // Volumetric Silky Layered Jet-Black Hair Locks (curved 3D tapered locks, matching reference sheet!)
  const hairCap = new THREE.Mesh(
    new THREE.SphereGeometry(0.168, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    hairMat,
  );
  hairCap.scale.set(0.96, 1.04, 1.02);
  hairCap.position.set(0, 0.042, -0.015);
  headGroup.add(hairCap);

  const hairStrands: THREE.Mesh[] = [];
  // Long cascading back locks with silky wave
  const backConfigs = [
    { x: -0.12, len: 0.86, flare: -0.18 },
    { x: -0.06, len: 1.02, flare: -0.08 },
    { x: 0, len: 1.12, flare: 0 },
    { x: 0.06, len: 1.02, flare: 0.08 },
    { x: 0.12, len: 0.86, flare: 0.18 },
  ];
  backConfigs.forEach((cfg, idx) => {
    const lock = createSculptedHairLock([
      new THREE.Vector3(cfg.x, 0.09, -0.13),
      new THREE.Vector3(cfg.x + cfg.flare * 0.35, -cfg.len * 0.32, -0.24),
      new THREE.Vector3(cfg.x + cfg.flare * 0.85, -cfg.len * 0.68, -0.28 - (idx === 2 ? 0.04 : 0)),
      new THREE.Vector3(cfg.x + cfg.flare, -cfg.len, -0.24),
    ], 0.062, 0.014, hairMat, 12, 0.44);
    headGroup.add(lock);
    hairStrands.push(lock);
  });

  // Dramatic center-parted front locks & side-swept bangs framing both cheekbones
  [-1, 1].forEach((side) => {
    const frontBang = createSculptedHairLock([
      new THREE.Vector3(side * 0.025, 0.17, 0.115),
      new THREE.Vector3(side * 0.105, 0.1, 0.15),
      new THREE.Vector3(side * 0.13, -0.04, 0.135),
      new THREE.Vector3(side * 0.095, -0.16, 0.095),
    ], 0.036, 0.008, hairMat, 10, 0.52);
    const cheekWisp = createSculptedHairLock([
      new THREE.Vector3(side * 0.085, 0.13, 0.09),
      new THREE.Vector3(side * 0.148, 0.02, 0.095),
      new THREE.Vector3(side * 0.138, -0.18, 0.065),
      new THREE.Vector3(side * 0.11, -0.34, 0.04),
    ], 0.032, 0.007, hairMat, 10, 0.48);
    const shoulderLock = createSculptedHairLock([
      new THREE.Vector3(side * 0.14, 0.06, -0.04),
      new THREE.Vector3(side * 0.19, -0.16, 0.02),
      new THREE.Vector3(side * 0.22, -0.44, 0.05),
      new THREE.Vector3(side * 0.19, -0.66, 0.03),
    ], 0.042, 0.01, hairMat, 10, 0.46);
    headGroup.add(frontBang, cheekWisp, shoulderLock);
  });

  // Ornate Jagged Silver-Obsidian Gothic Crown of Thorns with curved spires & central ruby
  const crownGroup = new THREE.Group();
  crownGroup.position.set(0, 0.125, 0);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.02, 8, 22), silverTrimMat);
  band.rotation.x = Math.PI / 2;
  const bandLower = new THREE.Mesh(new THREE.TorusGeometry(0.158, 0.012, 6, 20), obsidianMat);
  bandLower.rotation.x = Math.PI / 2;
  bandLower.position.y = -0.022;
  const crownRuby = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 0), eyeMat);
  crownRuby.scale.set(0.75, 1.3, 0.65);
  crownRuby.position.set(0, 0.045, 0.172);
  crownGroup.add(band, bandLower, crownRuby);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const h = i === 0 ? 0.42 : i === 1 || i === 9 ? 0.28 : i % 2 === 0 ? 0.24 : 0.16;
    const spire = createCurvedHorn(Math.sin(a) >= 0 ? 1 : -1, h, 0.08, 0.04, i === 0 ? 0.028 : 0.02, i % 2 === 0 ? silverTrimMat : obsidianMat);
    spire.position.set(Math.sin(a) * 0.16, 0.01, Math.cos(a) * 0.16);
    spire.rotation.y = a;
    crownGroup.add(spire);
  }
  headGroup.add(crownGroup);

  // Armored War-Mask that closes over his face during "The Mourning Apocalypse"
  const apocalypseMask = new THREE.Group();
  const maskPlate = createSculptedHelm(obsidianMat, 0.18, 0.4, false);
  maskPlate.position.y = -0.16;
  const maskVisor = new THREE.Mesh(new THREE.TorusGeometry(0.148, 0.022, 6, 14, Math.PI * 0.72), eyeMat);
  maskVisor.rotation.set(Math.PI / 2, 0, Math.PI * 0.14);
  maskVisor.position.set(0, 0.02, 0.055);
  apocalypseMask.add(maskPlate, maskVisor);
  apocalypseMask.visible = false;
  headGroup.add(apocalypseMask);

  // Floor-length Layered Royal Mantle (obsidian outer + crimson velvet embroidered inner lining!)
  const cloakPanels: THREE.Mesh[] = [];
  const cloakSpecs = [
    { x: -0.35, w: 0.5, h: 1.9, z: -0.22, mat: cloakOuterMat },
    { x: 0, w: 0.72, h: 2.06, z: -0.25, mat: cloakOuterMat },
    { x: 0.35, w: 0.5, h: 1.9, z: -0.22, mat: cloakOuterMat },
    { x: -0.46, w: 0.38, h: 1.84, z: -0.16, mat: cloakInnerMat },
    { x: 0.46, w: 0.38, h: 1.84, z: -0.16, mat: cloakInnerMat },
  ];
  cloakSpecs.forEach((spec, idx) => {
    const geo = new THREE.PlaneGeometry(spec.w, spec.h, 6, 12);
    geo.translate(0, -spec.h / 2, 0);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      const x = pos.getX(i);
      if (y < -spec.h * 0.7) pos.setY(i, y + Math.sin(x * 12 + idx * 1.6) * 0.14);
      pos.setZ(i, Math.sin((y / spec.h) * Math.PI) * -0.17 + Math.sin(x * 9) * 0.03);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, spec.mat);
    m.position.set(spec.x, 1.82, spec.z);
    m.rotation.x = 0.22;
    m.castShadow = true;
    bodyPivot.add(m);
    cloakPanels.push(m);
  });

  // Sculpted Gothic Arms with Spiked Couters & Articulated Clawed Gauntlets
  const buildArm = (side: number) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.48, 1.64, 0);
    const upper = createSculptedLimb(0.105, 0.095, 0.08, 0.38, obsidianMat);
    const elbow = new THREE.Mesh(new THREE.ConeGeometry(0.082, 0.22, 4), silverTrimMat);
    elbow.rotation.z = side * -Math.PI * 0.45;
    elbow.position.set(side * 0.07, -0.38, 0);
    const fore = createSculptedLimb(0.088, 0.085, 0.068, 0.36, obsidianMat);
    fore.position.y = -0.38;
    const vambraceFin = createCurvedHorn(side, 0.28, 0.11, -0.05, 0.02, silverTrimMat);
    vambraceFin.position.set(side * 0.082, -0.52, -0.02);
    const vambraceStud = new THREE.Mesh(new THREE.OctahedronGeometry(0.022, 0), bladeGlowMat);
    vambraceStud.position.set(side * 0.08, -0.54, 0.05);
    const cuff = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.02, 6, 14), silverTrimMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.68;
    const gauntlet = createDetailedGauntlet(obsidianMat, silverTrimMat, side, 1.0);
    gauntlet.position.y = -0.7;
    // Articulated shoulder ball socket, elbow joint & wrist ball for seamless gripping & swings
    const shoulderJoint = new THREE.Mesh(new THREE.SphereGeometry(0.118, 10, 8), obsidianMat);
    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.086, 10, 8), obsidianMat);
    elbowJoint.position.set(0, -0.38, 0);
    const wristJoint = new THREE.Mesh(new THREE.SphereGeometry(0.066, 8, 8), silverTrimMat);
    wristJoint.position.set(0, -0.7, 0);
    arm.add(shoulderJoint, elbowJoint, wristJoint, upper, elbow, fore, vambraceFin, vambraceStud, cuff, gauntlet);
    return arm;
  };
  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  const offhandMount = new THREE.Group();
  offhandMount.position.set(0, -0.78, 0.14);
  offhandMount.rotation.x = Math.PI * 0.48;
  leftArm.add(offhandMount);

  const weaponMount = new THREE.Group();
  weaponMount.position.set(0, -0.78, 0.14);
  weaponMount.rotation.x = Math.PI * 0.46;
  rightArm.add(weaponMount);

  // "THE KING UNBOUND" — Giant Shattered Crimson Demon Wings for Apocalypse!
  const apocalypseWings: THREE.Group[] = [
    createDemonWing(-1, obsidianMat, wingMemMat, 1.24),
    createDemonWing(1, obsidianMat, wingMemMat, 1.24),
  ];
  apocalypseWings[0].position.set(-0.22, 1.62, -0.34);
  apocalypseWings[1].position.set(0.22, 1.62, -0.34);
  apocalypseWings[0].visible = false;
  apocalypseWings[1].visible = false;

  // Floating Apocalypse Relic Halo
  const apocalypseHalo = new THREE.Group();
  apocalypseHalo.position.set(0, 1.88, -0.62);
  apocalypseHalo.visible = false;
  apocalypseHalo.add(
    new THREE.Mesh(new THREE.TorusGeometry(1.28, 0.042, 8, 36), eyeMat),
    new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.026, 6, 36), silverTrimMat),
  );
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const shard = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.78, 4), bladeGlowMat);
    shard.position.set(Math.cos(a) * 1.56, Math.sin(a) * 1.56, 0);
    shard.rotation.z = a - Math.PI / 2;
    apocalypseHalo.add(shard);
  }

  // 7 Orbiting Ultimate Sigil Circles surrounding the Sovereign during Apocalypse!
  const apocalypseSigils: THREE.Group[] = [];
  for (let si = 0; si < 7; si++) {
    const sg = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.022, 6, 20), eyeMat);
    const inner = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.015, 6, 16), silverTrimMat);
    const starMat = new THREE.MeshBasicMaterial({ color: 0xf5be58, side: THREE.DoubleSide, transparent: true, opacity: 0.78, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
    const star = new THREE.Mesh(new THREE.RingGeometry(0.09, 0.2, 6), starMat);
    const coreDot = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }));
    sg.add(outer, inner, star, coreDot);
    sg.visible = false;
    root.add(sg);
    apocalypseSigils.push(sg);
  }

  // Spectral Guard / Parry Ward
  const guardWard = new THREE.Group();
  guardWard.position.set(0, 1.38, 0.88);
  const guardWardMat = new THREE.MeshBasicMaterial({
    color: 0xa66eff,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    toneMapped: false,
  });
  const wardRing = new THREE.Mesh(new THREE.RingGeometry(0.68, 0.78, 6), guardWardMat);
  const wardInner = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.34, 6), guardWardMat);
  const wardCore = new THREE.Mesh(
    new THREE.CircleGeometry(0.72, 6),
    new THREE.MeshBasicMaterial({
      color: 0xa66eff,
      transparent: true,
      opacity: 0,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    }),
  );
  wardCore.userData.isCore = true;
  guardWard.add(wardRing, wardInner, wardCore);
  guardWard.visible = false;

  const auraMat = new THREE.MeshBasicMaterial({
    color: 0xa66eff,
    transparent: true,
    opacity: 0.24,
    side: THREE.DoubleSide,
    depthWrite: false,
    toneMapped: false,
  });
  const auraRing = new THREE.Mesh(new THREE.RingGeometry(0.84, 1.0, 44), auraMat);
  auraRing.rotation.x = -Math.PI / 2;
  auraRing.position.y = 0.04;

  const contactShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.45, 2.45),
    new THREE.MeshBasicMaterial({
      map: createSoftShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.82,
    }),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.025;

  bodyPivot.add(
    leftLeg,
    rightLeg,
    torso,
    heartGem,
    collar,
    collarRim,
    backClasp,
    backGem,
    chainOuter,
    chainInner,
    headGroup,
    leftArm,
    rightArm,
    apocalypseWings[0],
    apocalypseWings[1],
    apocalypseHalo,
    guardWard,
  );
  root.add(auraRing, contactShadow);

  bodyPivot.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  const setWeapon = (weaponId: WeaponId) => {
    while (weaponMount.children.length > 0) weaponMount.remove(weaponMount.children[0]);
    while (offhandMount.children.length > 0) offhandMount.remove(offhandMount.children[0]);
    weaponMount.add(buildWeaponMesh(weaponId, bladeGlowMat, false));
    if (
      weaponId === 'ashfangs' ||
      weaponId === 'hollow_fists' ||
      weaponId === 'phantom_chakram' ||
      weaponId === 'eclipse_twinaxes' ||
      weaponId === 'soul_flintlock' ||
      weaponId === 'nightmare_claws' ||
      weaponId === 'iron_tonfa' ||
      weaponId === 'astral_blades'
    ) {
      offhandMount.add(buildWeaponMesh(weaponId, bladeGlowMat, true));
    }
  };
  setWeapon(initialWeapon);

  let fpHiddenNodes: THREE.Object3D[] | null = null;
  const setFirstPersonVisible = (isFirstPerson: boolean) => {
    if (!fpHiddenNodes) {
      fpHiddenNodes = [
        headGroup,
        torso,
        gorget,
        heartGem,
        collar,
        collarRim,
        backClasp,
        backGem,
        chainOuter,
        chainInner,
        leftArm,
        leftLeg,
        rightLeg,
        ...cloakPanels,
      ];
    }
    for (const node of fpHiddenNodes) {
      if (node) node.visible = !isFirstPerson;
    }
    // Keep rightArm & weapon visible cleanly at lower-right sightline
    rightArm.visible = true;
  };

  return {
    root,
    bodyPivot,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    cloakPanels,
    hairStrands,
    eyeMat,
    auraMat,
    auraRing,
    weaponMount,
    offhandMount,
    apocalypseHalo,
    apocalypseSigils,
    apocalypseWings,
    apocalypseMask,
    guardWard,
    guardWardMat,
    contactShadow,
    bodyMat: obsidianMat,
    trimMat: silverTrimMat,
    bladeGlowMat,
    setWeapon,
    setFirstPersonVisible,
  };
}

// ============================================================
// 9 UPGRADED ORGANIC ENEMY & BOSS ARCHETYPES
// ============================================================

let cachedEnemyMetalTex: { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture; bumpMap?: THREE.CanvasTexture } | null = null;
function getSharedEnemyMetalTex() {
  if (!cachedEnemyMetalTex) {
    cachedEnemyMetalTex = createForgedMetalTexture(4);
  }
  return cachedEnemyMetalTex;
}

interface SharedEnemyTextures {
  engraved: ReturnType<typeof createEngravedArmorTexture>;
  chainmail: ReturnType<typeof createChainmailTexture>;
  bone: ReturnType<typeof createBoneTexture>;
  fur: ReturnType<typeof createFurPeltTexture>;
  cloth: ReturnType<typeof createClothWeaveTexture>;
  skinHuman: ReturnType<typeof createSkinFaceTexture>;
  skinScarred: ReturnType<typeof createSkinFaceTexture>;
  skinGaunt: ReturnType<typeof createSkinFaceTexture>;
}
let cachedEnemyTexBank: SharedEnemyTextures | null = null;
function getSharedEnemyTexBank(): SharedEnemyTextures {
  if (!cachedEnemyTexBank) {
    cachedEnemyTexBank = {
      engraved: createEngravedArmorTexture('#282330', '#a696b5', 4),
      chainmail: createChainmailTexture(4),
      bone: createBoneTexture(4),
      fur: createFurPeltTexture(4),
      cloth: createClothWeaveTexture('#1d1522', '#b08f56', 4),
      skinHuman: createSkinFaceTexture('#9c8478', 'rgba(130,68,62,0.22)', '#6a4644', '#221818', 4, { stubble: true, weathered: true }),
      skinScarred: createSkinFaceTexture('#8e756a', 'rgba(140,60,55,0.26)', '#5e3c3c', '#1c1414', 4, { stubble: true, scar: true, weathered: true }),
      skinGaunt: createSkinFaceTexture('#9e9790', 'rgba(85,78,88,0.3)', '#52494b', '#3b3738', 4, { weathered: true }),
    };
  }
  return cachedEnemyTexBank;
}

export function buildEnemyRig(kind: EnemyKind, region: RegionDef, bossKeyOverride?: ZoneBossKey): EnemyRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const effectiveBossKey: ZoneBossKey =
    bossKeyOverride ??
    (region.id === 'ashen_throne'
      ? 'vaelor'
      : region.id === 'weeping_forest'
      ? 'vyra'
      : region.id === 'crimson_marches'
      ? 'malakor'
      : region.id === 'hollow_dominion'
      ? 'aurex'
      : region.id === 'pale_kingdom'
      ? 'morvath'
      : region.id === 'obsidian_depths'
      ? 'nyxara'
      : 'emperor');

  const scale =
    kind === 'boss'
      ? effectiveBossKey === 'korrath'
        ? 1.36
        : effectiveBossKey === 'vyra'
        ? 1.46
        : effectiveBossKey === 'seraphine'
        ? 1.44
        : effectiveBossKey === 'morvath'
        ? 1.56
        : region.bossScale
      : kind === 'gilded_colossus'
      ? 1.92
      : kind === 'behemoth'
      ? 1.88
      : kind === 'cinder_scarab'
      ? 1.38
      : kind === 'imperial_manticore'
      ? 1.46
      : kind === 'briar_maw'
      ? 1.52
      : kind === 'seraph_moth'
      ? 1.28
      : kind === 'void_arachnid'
      ? 1.22
      : kind === 'ash_maggot'
      ? 0.76
      : kind === 'slag_brute'
      ? 1.62
      : kind === 'juggernaut'
      ? 1.56
      : kind === 'plague_bearer'
      ? 1.44
      : kind === 'warden' || kind === 'subjugator'
      ? 1.48
      : kind === 'executioner' || kind === 'penitent_templar'
      ? 1.42
      : kind === 'sovereign_guard'
      ? 1.36
      : kind === 'berserker'
      ? 1.3
      : kind === 'chain_knight'
      ? 1.26
      : kind === 'gargoyle'
      ? 1.24
      : kind === 'valkyrie'
      ? 1.22
      : kind === 'knight'
      ? 1.18
      : kind === 'imperial_cantor' || kind === 'necromancer'
      ? 1.15
      : kind === 'pyromancer'
      ? 1.1
      : kind === 'wraith'
      ? 1.14
      : kind === 'iron_arbiter'
      ? 1.08
      : kind === 'hound'
      ? 1.02
      : kind === 'spore_stalker' || kind === 'mirror_stalker' || kind === 'assassin'
      ? 0.98
      : kind === 'rot_monk' || kind === 'thrall'
      ? 0.94
      : kind === 'exorcist'
      ? 1.04
      : 1.0;

  // Kingdom-specific visual identity so every realm's soldiers look unmistakably distinct
  const KINGDOM_ENEMY_THEMES: Record<
    string,
    {
      armorTint: number;
      accent: number;
      cloth: number;
      trim: number;
      crest: 'spikes' | 'antlers' | 'horns' | 'shackles' | 'halo' | 'shards' | 'crown';
    }
  > = {
    ashen_throne: { armorTint: 0x3b3544, accent: 0xc8382b, cloth: 0x4f151b, trim: 0xb0a6b5, crest: 'spikes' },
    weeping_forest: { armorTint: 0x263834, accent: 0x5ee0eb, cloth: 0x163134, trim: 0x99aba3, crest: 'antlers' },
    crimson_marches: { armorTint: 0x471b16, accent: 0xff5a26, cloth: 0x6b140d, trim: 0xc98b55, crest: 'horns' },
    hollow_dominion: { armorTint: 0x272834, accent: 0xe3bc68, cloth: 0x1b1c36, trim: 0xd9b366, crest: 'shackles' },
    pale_kingdom: { armorTint: 0x5e5952, accent: 0xfff0c2, cloth: 0x7a7368, trim: 0xe0d6c2, crest: 'halo' },
    obsidian_depths: { armorTint: 0x181430, accent: 0x9e70ff, cloth: 0x1e133b, trim: 0x9f8bd1, crest: 'shards' },
    imperial_citadel: { armorTint: 0x1d141c, accent: 0xffc65c, cloth: 0x590f1d, trim: 0xf0be5c, crest: 'crown' },
  };
  const kTheme = KINGDOM_ENEMY_THEMES[region.id] ?? KINGDOM_ENEMY_THEMES.ashen_throne;

  const bossPaletteOverride =
    kind === 'boss'
      ? effectiveBossKey === 'korrath'
        ? { base: 0x2d3a36, accent: 0x5ec2d4 }
        : effectiveBossKey === 'vyra'
        ? { base: 0x26382b, accent: 0x84d957 }
        : effectiveBossKey === 'seraphine'
        ? { base: 0x4b4844, accent: 0xd8c9a8 }
        : effectiveBossKey === 'morvath'
        ? { base: 0x38333a, accent: 0xc2aa76 }
        : { base: region.bossColor, accent: region.bossAccent }
      : null;

  const baseColor =
    bossPaletteOverride
      ? bossPaletteOverride.base
      : new THREE.Color(kTheme.armorTint)
          .lerp(
            new THREE.Color(
              kind === 'behemoth'
                ? 0x281c22
                : kind === 'executioner'
                ? 0x1c181d
                : kind === 'pyromancer'
                ? 0x3b1712
                : kind === 'valkyrie'
                ? 0x4a4552
                : kind === 'juggernaut'
                ? 0x26212c
                : kind === 'warden'
                ? 0x231c28
                : kind === 'gargoyle'
                ? 0x35313b
                : kind === 'wraith'
                ? 0x1c172c
                : kind === 'necromancer'
                ? 0x251c2c
                : kind === 'assassin'
                ? 0x181622
                : kind === 'hound'
                ? 0x2a1a1d
                : kind === 'thrall'
                ? 0x453d3d
                : kind === 'archer'
                ? 0x2d352e
                : kind === 'exorcist'
                ? 0x4a4239
                : kind === 'berserker'
                ? 0x4a2420
                : kind === 'knight'
                ? 0x2c2838
                : 0x38323f,
            ),
            0.35,
          )
          .getHex();

  const accentHex =
    bossPaletteOverride
      ? bossPaletteOverride.accent
      : new THREE.Color(kTheme.accent)
          .lerp(
            new THREE.Color(
              kind === 'behemoth'
                ? 0xff5428
                : kind === 'executioner'
                ? 0xc82438
                : kind === 'pyromancer'
                ? 0xff8a24
                : kind === 'valkyrie'
                ? 0xf0e0a2
                : kind === 'juggernaut'
                ? 0xd4a45a
                : kind === 'warden'
                ? 0xe04826
                : kind === 'gargoyle'
                ? 0xff6b38
                : kind === 'wraith'
                ? 0x7fd4ff
                : kind === 'necromancer'
                ? 0x9b5bff
                : kind === 'assassin'
                ? 0xe6294b
                : kind === 'hound'
                ? 0xf0532c
                : kind === 'thrall'
                ? 0x80c4a0
                : kind === 'archer'
                ? 0xe6a844
                : kind === 'exorcist'
                ? 0xe8d08e
                : kind === 'berserker'
                ? 0xe84b2a
                : kind === 'knight'
                ? 0x9b86b8
                : 0xb8483c,
            ),
            0.28,
          )
          .getHex();

  const bank = getSharedEnemyTexBank();
  const isArmoredPlate =
    kind === 'boss' ||
    kind === 'juggernaut' ||
    kind === 'knight' ||
    kind === 'warden' ||
    kind === 'executioner' ||
    kind === 'valkyrie' ||
    kind === 'behemoth' ||
    kind === 'slag_brute' ||
    kind === 'chain_knight' ||
    kind === 'subjugator' ||
    kind === 'penitent_templar' ||
    kind === 'sovereign_guard';
  const isOrganicCloth =
    kind === 'exorcist' ||
    kind === 'thrall' ||
    kind === 'hound' ||
    kind === 'archer' ||
    kind === 'wraith' ||
    kind === 'necromancer' ||
    kind === 'pyromancer' ||
    kind === 'spore_stalker' ||
    kind === 'plague_bearer' ||
    kind === 'rot_monk' ||
    kind === 'mirror_stalker' ||
    kind === 'imperial_cantor' ||
    kind === 'iron_arbiter';

  const bodyMat = new THREE.MeshStandardMaterial({
    color: isArmoredPlate ? new THREE.Color(baseColor).lerp(new THREE.Color(0xffffff), 0.14) : baseColor,
    map: isArmoredPlate ? bank.engraved.map : isOrganicCloth ? bank.cloth.map : getSharedEnemyMetalTex().map,
    bumpMap: isArmoredPlate ? bank.engraved.bumpMap : isOrganicCloth ? bank.cloth.bumpMap : null,
    bumpScale: isArmoredPlate ? 0.048 : 0.032,
    roughnessMap: isArmoredPlate ? bank.engraved.roughnessMap : isOrganicCloth ? bank.cloth.roughnessMap : getSharedEnemyMetalTex().roughnessMap,
    metalness: isOrganicCloth ? 0.18 : 0.66,
    roughness: isOrganicCloth ? 0.86 : 0.54,
  });
  const chainMat = new THREE.MeshStandardMaterial({
    map: bank.chainmail.map,
    bumpMap: bank.chainmail.bumpMap,
    bumpScale: 0.055,
    roughnessMap: bank.chainmail.roughnessMap,
    metalness: 0.86,
    roughness: 0.38,
  });
  const boneMat = new THREE.MeshStandardMaterial({
    map: bank.bone.map,
    bumpMap: bank.bone.bumpMap,
    bumpScale: 0.04,
    roughnessMap: bank.bone.roughnessMap,
    roughness: 0.78,
    metalness: 0.04,
  });
  const furMat = new THREE.MeshStandardMaterial({
    map: bank.fur.map,
    bumpMap: bank.fur.bumpMap,
    bumpScale: 0.06,
    roughnessMap: bank.fur.roughnessMap,
    roughness: 0.95,
    metalness: 0.02,
  });
  const leatherMat = new THREE.MeshStandardMaterial({
    color: 0x261a16,
    roughness: 0.88,
    metalness: 0.08,
  });
  const humanSkinMat = new THREE.MeshStandardMaterial({
    map: bank.skinHuman.map,
    roughnessMap: bank.skinHuman.roughnessMap,
    roughness: 0.7,
    metalness: 0.02,
  });
  const scarredSkinMat = new THREE.MeshStandardMaterial({
    map: bank.skinScarred.map,
    roughnessMap: bank.skinScarred.roughnessMap,
    roughness: 0.74,
    metalness: 0.02,
  });
  const gauntSkinMat = new THREE.MeshStandardMaterial({
    map: bank.skinGaunt.map,
    roughnessMap: bank.skinGaunt.roughnessMap,
    roughness: 0.78,
    metalness: 0.04,
  });
  const silverTrim = new THREE.MeshStandardMaterial({
    color: kTheme.trim,
    roughnessMap: getSharedEnemyMetalTex().roughnessMap,
    metalness: 0.72,
    roughness: 0.44,
  });
  const brassTrim = new THREE.MeshStandardMaterial({
    color: kind === 'boss' ? 0xb5914a : kTheme.trim,
    roughnessMap: getSharedEnemyMetalTex().roughnessMap,
    metalness: 0.72,
    roughness: 0.44,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: kind === 'boss' ? 0.58 : 0.46,
    roughness: 0.44,
  });
  const clothMat = new THREE.MeshStandardMaterial({
    color: kind === 'boss' ? kTheme.cloth : new THREE.Color(kTheme.cloth).multiplyScalar(0.85).getHex(),
    map: bank.cloth.map,
    bumpMap: bank.cloth.bumpMap,
    bumpScale: 0.032,
    roughnessMap: bank.cloth.roughnessMap,
    roughness: 0.92,
    side: THREE.DoubleSide,
  });
  const darkHairMat = new THREE.MeshStandardMaterial({ color: 0x161218, roughness: 0.72, side: THREE.DoubleSide });
  const wingMemMat = new THREE.MeshStandardMaterial({
    color: kTheme.cloth,
    emissive: accentHex,
    emissiveIntensity: 0.18,
    roughness: 0.84,
    side: THREE.DoubleSide,
  });

  let leftLeg = new THREE.Group();
  let rightLeg = new THREE.Group();
  let leftArm = new THREE.Group();
  let rightArm = new THREE.Group();
  let bossHalo: THREE.Group | null = null;
  let wings: THREE.Group[] | null = null;
  let tail: THREE.Mesh | null = null;
  let shieldGuard: THREE.Mesh | null = null;

  if (kind === 'ash_maggot') {
    // Segmented swarming ember larva with glowing molten core plates & skittering legs
    for (let i = 0; i < 6; i++) {
      const t = i / 5;
      const r = 0.28 + Math.sin(t * Math.PI) * 0.14;
      const z = 0.62 - i * 0.28;
      const seg = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 9), i % 2 === 0 ? bodyMat : furMat);
      seg.scale.set(1.12, 0.78, 1.05);
      seg.position.set(0, 0.28 + Math.sin(t * Math.PI) * 0.08, z);
      const glowBand = new THREE.Mesh(new THREE.TorusGeometry(r * 0.88, 0.036, 6, 12), accentMat);
      glowBand.position.set(0, seg.position.y, z + 0.08);
      bodyPivot.add(seg, glowBand);
      if (i < 5) {
        [-1, 1].forEach((side) => {
          const leg = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.34, 4), boneMat);
          leg.position.set(side * (r + 0.14), 0.18, z);
          leg.rotation.z = side * -1.15;
          bodyPivot.add(leg);
        });
      }
    }
    // Curved ember mandibles & compound eyes
    [-1, 1].forEach((side) => {
      const mand = createCurvedHorn(side, 0.32, 0.14, 0.34, 0.045, boneMat);
      mand.position.set(side * 0.16, 0.28, 0.82);
      mand.rotation.x = Math.PI * 0.45;
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.055, 6, 6), accentMat);
      eye.position.set(side * 0.18, 0.38, 0.78);
      bodyPivot.add(mand, eye);
    });
    leftArm.position.set(-0.34, 0.26, 0.45);
    rightArm.position.set(0.34, 0.26, 0.45);
    bodyPivot.add(leftArm, rightArm, leftLeg, rightLeg);
  } else if (kind === 'briar_maw') {
    // Carnivorous weeping mire plant with rooted buttresses, thorny stem, glowing jaw petals & whipping vines
    for (let r = 0; r < 6; r++) {
      const a = (r / 6) * Math.PI * 2;
      const rootCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(Math.cos(a) * 0.14, 0.34, Math.sin(a) * 0.14),
        new THREE.Vector3(Math.cos(a) * 0.56, 0.14, Math.sin(a) * 0.56),
        new THREE.Vector3(Math.cos(a) * 0.92, 0.0, Math.sin(a) * 0.92),
      ]);
      bodyPivot.add(new THREE.Mesh(new THREE.TubeGeometry(rootCurve, 8, 0.08, 6, false), bodyMat));
    }
    const stemCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.1, 0),
      new THREE.Vector3(-0.14, 0.72, -0.08),
      new THREE.Vector3(0.08, 1.38, 0.14),
      new THREE.Vector3(0, 1.72, 0.42),
    ]);
    const stem = new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 14, 0.18, 8, false), bodyMat);
    bodyPivot.add(stem);
    // Thorns spiraling up the stem
    for (let t = 0; t < 8; t++) {
      const p = stemCurve.getPoint(0.15 + t * 0.1);
      const th = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.24, 4), boneMat);
      th.position.copy(p);
      th.rotation.set(0.4, t * 1.3, 1.1);
      bodyPivot.add(th);
    }
    // Bulbous snap-maw head with glowing throat core & jagged fangs
    const throat = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), accentMat);
    throat.position.set(0, 1.72, 0.48);
    bodyPivot.add(throat);
    const upperPetal = new THREE.Mesh(new THREE.SphereGeometry(0.44, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), clothMat);
    upperPetal.position.set(0, 1.76, 0.52);
    upperPetal.rotation.x = 0.55;
    const lowerPetal = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), clothMat);
    lowerPetal.position.set(0, 1.66, 0.52);
    lowerPetal.rotation.x = Math.PI - 0.65;
    bodyPivot.add(upperPetal, lowerPetal);
    for (let f = -3; f <= 3; f++) {
      const toothUp = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.22, 4), boneMat);
      toothUp.position.set(f * 0.095, 1.88, 0.86 - Math.abs(f) * 0.04);
      toothUp.rotation.x = Math.PI * 0.72;
      const toothDn = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.18, 4), boneMat);
      toothDn.position.set(f * 0.095, 1.54, 0.84 - Math.abs(f) * 0.04);
      toothDn.rotation.x = Math.PI * 0.24;
      bodyPivot.add(toothUp, toothDn);
    }
    // Whipping side vine arms
    [-1, 1].forEach((side) => {
      const armGrp = side < 0 ? leftArm : rightArm;
      armGrp.position.set(side * 0.22, 1.15, 0.08);
      const vc = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(side * 0.55, 0.22, 0.24),
        new THREE.Vector3(side * 0.92, -0.18, 0.58),
      ]);
      armGrp.add(new THREE.Mesh(new THREE.TubeGeometry(vc, 10, 0.055, 6, false), clothMat));
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.38, 4), accentMat);
      leaf.position.set(side * 0.96, -0.22, 0.68);
      leaf.rotation.x = Math.PI * 0.45;
      armGrp.add(leaf);
    });
    bodyPivot.add(leftArm, rightArm, leftLeg, rightLeg);
  } else if (kind === 'cinder_scarab') {
    // Bull-sized volcanic magma beetle with glossy split elytra & massive rhino horn
    const shellMat = new THREE.MeshStandardMaterial({
      color: 0x1e1312,
      metalness: 0.72,
      roughness: 0.22,
    });
    const underCore = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 12), accentMat);
    underCore.scale.set(0.95, 0.62, 1.28);
    underCore.position.set(0, 0.74, -0.05);
    bodyPivot.add(underCore);
    // Split glossy carapace plates exposing magma seam
    [-1, 1].forEach((side) => {
      const elytron = new THREE.Mesh(new THREE.SphereGeometry(0.72, 14, 10, 0, Math.PI, 0, Math.PI * 0.55), shellMat);
      elytron.scale.set(0.56, 0.76, 1.26);
      elytron.position.set(side * 0.28, 0.72, -0.08);
      elytron.rotation.z = side * -0.22;
      bodyPivot.add(elytron);
    });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), shellMat);
    head.position.set(0, 0.62, 0.86);
    const rhinoHorn = createCurvedHorn(1, 0.78, 0.26, 0.58, 0.085, brassTrim);
    rhinoHorn.position.set(0, 0.64, 1.05);
    rhinoHorn.rotation.set(0.45, -Math.PI / 2, 0);
    bodyPivot.add(head, rhinoHorn);
    for (let li = 0; li < 3; li++) {
      [-1, 1].forEach((side) => {
        const leg = createSculptedLimb(0.11, 0.08, 0.045, 0.72, shellMat);
        leg.position.set(side * 0.62, 0.56, -0.46 + li * 0.46);
        leg.rotation.z = side * -0.55;
        bodyPivot.add(leg);
      });
    }
    leftArm.position.set(-0.56, 0.65, 0.48);
    rightArm.position.set(0.56, 0.65, 0.48);
    bodyPivot.add(leftArm, rightArm, leftLeg, rightLeg);
  } else if (kind === 'gilded_colossus') {
    // Towering hammered-gold vault giant carrying a cathedral-door tower shield!
    const goldMat = new THREE.MeshStandardMaterial({
      color: 0xd9a84e,
      metalness: 0.94,
      roughness: 0.24,
    });
    const torso = createSculptedTorso(goldMat, 1.38, 0.95);
    torso.position.y = 0.96;
    const chestFurnace = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), accentMat);
    chestFurnace.position.set(0, 1.48, 0.48);
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.26, 0.52, 6), goldMat);
    helm.position.set(0, 2.08, 0.02);
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.04, 6, 12), accentMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.set(0, 2.34, 0.02);
    [-1, 1].forEach((side) => {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), goldMat);
      pauldron.scale.set(1.15, 0.88, 1.1);
      pauldron.position.set(side * 0.72, 1.76, 0);
      bodyPivot.add(pauldron);
    });
    bodyPivot.add(torso, chestFurnace, helm, crown);
    leftLeg.position.set(-0.34, 0.96, 0);
    leftLeg.add(createSculptedLimb(0.22, 0.17, 0.16, 0.96, goldMat));
    rightLeg.position.set(0.34, 0.96, 0);
    rightLeg.add(createSculptedLimb(0.22, 0.17, 0.16, 0.96, goldMat));
    leftArm.position.set(-0.78, 1.66, 0.12);
    leftArm.add(createSculptedLimb(0.18, 0.15, 0.13, 0.95, goldMat));
    // Massive cathedral-door active shield
    shieldGuard = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.72, 0.14), goldMat);
    shieldGuard.position.set(-0.12, -0.36, 0.42);
    const shieldTrim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 1.82, 0.06), accentMat);
    shieldTrim.position.set(0, 0, -0.05);
    shieldGuard.add(shieldTrim);
    leftArm.add(shieldGuard);
    rightArm.position.set(0.78, 1.66, 0.06);
    rightArm.add(createSculptedLimb(0.18, 0.15, 0.13, 0.95, goldMat));
    const mace = buildWeaponMesh('blight_censer', accentMat);
    mace.scale.setScalar(1.18);
    mace.position.set(0, -0.82, 0.18);
    mace.rotation.x = Math.PI * 0.46;
    rightArm.add(mace);
    bodyPivot.add(leftLeg, rightLeg, leftArm, rightArm);
  } else if (kind === 'seraph_moth') {
    // Pale porcelain airborne plague moth with giant painted wings & feathered antennae
    const mothMat = new THREE.MeshStandardMaterial({
      color: 0xe6e8f2,
      emissive: 0x262a42,
      emissiveIntensity: 0.35,
      roughness: 0.72,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
    const thorax = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 0.88, 6, 12), furMat);
    thorax.position.y = 1.48;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), mothMat);
    head.position.set(0, 2.04, 0.12);
    [-1, 1].forEach((side) => {
      const ant = createCurvedHorn(side, 0.46, 0.24, 0.22, 0.025, brassTrim);
      ant.position.set(side * 0.1, 2.2, 0.14);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.068, 6, 6), accentMat);
      eye.position.set(side * 0.13, 2.06, 0.28);
      bodyPivot.add(ant, eye);
    });
    wings = [-1, 1].map((side) => {
      const wg = new THREE.Group();
      wg.position.set(side * 0.18, 1.72, -0.06);
      const topWing = new THREE.Mesh(new THREE.CircleGeometry(0.95, 16), mothMat);
      topWing.scale.set(1.25, 0.72, 1);
      topWing.position.set(side * 0.86, 0.28, 0);
      topWing.rotation.z = side * 0.26;
      const eyeSpot = new THREE.Mesh(new THREE.RingGeometry(0.14, 0.24, 14), accentMat);
      eyeSpot.position.set(side * 1.05, 0.32, 0.03);
      const lowWing = new THREE.Mesh(new THREE.CircleGeometry(0.68, 14), mothMat);
      lowWing.scale.set(0.95, 1.12, 1);
      lowWing.position.set(side * 0.56, -0.44, -0.02);
      wg.add(topWing, eyeSpot, lowWing);
      bodyPivot.add(wg);
      return wg;
    });
    bodyPivot.add(thorax, head, leftArm, rightArm, leftLeg, rightLeg);
  } else if (kind === 'void_arachnid') {
    // Eight-legged obsidian spider with faceted violet mirror-crystal abdomen
    const mirrorMat = new THREE.MeshStandardMaterial({
      color: 0x1a122e,
      emissive: region.bossAccent,
      emissiveIntensity: 0.48,
      metalness: 0.96,
      roughness: 0.12,
    });
    const thorax = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), bodyMat);
    thorax.position.set(0, 0.72, 0.28);
    const abdomen = new THREE.Mesh(new THREE.OctahedronGeometry(0.66, 1), mirrorMat);
    abdomen.scale.set(0.92, 0.82, 1.28);
    abdomen.position.set(0, 0.98, -0.68);
    bodyPivot.add(thorax, abdomen);
    // 6 glowing spider eyes + venomous fangs
    for (let ei = 0; ei < 6; ei++) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(ei < 2 ? 0.055 : 0.032, 6, 6), accentMat);
      eye.position.set(((ei % 3) - 1) * 0.14, 0.76 + (ei < 3 ? 0.06 : -0.04), 0.62);
      bodyPivot.add(eye);
    }
    // 8 articulated obsidian arachnid legs
    for (let li = 0; li < 4; li++) {
      [-1, 1].forEach((side) => {
        const legCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.26, 0.68, 0.44 - li * 0.28),
          new THREE.Vector3(side * 0.92, 1.08 + (li % 2) * 0.14, 0.56 - li * 0.36),
          new THREE.Vector3(side * 1.28, 0.0, 0.7 - li * 0.44),
        ]);
        bodyPivot.add(new THREE.Mesh(new THREE.TubeGeometry(legCurve, 10, 0.048, 5, false), bodyMat));
      });
    }
    leftArm.position.set(-0.28, 0.62, 0.62);
    rightArm.position.set(0.28, 0.62, 0.62);
    bodyPivot.add(leftArm, rightArm, leftLeg, rightLeg);
  } else if (kind === 'imperial_manticore') {
    // Armored lion-scorpion war-beast with golden mane-plate, wings & arched stinger tail
    const lionBody = new THREE.Mesh(new THREE.CapsuleGeometry(0.42, 1.18, 8, 12), furMat);
    lionBody.rotation.x = Math.PI / 2;
    lionBody.position.set(0, 1.02, 0);
    const chestPlate = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 10), brassTrim);
    chestPlate.position.set(0, 1.1, 0.62);
    const mane = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.14, 8, 14), brassTrim);
    mane.position.set(0, 1.22, 0.74);
    const snout = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.42), bodyMat);
    snout.position.set(0, 1.18, 1.08);
    [-1, 1].forEach((side) => {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.058, 6, 6), accentMat);
      eye.position.set(side * 0.14, 1.28, 1.12);
      const horn = createCurvedHorn(side, 0.42, 0.18, 0.2, 0.042, brassTrim);
      horn.position.set(side * 0.18, 1.42, 0.9);
      bodyPivot.add(eye, horn);
    });
    // Segmented arched scorpion tail
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.08, -0.78),
      new THREE.Vector3(0, 1.65, -1.25),
      new THREE.Vector3(0, 2.28, -0.78),
      new THREE.Vector3(0, 2.38, 0.02),
    ]);
    tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 16, 0.095, 7, false), bodyMat);
    const stinger = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.44, 5), accentMat);
    stinger.position.set(0, 2.34, 0.22);
    stinger.rotation.x = Math.PI * 0.65;
    tail.add(stinger);
    wings = [createDemonWing(-1, bodyMat, wingMemMat, 0.85), createDemonWing(1, bodyMat, wingMemMat, 0.85)];
    wings[0].position.set(-0.28, 1.38, 0.22);
    wings[1].position.set(0.28, 1.38, 0.22);
    bodyPivot.add(wings[0], wings[1], lionBody, chestPlate, mane, snout, tail);
    leftArm.position.set(-0.34, 0.94, 0.58);
    leftArm.add(createSculptedLimb(0.14, 0.11, 0.08, 0.94, bodyMat));
    rightArm.position.set(0.34, 0.94, 0.58);
    rightArm.add(createSculptedLimb(0.14, 0.11, 0.08, 0.94, bodyMat));
    leftLeg.position.set(-0.34, 0.94, -0.62);
    leftLeg.add(createSculptedLimb(0.15, 0.11, 0.08, 0.94, bodyMat));
    rightLeg.position.set(0.34, 0.94, -0.62);
    rightLeg.add(createSculptedLimb(0.15, 0.11, 0.08, 0.94, bodyMat));
    bodyPivot.add(leftArm, rightArm, leftLeg, rightLeg);
  } else if (kind === 'hound') {
    const spineCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.78, -0.78),
      new THREE.Vector3(0, 0.94, -0.2),
      new THREE.Vector3(0, 0.98, 0.38),
      new THREE.Vector3(0, 1.08, 0.92),
    ]);
    const body = new THREE.Mesh(new THREE.TubeGeometry(spineCurve, 14, 0.3, 10, false), furMat);
    body.scale.set(0.88, 1.0, 1.0);
    bodyPivot.add(body);

    // Exposed bone ribcage plates & dorsal ember spines
    for (let r = 0; r < 4; r++) {
      const rp = spineCurve.getPoint(0.28 + r * 0.14);
      const rib = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.025, 5, 12, Math.PI * 1.4), boneMat);
      rib.position.set(0, rp.y - 0.02, rp.z);
      rib.rotation.z = -Math.PI * 0.7;
      bodyPivot.add(rib);
    }
    for (let s = 0; s < 5; s++) {
      const p = spineCurve.getPoint(0.15 + s * 0.16);
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.34, 4), accentMat);
      sp.position.set(0, p.y + 0.34, p.z);
      sp.rotation.x = -0.35;
      bodyPivot.add(sp);
    }

    // Sculpted wolf-demon snout, hinged lower jaw, sharp bone fangs & spiked iron collar
    const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 10), bodyMat);
    cranium.scale.set(0.92, 0.85, 1.15);
    cranium.position.set(0, 1.12, 0.94);
    const upperSnout = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.12, 0.42), bodyMat);
    upperSnout.position.set(0, 1.06, 1.24);
    const lowerJaw = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.36), boneMat);
    lowerJaw.position.set(0, 0.94, 1.2);
    lowerJaw.rotation.x = 0.24;
    const muzzleBand = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.022, 6, 10), silverTrim);
    muzzleBand.position.set(0, 1.04, 1.2);
    [-1, 1].forEach((side) => {
      const fang = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.12, 4), boneMat);
      fang.rotation.x = Math.PI;
      fang.position.set(side * 0.072, 0.97, 1.36);
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.044, 6, 6), accentMat);
      eye.position.set(side * 0.11, 1.17, 1.08);
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.24, 4), bodyMat);
      ear.position.set(side * 0.14, 1.28, 0.84);
      ear.rotation.set(-0.35, 0, side * -0.35);
      const h = createCurvedHorn(side, 0.36, 0.2, 0.22, 0.032, silverTrim);
      h.position.set(side * 0.14, 1.18, 0.88);
      bodyPivot.add(fang, eye, ear, h);
    });
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.042, 6, 14), silverTrim);
    collar.position.set(0, 1.04, 0.72);
    const danglingChain = createLinkedChain([
      new THREE.Vector3(0, 0.8, 0.74),
      new THREE.Vector3(0, 0.56, 0.82),
      new THREE.Vector3(0.04, 0.36, 0.86),
    ], 6, 0.032, 0.01, silverTrim);
    bodyPivot.add(cranium, upperSnout, lowerJaw, muzzleBand, collar, danglingChain);

    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.78, -0.78),
      new THREE.Vector3(0, 0.95, -1.25),
      new THREE.Vector3(0, 0.65, -1.68),
    ]);
    tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.048, 6, false), furMat);
    bodyPivot.add(tail);

    leftArm.position.set(-0.26, 0.85, 0.56);
    leftArm.add(createSculptedLimb(0.098, 0.074, 0.056, 0.82, furMat));
    rightArm.position.set(0.26, 0.85, 0.56);
    rightArm.add(createSculptedLimb(0.098, 0.074, 0.056, 0.82, furMat));
    leftLeg.position.set(-0.26, 0.82, -0.58);
    leftLeg.add(createSculptedLimb(0.115, 0.08, 0.056, 0.8, furMat));
    rightLeg.position.set(0.26, 0.82, -0.58);
    rightLeg.add(createSculptedLimb(0.115, 0.08, 0.056, 0.8, furMat));
    bodyPivot.add(leftArm, rightArm, leftLeg, rightLeg);
  } else if (kind === 'wraith') {
    const shroudMat = new THREE.MeshStandardMaterial({
      color: 0x161224,
      map: bank.cloth.map,
      emissive: 0x2a1c54,
      emissiveIntensity: 0.55,
      transparent: true,
      opacity: 0.88,
      roughness: 0.9,
      side: THREE.DoubleSide,
    });
    const shroud = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.02, 0.25),
        new THREE.Vector2(0.56, 0.42),
        new THREE.Vector2(0.42, 0.95),
        new THREE.Vector2(0.28, 1.48),
        new THREE.Vector2(0.39, 1.88),
        new THREE.Vector2(0.18, 2.2),
      ], 18),
      shroudMat,
    );
    const hood = createSculptedHelm(shroudMat, 0.25, 0.5, true);
    hood.position.set(0, 1.98, 0.04);
    // Floating tarnished iron mourning crown hovering above hollow skull face
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.018, 6, 16), silverTrim);
    crown.rotation.x = Math.PI / 2;
    crown.position.set(0, 2.54, 0.04);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.2, 4), silverTrim);
      sp.position.set(Math.sin(a) * 0.16, 2.64, 0.04 + Math.cos(a) * 0.16);
      bodyPivot.add(sp);
    }
    const skullFace = createRealisticHead(boneMat, accentMat, shroudMat, { skull: true, gaunt: true });
    skullFace.position.set(0, 2.13, 0.09);
    skullFace.scale.setScalar(0.86);
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), accentMat);
    core.position.set(0, 1.56, 0.24);
    for (let t = 0; t < 4; t++) {
      const a = (t / 4) * Math.PI * 2 + 0.4;
      const strip = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 1.2, 2, 6), shroudMat);
      strip.position.set(Math.sin(a) * 0.35, 0.95, Math.cos(a) * 0.35);
      strip.rotation.y = a;
      strip.rotation.x = 0.18;
      bodyPivot.add(strip);
    }
    leftArm.position.set(-0.46, 1.78, 0.06);
    leftArm.add(createSculptedLimb(0.075, 0.055, 0.032, 0.85, shroudMat));
    const gauntletL = createDetailedGauntlet(boneMat, accentMat, -1, 0.95);
    gauntletL.position.set(0, -0.82, 0.04);
    leftArm.add(gauntletL);
    rightArm.position.set(0.46, 1.78, 0.06);
    rightArm.add(createSculptedLimb(0.075, 0.055, 0.032, 0.85, shroudMat));
    // Hanging chained iron soul censer
    const censerChain = createLinkedChain([
      new THREE.Vector3(0, -0.78, 0.12),
      new THREE.Vector3(0, -1.02, 0.14),
      new THREE.Vector3(0, -1.22, 0.12),
    ], 5, 0.025, 0.008, silverTrim);
    const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), accentMat);
    lantern.position.set(0, -1.28, 0.12);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.024, 6, 14), silverTrim);
    ring.position.set(0, -1.28, 0.12);
    rightArm.add(censerChain, lantern, ring);

    bodyPivot.add(shroud, hood, crown, skullFace, core, leftArm, rightArm);
  } else if (kind === 'gargoyle') {
    const torso = createSculptedTorso(bodyMat, 1.14, 0.8);
    torso.position.y = 1.02;
    torso.rotation.x = 0.24;
    // Glowing volcanic fissure core carved inside stone chest
    const fissure = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accentMat);
    fissure.scale.set(0.65, 1.5, 0.45);
    fissure.position.set(0, 1.48, 0.34);
    // Chiseled horned stone demon head with snarling brow & fangs
    const head = createRealisticHead(bodyMat, accentMat, bodyMat, { skull: true, jawScale: 1.1, cheekWidth: 1.08 });
    head.position.set(0, 1.98, 0.18);
    [-1, 1].forEach((side) => {
      const horn = createCurvedHorn(side, 0.62, 0.36, 0.34, 0.056, silverTrim);
      horn.position.set(side * 0.13, 2.08, 0.12);
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.24, 4), bodyMat);
      ear.position.set(side * 0.2, 2.0, 0.12);
      ear.rotation.z = side * -Math.PI * 0.42;
      bodyPivot.add(horn, ear);
    });
    const gWingMem = new THREE.MeshStandardMaterial({
      color: 0x201822,
      emissive: accentHex,
      emissiveIntensity: 0.26,
      roughness: 0.86,
      side: THREE.DoubleSide,
    });
    wings = [
      createDemonWing(-1, bodyMat, gWingMem, 0.96),
      createDemonWing(1, bodyMat, gWingMem, 0.96),
    ];
    wings[0].position.set(-0.24, 1.62, -0.2);
    wings[1].position.set(0.24, 1.62, -0.2);
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.02, -0.22),
      new THREE.Vector3(0, 0.85, -0.78),
      new THREE.Vector3(0, 1.25, -1.2),
    ]);
    tail = new THREE.Mesh(new THREE.TubeGeometry(tailCurve, 10, 0.048, 6, false), bodyMat);
    const spade = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.3, 4), accentMat);
    spade.position.set(0, 1.32, -1.24);
    spade.rotation.x = -0.6;
    tail.add(spade);

    leftLeg.position.set(-0.22, 0.96, 0);
    leftLeg.add(createSculptedLimb(0.13, 0.1, 0.072, 0.92, bodyMat));
    rightLeg.position.set(0.22, 0.96, 0);
    rightLeg.add(createSculptedLimb(0.13, 0.1, 0.072, 0.92, bodyMat));
    leftArm.position.set(-0.48, 1.66, 0.08);
    const gGauntletL = createDetailedGauntlet(bodyMat, accentMat, -1, 1.1);
    gGauntletL.position.set(0, -0.78, 0.02);
    leftArm.add(createSculptedLimb(0.11, 0.09, 0.068, 0.82, bodyMat), gGauntletL);
    rightArm.position.set(0.48, 1.66, 0.08);
    rightArm.add(createSculptedLimb(0.11, 0.09, 0.068, 0.82, bodyMat));
    const clawR = createCurvedHorn(1, 0.38, 0.12, 0.22, 0.036, accentMat);
    clawR.position.set(0, -0.78, 0.08);
    rightArm.add(clawR);
    bodyPivot.add(torso, fissure, head, wings[0], wings[1], tail, leftLeg, rightLeg, leftArm, rightArm);
  } else if (kind === 'juggernaut') {
    const torso = createSculptedTorso(bodyMat, 1.48, 0.96);
    torso.position.y = 0.98;
    const helm = createSculptedHelm(bodyMat, 0.25, 0.48, false);
    helm.position.set(0, 1.88, 0.06);
    const visor = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.032, 6, 14, Math.PI * 0.72), accentMat);
    visor.rotation.set(Math.PI / 2, 0, Math.PI * 0.14);
    visor.position.set(0, 2.08, 0.09);
    // Vertical furnace-grate faceplate bars
    [-0.08, -0.028, 0.028, 0.08].forEach((bx) => {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 5), brassTrim);
      bar.position.set(bx, 1.98, 0.26);
      bodyPivot.add(bar);
    });
    const chainDrape = createLinkedChain([
      new THREE.Vector3(-0.62, 1.78, 0.24),
      new THREE.Vector3(0, 1.32, 0.48),
      new THREE.Vector3(0.62, 1.78, 0.24),
    ], 16, 0.048, 0.014, silverTrim);
    [-1, 1].forEach((side) => {
      const horn = createCurvedHorn(side, 0.38, 0.28, 0.1, 0.045, brassTrim);
      horn.position.set(side * 0.2, 2.15, 0.06);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.39, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6), bodyMat);
      p.position.set(side * 0.66, 1.72, 0);
      p.rotation.z = side * -0.45;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.04, 6, 18), brassTrim);
      rim.rotation.set(Math.PI / 2, 0, side * -0.45);
      rim.position.set(side * 0.66, 1.72, 0);
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.32, 4), silverTrim);
      spike.position.set(side * 0.88, 1.95, 0);
      spike.rotation.z = side * -0.8;
      bodyPivot.add(horn, p, rim, spike);
    });
    leftLeg.position.set(-0.28, 0.94, 0);
    leftLeg.add(createSculptedLimb(0.18, 0.16, 0.12, 0.94, bodyMat));
    rightLeg.position.set(0.28, 0.94, 0);
    rightLeg.add(createSculptedLimb(0.18, 0.16, 0.12, 0.94, bodyMat));
    leftArm.position.set(-0.68, 1.62, 0.06);
    leftArm.add(createSculptedLimb(0.15, 0.13, 0.11, 0.78, bodyMat));
    const towerShield = createHeaterShield(bodyMat, brassTrim, 1.72);
    towerShield.position.set(-0.12, -0.45, 0.28);
    leftArm.add(towerShield);
    rightArm.position.set(0.68, 1.62, 0.06);
    rightArm.add(createSculptedLimb(0.15, 0.13, 0.11, 0.78, bodyMat));
    const maul = buildWeaponMesh('cataclysm_maul', accentMat);
    maul.scale.setScalar(1.12);
    maul.position.set(0, -0.7, 0.18);
    maul.rotation.x = Math.PI * 0.44;
    rightArm.add(maul);
    bodyPivot.add(torso, helm, visor, chainDrape, leftLeg, rightLeg, leftArm, rightArm);
  } else if (kind === 'assassin') {
    const torso = createSculptedTorso(leatherMat, 0.86, 0.62);
    torso.position.y = 1.02;
    torso.rotation.x = 0.2;
    // Crossed leather harness straps with silver buckles
    [-1, 1].forEach((side) => {
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.76, 0.03), silverTrim);
      strap.position.set(side * 0.08, 1.48, 0.22);
      strap.rotation.z = side * 0.55;
      bodyPivot.add(strap);
    });
    const face = createRealisticHead(humanSkinMat, accentMat, darkHairMat, { jawScale: 0.84, cheekWidth: 0.86 });
    face.position.set(0, 1.97, 0.08);
    const hood = createSculptedHelm(clothMat, 0.195, 0.42, true);
    hood.position.set(0, 1.84, 0.06);
    // Jagged blackened iron lower face-mask covering nose & mouth
    const halfMask = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.11, 0.14, 10, 1, false, -Math.PI * 0.48, Math.PI * 0.96), silverTrim);
    halfMask.position.set(0, 1.91, 0.11);
    const scarfMat = new THREE.MeshStandardMaterial({ color: accentHex, map: bank.cloth.map, roughness: 0.88, side: THREE.DoubleSide });
    [-0.12, 0.12].forEach((sx) => {
      const scarf = new THREE.Mesh(new THREE.PlaneGeometry(0.15, 1.32, 2, 6), scarfMat);
      scarf.position.set(sx, 1.28, -0.28);
      scarf.rotation.x = 0.45;
      scarf.rotation.z = sx * 1.4;
      bodyPivot.add(scarf);
    });
    leftLeg.position.set(-0.16, 0.96, 0);
    leftLeg.add(createSculptedLimb(0.105, 0.088, 0.068, 0.94, bodyMat));
    rightLeg.position.set(0.16, 0.96, 0);
    rightLeg.add(createSculptedLimb(0.105, 0.088, 0.068, 0.94, bodyMat));
    leftArm.position.set(-0.36, 1.66, 0.04);
    leftArm.add(createSculptedLimb(0.08, 0.072, 0.056, 0.72, bodyMat));
    const daggerL = buildWeaponMesh('ashfangs', accentMat, true);
    daggerL.scale.setScalar(0.86);
    daggerL.position.set(0, -0.68, 0.12);
    daggerL.rotation.x = Math.PI * 0.46;
    leftArm.add(daggerL);
    rightArm.position.set(0.36, 1.66, 0.04);
    rightArm.add(createSculptedLimb(0.08, 0.072, 0.056, 0.72, bodyMat));
    const daggerR = buildWeaponMesh('ashfangs', accentMat, false);
    daggerR.scale.setScalar(0.86);
    daggerR.position.set(0, -0.68, 0.12);
    daggerR.rotation.x = Math.PI * 0.46;
    rightArm.add(daggerR);
    bodyPivot.add(torso, face, hood, halfMask, leftLeg, rightLeg, leftArm, rightArm);
  } else if (kind === 'necromancer') {
    const robe = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.54, 0),
        new THREE.Vector2(0.39, 0.55),
        new THREE.Vector2(0.24, 1.12),
        new THREE.Vector2(0.37, 1.68),
        new THREE.Vector2(0.18, 1.92),
      ], 18),
      clothMat,
    );
    const mantle = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.072, 8, 18), brassTrim);
    mantle.rotation.x = Math.PI / 2;
    mantle.position.y = 1.66;
    // Gaunt aged necromancer face with long white-gray beard & iron antler crown
    const necroFace = createRealisticHead(gauntSkinMat, accentMat, darkHairMat, {
      beard: true,
      beardColor: 0x9c98a4,
      browColor: 0x7c7884,
      gaunt: true,
    });
    necroFace.position.set(0, 2.02, 0.04);
    const crownBand = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 6, 16), boneMat);
    crownBand.rotation.x = Math.PI / 2;
    crownBand.position.set(0, 2.16, 0.04);
    [-1, 1].forEach((side) => {
      const antler = createCurvedHorn(side, 0.82, 0.5, 0.22, 0.036, boneMat);
      antler.position.set(side * 0.12, 2.22, -0.02);
      const fork = createCurvedHorn(side, 0.38, 0.28, -0.1, 0.022, boneMat);
      fork.position.set(side * 0.34, 2.48, -0.08);
      bodyPivot.add(antler, fork);
    });
    leftArm.position.set(-0.42, 1.64, 0);
    const nGauntletL = createDetailedGauntlet(boneMat, brassTrim, -1, 0.9);
    nGauntletL.position.set(0, -0.66, 0.02);
    leftArm.add(createSculptedLimb(0.085, 0.07, 0.055, 0.7, clothMat), nGauntletL);
    rightArm.position.set(0.42, 1.64, 0);
    rightArm.add(createSculptedLimb(0.085, 0.07, 0.055, 0.7, clothMat));
    const staffCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.2, 0.18),
      new THREE.Vector3(0.08, 0, 0.24),
      new THREE.Vector3(-0.06, 1.0, 0.28),
      new THREE.Vector3(0.05, 1.6, 0.32),
    ]);
    const staff = new THREE.Mesh(new THREE.TubeGeometry(staffCurve, 12, 0.04, 6, false), boneMat);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), accentMat);
    orb.position.set(0.05, 1.72, 0.32);
    const orbRing = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.024, 6, 16), brassTrim);
    orbRing.position.copy(orb.position);
    rightArm.add(staff, orb, orbRing);
    bodyPivot.add(robe, mantle, necroFace, crownBand, leftArm, rightArm);
  } else if (kind === 'pyromancer') {
    // Hooded ember-witch / fire mage with flaming halo brazier staff & drifting cinder sash
    const robe = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.56, 0),
        new THREE.Vector2(0.38, 0.56),
        new THREE.Vector2(0.24, 1.14),
        new THREE.Vector2(0.36, 1.7),
        new THREE.Vector2(0.18, 1.94),
      ], 18),
      clothMat,
    );
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.068, 8, 18), brassTrim);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 1.66;
    const face = createRealisticHead(scarredSkinMat, accentMat, darkHairMat, { gaunt: true });
    face.position.set(0, 2.02, 0.04);
    const hood = createSculptedHelm(clothMat, 0.22, 0.48, true);
    hood.position.set(0, 1.88, 0.02);
    const emberRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.026, 6, 20), accentMat);
    emberRing.position.set(0, 2.05, -0.26);
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const flameShard = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.24, 4), accentMat);
      flameShard.position.set(Math.cos(a) * 0.48, 2.05 + Math.sin(a) * 0.48, -0.26);
      flameShard.rotation.z = a - Math.PI / 2;
      bodyPivot.add(flameShard);
    }
    leftArm.position.set(-0.42, 1.64, 0);
    leftArm.add(createSculptedLimb(0.082, 0.068, 0.052, 0.72, clothMat));
    const fireball = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 1), accentMat);
    fireball.position.set(0, -0.78, 0.14);
    leftArm.add(fireball);
    rightArm.position.set(0.42, 1.64, 0);
    rightArm.add(createSculptedLimb(0.082, 0.068, 0.052, 0.72, clothMat));
    const brazierStaff = buildWeaponMesh('abyssal_scepter', accentMat);
    brazierStaff.scale.setScalar(0.84);
    brazierStaff.position.set(0, -0.68, 0.2);
    brazierStaff.rotation.x = Math.PI * 0.42;
    rightArm.add(brazierStaff);
    bodyPivot.add(robe, collar, face, hood, emberRing, leftArm, rightArm);
  } else if (kind === 'executioner') {
    // Hulking black-hooded headsman with towering iron executioner's cleaver & waist shackles
    const torso = createSculptedTorso(bodyMat, 1.38, 0.88);
    torso.position.y = 0.98;
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.66, 1.24, 0.06), leatherMat);
    apron.position.set(0, 0.72, 0.34);
    const helm = createSculptedHelm(leatherMat, 0.22, 0.56, true);
    helm.position.set(0, 1.88, 0.04);
    const eyeSlit = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.045, 0.05), accentMat);
    eyeSlit.position.set(0, 2.02, 0.26);
    const waistChain = createLinkedChain([
      new THREE.Vector3(-0.46, 1.06, 0.22),
      new THREE.Vector3(0, 0.92, 0.42),
      new THREE.Vector3(0.46, 1.06, 0.22),
    ], 12, 0.042, 0.012, silverTrim);
    [-1, 1].forEach((side) => {
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), bodyMat);
      p.position.set(side * 0.56, 1.72, 0);
      p.rotation.z = side * -0.4;
      bodyPivot.add(p);
    });
    leftLeg.position.set(-0.24, 0.94, 0);
    leftLeg.add(createSculptedLimb(0.15, 0.13, 0.1, 0.92, bodyMat));
    rightLeg.position.set(0.24, 0.94, 0);
    rightLeg.add(createSculptedLimb(0.15, 0.13, 0.1, 0.92, bodyMat));
    leftArm.position.set(-0.58, 1.62, 0.04);
    leftArm.add(createSculptedLimb(0.13, 0.11, 0.088, 0.78, bodyMat));
    rightArm.position.set(0.58, 1.62, 0.04);
    rightArm.add(createSculptedLimb(0.13, 0.11, 0.088, 0.78, bodyMat));
    const cleaver = buildWeaponMesh('plague_halberd', accentMat);
    cleaver.scale.setScalar(1.06);
    cleaver.position.set(0, -0.72, 0.22);
    cleaver.rotation.x = Math.PI * 0.44;
    rightArm.add(cleaver);
    bodyPivot.add(torso, apron, helm, eyeSlit, waistChain, leftLeg, rightLeg, leftArm, rightArm);
  } else if (kind === 'valkyrie') {
    // Winged aerial spear-maiden with radiant crest halo & sleek diving glaive
    const torso = createSculptedTorso(bodyMat, 0.92, 0.66);
    torso.position.y = 1.18;
    const skirt = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.92, 10, 1, true), clothMat);
    skirt.position.y = 0.88;
    const face = createRealisticHead(humanSkinMat, accentMat, darkHairMat, { jawScale: 0.82, cheekWidth: 0.88 });
    face.position.set(0, 2.16, 0.04);
    const valkHelm = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.025, 6, 16), brassTrim);
    valkHelm.rotation.x = Math.PI / 2;
    valkHelm.position.set(0, 2.28, 0.02);
    [-1, 1].forEach((side) => {
      const browWing = createCurvedHorn(side, 0.42, 0.34, -0.1, 0.028, accentMat);
      browWing.position.set(side * 0.16, 2.26, -0.02);
      bodyPivot.add(browWing);
    });
    const vWingMem = new THREE.MeshStandardMaterial({
      color: kTheme.cloth,
      emissive: accentHex,
      emissiveIntensity: 0.55,
      roughness: 0.65,
      side: THREE.DoubleSide,
    });
    wings = [
      createDemonWing(-1, silverTrim, vWingMem, 1.12),
      createDemonWing(1, silverTrim, vWingMem, 1.12),
    ];
    wings[0].position.set(-0.24, 1.82, -0.22);
    wings[1].position.set(0.24, 1.82, -0.22);
    leftLeg.position.set(-0.16, 1.06, 0);
    leftLeg.add(createSculptedLimb(0.1, 0.082, 0.064, 0.94, bodyMat));
    rightLeg.position.set(0.16, 1.06, 0);
    rightLeg.add(createSculptedLimb(0.1, 0.082, 0.064, 0.94, bodyMat));
    leftArm.position.set(-0.38, 1.84, 0.04);
    leftArm.add(createSculptedLimb(0.08, 0.068, 0.055, 0.72, bodyMat));
    rightArm.position.set(0.38, 1.84, 0.04);
    rightArm.add(createSculptedLimb(0.08, 0.068, 0.055, 0.72, bodyMat));
    const lance = buildWeaponMesh('thronepiercer', accentMat);
    lance.scale.setScalar(0.95);
    lance.position.set(0, -0.66, 0.2);
    lance.rotation.x = Math.PI * 0.44;
    rightArm.add(lance);
    bodyPivot.add(torso, skirt, face, valkHelm, wings[0], wings[1], leftLeg, rightLeg, leftArm, rightArm);
  } else if (kind === 'behemoth') {
    // Colossal horned siege-brute with glowing magma chest fissures & twin spiked gauntlets
    const torso = createSculptedTorso(bodyMat, 1.66, 1.12);
    torso.position.y = 0.94;
    torso.rotation.x = 0.16;
    const chestCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), accentMat);
    chestCore.scale.set(0.9, 1.4, 0.55);
    chestCore.position.set(0, 1.56, 0.52);
    const skull = createRealisticHead(boneMat, accentMat, bodyMat, { skull: true, jawScale: 1.25, cheekWidth: 1.18 });
    skull.position.set(0, 1.98, 0.22);
    [-1, 1].forEach((side) => {
      const horn = createCurvedHorn(side, 0.86, 0.52, 0.26, 0.085, boneMat);
      horn.position.set(side * 0.2, 2.08, 0.14);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.6), bodyMat);
      p.position.set(side * 0.78, 1.78, 0.04);
      p.rotation.z = side * -0.45;
      for (let si = 0; si < 3; si++) {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.48, 4), accentMat);
        sp.position.set(side * (0.72 + si * 0.16), 2.15 - si * 0.08, -0.04);
        sp.rotation.z = side * -(0.3 + si * 0.3);
        bodyPivot.add(sp);
      }
      bodyPivot.add(horn, p);
    });
    leftLeg.position.set(-0.34, 0.9, 0);
    leftLeg.add(createSculptedLimb(0.22, 0.18, 0.14, 0.92, bodyMat));
    rightLeg.position.set(0.34, 0.9, 0);
    rightLeg.add(createSculptedLimb(0.22, 0.18, 0.14, 0.92, bodyMat));
    leftArm.position.set(-0.82, 1.62, 0.12);
    leftArm.add(createSculptedLimb(0.19, 0.16, 0.14, 0.84, bodyMat));
    const fistL = createDetailedGauntlet(bodyMat, accentMat, -1, 1.45);
    fistL.position.set(0, -0.82, 0.06);
    leftArm.add(fistL);
    rightArm.position.set(0.82, 1.62, 0.12);
    rightArm.add(createSculptedLimb(0.19, 0.16, 0.14, 0.84, bodyMat));
    const fistR = createDetailedGauntlet(bodyMat, accentMat, 1, 1.45);
    fistR.position.set(0, -0.82, 0.06);
    rightArm.add(fistR);
    bodyPivot.add(torso, chestCore, skull, leftLeg, rightLeg, leftArm, rightArm);
  } else {
    leftLeg.position.set(-0.19, 0.92, 0);
    leftLeg.add(createSculptedLimb(0.125, 0.105, 0.08, 0.9, isArmoredPlate ? bodyMat : chainMat));
    rightLeg.position.set(0.19, 0.92, 0);
    rightLeg.add(createSculptedLimb(0.125, 0.105, 0.08, 0.9, isArmoredPlate ? bodyMat : chainMat));

    if (kind === 'exorcist') {
      const robe = new THREE.Mesh(
        new THREE.LatheGeometry([
          new THREE.Vector2(0.48, 0),
          new THREE.Vector2(0.37, 0.45),
          new THREE.Vector2(0.25, 0.98),
          new THREE.Vector2(0.35, 1.56),
          new THREE.Vector2(0.18, 1.78),
        ], 18),
        bodyMat,
      );
      const sashCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.48, 0.04), brassTrim);
      sashCrossV.position.set(0, 1.46, 0.32);
      const sashCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 0.04), brassTrim);
      sashCrossH.position.set(0, 1.56, 0.32);
      bodyPivot.add(robe, sashCrossV, sashCrossH);
    } else {
      const torsoScale = kind === 'berserker' || kind === 'warden' || kind === 'boss' ? 1.28 : kind === 'thrall' ? 0.88 : 1.02;
      const torsoMat = kind === 'infantry' || kind === 'archer' ? chainMat : bodyMat;
      const torso = createSculptedTorso(torsoMat, torsoScale, 0.72);
      torso.position.y = 0.98;
      if (kind === 'thrall') {
        torso.rotation.x = 0.34;
        torso.position.z = 0.12;
      }
      bodyPivot.add(torso);
    }

    // Distinct sculpted heads, faces, beards & helms per archetype!
    if (kind === 'thrall') {
      const thrallHead = createRealisticHead(gauntSkinMat, accentMat, darkHairMat, { skull: true, gaunt: true });
      thrallHead.position.set(0, 1.84, 0.28);
      const ironCollar = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 6, 12), silverTrim);
      ironCollar.rotation.x = Math.PI / 2;
      ironCollar.position.set(0, 1.68, 0.25);
      const collarChain = createLinkedChain([
        new THREE.Vector3(0, 1.68, 0.38),
        new THREE.Vector3(0.04, 1.42, 0.44),
        new THREE.Vector3(-0.02, 1.18, 0.42),
      ], 6, 0.028, 0.008, silverTrim);
      bodyPivot.add(thrallHead, ironCollar, collarChain);
    } else if (kind === 'infantry') {
      const soldierFace = createRealisticHead(scarredSkinMat, accentMat, darkHairMat, { beard: true, beardColor: 0x3b2c26 });
      soldierFace.position.set(0, 1.98, 0.02);
      const coif = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.16, 12), chainMat);
      coif.position.set(0, 1.84, 0);
      const kettleBrim = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.14, 14), bodyMat);
      kettleBrim.position.set(0, 2.13, 0.01);
      const kettleDome = new THREE.Mesh(new THREE.SphereGeometry(0.165, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), bodyMat);
      kettleDome.position.set(0, 2.04, 0.01);
      const tabard = new THREE.Mesh(new THREE.PlaneGeometry(0.36, 0.85), clothMat);
      tabard.position.set(0, 0.72, 0.26);
      bodyPivot.add(soldierFace, coif, kettleBrim, kettleDome, tabard);
    } else if (kind === 'archer') {
      const archerFace = createRealisticHead(humanSkinMat, accentMat, darkHairMat, { browColor: 0x261e18 });
      archerFace.position.set(0, 1.98, 0.04);
      const hood = createSculptedHelm(clothMat, 0.2, 0.4, true);
      hood.position.set(0, 1.86, 0.02);
      // Diagonal leather bolt bandolier with individual steel-tipped bolts
      for (let b = 0; b < 5; b++) {
        const boltShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.28, 4), leatherMat);
        boltShaft.position.set(-0.14 + b * 0.07, 1.48 + b * 0.05, 0.28);
        boltShaft.rotation.z = 0.65;
        bodyPivot.add(boltShaft);
      }
      bodyPivot.add(archerFace, hood);
    } else if (kind === 'exorcist') {
      const inquisitorFace = createRealisticHead(scarredSkinMat, accentMat, darkHairMat, { beard: true, beardColor: 0x2e2926, gaunt: true });
      inquisitorFace.position.set(0, 1.98, 0.03);
      // Wide-brimmed gothic witch-hunter / inquisitor hat with silver band
      const hatBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 18), leatherMat);
      hatBrim.position.set(0, 2.13, 0.02);
      const hatCrown = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.165, 0.28, 12), leatherMat);
      hatCrown.position.set(0, 2.27, 0.02);
      const hatBand = new THREE.Mesh(new THREE.TorusGeometry(0.162, 0.02, 6, 16), brassTrim);
      hatBand.rotation.x = Math.PI / 2;
      hatBand.position.set(0, 2.16, 0.02);
      bodyPivot.add(inquisitorFace, hatBrim, hatCrown, hatBand);
    } else if (kind === 'berserker') {
      const berserkFace = createRealisticHead(scarredSkinMat, accentMat, darkHairMat, {
        beard: true,
        beardColor: 0x5c2b1e,
        jawScale: 1.08,
        cheekWidth: 1.04,
      });
      berserkFace.position.set(0, 1.98, 0.02);
      const openHelm = new THREE.Mesh(new THREE.SphereGeometry(0.17, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.5), bodyMat);
      openHelm.position.set(0, 2.02, 0.01);
      // Heavy rugged wolf-pelt shoulder mantle
      const pelt = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.14, 8, 16), furMat);
      pelt.rotation.x = Math.PI / 2;
      pelt.scale.set(1.28, 0.72, 1);
      pelt.position.y = 1.72;
      bodyPivot.add(berserkFace, openHelm, pelt);
    } else if (kind === 'boss') {
      // Unique sculpted boss silhouettes — NO two bosses share the same model!
      const bossFace = createRealisticHead(gauntSkinMat, accentMat, darkHairMat, {
        pointedEars: true,
        jawScale: effectiveBossKey === 'malakor' ? 1.16 : effectiveBossKey === 'morvath' ? 1.06 : 0.96,
        cheekWidth: effectiveBossKey === 'seraphine' ? 0.9 : 1.0,
      });
      bossFace.position.set(0, 2.04, 0.05);
      bodyPivot.add(bossFace);

      if (effectiveBossKey === 'korrath') {
        // Korrath — Lantern Warden: tall weeping stag antlers + hooded shroud
        const hood = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.68, 8), clothMat);
        hood.position.set(0, 2.26, -0.06);
        bodyPivot.add(hood);
        [-1, 1].forEach((side) => {
          const antler = createCurvedHorn(side, 1.18, 0.72, -0.1, 0.055, boneMat);
          antler.position.set(side * 0.16, 2.18, -0.02);
          bodyPivot.add(antler);
          const tine = createCurvedHorn(side, 0.56, 0.34, 0.16, 0.032, accentMat);
          tine.position.set(side * 0.44, 2.68, 0.04);
          bodyPivot.add(tine);
        });
      } else if (effectiveBossKey === 'vyra') {
        // Vyra the Blighted: pestilent mitre veil + curving thorny plague-horns & hanging spore vials
        const veil = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.88, 10), clothMat);
        veil.position.set(0, 2.38, -0.04);
        const browBand = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.028, 6, 18), brassTrim);
        browBand.rotation.x = Math.PI / 2;
        browBand.position.set(0, 2.14, 0.04);
        bodyPivot.add(veil, browBand);
        [-1, 1].forEach((side) => {
          const thornHorn = createCurvedHorn(side, 0.92, 0.45, 0.24, 0.048, boneMat);
          thornHorn.position.set(side * 0.18, 2.2, 0.02);
          const vial = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), accentMat);
          vial.position.set(side * 0.44, 2.52, 0.05);
          bodyPivot.add(thornHorn, vial);
        });
      } else if (effectiveBossKey === 'malakor') {
        // Malakor — Volcanic Warlord: brutalist bull-skull helm
        const helm = createSculptedHelm(bodyMat, 0.25, 0.48, false);
        helm.position.set(0, 1.92, 0.02);
        bodyPivot.add(helm);
        [-1, 1].forEach((side) => {
          const horn = createCurvedHorn(side, 1.08, 0.85, 0.22, 0.095, boneMat);
          horn.position.set(side * 0.22, 2.18, 0.04);
          horn.rotation.x = 0.28;
          bodyPivot.add(horn);
        });
      } else if (effectiveBossKey === 'aurex') {
        // Aurex — Gilded Tyrant: blindfolded golden mitre crown
        const mitre = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 0.78, 6), brassTrim);
        mitre.position.set(0, 2.48, 0.02);
        const blindfold = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.032, 6, 16), brassTrim);
        blindfold.rotation.x = Math.PI / 2;
        blindfold.position.set(0, 2.06, 0.04);
        bodyPivot.add(mitre, blindfold);
      } else if (effectiveBossKey === 'seraphine') {
        // Seraphine — Arch-Inquisitor: white-gold seraphic tiara & sunlit rays
        const tiara = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.03, 8, 22), accentMat);
        tiara.rotation.x = Math.PI / 2;
        tiara.position.set(0, 2.24, 0.04);
        bodyPivot.add(tiara);
        for (let i = -3; i <= 3; i++) {
          const ray = new THREE.Mesh(new THREE.ConeGeometry(0.024, 0.44 - Math.abs(i) * 0.04, 4), accentMat);
          ray.position.set(i * 0.075, 2.46 - Math.abs(i) * 0.05, 0.02);
          ray.rotation.z = -i * 0.16;
          bodyPivot.add(ray);
        }
      } else if (effectiveBossKey === 'morvath') {
        // Morvath the Entropic — Ruin cowl with broken bronze diadem & ash-cracked mask
        const cowl = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.34, 0.56, 8), clothMat);
        cowl.position.set(0, 2.18, -0.04);
        const ruinMask = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 6, 16), brassTrim);
        ruinMask.rotation.x = Math.PI / 2;
        ruinMask.position.set(0, 2.08, 0.04);
        bodyPivot.add(cowl, ruinMask);
        [-1, 1].forEach((side) => {
          const prong = createCurvedHorn(side, 0.78, 0.25, -0.18, 0.055, brassTrim);
          prong.position.set(side * 0.19, 2.28, -0.02);
          bodyPivot.add(prong);
        });
      } else if (effectiveBossKey === 'nyxara') {
        // Nyxara — Void Sovereign: floating crystalline mirror crown
        for (let i = 0; i < 7; i++) {
          const a = (i / 7) * Math.PI * 2;
          const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.085, 0), accentMat);
          crystal.scale.set(0.55, 2.2, 0.55);
          crystal.position.set(Math.sin(a) * 0.28, 2.38 + (i % 2) * 0.12, Math.cos(a) * 0.28);
          crystal.rotation.z = -Math.sin(a) * 0.28;
          bodyPivot.add(crystal);
        }
      } else {
        // Ashen Throne (Vaelor) & Imperial Citadel (Demon Emperor): jagged sovereign crown
        const bossCrown = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.028, 8, 22), brassTrim);
        bossCrown.rotation.x = Math.PI / 2;
        bossCrown.position.set(0, 2.18, 0.04);
        const count = effectiveBossKey === 'vaelor' ? 6 : 8;
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          const h = effectiveBossKey === 'vaelor' && i === 3 ? 0.14 : i === 0 ? 0.58 : i % 2 === 0 ? 0.36 : 0.24;
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.034, h, 4), i === 0 ? accentMat : brassTrim);
          sp.position.set(Math.sin(a) * 0.18, 2.18 + h / 2, 0.04 + Math.cos(a) * 0.18);
          bodyPivot.add(sp);
        }
        bodyPivot.add(bossCrown);
      }
    } else {
      const headPointed = kind === 'warden';
      const helm = createSculptedHelm(bodyMat, 0.195, 0.4, headPointed);
      helm.position.set(0, 1.84, 0);
      const eyes = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.022, 6, 12, Math.PI * 0.65), accentMat);
      eyes.rotation.set(Math.PI / 2, 0, Math.PI * 0.17);
      eyes.position.set(0, 2.02, 0.06);
      bodyPivot.add(helm, eyes);
    }

    const armOff = kind === 'berserker' || kind === 'warden' || kind === 'boss' ? 0.56 : 0.42;
    leftArm.position.set(-armOff, 1.62, 0);
    leftArm.add(createSculptedLimb(0.1, 0.088, 0.072, 0.72, bodyMat), createDetailedGauntlet(bodyMat, silverTrim, -1, 1.0));
    leftArm.children[1].position.y = -0.68;
    rightArm.position.set(armOff, 1.62, 0);
    rightArm.add(createSculptedLimb(0.1, 0.088, 0.072, 0.72, bodyMat));

    if (kind === 'thrall') {
      const cleaver = new THREE.Mesh(
        new THREE.ExtrudeGeometry(
          new THREE.Shape([
            new THREE.Vector2(0, 0),
            new THREE.Vector2(0.14, 0.1),
            new THREE.Vector2(0.12, 0.85),
            new THREE.Vector2(0, 1.05),
            new THREE.Vector2(-0.04, 0),
          ]),
          { depth: 0.025, bevelEnabled: false },
        ),
        accentMat,
      );
      cleaver.rotation.x = Math.PI * 0.48;
      cleaver.position.set(0, -0.7, 0.1);
      rightArm.add(cleaver);
    } else if (kind === 'archer') {
      const bowCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.62, 0, 0.15),
        new THREE.Vector3(0, 0.14, 0.34),
        new THREE.Vector3(0.62, 0, 0.15),
      ]);
      const crossbow = new THREE.Mesh(new THREE.TubeGeometry(bowCurve, 12, 0.036, 6, false), silverTrim);
      const bowString = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 1.24, 4),
        boneMat,
      );
      bowString.rotation.z = Math.PI / 2;
      bowString.position.set(0, -0.64, 0.44);
      const stock = new THREE.Mesh(new THREE.CapsuleGeometry(0.034, 0.78, 4, 6), leatherMat);
      stock.rotation.x = Math.PI / 2;
      stock.position.set(0, -0.64, 0.32);
      const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.54, 4), accentMat);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(0, -0.6, 0.68);
      crossbow.position.set(0, -0.64, 0.32);
      rightArm.add(crossbow, bowString, stock, bolt);
      const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.42), clothMat);
      cape.position.set(0, 1.15, -0.24);
      cape.rotation.x = 0.22;
      bodyPivot.add(cape);
    } else if (kind === 'infantry') {
      leftArm.add(createHeaterShield(bodyMat, silverTrim, 0.94));
      const sword = buildWeaponMesh('griefbringer', accentMat);
      sword.scale.setScalar(0.64);
      sword.position.set(0, -0.7, 0.15);
      sword.rotation.x = Math.PI * 0.45;
      rightArm.add(sword);
    } else if (kind === 'exorcist') {
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.042, 2.28, 8), brassTrim);
      staff.position.set(0, -0.5, 0.35);
      staff.rotation.x = Math.PI * 0.42;
      const halo = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.025, 6, 16), accentMat);
      halo.position.set(0, -0.1, 1.38);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), accentMat);
      orb.position.set(0, -0.1, 1.38);
      // Hanging inquisitor incense censer on left hand
      const censer = createLinkedChain([
        new THREE.Vector3(0, -0.72, 0.08),
        new THREE.Vector3(0, -1.0, 0.1),
      ], 4, 0.022, 0.007, brassTrim);
      const censerBall = new THREE.Mesh(new THREE.OctahedronGeometry(0.09, 0), brassTrim);
      censerBall.position.set(0, -1.06, 0.1);
      leftArm.add(censer, censerBall);
      rightArm.add(staff, halo, orb);
    } else if (kind === 'knight') {
      [-1, 1].forEach((side) => {
        const p = new THREE.Mesh(
          new THREE.SphereGeometry(0.29, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
          bodyMat,
        );
        p.position.set(side * 0.48, 1.68, 0);
        p.rotation.z = side * -0.4;
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.024, 6, 16), brassTrim);
        rim.rotation.set(Math.PI / 2, 0, side * -0.4);
        rim.position.set(side * 0.48, 1.68, 0);
        bodyPivot.add(p, rim);
      });
      // Flowing crimson feathered helm plume
      const plume = createSculptedHairLock([
        new THREE.Vector3(0, 2.26, 0),
        new THREE.Vector3(0, 2.46, -0.16),
        new THREE.Vector3(0, 2.34, -0.44),
        new THREE.Vector3(0, 1.98, -0.58),
      ], 0.068, 0.018, clothMat, 10, 0.45);
      bodyPivot.add(plume);
      leftArm.add(createHeaterShield(bodyMat, brassTrim, 1.22));
      const pole = buildWeaponMesh('thronepiercer', accentMat);
      pole.scale.setScalar(0.82);
      pole.position.set(0, -0.68, 0.2);
      pole.rotation.x = Math.PI * 0.46;
      rightArm.add(pole);
      const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.66), clothMat);
      cape.position.set(0, 1.12, -0.26);
      cape.rotation.x = 0.2;
      bodyPivot.add(cape);
    } else if (kind === 'berserker') {
      [-1, 1].forEach((side) => {
        const horn = createCurvedHorn(side, 0.56, 0.38, 0.22, 0.055, boneMat);
        horn.position.set(side * 0.16, 2.15, 0);
        bodyPivot.add(horn);
      });
      const axeR = createBeardedAxeHead(bodyMat, accentMat, 1.04);
      axeR.position.set(0.08, -0.68, 0.38);
      axeR.rotation.y = Math.PI / 2;
      const axeL = createBeardedAxeHead(bodyMat, accentMat, 1.04);
      axeL.position.set(-0.08, -0.68, 0.38);
      axeL.rotation.y = -Math.PI / 2;
      rightArm.add(axeR);
      leftArm.add(axeL);
    } else if (kind === 'warden') {
      const chain = createLinkedChain([
        new THREE.Vector3(-0.36, 1.72, 0.18),
        new THREE.Vector3(0, 1.38, 0.44),
        new THREE.Vector3(0.36, 1.72, 0.18),
      ], 12, 0.045, 0.013, silverTrim);
      const padlock = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.24, 0.12), brassTrim);
      padlock.position.set(0, 1.32, 0.46);
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accentMat);
      core.position.set(0, 1.48, 0.36);
      bodyPivot.add(chain, padlock, core);
      const gAxe = buildWeaponMesh('ruinbreaker', accentMat);
      gAxe.scale.setScalar(1.16);
      gAxe.position.set(0, -0.72, 0.22);
      gAxe.rotation.x = Math.PI * 0.45;
      rightArm.add(gAxe);
      const cape = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 1.92), clothMat);
      cape.position.set(0, 1.15, -0.32);
      cape.rotation.x = 0.2;
      bodyPivot.add(cape);
    } else if (kind === 'boss') {
      [-1, 1].forEach((side) => {
        if (effectiveBossKey === 'vaelor' || effectiveBossKey === 'emperor' || effectiveBossKey === 'malakor') {
          const horn = createCurvedHorn(side, effectiveBossKey === 'malakor' ? 1.05 : 0.96, 0.62, 0.36, 0.075, brassTrim);
          horn.position.set(side * 0.2, 2.22, -0.02);
          bodyPivot.add(horn);
        }
        const pScale = effectiveBossKey === 'malakor' ? 0.48 : effectiveBossKey === 'seraphine' ? 0.3 : 0.38;
        const p = new THREE.Mesh(
          new THREE.SphereGeometry(pScale, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
          bodyMat,
        );
        p.position.set(side * 0.58, 1.76, 0);
        p.rotation.z = side * -0.4;
        const pRim = new THREE.Mesh(new THREE.TorusGeometry(pScale * 0.9, 0.032, 6, 18), brassTrim);
        pRim.rotation.set(Math.PI / 2, 0, side * -0.4);
        pRim.position.set(side * 0.58, 1.76, 0);
        bodyPivot.add(p, pRim);
        if (effectiveBossKey !== 'seraphine' && effectiveBossKey !== 'korrath' && effectiveBossKey !== 'vyra') {
          const sp = createCurvedHorn(side, 0.48, 0.28, 0.14, 0.046, accentMat);
          sp.position.set(side * 0.68, 1.92, 0);
          bodyPivot.add(sp);
        }
      });

      // Signature back silhouette per boss
      if (effectiveBossKey === 'seraphine') {
        // Seraphine: muted parchment feathered seraphic wings
        const featherMat = new THREE.MeshStandardMaterial({
          color: 0xbcb198,
          emissive: 0x6b562c,
          emissiveIntensity: 0.16,
          roughness: 0.72,
          side: THREE.DoubleSide,
        });
        wings = [
          createDemonWing(-1, brassTrim, featherMat, 1.38),
          createDemonWing(1, brassTrim, featherMat, 1.38),
        ];
        wings[0].position.set(-0.28, 1.78, -0.32);
        wings[1].position.set(0.28, 1.78, -0.32);
        bodyPivot.add(wings[0], wings[1]);
      } else if (effectiveBossKey === 'morvath') {
        // Morvath: levitating salt-ash ruin obelisk ribs & dangling plague bell chains
        const leftRibs = new THREE.Group();
        const rightRibs = new THREE.Group();
        for (let i = 0; i < 3; i++) {
          const ribL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.65 - i * 0.25, 0.12), bodyMat);
          ribL.position.set(-0.62 - i * 0.28, 0.45 - i * 0.15, -0.1 * i);
          ribL.rotation.z = 0.35 + i * 0.18;
          const trimL = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 6, 12), brassTrim);
          trimL.position.set(-0.62 - i * 0.28, -0.35, -0.1 * i);
          leftRibs.add(ribL, trimL);
          const ribR = ribL.clone();
          ribR.position.x = -ribL.position.x;
          ribR.rotation.z = -ribL.rotation.z;
          const trimR = trimL.clone();
          trimR.position.x = -trimL.position.x;
          rightRibs.add(ribR, trimR);
        }
        leftRibs.position.set(-0.18, 1.85, -0.34);
        rightRibs.position.set(0.18, 1.85, -0.34);
        wings = [leftRibs, rightRibs];
        bodyPivot.add(leftRibs, rightRibs);
      } else if (effectiveBossKey === 'nyxara') {
        // Nyxara: levitating crystalline obsidian mirror shard wings
        const leftShard = new THREE.Group();
        const rightShard = new THREE.Group();
        for (let i = 0; i < 4; i++) {
          const sGeo = new THREE.OctahedronGeometry(0.16, 0);
          const sL = new THREE.Mesh(sGeo, i % 2 === 0 ? accentMat : bodyMat);
          sL.scale.set(0.65, 2.8 - i * 0.35, 0.35);
          sL.position.set(-0.55 - i * 0.34, 0.3 + (i % 2) * 0.32, -0.1 * i);
          sL.rotation.z = 0.45 + i * 0.16;
          leftShard.add(sL);
          const sR = sL.clone();
          sR.position.x = -sL.position.x;
          sR.rotation.z = -sL.rotation.z;
          rightShard.add(sR);
        }
        leftShard.position.set(-0.2, 1.75, -0.34);
        rightShard.position.set(0.2, 1.75, -0.34);
        wings = [leftShard, rightShard];
        bodyPivot.add(leftShard, rightShard);
      } else if (effectiveBossKey === 'korrath') {
        // Korrath: spectral root shroud & hanging soul lantern on left arm
        const rootShroud = new THREE.Mesh(new THREE.ConeGeometry(1.05, 1.9, 9), clothMat);
        rootShroud.position.set(0, 1.05, -0.18);
        bodyPivot.add(rootShroud);
        const lanternChain = createLinkedChain([
          new THREE.Vector3(0, -0.72, 0.1),
          new THREE.Vector3(0, -1.22, 0.15),
        ], 6, 0.03, 0.009, brassTrim);
        const lanternCage = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), accentMat);
        lanternCage.position.set(0, -1.36, 0.15);
        leftArm.add(lanternChain, lanternCage);
      } else if (effectiveBossKey === 'vyra') {
        // Vyra: twin pestilence alchemy canisters on shoulders & glowing venom censer
        [-1, 1].forEach((side) => {
          const vat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.72, 8), brassTrim);
          vat.position.set(side * 0.34, 1.96, -0.34);
          vat.rotation.z = side * -0.22;
          const sporeBulb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), accentMat);
          sporeBulb.position.set(side * 0.38, 2.38, -0.34);
          bodyPivot.add(vat, sporeBulb);
        });
        const orbL = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), accentMat);
        orbL.position.set(0, -0.82, 0.14);
        leftArm.add(orbL);
      } else if (effectiveBossKey === 'aurex') {
        // Aurex: heavy gilded prison chains draped across shoulders (no wings)
        const goldChain = createLinkedChain([
          new THREE.Vector3(-0.66, 1.78, 0.18),
          new THREE.Vector3(-0.42, 0.92, 0.42),
          new THREE.Vector3(0, 0.72, 0.48),
          new THREE.Vector3(0.42, 0.92, 0.42),
          new THREE.Vector3(0.66, 1.78, 0.18),
        ], 20, 0.055, 0.015, brassTrim);
        bodyPivot.add(goldChain);
      } else if (effectiveBossKey === 'malakor') {
        // Malakor: towering volcanic obsidian spike ridges instead of wide wings
        for (let i = -2; i <= 2; i++) {
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.16, 1.25 - Math.abs(i) * 0.14, 5), i === 0 ? accentMat : bodyMat);
          spike.position.set(i * 0.28, 2.02 - Math.abs(i) * 0.1, -0.38);
          spike.rotation.set(-0.45, 0, -i * 0.22);
          bodyPivot.add(spike);
        }
      } else {
        // Vaelor (Ashen Throne) & Demon Emperor (Imperial Citadel): colossal demon wings
        wings = [
          createDemonWing(-1, bodyMat, wingMemMat, effectiveBossKey === 'emperor' ? 1.42 : 1.12),
          createDemonWing(1, bodyMat, wingMemMat, effectiveBossKey === 'emperor' ? 1.42 : 1.12),
        ];
        wings[0].position.set(-0.32, 1.62, -0.34);
        wings[1].position.set(0.32, 1.62, -0.34);
        bodyPivot.add(wings[0], wings[1]);
      }

      const cape = new THREE.Mesh(new THREE.PlaneGeometry(1.42, 2.2), clothMat);
      cape.position.set(0, 1.1, -0.32);
      cape.rotation.x = 0.2;
      const bossChain = createLinkedChain([
        new THREE.Vector3(-0.56, 1.76, -0.22),
        new THREE.Vector3(0, 1.16, -0.46),
        new THREE.Vector3(0.56, 1.76, -0.22),
      ], 16, 0.042, 0.012, brassTrim);
      bodyPivot.add(cape, bossChain);

      // Unique signature weapon per Boss!
      const bossWeaponId: WeaponId =
        effectiveBossKey === 'vaelor'
          ? 'cinder_cleaver'
          : effectiveBossKey === 'korrath'
          ? 'blood_scythe'
          : effectiveBossKey === 'vyra'
          ? 'blight_censer'
          : effectiveBossKey === 'malakor'
          ? 'cataclysm_maul'
          : effectiveBossKey === 'aurex'
          ? 'chain_whip'
          : effectiveBossKey === 'seraphine'
          ? 'solar_javelin'
          : effectiveBossKey === 'morvath'
          ? 'plague_halberd'
          : effectiveBossKey === 'nyxara'
          ? 'void_kusarigama'
          : 'griefbringer';
      const bossWpn = buildWeaponMesh(bossWeaponId, accentMat);
      bossWpn.scale.setScalar(effectiveBossKey === 'emperor' ? 1.38 : 1.26);
      bossWpn.position.set(0, -0.74, 0.25);
      bossWpn.rotation.x = Math.PI * 0.45;
      rightArm.add(bossWpn);
      if (effectiveBossKey === 'emperor') {
        // Demon Emperor dual-wields colossal Ruinbreaker in his left hand!
        const offWpn = buildWeaponMesh('ruinbreaker', accentMat);
        offWpn.scale.setScalar(1.12);
        offWpn.position.set(0, -0.74, 0.25);
        offWpn.rotation.x = Math.PI * 0.45;
        leftArm.add(offWpn);
      }

      // Unique halo geometry per boss
      bossHalo = new THREE.Group();
      bossHalo.position.set(0, 2.08, -0.66);
      bossHalo.add(new THREE.Mesh(new THREE.TorusGeometry(effectiveBossKey === 'emperor' ? 1.56 : 1.28, 0.052, 8, 36), accentMat));
      if (effectiveBossKey === 'aurex') {
        const inner = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.04, 8, 24), brassTrim);
        inner.rotation.y = Math.PI / 4;
        bossHalo.add(inner);
      } else if (effectiveBossKey === 'nyxara') {
        const outer = new THREE.Mesh(new THREE.TorusGeometry(1.68, 0.032, 4, 6), accentMat);
        bossHalo.add(outer);
      } else if (effectiveBossKey === 'vyra' || effectiveBossKey === 'morvath') {
        const outer = new THREE.Mesh(new THREE.TorusGeometry(1.76, 0.04, 6, 28), brassTrim);
        bossHalo.add(outer);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const node = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accentMat);
          node.position.set(Math.cos(a) * 1.76, Math.sin(a) * 1.76, 0);
          bossHalo.add(node);
        }
      } else if (effectiveBossKey === 'emperor' || effectiveBossKey === 'seraphine') {
        bossHalo.add(new THREE.Mesh(new THREE.TorusGeometry(1.94, 0.038, 6, 36), brassTrim));
        const spokeCount = effectiveBossKey === 'emperor' ? 10 : 8;
        for (let i = 0; i < spokeCount; i++) {
          const a = (i / spokeCount) * Math.PI * 2;
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.9, 4), accentMat);
          sp.position.set(Math.cos(a) * 1.74, Math.sin(a) * 1.74, 0);
          sp.rotation.z = a - Math.PI / 2;
          bossHalo.add(sp);
        }
      }
      bodyPivot.add(bossHalo);

      const bossHeart = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), accentMat);
      bossHeart.scale.set(0.85, 1.4, 0.6);
      bossHeart.position.set(0, 1.66, 0.36);
      const bossHeartFrame = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 6, 16), brassTrim);
      bossHeartFrame.position.set(0, 1.66, 0.34);
      const bossBelt = new THREE.Mesh(new THREE.TorusGeometry(0.38, 0.058, 8, 20), brassTrim);
      bossBelt.rotation.x = Math.PI / 2;
      bossBelt.scale.set(1.06, 0.78, 1);
      bossBelt.position.y = 1.1;
      const bossChainInner = createLinkedChain([
        new THREE.Vector3(-0.38, 1.72, -0.28),
        new THREE.Vector3(0, 1.38, -0.44),
        new THREE.Vector3(0.38, 1.72, -0.28),
      ], 12, 0.032, 0.009, accentMat);
      const kneeL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 4), brassTrim);
      kneeL.position.set(-0.22, 0.56, 0.2);
      kneeL.rotation.x = Math.PI * 0.42;
      const kneeR = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 4), brassTrim);
      kneeR.position.set(0.22, 0.56, 0.2);
      kneeR.rotation.x = Math.PI * 0.42;
      const chestCrossV = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.56, 0.045), brassTrim);
      chestCrossV.position.set(0, 1.56, 0.34);
      const chestCrossH = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.048, 0.045), brassTrim);
      chestCrossH.position.set(0, 1.66, 0.34);
      [-1, 1].forEach((side) => {
        const tasset = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.46, 0.08), bodyMat);
        tasset.position.set(side * 0.36, 0.88, 0.14);
        tasset.rotation.set(-0.08, side * 0.42, side * 0.18);
        const tassetTrim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.095), brassTrim);
        tassetTrim.position.set(side * 0.36, 0.66, 0.16);
        tassetTrim.rotation.set(-0.08, side * 0.42, side * 0.18);
        bodyPivot.add(tasset, tassetTrim);
        const bracerBlade = new THREE.Mesh(new THREE.ConeGeometry(0.052, 0.48, 4), brassTrim);
        bracerBlade.position.set(side * 0.16, -0.52, -0.08);
        bracerBlade.rotation.x = Math.PI * 0.78;
        (side < 0 ? leftArm : rightArm).add(bracerBlade);
      });
      bodyPivot.add(bossHeart, bossHeartFrame, bossBelt, bossChainInner, kneeL, kneeR, chestCrossV, chestCrossH);
    } else if (kind === 'spore_stalker' || kind === 'mirror_stalker') {
      // Hunched stalking assassin with twin curved blades and glowing crest shards
      [-1, 1].forEach((side) => {
        const blade = new THREE.Mesh(new THREE.ConeGeometry(0.055, 1.38, 4), accentMat);
        blade.position.set(side * 0.08, -0.68, 0.34);
        blade.rotation.x = Math.PI * 0.56;
        (side < 0 ? leftArm : rightArm).add(blade);
        const shard = new THREE.Mesh(
          kind === 'spore_stalker'
            ? new THREE.ConeGeometry(0.08, 0.52, 5)
            : new THREE.OctahedronGeometry(0.14, 0),
          kind === 'spore_stalker' ? accentMat : silverTrim,
        );
        shard.scale.set(0.65, 1.8, 0.65);
        shard.position.set(side * 0.34, 1.98, -0.18);
        shard.rotation.z = side * -0.38;
        bodyPivot.add(shard);
      });
      const cowl = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.58, 7), clothMat);
      cowl.position.set(0, 2.24, -0.04);
      bodyPivot.add(cowl);
    } else if (kind === 'plague_bearer' || kind === 'subjugator') {
      // Hulking hooded censer-bearer / chain warden with heavy swinging bell or glaive
      const cloak = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 1.88), clothMat);
      cloak.position.set(0, 1.12, -0.3);
      cloak.rotation.x = 0.2;
      const collarRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.05, 7, 16), brassTrim);
      collarRing.rotation.x = Math.PI / 2;
      collarRing.position.y = 1.82;
      const chain = createLinkedChain(
        [new THREE.Vector3(-0.32, 1.72, 0.14), new THREE.Vector3(0, 1.38, 0.38), new THREE.Vector3(0.32, 1.72, 0.14)],
        10,
        0.04,
        0.011,
        brassTrim,
      );
      bodyPivot.add(cloak, collarRing, chain);
      const weap = buildWeaponMesh(kind === 'plague_bearer' ? 'plague_halberd' : 'chain_whip', accentMat);
      weap.scale.setScalar(0.95);
      weap.position.set(0, -0.68, 0.2);
      weap.rotation.x = Math.PI * 0.44;
      rightArm.add(weap);
    } else if (kind === 'slag_brute') {
      // Molten volcanic juggernaut with basalt furnace pauldrons and great cleaver
      [-1, 1].forEach((side) => {
        const pauldron = new THREE.Mesh(new THREE.DodecahedronGeometry(0.34, 0), bodyMat);
        pauldron.position.set(side * 0.54, 1.74, 0);
        const vent = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.42, 5), accentMat);
        vent.position.set(side * 0.54, 2.12, -0.05);
        vent.rotation.z = side * -0.25;
        bodyPivot.add(pauldron, vent);
      });
      const cleave = buildWeaponMesh('cinder_cleaver', accentMat);
      cleave.scale.setScalar(1.06);
      cleave.position.set(0, -0.68, 0.24);
      cleave.rotation.x = Math.PI * 0.45;
      rightArm.add(cleave);
    } else if (kind === 'chain_knight' || kind === 'penitent_templar' || kind === 'sovereign_guard') {
      // Heavy elite knight archetypes with heater shield, crest plume/halo & kingdom polearm/blade
      [-1, 1].forEach((side) => {
        const p = new THREE.Mesh(
          new THREE.SphereGeometry(0.31, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.58),
          bodyMat,
        );
        p.position.set(side * 0.5, 1.7, 0);
        p.rotation.z = side * -0.36;
        bodyPivot.add(p);
      });
      const cape = new THREE.Mesh(new THREE.PlaneGeometry(0.96, 1.72), clothMat);
      cape.position.set(0, 1.12, -0.28);
      cape.rotation.x = 0.2;
      bodyPivot.add(cape);
      const shMesh = createHeaterShield(bodyMat, kind === 'sovereign_guard' ? brassTrim : silverTrim, 1.24);
      leftArm.add(shMesh);
      shieldGuard = shMesh as unknown as THREE.Mesh;
      const weap = buildWeaponMesh(
        kind === 'chain_knight'
          ? 'ruinbreaker'
          : kind === 'penitent_templar'
          ? 'starfall_lance'
          : 'iron_glaive',
        accentMat,
      );
      weap.scale.setScalar(0.88);
      weap.position.set(0, -0.68, 0.22);
      weap.rotation.x = Math.PI * 0.46;
      rightArm.add(weap);
    } else if (kind === 'iron_arbiter') {
      // Hooded ranged inquisitor carrying heavy repeating crossbow
      const hood = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.52, 8), clothMat);
      hood.position.set(0, 2.22, -0.02);
      const sash = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.62), clothMat);
      sash.position.set(0, 1.1, -0.26);
      sash.rotation.x = 0.16;
      bodyPivot.add(hood, sash);
      const xbow = buildWeaponMesh('obsidian_arbalest', accentMat);
      xbow.scale.setScalar(0.78);
      xbow.position.set(0, -0.45, 0.36);
      rightArm.add(xbow);
    } else if (kind === 'rot_monk' || kind === 'imperial_cantor') {
      // Robed caster/zealot with tall mitre halo & glowing choir scepter
      const robe = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.48, 12), clothMat);
      robe.position.y = 0.72;
      const haloRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.028, 6, 22), kind === 'imperial_cantor' ? brassTrim : accentMat);
      haloRing.position.set(0, 2.16, -0.22);
      bodyPivot.add(robe, haloRing);
      const scepter = buildWeaponMesh(kind === 'imperial_cantor' ? 'abyssal_scepter' : 'requiem_harp', accentMat);
      scepter.scale.setScalar(0.82);
      scepter.position.set(0, -0.62, 0.24);
      scepter.rotation.x = Math.PI * 0.4;
      rightArm.add(scepter);
    }

    bodyPivot.add(leftLeg, rightLeg, leftArm, rightArm);
  }

  // Per-kingdom heraldic shoulder crests, halos, chains & armor ornaments for all non-boss enemies
  if (
    kind !== 'boss' &&
    kind !== 'hound' &&
    kind !== 'ash_maggot' &&
    kind !== 'briar_maw' &&
    kind !== 'cinder_scarab' &&
    kind !== 'gilded_colossus' &&
    kind !== 'seraph_moth' &&
    kind !== 'void_arachnid' &&
    kind !== 'imperial_manticore'
  ) {
    const crestGroup = new THREE.Group();
    const isElite =
      kind === 'knight' ||
      kind === 'warden' ||
      kind === 'juggernaut' ||
      kind === 'berserker' ||
      kind === 'exorcist' ||
      kind === 'necromancer' ||
      kind === 'pyromancer' ||
      kind === 'executioner' ||
      kind === 'valkyrie' ||
      kind === 'behemoth' ||
      kind === 'slag_brute' ||
      kind === 'chain_knight' ||
      kind === 'subjugator' ||
      kind === 'plague_bearer' ||
      kind === 'penitent_templar' ||
      kind === 'sovereign_guard' ||
      kind === 'imperial_cantor';

    const chestGem = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), accentMat);
    chestGem.scale.set(0.8, 1.35, 0.55);
    chestGem.position.set(0, 1.44, 0.28);
    crestGroup.add(chestGem);

    // Sculpted waist belt, gorget collar, flared hip fauld tassets & articulated knee poleyns
    const eGorget = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.032, 6, 14), isElite ? brassTrim : silverTrim);
    eGorget.rotation.x = Math.PI / 2;
    eGorget.position.set(0, 1.82, 0.02);
    const eBelt = new THREE.Mesh(new THREE.TorusGeometry(0.245, 0.036, 6, 14), leatherMat);
    eBelt.rotation.x = Math.PI / 2;
    eBelt.scale.set(1.04, 0.78, 1);
    eBelt.position.set(0, 1.02, 0.01);
    const eBuckle = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.11, 0.06), isElite ? brassTrim : silverTrim);
    eBuckle.position.set(0, 1.02, 0.22);
    crestGroup.add(eGorget, eBelt, eBuckle);

    [-1, 1].forEach((side) => {
      const fauld = new THREE.Mesh(
        new THREE.BoxGeometry(0.18, 0.34, 0.055),
        isArmoredPlate ? bodyMat : clothMat,
      );
      fauld.position.set(side * 0.25, 0.86, 0.05);
      fauld.rotation.set(0.06, side * 0.45, side * 0.18);
      const kneePlate = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.16, 4), isElite ? brassTrim : silverTrim);
      kneePlate.rotation.x = Math.PI * 0.38;
      kneePlate.position.set(side * 0.18, 0.52, 0.13);
      crestGroup.add(fauld, kneePlate);
    });

    // Shoulder cape sash for unified kingdom army silhouette
    const sashGeo = new THREE.PlaneGeometry(0.48, 0.98, 2, 4);
    sashGeo.translate(0, -0.49, 0);
    const sash = new THREE.Mesh(sashGeo, clothMat);
    sash.position.set(0, 1.72, -0.25);
    sash.rotation.x = 0.2;
    crestGroup.add(sash);

    // Apply distinctive kingdom crest/silhouette to EVERY non-boss enemy (not just elites!)
    const s = isElite ? 1.0 : 0.72;
    if (kTheme.crest === 'horns') {
      [-1, 1].forEach((side) => {
        const horn = createCurvedHorn(side, 0.44 * s, 0.22 * s, 0.08, 0.036 * s, isElite ? boneMat : accentMat);
        horn.position.set(side * 0.17, 2.08, 0.0);
        crestGroup.add(horn);
      });
    } else if (kTheme.crest === 'antlers') {
      [-1, 1].forEach((side) => {
        const branch = createCurvedHorn(side, 0.42 * s, 0.26 * s, -0.05, 0.025 * s, boneMat);
        branch.position.set(side * 0.15, 2.1, -0.02);
        const tine = new THREE.Mesh(new THREE.ConeGeometry(0.022 * s, 0.22 * s, 4), accentMat);
        tine.position.set(side * 0.26 * s, 2.26, -0.01);
        tine.rotation.z = side * -0.55;
        crestGroup.add(branch, tine);
      });
    } else if (kTheme.crest === 'halo') {
      const kHalo = new THREE.Mesh(new THREE.TorusGeometry(0.38 * s, 0.022, 6, 18), brassTrim);
      kHalo.position.set(0, 2.02, -0.22);
      crestGroup.add(kHalo);
      for (let hi = 0; hi < 5; hi++) {
        const ha = Math.PI * 0.15 + (hi / 4) * Math.PI * 0.7;
        const ray = new THREE.Mesh(new THREE.ConeGeometry(0.024 * s, 0.2 * s, 4), accentMat);
        ray.position.set(Math.cos(ha) * 0.46 * s, 2.02 + Math.sin(ha) * 0.46 * s, -0.22);
        ray.rotation.z = ha - Math.PI / 2;
        crestGroup.add(ray);
      }
    } else if (kTheme.crest === 'shackles') {
      const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.24 * s, 0.028, 6, 14), brassTrim);
      shackle.rotation.x = Math.PI / 2;
      shackle.position.set(0, 1.82, 0);
      const dropChain = createLinkedChain([
        new THREE.Vector3(-0.24 * s, 1.82, 0.06),
        new THREE.Vector3(-0.34 * s, 1.48, 0.16),
        new THREE.Vector3(-0.28 * s, 1.18, 0.12),
      ], 7, 0.022, 0.006, brassTrim);
      crestGroup.add(shackle, dropChain);
    } else if (kTheme.crest === 'shards') {
      [-1, 1].forEach((side) => {
        const sh = new THREE.Mesh(new THREE.OctahedronGeometry(0.09 * s, 0), accentMat);
        sh.scale.set(0.65, 2.1, 0.65);
        sh.position.set(side * 0.44 * s, 2.16, -0.14);
        sh.rotation.z = side * -0.28;
        crestGroup.add(sh);
      });
    } else if (kTheme.crest === 'crown') {
      for (let ci = -1; ci <= 1; ci++) {
        const spire = new THREE.Mesh(new THREE.ConeGeometry(0.032 * s, (ci === 0 ? 0.3 : 0.2) * s, 4), brassTrim);
        spire.position.set(ci * 0.095, 2.26 - Math.abs(ci) * 0.03, 0.04);
        crestGroup.add(spire);
      }
    } else {
      [-1, 1].forEach((side) => {
        const sp = new THREE.Mesh(new THREE.ConeGeometry(0.055 * s, 0.28 * s, 4), isElite ? silverTrim : accentMat);
        sp.position.set(side * 0.38, 1.9, 0);
        sp.rotation.z = side * -0.45;
        crestGroup.add(sp);
      });
    }
    bodyPivot.add(crestGroup);
  }

  bodyPivot.scale.setScalar(scale);
  bodyPivot.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
    }
  });

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.1 * scale, 2.1 * scale),
    new THREE.MeshBasicMaterial({
      map: createSoftShadowTexture(),
      transparent: true,
      depthWrite: false,
      opacity: 0.76,
    }),
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  root.add(shadow);

  const hpBarGroup = new THREE.Group();
  hpBarGroup.position.y =
    (kind === 'ash_maggot'
      ? 1.08
      : kind === 'void_arachnid'
      ? 1.75
      : kind === 'cinder_scarab'
      ? 1.82
      : kind === 'hound'
      ? 1.88
      : kind === 'imperial_manticore'
      ? 2.38
      : kind === 'briar_maw'
      ? 2.48
      : kind === 'gilded_colossus'
      ? 2.75
      : kind === 'wraith' || kind === 'necromancer' || kind === 'pyromancer'
      ? 3.05
      : kind === 'valkyrie' || kind === 'seraph_moth'
      ? 3.15
      : kind === 'behemoth'
      ? 2.9
      : 2.78) * scale;
  const barW =
    kind === 'behemoth' || kind === 'gilded_colossus'
      ? 1.95
      : kind === 'warden' || kind === 'juggernaut' || kind === 'executioner' || kind === 'imperial_manticore'
      ? 1.65
      : kind === 'ash_maggot'
      ? 0.92
      : 1.15;
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(barW + 0.06, 0.11),
    new THREE.MeshBasicMaterial({ color: 0x09070d, side: THREE.DoubleSide }),
  );
  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(barW, 0.068),
    new THREE.MeshBasicMaterial({ color: accentHex, side: THREE.DoubleSide }),
  );
  hpBarFill.position.z = 0.005;
  hpBarGroup.add(bg, hpBarFill);
  hpBarGroup.visible = kind !== 'boss';
  root.add(hpBarGroup);

  return {
    root,
    bodyPivot,
    rightArm,
    leftArm,
    leftLeg,
    rightLeg,
    bodyMat,
    accentMat,
    hpBarFill,
    hpBarGroup,
    bossHalo,
    wings,
    tail,
    shieldGuard,
  };
}

// ============================================================
// SELF-CONTAINED PER-ZONE MAP BUILDER WITH PASSAGES / DOORS
// Each of the 7 zones loads as its own discrete map entered
// through ornate gothic stone doors and luminous passages.
// ============================================================

export function buildSingleZoneEnvironment(
  region: RegionDef,
  zone: JourneyZoneDef,
  shrines: JourneyShrineSpec[],
  maxAnisotropy: number,
  conqueredCount: number,
): {
  group: THREE.Group;
  brazierLights: THREE.PointLight[];
  flames: THREE.Mesh[];
  mistPlanes: THREE.Mesh[];
  shrineVisuals: ShrineVisual[];
  doorVisuals: DoorVisual[];
  skyDome: THREE.Mesh;
  animatedProps: AnimatedProp[];
  obstacles: ZoneObstacleCollider[];
} {
  const group = new THREE.Group();
  const brazierLights: THREE.PointLight[] = [];
  const flames: THREE.Mesh[] = [];
  const mistPlanes: THREE.Mesh[] = [];
  const shrineVisuals: ShrineVisual[] = [];
  const doorVisuals: DoorVisual[] = [];
  const animatedProps: AnimatedProp[] = [];
  const obstacles: ZoneObstacleCollider[] = [];
  const addObstacle = (cx: number, cz: number, halfW: number, halfD: number, maxY = 14) => {
    obstacles.push({
      xMin: cx - halfW,
      xMax: cx + halfW,
      zMin: cz - halfD,
      zMax: cz + halfD,
      maxY,
    });
  };

  const segs = zone.segments && zone.segments.length > 0 ? zone.segments : null;
  const isSegZone = !!(segs && zone.kind !== 'sanctum');
  const isInsideSeg = (px: number, pz: number, margin = 1.6): boolean => {
    if (!segs) return true;
    return segs.some(
      (s) =>
        px >= s.xMin + margin &&
        px <= s.xMax - margin &&
        pz >= s.zMin + margin &&
        pz <= s.zMax - margin,
    );
  };
  const isClearOfDoors = (px: number, pz: number, clearR = 6.2): boolean => {
    if (zone.northDoor && Math.hypot(px - zone.northDoor.x, pz - zone.northDoor.z) < clearR) return false;
    if (zone.southDoor && Math.hypot(px - zone.southDoor.x, pz - zone.southDoor.z) < clearR) return false;
    return true;
  };
  let envSeed = ((zone.zStart * 73856093) ^ (zone.halfWidth * 19349663) ^ region.id.length * 83492791) >>> 0;
  const envRand = () => {
    envSeed = (Math.imul(envSeed, 1664525) + 1013904223) >>> 0;
    return envSeed / 4294967296;
  };

  const skyDome = createSkyDome(region.skyColor, region.fogColor, region.brazierColor);
  skyDome.scale.setScalar(1.2);
  group.add(skyDome);

  const accentHexStr = `#${region.brazierColor.toString(16).padStart(6, '0')}`;
  const floorTex =
    zone.kind === 'forest'
      ? createForestFloorTexture(maxAnisotropy)
      : zone.kind === 'sanctum' || zone.kind === 'nave'
      ? createMarbleReliefTexture(region.groundBase, '#c8a86b', maxAnisotropy)
      : createStoneFloorTexture(region.groundBase, region.groundAccent, maxAnisotropy);
  if (zone.kind !== 'forest' && zone.kind !== 'sanctum' && zone.kind !== 'nave') {
    const repX = Math.max(8, Math.round((zone.halfWidth * 2) / 5.2));
    const repZ = Math.max(8, Math.round((zone.zStart - zone.zEnd) / 5.2));
    floorTex.map.repeat.set(repX, repZ);
    floorTex.bumpMap.repeat.set(repX, repZ);
    floorTex.roughnessMap.repeat.set(repX, repZ);
    floorTex.normalMap?.repeat.set(repX, repZ);
  } else {
    const rep = zone.kind === 'sanctum' ? 14 : 12;
    floorTex.map.repeat.set(rep, rep);
    floorTex.bumpMap.repeat.set(rep, rep);
    floorTex.roughnessMap.repeat.set(rep, rep);
    floorTex.normalMap?.repeat.set(rep, rep);
  }
  const rid = region.id;
  const isBareEarth = rid === 'ashen_throne' || rid === 'weeping_forest' || rid === 'crimson_marches';
  const isMirrorGlass = rid === 'obsidian_depths';
  const isAlabaster = rid === 'pale_kingdom';
  const isGildedHall = rid === 'hollow_dominion' || rid === 'imperial_citadel' || rid === 'kingdom_of_greed';
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex.map,
    normalMap: floorTex.normalMap ?? null,
    normalScale: new THREE.Vector2(isBareEarth ? 1.1 : isMirrorGlass ? 0.25 : 0.85, isBareEarth ? 1.1 : isMirrorGlass ? 0.25 : 0.85),
    bumpMap: floorTex.bumpMap,
    bumpScale: isBareEarth ? 0.28 : isMirrorGlass ? 0.06 : 0.18,
    roughnessMap: floorTex.roughnessMap,
    roughness: isMirrorGlass ? 0.36 : isAlabaster ? 0.84 : isGildedHall ? 0.72 : 0.92,
    metalness: isMirrorGlass ? 0.44 : isGildedHall ? 0.24 : 0.06,
  });

  const wallTex =
    zone.kind === 'forest' || zone.kind === 'graveyard' || zone.kind === 'bridge'
      ? createMossyStoneTexture(maxAnisotropy)
      : createGothicStoneWallTexture(maxAnisotropy);
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x453e4e,
    map: wallTex.map,
    normalMap: wallTex.normalMap ?? null,
    normalScale: new THREE.Vector2(0.85, 0.85),
    bumpMap: wallTex.bumpMap,
    bumpScale: 0.16,
    roughnessMap: wallTex.roughnessMap,
    roughness: 0.86,
    metalness: 0.16,
  });
  const sharedMetalPbr = createForgedMetalTexture(maxAnisotropy);
  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x262230,
    map: sharedMetalPbr.map,
    roughnessMap: sharedMetalPbr.roughnessMap,
    roughness: 0.48,
    metalness: 0.74,
  });
  const oakTex = createDarkOakTexture(maxAnisotropy);
  const oakMat = new THREE.MeshStandardMaterial({
    map: oakTex.map,
    bumpMap: oakTex.bumpMap,
    bumpScale: 0.08,
    roughnessMap: oakTex.roughnessMap,
    roughness: 0.88,
    metalness: 0.06,
  });
  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xb3904f,
    roughnessMap: sharedMetalPbr.roughnessMap,
    roughness: 0.42,
    metalness: 0.74,
  });
  const bannerTex = createBannerTapestryTexture(accentHexStr, maxAnisotropy);
  const bannerMat = new THREE.MeshStandardMaterial({
    map: bannerTex.map,
    bumpMap: bannerTex.bumpMap,
    bumpScale: 0.04,
    roughnessMap: bannerTex.roughnessMap,
    emissive: 0x20060c,
    roughness: 0.9,
    side: THREE.DoubleSide,
  });
  const carpetTex = createCarpetRunnerTexture(accentHexStr, maxAnisotropy);
  const carpetMat = new THREE.MeshStandardMaterial({
    map: carpetTex.map,
    bumpMap: carpetTex.bumpMap,
    bumpScale: 0.05,
    roughnessMap: carpetTex.roughnessMap,
    roughness: 0.92,
    metalness: 0.06,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  });
  const candleFlameMat = new THREE.MeshBasicMaterial({
    color: 0xdca452,
  });

  // Reusable ornate gothic prop helpers
  const addGuardianStatue = (x: number, z: number, rotY: number, scale = 1.0) => {
    if (isSegZone && !isInsideSeg(x, z, 0.9)) return;
    const sg = new THREE.Group();
    const plinth = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(1.12, 0),
        new THREE.Vector2(1.05, 0.45),
        new THREE.Vector2(0.84, 0.72),
        new THREE.Vector2(0.88, 1.85),
        new THREE.Vector2(1.06, 2.05),
      ], 8),
      stoneMat,
    );
    const body = createSculptedTorso(stoneMat, 0.92, 0.72);
    body.position.y = 2.68;
    const helm = createSculptedHelm(stoneMat, 0.24, 0.46, true);
    helm.position.y = 3.55;
    const robe = new THREE.Mesh(new THREE.ConeGeometry(0.56, 1.15, 8), stoneMat);
    robe.position.y = 2.58;
    const sword = new THREE.Mesh(new THREE.ConeGeometry(0.06, 2.1, 4), ironMat);
    sword.rotation.x = Math.PI;
    sword.position.set(0.32, 2.95, 0.24);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.06), brassMat);
    guard.position.set(0.32, 3.62, 0.24);
    sg.add(plinth, robe, body, helm, sword, guard);
    sg.scale.setScalar(scale);
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    sg.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.castShadow = true;
    });
    group.add(sg);
    addObstacle(x, z, 1.15 * scale, 1.15 * scale, 5.5 * scale);
  };

  const addCandelabra = (x: number, z: number) => {
    if (isSegZone && !isInsideSeg(x, z, 0.6)) return;
    const cg = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.42, 0),
        new THREE.Vector2(0.28, 0.22),
        new THREE.Vector2(0.09, 0.55),
        new THREE.Vector2(0.07, 2.25),
        new THREE.Vector2(0.2, 2.4),
      ], 8),
      brassMat,
    );
    cg.add(base);
    [-0.45, -0.22, 0, 0.22, 0.45].forEach((ox, idx) => {
      const ch = idx === 2 ? 2.65 : idx % 2 === 1 ? 2.52 : 2.38;
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, Math.abs(ox) + 0.02, 5), brassMat);
      arm.rotation.z = Math.PI / 2;
      arm.position.set(ox / 2, ch - 0.16, 0);
      const wax = new THREE.Mesh(
        new THREE.CylinderGeometry(0.035, 0.04, 0.34, 6),
        new THREE.MeshStandardMaterial({ color: 0xe6dbc4, roughness: 0.92 }),
      );
      wax.position.set(ox, ch, 0);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.14, 5), candleFlameMat);
      tip.position.set(ox, ch + 0.22, 0);
      cg.add(arm, wax, tip);
    });
    cg.position.set(x, 0, z);
    group.add(cg);
  };

  const addChandelier = (x: number, y: number, z: number, radius = 3.2) => {
    const ch = new THREE.Group();
    const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 11.5, 6), ironMat);
    chain.position.y = 5.75;
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(radius, 0.14, 8, 28), ironMat);
    wheel.rotation.x = Math.PI / 2;
    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.55, 0.08, 6, 18), brassMat);
    innerRing.rotation.x = Math.PI / 2;
    ch.add(chain, wheel, innerRing);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, radius * 1.9, 5), ironMat);
      spoke.rotation.set(0, a, Math.PI / 2);
      ch.add(spoke);
      const f = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), candleFlameMat);
      f.position.set(Math.cos(a) * radius, 0.34, Math.sin(a) * radius);
      ch.add(f);
    }
    ch.position.set(x, y, z);
    group.add(ch);
  };
  const flameMat = new THREE.MeshBasicMaterial({
    color: region.brazierColor,
    transparent: true,
    opacity: 0.85,
  });
  const flameCoreMat = new THREE.MeshBasicMaterial({
    color: 0xe6be78,
    transparent: true,
    opacity: 0.78,
  });

  const addBrazier = (x: number, z: number, withLight: boolean) => {
    if (isSegZone && !isInsideSeg(x, z, 0.5)) return;
    const stand = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.46, 0),
        new THREE.Vector2(0.28, 0.35),
        new THREE.Vector2(0.18, 1.35),
        new THREE.Vector2(0.76, 1.85),
        new THREE.Vector2(0.62, 1.98),
      ], 12),
      ironMat,
    );
    stand.position.set(x, 0, z);
    stand.castShadow = true;
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.45, 7), flameMat);
    flame.position.set(x, 2.6, z);
    const core = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.85, 6), flameCoreMat);
    core.position.set(x, 2.38, z);
    group.add(stand, flame, core);
    flames.push(flame);
    if (withLight) {
      const l = new THREE.PointLight(region.brazierColor, 3.8, 22, 1.9);
      l.position.set(x, 3.4, z);
      group.add(l);
      brazierLights.push(l);
    }
  };

  // Helper: Build towering ornate gothic Passage / Doorway connecting to adjacent zone map (enlarged imposing scale!)
  const addPassageDoor = (door: ZoneDoorDef) => {
    const dg = new THREE.Group();
    const isBoss = !!door.isBossGate;
    const colHex = isBoss ? 0xe6294b : door.side === 'north' ? 0xf0c46c : 0xb47bff;
    const archW = isBoss ? 11.4 : 9.4;
    const archH = isBoss ? 14.2 : 11.2;

    // Towering pointed stone portal frame
    const frame = createPointedGothicArch(archW, archH, 0.85, stoneMat);
    dg.add(frame);

    // Ornate carved stone surround piers (with solid collision outside walkable opening)
    [-1, 1].forEach((side) => {
      const col = new THREE.Mesh(
        new THREE.LatheGeometry([
          new THREE.Vector2(1.18, 0),
          new THREE.Vector2(0.84, 1.6),
          new THREE.Vector2(0.76, archH - 1.2),
          new THREE.Vector2(1.28, archH),
        ], 10),
        stoneMat,
      );
      col.position.set(side * (archW * 0.54), 0, 0);
      col.castShadow = true;
      dg.add(col);
      addObstacle(door.x + side * (archW * 0.54), door.z, 0.95, 0.95, archH);
    });

    // Heavy studded dark-oak double doors swung wide open inward
    [-1, 1].forEach((side) => {
      const leaf = new THREE.Group();
      const panel = new THREE.Mesh(new THREE.BoxGeometry(archW * 0.36, archH * 0.66, 0.36), oakMat);
      panel.position.set(-side * (archW * 0.18), archH * 0.33, 0);
      panel.castShadow = true;
      const band1 = new THREE.Mesh(new THREE.BoxGeometry(archW * 0.36, 0.26, 0.44), ironMat);
      band1.position.set(-side * (archW * 0.18), archH * 0.18, 0);
      const band2 = band1.clone();
      band2.position.y = archH * 0.48;
      const knocker = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.065, 6, 12), brassMat);
      knocker.position.set(-side * (archW * 0.26), archH * 0.3, door.side === 'north' ? 0.26 : -0.26);
      leaf.add(panel, band1, band2, knocker);
      leaf.position.set(side * (archW * 0.48), 0, 0);
      leaf.rotation.y = side * (door.side === 'north' ? -1.12 : 1.12);
      dg.add(leaf);
    });

    // Keystone emblem crowning the arch
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(isBoss ? 0.85 : 0.62, 0), brassMat);
    crest.position.set(0, archH - 0.6, door.side === 'north' ? 0.46 : -0.46);
    dg.add(crest);

    // Luminous passage veil filling the archway
    const veil = new THREE.Mesh(
      new THREE.PlaneGeometry(archW * 0.78, archH * 0.7),
      new THREE.MeshBasicMaterial({
        color: colHex,
        transparent: true,
        opacity: isBoss ? 0.28 : 0.22,
        side: THREE.DoubleSide,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    veil.position.set(0, archH * 0.35, 0);
    dg.add(veil);

    // Glowing floor threshold circle inviting the player through
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.5, 3.15, 32),
      new THREE.MeshBasicMaterial({
        color: colHex,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, 0.08, door.side === 'north' ? 2.5 : -2.5);
    dg.add(ring);

    const light = new THREE.PointLight(colHex, isBoss ? 4.4 : 3.2, 18, 1.8);
    light.position.set(0, 4.2, door.side === 'north' ? 2.2 : -2.2);
    dg.add(light);

    dg.position.set(door.x, 0, door.z);
    dg.traverse((obj) => {
      obj.userData.doorId = door.id;
    });
    group.add(dg);

    // Twin framing braziers on the playable inner side
    const bz = door.z + (door.side === 'north' ? 2.4 : -2.4);
    addBrazier(-(archW * 0.54 + 1.2), bz, false);
    addBrazier(archW * 0.54 + 1.2, bz, false);
    addObstacle(-(archW * 0.54 + 1.2), bz, 0.65, 0.65, 3.2);
    addObstacle(archW * 0.54 + 1.2, bz, 0.65, 0.65, 3.2);

    doorVisuals.push({ id: door.id, door, veil, ring, light, hitGroup: dg });
  };

  const len = zone.zStart - zone.zEnd;
  const midZ = (zone.zStart + zone.zEnd) / 2;

  if (zone.kind === 'sanctum') {
    const r = zone.halfWidth;
    const sealZ = -10;
    const hex = `#${region.brazierColor.toString(16).padStart(6, '0')}`;
    // 7 Completely Distinct Boss Room Geometries & Themes!
    let bossFloorGeo: THREE.BufferGeometry;
    if (rid === 'ashen_throne') {
      // Octagonal Flaming Crucible
      bossFloorGeo = new THREE.CircleGeometry(r + 2, 8);
    } else if (rid === 'crimson_marches') {
      // Hexagonal Brutalist Forge Colosseum
      bossFloorGeo = new THREE.CircleGeometry(r + 3, 6);
    } else if (rid === 'hollow_dominion' || rid === 'imperial_citadel') {
      // Rectangular Grand Vault / Cathedral Basilica
      bossFloorGeo = new THREE.PlaneGeometry(r * 2.15, r * 2.55);
    } else if (rid === 'obsidian_depths') {
      // Diamond / Star Mirror-Crystal Cavern
      bossFloorGeo = new THREE.CircleGeometry(r + 4, 4);
    } else {
      bossFloorGeo = new THREE.CircleGeometry(r + 2.5, 48);
    }
    const floor = new THREE.Mesh(bossFloorGeo, floorMat);
    floor.rotation.x = -Math.PI / 2;
    if (rid === 'obsidian_depths') floor.rotation.z = Math.PI / 4;
    floor.position.set(0, 0, 0);
    floor.receiveShadow = true;
    group.add(floor);

    // Kingdom-specific Boss Room Centerpieces (Flaming trenches, Vines, Gold Vaults, Sun Terrace, Crystal Spires, Royal Nave)
    if (rid === 'ashen_throne') {
      const magmaMat = new THREE.MeshBasicMaterial({
        color: 0xb83412,
        transparent: true,
        opacity: 0.78,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const magmaRing = new THREE.Mesh(new THREE.RingGeometry(r - 5.5, r - 2.2, 8), magmaMat);
      magmaRing.rotation.x = -Math.PI / 2;
      magmaRing.position.set(0, 0.068, -4);
      magmaRing.renderOrder = 1;
      group.add(magmaRing);
      for (let fi = 0; fi < 8; fi++) {
        const fa = (fi / 8) * Math.PI * 2;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(1.8, 14, 5), ironMat);
        spire.position.set(Math.cos(fa) * (r - 1.2), 7, Math.sin(fa) * (r - 1.2) - 4);
        group.add(spire);
        addBrazier(Math.cos(fa) * (r - 6.8), Math.sin(fa) * (r - 6.8) - 4, true);
      }
    } else if (rid === 'weeping_forest') {
      const isCistern = zone.id === 'sanctum';
      const mireMat = new THREE.MeshStandardMaterial({
        color: isCistern ? 0x163822 : 0x0f3b38,
        emissive: isCistern ? 0x0f2d14 : 0x062420,
        emissiveIntensity: 0.16,
        roughness: 0.45,
        metalness: 0.28,
        transparent: true,
        opacity: 0.78,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const lagoon = new THREE.Mesh(new THREE.RingGeometry(11.5, r + 0.5, 28), mireMat);
      lagoon.rotation.x = -Math.PI / 2;
      lagoon.position.set(0, 0.024, -8);
      lagoon.renderOrder = 1;
      group.add(lagoon);
      const vineMat = new THREE.MeshStandardMaterial({ color: isCistern ? 0x243e22 : 0x1e4a38, emissive: 0x081e15, roughness: 0.88 });
      for (let vi = 0; vi < 12; vi++) {
        const va = (vi / 12) * Math.PI * 2;
        if (Math.sin(va) > 0.72 || (zone.northDoor && Math.sin(va) < -0.72)) continue;
        const vine = new THREE.Mesh(
          new THREE.TubeGeometry(new THREE.CatmullRomCurve3([
            new THREE.Vector3(Math.cos(va) * (r + 1), 22, Math.sin(va) * (r + 1)),
            new THREE.Vector3(Math.cos(va) * (r - 3.5), 11, Math.sin(va) * (r - 3.5)),
            new THREE.Vector3(Math.cos(va) * (r - 1.5), 0, Math.sin(va) * (r - 1.5)),
          ]), 12, 0.65, 6, false),
          vineMat,
        );
        group.add(vine);
      }
      if (isCistern) {
        // Vyra's Sunken Plague Cistern: bubbling spore vats & glowing plague alchemist orbs
        const vatOrbMat = new THREE.MeshBasicMaterial({ color: 0x7be04a, toneMapped: false });
        for (let ci = 0; ci < 8; ci++) {
          const ca = (ci / 8) * Math.PI * 2 + 0.2;
          if (Math.sin(ca) > 0.75) continue;
          const cx = Math.cos(ca) * (r - 8.5);
          const cz = Math.sin(ca) * (r - 8.5);
          const vat = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.85, 2.1, 10), stoneMat);
          vat.position.set(cx, 1.05, cz);
          const vatOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), vatOrbMat);
          vatOrb.position.set(cx, 2.55, cz);
          group.add(vat, vatOrb);
          animatedProps.push({ obj: vatOrb, kind: 'bob', phase: ci * 0.9, baseY: 2.55, amp: 0.26 });
        }
      }
    } else if (rid === 'crimson_marches') {
      // Volcanic Iron Forge Colosseum with molten rivers & chained anvil monoliths
      const lavaMat = new THREE.MeshBasicMaterial({
        color: 0xb82e10,
        transparent: true,
        opacity: 0.78,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      for (let ci = -1; ci <= 1; ci += 2) {
        const river = new THREE.Mesh(new THREE.PlaneGeometry(3.8, r * 2.1), lavaMat);
        river.rotation.x = -Math.PI / 2;
        river.position.set(ci * (r - 8.5), 0.062, -4);
        river.renderOrder = 1;
        group.add(river);
      }
      for (let ai = 0; ai < 6; ai++) {
        const aa = (ai / 6) * Math.PI * 2;
        const anvil = new THREE.Mesh(new THREE.BoxGeometry(3.2, 12.5, 3.2), ironMat);
        anvil.position.set(Math.cos(aa) * (r - 3.0), 6.25, Math.sin(aa) * (r - 3.0));
        group.add(anvil);
      }
    } else if (rid === 'hollow_dominion') {
      // Gilded Treasury Vault with muted burnished brass floor inlays & bullion pillars
      const goldMat = new THREE.MeshStandardMaterial({
        color: 0xa67f32,
        metalness: 0.64,
        roughness: 0.48,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const goldFloor = new THREE.Mesh(new THREE.PlaneGeometry(r * 1.4, r * 1.8), goldMat);
      goldFloor.rotation.x = -Math.PI / 2;
      goldFloor.position.set(0, 0.026, -4);
      goldFloor.renderOrder = 1;
      group.add(goldFloor);
      for (let gz = -22; gz <= 22; gz += 11) {
        [-1, 1].forEach((side) => {
          const bullion = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.45, 22, 8), goldMat);
          bullion.position.set(side * (r - 4.5), 11, gz);
          group.add(bullion);
        });
      }
    } else if (rid === 'pale_kingdom') {
      const isEntropyCathedral = zone.id === 'sanctum';
      // Cruciform weathered alabaster/limestone terrace (zero glare!)
      const whiteMarbleA = new THREE.MeshStandardMaterial({
        color: isEntropyCathedral ? 0x625c56 : 0x7c766d,
        roughness: 0.84,
        metalness: 0.06,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      });
      const whiteMarbleB = whiteMarbleA.clone();
      whiteMarbleB.polygonOffsetFactor = -2;
      const crossA = new THREE.Mesh(new THREE.PlaneGeometry(14, r * 2.5), whiteMarbleA);
      crossA.rotation.x = -Math.PI / 2;
      crossA.position.set(0, 0.032, -4);
      const crossB = new THREE.Mesh(new THREE.PlaneGeometry(r * 2.3, 14), whiteMarbleB);
      crossB.rotation.x = -Math.PI / 2;
      crossB.position.set(0, 0.042, -4);
      crossA.renderOrder = 1;
      crossB.renderOrder = 1;
      group.add(crossA, crossB);
      if (isEntropyCathedral) {
        // Morvath's Cathedral of Entropy: tilted salt-ash ruin obelisks & amber bell embers
        const bellOrbMat = new THREE.MeshBasicMaterial({ color: 0xc29e58, toneMapped: false });
        for (let hi = 0; hi < 8; hi++) {
          const ha = (hi / 8) * Math.PI * 2;
          if (Math.sin(ha) > 0.72) continue;
          const ox = Math.cos(ha) * (r - 5.2);
          const oz = Math.sin(ha) * (r - 5.2);
          const ruinObelisk = new THREE.Mesh(new THREE.BoxGeometry(1.8, 12.5 + (hi % 2) * 3.5, 1.8), stoneMat);
          ruinObelisk.position.set(ox, 6.0, oz);
          ruinObelisk.rotation.set((hi % 2 === 0 ? 1 : -1) * 0.08, ha, (hi % 3 - 1) * 0.07);
          const bellOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), bellOrbMat);
          bellOrb.position.set(ox * 0.88, 3.2, oz * 0.88);
          group.add(ruinObelisk, bellOrb);
          animatedProps.push({ obj: bellOrb, kind: 'bob', phase: hi * 0.7, baseY: 3.2, amp: 0.25 });
        }
      } else {
        for (let hi = 0; hi < 8; hi++) {
          const ha = (hi / 8) * Math.PI * 2;
          const haloPillar = new THREE.Mesh(new THREE.TorusGeometry(1.8, 0.18, 6, 18), brassMat);
          haloPillar.position.set(Math.cos(ha) * (r - 5), 14, Math.sin(ha) * (r - 5) - 4);
          group.add(haloPillar);
        }
      }
    } else if (rid === 'obsidian_depths') {
      // Mirror-Crystal Cavern with towering violet geodes & floating glass monoliths
      const geoMat = new THREE.MeshStandardMaterial({ color: 0x7248c4, emissive: 0x3b1894, emissiveIntensity: 0.35, roughness: 0.32, metalness: 0.68 });
      for (let gi = 0; gi < 8; gi++) {
        const ga = (gi / 8) * Math.PI * 2;
        const geode = new THREE.Mesh(new THREE.OctahedronGeometry(2.4 + (gi % 2) * 1.1, 0), geoMat);
        geode.scale.set(0.65, 2.8, 0.65);
        geode.position.set(Math.cos(ga) * (r - 4.2), 6.2 + (gi % 3) * 1.5, Math.sin(ga) * (r - 4.2) - 4);
        group.add(geode);
      }
    } else if (rid === 'imperial_citadel') {
      // Grand Imperial Cathedral Basilica with crimson carpet & twin gilded statue colonnades
      const impGold = new THREE.MeshStandardMaterial({ color: 0xa6843c, metalness: 0.64, roughness: 0.44 });
      const sideAisleL = new THREE.Mesh(new THREE.BoxGeometry(2.4, 24, r * 2.2), ironMat);
      sideAisleL.position.set(-(r - 1.5), 12, -4);
      const sideAisleR = new THREE.Mesh(new THREE.BoxGeometry(2.4, 24, r * 2.2), ironMat);
      sideAisleR.position.set(r - 1.5, 12, -4);
      const crownRing = new THREE.Mesh(new THREE.TorusGeometry(r * 0.62, 0.55, 8, 36), impGold);
      crownRing.rotation.x = Math.PI / 2;
      crownRing.position.set(0, 22, -8);
      group.add(sideAisleL, sideAisleR, crownRing);
    }

    // Sovereign 7-point runic seal floor centered deep ahead of the player walk-up
    const runic = new THREE.Mesh(
      new THREE.PlaneGeometry(34, 34),
      new THREE.MeshBasicMaterial({
        map: createRunicCircleTexture(hex),
        transparent: true,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    runic.rotation.x = -Math.PI / 2;
    runic.position.set(0, 0.145, sealZ);
    runic.renderOrder = 3;
    group.add(runic);

    // Kingdom-specific perimeter walls/balustrades matched to each boss room's unique floor shape (no clipped circle!)
    const wallRoseTex = createStainedGlassTexture(accentHexStr);
    const lancetMat = new THREE.MeshBasicMaterial({
      map: wallRoseTex,
      transparent: true,
      opacity: 0.54,
      side: THREE.DoubleSide,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const addWallSegment = (
      x1: number,
      z1: number,
      x2: number,
      z2: number,
      wallH: number,
      mat: THREE.Material,
      withLancet = true,
      openFence = false,
    ) => {
      const midX = (x1 + x2) / 2;
      const midZ = (z1 + z2) / 2;
      if (midZ > r * 0.7 && Math.abs(midX) < 12) return; // Keep southern Great Door entry open
      if (zone.northDoor && midZ < -r * 0.7 && Math.abs(midX) < 12) return; // Keep northern twin-boss exit clear
      const len = Math.hypot(x2 - x1, z2 - z1);
      const ang = Math.atan2(x2 - x1, z2 - z1);
      const wall = new THREE.Mesh(
        new THREE.BoxGeometry(openFence ? 0.9 : 1.5, openFence ? 3.2 : wallH, len + 0.8),
        mat,
      );
      wall.position.set(midX, openFence ? 1.6 : wallH / 2, midZ);
      wall.rotation.y = ang;
      wall.receiveShadow = true;
      group.add(wall);
      const col = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.35, openFence ? 6.5 : wallH + 2.4, 8), mat);
      col.position.set(x1, (openFence ? 6.5 : wallH + 2.4) / 2, z1);
      col.castShadow = true;
      group.add(col);
      if (withLancet && !openFence && len > 10) {
        const inward = Math.max(0.01, Math.hypot(midX, midZ));
        const nx = -midX / inward;
        const nz = -midZ / inward;
        const lancet = new THREE.Mesh(new THREE.PlaneGeometry(3.4, Math.min(8.5, wallH * 0.52)), lancetMat);
        lancet.position.set(midX + nx * 0.84, wallH * 0.55, midZ + nz * 0.84);
        lancet.rotation.y = Math.atan2(nx, nz);
        group.add(lancet);
      }
      if (Math.hypot(midX, midZ) > 10) addBrazier(midX * 0.86, midZ * 0.86, false);
    };

    if (rid === 'hollow_dominion') {
      // Rectangular Gilded Treasury Vault walls
      const goldWallMat = new THREE.MeshStandardMaterial({ color: 0x3b2f1c, roughness: 0.42, metalness: 0.65 });
      const wx = r * 0.94;
      const wz = r * 1.12;
      addWallSegment(-wx, -wz, wx, -wz, 21, goldWallMat);
      addWallSegment(wx, -wz, wx, wz, 21, goldWallMat);
      addWallSegment(wx, wz, -wx, wz, 21, goldWallMat);
      addWallSegment(-wx, wz, -wx, -wz, 21, goldWallMat);
    } else if (rid === 'imperial_citadel') {
      // Grand Rectangular Cathedral Nave with soaring stained-glass walls
      const wx = r * 0.88;
      const wz = r * 1.18;
      addWallSegment(-wx, -wz, wx, -wz, 25, stoneMat);
      addWallSegment(wx, -wz, wx, wz, 25, stoneMat);
      addWallSegment(wx, wz, -wx, wz, 25, stoneMat);
      addWallSegment(-wx, wz, -wx, -wz, 25, stoneMat);
    } else if (rid === 'crimson_marches') {
      // Hexagonal Iron Forge Colosseum bastion walls
      const sides = 6;
      const rad = r + 1.8;
      for (let i = 0; i < sides; i++) {
        const a1 = (i / sides) * Math.PI * 2;
        const a2 = ((i + 1) / sides) * Math.PI * 2;
        addWallSegment(Math.cos(a1) * rad, Math.sin(a1) * rad, Math.cos(a2) * rad, Math.sin(a2) * rad, 16, ironMat, false);
      }
    } else if (rid === 'ashen_throne') {
      // Octagonal Scorched Fortress Keep walls with jagged battlements
      const sides = 8;
      const rad = r + 1.6;
      for (let i = 0; i < sides; i++) {
        const a1 = (i / sides) * Math.PI * 2 + Math.PI / 8;
        const a2 = ((i + 1) / sides) * Math.PI * 2 + Math.PI / 8;
        addWallSegment(Math.cos(a1) * rad, Math.sin(a1) * rad, Math.cos(a2) * rad, Math.sin(a2) * rad, 19, stoneMat);
      }
    } else if (rid === 'obsidian_depths') {
      // Rotated Diamond Crystal Cavern perimeter walls
      const rad = r * 1.24;
      const pts: Array<[number, number]> = [[0, -rad], [rad, 0], [0, rad], [-rad, 0]];
      const crysWall = new THREE.MeshStandardMaterial({ color: 0x1a122e, roughness: 0.22, metalness: 0.72 });
      for (let i = 0; i < 4; i++) {
        const [x1, z1] = pts[i];
        const [x2, z2] = pts[(i + 1) % 4];
        addWallSegment(x1, z1, x2, z2, 22, crysWall, true);
      }
    } else if (rid === 'pale_kingdom') {
      // Open-air Weathered Alabaster Marble Balustrade (sky visible all around, zero glare!)
      const marbleMat = new THREE.MeshStandardMaterial({ color: 0x7e776e, roughness: 0.82, metalness: 0.06 });
      const wx = r * 1.16;
      const wz = r * 1.16;
      addWallSegment(-wx, -wz, wx, -wz, 4, marbleMat, false, true);
      addWallSegment(wx, -wz, wx, wz, 4, marbleMat, false, true);
      addWallSegment(wx, wz, -wx, wz, 4, marbleMat, false, true);
      addWallSegment(-wx, wz, -wx, -wz, 4, marbleMat, false, true);
    } else {
      // weeping_forest: Open gnarled living-tree perimeter columns & thorny low hedges
      const barkMat = new THREE.MeshStandardMaterial({ color: 0x26201a, roughness: 0.94 });
      const count = 12;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        if (Math.sin(a) > 0.78) continue;
        if (zone.northDoor && Math.sin(a) < -0.74) continue;
        const tree = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.8, 22, 8), barkMat);
        tree.position.set(Math.cos(a) * (r + 1.4), 11, Math.sin(a) * (r + 1.4));
        tree.castShadow = true;
        group.add(tree);
        if (i % 2 === 0) addBrazier(Math.cos(a) * (r - 2.6), Math.sin(a) * (r - 2.6), i % 4 === 0);
      }
    }

    // Grand crimson-and-gold velvet carpet approach from southern Great Doors to the Throne Dais
    const sanctumCarpet = new THREE.Mesh(new THREE.PlaneGeometry(6.2, r * 1.84), carpetMat);
    sanctumCarpet.rotation.x = -Math.PI / 2;
    sanctumCarpet.position.set(0, 0.092, 1.0);
    sanctumCarpet.renderOrder = 2;
    sanctumCarpet.receiveShadow = true;
    group.add(sanctumCarpet);

    // Processional avenue of braziers, candelabras, and tall tattered banners framing the long walk to the Throne
    for (let az = 32; az >= -24; az -= 11) {
      [-1, 1].forEach((side) => {
        if (Math.abs(az + 10) > 4) {
          addBrazier(side * 6.8, az, az === 10 || az === -23);
        }
        addCandelabra(side * 4.8, az - 4.5);
        const banCol = new THREE.Mesh(
          new THREE.LatheGeometry([
            new THREE.Vector2(0.58, 0),
            new THREE.Vector2(0.42, 0.8),
            new THREE.Vector2(0.32, 8.8),
            new THREE.Vector2(0.52, 9.4),
          ], 8),
          stoneMat,
        );
        banCol.position.set(side * 12.2, 0, az);
        banCol.castShadow = true;
        group.add(banCol);
        const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 5.4), bannerMat);
        ban.position.set(side * 11.45, 5.4, az);
        ban.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        group.add(ban);
      });
    }

    // Six monumental carved guardian statues framing the outer sanctum ring & boss aisle
    addGuardianStatue(-17.5, 22, Math.PI * 0.65, 1.38);
    addGuardianStatue(17.5, 22, -Math.PI * 0.65, 1.38);
    addGuardianStatue(-21.5, 0, Math.PI * 0.5, 1.48);
    addGuardianStatue(21.5, 0, -Math.PI * 0.5, 1.48);
    addGuardianStatue(-18.5, -21, Math.PI * 0.3, 1.52);
    addGuardianStatue(18.5, -21, -Math.PI * 0.3, 1.52);

    // Monumental stained-glass rose window gleaming softly behind the throne arch
    const roseTex = createStainedGlassTexture(accentHexStr);
    const roseWindow = new THREE.Mesh(
      new THREE.CircleGeometry(8.8, 44),
      new THREE.MeshBasicMaterial({
        map: roseTex,
        transparent: true,
        opacity: 0.66,
        side: THREE.DoubleSide,
      }),
    );
    if (zone.northDoor) {
      roseWindow.position.set(r + 3.8, 14.5, 0);
      roseWindow.rotation.y = -Math.PI / 2;
    } else {
      roseWindow.position.set(0, 14.5, -(r + 3.8));
    }
    group.add(roseWindow);

    // Throne Dais (placed on East flank when northDoor exists so the north exit remains clear)
    const dais = new THREE.Group();
    const arch = createPointedGothicArch(13.5, 21.0, 0.92, stoneMat);
    arch.position.set(0, 0, -2.2);
    const throneBack = new THREE.Mesh(
      new THREE.ExtrudeGeometry(
        new THREE.Shape([
          new THREE.Vector2(-1.6, 0),
          new THREE.Vector2(1.6, 0),
          new THREE.Vector2(1.25, 5.2),
          new THREE.Vector2(0, 7.2),
          new THREE.Vector2(-1.25, 5.2),
        ]),
        { depth: 0.55, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.08 },
      ),
      ironMat,
    );
    throneBack.position.set(0, 1.2, -1.5);
    const throneSeat = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.95, 1.8), brassMat);
    throneSeat.position.set(0, 1.58, -0.75);
    const step = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.8, 1.1, 10), stoneMat);
    step.position.y = 0.55;
    const step2 = new THREE.Mesh(new THREE.CylinderGeometry(9.0, 10.2, 0.5, 10), stoneMat);
    step2.position.y = 0.25;
    dais.add(arch, throneBack, throneSeat, step, step2);
    addCandelabra(-5.6, -(r - 1.2));
    addCandelabra(5.6, -(r - 1.2));
    for (let b = 0; b < Math.min(conqueredCount + 2, 4); b++) {
      const side = b % 2 === 0 ? -1 : 1;
      const dist = 8.4 + Math.floor(b / 2) * 4.4;
      const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 6.4), bannerMat);
      ban.position.set(side * dist, 5.8, -1.8);
      dais.add(ban);
    }
    if (zone.northDoor) {
      dais.position.set(r + 1.6, 0, 0);
      dais.rotation.y = -Math.PI / 2;
    } else {
      dais.position.set(0, 0, -(r + 1.6));
    }
    group.add(dais);

    // Colossal flanking iron anchor chains tethering the throne arch to the outer columns
    [-1, 1].forEach((side) => {
      const anchor = createLinkedChain([
        new THREE.Vector3(side * 6.8, 17.5, -(r + 3.2)),
        new THREE.Vector3(side * 14.5, 9.6, -(r - 3.5)),
        new THREE.Vector3(side * 20.6, 1.6, -(r - 12.2)),
      ], 28, 0.42, 0.1, ironMat);
      group.add(anchor);

      // Ornate gilded altar tables with chalices & reliquary caskets flanking the throne
      const altar = new THREE.Group();
      const top = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.26, 1.45), stoneMat);
      top.position.y = 1.28;
      const base = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.18, 1.05), stoneMat);
      base.position.y = 0.59;
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.26, 1.52), bannerMat);
      cloth.position.y = 0.66;
      const chalice = new THREE.Mesh(
        new THREE.LatheGeometry([
          new THREE.Vector2(0.16, 0),
          new THREE.Vector2(0.06, 0.16),
          new THREE.Vector2(0.22, 0.42),
          new THREE.Vector2(0.18, 0.46),
        ], 10),
        brassMat,
      );
      chalice.position.set(-0.7, 1.41, 0);
      const relicBox = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.42, 0.46), brassMat);
      relicBox.position.set(0.65, 1.59, 0);
      altar.add(base, top, cloth, chalice, relicBox);
      altar.position.set(side * 11.4, 0, -(r - 4.8));
      altar.rotation.y = side * -0.45;
      altar.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
      group.add(altar);

      // Grounded obsidian memorial obelisks & brass ritual urns flanking the throne edges (no floating air clutter)
      for (let m = 0; m < 2; m++) {
        const obelisk = new THREE.Group();
        const obBase = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.25, 0.85, 6), stoneMat);
        obBase.position.y = 0.42;
        const obSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.72, 5.4 + m * 1.4, 6), ironMat);
        obSpire.position.y = 3.55 + m * 0.7;
        obelisk.add(obBase, obSpire);
        obelisk.position.set(side * (16.5 + m * 8.5), 0, -(r - 6.5 - m * 8));
        obelisk.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
        group.add(obelisk);
      }
    });

    // Ring of flickering vigil candles surrounding the central ritual seal
    const candleGeo = new THREE.CylinderGeometry(0.048, 0.058, 0.42, 6);
    const waxMat = new THREE.MeshStandardMaterial({ color: 0xe6d8be, roughness: 0.9 });
    const candleInst = new THREE.InstancedMesh(candleGeo, waxMat, 36);
    const tipInst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.055, 0.16, 5), candleFlameMat, 36);
    const cd = new THREE.Object3D();
    for (let i = 0; i < 36; i++) {
      const a = (i / 36) * Math.PI * 2;
      if (Math.sin(a) > 0.84) {
        cd.scale.setScalar(0);
        cd.updateMatrix();
        candleInst.setMatrixAt(i, cd.matrix);
        tipInst.setMatrixAt(i, cd.matrix);
        continue;
      }
      const rad = 16.5 + (i % 3) * 1.1;
      const hScale = 0.7 + (i % 4) * 0.38;
      cd.position.set(Math.cos(a) * rad, 0.21 * hScale, sealZ + Math.sin(a) * rad);
      cd.scale.set(1, hScale, 1);
      cd.updateMatrix();
      candleInst.setMatrixAt(i, cd.matrix);
      cd.position.y = 0.42 * hScale + 0.07;
      cd.scale.setScalar(1);
      cd.updateMatrix();
      tipInst.setMatrixAt(i, cd.matrix);
    }
    candleInst.computeBoundingSphere();
    tipInst.computeBoundingSphere();
    group.add(candleInst, tipInst);

    // 7 BESPOKE DEMON KING BOSS ROOM ARCHITECTURES (calibrated emissive / roughness — only focal objects glow!)
    if (region.id === 'ashen_throne') {
      const ashMat = new THREE.MeshStandardMaterial({ color: 0x261a18, roughness: 0.92, metalness: 0.2 });
      const emberRing = new THREE.Mesh(
        new THREE.RingGeometry(r - 4.4, r - 3.6, 48),
        new THREE.MeshBasicMaterial({ color: 0xc84418, transparent: true, opacity: 0.55, side: THREE.DoubleSide }),
      );
      emberRing.rotation.x = -Math.PI / 2;
      emberRing.position.set(0, 0.074, 0);
      emberRing.renderOrder = 1;
      group.add(emberRing);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.35;
        if (Math.sin(a) > 0.72) continue;
        const spire = new THREE.Mesh(new THREE.ConeGeometry(1.8 + (i % 2) * 0.6, 13.5 + (i % 3) * 3.5, 5), ashMat);
        spire.position.set(Math.cos(a) * (r - 1.2), 5.8, Math.sin(a) * (r - 1.2));
        spire.rotation.set((i % 2 === 0 ? 1 : -1) * 0.16, a, (i % 3 - 1) * 0.14);
        spire.castShadow = true;
        group.add(spire);
        const emberCore = new THREE.Mesh(
          new THREE.CylinderGeometry(0.18, 0.42, 4.5, 6),
          new THREE.MeshBasicMaterial({ color: 0xe64e1c, transparent: true, opacity: 0.78 }),
        );
        emberCore.position.set(Math.cos(a) * (r - 2.4), 2.2, Math.sin(a) * (r - 2.4));
        group.add(emberCore);
      }
    } else if (region.id === 'weeping_forest') {
      // Flooded Lantern Hollow: shallow muted teal water pool + arching gnarled trees + glowing focal lanterns
      const poolMat = new THREE.MeshStandardMaterial({
        color: 0x0c242a,
        emissive: 0x0a282d,
        emissiveIntensity: 0.2,
        roughness: 0.42,
        metalness: 0.32,
        transparent: true,
        opacity: 0.7,
      });
      const poolRing = new THREE.Mesh(new THREE.RingGeometry(11.5, r - 0.8, 48), poolMat);
      poolRing.rotation.x = -Math.PI / 2;
      poolRing.position.set(0, 0.03, 0);
      poolRing.renderOrder = 1;
      group.add(poolRing);

      const barkMat = new THREE.MeshStandardMaterial({ color: 0x1f1916, roughness: 0.96 });
      const lanternGlowMat = new THREE.MeshBasicMaterial({ color: 0x62f2cf, toneMapped: false });
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + 0.18;
        if (Math.sin(a) > 0.72 || (zone.northDoor && Math.sin(a) < -0.72)) continue;
        const tx = Math.cos(a) * (r - 2.4);
        const tz = Math.sin(a) * (r - 2.4);
        const treeG = new THREE.Group();
        treeG.position.set(tx, 0, tz);
        treeG.rotation.y = -a + Math.PI;
        const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.92, 11.5, 7), barkMat);
        trunk.position.set(0, 5.4, 0.6);
        trunk.rotation.x = 0.24;
        trunk.castShadow = true;
        const bough = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.4, 8.2, 6), barkMat);
        bough.position.set(0, 10.6, 4.2);
        bough.rotation.x = 1.18;
        treeG.add(trunk, bough);
        const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 2.2, 4), ironMat);
        cord.position.set(0, 8.8, 6.2);
        const lan = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), lanternGlowMat);
        lan.position.set(0, 7.55, 6.2);
        treeG.add(cord, lan);
        animatedProps.push({ obj: lan, kind: 'censer', phase: i * 1.1, baseRotX: 0 });
        group.add(treeG);
      }
    } else if (region.id === 'crimson_marches') {
      // Volcanic Iron Forge Colosseum: subdued lava moat (no bloom wash) + basalt spires
      const lavaMat = new THREE.MeshBasicMaterial({ color: 0xc42d10, transparent: true, opacity: 0.78 });
      const magmaMoat = new THREE.Mesh(new THREE.RingGeometry(r - 3.6, r + 1.8, 56), lavaMat);
      magmaMoat.rotation.x = -Math.PI / 2;
      magmaMoat.position.set(0, 0.036, 0);
      magmaMoat.renderOrder = 1;
      group.add(magmaMoat);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const vein = new THREE.Mesh(new THREE.PlaneGeometry(0.85, r - 6.5), lavaMat);
        vein.rotation.x = -Math.PI / 2;
        vein.rotation.z = -a;
        vein.position.set(Math.cos(a) * (r * 0.48), 0.052, Math.sin(a) * (r * 0.48));
        vein.renderOrder = 1;
        group.add(vein);
      }
      const basaltMat = new THREE.MeshStandardMaterial({ color: 0x1a1314, roughness: 0.88, metalness: 0.25 });
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + 0.1;
        if (Math.sin(a) > 0.72) continue;
        const rock = new THREE.Mesh(new THREE.ConeGeometry(1.5, 9.5 + (i % 3) * 3.8, 6), basaltMat);
        rock.position.set(Math.cos(a) * (r - 1.4), 4.2, Math.sin(a) * (r - 1.4));
        rock.rotation.set((i % 2 === 0 ? 1 : -1) * 0.22, a, 0.16);
        rock.castShadow = true;
        group.add(rock);
      }
    } else if (region.id === 'hollow_dominion' || region.id === 'kingdom_of_greed') {
      // Gilded Vault of Chains / Gold Catacombs: burnished gold beams + coin hoards
      const vaultGoldMat = new THREE.MeshStandardMaterial({ color: region.id === 'kingdom_of_greed' ? 0xc8992e : 0x9c7828, roughness: 0.38, metalness: 0.72, emissive: 0x332004, emissiveIntensity: region.id === 'kingdom_of_greed' ? 0.22 : 0.14 });
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const x1 = Math.cos(a) * (r - 0.5);
        const z1 = Math.sin(a) * (r - 0.5);
        const x2 = Math.cos(a + Math.PI * 0.78) * (r - 0.5);
        const z2 = Math.sin(a + Math.PI * 0.78) * (r - 0.5);
        const cx = (x1 + x2) / 2;
        const cz = (z1 + z2) / 2;
        const dist = Math.hypot(x2 - x1, z2 - z1);
        const chainBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, dist, 6), vaultGoldMat);
        chainBeam.position.set(cx, 12.6 + (i % 2) * 2.2, cz);
        chainBeam.rotation.z = Math.PI / 2;
        chainBeam.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
        group.add(chainBeam);
      }
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.25;
        if (Math.sin(a) > 0.72) continue;
        const pile = new THREE.Mesh(new THREE.ConeGeometry(2.6 + (i % 2) * 0.9, 1.8 + (i % 3) * 0.65, 10), vaultGoldMat);
        pile.position.set(Math.cos(a) * (r - 4.8), 0.85, Math.sin(a) * (r - 4.8));
        pile.castShadow = true;
        pile.receiveShadow = true;
        group.add(pile);
      }
    } else if (region.id === 'pale_kingdom') {
      // Weathered pale limestone columns & burnished halos (zero blinding white surfaces!)
      const marbleMat = new THREE.MeshStandardMaterial({ color: 0x7e776e, roughness: 0.82, metalness: 0.05 });
      const haloGoldMat = new THREE.MeshBasicMaterial({ color: 0x9a7b42 });
      const sanctRing = new THREE.Mesh(
        new THREE.RingGeometry(13.5, 14.3, 64),
        new THREE.MeshBasicMaterial({ color: 0xa89262, transparent: true, opacity: 0.28, side: THREE.DoubleSide }),
      );
      sanctRing.rotation.x = -Math.PI / 2;
      sanctRing.position.set(0, 0.15, sealZ);
      sanctRing.renderOrder = 3;
      group.add(sanctRing);
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2;
        if (Math.sin(a) > 0.75 || (zone.northDoor && Math.sin(a) < -0.75)) continue;
        const mx = Math.cos(a) * (r - 3.6);
        const mz = Math.sin(a) * (r - 3.6);
        const pCol = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.82, 16.5, 12), marbleMat);
        pCol.position.set(mx, 8.25, mz);
        pCol.castShadow = true;
        group.add(pCol);
        const pHalo = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.09, 6, 20), haloGoldMat);
        pHalo.position.set(mx, 14.6, mz);
        pHalo.rotation.x = Math.PI * 0.5;
        group.add(pHalo);
        animatedProps.push({ obj: pHalo, kind: 'orb', phase: i * 0.8, baseY: 14.6 });
      }
      const rayMat = new THREE.MeshBasicMaterial({ color: 0xbaa882, transparent: true, opacity: 0.024, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending });
      for (let s = 0; s < 3; s++) {
        const ray = new THREE.Mesh(new THREE.ConeGeometry(4.6, 26, 12, 1, true), rayMat);
        ray.position.set((s - 1) * 9.5, 13.0, sealZ + (s === 1 ? -4 : 2));
        ray.rotation.z = (s - 1) * 0.18;
        group.add(ray);
      }
    } else if (region.id === 'obsidian_depths') {
      // Shattered Mirror Sanctum: angled obsidian mirrors + small glowing violet focal prisms
      const mirrorMat = new THREE.MeshStandardMaterial({ color: 0x161224, roughness: 0.28, metalness: 0.72, emissive: 0x200d38, emissiveIntensity: 0.22 });
      const prismMat = new THREE.MeshBasicMaterial({ color: 0xc26eff, toneMapped: false });
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2 + 0.15;
        if (Math.sin(a) > 0.72) continue;
        const mirror = new THREE.Mesh(new THREE.BoxGeometry(3.2, 8.6 + (i % 3) * 2.2, 0.36), mirrorMat);
        const mBaseY = 5.4 + (i % 2) * 2.4;
        mirror.position.set(Math.cos(a) * (r - 3.0), mBaseY, Math.sin(a) * (r - 3.0));
        mirror.rotation.set(0.18, -a + Math.PI / 2, (i % 2 === 0 ? 1 : -1) * 0.14);
        group.add(mirror);
        animatedProps.push({ obj: mirror, kind: 'orb', phase: i * 0.9, baseY: mBaseY });

        const prism = new THREE.Mesh(new THREE.OctahedronGeometry(0.68, 0), prismMat);
        const pBaseY = 10.6 + (i % 2) * 1.8;
        prism.position.set(Math.cos(a + 0.18) * (r - 6.2), pBaseY, Math.sin(a + 0.18) * (r - 6.2));
        group.add(prism);
        animatedProps.push({ obj: prism, kind: 'orb', phase: i * 1.3 + 1.0, baseY: pBaseY });
      }
    } else if (region.id === 'imperial_citadel') {
      // Grand Imperial Eclipse Court: restrained corona + small glowing chandelier orbs
      const eclipseGroup = new THREE.Group();
      eclipseGroup.position.set(0, 14.5, -r + 3.2);
      const darkDisk = new THREE.Mesh(
        new THREE.CircleGeometry(7.2, 48),
        new THREE.MeshBasicMaterial({ color: 0x050208, side: THREE.DoubleSide }),
      );
      const coronaOuter = new THREE.Mesh(
        new THREE.TorusGeometry(7.6, 0.36, 10, 56),
        new THREE.MeshBasicMaterial({ color: 0xd18a2a }),
      );
      const coronaCrimson = new THREE.Mesh(
        new THREE.TorusGeometry(8.5, 0.18, 8, 56),
        new THREE.MeshBasicMaterial({ color: 0xc2223a }),
      );
      eclipseGroup.add(darkDisk, coronaOuter, coronaCrimson);
      group.add(eclipseGroup);

      [-10.5, 10.5].forEach((cx, idx) => {
        const chan = new THREE.Group();
        chan.position.set(cx, 13.8, -6.5);
        const dropChain = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 8.0, 6), brassMat);
        dropChain.position.y = 4.0;
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.14, 8, 24), brassMat);
        hoop.rotation.x = Math.PI / 2;
        chan.add(dropChain, hoop);
        for (let f = 0; f < 8; f++) {
          const fa = (f / 8) * Math.PI * 2;
          const orb = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.24, 0),
            new THREE.MeshBasicMaterial({ color: idx === 0 ? 0xffbb55 : 0xff5a38, toneMapped: false }),
          );
          orb.position.set(Math.cos(fa) * 2.6, 0.42, Math.sin(fa) * 2.6);
          chan.add(orb);
        }
        group.add(chan);
      });
    }

    // Fallen knight sword memorials plunged cleanly into the outer sanctum flagstones
    for (let si = 0; si < 14; si++) {
      const a = (si / 14) * Math.PI * 2 + 0.2;
      if (Math.sin(a) > 0.76 || (zone.northDoor && Math.sin(a) < -0.76)) continue;
      const sr = 23.5 + (si % 3) * 2.8;
      const sx = Math.cos(a) * sr;
      const sz = Math.sin(a) * sr;
      const swGroup = new THREE.Group();
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.038), ironMat);
      blade.position.y = 0.96;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.09, 0.1), brassMat);
      guard.position.y = 1.88;
      const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.044, 0.46, 6), oakMat);
      grip.position.y = 2.12;
      const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), brassMat);
      pommel.position.y = 2.38;
      swGroup.add(blade, guard, grip, pommel);
      swGroup.position.set(sx, 0, sz);
      swGroup.rotation.set((si % 3 - 1) * 0.16, -a, (si % 2 === 0 ? 1 : -1) * 0.18);
      group.add(swGroup);
    }

    // Grounded carved stone reliquary urns framing the outer ring
    const urnGeo = new THREE.LatheGeometry([
      new THREE.Vector2(0.04, 0),
      new THREE.Vector2(0.62, 0.08),
      new THREE.Vector2(0.38, 0.42),
      new THREE.Vector2(0.76, 1.05),
      new THREE.Vector2(0.46, 1.55),
      new THREE.Vector2(0.62, 1.72),
    ], 10);
    const urnInst = new THREE.InstancedMesh(urnGeo, stoneMat, 12);
    const ud = new THREE.Object3D();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.12;
      if (Math.sin(a) > 0.72 || (zone.northDoor && Math.sin(a) < -0.72)) {
        ud.scale.setScalar(0);
      } else {
        ud.position.set(Math.cos(a) * (r - 5.2), 0, Math.sin(a) * (r - 5.2));
        ud.scale.setScalar(0.95 + (i % 3) * 0.16);
      }
      ud.updateMatrix();
      urnInst.setMatrixAt(i, ud.matrix);
    }
    urnInst.computeBoundingSphere();
    group.add(urnInst);
  } else {
    // Match terrain skirt material directly to kingdom biome (mud/volcanic/frost/gold/obsidian/ash)
    const skirtColor =
      rid === 'weeping_forest'
        ? 0x241d15
        : rid === 'crimson_marches'
        ? 0x241310
        : rid === 'pale_kingdom'
        ? 0x3b4856
        : rid === 'kingdom_of_greed'
        ? 0x3a2b14
        : rid === 'obsidian_depths'
        ? 0x110c1c
        : rid === 'hollow_dominion'
        ? 0x24201b
        : 0x18131d;
    const skirtMat = new THREE.MeshStandardMaterial({
      color: skirtColor,
      map: wallTex.map,
      bumpMap: wallTex.bumpMap,
      bumpScale: 0.14,
      roughness: rid === 'weeping_forest' ? 0.92 : 0.94,
      metalness: rid === 'kingdom_of_greed' ? 0.22 : rid === 'obsidian_depths' ? 0.28 : 0.06,
    });
    if (isSegZone && segs) {
      // Per-segment displaced terrain decks + biome-matched skirts seated STRICTLY BELOW min terrain Y so no box pokes through slopes!
      for (const seg of segs) {
        const sMidX = (seg.xMin + seg.xMax) * 0.5;
        const sMidZ = (seg.zMin + seg.zMax) * 0.5;
        const sW = seg.xMax - seg.xMin + 0.7;
        const sD = seg.zMax - seg.zMin + 0.7;
        const nx = Math.max(12, Math.round(sW / 1.8));
        const nz = Math.max(12, Math.round(sD / 1.8));
        const segGeo = new THREE.PlaneGeometry(sW, sD, nx, nz);
        segGeo.rotateX(-Math.PI / 2);
        const sPos = segGeo.attributes.position;
        const sUv = segGeo.attributes.uv;
        let minY = Infinity;
        for (let vi = 0; vi < sPos.count; vi++) {
          const wx = sPos.getX(vi) + sMidX;
          const wz = sPos.getZ(vi) + sMidZ;
          const wy = sampleTerrainBaseY(zone, wx, wz);
          sPos.setY(vi, wy);
          sUv.setXY(vi, wx / 7.5, wz / 7.5);
          if (wy < minY) minY = wy;
        }
        if (!Number.isFinite(minY)) minY = 0;
        segGeo.computeVertexNormals();
        const segMesh = new THREE.Mesh(segGeo, floorMat);
        segMesh.position.set(sMidX, 0, sMidZ);
        segMesh.receiveShadow = true;
        group.add(segMesh);

        const skirtH = 5.4;
        const segSkirt = new THREE.Mesh(new THREE.BoxGeometry(sW + 0.12, skirtH, sD + 0.12), skirtMat);
        segSkirt.position.set(sMidX, minY - skirtH * 0.5 - 0.18, sMidZ);
        segSkirt.receiveShadow = true;
        group.add(segSkirt);
      }
    } else {
      // Displaced high-resolution sloped terrain mesh + deep foundation skirt seated below minY
      const widthSpan = zone.halfWidth * 2 + 4;
      const terrainGeo = new THREE.PlaneGeometry(widthSpan, len + 4, 56, 72);
      terrainGeo.rotateX(-Math.PI / 2);
      const pos = terrainGeo.attributes.position;
      let minY = Infinity;
      for (let vi = 0; vi < pos.count; vi++) {
        const vx = pos.getX(vi);
        const vz = pos.getZ(vi) + midZ;
        const vy = sampleTerrainBaseY(zone, vx, vz);
        pos.setY(vi, vy);
        if (vy < minY) minY = vy;
      }
      if (!Number.isFinite(minY)) minY = 0;
      terrainGeo.computeVertexNormals();
      const terrainMesh = new THREE.Mesh(terrainGeo, floorMat);
      terrainMesh.position.set(0, 0, midZ);
      terrainMesh.receiveShadow = true;
      group.add(terrainMesh);

      const skirtH = 5.2;
      const skirt = new THREE.Mesh(
        new THREE.BoxGeometry(widthSpan - 0.1, skirtH, len + 3.9),
        skirtMat,
      );
      skirt.position.set(0, minY - skirtH * 0.5 - 0.18, midZ);
      skirt.receiveShadow = true;
      group.add(skirt);

      // Sculpted side parapet walls & battlement piers
      [-1, 1].forEach((side) => {
        const curbBase = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.0, len + 3), stoneMat);
        curbBase.position.set(side * (zone.halfWidth + 0.7), 0.5, midZ);
        curbBase.castShadow = true;
        curbBase.receiveShadow = true;
        group.add(curbBase);
        const coping = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, len + 3, 4), stoneMat);
        coping.rotation.x = Math.PI / 2;
        coping.rotation.z = Math.PI / 4;
        coping.scale.set(1.2, 1, 0.45);
        coping.position.set(side * (zone.halfWidth + 0.7), 1.08, midZ);
        group.add(coping);
        const pierStep = zone.kind === 'bridge' ? 8.5 : 11.5;
        for (let mz = zone.zStart - 3; mz >= zone.zEnd + 3; mz -= pierStep) {
          const pier = new THREE.Mesh(
            new THREE.LatheGeometry([
              new THREE.Vector2(0.82, 0),
              new THREE.Vector2(0.66, 1.35),
              new THREE.Vector2(0.78, 1.7),
              new THREE.Vector2(0.08, 2.35),
            ], 8),
            stoneMat,
          );
          pier.position.set(side * (zone.halfWidth + 0.7), 0, mz);
          pier.castShadow = true;
          group.add(pier);
        }
      });

      // End enclosure walls flanking the North and South passages (with solid AABB colliders + wider gate gaps)
      const buildEndWall = (wz: number, door?: ZoneDoorDef) => {
        if (!door) {
          const wall = new THREE.Mesh(new THREE.BoxGeometry(zone.halfWidth * 2 + 3.2, 8.2, 1.6), stoneMat);
          wall.position.set(0, 4.1, wz);
          wall.castShadow = true;
          wall.receiveShadow = true;
          group.add(wall);
          addObstacle(0, wz, zone.halfWidth + 1.6, 0.85, 10.5);
        } else {
          const gapHalf = door.isBossGate ? 5.2 : 4.4;
          const dx = door.x;
          const leftSpan = dx - gapHalf - (-zone.halfWidth - 1.6);
          const rightSpan = zone.halfWidth + 1.6 - (dx + gapHalf);
          if (leftSpan > 0.6) {
            const lx = -zone.halfWidth - 1.6 + leftSpan * 0.5;
            const wingL = new THREE.Mesh(new THREE.BoxGeometry(leftSpan, 7.8, 1.5), stoneMat);
            wingL.position.set(lx, 3.9, wz);
            wingL.castShadow = true;
            wingL.receiveShadow = true;
            group.add(wingL);
            addObstacle(lx, wz, leftSpan * 0.5, 0.8, 10.5);
          }
          if (rightSpan > 0.6) {
            const rx = dx + gapHalf + rightSpan * 0.5;
            const wingR = new THREE.Mesh(new THREE.BoxGeometry(rightSpan, 7.8, 1.5), stoneMat);
            wingR.position.set(rx, 3.9, wz);
            wingR.castShadow = true;
            wingR.receiveShadow = true;
            group.add(wingR);
            addObstacle(rx, wz, rightSpan * 0.5, 0.8, 10.5);
          }
        }
      };
      buildEndWall(zone.zStart + 0.4, zone.southDoor);
      buildEndWall(zone.zEnd - 0.4, zone.northDoor);
    }

    if (zone.kind === 'forest') {
      const barkTex = createBarkTexture(maxAnisotropy);
      const barkMat = new THREE.MeshStandardMaterial({
        map: barkTex.map,
        bumpMap: barkTex.bumpMap,
        bumpScale: 0.18,
        roughnessMap: barkTex.roughnessMap,
        roughness: 0.95,
        metalness: 0.04,
      });
      const mossMat = new THREE.MeshStandardMaterial({ color: 0x203121, roughness: 0.96, metalness: 0.02 });
      const fernMat = new THREE.MeshStandardMaterial({ color: 0x2a442d, roughness: 0.9, side: THREE.DoubleSide });
      const boulderMat = new THREE.MeshStandardMaterial({
        color: 0x3a3c3e,
        map: wallTex.map,
        bumpMap: wallTex.bumpMap,
        bumpScale: 0.14,
        roughness: 0.94,
      });
      const lanternGlowMat = new THREE.MeshBasicMaterial({ color: region.brazierColor, toneMapped: false });

      if (isSegZone && segs) {
        // Segmented forest: place gnarled trees strictly along real inner borders clear of junctions & doors
        for (const seg of segs) {
          const segW = seg.xMax - seg.xMin;
          if (segW < 14) continue;
          for (let z = seg.zMax - 5; z >= seg.zMin + 5; z -= 8.5) {
            [-1, 1].forEach((side) => {
              const edgeProbeX = side < 0 ? seg.xMin - 1.5 : seg.xMax + 1.5;
              if (segs.some((o) => o !== seg && edgeProbeX >= o.xMin && edgeProbeX <= o.xMax && z >= o.zMin && z <= o.zMax)) return;
              const tx = (side < 0 ? seg.xMin + 2.5 : seg.xMax - 2.5) + Math.sin(z * 0.7 + side * 2) * 0.85;
              if (!isInsideSeg(tx, z, 1.8) || !isClearOfDoors(tx, z, 6.8)) return;
              const ty = sampleTerrainBaseY(zone, tx, z);
              const tree = new THREE.Group();
              const h = 9.5 + Math.abs(Math.cos(z * 0.43)) * 6.5;
              const trunkCurve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(0, 0, 0),
                new THREE.Vector3(side * -0.45, h * 0.35, 0.25),
                new THREE.Vector3(side * -1.2, h * 0.72, -0.3),
                new THREE.Vector3(side * -1.9, h, 0.1),
              ]);
              const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 12, 0.64, 8, false), barkMat);
              trunk.castShadow = true;
              tree.add(trunk);
              for (let rt = 0; rt < 4; rt++) {
                const ra = (rt / 4) * Math.PI * 2 + z * 0.3;
                const rCurve = new THREE.CatmullRomCurve3([
                  new THREE.Vector3(0, 0.85, 0),
                  new THREE.Vector3(Math.cos(ra) * 1.15, 0.32, Math.sin(ra) * 1.15),
                  new THREE.Vector3(Math.cos(ra) * 2.1, -0.05, Math.sin(ra) * 2.1),
                ]);
                tree.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 6, 0.16, 5, false), barkMat));
              }
              for (let b = 0; b < 3; b++) {
                const p = trunkCurve.getPoint(0.48 + b * 0.2);
                const branchCurve = new THREE.CatmullRomCurve3([
                  p,
                  new THREE.Vector3(p.x - side * (2.4 + b), p.y + 1.4, p.z + (b - 1) * 1.8),
                  new THREE.Vector3(p.x - side * (4.6 + b * 1.1), p.y + 0.5, p.z + (b - 1) * 2.6),
                ]);
                tree.add(new THREE.Mesh(new THREE.TubeGeometry(branchCurve, 7, 0.15, 5, false), barkMat));
              }
              const mound = new THREE.Mesh(new THREE.ConeGeometry(2.1, 0.8, 8), mossMat);
              mound.position.y = 0.24;
              tree.add(mound);
              tree.position.set(tx, ty, z);
              group.add(tree);
              addObstacle(tx, z, 1.0, 1.0, 10);
            });
          }
        }
      } else {
        for (let z = zone.zStart - 6; z >= zone.zEnd + 6; z -= 6.8) {
          [-1, 1].forEach((side) => {
            const jitterX = Math.sin(z * 0.7 + side * 2) * 1.8;
            const tx = side * (zone.halfWidth - 2.6) + jitterX;
            const tree = new THREE.Group();
            const h = 9.5 + Math.abs(Math.cos(z * 0.43)) * 7.0;
            const trunkCurve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(0, 0, 0),
              new THREE.Vector3(side * -0.45, h * 0.35, 0.25),
              new THREE.Vector3(side * -1.2, h * 0.72, -0.3),
              new THREE.Vector3(side * -1.9, h, 0.1),
            ]);
            const trunk = new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 12, 0.68, 8, false), barkMat);
            trunk.castShadow = true;
            tree.add(trunk);

            // Sprawling gnarled surface roots gripping the forest floor
            for (let rt = 0; rt < 4; rt++) {
              const ra = (rt / 4) * Math.PI * 2 + z * 0.3;
              const rCurve = new THREE.CatmullRomCurve3([
                new THREE.Vector3(0, 0.85, 0),
                new THREE.Vector3(Math.cos(ra) * 1.2, 0.32, Math.sin(ra) * 1.2),
                new THREE.Vector3(Math.cos(ra) * 2.4, -0.05, Math.sin(ra) * 2.4),
              ]);
              tree.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 6, 0.18, 5, false), barkMat));
            }

            for (let b = 0; b < 3; b++) {
              const p = trunkCurve.getPoint(0.48 + b * 0.2);
              const branchCurve = new THREE.CatmullRomCurve3([
                p,
                new THREE.Vector3(p.x - side * (2.6 + b), p.y + 1.4, p.z + (b - 1) * 1.9),
                new THREE.Vector3(p.x - side * (5.0 + b * 1.2), p.y + 0.5, p.z + (b - 1) * 2.8),
              ]);
              tree.add(new THREE.Mesh(new THREE.TubeGeometry(branchCurve, 7, 0.16, 5, false), barkMat));
              if (b === 1 && Math.abs(Math.round(z)) % 13 < 7) {
                const lPos = branchCurve.getPoint(0.65);
                const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), lanternGlowMat);
                lantern.position.set(lPos.x, lPos.y - 0.85, lPos.z);
                const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.85, 5), ironMat);
                chain.position.set(lPos.x, lPos.y - 0.42, lPos.z);
                tree.add(chain, lantern);
              }
            }
            const mound = new THREE.Mesh(new THREE.ConeGeometry(2.4, 0.85, 8), mossMat);
            mound.position.y = 0.26;
            tree.add(mound);
            tree.position.set(tx, 0, z);
            group.add(tree);
            addObstacle(tx, z, 1.05, 1.05, 10);
          });
        }
      }

      // Mossy roadside boulders & wild fern clusters (strictly inside walkable segment borders)
      const rockInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.95, 1), boulderMat, 22);
      const d = new THREE.Object3D();
      for (let i = 0; i < 22; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const seg = segs ? segs[i % segs.length] : null;
        const rz = seg
          ? THREE.MathUtils.lerp(seg.zMin + 4, seg.zMax - 4, ((i * 7) % 11) / 10)
          : THREE.MathUtils.lerp(zone.zStart - 6, zone.zEnd + 6, i / 21);
        const rx = seg
          ? (side < 0 ? seg.xMin + 2.4 + (i % 3) * 1.1 : seg.xMax - 2.4 - (i % 3) * 1.1)
          : side * (zone.halfWidth - 4.2 - (i % 3) * 1.4);
        if (isSegZone && (!isInsideSeg(rx, rz, 1.4) || !isClearOfDoors(rx, rz, 6.0))) {
          d.scale.setScalar(0);
        } else {
          d.position.set(rx, sampleTerrainBaseY(zone, rx, rz) + 0.22, rz);
          d.scale.set(0.8 + (i % 3) * 0.45, 0.55 + (i % 2) * 0.35, 0.85 + ((i + 1) % 3) * 0.35);
          d.rotation.set(i * 0.4, i * 1.1, i * 0.2);
        }
        d.updateMatrix();
        rockInst.setMatrixAt(i, d.matrix);
      }
      rockInst.castShadow = true;
      rockInst.receiveShadow = true;
      group.add(rockInst);

      const fernGeo = new THREE.PlaneGeometry(1.1, 0.72);
      const fernInst = new THREE.InstancedMesh(fernGeo, fernMat, 36);
      for (let i = 0; i < 36; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const seg = segs ? segs[i % segs.length] : null;
        const fz = seg
          ? THREE.MathUtils.lerp(seg.zMin + 3, seg.zMax - 3, ((i * 5) % 13) / 12)
          : THREE.MathUtils.lerp(zone.zStart - 5, zone.zEnd + 5, i / 35);
        const fx = seg
          ? (side < 0 ? seg.xMin + 2.0 + (i % 4) * 1.1 : seg.xMax - 2.0 - (i % 4) * 1.1)
          : side * (zone.halfWidth - 3.6 - (i % 4) * 1.3);
        if (isSegZone && (!isInsideSeg(fx, fz, 1.2) || !isClearOfDoors(fx, fz, 5.2))) {
          d.scale.setScalar(0);
        } else {
          d.position.set(fx, sampleTerrainBaseY(zone, fx, fz) + 0.28, fz);
          d.rotation.set(-0.28, (i * 1.7) % Math.PI, 0);
          d.scale.setScalar(0.85 + (i % 3) * 0.28);
        }
        d.updateMatrix();
        fernInst.setMatrixAt(i, d.matrix);
      }
      group.add(fernInst);

      // Outer dry stone wall only on non-segmented rectangular maps (turnWallGroup owns segmented perimeter walls)
      if (!isSegZone) {
        [-1, 1].forEach((side) => {
          const dryWall = new THREE.Mesh(new THREE.BoxGeometry(1.15, 2.15, len + 2), stoneMat);
          dryWall.position.set(side * (zone.halfWidth + 0.55), 1.08, midZ);
          dryWall.castShadow = true;
          dryWall.receiveShadow = true;
          group.add(dryWall);

          for (let rz = zone.zStart - 12; rz >= zone.zEnd + 12; rz -= 16) {
            const capPillar = new THREE.Mesh(new THREE.BoxGeometry(1.45, 3.3, 1.45), stoneMat);
            capPillar.position.set(side * (zone.halfWidth - 1.2), 1.65, rz);
            capPillar.castShadow = true;
            const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), lanternGlowMat);
            lantern.position.set(side * (zone.halfWidth - 1.2), 3.65, rz);
            group.add(capPillar, lantern);
          }

          const log = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.56, 5.4, 9), barkMat);
          log.rotation.z = Math.PI / 2;
          log.rotation.y = side * 0.42;
          log.position.set(side * (zone.halfWidth - 7.8), 0.38, side > 0 ? 16 : -18);
          log.castShadow = true;
          group.add(log);

          const shrinePost = new THREE.Group();
          const spBase = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.68, 0.5, 6), stoneMat);
          spBase.position.y = 0.25;
          const spCol = new THREE.Mesh(new THREE.BoxGeometry(0.55, 2.2, 0.55), stoneMat);
          spCol.position.y = 1.6;
          const spCap = new THREE.Mesh(new THREE.ConeGeometry(0.56, 0.8, 4), stoneMat);
          spCap.position.y = 3.1;
          const spLantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), lanternGlowMat);
          spLantern.position.set(0, 2.2, side * -0.34);
          shrinePost.add(spBase, spCol, spCap, spLantern);
          shrinePost.position.set(side * (zone.halfWidth - 6.6), 0, side > 0 ? -15 : 8);
          group.add(shrinePost);
        });
      }

      // Abandoned woodland campfire ring inside valid segment bounds
      const campX = isSegZone && segs ? (segs[0].xMax - 6.5) : zone.halfWidth - 9.2;
      const campZ = isSegZone && segs ? (segs[0].zMin + segs[0].zMax) * 0.5 : 18;
      if (!isSegZone || (isInsideSeg(campX, campZ, 2.2) && isClearOfDoors(campX, campZ, 6.5))) {
        const campY = sampleTerrainBaseY(zone, campX, campZ);
        for (let st = 0; st < 7; st++) {
          const a = (st / 7) * Math.PI * 2;
          const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.24, 0), boulderMat);
          stone.position.set(campX + Math.cos(a) * 0.85, campY + 0.14, campZ + Math.sin(a) * 0.85);
          group.add(stone);
        }
        const logA = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.25, 6), oakMat);
        logA.rotation.set(0, 0.5, Math.PI / 2 - 0.18);
        logA.position.set(campX, campY + 0.16, campZ);
        const logB = logA.clone();
        logB.rotation.y = -0.7;
        const ember = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.65, 5), flameMat);
        ember.position.set(campX, campY + 0.36, campZ);
        group.add(logA, logB, ember);
      }

      // Instanced background evergreens strictly outside all walkable segments
      const shrubInst = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1.1, 0), mossMat, 40);
      for (let i = 0; i < 40; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const sx = side * (zone.halfWidth + 2.8 + (i % 3) * 1.4);
        const sz = THREE.MathUtils.lerp(zone.zStart, zone.zEnd, i / 39);
        if (isSegZone && isInsideSeg(sx, sz, -1.6)) {
          d.scale.setScalar(0);
        } else {
          d.position.set(sx, 0.95 + (i % 3) * 0.35, sz);
          d.scale.set(1.2 + (i % 3) * 0.35, 1.15 + (i % 2) * 0.55, 1.3 + ((i + 1) % 3) * 0.4);
          d.rotation.set(0, i * 0.85, 0);
        }
        d.updateMatrix();
        shrubInst.setMatrixAt(i, d.matrix);
      }
      shrubInst.computeBoundingSphere();
      group.add(shrubInst);

      // Instanced wild forest grass tufts & glowing pale mushrooms inside real segments
      const tuftInst = new THREE.InstancedMesh(new THREE.ConeGeometry(0.22, 0.68, 4), fernMat, 48);
      const mushCapInst = new THREE.InstancedMesh(
        new THREE.SphereGeometry(0.18, 7, 5, 0, Math.PI * 2, 0, Math.PI * 0.55),
        new THREE.MeshBasicMaterial({ color: region.brazierColor, toneMapped: false }),
        24,
      );
      for (let i = 0; i < 48; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const seg = segs ? segs[i % segs.length] : null;
        const gz = seg
          ? THREE.MathUtils.lerp(seg.zMin + 2.5, seg.zMax - 2.5, ((i * 3) % 17) / 16)
          : THREE.MathUtils.lerp(zone.zStart - 4, zone.zEnd + 4, i / 47);
        const gx = seg
          ? (side < 0 ? seg.xMin + 1.8 + (i % 5) * 1.1 : seg.xMax - 1.8 - (i % 5) * 1.1)
          : side * (zone.halfWidth - 2.6 - (i % 5) * 1.35);
        if (isSegZone && (!isInsideSeg(gx, gz, 1.2) || !isClearOfDoors(gx, gz, 5.2))) {
          d.scale.setScalar(0);
          d.updateMatrix();
          tuftInst.setMatrixAt(i, d.matrix);
          if (i < 24) mushCapInst.setMatrixAt(i, d.matrix);
        } else {
          const gy = sampleTerrainBaseY(zone, gx, gz);
          d.position.set(gx, gy + 0.28, gz);
          d.rotation.set(0, i * 1.3, (i % 3 - 1) * 0.14);
          d.scale.setScalar(0.75 + (i % 4) * 0.22);
          d.updateMatrix();
          tuftInst.setMatrixAt(i, d.matrix);
          if (i < 24) {
            d.position.set(gx + side * 0.6, gy + 0.16, gz + 0.6);
            d.scale.setScalar(0.7 + (i % 3) * 0.4);
            d.updateMatrix();
            mushCapInst.setMatrixAt(i, d.matrix);
          }
        }
      }
      tuftInst.computeBoundingSphere();
      mushCapInst.computeBoundingSphere();
      group.add(tuftInst, mushCapInst);

      addBrazier(-7.5, 14, true);
      addBrazier(7.5, 0, false);
      addBrazier(-7.5, -14, true);

      // Broken timber supply cart wreck (inside valid bounds)
      const cartX = isSegZone && segs ? segs[0].xMax - 4.8 : zone.halfWidth - 6.8;
      const cartZ = 11.5;
      if (!isSegZone || (isInsideSeg(cartX, cartZ, 2.0) && isClearOfDoors(cartX, cartZ, 6.2))) {
        const cart = new THREE.Group();
        const cartBed = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 1.5), oakMat);
        cartBed.position.y = 0.65;
        cartBed.rotation.z = 0.24;
        const wheel1 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 6, 14), oakMat);
        wheel1.position.set(-0.8, 0.55, 0.85);
        const wheel2 = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.08, 6, 14), oakMat);
        wheel2.position.set(0.9, 0.14, -0.7);
        wheel2.rotation.x = Math.PI / 2 - 0.18;
        cart.add(cartBed, wheel1, wheel2);
        cart.position.set(cartX, sampleTerrainBaseY(zone, cartX, cartZ), cartZ);
        cart.rotation.y = -0.52;
        group.add(cart);
      }

      // Instanced mossy border boulders along the real segment flanks
      const fRock = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.45, 0), stoneMat, 28);
      for (let i = 0; i < 28; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const seg = segs ? segs[i % segs.length] : null;
        const fz = seg
          ? THREE.MathUtils.lerp(seg.zMin + 2.5, seg.zMax - 2.5, ((i * 5) % 11) / 10)
          : THREE.MathUtils.lerp(zone.zStart - 4, zone.zEnd + 4, i / 27);
        const fx = seg
          ? (side < 0 ? seg.xMin + 1.8 + (i % 3) * 0.9 : seg.xMax - 1.8 - (i % 3) * 0.9)
          : side * (zone.halfWidth - 2.2 - (i % 4) * 1.15);
        if (isSegZone && (!isInsideSeg(fx, fz, 1.2) || !isClearOfDoors(fx, fz, 5.2))) {
          d.scale.setScalar(0);
        } else {
          d.position.set(fx, sampleTerrainBaseY(zone, fx, fz) + 0.18, fz);
          d.scale.set(0.8 + (i % 3) * 0.45, 0.55 + (i % 2) * 0.35, 0.8 + ((i + 1) % 3) * 0.4);
          d.rotation.set(i * 0.4, i * 0.9, 0);
        }
        d.updateMatrix();
        fRock.setMatrixAt(i, d.matrix);
      }
      fRock.computeBoundingSphere();
      group.add(fRock);
    } else if (zone.kind === 'city') {
      const slateTex = createRoofSlateTexture(maxAnisotropy);
      const slateMat = new THREE.MeshStandardMaterial({
        map: slateTex.map,
        bumpMap: slateTex.bumpMap,
        bumpScale: 0.1,
        roughnessMap: slateTex.roughnessMap,
        roughness: 0.68,
        metalness: 0.28,
      });
      const timberMat = oakMat;
      const winGlowMat = new THREE.MeshBasicMaterial({ color: 0xdca052, transparent: true, opacity: 0.62 });

      const gableShape = new THREE.Shape();
      gableShape.moveTo(-3.9, 0);
      gableShape.lineTo(0, 4.6);
      gableShape.lineTo(3.9, 0);
      gableShape.lineTo(3.4, -0.2);
      gableShape.lineTo(0, 3.85);
      gableShape.lineTo(-3.4, -0.2);
      gableShape.closePath();
      const gableGeo = new THREE.ExtrudeGeometry(gableShape, { depth: 8.6, bevelEnabled: true, bevelThickness: 0.08, bevelSize: 0.08 });
      gableGeo.center();

      // Sidewalk raised cobble curbs (on wide rectangular or valid flanking areas)
      if (!isSegZone) {
        [-1, 1].forEach((side) => {
          const curb = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, len + 2), stoneMat);
          curb.position.set(side * (zone.halfWidth - 4.8), 0.11, midZ);
          curb.receiveShadow = true;
          group.add(curb);
        });
      }

      const buildCityHouse = (hx: number, hz: number, side: number) => {
        if (isSegZone && (!isInsideSeg(hx, hz, 3.2) || !isClearOfDoors(hx, hz, 8.2))) return;
        const house = new THREE.Group();
        const h1 = 4.2;
        const h2 = 4.4 + (Math.abs(Math.round(hz + side * 3)) % 3) * 1.4;
        const baseW = 6.2;
        const baseD = 7.8;

        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 5.5, 0.9, 4), stoneMat);
        plinth.rotation.y = Math.PI / 4;
        plinth.scale.set(0.95, 1, 1.15);
        plinth.position.y = 0.45;
        const lower = new THREE.Mesh(new THREE.BoxGeometry(baseW, h1, baseD), stoneMat);
        lower.position.y = h1 / 2 + 0.8;
        lower.castShadow = true;
        lower.receiveShadow = true;
        const upper = new THREE.Mesh(new THREE.BoxGeometry(baseW + 0.9, h2, baseD + 0.4), stoneMat);
        upper.position.y = h1 + 0.8 + h2 / 2;
        upper.castShadow = true;
        house.add(plinth, lower, upper);

        [-1, 1].forEach((cz) => {
          const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, h1 + h2 + 0.8, 6), timberMat);
          beam.position.set(-side * (baseW / 2 + 0.45), (h1 + h2) / 2 + 0.8, cz * (baseD / 2 + 0.12));
          house.add(beam);
        });
        const cornice = new THREE.Mesh(new THREE.BoxGeometry(baseW + 1.2, 0.34, baseD + 0.7), timberMat);
        cornice.position.y = h1 + 0.8;
        const roof = new THREE.Mesh(gableGeo, slateMat);
        roof.position.y = h1 + 0.8 + h2 + 2.05;
        roof.castShadow = true;
        const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 9.0, 6), ironMat);
        ridge.rotation.x = Math.PI / 2;
        ridge.position.y = h1 + 0.8 + h2 + 4.32;
        const chimney = new THREE.Mesh(new THREE.LatheGeometry([
          new THREE.Vector2(0.55, 0),
          new THREE.Vector2(0.45, 2.2),
          new THREE.Vector2(0.6, 2.55),
          new THREE.Vector2(0.32, 2.8),
        ], 6), stoneMat);
        chimney.position.set(side * 1.4, h1 + 0.8 + h2 + 1.8, -1.8);
        house.add(cornice, roof, ridge, chimney);

        const doorArch = createPointedGothicArch(1.7, 2.8, 0.16, timberMat);
        doorArch.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        doorArch.position.set(-side * (baseW / 2 + 0.1), 0.9, 0);
        house.add(doorArch);

        const signArm = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.08, 0.08), ironMat);
        signArm.position.set(-side * (baseW / 2 + 0.75), h1 + 0.35, -1.6);
        const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.56, 0.08), timberMat);
        signBoard.position.set(-side * (baseW / 2 + 1.05), h1 - 0.12, -1.6);
        house.add(signArm, signBoard);

        [-2.0, 2.0].forEach((wz) => {
          const winFrame = createPointedGothicArch(0.92, 1.75, 0.08, ironMat);
          winFrame.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
          winFrame.position.set(-side * (baseW / 2 + 0.5), h1 + 2.2, wz);
          const pane = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 1.42), winGlowMat);
          pane.position.set(-side * (baseW / 2 + 0.48), h1 + 2.95, wz);
          pane.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
          house.add(winFrame, pane);
        });

        const lampX = -side * (baseW / 2 + 2.0);
        const postCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(lampX, 0, 1.8),
          new THREE.Vector3(lampX, 4.2, 1.8),
          new THREE.Vector3(lampX - side * 0.55, 4.95, 1.8),
          new THREE.Vector3(lampX - side * 0.95, 4.65, 1.8),
        ]);
        const lampPost = new THREE.Mesh(new THREE.TubeGeometry(postCurve, 12, 0.07, 6, false), ironMat);
        const lampGlobe = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), winGlowMat);
        lampGlobe.position.set(lampX - side * 0.95, 4.3, 1.8);
        const lampBase = new THREE.Mesh(new THREE.LatheGeometry([
          new THREE.Vector2(0.32, 0),
          new THREE.Vector2(0.2, 0.45),
          new THREE.Vector2(0.09, 0.8),
        ], 8), ironMat);
        lampBase.position.set(lampX, 0, 1.8);
        house.add(lampBase, lampPost, lampGlobe);

        house.position.set(hx, sampleTerrainBaseY(zone, hx, hz), hz);
        group.add(house);
        addObstacle(hx, hz, baseW * 0.5 + 0.35, baseD * 0.5 + 0.35, 11);
      };

      if (isSegZone && segs) {
        for (const seg of segs) {
          if (seg.xMax - seg.xMin < 24 || seg.zMax - seg.zMin < 20) continue;
          for (let hz = seg.zMax - 9; hz >= seg.zMin + 9; hz -= 14) {
            [-1, 1].forEach((side) => {
              const probeX = side < 0 ? seg.xMin - 1.5 : seg.xMax + 1.5;
              if (segs.some((o) => o !== seg && probeX >= o.xMin && probeX <= o.xMax && hz >= o.zMin && hz <= o.zMax)) return;
              const hx = side < 0 ? seg.xMin + 3.6 : seg.xMax - 3.6;
              if (Math.abs(hx) < 8) return;
              buildCityHouse(hx, hz, side);
            });
          }
        }
      } else {
        for (let z = zone.zStart - 9; z >= zone.zEnd + 9; z -= 12.5) {
          [-1, 1].forEach((side) => buildCityHouse(side * (zone.halfWidth - 3.6), z, side));
        }
      }

      // Market stalls, wooden supply crates, oak barrels & handcart (guarded inside valid segments)
      [-1, 1].forEach((side) => {
        const sx = side * (zone.halfWidth - 8.6);
        const sz = side > 0 ? -4 : 4;
        if (!isSegZone || (isInsideSeg(sx, sz, 2.2) && isClearOfDoors(sx, sz, 6.2))) {
          const stall = new THREE.Group();
          const counter = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.05, 3.4), timberMat);
          counter.position.y = 0.52;
          [-1.55, 1.55].forEach((pz) => {
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.7, 6), timberMat);
            post.position.set(side * 0.45, 1.35, pz);
            stall.add(post);
          });
          const awning = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 3.8), bannerMat);
          awning.position.set(0, 2.65, 0);
          awning.rotation.z = side * 0.24;
          stall.add(counter, awning);
          stall.position.set(sx, sampleTerrainBaseY(zone, sx, sz), sz);
          group.add(stall);
          addObstacle(sx, sz, 1.1, 1.9, 3.0);
        }
      });

      const barrelGeo = new THREE.LatheGeometry([
        new THREE.Vector2(0.02, 0),
        new THREE.Vector2(0.42, 0.04),
        new THREE.Vector2(0.54, 0.58),
        new THREE.Vector2(0.42, 1.12),
        new THREE.Vector2(0.02, 1.16),
      ], 12);
      const crateGeo = new THREE.BoxGeometry(0.95, 0.95, 0.95);
      [-1, 1].forEach((side) => {
        [10, -10].forEach((bz, bi) => {
          const bx = side * (zone.halfWidth - 10.2);
          if (isSegZone && (!isInsideSeg(bx, bz, 1.8) || !isClearOfDoors(bx, bz, 5.8))) return;
          const by = sampleTerrainBaseY(zone, bx, bz);
          const barrel = new THREE.Mesh(barrelGeo, timberMat);
          barrel.position.set(bx, by, bz);
          barrel.castShadow = true;
          const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.028, 5, 14), ironMat);
          hoop.rotation.x = Math.PI / 2;
          hoop.position.set(bx, by + 0.58, bz);
          const crate = new THREE.Mesh(crateGeo, timberMat);
          crate.position.set(bx + side * 0.95, by + 0.48, bz + (bi === 0 ? 0.8 : -0.8));
          crate.rotation.y = side * 0.35;
          crate.castShadow = true;
          group.add(barrel, hoop, crate);
        });
      });

      // Rain puddles reflecting gothic lanterns along street flanks
      const puddleMat = new THREE.MeshStandardMaterial({
        color: 0x0d1018,
        roughness: 0.08,
        metalness: 0.85,
        transparent: true,
        opacity: 0.68,
        polygonOffset: true,
        polygonOffsetFactor: -2,
        polygonOffsetUnits: -2,
      });
      [
        { x: -3.8, z: 8, rx: 2.2, rz: 1.4 },
        { x: 4.1, z: -6, rx: 2.6, rz: 1.7 },
        { x: -2.4, z: -15, rx: 1.9, rz: 1.2 },
      ].forEach((p) => {
        if (isSegZone && !isInsideSeg(p.x, p.z, 2.2)) return;
        const puddle = new THREE.Mesh(new THREE.CircleGeometry(1, 20), puddleMat);
        puddle.rotation.x = -Math.PI / 2;
        puddle.scale.set(p.rx, p.rz, 1);
        puddle.position.set(p.x, sampleTerrainBaseY(zone, p.x, p.z) + 0.032, p.z);
        group.add(puddle);
      });

      // Instanced scattered street rubble & loose cobbles inside walkable segments
      const rubbleInst = new THREE.InstancedMesh(new THREE.BoxGeometry(0.38, 0.16, 0.28), stoneMat, 28);
      const rc = new THREE.Object3D();
      for (let i = 0; i < 28; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const seg = segs ? segs[i % segs.length] : null;
        const rz = seg
          ? THREE.MathUtils.lerp(seg.zMin + 3, seg.zMax - 3, ((i * 5) % 13) / 12)
          : THREE.MathUtils.lerp(zone.zStart - 6, zone.zEnd + 6, i / 27);
        const rx = seg
          ? (side < 0 ? seg.xMin + 2.2 + (i % 4) * 1.1 : seg.xMax - 2.2 - (i % 4) * 1.1)
          : side * (zone.halfWidth - 6.6 - (i % 4) * 1.1);
        if (isSegZone && (!isInsideSeg(rx, rz, 1.2) || !isClearOfDoors(rx, rz, 5.2))) {
          rc.scale.setScalar(0);
        } else {
          rc.position.set(rx, sampleTerrainBaseY(zone, rx, rz) + 0.08, rz);
          rc.rotation.set(0, i * 0.9, 0);
          rc.scale.set(0.7 + (i % 3) * 0.35, 0.8 + (i % 2) * 0.4, 0.7 + ((i + 1) % 3) * 0.3);
        }
        rc.updateMatrix();
        rubbleInst.setMatrixAt(i, rc.matrix);
      }
      rubbleInst.computeBoundingSphere();
      group.add(rubbleInst);

      addBrazier(-9.5, 12, true);
      addBrazier(9.5, 0, true);
      addBrazier(-9.5, -12, false);

      // Stacked oak barrels, supply crates, stone street well
      const addCrateStack = (cx: number, cz: number, rot: number) => {
        if (isSegZone && (!isInsideSeg(cx, cz, 2.0) || !isClearOfDoors(cx, cz, 6.2))) return;
        const g = new THREE.Group();
        const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.95, 1.1), oakMat);
        c1.position.set(0, 0.475, 0);
        const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.85, 0.95), oakMat);
        c2.position.set(0.92, 0.425, 0.25);
        c2.rotation.y = 0.22;
        const c3 = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.78, 0.85), oakMat);
        c3.position.set(0.2, 1.32, 0.05);
        c3.rotation.y = -0.35;
        const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.34, 1.05, 10), oakMat);
        barrel.position.set(-0.88, 0.525, 0.35);
        const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.025, 6, 12), ironMat);
        hoop.rotation.x = Math.PI / 2;
        hoop.position.set(-0.88, 0.78, 0.35);
        g.add(c1, c2, c3, barrel, hoop);
        g.position.set(cx, sampleTerrainBaseY(zone, cx, cz), cz);
        g.rotation.y = rot;
        g.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
        group.add(g);
        addObstacle(cx, cz, 1.5, 1.2, 2.5);
      };
      addCrateStack(-(zone.halfWidth - 6.2), 14.5, 0.3);
      addCrateStack(zone.halfWidth - 6.2, -13.5, -0.45);
      addCrateStack(-(zone.halfWidth - 6.4), -9.5, 0.15);

      const wellX = zone.halfWidth - 7.8;
      const wellZ = 9.5;
      if (!isSegZone || (isInsideSeg(wellX, wellZ, 2.4) && isClearOfDoors(wellX, wellZ, 6.5))) {
        const well = new THREE.Group();
        const wellRing = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.55, 1.1, 10, 1, true), stoneMat);
        wellRing.position.y = 0.55;
        const wellWater = new THREE.Mesh(new THREE.CircleGeometry(1.36, 10), new THREE.MeshBasicMaterial({ color: 0x090c14 }));
        wellWater.rotation.x = -Math.PI / 2;
        wellWater.position.y = 0.42;
        [-1.3, 1.3].forEach((px) => {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.5, 0.18), oakMat);
          post.position.set(px, 1.85, 0);
          well.add(post);
        });
        const wellRoof = new THREE.Mesh(new THREE.ConeGeometry(2.1, 1.1, 4), slateMat);
        wellRoof.rotation.y = Math.PI / 4;
        wellRoof.position.y = 3.55;
        well.add(wellRing, wellWater, wellRoof);
        well.position.set(wellX, sampleTerrainBaseY(zone, wellX, wellZ), wellZ);
        group.add(well);
        addObstacle(wellX, wellZ, 1.55, 1.55, 4.5);
      }

      if (!isSegZone) {
        [-1, 1].forEach((side) => {
          const backingWall = new THREE.Mesh(new THREE.BoxGeometry(1.4, 7.6, len + 2), stoneMat);
          backingWall.position.set(side * (zone.halfWidth + 0.6), 3.8, midZ);
          backingWall.receiveShadow = true;
          group.add(backingWall);
        });
      }
    } else if (zone.kind === 'graveyard') {
      const cryptGeo = new THREE.LatheGeometry([
        new THREE.Vector2(0.02, 0),
        new THREE.Vector2(2.6, 0.1),
        new THREE.Vector2(2.2, 3.2),
        new THREE.Vector2(2.5, 3.6),
        new THREE.Vector2(1.4, 5.2),
        new THREE.Vector2(0.02, 7.2),
      ], 6);
      [-1, 1].forEach((side) => {
        [12, -12].forEach((mz) => {
          const mx = side * (zone.halfWidth - 5.2);
          if (isSegZone && (!isInsideSeg(mx, mz, 3.0) || !isClearOfDoors(mx, mz, 7.5))) return;
          const my = sampleTerrainBaseY(zone, mx, mz);
          const maus = new THREE.Mesh(cryptGeo, stoneMat);
          maus.position.set(mx, my, mz);
          maus.castShadow = true;
          group.add(maus);
          addObstacle(mx, mz, 2.5, 2.5, 7.5);
          const door = createPointedGothicArch(1.8, 2.8, 0.18, ironMat);
          door.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
          door.position.set(side * (zone.halfWidth - 7.3), my, mz);
          group.add(door);
          addCandelabra(side * (zone.halfWidth - 8.1), mz + 1.6);
        });
        const sx = side * (zone.halfWidth - 9.2);
        if (!isSegZone || isInsideSeg(sx, 0, 2.4)) {
          const sarc = new THREE.Group();
          const base = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 2.7), stoneMat);
          base.position.y = 0.42;
          const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 2.72, 4), stoneMat);
          lid.rotation.x = Math.PI / 2;
          lid.rotation.z = Math.PI / 4;
          lid.scale.set(1.3, 1, 0.48);
          lid.position.y = 1.0;
          sarc.add(base, lid);
          sarc.position.set(sx, sampleTerrainBaseY(zone, sx, 0), 0);
          sarc.rotation.y = side * 0.08;
          sarc.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
          group.add(sarc);
          addObstacle(sx, 0, 0.85, 1.45, 1.8);
        }

        addGuardianStatue(side * (zone.halfWidth - 6.8), side > 0 ? -5.5 : 5.5, side > 0 ? -Math.PI / 2 : Math.PI / 2, 0.92);

        if (!isSegZone) {
          const cemWall = new THREE.Mesh(new THREE.BoxGeometry(1.25, 3.6, len + 2), stoneMat);
          cemWall.position.set(side * (zone.halfWidth + 0.65), 1.8, midZ);
          cemWall.receiveShadow = true;
          group.add(cemWall);
        }
      });

      for (let gz = zone.zStart - 8; gz >= zone.zEnd + 8; gz -= 8.5) {
        [-1, 1].forEach((side) => {
          const gx = side * (7.5 + (Math.abs(Math.round(gz)) % 3) * 3.8);
          if (isSegZone && (!isInsideSeg(gx, gz, 1.6) || !isClearOfDoors(gx, gz, 5.5))) return;
          const stone = new THREE.Group();
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 2.4, 6), stoneMat);
          post.position.y = 1.2;
          const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 1.05, 4, 6), stoneMat);
          arm.rotation.z = Math.PI / 2;
          arm.position.y = 1.78;
          stone.add(post, arm);
          stone.position.set(gx, sampleTerrainBaseY(zone, gx, gz), gz);
          stone.rotation.set((gz % 3 - 1) * 0.08, side * 0.18, side * 0.09);
          stone.castShadow = true;
          group.add(stone);
        });
      }
      const soilMat = new THREE.MeshStandardMaterial({ color: 0x1e1816, roughness: 0.98 });
      [-1, 1].forEach((side) => {
        const graveX = side * (zone.halfWidth - 10.6);
        const graveZ = side > 0 ? 7.5 : -7.5;
        if (!isSegZone || (isInsideSeg(graveX, graveZ, 2.2) && isClearOfDoors(graveX, graveZ, 5.5))) {
          const gy = sampleTerrainBaseY(zone, graveX, graveZ);
          const hole = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 2.5), new THREE.MeshBasicMaterial({ color: 0x050406 }));
          hole.position.set(graveX, gy + 0.025, graveZ);
          const mound = new THREE.Mesh(new THREE.SphereGeometry(0.95, 10, 8), soilMat);
          mound.scale.set(0.85, 0.42, 1.35);
          mound.position.set(graveX + side * 1.15, gy + 0.08, graveZ);
          const shovelShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.45, 5), oakMat);
          shovelShaft.position.set(graveX + side * 1.15, gy + 0.72, graveZ + 0.3);
          shovelShaft.rotation.z = side * 0.35;
          const shovelBlade = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.04), ironMat);
          shovelBlade.position.set(graveX + side * 1.0, gy + 0.25, graveZ + 0.3);
          group.add(hole, mound, shovelShaft, shovelBlade);
        }

        const obX = side * (zone.halfWidth - 4.2);
        if (!isSegZone || isInsideSeg(obX, 0, 2.0)) {
          const ob = new THREE.Group();
          const obBase = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.9, 1.4), stoneMat);
          obBase.position.y = 0.45;
          const obShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.56, 5.4, 4), stoneMat);
          obShaft.position.y = 3.5;
          obShaft.rotation.y = Math.PI / 4;
          ob.add(obBase, obShaft);
          ob.position.set(obX, sampleTerrainBaseY(zone, obX, 0), 0);
          ob.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
          group.add(ob);
          addObstacle(obX, 0, 0.8, 0.8, 6.2);
        }

        [-17, 17].forEach((tz) => {
          const dtx = side * (zone.halfWidth - 2.4);
          if (isSegZone && (!isInsideSeg(dtx, tz, 1.6) || !isClearOfDoors(dtx, tz, 5.5))) return;
          const tCurve = new THREE.CatmullRomCurve3([
            new THREE.Vector3(0, 0, 0),
            new THREE.Vector3(side * -0.4, 2.8, 0.2),
            new THREE.Vector3(side * -0.9, 6.2, -0.3),
            new THREE.Vector3(side * -0.6, 8.8, 0.1),
          ]);
          const deadTree = new THREE.Mesh(new THREE.TubeGeometry(tCurve, 10, 0.34, 6, false), oakMat);
          deadTree.position.set(dtx, sampleTerrainBaseY(zone, dtx, tz), tz);
          group.add(deadTree);
          addObstacle(dtx, tz, 0.55, 0.55, 8.8);
        });
      });

      // Instanced flickering ground vigil candles lining real graveyard walkways
      const gCandle = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.04, 0.05, 0.32, 6), new THREE.MeshStandardMaterial({ color: 0xe6d8be, roughness: 0.92 }), 28);
      const gFlame = new THREE.InstancedMesh(new THREE.ConeGeometry(0.045, 0.12, 5), candleFlameMat, 28);
      const gd = new THREE.Object3D();
      for (let i = 0; i < 28; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const seg = segs ? segs[i % segs.length] : null;
        const cz = seg
          ? THREE.MathUtils.lerp(seg.zMin + 4, seg.zMax - 4, ((i * 5) % 13) / 12)
          : THREE.MathUtils.lerp(zone.zStart - 6, zone.zEnd + 6, i / 27);
        const cx = seg
          ? (side < 0 ? seg.xMin + 2.4 + (i % 3) * 0.7 : seg.xMax - 2.4 - (i % 3) * 0.7)
          : side * (5.2 + (i % 3) * 0.55);
        if (isSegZone && (!isInsideSeg(cx, cz, 1.2) || !isClearOfDoors(cx, cz, 5.2))) {
          gd.scale.setScalar(0);
          gd.updateMatrix();
          gCandle.setMatrixAt(i, gd.matrix);
          gFlame.setMatrixAt(i, gd.matrix);
        } else {
          const cy = sampleTerrainBaseY(zone, cx, cz);
          const hS = 0.65 + (i % 3) * 0.38;
          gd.position.set(cx, cy + 0.16 * hS, cz);
          gd.scale.set(1, hS, 1);
          gd.updateMatrix();
          gCandle.setMatrixAt(i, gd.matrix);
          gd.position.y = cy + 0.32 * hS + 0.05;
          gd.scale.setScalar(1);
          gd.updateMatrix();
          gFlame.setMatrixAt(i, gd.matrix);
        }
      }
      gCandle.computeBoundingSphere();
      gFlame.computeBoundingSphere();
      group.add(gCandle, gFlame);

      addBrazier(-8.5, 11, true);
      addBrazier(8.5, 0, true);
      addBrazier(-8.5, -11, false);

      const cofX = zone.halfWidth - 9.8;
      if (!isSegZone || isInsideSeg(cofX, 12.2, 2.0)) {
        const openCoffin = new THREE.Group();
        const cBase = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.72, 2.4), stoneMat);
        cBase.position.y = 0.36;
        const cHollow = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 2.05), new THREE.MeshBasicMaterial({ color: 0x050406 }));
        cHollow.position.y = 0.73;
        const cLid = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.16, 2.45), stoneMat);
        cLid.position.set(0.75, 0.38, 0.25);
        cLid.rotation.z = -0.45;
        cLid.rotation.y = 0.28;
        openCoffin.add(cBase, cHollow, cLid);
        openCoffin.position.set(cofX, sampleTerrainBaseY(zone, cofX, 12.2), 12.2);
        openCoffin.rotation.y = -0.18;
        group.add(openCoffin);
        addObstacle(cofX, 12.2, 0.9, 1.35, 1.4);
      }

      [-1, 1].forEach((side) => {
        [-14, 14].forEach((lz) => {
          const lx = side * 6.2;
          if (isSegZone && (!isInsideSeg(lx, lz, 1.2) || !isClearOfDoors(lx, lz, 5.5))) return;
          const ly = sampleTerrainBaseY(zone, lx, lz);
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 3.8, 6), ironMat);
          post.position.set(lx, ly + 1.9, lz);
          const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), candleFlameMat);
          lantern.position.set(lx, ly + 3.9, lz);
          group.add(post, lantern);
        });
      });

      const skullInst = new THREE.InstancedMesh(new THREE.SphereGeometry(0.14, 7, 6), new THREE.MeshStandardMaterial({ color: 0xc8bfa8, roughness: 0.85 }), 22);
      for (let i = 0; i < 22; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const seg = segs ? segs[i % segs.length] : null;
        const sz = seg
          ? THREE.MathUtils.lerp(seg.zMin + 3, seg.zMax - 3, ((i * 3) % 11) / 10)
          : THREE.MathUtils.lerp(zone.zStart - 5, zone.zEnd + 5, i / 21);
        const sx = seg
          ? (side < 0 ? seg.xMin + 2.0 + (i % 4) * 1.1 : seg.xMax - 2.0 - (i % 4) * 1.1)
          : side * (6.8 + (i % 5) * 1.6);
        if (isSegZone && !isInsideSeg(sx, sz, 1.0)) {
          gd.scale.setScalar(0);
        } else {
          gd.position.set(sx, sampleTerrainBaseY(zone, sx, sz) + 0.12, sz);
          gd.scale.set(0.9, 1.0, 1.15);
          gd.rotation.set(0.2 * (i % 3), i * 1.2, 0.15);
        }
        gd.updateMatrix();
        skullInst.setMatrixAt(i, gd.matrix);
      }
      skullInst.computeBoundingSphere();
      group.add(skullInst);
    } else if (zone.kind === 'bridge') {
      if (isSegZone) {
        // Segmented bridge: portal sentinels & edge braziers anchored strictly inside valid deck segments; turnWallGroup builds all viaduct parapets, lanterns & abyss piers
        if (zone.southDoor) {
          addGuardianStatue(zone.southDoor.x - 6.6, zone.southDoor.z - 5.5, Math.PI * 0.45, 0.88);
          addGuardianStatue(zone.southDoor.x + 6.6, zone.southDoor.z - 5.5, -Math.PI * 0.45, 0.88);
        }
        if (zone.northDoor) {
          addGuardianStatue(zone.northDoor.x - 6.6, zone.northDoor.z + 5.5, Math.PI * 0.55, 0.88);
          addGuardianStatue(zone.northDoor.x + 6.6, zone.northDoor.z + 5.5, -Math.PI * 0.55, 0.88);
        }
        if (segs) {
          segs.forEach((seg, si) => {
            if (seg.xMax - seg.xMin >= 18) {
              const bxL = seg.xMin + 2.2;
              const bxR = seg.xMax - 2.2;
              const bz = (seg.zMin + seg.zMax) * 0.5;
              if (isInsideSeg(bxL, bz, 1.2) && isClearOfDoors(bxL, bz, 6.0)) addBrazier(bxL, bz, si % 2 === 0);
              if (isInsideSeg(bxR, bz, 1.2) && isClearOfDoors(bxR, bz, 6.0)) addBrazier(bxR, bz, false);
            }
          });
        }
      } else {
        const bLanternMat = new THREE.MeshBasicMaterial({ color: region.brazierColor, toneMapped: false });
        for (let z = zone.zStart - 8; z >= zone.zEnd + 8; z -= 10.0) {
          [-1, 1].forEach((side) => {
            const pierTop = new THREE.Mesh(new THREE.BoxGeometry(1.35, 3.6, 1.35), stoneMat);
            pierTop.position.set(side * (zone.halfWidth + 0.55), 1.8, z);
            pierTop.castShadow = true;
            const cap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.9, 4), stoneMat);
            cap.rotation.y = Math.PI / 4;
            cap.position.set(side * (zone.halfWidth + 0.55), 4.05, z);
            const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), bLanternMat);
            lantern.position.set(side * (zone.halfWidth - 0.1), 3.1, z);
            group.add(pierTop, cap, lantern);
          });
          addBrazier(-zone.halfWidth + 1.4, z, Math.abs(z) < 6);
          addBrazier(zone.halfWidth - 1.4, z, false);
        }
        addGuardianStatue(-zone.halfWidth + 1.6, zone.zStart - 6, Math.PI * 0.5, 0.88);
        addGuardianStatue(zone.halfWidth - 1.6, zone.zStart - 6, -Math.PI * 0.5, 0.88);
        addGuardianStatue(-zone.halfWidth + 1.6, zone.zEnd + 6, Math.PI * 0.5, 0.88);
        addGuardianStatue(zone.halfWidth - 1.6, zone.zEnd + 6, -Math.PI * 0.5, 0.88);
        [-1, 1].forEach((side) => {
          for (let cz = zone.zStart - 8; cz >= zone.zEnd + 14; cz -= 10.0) {
            const chainCurve = new THREE.CatmullRomCurve3([
              new THREE.Vector3(side * (zone.halfWidth + 0.3), 1.65, cz),
              new THREE.Vector3(side * (zone.halfWidth + 0.3), 1.05, cz - 5.0),
              new THREE.Vector3(side * (zone.halfWidth + 0.3), 1.65, cz - 10.0),
            ]);
            group.add(new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 10, 0.055, 5, false), ironMat));
          }
          [18, 0, -18].forEach((pz) => {
            const pier = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.85, 26, 8), stoneMat);
            pier.position.set(side * (zone.halfWidth + 1.2), -13, pz);
            group.add(pier);
            const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 6.4), bannerMat);
            ban.position.set(side * (zone.halfWidth + 1.45), -1.8, pz);
            ban.rotation.y = side * Math.PI / 2;
            group.add(ban);
          });
          for (let mz = zone.zStart - 5; mz >= zone.zEnd + 5; mz -= 4.2) {
            const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.85, 1.35), stoneMat);
            merlon.position.set(side * (zone.halfWidth + 0.72), 1.45, mz);
            merlon.castShadow = true;
            const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.62, 4), ironMat);
            spike.position.set(side * (zone.halfWidth + 0.72), 2.15, mz);
            group.add(merlon, spike);
          }
          [-8, 8].forEach((bz) => {
            const bar = new THREE.Group();
            const plank = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.1, 2.8), oakMat);
            plank.position.y = 0.62;
            plank.rotation.z = side * 0.25;
            bar.add(plank);
            [-0.85, 0.85].forEach((spz) => {
              const spear = new THREE.Mesh(new THREE.ConeGeometry(0.06, 1.6, 5), oakMat);
              spear.position.set(side * -0.45, 0.65, spz);
              spear.rotation.z = side * 0.78;
              bar.add(spear);
            });
            bar.position.set(side * (zone.halfWidth - 1.35), 0, bz);
            group.add(bar);
          });
        });
      }
    } else if (zone.kind === 'courtyard') {
      if (!isSegZone || isInsideSeg(0, 0, 7.5)) {
        const cy = sampleTerrainBaseY(zone, 0, 0);
        const plinth = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.8, 0.9, 10), stoneMat);
        plinth.position.set(0, cy + 0.45, 0);
        const plinth2 = new THREE.Mesh(new THREE.CylinderGeometry(4.4, 5.1, 0.38, 10), stoneMat);
        plinth2.position.set(0, cy + 0.19, 0);
        const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 1.25, 8.2, 6), ironMat);
        obelisk.position.set(0, cy + 4.7, 0);
        const obeliskBand = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.08, 6, 12), brassMat);
        obeliskBand.rotation.x = Math.PI / 2;
        obeliskBand.position.set(0, cy + 3.1, 0);
        group.add(plinth2, plinth, obelisk, obeliskBand);
        addObstacle(0, 0, 3.6, 3.6, 9.0);
      }

      addGuardianStatue(-zone.halfWidth + 3.2, 12, Math.PI * 0.65, 1.08);
      addGuardianStatue(zone.halfWidth - 3.2, 12, -Math.PI * 0.65, 1.08);
      addGuardianStatue(-zone.halfWidth + 3.2, -12, Math.PI * 0.35, 1.08);
      addGuardianStatue(zone.halfWidth - 3.2, -12, -Math.PI * 0.35, 1.08);

      // Outer courtyard curtain walls & watchtowers only on unsegmented rectangular maps
      if (!isSegZone) {
        [-1, 1].forEach((side) => {
          const curtainWall = new THREE.Mesh(new THREE.BoxGeometry(1.8, 11.2, len + 2), stoneMat);
          curtainWall.position.set(side * (zone.halfWidth + 0.8), 5.6, midZ);
          curtainWall.receiveShadow = true;
          group.add(curtainWall);

          [zone.zStart - 2, zone.zEnd + 2].forEach((tz) => {
            const turret = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 17.5, 10), stoneMat);
            turret.position.set(side * (zone.halfWidth + 1.2), 8.75, tz);
            turret.castShadow = true;
            const roof = new THREE.Mesh(new THREE.ConeGeometry(3.9, 5.2, 10), ironMat);
            roof.position.set(side * (zone.halfWidth + 1.2), 19.6, tz);
            group.add(turret, roof);
          });

          for (let z = zone.zStart - 8; z >= zone.zEnd + 8; z -= 10.5) {
            const col = new THREE.Mesh(
              new THREE.LatheGeometry([
                new THREE.Vector2(1.25, 0),
                new THREE.Vector2(0.92, 1.3),
                new THREE.Vector2(0.7, 10.4),
                new THREE.Vector2(1.25, 11.8),
              ], 12),
              stoneMat,
            );
            col.position.set(side * (zone.halfWidth - 1.4), 0, z);
            col.castShadow = true;
            group.add(col);
            const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 4.6), bannerMat);
            ban.position.set(side * (zone.halfWidth - 2.3), 5.8, z);
            ban.rotation.y = side * -Math.PI / 2;
            group.add(ban);
          }
          const alcoveArch = createPointedGothicArch(7.5, 8.2, 0.54, stoneMat);
          alcoveArch.rotation.y = Math.PI / 2;
          alcoveArch.position.set(side * (zone.halfWidth - 4.8), 0, 0);
          group.add(alcoveArch);
        });
      }

      const fntX = -(zone.halfWidth - 7.8);
      if (!isSegZone || (isInsideSeg(fntX, -5, 3.6) && isClearOfDoors(fntX, -5, 7.0))) {
        const fountain = new THREE.Group();
        const fPool = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.85, 0.75, 12), stoneMat);
        fPool.position.y = 0.38;
        const fWater = new THREE.Mesh(
          new THREE.CircleGeometry(2.25, 20),
          new THREE.MeshStandardMaterial({ color: 0x162230, roughness: 0.1, metalness: 0.82 }),
        );
        fWater.rotation.x = -Math.PI / 2;
        fWater.position.y = 0.72;
        const fSpire = new THREE.Mesh(new THREE.LatheGeometry([
          new THREE.Vector2(0.55, 0),
          new THREE.Vector2(0.32, 1.35),
          new THREE.Vector2(1.05, 1.65),
          new THREE.Vector2(0.28, 2.2),
          new THREE.Vector2(0.08, 3.0),
        ], 10), stoneMat);
        fSpire.position.y = 0.6;
        fountain.add(fPool, fWater, fSpire);
        fountain.position.set(fntX, sampleTerrainBaseY(zone, fntX, -5), -5);
        group.add(fountain);
        addObstacle(fntX, -5, 2.75, 2.75, 3.6);
      }

      const sgX = zone.halfWidth - 8.2;
      if (!isSegZone || (isInsideSeg(sgX, -6, 2.8) && isClearOfDoors(sgX, -6, 6.8))) {
        const siege = new THREE.Group();
        const sBase = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 3.4), oakMat);
        sBase.position.y = 0.55;
        [-0.9, 0.9].forEach((sx) => {
          const up = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.2, 0.24), oakMat);
          up.position.set(sx, 1.6, 0);
          const w = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.08, 6, 12), ironMat);
          w.rotation.y = Math.PI / 2;
          w.position.set(sx * 1.25, 0.45, 0.9);
          const w2 = w.clone(); w2.position.z = -0.9;
          siege.add(up, w, w2);
        });
        const throwArm = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.16, 4.2, 7), oakMat);
        throwArm.position.set(0, 2.2, 0.2);
        throwArm.rotation.x = -0.78;
        siege.add(sBase, throwArm);
        siege.position.set(sgX, sampleTerrainBaseY(zone, sgX, -6), -6);
        siege.rotation.y = -0.3;
        group.add(siege);
        addObstacle(sgX, -6, 1.4, 1.9, 3.4);
      }

      const cRubble = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.32, 0), stoneMat, 24);
      const crd = new THREE.Object3D();
      for (let i = 0; i < 24; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const seg = segs ? segs[i % segs.length] : null;
        const cz = seg
          ? THREE.MathUtils.lerp(seg.zMin + 3, seg.zMax - 3, ((i * 5) % 13) / 12)
          : THREE.MathUtils.lerp(-16, 16, i / 23);
        const cx = seg
          ? (side < 0 ? seg.xMin + 2.2 + (i % 4) * 1.1 : seg.xMax - 2.2 - (i % 4) * 1.1)
          : side * (zone.halfWidth - 4.2 - (i % 4) * 1.3);
        if (isSegZone && (!isInsideSeg(cx, cz, 1.2) || !isClearOfDoors(cx, cz, 5.2))) {
          crd.scale.setScalar(0);
        } else {
          crd.position.set(cx, sampleTerrainBaseY(zone, cx, cz) + 0.14, cz);
          crd.scale.set(0.8 + (i % 3) * 0.4, 0.55 + (i % 2) * 0.35, 0.8 + ((i + 1) % 3) * 0.4);
          crd.rotation.set(i * 0.5, i * 0.8, 0);
        }
        crd.updateMatrix();
        cRubble.setMatrixAt(i, crd.matrix);
      }
      cRubble.computeBoundingSphere();
      group.add(cRubble);

      addBrazier(-11.5, 13, true);
      addBrazier(11.5, 13, false);
      addBrazier(-11.5, -13, false);
      addBrazier(11.5, -13, true);

      [-1, 1].forEach((side) => {
        const rx = side * (zone.halfWidth - 3.6);
        if (!isSegZone || (isInsideSeg(rx, 5.5, 1.8) && isClearOfDoors(rx, 5.5, 5.8))) {
          const rack = new THREE.Group();
          const frameL = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.6, 0.14), oakMat);
          frameL.position.set(0, 0.8, -0.9);
          const frameR = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.6, 0.14), oakMat);
          frameR.position.set(0, 0.8, 0.9);
          const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, 2.0), oakMat);
          crossbar.position.set(0, 1.15, 0);
          rack.add(frameL, frameR, crossbar);
          for (let s = -0.6; s <= 0.6; s += 0.4) {
            const spear = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 5), oakMat);
            spear.position.set(0.1, 1.3, s);
            spear.rotation.z = 0.22;
            const tip = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.34, 4), ironMat);
            tip.position.set(-0.2, 2.62, s);
            tip.rotation.z = 0.22;
            rack.add(spear, tip);
          }
          rack.position.set(rx, sampleTerrainBaseY(zone, rx, 5.5), 5.5);
          rack.rotation.y = side > 0 ? Math.PI : 0;
          group.add(rack);
          addObstacle(rx, 5.5, 0.8, 1.0, 2.6);
        }

        const dx = side * (zone.halfWidth - 5.2);
        if (!isSegZone || (isInsideSeg(dx, -6.5, 1.6) && isClearOfDoors(dx, -6.5, 5.5))) {
          const dummy = new THREE.Group();
          const dPost = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 2.1, 6), oakMat);
          dPost.position.y = 1.05;
          const dCross = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.16, 0.16), oakMat);
          dCross.position.y = 1.48;
          const dBody = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.72, 8), oakMat);
          dBody.position.y = 1.35;
          dummy.add(dPost, dCross, dBody);
          dummy.position.set(dx, sampleTerrainBaseY(zone, dx, -6.5), -6.5);
          group.add(dummy);
          addObstacle(dx, -6.5, 0.6, 0.6, 2.2);
        }

        const bx = side * (zone.halfWidth - 2.6);
        if (!isSegZone || (isInsideSeg(bx, -13.5, 1.8) && isClearOfDoors(bx, -13.5, 5.5))) {
          const by = sampleTerrainBaseY(zone, bx, -13.5);
          const benchTop = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.18, 3.2), stoneMat);
          benchTop.position.set(bx, by + 0.56, -13.5);
          const legA = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.52, 0.35), stoneMat);
          legA.position.set(bx, by + 0.26, -14.7);
          const legB = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.52, 0.35), stoneMat);
          legB.position.set(bx, by + 0.26, -12.3);
          group.add(benchTop, legA, legB);
          addObstacle(bx, -13.5, 0.65, 1.65, 1.2);
        }
      });
    } else if (zone.kind === 'nave') {
      // Woven crimson processional carpet along main center aisle (kept cleanly inside walkable nave corridor)
      const doorX = zone.northDoor?.x ?? 0;
      const runner = new THREE.Mesh(new THREE.PlaneGeometry(4.8, len - 2), carpetMat);
      runner.rotation.x = -Math.PI / 2;
      runner.position.set(0, 0.045, midZ);
      runner.receiveShadow = true;
      group.add(runner);

      // Stained-glass rose window crowning the northern portal
      const roseTex = createStainedGlassTexture(accentHexStr);
      const rose = new THREE.Mesh(
        new THREE.CircleGeometry(6.8, 40),
        new THREE.MeshBasicMaterial({
          map: roseTex,
          transparent: true,
          opacity: 0.64,
          side: THREE.DoubleSide,
        }),
      );
      rose.position.set(doorX, 12.6, zone.zEnd - 1.2);
      group.add(rose);

      if (!isSegZone) {
        // Rectangular unsegmented nave outer walls
        [-1, 1].forEach((side) => {
          const naveWall = new THREE.Mesh(new THREE.BoxGeometry(1.6, 17.5, len + 2), stoneMat);
          naveWall.position.set(side * (zone.halfWidth + 0.9), 8.75, midZ);
          naveWall.receiveShadow = true;
          group.add(naveWall);
          const trim = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.2, len + 2), stoneMat);
          trim.position.set(side * (zone.halfWidth + 0.35), 0.6, midZ);
          group.add(trim);
        });
      }

      // Compute walkable half-width at each Z bay so pews, candelabras, and braziers fit cleanly inside ANY nave corridor (like The Black Spire)
      const getNaveHalfWAtZ = (qz: number) => {
        if (!segs) return zone.halfWidth;
        const hit = segs.find((s) => qz >= s.zMin + 1 && qz <= s.zMax - 1 && 0 >= s.xMin && 0 <= s.xMax);
        return hit ? Math.min(Math.abs(hit.xMin), Math.abs(hit.xMax)) : Math.min(14, zone.halfWidth);
      };

      for (let z = zone.zStart - 7; z >= zone.zEnd + 7; z -= 9.5) {
        const localW = getNaveHalfWAtZ(z);
        [-1, 1].forEach((side) => {
          if (!isSegZone) {
            const pilaster = new THREE.Mesh(
              new THREE.LatheGeometry([
                new THREE.Vector2(1.18, 0),
                new THREE.Vector2(0.85, 1.4),
                new THREE.Vector2(0.68, 15.8),
                new THREE.Vector2(1.22, 17.2),
              ], 10),
              stoneMat,
            );
            pilaster.position.set(side * (zone.halfWidth - 0.55), 0, z);
            pilaster.castShadow = true;
            group.add(pilaster);
            const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.45, 5.4), bannerMat);
            ban.position.set(side * (zone.halfWidth - 1.45), 5.8, z);
            ban.rotation.y = side * -Math.PI * 0.5;
            group.add(ban);
            const lancet = new THREE.Mesh(
              new THREE.PlaneGeometry(2.2, 7.6),
              new THREE.MeshBasicMaterial({
                map: roseTex,
                transparent: true,
                opacity: 0.54,
                side: THREE.DoubleSide,
              }),
            );
            lancet.position.set(side * (zone.halfWidth - 0.15), 8.2, z + 4.6);
            lancet.rotation.y = side * -Math.PI / 2;
            group.add(lancet);
          }

          // Carved gothic dark-oak pews tucked neatly inside local corridor bounds (clear of side alcove openings!)
          const pewX = side * Math.min(localW * 0.56, Math.max(7.2, localW - 5.2));
          const pewZ = z + 3.2;
          if (
            isClearOfDoors(pewX, pewZ, 7.5) &&
            (!isSegZone || (isInsideSeg(pewX, pewZ, 2.6) && isInsideSeg(pewX + side * 2.2, pewZ, 0.8)))
          ) {
            const pew = new THREE.Group();
            const seat = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 0.72), oakMat);
            seat.position.y = 0.58;
            const back = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.92, 0.12), oakMat);
            back.position.set(0, 0.98, 0.34);
            [-1.55, 1.55].forEach((px) => {
              const end = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.1, 0.8), oakMat);
              end.position.set(px, 0.55, 0);
              pew.add(end);
            });
            pew.add(seat, back);
            pew.position.set(pewX, sampleTerrainBaseY(zone, pewX, pewZ), pewZ);
            pew.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
            group.add(pew);
            addObstacle(pewX, pewZ, 1.75, 0.45, 1.5);
          }
        });
        addCandelabra(-(localW - 2.6), z + 1.8);
        addCandelabra(localW - 2.6, z + 1.8);
        addBrazier(-(localW - 1.8), z, Math.abs(z) < 6);
        addBrazier(localW - 1.8, z, Math.abs(z + 9.5) < 6);
      }

      // Elevated stone pulpit/lectern & brass baptismal font tucked inside local nave corridor
      const endW = getNaveHalfWAtZ(-4.5);
      const pulX = -(endW - 3.6);
      if ((!isSegZone || isInsideSeg(pulX, -4.5, 2.0)) && isClearOfDoors(pulX, -4.5, 6.0)) {
        const pulpit = new THREE.Group();
        const pPed = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.78, 2.2, 8), stoneMat);
        pPed.position.y = 1.1;
        const pTub = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 0.85, 1.35, 8), oakMat);
        pTub.position.y = 2.6;
        const pBook = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.1, 0.38), brassMat);
        pBook.position.set(0.55, 3.38, 0);
        pBook.rotation.z = -0.35;
        pulpit.add(pPed, pTub, pBook);
        pulpit.position.set(pulX, sampleTerrainBaseY(zone, pulX, -4.5), -4.5);
        group.add(pulpit);
        addObstacle(pulX, -4.5, 1.2, 1.2, 3.8);
      }

      const fontX = endW - 3.6;
      if ((!isSegZone || isInsideSeg(fontX, -4.5, 2.0)) && isClearOfDoors(fontX, -4.5, 6.0)) {
        const font = new THREE.Mesh(new THREE.LatheGeometry([
          new THREE.Vector2(0.75, 0),
          new THREE.Vector2(0.32, 0.35),
          new THREE.Vector2(0.28, 1.1),
          new THREE.Vector2(0.95, 1.48),
          new THREE.Vector2(0.82, 1.62),
        ], 12), stoneMat);
        font.position.set(fontX, sampleTerrainBaseY(zone, fontX, -4.5), -4.5);
        group.add(font);
        addObstacle(fontX, -4.5, 1.0, 1.0, 2.0);
      }

      const northW = getNaveHalfWAtZ(zone.zEnd + 4);
      [-1, 1].forEach((side) => {
        for (let p = 0; p < 7; p++) {
          const px = doorX + side * (Math.min(northW - 1.8, 7.2) + p * 0.28);
          if (isSegZone && !isInsideSeg(px, zone.zEnd + 1.4, 0.9)) continue;
          const ph = 4.6 + (3 - Math.abs(p - 3)) * 1.45;
          const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, ph, 8), brassMat);
          pipe.position.set(px, 3.6 + ph / 2, zone.zEnd + 1.4);
          group.add(pipe);
        }

        const sarcX = side * (getNaveHalfWAtZ(10.5) - 2.1);
        if (!isSegZone || (isInsideSeg(sarcX, 10.5, 1.6) && isClearOfDoors(sarcX, 10.5, 5.5))) {
          const sy = sampleTerrainBaseY(zone, sarcX, 10.5);
          const sarc = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.05, 2.8), stoneMat);
          sarc.position.set(sarcX, sy + 0.525, 10.5);
          const sarcLid = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.22, 2.95), stoneMat);
          sarcLid.position.set(sarcX, sy + 1.15, 10.5);
          group.add(sarc, sarcLid);
          addObstacle(sarcX, 10.5, 0.85, 1.5, 1.5);
        }
      });

      if (!isSegZone || isInsideSeg(-4.8, 11.2, 2.2)) {
        const fallenPew = new THREE.Group();
        const fSeat = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.14, 0.7), oakMat);
        fSeat.position.y = 0.4;
        const fBack = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.9, 0.12), oakMat);
        fBack.position.set(0, 0.85, 0.34);
        fallenPew.add(fSeat, fBack);
        fallenPew.position.set(-4.8, sampleTerrainBaseY(zone, -4.8, 11.2) + 0.32, 11.2);
        fallenPew.rotation.set(1.18, 0.35, 0.12);
        group.add(fallenPew);
      }

      const nCandle = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.05, 0.06, 0.38, 6), new THREE.MeshStandardMaterial({ color: 0xe6d8be, roughness: 0.92 }), 24);
      const nFlame = new THREE.InstancedMesh(new THREE.ConeGeometry(0.045, 0.14, 5), candleFlameMat, 24);
      const nd = new THREE.Object3D();
      for (let i = 0; i < 24; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const cz = THREE.MathUtils.lerp(zone.zStart - 8, zone.zEnd + 6, i / 23);
        const cx = side * (2.85 + (i % 2) * 0.45);
        if (isSegZone && !isInsideSeg(cx, cz, 1.2)) {
          nd.scale.setScalar(0);
          nd.updateMatrix();
          nCandle.setMatrixAt(i, nd.matrix);
          nFlame.setMatrixAt(i, nd.matrix);
        } else {
          const cy = sampleTerrainBaseY(zone, cx, cz);
          const hs = 0.6 + (i % 3) * 0.4;
          nd.position.set(cx, cy + 0.19 * hs, cz);
          nd.scale.set(1, hs, 1);
          nd.updateMatrix();
          nCandle.setMatrixAt(i, nd.matrix);
          nd.position.y = cy + 0.38 * hs + 0.06;
          nd.scale.setScalar(1);
          nd.updateMatrix();
          nFlame.setMatrixAt(i, nd.matrix);
        }
      }
      nCandle.computeBoundingSphere();
      nFlame.computeBoundingSphere();
      group.add(nCandle, nFlame);
    }
  }

  // Grounded, non-obstructing storytelling props along outer perimeters & alcoves (clear center sightlines!)
  {
    const propGroup = new THREE.Group();
    const canPlaceProp = (px: number, pz: number, margin = 1.4, doorR = 5.6) =>
      (!isSegZone || isInsideSeg(px, pz, margin)) && isClearOfDoors(px, pz, doorR);

    const shieldMat = new THREE.MeshStandardMaterial({
      color: 0x3b353e,
      metalness: 0.72,
      roughness: 0.46,
    });
    const crateMat = new THREE.MeshStandardMaterial({
      color: 0x3b2c22,
      roughness: 0.9,
      metalness: 0.06,
    });
    const urnMat = new THREE.MeshStandardMaterial({
      color: 0x26212b,
      roughness: 0.52,
      metalness: 0.58,
    });
    const addFallenShield = (x: number, z: number, ry: number) => {
      if (!canPlaceProp(x, z, 1.3, 5.4)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.54, 0.08, 6), shieldMat);
      sh.rotation.set(0.22, ry, 0.14);
      sh.position.set(x, gy + 0.12, z);
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), brassMat);
      boss.position.set(x, gy + 0.18, z);
      const sword = new THREE.Mesh(new THREE.BoxGeometry(0.065, 1.45, 0.025), ironMat);
      sword.position.set(x + 0.32, gy + 0.62, z + 0.14);
      sword.rotation.set(0.18, ry, -0.26);
      const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.05, 0.045), brassMat);
      hilt.position.set(x + 0.45, gy + 1.12, z + 0.22);
      hilt.rotation.set(0.18, ry, -0.26);
      propGroup.add(sh, boss, sword, hilt);
    };
    const addCrateCluster = (x: number, z: number, ry: number) => {
      if (!canPlaceProp(x, z, 1.6, 5.8)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const c1 = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.95, 1.05), crateMat);
      c1.position.set(x, gy + 0.475, z);
      c1.rotation.y = ry;
      const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.38, 1.08, 10), crateMat);
      b1.position.set(x + Math.cos(ry) * 0.95, gy + 0.54, z + Math.sin(ry) * 0.85);
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.37, 0.025, 5, 12), ironMat);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.set(b1.position.x, gy + 0.82, b1.position.z);
      propGroup.add(c1, b1, hoop);
      addObstacle(x, z, 1.05, 0.95, gy + 1.5);
    };
    const addEmberUrn = (x: number, z: number) => {
      if (!canPlaceProp(x, z, 1.3, 5.4)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const urn = new THREE.Mesh(
        new THREE.LatheGeometry([
          new THREE.Vector2(0.42, 0),
          new THREE.Vector2(0.24, 0.28),
          new THREE.Vector2(0.56, 0.78),
          new THREE.Vector2(0.46, 1.24),
          new THREE.Vector2(0.58, 1.38),
        ], 10),
        urnMat,
      );
      urn.position.set(x, gy, z);
      const glow = new THREE.Mesh(
        new THREE.CircleGeometry(0.34, 10),
        new THREE.MeshBasicMaterial({ color: region.brazierColor, toneMapped: false }),
      );
      glow.rotation.x = -Math.PI / 2;
      glow.position.set(x, gy + 1.36, z);
      propGroup.add(urn, glow);
      addObstacle(x, z, 0.65, 0.65, gy + 1.8);
    };
    const addBollard = (x: number, z: number) => {
      if (!canPlaceProp(x, z, 1.1, 5.2)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 1.05, 8), stoneMat);
      post.position.set(x, gy + 0.525, z);
      const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), brassMat);
      cap.position.set(x, gy + 1.15, z);
      propGroup.add(post, cap);
      addObstacle(x, z, 0.35, 0.35, gy + 1.5);
    };
    const addRuneStone = (x: number, z: number, ry: number) => {
      if (!canPlaceProp(x, z, 1.3, 5.5)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const slab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.2, 0.36), stoneMat);
      slab.position.set(x, gy + 1.05, z);
      slab.rotation.set(0.06, ry, 0.05);
      const rune = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 1.1), candleFlameMat);
      rune.position.set(x + Math.sin(ry) * 0.2, gy + 1.18, z + Math.cos(ry) * 0.2);
      rune.rotation.y = ry;
      propGroup.add(slab, rune);
      addObstacle(x, z, 0.55, 0.55, gy + 2.5);
    };

    const bannerClothMat = new THREE.MeshStandardMaterial({
      color: region.bossColor,
      roughness: 0.86,
      metalness: 0.1,
      side: THREE.DoubleSide,
    });
    const bonePropMat = new THREE.MeshStandardMaterial({
      color: 0xbcb19f,
      roughness: 0.84,
      metalness: 0.04,
    });
    const addWarBanner = (x: number, z: number, ry: number, tall = 4.6) => {
      if (!canPlaceProp(x, z, 1.2, 5.6)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const b = new THREE.Group();
      b.position.set(x, gy, z);
      b.rotation.y = ry;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.34, 0.24, 8), stoneMat);
      base.position.y = 0.12;
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.06, tall, 8), ironMat);
      pole.position.y = tall * 0.5;
      const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), brassMat);
      finial.scale.set(0.75, 1.75, 0.75);
      finial.position.y = tall + 0.18;
      const cross = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.18, 6), brassMat);
      cross.rotation.z = Math.PI / 2;
      cross.position.y = tall - 0.55;
      const clothGeo = new THREE.PlaneGeometry(0.95, 2.35, 3, 6);
      const cpos = clothGeo.attributes.position;
      for (let i = 0; i < cpos.count; i++) {
        const py = cpos.getY(i);
        const px = cpos.getX(i);
        cpos.setZ(i, Math.sin(py * 2.2) * 0.08 + Math.cos(px * 4) * 0.03);
      }
      clothGeo.computeVertexNormals();
      const cloth = new THREE.Mesh(clothGeo, bannerClothMat);
      cloth.position.set(0, tall - 1.72, 0.06);
      b.add(base, pole, finial, cross, cloth);
      propGroup.add(b);
      animatedProps.push({
        obj: cloth,
        kind: 'banner',
        phase: x * 0.37 + z * 0.21,
        baseRotX: 0.04,
      });
    };
    const addBrokenColumn = (x: number, z: number, h: number, ry: number) => {
      if (!canPlaceProp(x, z, 1.6, 5.8)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const col = new THREE.Group();
      col.position.set(x, gy, z);
      col.rotation.y = ry;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.42, 1.42), stoneMat);
      plinth.position.y = 0.21;
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.58, h, 10), stoneMat);
      shaft.position.y = 0.42 + h * 0.5;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.58, 0.08, 6, 12), stoneMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 0.46;
      const drum = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.5, 0.92, 10), stoneMat);
      drum.rotation.set(Math.PI * 0.48, 0.4, 0.22);
      drum.position.set(1.02, 0.44, 0.52);
      col.add(plinth, shaft, rim, drum);
      propGroup.add(col);
      addObstacle(x, z, 0.85, 0.85, gy + h + 1.0);
    };
    const addWeaponRack = (x: number, z: number, ry: number) => {
      if (!canPlaceProp(x, z, 1.5, 5.8)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const wr = new THREE.Group();
      wr.position.set(x, gy, z);
      wr.rotation.y = ry;
      [-0.75, 0.75].forEach((sx) => {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.65, 0.14), crateMat);
        leg.position.set(sx, 0.825, 0);
        const foot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.12, 0.68), crateMat);
        foot.position.set(sx, 0.06, 0);
        wr.add(leg, foot);
      });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.1, 0.1), crateMat);
      bar.position.y = 1.18;
      wr.add(bar);
      [-0.5, -0.16, 0.18, 0.52].forEach((sx, idx) => {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 2.25, 5), crateMat);
        shaft.position.set(sx, 1.12, 0.08);
        shaft.rotation.set(-0.18, 0, (idx - 1.5) * 0.05);
        const head = new THREE.Mesh(new THREE.ConeGeometry(0.065, 0.34, 4), ironMat);
        head.position.set(sx + (idx - 1.5) * 0.05, 2.34, -0.12);
        head.rotation.x = -0.18;
        wr.add(shaft, head);
      });
      propGroup.add(wr);
      addObstacle(x, z, 0.82, 0.55, gy + 2.4);
    };
    const addBoneCairn = (x: number, z: number, ry: number) => {
      if (!canPlaceProp(x, z, 1.2, 5.4)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const bc = new THREE.Group();
      bc.position.set(x, gy, z);
      bc.rotation.y = ry;
      const mound = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.62, 7), stoneMat);
      mound.position.y = 0.28;
      bc.add(mound);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), bonePropMat);
        skull.position.set(Math.cos(a) * 0.42, 0.28 + (i % 2) * 0.12, Math.sin(a) * 0.42);
        skull.rotation.set(0.2 * i, a, 0.1);
        bc.add(skull);
      }
      const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.058, 0.34, 6), bonePropMat);
      candle.position.set(0, 0.72, 0);
      const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), candleFlameMat);
      flame.position.set(0, 0.96, 0);
      bc.add(candle, flame);
      propGroup.add(bc);
    };
    const addIronChainCoil = (x: number, z: number) => {
      if (!canPlaceProp(x, z, 1.1, 5.2)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const coil = new THREE.Group();
      coil.position.set(x, gy, z);
      const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.56, 6), ironMat);
      stake.position.y = 0.28;
      coil.add(stake);
      for (let i = 0; i < 4; i++) {
        const link = new THREE.Mesh(new THREE.TorusGeometry(0.26 + (i % 2) * 0.05, 0.052, 6, 12), ironMat);
        link.rotation.x = Math.PI / 2;
        link.position.set(0.22 + i * 0.06, 0.08 + i * 0.05, i * 0.04);
        coil.add(link);
      }
      propGroup.add(coil);
    };
    const addObelisk = (x: number, z: number, ry: number) => {
      if (!canPlaceProp(x, z, 1.5, 5.8)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const ob = new THREE.Group();
      ob.position.set(x, gy, z);
      ob.rotation.y = ry;
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.48, 1.18), stoneMat);
      base.position.y = 0.24;
      const spire = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.44, 3.6, 4), stoneMat);
      spire.rotation.y = Math.PI / 4;
      spire.position.y = 2.28;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.48, 4), brassMat);
      tip.rotation.y = Math.PI / 4;
      tip.position.y = 4.32;
      const sigil = new THREE.Mesh(new THREE.BoxGeometry(0.07, 1.65, 0.04), candleFlameMat);
      sigil.position.set(0, 2.2, 0.29);
      ob.add(base, spire, tip, sigil);
      propGroup.add(ob);
      addObstacle(x, z, 0.65, 0.65, gy + 4.5);
    };
    const addHangingCage = (x: number, z: number, ry: number) => {
      if (!canPlaceProp(x, z, 1.6, 6.0)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const g = new THREE.Group();
      g.position.set(x, gy, z);
      g.rotation.y = ry;
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.56, 0.32, 8), stoneMat);
      base.position.y = 0.16;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 5.2, 7), ironMat);
      post.position.y = 2.6;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.12, 0.14), ironMat);
      arm.position.set(0.75, 5.05, 0);
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.08, 0.1), ironMat);
      brace.position.set(0.32, 4.68, 0);
      brace.rotation.z = Math.PI * 0.25;
      const cagePivot = new THREE.Group();
      cagePivot.position.set(1.42, 5.0, 0);
      const chain = createLinkedChain([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(0, -1.08, 0),
      ], 6, 0.048, 0.012, ironMat);
      const topCap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.1, 8), ironMat);
      topCap.position.y = -1.16;
      const botCap = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.42, 0.1, 8), ironMat);
      botCap.position.y = -2.42;
      cagePivot.add(chain, topCap, botCap);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.24, 5), ironMat);
        bar.position.set(Math.cos(a) * 0.42, -1.79, Math.sin(a) * 0.42);
        cagePivot.add(bar);
      }
      const skull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.16, 0), bonePropMat);
      skull.position.set(0, -2.2, 0);
      cagePivot.add(skull);
      g.add(base, post, arm, brace, cagePivot);
      propGroup.add(g);
      addObstacle(x, z, 0.52, 0.52, gy + 5.2);
      animatedProps.push({
        obj: cagePivot,
        kind: 'cage',
        phase: x * 0.29 + z * 0.41,
        baseRotZ: 0,
      });
    };
    const addGargoylePlinth = (x: number, z: number, ry: number) => {
      if (!canPlaceProp(x, z, 1.5, 5.8)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const g = new THREE.Group();
      g.position.set(x, gy, z);
      g.rotation.y = ry;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.85, 1.38), stoneMat);
      plinth.position.y = 0.925;
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.22, 1.62), stoneMat);
      cap.position.y = 1.92;
      const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.56, 6, 10), stoneMat);
      body.position.set(0, 2.48, 0.04);
      body.rotation.x = 0.46;
      const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.22, 0), stoneMat);
      head.position.set(0, 2.86, 0.28);
      const wingL = createCurvedHorn(-1, 1.15, 0.65, -0.52, 0.14, stoneMat);
      wingL.position.set(-0.18, 2.66, -0.14);
      const wingR = createCurvedHorn(1, 1.15, 0.65, -0.52, 0.14, stoneMat);
      wingR.position.set(0.18, 2.66, -0.14);
      const eyeGlowL = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), candleFlameMat);
      eyeGlowL.position.set(-0.08, 2.88, 0.46);
      const eyeGlowR = eyeGlowL.clone();
      eyeGlowR.position.x = 0.08;
      g.add(plinth, cap, body, head, wingL, wingR, eyeGlowL, eyeGlowR);
      propGroup.add(g);
      addObstacle(x, z, 0.85, 0.85, gy + 3.3);
    };
    const addRitualAltar = (x: number, z: number, ry: number) => {
      if (!canPlaceProp(x, z, 1.8, 6.0)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const g = new THREE.Group();
      g.position.set(x, gy, z);
      g.rotation.y = ry;
      const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 1.62), stoneMat);
      step.position.y = 0.11;
      const table = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.02, 1.12), stoneMat);
      table.position.y = 0.72;
      const cloth = new THREE.Mesh(new THREE.BoxGeometry(0.88, 1.06, 1.16), bannerClothMat);
      cloth.position.y = 0.72;
      const chalice = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.06, 0.34, 8), brassMat);
      chalice.position.set(0, 1.4, 0);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), candleFlameMat);
      orb.position.set(0, 1.88, 0);
      [-0.74, 0.74].forEach((cx) => {
        const c = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.42, 6), bonePropMat);
        c.position.set(cx, 1.42, 0.28);
        const f = new THREE.Mesh(new THREE.OctahedronGeometry(0.065, 0), candleFlameMat);
        f.position.set(cx, 1.72, 0.28);
        g.add(c, f);
      });
      g.add(step, table, cloth, chalice, orb);
      propGroup.add(g);
      addObstacle(x, z, 1.15, 0.9, gy + 2.2);
      animatedProps.push({
        obj: orb,
        kind: 'orb',
        phase: x * 0.4 + z * 0.3,
        baseY: 1.88,
      });
    };
    const addImpaledStandards = (x: number, z: number, ry: number) => {
      if (!canPlaceProp(x, z, 1.3, 5.4)) return;
      const gy = sampleTerrainBaseY(zone, x, z);
      const g = new THREE.Group();
      g.position.set(x, gy, z);
      g.rotation.y = ry;
      const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.56, 0.08, 7), ironMat);
      shield.rotation.set(0.42, 0.3, 0.15);
      shield.position.set(0.24, 0.38, 0.18);
      const trim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.036, 5, 7), brassMat);
      trim.position.copy(shield.position);
      trim.rotation.copy(shield.rotation);
      g.add(shield, trim);
      const spears = [
        { px: -0.25, pz: 0, rx: 0.22, rz: 0.14, h: 3.1 },
        { px: 0.15, pz: -0.28, rx: -0.18, rz: -0.2, h: 2.8 },
        { px: 0.38, pz: 0.1, rx: 0.12, rz: -0.26, h: 2.5 },
      ];
      spears.forEach((sp) => {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, sp.h, 5), crateMat);
        shaft.position.set(sp.px, sp.h * 0.45, sp.pz);
        shaft.rotation.set(sp.rx, 0, sp.rz);
        const head = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.36, 4), ironMat);
        head.position.set(sp.px - Math.sin(sp.rz) * (sp.h * 0.48), sp.h * 0.92, sp.pz + Math.sin(sp.rx) * (sp.h * 0.48));
        head.rotation.set(sp.rx, 0, sp.rz);
        g.add(shaft, head);
      });
      const pennant = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 1.05, 2, 4), bannerClothMat);
      pennant.position.set(-0.22, 2.38, 0.26);
      g.add(pennant);
      propGroup.add(g);
      animatedProps.push({
        obj: pennant,
        kind: 'banner',
        phase: x * 0.52 + z * 0.19,
        baseRotX: 0.06,
      });
    };

    if (zone.kind === 'forest') {
      const edgeX = zone.halfWidth - 3.6;
      for (let z = -28; z <= 28; z += 14) {
        addRuneStone(-edgeX, z, 0.9);
        addRuneStone(edgeX, z + 5, -0.9);
        addFallenShield(-edgeX + 2.8, z + 4.5, z * 0.3);
        addFallenShield(edgeX - 2.8, z - 3.5, -z * 0.2);
        addBoneCairn(-edgeX + 1.8, z - 4.2, z * 0.4);
        addBrokenColumn(edgeX - 0.8, z - 6.0, 2.1 + (Math.abs(z) % 2) * 0.7, z * 0.5);
      }
      addWarBanner(-edgeX + 1.4, -18, 0.45);
      addWarBanner(edgeX - 1.4, 18, -0.45);
      addHangingCage(-edgeX + 0.6, 6, 0.25);
      addRitualAltar(edgeX - 1.5, -14, -Math.PI * 0.5);
      addImpaledStandards(-edgeX + 2.4, -26, 0.4);
      addGargoylePlinth(edgeX - 0.4, 24, -Math.PI * 0.55);
    } else if (zone.kind === 'bridge') {
      const edgeX = zone.halfWidth - 1.8;
      for (let z = -30; z <= 30; z += 12) {
        addBollard(-edgeX, z);
        addBollard(edgeX, z);
        if (Math.abs(z) % 24 === 6) {
          addWarBanner(-edgeX + 0.4, z, Math.PI * 0.5, 4.9);
          addWarBanner(edgeX - 0.4, z, -Math.PI * 0.5, 4.9);
        }
        addIronChainCoil(z % 24 === 0 ? -edgeX + 1.1 : edgeX - 1.1, z + 2.4);
      }
      addFallenShield(-edgeX + 1.4, -8, 0.4);
      addFallenShield(edgeX - 1.4, 14, -0.5);
      addWeaponRack(-edgeX + 1.6, 20, Math.PI * 0.45);
      addHangingCage(-edgeX + 0.2, -16, 0.1);
      addHangingCage(edgeX - 0.2, 16, Math.PI - 0.1);
      addGargoylePlinth(-edgeX + 0.2, 0, Math.PI * 0.5);
      addGargoylePlinth(edgeX - 0.2, 0, -Math.PI * 0.5);
      addImpaledStandards(edgeX - 1.2, -22, -0.4);
    } else if (zone.kind === 'city') {
      const edgeX = zone.halfWidth - 3.2;
      for (let z = -28; z <= 28; z += 14) {
        addCrateCluster(-edgeX, z, 0.2);
        addCrateCluster(edgeX - 1.2, z + 4, 2.4);
        addEmberUrn(-edgeX + 1.6, z + 6.5);
        addEmberUrn(edgeX - 1.6, z - 5.5);
        addWarBanner(-edgeX + 0.8, z - 4.0, Math.PI * 0.5, 5.0);
        addWeaponRack(edgeX - 1.4, z - 2.0, -Math.PI * 0.48);
      }
      addBrokenColumn(-edgeX + 2.2, -16, 2.8, 0.5);
      addBrokenColumn(edgeX - 2.2, 16, 2.4, -0.7);
      addHangingCage(-edgeX + 0.6, 12, 0.2);
      addGargoylePlinth(edgeX - 0.8, -14, -Math.PI * 0.5);
      addImpaledStandards(-edgeX + 1.8, -22, 0.35);
      addRitualAltar(edgeX - 1.6, 22, -Math.PI * 0.5);
    } else if (zone.kind === 'graveyard') {
      const edgeX = zone.halfWidth - 3.8;
      for (let z = -28; z <= 28; z += 14) {
        addEmberUrn(-edgeX, z);
        addEmberUrn(edgeX, z + 4);
        addRuneStone(-edgeX + 2.2, z + 6, 1.3);
        addRuneStone(edgeX - 2.2, z - 4, -1.3);
        addBoneCairn(-edgeX + 1.1, z - 5.2, z * 0.25);
        addObelisk(edgeX - 0.9, z + 7.2, -0.4);
      }
      addIronChainCoil(-edgeX + 2.0, 2);
      addIronChainCoil(edgeX - 2.0, -10);
      addHangingCage(-edgeX + 0.4, -16, 0.15);
      addRitualAltar(-edgeX + 1.6, 16, Math.PI * 0.5);
      addGargoylePlinth(edgeX - 0.8, -20, -Math.PI * 0.5);
      addImpaledStandards(edgeX - 1.8, 12, -0.35);
    } else if (zone.kind === 'courtyard') {
      const edgeX = zone.halfWidth - 3.4;
      for (let z = -26; z <= 26; z += 13) {
        addCrateCluster(-edgeX, z, 0.35);
        addCrateCluster(edgeX - 1.0, z, 2.1);
        addFallenShield(-edgeX + 2.6, z + 5, 0.5);
        addFallenShield(edgeX - 2.6, z - 4, -0.4);
        addWeaponRack(-edgeX + 1.8, z - 4.5, Math.PI * 0.48);
        addWarBanner(edgeX - 1.1, z + 5.5, -Math.PI * 0.5, 5.1);
      }
      addBrokenColumn(-edgeX + 1.5, -14, 3.2, 0.2);
      addObelisk(edgeX - 1.5, 14, -0.6);
      addGargoylePlinth(-edgeX + 0.8, 18, Math.PI * 0.5);
      addGargoylePlinth(edgeX - 0.8, -18, -Math.PI * 0.5);
      addImpaledStandards(-edgeX + 2.2, 6, 0.3);
      addHangingCage(edgeX - 0.4, 2, Math.PI);
    } else if (zone.kind === 'nave') {
      const edgeX = zone.halfWidth - 2.6;
      for (let z = -28; z <= 28; z += 14) {
        addEmberUrn(-edgeX, z + 4);
        addEmberUrn(edgeX, z + 4);
        addFallenShield(-edgeX + 2.1, z - 3, 0.6);
        addFallenShield(edgeX - 2.1, z - 3, -0.6);
        addWarBanner(-edgeX + 0.5, z - 6.5, Math.PI * 0.5, 5.4);
        addWarBanner(edgeX - 0.5, z - 6.5, -Math.PI * 0.5, 5.4);
        addBoneCairn(z % 28 === 0 ? -edgeX + 2.3 : edgeX - 2.3, z + 1.2, 0.8);
      }
      addBrokenColumn(-edgeX + 1.8, 12, 2.9, 0.4);
      addBrokenColumn(edgeX - 1.8, -12, 2.9, -0.4);
      addRitualAltar(-edgeX + 1.6, -18, Math.PI * 0.5);
      addRitualAltar(edgeX - 1.6, 18, -Math.PI * 0.5);
      addGargoylePlinth(-edgeX + 0.8, 0, Math.PI * 0.5);
      addGargoylePlinth(edgeX - 0.8, 0, -Math.PI * 0.5);
    } else if (zone.kind === 'sanctum') {
      // Encircle the outer perimeter of the circular throne hall with ceremonial ember urns, banners, obelisks, gargoyles & fallen shields
      const urnR = zone.halfWidth - 4.2;
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2;
        if (Math.sin(a) > 0.78 && Math.abs(Math.cos(a)) < 0.35) continue; // keep southern door clear
        const ux = Math.cos(a) * urnR;
        const uz = Math.sin(a) * urnR;
        addEmberUrn(ux, uz);
        if (i % 2 === 0) {
          addBollard(Math.cos(a + 0.14) * (urnR - 1.4), Math.sin(a + 0.14) * (urnR - 1.4));
          addFallenShield(Math.cos(a - 0.12) * (urnR - 2.2), Math.sin(a - 0.12) * (urnR - 2.2), -a);
          addWarBanner(Math.cos(a + 0.08) * (urnR + 1.2), Math.sin(a + 0.08) * (urnR + 1.2), -a + Math.PI * 0.5, 5.6);
        } else {
          addObelisk(Math.cos(a) * (urnR + 1.1), Math.sin(a) * (urnR + 1.1), -a);
          addIronChainCoil(Math.cos(a - 0.16) * (urnR - 1.6), Math.sin(a - 0.16) * (urnR - 1.6));
          if (i % 3 === 1) {
            addGargoylePlinth(Math.cos(a + 0.18) * (urnR + 0.6), Math.sin(a + 0.18) * (urnR + 0.6), -a - Math.PI * 0.5);
          } else {
            addImpaledStandards(Math.cos(a - 0.12) * (urnR - 1.9), Math.sin(a - 0.12) * (urnR - 1.9), -a);
          }
        }
      }
      addRitualAltar(-urnR + 2.8, 0, Math.PI * 0.5);
      addRitualAltar(urnR - 2.8, 0, -Math.PI * 0.5);
    }

    // Populate wide wings/flanks of multi-segment zones cleanly along segment outer margins
    if (isSegZone && segs) {
      segs.forEach((seg, si) => {
        const sw = seg.xMax - seg.xMin;
        const sd = seg.zMax - seg.zMin;
        const midSegZ = (seg.zMin + seg.zMax) * 0.5;
        if (sw >= 18) {
          [-1, 1].forEach((side) => {
            const fx = side < 0 ? seg.xMin + 2.2 : seg.xMax - 2.2;
            if (Math.abs(fx) < 5.0) return;
            addEmberUrn(fx, midSegZ);
            if (sd >= 16) {
              addWarBanner(fx, midSegZ + side * 4.5, side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5, 4.9);
              addWeaponRack(fx - side * 0.6, midSegZ - side * 4.5, side < 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
            }
          });
        } else if (sd >= 22) {
          const midSegX = (seg.xMin + seg.xMax) * 0.5;
          if (Math.abs(midSegX) >= 6.0) {
            addBrokenColumn(seg.xMin + 2.1, midSegZ - 4, 2.6, si * 0.4);
            addGargoylePlinth(seg.xMax - 2.1, midSegZ + 4, -Math.PI * 0.5);
          }
        }
      });
    }

    // Kingdom-signature outer environmental landmarks for all non-sanctum zones
    if (zone.kind !== 'sanctum') {
      const kEdgeX = zone.halfWidth - 2.4;
      if (region.id === 'ashen_throne') {
        const emberGlowMat = new THREE.MeshBasicMaterial({ color: 0xff5a22, toneMapped: false });
        for (let z = -28; z <= 28; z += 18) {
          [-kEdgeX, kEdgeX].forEach((sx, si) => {
            const pz = z + si * 6;
            if (!canPlaceProp(sx, pz, 1.3, 5.5)) return;
            const gy = sampleTerrainBaseY(zone, sx, pz);
            const pit = new THREE.Mesh(new THREE.RingGeometry(0.45, 0.92, 10), emberGlowMat);
            pit.rotation.x = -Math.PI / 2;
            pit.position.set(sx, gy + 0.06, pz);
            propGroup.add(pit);
          });
        }
      } else if (region.id === 'weeping_forest') {
        const tealLanMat = new THREE.MeshBasicMaterial({ color: 0x5ff0cc, toneMapped: false });
        for (let z = -26; z <= 26; z += 17) {
          [-kEdgeX, kEdgeX].forEach((sx, si) => {
            const pz = z + si * 5;
            if (!canPlaceProp(sx, pz, 1.3, 5.5)) return;
            const gy = sampleTerrainBaseY(zone, sx, pz);
            const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 3.2, 6), ironMat);
            post.position.set(sx, gy + 1.6, pz);
            const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), tealLanMat);
            orb.position.set(sx, gy + 3.35, pz);
            propGroup.add(post, orb);
            animatedProps.push({ obj: orb, kind: 'orb', phase: z * 0.3 + si, baseY: gy + 3.35 });
          });
        }
      } else if (region.id === 'crimson_marches') {
        const magmaMat = new THREE.MeshBasicMaterial({ color: 0xff3b14, toneMapped: false });
        for (let z = -28; z <= 28; z += 19) {
          [-kEdgeX, kEdgeX].forEach((sx, si) => {
            const pz = z + si * 7;
            if (!canPlaceProp(sx, pz, 1.5, 5.6)) return;
            const gy = sampleTerrainBaseY(zone, sx, pz);
            const spire = new THREE.Mesh(new THREE.ConeGeometry(0.68, 3.1, 5), stoneMat);
            spire.position.set(sx, gy + 1.5, pz);
            spire.rotation.z = (si === 0 ? -1 : 1) * 0.18;
            const crack = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.24, 1.8, 5), magmaMat);
            crack.position.set(sx + (si === 0 ? 0.55 : -0.55), gy + 0.7, pz);
            propGroup.add(spire, crack);
            addObstacle(sx, pz, 0.75, 0.75, gy + 3.2);
          });
        }
      } else if (region.id === 'hollow_dominion') {
        const goldPileMat = new THREE.MeshStandardMaterial({ color: 0xd9a838, roughness: 0.28, metalness: 0.9 });
        for (let z = -26; z <= 26; z += 18) {
          [-kEdgeX, kEdgeX].forEach((sx, si) => {
            const pz = z + si * 6;
            if (!canPlaceProp(sx, pz, 1.5, 5.5)) return;
            const gy = sampleTerrainBaseY(zone, sx, pz);
            const hoard = new THREE.Mesh(new THREE.ConeGeometry(1.15, 0.95, 8), goldPileMat);
            hoard.position.set(sx, gy + 0.45, pz);
            propGroup.add(hoard);
          });
        }
      } else if (region.id === 'pale_kingdom') {
        const marbleM = new THREE.MeshStandardMaterial({ color: 0xa69f93, roughness: 0.58, metalness: 0.08 });
        const haloM = new THREE.MeshBasicMaterial({ color: 0xc8a45e });
        for (let z = -26; z <= 26; z += 18) {
          [-kEdgeX, kEdgeX].forEach((sx, si) => {
            const pz = z + si * 6;
            if (!canPlaceProp(sx, pz, 1.4, 5.5)) return;
            const gy = sampleTerrainBaseY(zone, sx, pz);
            const mCol = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 4.2, 10), marbleM);
            mCol.position.set(sx, gy + 2.1, pz);
            const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 6, 16), haloM);
            ring.position.set(sx, gy + 4.7, pz);
            ring.rotation.x = Math.PI / 2;
            propGroup.add(mCol, ring);
            animatedProps.push({ obj: ring, kind: 'orb', phase: z * 0.2 + si, baseY: gy + 4.7 });
            addObstacle(sx, pz, 0.55, 0.55, gy + 4.8);
          });
        }
      } else if (region.id === 'obsidian_depths') {
        const crystalM = new THREE.MeshBasicMaterial({ color: 0xc26eff, toneMapped: false });
        for (let z = -26; z <= 26; z += 17) {
          [-kEdgeX, kEdgeX].forEach((sx, si) => {
            const pz = z + si * 6;
            if (!canPlaceProp(sx, pz, 1.4, 5.5)) return;
            const gy = sampleTerrainBaseY(zone, sx, pz);
            const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), crystalM);
            shard.scale.set(0.65, 2.1, 0.65);
            shard.position.set(sx, gy + 2.1, pz);
            propGroup.add(shard);
            animatedProps.push({ obj: shard, kind: 'orb', phase: z * 0.25 + si, baseY: gy + 2.1 });
            addObstacle(sx, pz, 0.55, 0.55, gy + 3.4);
          });
        }
      } else if (region.id === 'imperial_citadel') {
        const impGoldM = new THREE.MeshStandardMaterial({ color: 0xf0be54, roughness: 0.25, metalness: 0.92 });
        const impFireM = new THREE.MeshBasicMaterial({ color: 0xff3b3b, toneMapped: false });
        for (let z = -28; z <= 28; z += 18) {
          [-kEdgeX, kEdgeX].forEach((sx, si) => {
            const pz = z + si * 5;
            if (!canPlaceProp(sx, pz, 1.3, 5.5)) return;
            const gy = sampleTerrainBaseY(zone, sx, pz);
            const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.36, 3.6, 8), impGoldM);
            stand.position.set(sx, gy + 1.8, pz);
            const flame = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), impFireM);
            flame.position.set(sx, gy + 3.9, pz);
            propGroup.add(stand, flame);
            animatedProps.push({ obj: flame, kind: 'orb', phase: z * 0.3 + si, baseY: gy + 3.9 });
            addObstacle(sx, pz, 0.48, 0.48, gy + 4.1);
          });
        }
      }
    }

    propGroup.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    group.add(propGroup);
  }

  // Exact Critical-Coordinate Perimeter Walls matching zone.segments (eliminates ALL double walls & doorway/corner overlaps)
  if (segs && zone.kind !== 'sanctum') {
    const isInsideAnySeg = (px: number, pz: number, margin = 0.05) =>
      segs.some(
        (s) =>
          px >= s.xMin + margin &&
          px <= s.xMax - margin &&
          pz >= s.zMin + margin &&
          pz <= s.zMax - margin,
      );

    const turnWallGroup = new THREE.Group();
    const curbGlowMat = new THREE.MeshBasicMaterial({
      color: region.brazierColor,
    });
    const wallH =
      zone.kind === 'nave'
        ? 11.4
        : zone.kind === 'courtyard'
        ? 6.4
        : zone.kind === 'city'
        ? 4.8
        : zone.kind === 'bridge'
        ? 1.65
        : 2.55;
    const isInteriorHall = zone.kind === 'nave';
    const isFortressWall = zone.kind === 'courtyard' || zone.kind === 'city';
    const naveRoseTex = isInteriorHall ? createStainedGlassTexture(accentHexStr) : null;
    const lancetMat = naveRoseTex
      ? new THREE.MeshBasicMaterial({
          map: naveRoseTex,
          transparent: true,
          opacity: 0.56,
          side: THREE.DoubleSide,
        })
      : null;

    // Collect every X & Z boundary coordinate (+ doorway clear edges) so overlapping segments split cleanly without protruding across openings
    const xCutsRaw: number[] = [];
    const zCutsRaw: number[] = [];
    for (const s of segs) {
      xCutsRaw.push(s.xMin, s.xMax);
      zCutsRaw.push(s.zMin, s.zMax);
    }
    if (zone.northDoor) {
      xCutsRaw.push(zone.northDoor.x - 5.2, zone.northDoor.x + 5.2);
    }
    if (zone.southDoor) {
      xCutsRaw.push(zone.southDoor.x - 5.2, zone.southDoor.x + 5.2);
    }
    const dedupSorted = (vals: number[]) => {
      const sorted = [...vals].sort((a, b) => a - b);
      const out: number[] = [];
      for (const v of sorted) {
        if (out.length === 0 || v - out[out.length - 1] > 0.05) out.push(v);
      }
      return out;
    };
    const xCuts = dedupSorted(xCutsRaw);
    const zCuts = dedupSorted(zCutsRaw);

    const buildSplitWallSegment = (
      x1: number,
      z1: number,
      x2: number,
      z2: number,
      outX: number,
      outZ: number,
    ) => {
      const isHorizontal = Math.abs(outZ) > 0.5;
      const a0 = isHorizontal ? x1 : z1;
      const a1 = isHorizontal ? x2 : z2;
      const cuts = (isHorizontal ? xCuts : zCuts).filter((c) => c > a0 + 0.05 && c < a1 - 0.05);
      const pts = [a0, ...cuts, a1];

      for (let pi = 0; pi < pts.length - 1; pi++) {
        const subA = pts[pi];
        const subB = pts[pi + 1];
        const subLen = subB - subA;
        if (subLen < 0.28) continue;

        const midCoord = (subA + subB) * 0.5;
        const mx = isHorizontal ? midCoord : x1;
        const mz = isHorizontal ? z1 : midCoord;

        // Keep passage doorways clear
        const nearNorth =
          zone.northDoor && Math.abs(mz - zone.zEnd) < 2.6 && Math.abs(mx - zone.northDoor.x) < 5.25;
        const nearSouth =
          zone.southDoor && Math.abs(mz - zone.zStart) < 2.6 && Math.abs(mx - zone.southDoor.x) < 5.25;
        if (nearNorth || nearSouth) continue;

        // Dual probe: skip any shared boundary OR wall thickness overlapping another walkable segment
        if (isInsideAnySeg(mx + outX * 0.9, mz + outZ * 0.9, 0.02)) continue;
        if (isInsideAnySeg(mx + outX * 0.55, mz + outZ * 0.55, 0.12)) continue;

        const steps = Math.max(1, Math.round(subLen / 5.0));
        const dCoord = subLen / steps;
        for (let i = 0; i < steps; i++) {
          const sa = subA + dCoord * i;
          const ea = subA + dCoord * (i + 1);
          const ma = (sa + ea) * 0.5;
          const bx = isHorizontal ? ma : x1;
          const bz = isHorizontal ? z1 : ma;
          const wallOff = 0.62;
          const wx = bx + outX * wallOff;
          const wz = bz + outZ * wallOff;
          const groundY = Math.min(0, sampleTerrainBaseY(zone, bx - outX * 0.5, bz - outZ * 0.5));
          const skirtDepth = 3.2;
          const fullWallH = wallH + skirtDepth;
          const bayLen = Math.max(0.4, dCoord + 0.18);
          const bw = isHorizontal ? bayLen : 1.24;
          const bd = isHorizontal ? 1.24 : bayLen;

          const wallBlock = new THREE.Mesh(new THREE.BoxGeometry(bw, fullWallH, bd), stoneMat);
          wallBlock.position.set(wx, groundY - skirtDepth + fullWallH * 0.5, wz);
          wallBlock.castShadow = true;
          wallBlock.receiveShadow = true;
          turnWallGroup.add(wallBlock);
          addObstacle(wx, wz, bw * 0.5, bd * 0.5, wallH + 1.5);

          // Coping stone ledge
          const cap = new THREE.Mesh(
            new THREE.BoxGeometry(isHorizontal ? bayLen + 0.12 : 1.48, 0.28, isHorizontal ? 1.48 : bayLen + 0.12),
            stoneMat,
          );
          cap.position.set(wx, wallH + 0.14, wz);
          turnWallGroup.add(cap);

          if (isInteriorHall) {
            // Nave gothic buttress pilaster + inward-facing banner & stained glass lancet
            if (i % 2 === 0 && dCoord >= 2.2) {
              const pilW = isHorizontal ? 0.92 : 1.55;
              const pilD = isHorizontal ? 1.55 : 0.92;
              const pil = new THREE.Mesh(new THREE.BoxGeometry(pilW, wallH + 0.4, pilD), stoneMat);
              pil.position.set(wx - outX * 0.22, wallH * 0.5, wz - outZ * 0.22);
              turnWallGroup.add(pil);

              const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 4.4), bannerMat);
              ban.position.set(bx - outX * 0.25, 5.4, bz - outZ * 0.25);
              ban.rotation.y = isHorizontal ? (outZ > 0 ? Math.PI : 0) : outX > 0 ? -Math.PI / 2 : Math.PI / 2;
              turnWallGroup.add(ban);
            } else if (lancetMat && dCoord >= 2.2) {
              const lancet = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 5.2), lancetMat);
              lancet.position.set(bx - outX * 0.06, 6.2, bz - outZ * 0.06);
              lancet.rotation.y = isHorizontal ? (outZ > 0 ? Math.PI : 0) : outX > 0 ? -Math.PI / 2 : Math.PI / 2;
              turnWallGroup.add(lancet);
            }
          } else if (isFortressWall) {
            // Battlement merlons & banners along fortress/city curtain walls
            const merlon = new THREE.Mesh(
              new THREE.BoxGeometry(isHorizontal ? Math.min(1.5, dCoord * 0.45) : 0.85, 1.05, isHorizontal ? 0.85 : Math.min(1.5, dCoord * 0.45)),
              stoneMat,
            );
            merlon.position.set(wx, wallH + 0.72, wz);
            turnWallGroup.add(merlon);
            if (i % 2 === 0 && dCoord >= 2.5) {
              const ban = new THREE.Mesh(new THREE.PlaneGeometry(1.05, 2.8), bannerMat);
              ban.position.set(bx - outX * 0.1, wallH * 0.62, bz - outZ * 0.1);
              ban.rotation.y = isHorizontal ? (outZ > 0 ? Math.PI : 0) : outX > 0 ? -Math.PI / 2 : Math.PI / 2;
              turnWallGroup.add(ban);
            }
          } else {
            // Bridge parapet / forest & graveyard low stone wall + lantern bollards
            if (zone.kind === 'bridge' && i % 2 === 0 && dCoord >= 2.5) {
              const pier = new THREE.Mesh(new THREE.BoxGeometry(1.75, 14, 1.75), stoneMat);
              pier.position.set(wx + outX * 0.35, -6.5, wz + outZ * 0.35);
              turnWallGroup.add(pier);
            }
            if (i % 2 === 0) {
              const px = isHorizontal ? sa : x1;
              const pz = isHorizontal ? z1 : sa;
              const post = new THREE.Mesh(new THREE.BoxGeometry(0.92, wallH + 1.05, 0.92), stoneMat);
              post.position.set(px + outX * wallOff, (wallH + 1.05) * 0.5, pz + outZ * wallOff);
              post.castShadow = true;
              const postTrim = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.2, 1.12), brassMat);
              postTrim.position.set(px + outX * wallOff, wallH + 1.02, pz + outZ * wallOff);
              const lantern = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), curbGlowMat);
              lantern.position.set(px + outX * wallOff, wallH + 1.38, pz + outZ * wallOff);
              const spike = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.42, 4), ironMat);
              spike.position.set(px + outX * wallOff, wallH + 1.78, pz + outZ * wallOff);
              turnWallGroup.add(post, postTrim, lantern, spike);
            } else {
              const fin = new THREE.Mesh(new THREE.ConeGeometry(0.09, 0.52, 4), ironMat);
              fin.position.set(wx, wallH + 0.5, wz);
              turnWallGroup.add(fin);
            }
          }
        }
      }
    };

    for (const seg of segs) {
      buildSplitWallSegment(seg.xMin, seg.zMin, seg.xMax, seg.zMin, 0, -1);
      buildSplitWallSegment(seg.xMin, seg.zMax, seg.xMax, seg.zMax, 0, 1);
      buildSplitWallSegment(seg.xMin, seg.zMin, seg.xMin, seg.zMax, -1, 0);
      buildSplitWallSegment(seg.xMax, seg.zMin, seg.xMax, seg.zMax, 1, 0);
    }

    // Place scenic landmark statues in side pockets/alcoves without blocking center spawn lanes
    if (zone.kind === 'graveyard') {
      addGuardianStatue(-Math.max(8, zone.halfWidth - 6.5), 0, Math.PI * 0.45, 1.45);
      addBrazier(-Math.max(7, zone.halfWidth - 8.5), -4, false);
      addBrazier(Math.max(7, zone.halfWidth - 8.5), 4, false);
    } else if (zone.kind === 'forest') {
      addGuardianStatue(-10, 8, Math.PI * 0.25, 1.35);
      addGuardianStatue(10, -24, -Math.PI * 0.25, 1.35);
    } else if (zone.kind === 'city') {
      addGuardianStatue(14, 14, -Math.PI * 0.75, 1.45);
    } else if (zone.kind === 'courtyard') {
      addGuardianStatue(-12, 18, Math.PI * 0.3, 1.45);
      addGuardianStatue(12, -20, -Math.PI * 0.3, 1.45);
    } else if (zone.kind === 'nave') {
      addCandelabra(-20, -6);
      addCandelabra(20, -6);
      addCandelabra(-20, 6);
      addCandelabra(20, 6);
    }

    group.add(turnWallGroup);
  }

  // Place North & South Passage Doors linking this zone to adjacent zone maps
  if (zone.northDoor) addPassageDoor(zone.northDoor);
  if (zone.southDoor) addPassageDoor(zone.southDoor);

  // Build Interactive Sanctuary Bonfires & Relic Shrines inside THIS zone only (seated onto ground elevation!)
  for (const s of shrines) {
    const g = new THREE.Group();
    const sy = sampleTerrainBaseY(zone, s.x, s.z);
    g.position.set(s.x, sy, s.z);
    const isSanctuary = s.type === 'sanctuary';

    if (isSanctuary) {
      const mound = new THREE.Mesh(new THREE.ConeGeometry(1.45, 0.7, 12), stoneMat);
      mound.position.y = 0.25;
      const bladeCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0.25, 0),
        new THREE.Vector3(0.08, 0.9, 0.04),
        new THREE.Vector3(-0.08, 1.45, -0.04),
        new THREE.Vector3(0.02, 2.15, 0),
      ]);
      const blade = new THREE.Mesh(new THREE.TubeGeometry(bladeCurve, 12, 0.045, 6, false), ironMat);
      const guard = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 6, 12, Math.PI), ironMat);
      guard.rotation.z = Math.PI;
      guard.position.set(0, 1.82, 0);
      g.add(mound, blade, guard);
    } else {
      const ped = new THREE.Mesh(
        new THREE.LatheGeometry([
          new THREE.Vector2(0.75, 0),
          new THREE.Vector2(0.42, 0.3),
          new THREE.Vector2(0.32, 0.95),
          new THREE.Vector2(0.58, 1.2),
        ], 10),
        stoneMat,
      );
      g.add(ped);
    }

    const colHex = isSanctuary ? 0xd97b34 : 0x8f5ed4;
    const flame = new THREE.Mesh(
      new THREE.OctahedronGeometry(isSanctuary ? 0.36 : 0.42, 0),
      new THREE.MeshBasicMaterial({
        color: colHex,
        transparent: true,
        opacity: isSanctuary ? 0.38 : 0.78,
      }),
    );
    flame.position.y = isSanctuary ? 1.0 : 1.72;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(1.4, 1.72, 32),
      new THREE.MeshBasicMaterial({
        color: colHex,
        transparent: true,
        opacity: isSanctuary ? 0.24 : 0.46,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.06;
    const light = new THREE.PointLight(colHex, isSanctuary ? 3.2 : 4.2, 15, 1.8);
    light.position.y = 1.8;

    g.add(flame, ring, light);
    group.add(g);
    shrineVisuals.push({ id: s.id, flame, light, ring });
  }

  // Scattered sculpted fallen swords along actual zone/segment edges
  for (let i = 0; i < 8; i++) {
    const z = THREE.MathUtils.lerp(zone.zStart - 6, zone.zEnd + 6, i / 7);
    const side = i % 2 === 0 ? -1 : 1;
    let sx = side * Math.max(4, zone.halfWidth - 4.2);
    if (isSegZone && segs) {
      const seg = segs.find((s) => z >= s.zMin + 2 && z <= s.zMax - 2);
      if (!seg) continue;
      sx = side < 0 ? seg.xMin + 2.4 : seg.xMax - 2.4;
      if (!isInsideSeg(sx, z, 1.4) || !isClearOfDoors(sx, z, 5.5)) continue;
    }
    const sy = sampleTerrainBaseY(zone, sx, z);
    const grave = new THREE.Group();
    const blade = new THREE.Mesh(new THREE.ConeGeometry(0.065, 1.55, 4), ironMat);
    blade.rotation.x = Math.PI;
    blade.position.y = 0.72;
    const guard = new THREE.Mesh(new THREE.CapsuleGeometry(0.03, 0.36, 4, 6), ironMat);
    guard.rotation.z = Math.PI / 2;
    guard.position.y = 1.24;
    grave.add(blade, guard);
    grave.position.set(sx, sy, z);
    grave.rotation.set((i % 3 - 1) * 0.16, i * 0.9, side * 0.24);
    grave.castShadow = true;
    group.add(grave);
  }

  // Subtle outer ground mist wisps tucked cleanly along perimeter flanks (clear of walkable segments!)
  const mistTex = createMistTexture();
  for (let i = 0; i < 6; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const mz = THREE.MathUtils.lerp(zone.zStart - 8, zone.zEnd + 8, i / 5);
    const mx = side * (zone.halfWidth + 8);
    if (isSegZone && isInsideSeg(mx, mz, -2.5)) continue;
    const mm = new THREE.Mesh(
      new THREE.PlaneGeometry(18, 18),
      new THREE.MeshBasicMaterial({
        map: mistTex,
        color: region.hemiSky,
        transparent: true,
        opacity: 0.065,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -1,
        polygonOffsetUnits: -1,
      }),
    );
    mm.rotation.x = -Math.PI / 2;
    mm.position.set(mx, 0.14 + (i % 3) * 0.05, mz);
    mm.userData.baseX = mx;
    mm.userData.speed = 0.16 + (i % 3) * 0.05;
    mm.userData.phase = i * 1.4;
    group.add(mm);
    mistPlanes.push(mm);
  }

  const maxSegHalfX = segs
    ? Math.max(...segs.map((s) => Math.max(Math.abs(s.xMin), Math.abs(s.xMax))), zone.halfWidth)
    : zone.halfWidth;
  const getSegBoundsAtZ = (qz: number): { xMin: number; xMax: number } | null => {
    if (!segs) return { xMin: -zone.halfWidth, xMax: zone.halfWidth };
    const hits = segs.filter((s) => qz >= s.zMin + 0.5 && qz <= s.zMax - 0.5);
    if (hits.length === 0) return null;
    return {
      xMin: Math.min(...hits.map((h) => h.xMin)),
      xMax: Math.max(...hits.map((h) => h.xMax)),
    };
  };

  // Distant jagged obsidian peaks encircling this zone cleanly outside walls & segments
  const rockGeo = new THREE.DodecahedronGeometry(8.2, 0);
  const rockMat = new THREE.MeshStandardMaterial({ color: 0x16131c, roughness: 0.96, metalness: 0.05 });
  const rockCount = 28;
  const inst = new THREE.InstancedMesh(rockGeo, rockMat, rockCount);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < rockCount; i++) {
    const a = (i / rockCount) * Math.PI * 2;
    const rad = Math.max(76, maxSegHalfX + 46) + (i % 4) * 10;
    const rx = Math.cos(a) * rad;
    const rz = Math.sin(a) * rad;
    if (isSegZone && isInsideSeg(rx, rz, -12)) {
      dummy.scale.setScalar(0);
    } else {
      dummy.position.set(rx, 3.5 + (i % 3) * 5.0, rz);
      dummy.scale.set(1.7 + (i % 3) * 0.5, 3.8 + (i % 5) * 1.6, 1.7 + ((i + 1) % 3) * 0.5);
      dummy.rotation.set((i % 5) * 0.2, a, ((i + 2) % 4) * 0.14);
    }
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.computeBoundingSphere();
  group.add(inst);

  // Colossal eclipsed sun/moon crowning the northern horizon (softened glow to avoid bloom blowout)
  const eclipseGroup = new THREE.Group();
  eclipseGroup.add(
    new THREE.Mesh(
      new THREE.RingGeometry(18.5, 26, 56),
      new THREE.MeshBasicMaterial({
        color: region.brazierColor,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        fog: false,
        blending: THREE.AdditiveBlending,
      }),
    ),
    new THREE.Mesh(
      new THREE.RingGeometry(17.5, 19.0, 56),
      new THREE.MeshBasicMaterial({
        color: 0xffe4b3,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
        fog: false,
      }),
    ),
    new THREE.Mesh(
      new THREE.CircleGeometry(17.5, 56),
      new THREE.MeshBasicMaterial({ color: 0x050408, fog: false }),
    ),
  );
  eclipseGroup.position.set(0, 44, zone.zEnd - 92);
  group.add(eclipseGroup);

  // Bespoke Kingdom Overhead ROOFS, CANOPIES, HANGING CHAINS, CRYSTALS & SKY FEATURES
  // Anchored cleanly to local segment bounds overhead so third-person sightlines stay open and wide wings stay unobstructed!
  const kSpanZ = Math.abs(zone.zStart - zone.zEnd);
  const kMidZ = (zone.zStart + zone.zEnd) * 0.5;
  const kW = zone.halfWidth;
  if (rid === 'weeping_forest') {
    const barkMat = new THREE.MeshStandardMaterial({ color: 0x1a2621, roughness: 0.92, metalness: 0.04 });
    const glowPodMat = new THREE.MeshBasicMaterial({ color: 0x4ae0b0, transparent: true, opacity: 0.75, fog: true });
    for (let i = 0; i < 6; i++) {
      const rz = zone.zStart - (i + 0.5) * (kSpanZ / 6);
      const b = getSegBoundsAtZ(rz) ?? { xMin: -kW, xMax: kW };
      const spanMidX = (b.xMin + b.xMax) * 0.5;
      const spanHalfW = (b.xMax - b.xMin) * 0.5;
      const canopyArch = new THREE.CatmullRomCurve3([
        new THREE.Vector3(b.xMin - 2.4, -2, rz),
        new THREE.Vector3(spanMidX - spanHalfW * 0.6, 22, rz),
        new THREE.Vector3(spanMidX, 27 + (i % 2) * 3, rz),
        new THREE.Vector3(spanMidX + spanHalfW * 0.6, 22, rz),
        new THREE.Vector3(b.xMax + 2.4, -2, rz),
      ]);
      group.add(new THREE.Mesh(new THREE.TubeGeometry(canopyArch, 18, 0.95, 7, false), barkMat));
      const pod = new THREE.Mesh(new THREE.SphereGeometry(0.65, 8, 8), glowPodMat);
      pod.position.set(spanMidX + (i % 2 === 0 ? -1 : 1) * spanHalfW * 0.35, 21.5, rz);
      group.add(pod);
    }
    const poolMat = new THREE.MeshStandardMaterial({
      color: 0x154d4a,
      emissive: 0x0b3634,
      emissiveIntensity: 0.18,
      roughness: 0.44,
      metalness: 0.3,
      transparent: true,
      opacity: 0.72,
    });
    for (let p = 0; p < 5; p++) {
      const pz = zone.zStart - (p + 0.7) * (kSpanZ / 5.5);
      const b = getSegBoundsAtZ(pz);
      if (!b) continue;
      const px = THREE.MathUtils.clamp((p % 2 === 0 ? -1 : 1) * (kW * 0.46), b.xMin + 4.2, b.xMax - 4.2);
      if (isSegZone && (!isInsideSeg(px, pz, 3.6) || !isClearOfDoors(px, pz, 6.8))) continue;
      const pool = new THREE.Mesh(new THREE.CircleGeometry(3.0 + (p % 2) * 1.1, 20), poolMat);
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(px, sampleTerrainBaseY(zone, px, pz) + 0.045, pz);
      group.add(pool);
    }
  } else if (rid === 'ashen_throne') {
    for (let i = 0; i < 5; i++) {
      const az = zone.zStart - (i + 0.5) * (kSpanZ / 5);
      const b = getSegBoundsAtZ(az) ?? { xMin: -kW, xMax: kW };
      const rSpan = (b.xMax - b.xMin) * 0.5 + 2;
      const rib = new THREE.Mesh(new THREE.TorusGeometry(rSpan, 0.85, 6, 22, Math.PI), stoneMat);
      rib.position.set((b.xMin + b.xMax) * 0.5, 14, az);
      rib.rotation.z = i % 2 === 0 ? 0.08 : -0.1;
      group.add(rib);
    }
  } else if (rid === 'crimson_marches') {
    const lavaMat = new THREE.MeshBasicMaterial({ color: 0xc23012, transparent: true, opacity: 0.78 });
    for (let v = 0; v < 4; v++) {
      const cz = zone.zStart - (v + 0.6) * (kSpanZ / 4.4);
      const b = getSegBoundsAtZ(cz);
      if (!b) continue;
      const cx = (b.xMin + b.xMax) * 0.5;
      const cLen = Math.max(4, (b.xMax - b.xMin) * 0.74);
      if (isSegZone && !isInsideSeg(cx, cz, 2.0)) continue;
      const crack = new THREE.Mesh(new THREE.PlaneGeometry(cLen, 1.35), lavaMat);
      crack.rotation.x = -Math.PI / 2;
      crack.rotation.z = (v % 2 === 0 ? 1 : -1) * 0.22;
      crack.position.set(cx, sampleTerrainBaseY(zone, cx, cz) + 0.045, cz);
      group.add(crack);
    }
    for (let i = 0; i < 4; i++) {
      const beam = new THREE.Mesh(new THREE.BoxGeometry(maxSegHalfX * 2.2, 1.1, 1.6), ironMat);
      beam.position.set(0, 26 + (i % 2) * 3, zone.zStart - (i + 0.5) * (kSpanZ / 4));
      beam.rotation.z = (i % 2 === 0 ? -1 : 1) * 0.14;
      group.add(beam);
    }
  } else if (rid === 'hollow_dominion') {
    const colMat = new THREE.MeshStandardMaterial({ color: 0x3a3228, roughness: 0.72, metalness: 0.28 });
    for (let i = 0; i < 5; i++) {
      const gz = zone.zStart - (i + 0.5) * (kSpanZ / 5);
      const b = getSegBoundsAtZ(gz) ?? { xMin: -kW, xMax: kW };
      const gx = (b.xMin + b.xMax) * 0.5;
      const gr = (b.xMax - b.xMin) * 0.5 + 1.2;
      const vault = new THREE.Mesh(new THREE.TorusGeometry(gr, 0.72, 6, 20, Math.PI), brassMat);
      vault.position.set(gx, 15, gz);
      group.add(vault);
      [b.xMin - 1.4, b.xMax + 1.4].forEach((px) => {
        if (isSegZone && isInsideSeg(px, gz, 0.1)) return;
        const pier = new THREE.Mesh(new THREE.BoxGeometry(1.6, 17.6, 1.8), colMat);
        pier.position.set(px, 7.2, gz);
        group.add(pier);
      });
      const chandelier = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.16, 6, 16), brassMat);
      chandelier.rotation.x = Math.PI / 2;
      chandelier.position.set(gx, 22, gz);
      group.add(chandelier);
    }
  } else if (rid === 'pale_kingdom') {
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0x7e776e, roughness: 0.84, metalness: 0.05 });
    for (let i = 0; i < 6; i++) {
      const mz = zone.zStart - (i + 0.5) * (kSpanZ / 6);
      const b = getSegBoundsAtZ(mz) ?? { xMin: -kW, xMax: kW };
      [b.xMin - 2.6, b.xMax + 2.6].forEach((px) => {
        if (isSegZone && isInsideSeg(px, mz, -0.5)) return;
        const buttress = new THREE.Mesh(new THREE.BoxGeometry(1.4, 24, 1.8), marbleMat);
        buttress.position.set(px, 11.5, mz);
        group.add(buttress);
      });
    }
    const sunHalo = new THREE.Mesh(
      new THREE.RingGeometry(24, 34, 48),
      new THREE.MeshBasicMaterial({ color: 0xb8a682, transparent: true, opacity: 0.14, side: THREE.DoubleSide, fog: false, blending: THREE.AdditiveBlending }),
    );
    sunHalo.position.set(0, 48, zone.zEnd - 86);
    group.add(sunHalo);
  } else if (rid === 'obsidian_depths') {
    const crystalMat = new THREE.MeshStandardMaterial({ color: 0x7248c4, emissive: 0x3b1894, emissiveIntensity: 0.42, roughness: 0.28, metalness: 0.68 });
    const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(maxSegHalfX * 2.6, kSpanZ + 44), stoneMat);
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.set(0, 28, kMidZ);
    group.add(ceiling);
    [-1, 1].forEach((side) => {
      const cavernWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, 32, kSpanZ + 46), stoneMat);
      cavernWall.position.set(side * (maxSegHalfX + 8), 14.0, kMidZ);
      group.add(cavernWall);
    });
    for (let c = 0; c < 18; c++) {
      const cx = Math.sin(c * 2.7) * 0.85 * maxSegHalfX;
      const cz = zone.zStart - ((c + 0.5) / 18) * kSpanZ;
      const stal = new THREE.Mesh(new THREE.ConeGeometry(0.9 + (c % 3) * 0.4, 4.8 + (c % 4) * 1.6, 5), c % 3 === 0 ? crystalMat : stoneMat);
      stal.rotation.x = Math.PI;
      stal.position.set(cx, 25.5, cz);
      group.add(stal);
    }
  } else if (rid === 'imperial_citadel') {
    for (let i = 0; i < 6; i++) {
      const iz = zone.zStart - (i + 0.5) * (kSpanZ / 6);
      const b = getSegBoundsAtZ(iz) ?? { xMin: -kW, xMax: kW };
      const ix = (b.xMin + b.xMax) * 0.5;
      const ir = (b.xMax - b.xMin) * 0.5 + 1.8;
      const arch = new THREE.Mesh(new THREE.TorusGeometry(ir, 0.95, 8, 28, Math.PI), brassMat);
      arch.position.set(ix, 16, iz);
      group.add(arch);
      [b.xMin - 1.9, b.xMax + 1.9].forEach((px) => {
        if (isSegZone && isInsideSeg(px, iz, -0.2)) return;
        const pier = new THREE.Mesh(new THREE.BoxGeometry(2.0, 18.8, 2.2), stoneMat);
        pier.position.set(px, 7.6, iz);
        group.add(pier);
      });
      const spine = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, kSpanZ / 5.5), brassMat);
      spine.position.set(ix, 16 + ir, iz);
      group.add(spine);
    }
  }

  // Distinct Realistic Kingdom Landmarks & Lively Animated Scenery (kept outside all segment perimeters!)
  const landmarkSign = zone.kind === 'sanctum' ? 1.25 : 1.0;
  const landmarkBaseX = maxSegHalfX;
  if (rid === 'ashen_throne') {
    const ashStoneMat = new THREE.MeshStandardMaterial({ color: 0x2a1f3a, roughness: 0.86, metalness: 0.14 });
    const slateRoof = new THREE.MeshStandardMaterial({ color: 0x1b1429, roughness: 0.78, metalness: 0.22 });
    const amethystGlow = new THREE.MeshBasicMaterial({ color: 0xb784ff, transparent: true, opacity: 0.82 });
    const mourningBannerMat = new THREE.MeshStandardMaterial({ color: 0x4b1d78, roughness: 0.75, metalness: 0.15, side: THREE.DoubleSide });

    const moonPos = new THREE.Vector3(28, 72, zone.zEnd - 96);
    const moonDisc = new THREE.Mesh(
      new THREE.CircleGeometry(10.5, 32),
      new THREE.MeshBasicMaterial({ color: 0xe6d4ff, fog: false }),
    );
    moonDisc.position.copy(moonPos);
    const moonHalo = new THREE.Mesh(
      new THREE.RingGeometry(10.8, 26.0, 36),
      new THREE.MeshBasicMaterial({
        color: 0x9b5de5,
        transparent: true,
        opacity: 0.22,
        side: THREE.DoubleSide,
        fog: false,
        blending: THREE.AdditiveBlending,
      }),
    );
    moonHalo.position.set(moonPos.x, moonPos.y, moonPos.z - 0.2);
    group.add(moonDisc, moonHalo);

    for (let i = 0; i < 6; i++) {
      const z = zone.zStart - (i + 0.45) * (kSpanZ / 6);
      const side = i % 2 === 0 ? 1 : -1;
      const keepX = side * (landmarkBaseX + 19 * landmarkSign);
      if (isSegZone && isInsideSeg(keepX, z, -5.0)) continue;
      const keepH = 26 + (i % 2) * 14;
      const keep = new THREE.Mesh(new THREE.BoxGeometry(9.5 + (i % 3) * 2.5, keepH, 10.5), ashStoneMat);
      keep.position.set(keepX, keepH / 2 - 1, z);
      group.add(keep);
      const gable = new THREE.Mesh(new THREE.ConeGeometry(7.2, 11.5, 4), slateRoof);
      gable.position.set(keepX, keepH + 4.4, z);
      gable.rotation.y = Math.PI / 4;
      group.add(gable);
      [-2.2, 2.2].forEach((wz) => {
        const slit = new THREE.Mesh(new THREE.PlaneGeometry(1.25, 7.6), amethystGlow);
        slit.position.set(side * (landmarkBaseX + 13.8 * landmarkSign), 14.5, z + wz);
        slit.rotation.y = side === 1 ? -Math.PI / 2 : Math.PI / 2;
        group.add(slit);
      });
      const b = getSegBoundsAtZ(z) ?? { xMin: -kW, xMax: kW };
      const poleX = side > 0 ? b.xMax + 2.1 : b.xMin - 2.1;
      if (!isSegZone || !isInsideSeg(poleX, z, -0.4)) {
        const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 9.8, 6), ironMat);
        pole.position.set(poleX, 4.9, z);
        const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 5.4), mourningBannerMat);
        flag.position.set(poleX - side * 1.2, 7.0, z);
        group.add(pole, flag);
        animatedProps.push({ obj: flag, kind: 'banner', phase: i * 1.3, baseY: 7.0, amp: 0.18 });
      }
    }

    [-1, 1].forEach((side) => {
      const vx = side * (landmarkBaseX + 30);
      const deckLen = kSpanZ + 22;
      const deck = new THREE.Mesh(new THREE.BoxGeometry(4.2, 2.2, deckLen), ashStoneMat);
      deck.position.set(vx, 19.5, kMidZ);
      group.add(deck);
      const archCount = Math.max(4, Math.floor(deckLen / 16));
      for (let ai = 0; ai <= archCount; ai++) {
        const az = zone.zEnd - 8 + (ai / archCount) * deckLen;
        const pier = new THREE.Mesh(new THREE.BoxGeometry(4.4, 21.0, 3.0), ashStoneMat);
        pier.position.set(vx, 9.5, az);
        group.add(pier);
        if (ai < archCount) {
          const midAz = az + (deckLen / archCount) * 0.5;
          const arch = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.9, 6, 16, Math.PI), slateRoof);
          arch.rotation.y = Math.PI / 2;
          arch.position.set(vx, 12.6, midAz);
          group.add(arch);
        }
      }
    });

    for (let s = 0; s < 5; s++) {
      const side = s % 2 === 0 ? -1 : 1;
      const sz = zone.zStart - (s + 0.8) * (kSpanZ / 5.4);
      const b = getSegBoundsAtZ(sz) ?? { xMin: -kW, xMax: kW };
      const sx = side > 0 ? b.xMax + 4.8 : b.xMin - 4.8;
      if (isSegZone && isInsideSeg(sx, sz, -1.5)) continue;
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.55, 6.8, 0.14), ironMat);
      blade.position.set(sx, 2.8, sz);
      blade.rotation.z = side * 0.28;
      const guard = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.28, 0.34), brassMat);
      guard.position.set(sx + side * 0.55, 4.9, sz);
      guard.rotation.z = side * 0.28;
      group.add(blade, guard);
    }
  } else if (rid === 'weeping_forest') {
    const mossMat = new THREE.MeshStandardMaterial({ color: 0x1f3a2e, roughness: 0.94, metalness: 0.04 });
    const lanternMat = new THREE.MeshBasicMaterial({ color: 0x5ff0c8, toneMapped: false });
    for (let i = 0; i < 8; i++) {
      const z = zone.zStart - (i + 0.4) * (kSpanZ / 8);
      const side = i % 2 === 0 ? 1 : -1;
      const b = getSegBoundsAtZ(z) ?? { xMin: -kW, xMax: kW };
      const rx = side > 0 ? b.xMax + 8 + (i % 2) * 5 : b.xMin - 8 - (i % 2) * 5;
      if (!isSegZone || !isInsideSeg(rx, z, -3.5)) {
        const rootCluster = new THREE.Mesh(new THREE.ConeGeometry(4.5 + (i % 3), 18 + (i % 2) * 8, 7), mossMat);
        rootCluster.position.set(rx, 8.5, z);
        group.add(rootCluster);
      }
      const ox = side > 0 ? b.xMax - 1.8 : b.xMin + 1.8;
      if (!isSegZone || (isInsideSeg(ox, z, 1.2) && isClearOfDoors(ox, z, 5.5))) {
        const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 7.5, 4), ironMat);
        rope.position.set(ox, 16.5, z);
        const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.52, 0), lanternMat);
        orb.position.set(ox, 12.6, z);
        group.add(rope, orb);
        animatedProps.push({ obj: orb, kind: 'bob', phase: i * 0.95, baseY: 12.6, amp: 0.42 });
      }
      const capX = side > 0 ? b.xMax + 4.8 : b.xMin - 4.8;
      if (!isSegZone || !isInsideSeg(capX, z + 1.5, -2.0)) {
        const cap = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.8, 0.6, 10), mossMat);
        cap.position.set(capX, 3.6 + (i % 3) * 1.4, z + 1.5);
        group.add(cap);
      }
    }
  } else if (rid === 'crimson_marches') {
    const basaltMat = new THREE.MeshStandardMaterial({ color: 0x1e1616, roughness: 0.92, metalness: 0.14 });
    const magmaMat = new THREE.MeshBasicMaterial({ color: 0xc23414, transparent: true, opacity: 0.78 });
    for (let i = 0; i < 6; i++) {
      const z = zone.zStart - (i + 0.5) * (kSpanZ / 6);
      const side = i % 2 === 0 ? 1 : -1;
      const sx = side * (landmarkBaseX + 17);
      if (isSegZone && isInsideSeg(sx, z, -4.5)) continue;
      const stack = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 4.4, 34, 8), basaltMat);
      stack.position.set(sx, 17, z);
      group.add(stack);
      const lavaFall = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 28), magmaMat);
      lavaFall.position.set(side * (landmarkBaseX + 13.8), 14, z);
      lavaFall.rotation.y = side === 1 ? -Math.PI / 2 : Math.PI / 2;
      group.add(lavaFall);
      const gear = new THREE.Mesh(new THREE.TorusGeometry(4.2, 0.55, 6, 10), ironMat);
      gear.position.set(side * (landmarkBaseX + 6.5), 7.5, z);
      gear.rotation.y = Math.PI / 2;
      group.add(gear);
      animatedProps.push({ obj: gear, kind: 'spin', phase: i * 0.7, baseY: 7.5, amp: 0.45 });
    }
  } else if (rid === 'hollow_dominion') {
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xa68436, metalness: 0.64, roughness: 0.46 });
    for (let i = 0; i < 6; i++) {
      const z = zone.zStart - (i + 0.5) * (kSpanZ / 6);
      const side = i % 2 === 0 ? 1 : -1;
      const vx = side * (landmarkBaseX + 10);
      if (!isSegZone || !isInsideSeg(vx, z, -2.5)) {
        const vaultPillar = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.8, 28, 12), goldMat);
        vaultPillar.position.set(vx, 14, z);
        group.add(vaultPillar);
        const crownRing = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.25, 6, 18), brassMat);
        crownRing.position.set(vx, 21, z);
        crownRing.rotation.x = Math.PI / 2;
        group.add(crownRing);
        animatedProps.push({ obj: crownRing, kind: 'spin', phase: i * 1.1, baseY: 21, amp: 0.55 });
      }
      if (i % 2 === 0) {
        const chainCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-landmarkBaseX - 8, 19, z),
          new THREE.Vector3(0, 12.5, z),
          new THREE.Vector3(landmarkBaseX + 8, 19, z),
        ]);
        group.add(new THREE.Mesh(new THREE.TubeGeometry(chainCurve, 18, 0.22, 6, false), ironMat));
      }
    }
  } else if (rid === 'pale_kingdom') {
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0x7e776e, roughness: 0.84, metalness: 0.05 });
    const sunGold = new THREE.MeshStandardMaterial({ color: 0x9c8044, emissive: 0x3b2a08, emissiveIntensity: 0.16, metalness: 0.62, roughness: 0.45 });
    for (let i = 0; i < 6; i++) {
      const z = zone.zStart - (i + 0.5) * (kSpanZ / 6);
      const side = i % 2 === 0 ? 1 : -1;
      const ox = side * (landmarkBaseX + 12);
      if (isSegZone && isInsideSeg(ox, z, -3.0)) continue;
      const obelisk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 1.9, 26, 4), marbleMat);
      obelisk.position.set(ox, 13, z);
      const apex = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 0), sunGold);
      apex.position.set(ox, 27.6, z);
      group.add(obelisk, apex);
      animatedProps.push({ obj: apex, kind: 'spin', phase: i * 0.85, baseY: 27.6, amp: 0.9 });
      if (i % 2 === 0) {
        const aqueduct = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.4, 24), marbleMat);
        aqueduct.position.set(side * (landmarkBaseX + 19), 20, z);
        group.add(aqueduct);
      }
    }
  } else if (rid === 'obsidian_depths') {
    const shardMat = new THREE.MeshStandardMaterial({ color: 0x6b45bd, emissive: 0x311472, emissiveIntensity: 0.35, roughness: 0.28, metalness: 0.68 });
    for (let i = 0; i < 8; i++) {
      const z = zone.zStart - (i + 0.4) * (kSpanZ / 8);
      const side = i % 2 === 0 ? 1 : -1;
      const sx = side * (landmarkBaseX + 8.5);
      if (isSegZone && isInsideSeg(sx, z, -2.5)) continue;
      const spire = new THREE.Mesh(new THREE.OctahedronGeometry(2.6 + (i % 2) * 1.2, 0), shardMat);
      spire.scale.set(0.55, 2.9, 0.55);
      spire.position.set(sx, 7.5 + (i % 3) * 2.4, z);
      group.add(spire);
      animatedProps.push({ obj: spire, kind: 'bob', phase: i * 1.25, baseY: spire.position.y, amp: 0.85 });
      if (i % 2 === 0) {
        const mirror = new THREE.Mesh(new THREE.BoxGeometry(0.32, 9.5, 5.2), new THREE.MeshStandardMaterial({ color: 0x1a1432, metalness: 0.68, roughness: 0.28 }));
        mirror.position.set(side * (landmarkBaseX + 14.5), 11, z);
        mirror.rotation.y = side * -0.35;
        group.add(mirror);
      }
    }
  } else if (rid === 'imperial_citadel') {
    const impGold = new THREE.MeshStandardMaterial({ color: 0xa6843c, metalness: 0.64, roughness: 0.44 });
    const impObs = new THREE.MeshStandardMaterial({ color: 0x181520, metalness: 0.48, roughness: 0.44 });
    for (let i = 0; i < 5; i++) {
      const z = zone.zStart - (i + 0.5) * (kSpanZ / 5);
      [-1, 1].forEach((side) => {
        const px = side * (landmarkBaseX + 9);
        if (isSegZone && isInsideSeg(px, z, -2.5)) return;
        const pylon = new THREE.Mesh(new THREE.BoxGeometry(3.2, 26, 3.2), impObs);
        pylon.position.set(px, 13, z);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(4.1, 1.2, 4.1), impGold);
        cap.position.set(px, 26.2, z);
        const flameOrb = new THREE.Mesh(new THREE.OctahedronGeometry(0.9, 0), new THREE.MeshBasicMaterial({ color: 0xf5be58, toneMapped: false }));
        flameOrb.position.set(px, 28.5, z);
        group.add(pylon, cap, flameOrb);
        animatedProps.push({ obj: flameOrb, kind: 'bob', phase: i + side, baseY: 28.5, amp: 0.45 });
      });
    }
  }

  // Celestial Sun / Moon disc with soft atmospheric halo + wrought-iron street lantern posts
  const isMoonRealm =
    rid === 'weeping_forest' || rid === 'obsidian_depths' || rid === 'ashen_throne';
  const celestialColor = isMoonRealm
    ? 0xdce8ff
    : rid === 'crimson_marches'
    ? 0xffb370
    : rid === 'imperial_citadel'
    ? 0xffe096
    : 0xfff0cc;
  const celestialHaloColor = isMoonRealm ? 0x8fb4ff : 0xffc070;
  const skyBodyGroup = new THREE.Group();
  const bodyAngleX = isMoonRealm ? -26 : 30;
  const bodyPosZ = zone.zEnd - 78;
  skyBodyGroup.position.set(bodyAngleX, 62, bodyPosZ);
  const disc = new THREE.Mesh(
    new THREE.SphereGeometry(isMoonRealm ? 8.5 : 10.5, 24, 18),
    new THREE.MeshBasicMaterial({ color: celestialColor, fog: false }),
  );
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(isMoonRealm ? 9.5 : 11.8, isMoonRealm ? 18 : 22, 32),
    new THREE.MeshBasicMaterial({
      color: celestialHaloColor,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false,
    }),
  );
  halo.lookAt(0, 10, zone.zStart);
  skyBodyGroup.add(disc, halo);
  group.add(skyBodyGroup);

  // Physical wrought-iron street lantern posts anchored strictly inside actual segment edges
  const lampPostCount = Math.min(8, Math.max(4, Math.floor((zone.zStart - zone.zEnd) / 22)));
  const lampGlassMat = new THREE.MeshBasicMaterial({ color: 0xffd584 });
  for (let li = 0; li < lampPostCount; li++) {
    const lz = zone.zStart - 10 - (li / Math.max(1, lampPostCount - 1)) * (zone.zStart - zone.zEnd - 20);
    const side = li % 2 === 0 ? -1 : 1;
    let lx = side * Math.min(zone.halfWidth - 2.6, 14.5);
    if (isSegZone) {
      const b = getSegBoundsAtZ(lz);
      if (!b) continue;
      lx = side < 0 ? b.xMin + 1.65 : b.xMax - 1.65;
      if (!isInsideSeg(lx, lz, 1.0) || !isClearOfDoors(lx, lz, 6.0)) continue;
    } else if (!isClearOfDoors(lx, lz, 6.0)) {
      continue;
    }
    const ly = sampleTerrainBaseY(zone, lx, lz);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.14, 4.1, 6), ironMat);
    post.position.set(lx, ly + 2.05, lz);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.08, 0.08), ironMat);
    arm.position.set(lx - side * 0.35, ly + 3.95, lz);
    const lanternCap = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.24, 6), ironMat);
    lanternCap.position.set(lx - side * 0.68, ly + 3.78, lz);
    const lanternBulb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.28), lampGlassMat);
    lanternBulb.position.set(lx - side * 0.68, ly + 3.48, lz);
    group.add(post, arm, lanternCap, lanternBulb);
    addObstacle(lx, lz, 0.36, 0.36, ly + 4.3);
    if (li < 4) {
      const lampPt = new THREE.PointLight(isMoonRealm ? 0xffe2a8 : 0xffbe6a, 2.2, 20);
      lampPt.position.set(lx - side * 0.68, ly + 3.4, lz);
      group.add(lampPt);
      brazierLights.push(lampPt);
    }
  }

  // ══════════════════════════════════════════════════════════════════════
  // IMPERIAL ATLAS REGIONAL SKYLINE ARCHITECTURE & TOGGLEABLE ROOM ROOFS
  // ══════════════════════════════════════════════════════════════════════
  const atlasMidZ = (zone.zStart + zone.zEnd) * 0.5;
  const atlasSpanZ = Math.max(48, zone.zStart - zone.zEnd);
  const atlasR = Math.max(66, maxSegHalfX + 26);
  const spireColor =
    rid === 'crimson_marches'
      ? 0x261412
      : rid === 'pale_kingdom'
      ? 0xb8d4f0
      : rid === 'hollow_dominion'
      ? 0xd6d2c8
      : rid === 'weeping_forest'
      ? 0x1e2c26
      : rid === 'obsidian_depths'
      ? 0x161028
      : rid === 'imperial_citadel'
      ? 0x1b182e
      : 0x231b30;
  const spireGlow =
    rid === 'crimson_marches'
      ? 0xff5a2a
      : rid === 'pale_kingdom'
      ? 0x7acbff
      : rid === 'hollow_dominion'
      ? 0xf2d99b
      : rid === 'weeping_forest'
      ? 0x6dd69c
      : rid === 'obsidian_depths'
      ? 0xa864ff
      : rid === 'imperial_citadel'
      ? 0xe8b862
      : 0x9b64e8;

  const spireMat = new THREE.MeshStandardMaterial({
    color: spireColor,
    roughness: rid === 'obsidian_depths' || rid === 'pale_kingdom' ? 0.28 : 0.82,
    metalness: rid === 'hollow_dominion' || rid === 'imperial_citadel' ? 0.25 : 0.1,
  });
  const beaconMat = new THREE.MeshBasicMaterial({ color: spireGlow });

  for (let si = 0; si < 14; si++) {
    const a = (si / 14) * Math.PI * 2 + 0.22;
    const sx = Math.cos(a) * atlasR;
    const sz = atlasMidZ + Math.sin(a) * (atlasSpanZ * 0.5 + 22);
    if (isSegZone && isInsideSeg(sx, sz, -6.0)) continue;
    const h = 24 + ((si * 13) % 28);
    const w = rid === 'crimson_marches' || rid === 'weeping_forest' ? 6.5 : 4.2;
    const tower = new THREE.Mesh(
      rid === 'pale_kingdom' || rid === 'obsidian_depths'
        ? new THREE.ConeGeometry(w, h, 6)
        : rid === 'hollow_dominion'
        ? new THREE.CylinderGeometry(w * 0.72, w * 0.9, h, 8)
        : new THREE.BoxGeometry(w, h, w),
      spireMat,
    );
    tower.position.set(sx, h / 2 - 4, sz);
    tower.rotation.y = si * 0.55;
    group.add(tower);

    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(w * 0.88, 9.5, rid === 'hollow_dominion' ? 8 : 4),
      spireMat,
    );
    cap.position.set(sx, h - 0.5, sz);
    cap.rotation.y = a;
    group.add(cap);

    if (si % 2 === 0) {
      const beacon = new THREE.Mesh(
        rid === 'crimson_marches'
          ? new THREE.BoxGeometry(0.9, h * 0.55, w + 0.4)
          : new THREE.BoxGeometry(0.8, 3.2, 0.8),
        beaconMat,
      );
      beacon.position.set(sx, rid === 'crimson_marches' ? h * 0.35 : h - 4.5, sz);
      beacon.rotation.y = a;
      group.add(beacon);
    }
  }

  // Vaulted Gothic Walls & Matching Ceilings/Roofs fitted EXACTLY to each zone's actual ground footprint!
  if (zone.kind === 'sanctum' || zone.kind === 'nave' || rid === 'obsidian_depths') {
    const fieldRoof = new THREE.Group();
    fieldRoof.userData.isRoof = true;
    const roofY = zone.kind === 'nave' ? 11.7 : rid === 'obsidian_depths' ? 16.8 : 15.2;
    const roofMat = new THREE.MeshStandardMaterial({
      color: spireColor,
      map: wallTex.map,
      bumpMap: wallTex.bumpMap,
      bumpScale: 0.14,
      roughness: 0.86,
      metalness: rid === 'kingdom_of_greed' ? 0.34 : 0.14,
      side: THREE.DoubleSide,
    });
    const ribMat = new THREE.MeshStandardMaterial({ color: rid === 'kingdom_of_greed' ? 0x806024 : 0x3b3546, roughness: 0.72, metalness: rid === 'kingdom_of_greed' ? 0.56 : 0.2 });

    if (zone.kind === 'sanctum') {
      const r = zone.halfWidth;
      const isRectSanctum = rid === 'hollow_dominion' || rid === 'imperial_citadel';
      if (isRectSanctum) {
        // Rectangular basilica walls & vaulted roof matching r * 2.15 × r * 2.55 ground
        const rw = r * 2.15;
        const rd = r * 2.55;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(rw + 2.4, 1.2, rd + 2.4), roofMat);
        slab.position.set(0, roofY + 0.6, 0);
        slab.castShadow = true;
        slab.receiveShadow = true;
        fieldRoof.add(slab);

        [-1, 1].forEach((side) => {
          const wall = new THREE.Mesh(new THREE.BoxGeometry(2.0, roofY + 1.2, rd + 1.6), stoneMat);
          wall.position.set(side * (rw * 0.5 + 0.6), (roofY + 1.2) * 0.5 - 0.5, 0);
          wall.castShadow = true;
          wall.receiveShadow = true;
          group.add(wall);
        });
        const northWall = new THREE.Mesh(new THREE.BoxGeometry(rw + 2.4, roofY + 1.2, 2.0), stoneMat);
        northWall.position.set(0, (roofY + 1.2) * 0.5 - 0.5, -rd * 0.5 - 0.6);
        northWall.castShadow = true;
        northWall.receiveShadow = true;
        group.add(northWall);

        const archSpanR = rw * 0.5;
        const archScaleY = 5.0 / Math.max(1, archSpanR);
        for (let k = -2; k <= 2; k++) {
          const rz = k * (rd * 0.19);
          const arch = new THREE.Mesh(new THREE.TorusGeometry(archSpanR, 0.58, 6, 22, Math.PI), ribMat);
          arch.position.set(0, roofY - 4.8, rz);
          arch.scale.set(1.0, archScaleY, 1.0);
          fieldRoof.add(arch);
        }
      } else {
        // Polygonal / Circular ring wall & matching conical dome roof fitted EXACTLY to the boss arena ground!
        const sides =
          rid === 'ashen_throne'
            ? 8
            : rid === 'crimson_marches'
            ? 6
            : rid === 'obsidian_depths'
            ? 4
            : 24;
        const outerR =
          rid === 'ashen_throne'
            ? r + 1.9
            : rid === 'crimson_marches'
            ? r + 2.8
            : rid === 'obsidian_depths'
            ? r + 3.6
            : r + 2.3;
        const rotOffset = rid === 'obsidian_depths' ? Math.PI / 4 : Math.PI / sides;
        const segLen = 2 * outerR * Math.sin(Math.PI / sides) + 0.55;
        const wallThick = 1.6;
        const wallH = roofY + 0.6;

        for (let s = 0; s < sides; s++) {
          const a = rotOffset + ((s + 0.5) / sides) * Math.PI * 2;
          const midX = Math.cos(a) * (outerR * Math.cos(Math.PI / sides));
          const midZ = Math.sin(a) * (outerR * Math.cos(Math.PI / sides));
          // Leave clean south entry gap so player spawn & door are never obstructed
          const southClear = midZ > r * 0.62 && Math.abs(midX) < 7.8;
          const northClear = !!zone.northDoor && midZ < -r * 0.62 && Math.abs(midX) < 7.8;
          if (!southClear && !northClear) {
            const wallSeg = new THREE.Mesh(new THREE.BoxGeometry(segLen, wallH, wallThick), stoneMat);
            wallSeg.position.set(midX, wallH * 0.5 - 0.5, midZ);
            wallSeg.rotation.y = -a + Math.PI / 2;
            wallSeg.castShadow = true;
            wallSeg.receiveShadow = true;
            group.add(wallSeg);

            const cap = new THREE.Mesh(new THREE.BoxGeometry(segLen + 0.25, 0.72, wallThick + 0.65), ribMat);
            cap.position.set(midX, roofY + 0.1, midZ);
            cap.rotation.y = -a + Math.PI / 2;
            group.add(cap);
          }

          // Corner buttress pier + radial ceiling rib leading into the dome oculus
          const ca = rotOffset + (s / sides) * Math.PI * 2;
          const px = Math.cos(ca) * outerR;
          const pz = Math.sin(ca) * outerR;
          if (!(pz > r * 0.66 && Math.abs(px) < 6.4)) {
            const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.15, wallH + 0.8, 6), ribMat);
            pier.position.set(px, (wallH + 0.8) * 0.5 - 0.5, pz);
            pier.castShadow = true;
            pier.receiveShadow = true;
            group.add(pier);
          }
          if (sides <= 12 || s % 2 === 0) {
            const ribLen = Math.hypot(outerR * 0.92, 6.2);
            const rib = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.75, ribLen), ribMat);
            rib.position.set(Math.cos(ca) * outerR * 0.46, roofY + 3.1, Math.sin(ca) * outerR * 0.46);
            rib.rotation.order = 'YXZ';
            rib.rotation.y = Math.atan2(-Math.cos(ca), -Math.sin(ca));
            rib.rotation.x = Math.atan2(6.2, outerR * 0.92);
            fieldRoof.add(rib);
          }
        }

        // Polygonal/circular matching ring cornice & domed Gothic ceiling (auto-hides on high pan)
        const cornice = new THREE.Mesh(
          new THREE.TorusGeometry(outerR + 0.15, 0.68, 6, sides),
          ribMat,
        );
        cornice.rotation.x = Math.PI / 2;
        cornice.rotation.z = rotOffset;
        cornice.position.y = roofY + 0.25;
        fieldRoof.add(cornice);

        const dome = new THREE.Mesh(
          new THREE.ConeGeometry(outerR + 0.8, 6.8, sides, 1, true),
          roofMat,
        );
        dome.rotation.y = -rotOffset + Math.PI / 2;
        dome.position.y = roofY + 3.45;
        fieldRoof.add(dome);
      }
    } else if (isSegZone && segs) {
      for (const seg of segs) {
        const sw = seg.xMax - seg.xMin;
        const sd = seg.zMax - seg.zMin;
        const scx = (seg.xMin + seg.xMax) * 0.5;
        const scz = (seg.zMin + seg.zMax) * 0.5;
        const slab = new THREE.Mesh(new THREE.BoxGeometry(sw + 1.8, 1.0, sd + 1.8), roofMat);
        slab.position.set(scx, roofY + 0.5, scz);
        slab.castShadow = true;
        slab.receiveShadow = true;
        fieldRoof.add(slab);

        const archSpanR = sw * 0.5 + 0.2;
        const archScaleY = 4.0 / Math.max(1, archSpanR);
        const ribCount = Math.max(1, Math.floor(sd / 15));
        for (let r = 0; r <= ribCount; r++) {
          const rz = seg.zMin + (r / Math.max(1, ribCount)) * sd;
          const arch = new THREE.Mesh(new THREE.TorusGeometry(archSpanR, 0.52, 6, 18, Math.PI), ribMat);
          arch.position.set(scx, roofY - 4.0, rz);
          arch.scale.set(1.0, archScaleY, 1.0);
          fieldRoof.add(arch);
          [seg.xMin - 0.55, seg.xMax + 0.55].forEach((px) => {
            if (isInsideSeg(px, rz, 0.05)) return;
            const pier = new THREE.Mesh(new THREE.BoxGeometry(1.4, roofY + 0.4, 1.5), ribMat);
            pier.position.set(px, (roofY + 0.4) * 0.5 - 0.2, rz);
            pier.castShadow = true;
            fieldRoof.add(pier);
          });
        }
      }
    } else {
      const roofW = Math.min(84, zone.halfWidth * 2 + 4.4);
      const pierX = roofW * 0.48;
      const slab = new THREE.Mesh(new THREE.BoxGeometry(roofW, 1.0, atlasSpanZ + 6), roofMat);
      slab.position.set(0, roofY + 0.5, atlasMidZ);
      slab.castShadow = true;
      slab.receiveShadow = true;
      fieldRoof.add(slab);

      const archSpanR = pierX;
      const archScaleY = 4.8 / Math.max(1, archSpanR);
      const ribCount = Math.max(3, Math.floor(atlasSpanZ / 16));
      for (let r = 0; r <= ribCount; r++) {
        const rz = zone.zEnd + (r / ribCount) * atlasSpanZ;
        const arch = new THREE.Mesh(new THREE.TorusGeometry(archSpanR, 0.6, 6, 20, Math.PI), ribMat);
        arch.position.set(0, roofY - 4.8, rz);
        arch.scale.set(1.0, archScaleY, 1.0);
        fieldRoof.add(arch);
        [-1, 1].forEach((side) => {
          const pier = new THREE.Mesh(new THREE.BoxGeometry(1.9, roofY + 0.4, 2.0), ribMat);
          pier.position.set(side * pierX, (roofY + 0.4) * 0.5 - 0.2, rz);
          pier.castShadow = true;
          fieldRoof.add(pier);
        });
      }
    }
    group.add(fieldRoof);
  }

  // ══════════════════════════════════════════════════════════════════════
  // OUTSIDE-MAP KINGDOM ELEMENTS: CLOUDS, VOID, FLAMES, WATER, FROST & LIVELY FLORA
  // Continuous boundless sea/chasm + drifting clouds beneath & around all platforms!
  // ══════════════════════════════════════════════════════════════════════
  {
    const surGroup = new THREE.Group();
    const fullOuterSpanX = Math.max(280, maxSegHalfX * 2 + 200);
    const fullOuterSpanZ = Math.max(280, atlasSpanZ + 180);
    const hazardY = -4.2;

    const addElementalAbyssPlane = (mat: THREE.Material, yPos = hazardY) => {
      const sea = new THREE.Mesh(new THREE.PlaneGeometry(fullOuterSpanX, fullOuterSpanZ), mat);
      sea.rotation.x = -Math.PI / 2;
      sea.position.set(0, yPos, atlasMidZ);
      surGroup.add(sea);

      // Straight cliff drop skirts only for unsegmented rectangular decks (segmented zones already generate per-segment cliff skirts!)
      if (!isSegZone && zone.kind !== 'sanctum') {
        const cliffMat = new THREE.MeshStandardMaterial({ color: 0x1a1722, roughness: 0.96, metalness: 0.08 });
        [-1, 1].forEach((side) => {
          const drop = new THREE.Mesh(new THREE.BoxGeometry(1.8, 7.5, atlasSpanZ + 4), cliffMat);
          drop.position.set(side * (zone.halfWidth + 1.1), -3.8, atlasMidZ);
          surGroup.add(drop);
        });
      }
    };

    // Multi-layer drifting outer clouds / vapor / ash-haze banks surrounding every realm
    const cloudHex =
      rid === 'crimson_marches'
        ? 0xff5a22
        : rid === 'pale_kingdom'
        ? 0xc4e2ff
        : rid === 'weeping_forest'
        ? 0x45a38a
        : rid === 'obsidian_depths'
        ? 0x7440d4
        : rid === 'hollow_dominion'
        ? 0xebcf94
        : rid === 'ashen_throne'
        ? 0x9b6ae8
        : 0x5c4f78;
    for (let ci = 0; ci < 12; ci++) {
      const side = ci % 2 === 0 ? -1 : 1;
      const cz = zone.zStart - ((ci + 0.5) / 12) * (atlasSpanZ + 44) + 22;
      const b = getSegBoundsAtZ(cz);
      const anchorX = b ? (side < 0 ? b.xMin : b.xMax) : side * zone.halfWidth;
      const cx = anchorX + side * (22 + (ci % 3) * 12);
      const cloudSheet = new THREE.Mesh(
        new THREE.PlaneGeometry(42 + (ci % 3) * 12, 36 + (ci % 2) * 10),
        new THREE.MeshBasicMaterial({
          map: mistTex,
          color: cloudHex,
          transparent: true,
          opacity: rid === 'pale_kingdom' || rid === 'hollow_dominion' ? 0.28 : 0.22,
          depthWrite: false,
        }),
      );
      cloudSheet.rotation.x = -Math.PI / 2;
      cloudSheet.position.set(cx, -1.65 - (ci % 2) * 0.9, cz);
      cloudSheet.userData.baseX = cx;
      cloudSheet.userData.speed = 0.22 + (ci % 3) * 0.06;
      cloudSheet.userData.phase = ci * 0.95;
      surGroup.add(cloudSheet);
      mistPlanes.push(cloudSheet);
    }

    const leafMat = new THREE.MeshStandardMaterial({
      color:
        rid === 'weeping_forest'
          ? 0x2a4f38
          : rid === 'pale_kingdom'
          ? 0x628096
          : rid === 'obsidian_depths'
          ? 0x452d6e
          : rid === 'crimson_marches'
          ? 0x4d221c
          : rid === 'hollow_dominion'
          ? 0x5c502c
          : 0x28362a,
      roughness: 0.85,
      side: THREE.DoubleSide,
    });
    const addSwayingFern = (fx: number, fz: number, scale = 1.0) => {
      if (isSegZone && (!isInsideSeg(fx, fz, 1.0) || !isClearOfDoors(fx, fz, 5.2))) return;
      const fy = sampleTerrainBaseY(zone, fx, fz);
      const fg = new THREE.Group();
      fg.position.set(fx, fy, fz);
      for (let b = 0; b < 5; b++) {
        const a = (b / 5) * Math.PI * 2 + fx * 0.1;
        const frond = new THREE.Mesh(new THREE.ConeGeometry(0.24 * scale, 1.15 * scale, 4), leafMat);
        frond.position.set(Math.cos(a) * 0.22 * scale, 0.48 * scale, Math.sin(a) * 0.22 * scale);
        frond.rotation.set(Math.sin(a) * 0.55, a, -Math.cos(a) * 0.55);
        fg.add(frond);
      }
      surGroup.add(fg);
      animatedProps.push({ obj: fg, kind: 'sway', phase: fx * 0.41 + fz * 0.27, amp: 0.08 });
    };

    if (rid === 'crimson_marches' || rid === 'ashen_throne') {
      const lavaMat = new THREE.MeshStandardMaterial({
        color: rid === 'crimson_marches' ? 0xd93814 : 0x5e183a,
        emissive: rid === 'crimson_marches' ? 0xff4b18 : 0x8f2242,
        emissiveIntensity: rid === 'crimson_marches' ? 0.95 : 0.68,
        roughness: 0.35,
      });
      addElementalAbyssPlane(lavaMat, -4.4);
      const cragMat = new THREE.MeshStandardMaterial({ color: 0x1e1518, roughness: 0.95, metalness: 0.14 });
      for (let i = 0; i < 16; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const rz = zone.zStart - (i + 0.5) * (atlasSpanZ / 16);
        const b = getSegBoundsAtZ(rz);
        const anchorX = b ? (side < 0 ? b.xMin : b.xMax) : side * zone.halfWidth;
        const rx = anchorX + side * (7.5 + (i % 3) * 4.5);
        if (isSegZone && isInsideSeg(rx, rz, -3.5)) continue;
        const crag = new THREE.Mesh(new THREE.ConeGeometry(2.4 + (i % 3) * 0.8, 9 + (i % 4) * 3.2, 6), cragMat);
        crag.position.set(rx, -0.4, rz);
        crag.rotation.set(0.1 * side, i * 0.7, 0.14 * side);
        const vent = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.5, 5), flameMat);
        vent.position.set(rx, -3.4, rz + 2.2);
        surGroup.add(crag, vent);
        flames.push(vent);
      }
    } else if (rid === 'weeping_forest') {
      const bogMat = new THREE.MeshStandardMaterial({
        color: 0x112b2a,
        emissive: 0x061b19,
        emissiveIntensity: 0.25,
        roughness: 0.14,
        metalness: 0.65,
        transparent: true,
        opacity: 0.92,
      });
      addElementalAbyssPlane(bogMat, -2.6);
      const reedMat = new THREE.MeshStandardMaterial({ color: 0x355c3e, roughness: 0.88 });
      for (let i = 0; i < 20; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const rz = zone.zStart - (i + 0.3) * (atlasSpanZ / 20);
        const b = getSegBoundsAtZ(rz);
        const anchorX = b ? (side < 0 ? b.xMin : b.xMax) : side * zone.halfWidth;
        const rx = anchorX + side * (4.5 + (i % 4) * 3.2);
        if (isSegZone && isInsideSeg(rx, rz, -2.5)) continue;
        const reedClump = new THREE.Group();
        reedClump.position.set(rx, -2.6, rz);
        for (let r = 0; r < 5; r++) {
          const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.06, 3.2 + (r % 3) * 0.7, 5), reedMat);
          stalk.position.set((r - 2) * 0.24, 1.5, ((r * 7) % 3 - 1) * 0.22);
          stalk.rotation.z = (r - 2) * 0.07;
          reedClump.add(stalk);
        }
        surGroup.add(reedClump);
        animatedProps.push({ obj: reedClump, kind: 'sway', phase: i * 0.65, amp: 0.11 });
      }
    } else if (rid === 'pale_kingdom') {
      const iceChasmMat = new THREE.MeshStandardMaterial({
        color: 0x1a334a,
        emissive: 0x0c2138,
        emissiveIntensity: 0.35,
        roughness: 0.18,
        metalness: 0.42,
      });
      const crystalIceMat = new THREE.MeshStandardMaterial({
        color: 0x8cc8f0,
        emissive: 0x265e8c,
        emissiveIntensity: 0.3,
        roughness: 0.15,
        metalness: 0.3,
        transparent: true,
        opacity: 0.85,
      });
      addElementalAbyssPlane(iceChasmMat, -4.6);
      for (let i = 0; i < 16; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const rz = zone.zStart - (i + 0.5) * (atlasSpanZ / 16);
        const b = getSegBoundsAtZ(rz);
        const anchorX = b ? (side < 0 ? b.xMin : b.xMax) : side * zone.halfWidth;
        const rx = anchorX + side * (7.0 + (i % 3) * 4.5);
        if (isSegZone && isInsideSeg(rx, rz, -3.5)) continue;
        const ice = new THREE.Mesh(new THREE.ConeGeometry(1.8 + (i % 2) * 0.8, 10 + (i % 4) * 3.5, 5), crystalIceMat);
        ice.position.set(rx, -0.5, rz);
        ice.rotation.set(side * 0.18, i * 0.9, -side * 0.15);
        surGroup.add(ice);
      }
    } else if (rid === 'obsidian_depths') {
      const abyssMat = new THREE.MeshStandardMaterial({
        color: 0x100822,
        emissive: 0x240b4e,
        emissiveIntensity: 0.42,
        roughness: 0.1,
        metalness: 0.82,
      });
      const crystalClusterMat = new THREE.MeshStandardMaterial({
        color: 0x8e4ce8,
        emissive: 0x5c1eb8,
        emissiveIntensity: 0.65,
        roughness: 0.2,
      });
      addElementalAbyssPlane(abyssMat, -3.4);
      for (let i = 0; i < 16; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const rz = zone.zStart - (i + 0.5) * (atlasSpanZ / 16);
        const b = getSegBoundsAtZ(rz);
        const anchorX = b ? (side < 0 ? b.xMin : b.xMax) : side * zone.halfWidth;
        const rx = anchorX + side * (6.5 + (i % 3) * 4.2);
        if (isSegZone && isInsideSeg(rx, rz, -3.5)) continue;
        const shard = new THREE.Mesh(new THREE.OctahedronGeometry(1.7 + (i % 2) * 0.6, 0), crystalClusterMat);
        shard.scale.set(0.65, 2.8, 0.65);
        shard.position.set(rx, -1.2, rz);
        shard.rotation.z = side * 0.24;
        surGroup.add(shard);
      }
    } else if (rid === 'kingdom_of_greed') {
      const moltenGoldMat = new THREE.MeshStandardMaterial({
        color: 0x8f6214,
        emissive: 0x5c3906,
        emissiveIntensity: 0.48,
        roughness: 0.26,
        metalness: 0.82,
      });
      const coinPillarMat = new THREE.MeshStandardMaterial({
        color: 0xc89a2c,
        roughness: 0.34,
        metalness: 0.86,
      });
      addElementalAbyssPlane(moltenGoldMat, -4.4);
      for (let i = 0; i < 16; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const rz = zone.zStart - (i + 0.5) * (atlasSpanZ / 16);
        const b = getSegBoundsAtZ(rz);
        const anchorX = b ? (side < 0 ? b.xMin : b.xMax) : side * zone.halfWidth;
        const rx = anchorX + side * (7.2 + (i % 3) * 4.2);
        if (isSegZone && isInsideSeg(rx, rz, -3.5)) continue;
        const col = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.1, 12 + (i % 3) * 4, 8), coinPillarMat);
        col.position.set(rx, -0.4, rz);
        surGroup.add(col);
      }
    } else {
      const chasmMat = new THREE.MeshStandardMaterial({
        color: rid === 'hollow_dominion' ? 0x1b1610 : 0x101320,
        roughness: 0.32,
        metalness: 0.52,
      });
      addElementalAbyssPlane(chasmMat, -5.2);
      for (let i = 0; i < 12; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const rz = zone.zStart - (i + 0.5) * (atlasSpanZ / 12);
        const b = getSegBoundsAtZ(rz);
        const anchorX = b ? (side < 0 ? b.xMin : b.xMax) : side * zone.halfWidth;
        const rx = anchorX + side * (8.5 + (i % 2) * 4.0);
        if (isSegZone && isInsideSeg(rx, rz, -3.5)) continue;
        const pier = new THREE.Mesh(new THREE.BoxGeometry(3.2, 16, 3.2), stoneMat);
        pier.position.set(rx, -0.8, rz);
        surGroup.add(pier);
      }
    }

    if (zone.kind !== 'sanctum') {
      const plantStep = 9.5;
      for (let pz = zone.zStart - 8; pz >= zone.zEnd + 8; pz -= plantStep) {
        const b = getSegBoundsAtZ(pz);
        const lx = b ? b.xMin + 1.9 : -(zone.halfWidth - 1.9);
        const rx = b ? b.xMax - 1.9 : zone.halfWidth - 1.9;
        addSwayingFern(lx, pz, 0.95);
        addSwayingFern(rx, pz + 3.5, 1.05);
      }
    }
    group.add(surGroup);
  }

  // ══════════════════════════════════════════════════════════════════════
  // KINGDOM-ACCURATE LIVELY FIELD DETAILS (Grass/Ground Tufts, Trees, Gardens,
  // Tiered Fountains, Ornate Mirrors, and Armor & Weapon Displays)
  // ══════════════════════════════════════════════════════════════════════
  {
    const livelyGroup = new THREE.Group();
    const placedPts: Array<{ x: number; z: number; r: number }> = [];
    const canPlaceFeature = (x: number, z: number, r: number): boolean => {
      if (isSegZone && !isInsideSeg(x, z, r + 0.8)) return false;
      if (!isSegZone && zone.kind !== 'sanctum' && (Math.abs(x) > zone.halfWidth - r - 0.8 || z > zone.zStart - 4 || z < zone.zEnd + 4)) return false;
      if (zone.kind === 'sanctum' && Math.hypot(x, z) > zone.halfWidth - r - 2.2) return false;
      if (!isClearOfDoors(x, z, r + 5.4)) return false;
      if (shrines.some((sh) => Math.hypot(x - sh.x, z - sh.z) < r + 4.5)) return false;
      if (zone.kind !== 'sanctum' && Math.abs(x) < 5.6 + r * 0.4) return false;
      if (zone.kind === 'sanctum' && Math.hypot(x, z) < 20.5) return false;
      if (placedPts.some((p) => Math.hypot(x - p.x, z - p.z) < p.r + r + 2.2)) return false;
      return true;
    };
    const markPlaced = (x: number, z: number, r: number) => placedPts.push({ x, z, r });

    // A. Instanced Kingdom Grass / Frost Heather / Ember Scrub / Crystal Weed Tufts
    const grassHex =
      rid === 'weeping_forest'
        ? 0x2f5e3f
        : rid === 'pale_kingdom'
        ? 0x7da4bd
        : rid === 'ashen_throne'
        ? 0x453559
        : rid === 'crimson_marches'
        ? 0x5c2c20
        : rid === 'obsidian_depths'
        ? 0x5c3696
        : rid === 'hollow_dominion'
        ? 0x6b6032
        : 0x36473a;
    const tuftGeo = new THREE.ConeGeometry(0.14, 0.72, 4);
    const tuftMat = new THREE.MeshStandardMaterial({ color: grassHex, roughness: 0.9, metalness: 0.04 });
    const tuftCount = 120;
    const tuftInst = new THREE.InstancedMesh(tuftGeo, tuftMat, tuftCount);
    const td = new THREE.Object3D();
    for (let i = 0; i < tuftCount; i++) {
      let tx = 0;
      let tz = 0;
      if (zone.kind === 'sanctum') {
        const ang = envRand() * Math.PI * 2;
        const rad = THREE.MathUtils.lerp(18, zone.halfWidth - 3.2, envRand());
        tx = Math.cos(ang) * rad;
        tz = Math.sin(ang) * rad;
      } else if (segs && segs.length > 0) {
        const seg = segs[Math.floor(envRand() * segs.length)];
        tx = THREE.MathUtils.lerp(seg.xMin + 1.4, seg.xMax - 1.4, envRand());
        tz = THREE.MathUtils.lerp(seg.zMin + 1.4, seg.zMax - 1.4, envRand());
      } else {
        tx = (envRand() * 2 - 1) * (zone.halfWidth - 1.8);
        tz = THREE.MathUtils.lerp(zone.zEnd + 3, zone.zStart - 3, envRand());
      }
      const inCenterLane = zone.kind !== 'sanctum' && zone.kind !== 'forest' && Math.abs(tx) < 4.4;
      if (inCenterLane || !isInsideSeg(tx, tz, 1.1) || !isClearOfDoors(tx, tz, 4.6)) {
        td.scale.setScalar(0);
      } else {
        const ty = sampleTerrainBaseY(zone, tx, tz);
        const s = 0.75 + envRand() * 0.95;
        td.position.set(tx, ty + 0.28 * s, tz);
        td.rotation.set((envRand() - 0.5) * 0.28, envRand() * Math.PI * 2, (envRand() - 0.5) * 0.28);
        td.scale.set(s, s * (0.9 + envRand() * 0.5), s);
      }
      td.updateMatrix();
      tuftInst.setMatrixAt(i, td.matrix);
    }
    tuftInst.computeBoundingSphere();
    livelyGroup.add(tuftInst);

    // B. Living Kingdom Trees (open & exterior flanks across all applicable zones/kingdoms)
    const addKingdomTree = (tx: number, tz: number, scale = 1.0) => {
      if (!canPlaceFeature(tx, tz, 2.2)) return;
      const ty = sampleTerrainBaseY(zone, tx, tz);
      const tg = new THREE.Group();
      tg.position.set(tx, ty, tz);
      const tBark = new THREE.MeshStandardMaterial({
        color: rid === 'pale_kingdom' ? 0x3b444f : rid === 'hollow_dominion' ? 0x453528 : 0x261f1e,
        roughness: 0.94,
      });
      const canopyCol =
        rid === 'weeping_forest'
          ? 0x224a38
          : rid === 'pale_kingdom'
          ? 0x8db6d4
          : rid === 'hollow_dominion'
          ? 0x877234
          : rid === 'ashen_throne'
          ? 0x3d2457
          : rid === 'crimson_marches'
          ? 0x381918
          : 0x25382c;
      const canopyMat = new THREE.MeshStandardMaterial({ color: canopyCol, roughness: 0.86 });
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.32 * scale, 0.54 * scale, 4.8 * scale, 8), tBark);
      trunk.position.y = 2.4 * scale;
      tg.add(trunk);

      if (rid === 'pale_kingdom') {
        for (let k = 0; k < 3; k++) {
          const tier = new THREE.Mesh(new THREE.ConeGeometry((2.4 - k * 0.5) * scale, 2.8 * scale, 7), canopyMat);
          tier.position.y = (3.4 + k * 1.45) * scale;
          tg.add(tier);
        }
      } else if (rid === 'hollow_dominion' || rid === 'imperial_citadel') {
        const cypress = new THREE.Mesh(new THREE.ConeGeometry(1.45 * scale, 5.8 * scale, 9), canopyMat);
        cypress.position.y = 5.6 * scale;
        tg.add(cypress);
      } else {
        for (let k = 0; k < 3; k++) {
          const puff = new THREE.Mesh(new THREE.DodecahedronGeometry((1.9 - k * 0.25) * scale, 1), canopyMat);
          puff.position.set((k - 1) * 0.65 * scale, (4.8 + (k % 2) * 0.9) * scale, ((k % 2) - 0.5) * 0.5 * scale);
          tg.add(puff);
        }
      }
      tg.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
      livelyGroup.add(tg);
      addObstacle(tx, tz, 0.9 * scale, 0.9 * scale, ty + 7.5 * scale);
      markPlaced(tx, tz, 2.2);
    };

    if (zone.kind === 'forest' || zone.kind === 'courtyard' || zone.kind === 'city' || zone.kind === 'graveyard') {
      const zStep = 19;
      for (let z = zone.zStart - 12; z >= zone.zEnd + 12; z -= zStep) {
        const b = getSegBoundsAtZ(z);
        if (!b) continue;
        addKingdomTree(b.xMin + 3.2, z + 2, 0.95);
        addKingdomTree(b.xMax - 3.2, z - 3, 1.05);
      }
    }

    // C. Formal Stone Gardens & Kingdom Flowerbeds
    const addKingdomGarden = (gx: number, gz: number) => {
      if (!canPlaceFeature(gx, gz, 2.4)) return;
      const gy = sampleTerrainBaseY(zone, gx, gz);
      const gg = new THREE.Group();
      gg.position.set(gx, gy, gz);
      const curb = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.48, 2.8), stoneMat);
      curb.position.y = 0.24;
      const soil = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.42, 2.3), new THREE.MeshStandardMaterial({ color: 0x1e1815, roughness: 0.96 }));
      soil.position.y = 0.34;
      gg.add(curb, soil);
      const bloomCol =
        rid === 'ashen_throne'
          ? 0xa45eff
          : rid === 'weeping_forest'
          ? 0x4ae0b0
          : rid === 'pale_kingdom'
          ? 0x8cc8ff
          : rid === 'hollow_dominion'
          ? 0xf2c85b
          : rid === 'crimson_marches'
          ? 0xff5124
          : 0xb83850;
      const bloomMat = new THREE.MeshStandardMaterial({ color: bloomCol, emissive: bloomCol, emissiveIntensity: 0.18, roughness: 0.65 });
      for (let bx = -1.1; bx <= 1.1; bx += 0.72) {
        for (let bz = -0.65; bz <= 0.65; bz += 0.65) {
          const bush = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), tuftMat);
          bush.position.set(bx, 0.68, bz);
          const flower = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), bloomMat);
          flower.position.set(bx, 0.98, bz);
          gg.add(bush, flower);
        }
      }
      gg.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      livelyGroup.add(gg);
      addObstacle(gx, gz, 2.0, 1.5, gy + 1.4);
      markPlaced(gx, gz, 2.4);
    };

    // D. Tiered Ornate Stone Fountains
    const addKingdomFountain = (fx: number, fz: number) => {
      if (!canPlaceFeature(fx, fz, 2.6)) return;
      const fy = sampleTerrainBaseY(zone, fx, fz);
      const fg = new THREE.Group();
      fg.position.set(fx, fy, fz);
      const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.45, 0.68, 8), stoneMat);
      basin.position.y = 0.34;
      const waterCol =
        rid === 'crimson_marches'
          ? 0xd93a14
          : rid === 'obsidian_depths'
          ? 0x5c24a8
          : rid === 'weeping_forest'
          ? 0x1e6b63
          : rid === 'pale_kingdom'
          ? 0x4580ad
          : 0x2a485e;
      const water = new THREE.Mesh(
        new THREE.CircleGeometry(1.88, 16),
        new THREE.MeshStandardMaterial({ color: waterCol, emissive: waterCol, emissiveIntensity: 0.2, roughness: 0.08, metalness: 0.78 }),
      );
      water.rotation.x = -Math.PI / 2;
      water.position.y = 0.68;
      const spire = new THREE.Mesh(
        new THREE.LatheGeometry([
          new THREE.Vector2(0.42, 0),
          new THREE.Vector2(0.26, 1.15),
          new THREE.Vector2(0.92, 1.42),
          new THREE.Vector2(0.24, 2.15),
          new THREE.Vector2(0.08, 2.85),
        ], 8),
        stoneMat,
      );
      spire.position.y = 0.55;
      const fin = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), brassMat);
      fin.position.y = 3.55;
      fg.add(basin, water, spire, fin);
      fg.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      livelyGroup.add(fg);
      addObstacle(fx, fz, 2.35, 2.35, gyFountainHeight(fy));
      markPlaced(fx, fz, 2.6);
    };
    const gyFountainHeight = (baseY: number) => baseY + 3.8;

    // E. Standing Gothic Mirrors (using createMirrorTexture)
    const fieldMirrorTex = createMirrorTexture(accentHexStr, maxAnisotropy);
    const fieldMirrorMat = new THREE.MeshStandardMaterial({
      map: fieldMirrorTex,
      roughness: 0.12,
      metalness: 0.88,
      emissive: 0x1a2234,
      emissiveIntensity: 0.32,
    });
    const addStandingMirror = (mx: number, mz: number, ry: number) => {
      if (!canPlaceFeature(mx, mz, 1.4)) return;
      const my = sampleTerrainBaseY(zone, mx, mz);
      const mg = new THREE.Group();
      mg.position.set(mx, my, mz);
      mg.rotation.y = ry;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.72, 0.32, 0.82), stoneMat);
      plinth.position.y = 0.16;
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.48, 2.95, 0.22), brassMat);
      frame.position.y = 1.78;
      const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.18, 2.62), fieldMirrorMat);
      glass.position.set(0, 1.78, 0.12);
      const glassBack = glass.clone();
      glassBack.rotation.y = Math.PI;
      glassBack.position.z = -0.12;
      const crown = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.72, 4), brassMat);
      crown.rotation.y = Math.PI / 4;
      crown.position.y = 3.55;
      mg.add(plinth, frame, glass, glassBack, crown);
      livelyGroup.add(mg);
      addObstacle(mx, mz, 0.9, 0.55, my + 3.8);
      markPlaced(mx, mz, 1.4);
    };

    // F. Field Armor Plinth Displays & Ceremonial Weapon Stands
    const displaySteelMat = new THREE.MeshStandardMaterial({ color: 0x72788a, metalness: 0.82, roughness: 0.26 });
    const addArmorDisplay = (ax: number, az: number, ry: number) => {
      if (!canPlaceFeature(ax, az, 1.4)) return;
      const ay = sampleTerrainBaseY(zone, ax, az);
      const ag = new THREE.Group();
      ag.position.set(ax, ay, az);
      ag.rotation.y = ry;
      const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.86, 0.52, 8), stoneMat);
      plinth.position.y = 0.26;
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 1.65, 6), ironMat);
      post.position.y = 1.25;
      const torso = createSculptedTorso(displaySteelMat, 0.56, 0.44);
      torso.position.y = 1.68;
      const helm = createSculptedHelm(brassMat, 0.17, 0.34, true);
      helm.position.y = 2.38;
      const greatsword = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.85, 0.03), displaySteelMat);
      greatsword.position.set(0.48, 1.38, 0.14);
      greatsword.rotation.z = -0.14;
      ag.add(plinth, post, torso, helm, greatsword);
      ag.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
      livelyGroup.add(ag);
      addObstacle(ax, az, 0.82, 0.82, ay + 2.8);
      markPlaced(ax, az, 1.4);
    };

    // Place gardens, fountains, mirrors & armor displays thoughtfully in wide flanks & sanctum rings
    if (zone.kind === 'sanctum') {
      const rRing = zone.halfWidth - 8.5;
      addKingdomFountain(-rRing, -5);
      addKingdomGarden(rRing, -5);
      addStandingMirror(-rRing, 8, Math.PI * 0.4);
      addStandingMirror(rRing, 8, -Math.PI * 0.4);
      addArmorDisplay(-rRing + 2.5, 16, Math.PI * 0.35);
      addArmorDisplay(rRing - 2.5, 16, -Math.PI * 0.35);
      if (rid === 'weeping_forest' || rid === 'pale_kingdom' || rid === 'hollow_dominion' || rid === 'ashen_throne') {
        addKingdomTree(-rRing, -16, 1.1);
        addKingdomTree(rRing, -16, 1.1);
      }
    } else if (segs && segs.length > 0) {
      segs.forEach((seg, si) => {
        const sw = seg.xMax - seg.xMin;
        const sd = seg.zMax - seg.zMin;
        const midSz = (seg.zMin + seg.zMax) * 0.5;
        if (sw >= 22 && sd >= 14) {
          addKingdomGarden(seg.xMin + 4.4, midSz);
          addKingdomFountain(seg.xMax - 4.4, midSz);
        } else if (sw >= 18) {
          const sx = si % 2 === 0 ? seg.xMin + 3.4 : seg.xMax - 3.4;
          if (zone.kind === 'nave' || zone.kind === 'courtyard' || zone.kind === 'city') {
            addStandingMirror(sx, midSz - 2.5, si % 2 === 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
            addArmorDisplay(sx, midSz + 4.5, si % 2 === 0 ? Math.PI * 0.5 : -Math.PI * 0.5);
          } else {
            addKingdomGarden(sx, midSz);
          }
        }
      });
    } else {
      const fx = Math.max(8.5, zone.halfWidth - 5.2);
      addKingdomGarden(-fx, 6);
      addKingdomFountain(fx, -6);
      addStandingMirror(-fx + 1.5, -14, Math.PI * 0.45);
      addArmorDisplay(fx - 1.5, 14, -Math.PI * 0.45);
    }

    group.add(livelyGroup);
  }

  // Systematic shadow & depth grounding pass across all solid geometry (excluding sky, mist, additive VFX & transparent decals)
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || obj === skyDome || obj.userData?.noShadow) return;
    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    if (!mat) return;
    const std = mat as THREE.MeshStandardMaterial;
    if (std.blending === THREE.AdditiveBlending) return;
    if (std.transparent && std.opacity < 0.72) return;
    if ((mat as THREE.MeshBasicMaterial).isMeshBasicMaterial) return;
    const isPlaneFloor = mesh.geometry instanceof THREE.PlaneGeometry && Math.abs(mesh.rotation.x + Math.PI / 2) < 0.15;
    mesh.receiveShadow = true;
    if (!isPlaneFloor) {
      mesh.castShadow = true;
    }
  });

  return { group, brazierLights, flames, mistPlanes, shrineVisuals, doorVisuals, skyDome, animatedProps, obstacles };
}

// ============================================================
// CLIMBABLE BUILDINGS, ENVIRONMENTAL TRAPS & LOOT CHESTS
// ============================================================

export interface TrapVisual {
  spec: ZoneTrapSpec;
  group: THREE.Group;
  coreMesh: THREE.Mesh;
  ringMesh: THREE.Mesh;
  light: THREE.PointLight | null;
  cooldownLeft: number;
  destroyed: boolean;
}

export interface ChestVisual {
  spec: ZoneChestSpec;
  group: THREE.Group;
  lidPivot: THREE.Group;
  glowMesh: THREE.Mesh;
  light: THREE.PointLight;
  opened: boolean;
}

export interface AllyRig {
  root: THREE.Group;
  bodyPivot: THREE.Group;
  rightArm: THREE.Group;
  leftArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  hpBarFill: THREE.Mesh;
  hpBarGroup: THREE.Group;
  role: 'veydran' | 'commander' | 'mage' | 'vanguard' | 'halberd' | 'arbalest';
  staffOrb?: THREE.Mesh;
}

export interface FortressWallCollider {
  xMin: number;
  xMax: number;
  zMin: number;
  zMax: number;
}

export interface FortressDoorVisual {
  id: string;
  label: string;
  pivot: THREE.Group;
  x: number;
  z: number;
  isOpen: boolean;
  currentAngle: number;
  openAngle: number;
  closedAngle: number;
  colliderHalfW: number;
  colliderHalfD: number;
}

export interface FortressNpcMotion {
  id: RetainerId | 'soldier';
  rig: AllyRig;
  baseYaw: number;
  homeX: number;
  homeZ: number;
  waypoints: Array<{ x: number; z: number }>;
  wpIdx: number;
  waitTimer: number;
  idleKind: 'breathing' | 'weapon_flourish' | 'cast_orb' | 'read_tome' | 'pray' | 'look_around';
  phase: number;
  speed: number;
  x: number;
  z: number;
}

export interface FortressInteractable {
  id: string;
  label: string;
  subtitle: string;
  kind: 'retainer' | 'soldier' | 'forge' | 'war_table' | 'throne' | 'grimoire' | 'codex' | 'sanctuary' | 'door';
  retainerId?: RetainerId;
  doorId?: string;
  x: number;
  y: number;
  z: number;
  ringMesh: THREE.Mesh;
}

export function buildZoneBuildingMeshes(
  zone: JourneyZoneDef,
  buildings: ZoneBuildingSpec[],
  region: RegionDef,
  maxAnisotropy: number,
): THREE.Group {
  const container = new THREE.Group();
  if (buildings.length === 0) return container;

  const wallTex = createGothicStoneWallTexture(maxAnisotropy);
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x3b3544,
    map: wallTex.map,
    bumpMap: wallTex.bumpMap,
    bumpScale: 0.2,
    roughnessMap: wallTex.roughnessMap,
    roughness: 0.88,
    metalness: 0.14,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x26212e,
    roughness: 0.6,
    metalness: 0.52,
  });
  const slateTex = createRoofSlateTexture(maxAnisotropy);
  const roofDeckMat = new THREE.MeshStandardMaterial({
    map: slateTex.map,
    bumpMap: slateTex.bumpMap,
    bumpScale: 0.12,
    roughness: 0.82,
    metalness: 0.18,
  });
  const oakTex = createDarkOakTexture(maxAnisotropy);
  const rampMat = new THREE.MeshStandardMaterial({
    map: oakTex.map,
    bumpMap: oakTex.bumpMap,
    bumpScale: 0.1,
    roughness: 0.86,
  });
  const windowMat = new THREE.MeshBasicMaterial({
    color: region.brazierColor,
    transparent: true,
    opacity: 0.55,
  });

  for (const b of buildings) {
    const bg = new THREE.Group();
    const baseY = sampleTerrainBaseY(zone, b.x, b.z);
    // Sink foundation deeper so buildings sit seamlessly even on steep slopes
    const bodyHeight = b.height + 2.4;
    const body = new THREE.Mesh(new THREE.BoxGeometry(b.width, bodyHeight, b.depth), stoneMat);
    body.position.set(0, baseY + b.height - bodyHeight * 0.5, 0);
    body.castShadow = true;
    body.receiveShadow = true;
    bg.add(body);

    // Rooftop walkable slate cap
    const cap = new THREE.Mesh(new THREE.BoxGeometry(b.width + 0.5, 0.36, b.depth + 0.5), roofDeckMat);
    cap.position.set(0, baseY + b.height - 0.18, 0);
    cap.receiveShadow = true;
    bg.add(cap);

    // Corner gothic buttress pilasters
    [-1, 1].forEach((sx) => {
      [-1, 1].forEach((sz) => {
        const pil = new THREE.Mesh(new THREE.BoxGeometry(0.95, bodyHeight + 0.8, 0.95), trimMat);
        pil.position.set(sx * (b.width * 0.5), baseY + b.height - bodyHeight * 0.5 + 0.4, sz * (b.depth * 0.5));
        pil.castShadow = true;
        bg.add(pil);
      });
    });

    // Arched gothic ember windows on facades
    [-1, 1].forEach((dir) => {
      const win = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.9, 0.18), windowMat);
      win.position.set(0, baseY + b.height * 0.55, dir * (b.depth * 0.5 + 0.05));
      bg.add(win);
    });

    // Rooftop battlement merlons along edges (leaving opening where ramp meets roof)
    const merlonH = 0.88;
    const merlonY = baseY + b.height + merlonH * 0.5;
    const sides: Array<{ side: ZoneBuildingSpec['rampSide']; px: number; pz: number; len: number; horiz: boolean }> = [
      { side: 'north', px: 0, pz: -b.depth * 0.5 + 0.15, len: b.width, horiz: true },
      { side: 'south', px: 0, pz: b.depth * 0.5 - 0.15, len: b.width, horiz: true },
      { side: 'west', px: -b.width * 0.5 + 0.15, pz: 0, len: b.depth, horiz: false },
      { side: 'east', px: b.width * 0.5 - 0.15, pz: 0, len: b.depth, horiz: false },
    ];
    for (const s of sides) {
      const posts = 4;
      for (let pi = 0; pi < posts; pi++) {
        const off = ((pi + 0.5) / posts - 0.5) * (s.len - 1.2);
        // Leave center clear on ramp entry side
        if (s.side === b.rampSide && Math.abs(off) < 1.9) continue;
        const m = new THREE.Mesh(
          new THREE.BoxGeometry(s.horiz ? 1.1 : 0.42, merlonH, s.horiz ? 0.42 : 1.1),
          stoneMat,
        );
        m.position.set(s.horiz ? off : s.px, merlonY, s.horiz ? s.pz : off);
        m.castShadow = true;
        bg.add(m);
      }
    }

    // Sloped walkable Ramp / Stone Staircase connecting base terrain smoothly to rooftop
    const rampLen = b.height * 1.85;
    const rampW = 3.8;
    const slopeHyp = Math.hypot(rampLen, b.height);
    const slopeAngle = Math.atan2(b.height, rampLen);
    const rampGroup = new THREE.Group();
    const deck = new THREE.Mesh(new THREE.BoxGeometry(rampW, 0.32, slopeHyp + 0.4), rampMat);
    deck.castShadow = true;
    deck.receiveShadow = true;
    rampGroup.add(deck);
    // Individual wooden/stone stair treads along slope
    const stepCount = 9;
    for (let st = 0; st < stepCount; st++) {
      const t = (st + 0.5) / stepCount - 0.5;
      const tread = new THREE.Mesh(new THREE.BoxGeometry(rampW - 0.25, 0.16, 0.45), stoneMat);
      tread.position.set(0, 0.18, t * slopeHyp);
      rampGroup.add(tread);
    }

    if (b.rampSide === 'south') {
      rampGroup.position.set(0, baseY + b.height * 0.5 - 0.08, b.depth * 0.5 + rampLen * 0.5);
      rampGroup.rotation.x = slopeAngle;
    } else if (b.rampSide === 'north') {
      rampGroup.position.set(0, baseY + b.height * 0.5 - 0.08, -(b.depth * 0.5 + rampLen * 0.5));
      rampGroup.rotation.x = -slopeAngle;
    } else if (b.rampSide === 'east') {
      rampGroup.rotation.y = Math.PI / 2;
      rampGroup.rotation.order = 'YXZ';
      rampGroup.rotation.x = slopeAngle;
      rampGroup.position.set(b.width * 0.5 + rampLen * 0.5, baseY + b.height * 0.5 - 0.08, 0);
    } else if (b.rampSide === 'west') {
      rampGroup.rotation.y = -Math.PI / 2;
      rampGroup.rotation.order = 'YXZ';
      rampGroup.rotation.x = slopeAngle;
      rampGroup.position.set(-(b.width * 0.5 + rampLen * 0.5), baseY + b.height * 0.5 - 0.08, 0);
    }
    bg.add(rampGroup);

    bg.position.set(b.x, 0, b.z);
    container.add(bg);
  }

  return container;
}

export function buildZoneTrapVisuals(zone: JourneyZoneDef, traps: ZoneTrapSpec[]): TrapVisual[] {
  const visuals: TrapVisual[] = [];
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x2a2530, metalness: 0.78, roughness: 0.4 });
  const barrelWoodMat = new THREE.MeshStandardMaterial({ color: 0x3b2316, roughness: 0.9 });
  const oilMat = new THREE.MeshStandardMaterial({ color: 0xd9481a, emissive: 0x9c280b, emissiveIntensity: 0.9 });
  const spikeMat = new THREE.MeshStandardMaterial({ color: 0xbac2cf, metalness: 0.88, roughness: 0.25 });
  const sporeMat = new THREE.MeshStandardMaterial({ color: 0x58cc68, emissive: 0x297834, emissiveIntensity: 0.75 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x45404e, roughness: 0.9 });

  for (const spec of traps) {
    const g = new THREE.Group();
    const gy = sampleTerrainBaseY(zone, spec.x, spec.z);
    g.position.set(spec.x, gy, spec.z);

    let coreMesh: THREE.Mesh;
    let light: THREE.PointLight | null = null;
    const ringColor =
      spec.kind === 'oil_cask' || spec.kind === 'flame_grate' || spec.kind === 'flame_fissure'
        ? 0xf05c28
        : spec.kind === 'spore_vent' || spec.kind === 'vine_snare'
          ? 0x5cd675
          : spec.kind === 'water_pool'
            ? 0x4fb4f5
            : spec.kind === 'crumbling_pillar'
              ? 0xd4a656
              : 0x9ea8b8;

    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(spec.radius * 0.42, spec.radius * 0.48, 28),
      new THREE.MeshBasicMaterial({
        color: ringColor,
        transparent: true,
        opacity: 0.36,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.06;
    g.add(ringMesh);

    if (spec.kind === 'oil_cask') {
      const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.56, 1.38, 12), barrelWoodMat);
      barrel.position.y = 0.69;
      barrel.castShadow = true;
      const hoop1 = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.04, 6, 14), ironMat);
      hoop1.rotation.x = Math.PI / 2;
      hoop1.position.y = 0.34;
      const hoop2 = hoop1.clone();
      hoop2.position.y = 1.04;
      coreMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), oilMat);
      coreMesh.position.y = 1.54;
      g.add(barrel, hoop1, hoop2, coreMesh);
      light = new THREE.PointLight(0xe85a24, 2.0, 9);
      light.position.y = 1.5;
      g.add(light);
    } else if (spec.kind === 'flame_grate') {
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.65, 0.22, 8), ironMat);
      rim.position.y = 0.11;
      coreMesh = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.14, 8), oilMat);
      coreMesh.position.y = 0.15;
      g.add(rim, coreMesh);
      for (let b = -1; b <= 1; b++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.08, 0.12), ironMat);
        bar.position.set(0, 0.24, b * 0.55);
        g.add(bar);
      }
      light = new THREE.PointLight(0xd9481c, 2.2, 10);
      light.position.y = 0.8;
      g.add(light);
    } else if (spec.kind === 'flame_fissure') {
      // Natural volcanic magma crack with glowing rock lip and flickering fire spire
      const rimRockMat = new THREE.MeshStandardMaterial({ color: 0x3b2c2a, roughness: 0.92 });
      const crackSlab = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.18, 1.45), rimRockMat);
      crackSlab.position.y = 0.09;
      const magmaGlow = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 0.14, 0.65),
        new THREE.MeshBasicMaterial({ color: 0xff6e24 }),
      );
      magmaGlow.position.y = 0.14;
      coreMesh = new THREE.Mesh(
        new THREE.ConeGeometry(0.45, 1.25, 7),
        new THREE.MeshBasicMaterial({ color: 0xff9238, transparent: true, opacity: 0.88 }),
      );
      coreMesh.position.y = 0.72;
      g.add(crackSlab, magmaGlow, coreMesh);
      for (let r = -1; r <= 1; r += 2) {
        const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), rimRockMat);
        rock.position.set(r * 1.15, 0.28, r * 0.35);
        rock.scale.set(1.2, 0.65, 1.0);
        g.add(rock);
      }
      light = new THREE.PointLight(0xff6b24, 2.6, 12);
      light.position.y = 1.0;
      g.add(light);
    } else if (spec.kind === 'vine_snare') {
      // Natural grasping briar vine patch that roots enemies or player stepping through
      const vineMat = new THREE.MeshStandardMaterial({ color: 0x2f5e36, roughness: 0.88 });
      const thornMat = new THREE.MeshStandardMaterial({ color: 0x67b862, emissive: 0x1e4d23, emissiveIntensity: 0.45 });
      const basePatch = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 2.1, 0.12, 12), vineMat);
      basePatch.position.y = 0.06;
      coreMesh = new THREE.Mesh(new THREE.TorusKnotGeometry(0.75, 0.12, 36, 6, 2, 3), thornMat);
      coreMesh.rotation.x = Math.PI / 2;
      coreMesh.position.y = 0.26;
      g.add(basePatch, coreMesh);
      for (let v = 0; v < 6; v++) {
        const ang = (v / 6) * Math.PI * 2;
        const tendril = new THREE.Mesh(new THREE.ConeGeometry(0.11, 1.05, 5), vineMat);
        tendril.position.set(Math.cos(ang) * 1.25, 0.45, Math.sin(ang) * 1.25);
        tendril.rotation.z = -Math.cos(ang) * 0.55;
        tendril.rotation.x = Math.sin(ang) * 0.55;
        g.add(tendril);
      }
      light = new THREE.PointLight(0x4ea856, 1.4, 8);
      light.position.y = 0.7;
      g.add(light);
    } else if (spec.kind === 'water_pool') {
      // Natural shallow reflective water basin that chills/slows and conducts shock
      const basinMat = new THREE.MeshStandardMaterial({ color: 0x4c4d52, roughness: 0.92 });
      const waterMat = new THREE.MeshStandardMaterial({
        color: 0x2d7ab8,
        emissive: 0x164166,
        emissiveIntensity: 0.35,
        metalness: 0.45,
        roughness: 0.18,
        transparent: true,
        opacity: 0.86,
      });
      const bank = new THREE.Mesh(new THREE.TorusGeometry(2.3, 0.28, 8, 22), basinMat);
      bank.rotation.x = Math.PI / 2;
      bank.position.y = 0.08;
      coreMesh = new THREE.Mesh(new THREE.CircleGeometry(2.25, 22), waterMat);
      coreMesh.rotation.x = -Math.PI / 2;
      coreMesh.position.y = 0.11;
      g.add(bank, coreMesh);
      light = new THREE.PointLight(0x4ea8f0, 1.5, 9);
      light.position.y = 0.65;
      g.add(light);
    } else if (spec.kind === 'spike_plate') {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.18, 2.6), stoneMat);
      slab.position.y = 0.09;
      coreMesh = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 2.1), ironMat);
      coreMesh.position.y = 0.15;
      g.add(slab, coreMesh);
      for (let sx = -0.65; sx <= 0.66; sx += 0.65) {
        for (let sz = -0.65; sz <= 0.66; sz += 0.65) {
          const sp = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.82, 5), spikeMat);
          sp.position.set(sx, 0.42, sz);
          g.add(sp);
        }
      }
    } else if (spec.kind === 'spore_vent') {
      const mound = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.85, 9), stoneMat);
      mound.position.y = 0.42;
      coreMesh = new THREE.Mesh(new THREE.DodecahedronGeometry(0.55, 0), sporeMat);
      coreMesh.position.y = 0.86;
      g.add(mound, coreMesh);
      light = new THREE.PointLight(0x5ed46c, 1.6, 8);
      light.position.y = 1.2;
      g.add(light);
    } else {
      // crumbling_pillar
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.45, 1.6), stoneMat);
      plinth.position.y = 0.22;
      coreMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.72, 4.4, 7), stoneMat);
      coreMesh.position.y = 2.6;
      coreMesh.castShadow = true;
      const crack = new THREE.Mesh(new THREE.TorusGeometry(0.66, 0.06, 5, 12), oilMat);
      crack.rotation.x = Math.PI / 2;
      crack.position.y = 1.5;
      g.add(plinth, coreMesh, crack);
    }

    visuals.push({
      spec,
      group: g,
      coreMesh,
      ringMesh,
      light,
      cooldownLeft: 0,
      destroyed: false,
    });
  }

  return visuals;
}

export function buildZoneChestVisuals(
  zone: JourneyZoneDef,
  buildings: ZoneBuildingSpec[],
  chests: ZoneChestSpec[],
  openedIds: string[],
): ChestVisual[] {
  const out: ChestVisual[] = [];
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x3b2618, roughness: 0.86 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x262933, metalness: 0.8, roughness: 0.35 });
  const goldMat = new THREE.MeshStandardMaterial({ color: 0xd4aa52, metalness: 0.86, roughness: 0.26 });

  for (const spec of chests) {
    const opened = openedIds.includes(spec.id);
    const g = new THREE.Group();
    const gy = sampleZoneElevationY(zone, buildings, spec.x, spec.z, 12);
    g.position.set(spec.x, gy, spec.z);

    const trimMat = spec.tier === 'iron' ? ironMat : goldMat;
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.62, 0.88), woodMat);
    base.position.y = 0.31;
    base.castShadow = true;
    const bandL = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.66, 0.94), trimMat);
    bandL.position.set(-0.46, 0.32, 0);
    const bandR = bandL.clone();
    bandR.position.x = 0.46;
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.24, 0.12), trimMat);
    lock.position.set(0, 0.56, 0.45);
    g.add(base, bandL, bandR, lock);

    const lidPivot = new THREE.Group();
    lidPivot.position.set(0, 0.62, -0.44);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.44, 0.44, 1.4, 10, 1, false, 0, Math.PI), woodMat);
    lid.rotation.z = Math.PI / 2;
    lid.rotation.y = Math.PI / 2;
    lid.position.set(0, 0, 0.44);
    const lidTrim = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.12, 0.92), trimMat);
    lidTrim.position.set(0, 0.06, 0.44);
    lidPivot.add(lid, lidTrim);
    lidPivot.rotation.x = opened ? -1.15 : 0;
    g.add(lidPivot);

    const col = spec.tier === 'reliquary' ? 0xe06458 : spec.tier === 'gilded' ? 0xf2c66d : 0x7ac7d6;
    const glowMesh = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.22, 0),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: opened ? 0 : 0.85 }),
    );
    glowMesh.position.y = 1.25;
    glowMesh.visible = !opened;
    const light = new THREE.PointLight(col, opened ? 0 : 2.6, 8);
    light.position.y = 1.4;
    g.add(glowMesh, light);

    out.push({ spec, group: g, lidPivot, glowMesh, light, opened });
  }
  return out;
}

export function buildAllyRig(role: 'veydran' | 'commander' | 'mage' | 'vanguard' | 'halberd' | 'arbalest'): AllyRig {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const isVeydran = role === 'veydran';
  const isCommander = role === 'commander';
  const isMage = role === 'mage';
  const armorColor = isVeydran ? 0x4b333c : isCommander ? 0x3b3546 : isMage ? 0x2c2448 : 0x303542;
  const trimColor = isVeydran ? 0xe6b85c : isCommander ? 0xd8a84a : isMage ? 0x76b8ff : 0xa0a8ba;
  const cloakColor = isVeydran ? 0x9c1e2a : isCommander ? 0x782230 : isMage ? 0x422a7a : 0x361c25;

  const plateMat = new THREE.MeshStandardMaterial({ color: armorColor, metalness: isMage ? 0.25 : 0.76, roughness: isMage ? 0.72 : 0.34 });
  const trimMat = new THREE.MeshStandardMaterial({ color: trimColor, metalness: 0.85, roughness: 0.26 });
  const cloakMat = new THREE.MeshStandardMaterial({ color: cloakColor, roughness: 0.86, side: THREE.DoubleSide });
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0xcbd2de, metalness: 0.9, roughness: 0.22 });

  const torso = createSculptedTorso(plateMat, isVeydran ? 1.12 : isCommander ? 1.06 : isMage ? 0.86 : 0.95, isMage ? 0.64 : 0.72);
  torso.position.y = 0.98;
  bodyPivot.add(torso);

  // Sculpted Gothic Gorget, Waist Belt, Gilded Buckle & Flared Hip Tassets
  const allyGorget = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.036, 7, 16), trimMat);
  allyGorget.rotation.x = Math.PI / 2;
  allyGorget.position.set(0, 1.78, 0.03);
  const allyBelt = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.038, 7, 16), plateMat);
  allyBelt.rotation.x = Math.PI / 2;
  allyBelt.scale.set(1.04, 0.78, 1);
  allyBelt.position.set(0, 1.02, 0.01);
  const allyBuckle = new THREE.Mesh(new THREE.OctahedronGeometry(0.068, 0), trimMat);
  allyBuckle.scale.set(0.9, 1.25, 0.5);
  allyBuckle.position.set(0, 1.02, 0.22);
  const chestSigil = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.055, 0),
    new THREE.MeshBasicMaterial({ color: isVeydran ? 0xffcb66 : isCommander ? 0xf5b858 : isMage ? 0x6ce2ff : 0x8ad8ea }),
  );
  chestSigil.scale.set(0.75, 1.35, 0.5);
  chestSigil.position.set(0, 1.46, 0.26);
  bodyPivot.add(allyGorget, allyBelt, allyBuckle, chestSigil);

  [-1, 1].forEach((side) => {
    const tasset = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.32, 0.05), isMage ? cloakMat : plateMat);
    tasset.position.set(side * 0.23, 0.88, 0.06);
    tasset.rotation.set(0.06, side * 0.42, side * 0.16);
    const knee = new THREE.Mesh(new THREE.ConeGeometry(0.068, 0.16, 4), trimMat);
    knee.rotation.x = Math.PI * 0.36;
    knee.position.set(side * 0.18, 0.5, 0.12);
    bodyPivot.add(tasset, knee);
  });

  // Helm / Hood & Crest
  const helm = createSculptedHelm(isMage ? cloakMat : plateMat, isMage ? 0.22 : 0.19, isMage ? 0.44 : 0.4, isVeydran || isCommander);
  helm.position.y = 1.88;
  bodyPivot.add(helm);
  const visor = new THREE.Mesh(
    new THREE.BoxGeometry(0.22, 0.045, 0.06),
    new THREE.MeshBasicMaterial({ color: isVeydran ? 0xffcb66 : isCommander ? 0xf5b858 : isMage ? 0x6ce2ff : 0x6bcce0 }),
  );
  visor.position.set(0, 2.02, 0.18);
  bodyPivot.add(visor);
  if (isVeydran || isCommander) {
    const crest = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.46, 6), cloakMat);
    crest.rotation.x = -0.35;
    crest.position.set(0, 2.36, -0.08);
    bodyPivot.add(crest);
  }
  if (isCommander) {
    // Tall gilded war banner pole rising from commander backplate
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 3.15, 6), trimMat);
    pole.position.set(-0.28, 2.25, -0.32);
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 1.18), cloakMat);
    flag.position.set(0.08, 3.15, -0.32);
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), trimMat);
    finial.position.set(-0.28, 3.86, -0.32);
    bodyPivot.add(pole, flag, finial);
  }

  // Cape
  const cape = new THREE.Mesh(new THREE.PlaneGeometry(isVeydran || isCommander ? 0.82 : 0.6, 1.52), cloakMat);
  cape.position.set(0, 1.15, -0.26);
  cape.rotation.x = 0.14;
  bodyPivot.add(cape);

  const buildLimb = (x: number, y: number, r: number, len: number) => {
    const g = new THREE.Group();
    g.position.set(x, y, 0);
    const m = createSculptedLimb(r, r * 0.88, r * 0.74, len, isMage ? cloakMat : plateMat);
    g.add(m);
    return g;
  };
  const leftLeg = buildLimb(-0.18, 0.95, 0.11, 0.92);
  const rightLeg = buildLimb(0.18, 0.95, 0.11, 0.92);
  const leftArm = buildLimb(-0.42, 1.66, 0.095, 0.74);
  const rightArm = buildLimb(0.42, 1.66, 0.095, 0.74);
  bodyPivot.add(leftLeg, rightLeg, leftArm, rightArm);

  // Layered Rimmed Pauldrons
  [-1, 1].forEach((side) => {
    const pRad = isVeydran || isCommander ? 0.26 : 0.2;
    const p = new THREE.Mesh(
      new THREE.SphereGeometry(pRad, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56),
      plateMat,
    );
    p.position.set(side * 0.42, 1.68, 0);
    p.rotation.z = side * -0.45;
    const pRim = new THREE.Mesh(new THREE.TorusGeometry(pRad * 0.92, 0.024, 6, 14), trimMat);
    pRim.rotation.set(Math.PI / 2, 0, side * -0.45);
    pRim.position.set(side * 0.42, 1.68, 0);
    bodyPivot.add(p, pRim);
    if (isVeydran || isCommander) {
      const sp = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.26, 4), trimMat);
      sp.position.set(side * 0.54, 1.88, 0);
      sp.rotation.z = side * -0.4;
      bodyPivot.add(sp);
    }
  });

  let staffOrb: THREE.Mesh | undefined;
  // Weapons & Shields per role
  if (role === 'veydran' || role === 'commander') {
    const hilt = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 6), trimMat);
    hilt.position.set(0, -0.74, 0.22);
    hilt.rotation.x = Math.PI * 0.45;
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.08), trimMat);
    guard.position.set(0, -0.72, 0.4);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.045, isVeydran ? 1.65 : 1.42), bladeMat);
    blade.position.set(0, -0.7, 1.18);
    const fuller = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.055, isVeydran ? 1.25 : 1.05), trimMat);
    fuller.position.set(0, -0.7, 1.05);
    rightArm.add(hilt, guard, blade, fuller);
    const shield = createHeaterShield(plateMat, trimMat, isVeydran ? 1.04 : 0.94);
    shield.position.set(-0.12, -0.46, 0.14);
    shield.rotation.y = -Math.PI * 0.35;
    leftArm.add(shield);
  } else if (role === 'mage') {
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.036, 2.35, 7), trimMat);
    staff.position.set(0, -0.15, 0.32);
    staff.rotation.x = 0.22;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.028, 6, 14), trimMat);
    crown.position.set(0, 1.05, 0.56);
    const outerCrown = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.018, 6, 16), new THREE.MeshBasicMaterial({ color: 0x62dcff }));
    outerCrown.rotation.x = Math.PI / 3;
    outerCrown.position.set(0, 1.05, 0.56);
    staffOrb = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14, 0),
      new THREE.MeshBasicMaterial({ color: 0x62dcff }),
    );
    staffOrb.position.set(0, 1.05, 0.56);
    rightArm.add(staff, crown, outerCrown, staffOrb);
  } else if (role === 'halberd') {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.032, 2.35, 6), trimMat);
    pole.rotation.x = Math.PI * 0.45;
    pole.position.set(0, -0.68, 0.65);
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.045, 0.18, 6), trimMat);
    collar.rotation.x = Math.PI * 0.45;
    collar.position.set(0, -0.5, 1.45);
    const axe = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.38, 0.46), bladeMat);
    axe.position.set(0, -0.4, 1.56);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.34, 4), bladeMat);
    tip.rotation.x = Math.PI * 0.45;
    tip.position.set(0, -0.32, 1.84);
    rightArm.add(pole, collar, axe, tip);
  } else if (role === 'arbalest') {
    const stock = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.96), trimMat);
    stock.position.set(0, -0.66, 0.44);
    const prod = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.05, 0.07), bladeMat);
    prod.position.set(0, -0.65, 0.84);
    const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.42, 4), new THREE.MeshBasicMaterial({ color: 0x7ad8e8 }));
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(0, -0.6, 0.72);
    const quiver = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.065, 0.64, 7), cloakMat);
    quiver.position.set(-0.22, 1.38, -0.24);
    quiver.rotation.z = -0.32;
    bodyPivot.add(quiver);
    rightArm.add(stock, prod, bolt);
  } else {
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.045, 0.06), trimMat);
    guard.position.set(0, -0.68, 0.18);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.036, 1.18), bladeMat);
    blade.position.set(0, -0.68, 0.72);
    rightArm.add(guard, blade);
    const shield = createHeaterShield(plateMat, trimMat, 0.9);
    shield.position.set(-0.12, -0.46, 0.14);
    shield.rotation.y = -Math.PI * 0.35;
    leftArm.add(shield);
  }

  // Allied Floating Health Strip (cool emerald-gold / arcane blue)
  const hpBarGroup = new THREE.Group();
  hpBarGroup.position.set(0, isVeydran ? 2.85 : isCommander ? 2.75 : 2.55, 0);
  const bg = new THREE.Mesh(
    new THREE.PlaneGeometry(1.22, 0.11),
    new THREE.MeshBasicMaterial({ color: 0x0b1410, transparent: true, opacity: 0.78, side: THREE.DoubleSide }),
  );
  const hpBarFill = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 0.075),
    new THREE.MeshBasicMaterial({
      color: isVeydran ? 0xe0b458 : isCommander ? 0xe8984c : isMage ? 0x64bfff : 0x5cc48a,
      side: THREE.DoubleSide,
    }),
  );
  hpBarFill.position.z = 0.005;
  hpBarGroup.add(bg, hpBarFill);
  root.add(hpBarGroup);

  root.scale.setScalar(isVeydran ? 1.32 : isCommander ? 1.24 : isMage ? 1.08 : 1.12);
  root.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  return { root, bodyPivot, rightArm, leftArm, leftLeg, rightLeg, hpBarFill, hpBarGroup, role, staffOrb };
}

export function buildTrainingDummyRig(): { root: THREE.Group; pivot: THREE.Group } {
  const root = new THREE.Group();
  const pivot = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x4b3622, roughness: 0.9 });
  const strawMat = new THREE.MeshStandardMaterial({ color: 0x9b8352, roughness: 0.95 });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x2c303a, metalness: 0.8, roughness: 0.35 });

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 0.85, 0.24, 10), woodMat);
  base.position.y = 0.12;
  const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 2.0, 8), woodMat);
  stake.position.y = 1.05;
  root.add(base, stake);

  const sack = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.24, 1.05, 10), strawMat);
  sack.position.y = 1.38;
  const cuirass = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.28, 0.72, 10), ironMat);
  cuirass.position.y = 1.42;
  const armBar = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.11, 0.11), woodMat);
  armBar.position.y = 1.62;
  const helm = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 10), ironMat);
  helm.position.y = 2.08;
  pivot.add(sack, cuirass, armBar, helm);
  pivot.traverse((o) => { if ((o as THREE.Mesh).isMesh) o.castShadow = true; });
  root.add(pivot);
  return { root, pivot };
}

function createHeraldicBannerTexture(bgHex: string, trimHex: string, maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, bgHex);
  grad.addColorStop(0.55, bgHex);
  grad.addColorStop(1, '#0c0d16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  // Outer filigree border
  ctx.strokeStyle = trimHex;
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 228, 456);
  ctx.lineWidth = 3;
  ctx.strokeRect(26, 26, 204, 432);

  // Swallowtail notch shading at bottom
  ctx.fillStyle = '#090912';
  ctx.beginPath();
  ctx.moveTo(0, 512);
  ctx.lineTo(128, 456);
  ctx.lineTo(256, 512);
  ctx.closePath();
  ctx.fill();

  // Ornate gothic thorn-crest emblem in gold
  ctx.strokeStyle = trimHex;
  ctx.fillStyle = trimHex;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(128, 92);
  ctx.lineTo(156, 178);
  ctx.lineTo(128, 286);
  ctx.lineTo(100, 178);
  ctx.closePath();
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(128, 68);
  ctx.lineTo(128, 344);
  ctx.stroke();

  // Curved side wings of crest
  ctx.lineWidth = 6;
  [-1, 1].forEach((s) => {
    ctx.beginPath();
    ctx.moveTo(128 + s * 16, 170);
    ctx.quadraticCurveTo(128 + s * 74, 128, 128 + s * 64, 220);
    ctx.quadraticCurveTo(128 + s * 44, 248, 128 + s * 12, 272);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(128 + s * 18, 232);
    ctx.quadraticCurveTo(128 + s * 56, 276, 128 + s * 36, 316);
    ctx.stroke();
  });

  // Top crown diamond
  ctx.beginPath();
  ctx.arc(128, 178, 11, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createWarMapDiscTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const rg = ctx.createRadialGradient(256, 256, 20, 256, 256, 256);
  rg.addColorStop(0, '#36659e');
  rg.addColorStop(0.55, '#1d3c66');
  rg.addColorStop(0.88, '#102038');
  rg.addColorStop(1, '#261d14');
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 512, 512);

  // Stylized golden landmasses matching a tactical world map
  ctx.fillStyle = '#c8a56a';
  ctx.strokeStyle = '#f5dea0';
  ctx.lineWidth = 2.5;
  const islands = [
    [
      [120, 180], [185, 118], [260, 134], [295, 195], [240, 240], [150, 255], [105, 225],
    ],
    [
      [300, 110], [385, 126], [420, 205], [372, 260], [312, 222],
    ],
    [
      [130, 310], [220, 290], [285, 340], [250, 412], [152, 392],
    ],
    [
      [310, 300], [395, 292], [412, 368], [344, 398],
    ],
  ];
  for (const poly of islands) {
    ctx.beginPath();
    ctx.moveTo(poly[0][0], poly[0][1]);
    for (let i = 1; i < poly.length; i++) ctx.lineTo(poly[i][0], poly[i][1]);
    ctx.closePath();
    ctx.globalAlpha = 0.85;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.stroke();
  }

  // Compass rings & radiating ley lines
  ctx.strokeStyle = 'rgba(240, 210, 141, 0.45)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 256, 178, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(256, 256, 92, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 92, 256 + Math.sin(a) * 92);
    ctx.lineTo(256 + Math.cos(a) * 224, 256 + Math.sin(a) * 224);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createRoseWindowTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#151926';
  ctx.fillRect(0, 0, 512, 512);

  const rg = ctx.createRadialGradient(256, 256, 16, 256, 256, 232);
  rg.addColorStop(0, '#fff4cf');
  rg.addColorStop(0.28, '#e8cfa0');
  rg.addColorStop(0.58, '#8fa8d8');
  rg.addColorStop(0.86, '#3b4e84');
  rg.addColorStop(1, '#121520');
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(256, 256, 230, 0, Math.PI * 2);
  ctx.fill();

  // Gothic clock / rose tracery spokes
  ctx.strokeStyle = '#1e2230';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(256, 256, 224, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.arc(256, 256, 142, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    ctx.lineWidth = i % 3 === 0 ? 11 : 6;
    ctx.beginPath();
    ctx.moveTo(256 + Math.cos(a) * 32, 256 + Math.sin(a) * 32);
    ctx.lineTo(256 + Math.cos(a) * 224, 256 + Math.sin(a) * 224);
    ctx.stroke();
  }
  // Clock hands
  ctx.strokeStyle = '#141720';
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(256, 128);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(256, 256);
  ctx.lineTo(352, 228);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBastionStainedGlassTexture(primary: string, secondary: string, maxAnisotropy: number): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createLinearGradient(0, 0, 0, 512);
  grad.addColorStop(0, '#eef4ff');
  grad.addColorStop(0.22, primary);
  grad.addColorStop(0.68, secondary);
  grad.addColorStop(1, '#1c2444');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 512);

  // Gothic leaded lancet panes
  ctx.strokeStyle = '#141824';
  ctx.lineWidth = 8;
  for (let y = 64; y < 512; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(85, 0);
  ctx.lineTo(85, 512);
  ctx.moveTo(171, 0);
  ctx.lineTo(171, 512);
  ctx.stroke();
  // Upper rosette circle
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.arc(128, 96, 46, 0, Math.PI * 2);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(c);
  tex.anisotropy = Math.min(8, maxAnisotropy);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function buildFortressEnvironment(maxAnisotropy: number): {
  group: THREE.Group;
  skyDome: THREE.Mesh;
  flames: THREE.Mesh[];
  animatedProps: AnimatedProp[];
  interactables: FortressInteractable[];
  doors: FortressDoorVisual[];
  wallColliders: FortressWallCollider[];
  npcMotions: FortressNpcMotion[];
  retainerRigs: Array<{ id: RetainerId | 'soldier'; rig: AllyRig; baseYaw: number }>;
  trainingDummy: { root: THREE.Group; pivot: THREE.Group; x: number; y: number; z: number };
} {
  const group = new THREE.Group();
  const flames: THREE.Mesh[] = [];
  const animatedProps: AnimatedProp[] = [];
  const interactables: FortressInteractable[] = [];
  const doors: FortressDoorVisual[] = [];
  const wallColliders: FortressWallCollider[] = [];
  const npcMotions: FortressNpcMotion[] = [];
  const retainerRigs: Array<{ id: RetainerId | 'soldier'; rig: AllyRig; baseYaw: number }> = [];

  // ── Moonlit Alpine Violet-Indigo Sky Dome & Moon Left-of-North ──
  const skyDome = createSkyDome(0x1b2038, 0x3b385e, 0xc3c6e8);
  skyDome.scale.setScalar(1.85);
  group.add(skyDome);

  const moonGroup = new THREE.Group();
  moonGroup.position.set(-28, 86, -125);
  const moonDisc = new THREE.Mesh(
    new THREE.SphereGeometry(11.5, 22, 16),
    new THREE.MeshBasicMaterial({ color: 0xeaf0ff, fog: false }),
  );
  const moonHalo = new THREE.Mesh(
    new THREE.RingGeometry(13.5, 28, 36),
    new THREE.MeshBasicMaterial({
      color: 0xaec4ee,
      transparent: true,
      opacity: 0.24,
      side: THREE.DoubleSide,
      depthWrite: false,
      fog: false,
    }),
  );
  moonHalo.lookAt(0, 10, 0);
  moonGroup.add(moonDisc, moonHalo);
  group.add(moonGroup);

  // ── Core Materials (Blueprint palette: cool charcoal-slate stone, indigo/gold & crimson banners) ──
  const floorTex = createStoneFloorTexture('#4c515e', '#656a78', maxAnisotropy);
  floorTex.map.repeat.set(18, 16);
  floorTex.bumpMap.repeat.set(18, 16);
  floorTex.roughnessMap.repeat.set(18, 16);
  floorTex.normalMap?.repeat.set(18, 16);
  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTex.map,
    normalMap: floorTex.normalMap ?? null,
    normalScale: new THREE.Vector2(0.75, 0.75),
    bumpMap: floorTex.bumpMap,
    bumpScale: 0.14,
    roughnessMap: floorTex.roughnessMap,
    roughness: 0.74,
    metalness: 0.12,
  });

  const wallTex = createGothicStoneWallTexture(maxAnisotropy);
  wallTex.map.repeat.set(2, 1);
  wallTex.bumpMap.repeat.set(2, 1);
  wallTex.normalMap?.repeat.set(2, 1);
  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x626775,
    map: wallTex.map,
    normalMap: wallTex.normalMap ?? null,
    normalScale: new THREE.Vector2(0.85, 0.85),
    bumpMap: wallTex.bumpMap,
    bumpScale: 0.18,
    roughnessMap: wallTex.roughnessMap,
    roughness: 0.82,
    metalness: 0.08,
  });
  const darkStoneMat = new THREE.MeshStandardMaterial({
    color: 0x3b404d,
    map: wallTex.map,
    bumpMap: wallTex.bumpMap,
    bumpScale: 0.18,
    roughness: 0.86,
  });
  const slateRoofMat = new THREE.MeshStandardMaterial({
    color: 0x222938,
    roughness: 0.62,
    metalness: 0.28,
  });
  const ironMat = new THREE.MeshStandardMaterial({ color: 0x282d38, metalness: 0.82, roughness: 0.34 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xdab464, metalness: 0.86, roughness: 0.26 });
  const goldCoinMat = new THREE.MeshStandardMaterial({
    color: 0xf2c85c,
    emissive: 0x6b4708,
    emissiveIntensity: 0.28,
    metalness: 0.9,
    roughness: 0.2,
  });
  const oakMat = new THREE.MeshStandardMaterial({
    map: createDarkOakTexture(maxAnisotropy).map,
    color: 0x735036,
    roughness: 0.8,
  });
  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: createDarkOakTexture(maxAnisotropy).map,
    color: 0x4b3322,
    roughness: 0.86,
  });
  const crimsonCarpetMat = new THREE.MeshStandardMaterial({ color: 0x7d1725, roughness: 0.9, metalness: 0.06 });
  const slateBlanketMat = new THREE.MeshStandardMaterial({ color: 0x363f54, roughness: 0.92 });
  const pillowMat = new THREE.MeshStandardMaterial({ color: 0xd9d3c6, roughness: 0.94 });
  const amberWindowMat = new THREE.MeshBasicMaterial({ color: 0xffd284 });
  const emberMat = new THREE.MeshBasicMaterial({ color: 0xff9438 });
  const violetCrystalMat = new THREE.MeshStandardMaterial({
    color: 0xb072ff,
    emissive: 0x7b33e6,
    emissiveIntensity: 1.05,
    roughness: 0.16,
    metalness: 0.25,
  });
  const waterMat = new THREE.MeshStandardMaterial({
    color: 0x3888bd,
    emissive: 0x164266,
    emissiveIntensity: 0.35,
    metalness: 0.5,
    roughness: 0.16,
    transparent: true,
    opacity: 0.9,
  });

  const indigoBannerTex = createHeraldicBannerTexture('#3f1e6b', '#e0b868', maxAnisotropy);
  const indigoBannerMat = new THREE.MeshStandardMaterial({
    map: indigoBannerTex,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });
  const crimsonBannerTex = createHeraldicBannerTexture('#6e1422', '#e0ba68', maxAnisotropy);
  const crimsonBannerMat = new THREE.MeshStandardMaterial({
    map: crimsonBannerTex,
    roughness: 0.82,
    side: THREE.DoubleSide,
  });

  const stainedBlueMat = new THREE.MeshBasicMaterial({
    map: createBastionStainedGlassTexture('#7ea6f5', '#4b45b8', maxAnisotropy),
  });
  const stainedSilverMat = new THREE.MeshBasicMaterial({
    map: createBastionStainedGlassTexture('#d2defa', '#6d7ea8', maxAnisotropy),
  });
  const roseWindowMat = new THREE.MeshBasicMaterial({
    map: createRoseWindowTexture(maxAnisotropy),
  });
  const warMapMat = new THREE.MeshStandardMaterial({
    map: createWarMapDiscTexture(maxAnisotropy),
    emissive: 0x244878,
    emissiveMap: createWarMapDiscTexture(maxAnisotropy),
    emissiveIntensity: 0.72,
    roughness: 0.28,
    metalness: 0.25,
  });

  const rockMat = new THREE.MeshStandardMaterial({ color: 0x3a3f4a, roughness: 0.92, metalness: 0.06 });
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xcbd4e0, roughness: 0.86, metalness: 0.05 });
  const pineMat = new THREE.MeshStandardMaterial({ color: 0x1e2c26, roughness: 0.92 });
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x3a2a1e, roughness: 0.92 });

  // ── Main Citadel Floor Slab & Outer Rocky Mountain Plateau ──
  const floorMesh = new THREE.Mesh(new THREE.BoxGeometry(82, 0.8, 72), floorMat);
  floorMesh.position.set(0, -0.4, 0);
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Subtle floor tint zones matching each blueprint room
  const addFloorOverlay = (cx: number, cz: number, w: number, d: number, color: number, opacity = 0.28) => {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, d),
      new THREE.MeshStandardMaterial({ color, roughness: 0.78, metalness: 0.08, transparent: true, opacity }),
    );
    m.rotation.x = -Math.PI / 2;
    m.position.set(cx, 0.025, cz);
    m.receiveShadow = true;
    group.add(m);
  };
  addFloorOverlay(-25, -18, 17.5, 13.5, 0x3b265c, 0.44); // Arcane Sanctum violet slate
  addFloorOverlay(-25, 0, 17.5, 15.5, 0x5c4028, 0.36);   // Hunter's Lodge warm timber
  addFloorOverlay(-25, 18, 17.5, 13.5, 0x363a47, 0.3);   // Barracks stone
  addFloorOverlay(25, -18, 17.5, 13.5, 0x594228, 0.34);  // Vizier's Study warm wood
  addFloorOverlay(25, 0, 17.5, 15.5, 0x2a314c, 0.32);    // Chapel cool navy slate
  addFloorOverlay(25, 18, 17.5, 13.5, 0x523426, 0.36);   // Armory & Forge soot
  addFloorOverlay(0, 22, 21.5, 17.5, 0x322b44, 0.36);    // Grand Entry marble-violet

  // Outer cliff plateau surrounding The Bastion
  const cliffBase = new THREE.Mesh(new THREE.CylinderGeometry(58, 86, 26, 12), rockMat);
  cliffBase.position.set(0, -13.6, 0);
  group.add(cliffBase);

  // Alpine Valley Ground & Rolling Mist Ring
  const valley = new THREE.Mesh(new THREE.CircleGeometry(210, 32), darkStoneMat);
  valley.rotation.x = -Math.PI / 2;
  valley.position.y = -24;
  group.add(valley);

  // Snow-Dusted Jagged Granite Mountain Peaks ringing the horizon (matching the blueprint vista)
  for (let i = 0; i < 22; i++) {
    const ang = (i / 22) * Math.PI * 2 + (i % 2 === 0 ? 0.08 : -0.06);
    const dist = 104 + (i % 3) * 22;
    const h = 44 + ((i * 19) % 34);
    const rad = 20 + ((i * 11) % 14);
    const mx = Math.cos(ang) * dist;
    const mz = Math.sin(ang) * dist;
    const peak = new THREE.Mesh(new THREE.ConeGeometry(rad, h, 7), rockMat);
    peak.position.set(mx, -22 + h / 2, mz);
    peak.rotation.y = i * 0.7;
    const snowCap = new THREE.Mesh(new THREE.ConeGeometry(rad * 0.44, h * 0.38, 7), snowMat);
    snowCap.position.set(mx, -22 + h * 0.81, mz);
    snowCap.rotation.y = i * 0.7;
    group.add(peak, snowCap);
  }

  // Evergreen Alpine Pine Trees around cliff perimeter & courtyard gardens
  const addPineTree = (x: number, y: number, z: number, scale = 1.0) => {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18 * scale, 0.28 * scale, 1.8 * scale, 6), trunkMat);
    trunk.position.y = 0.9 * scale;
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(1.65 * scale, 3.0 * scale, 7), pineMat);
    c1.position.y = 2.6 * scale;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.25 * scale, 2.7 * scale, 7), pineMat);
    c2.position.y = 4.2 * scale;
    const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.8 * scale, 2.1 * scale, 7), pineMat);
    c3.position.y = 5.5 * scale;
    tree.add(trunk, c1, c2, c3);
    tree.position.set(x, y, z);
    group.add(tree);
  };
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * Math.PI * 2;
    const r = 46 + (i % 3) * 6;
    const tx = Math.cos(a) * r;
    const tz = Math.sin(a) * r;
    if (Math.abs(tx) < 10 && tz > 32) continue; // Keep South Bridge clear
    if (tx > 35 && Math.abs(tz) < 16.5) continue; // Keep East Vault Bridge & Octagonal Citadel clear
    addPineTree(tx, -1.6 - (i % 3) * 1.4, tz, 1.15 + (i % 3) * 0.3);
  }

  // ── Helper: Solid Wall Segment + automatic AABB Wall Collider ──
  const addSolidWall = (
    cx: number,
    cz: number,
    w: number,
    d: number,
    h = 6.2,
    mat: THREE.Material = stoneMat,
    collide = true,
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    mesh.position.set(cx, h / 2, cz);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    if (collide) {
      wallColliders.push({
        xMin: cx - w / 2,
        xMax: cx + w / 2,
        zMin: cz - d / 2,
        zMax: cz + d / 2,
      });
    }
    return mesh;
  };

  // Helper: Spawn interactable station rings
  const makeStationRing = (
    id: string,
    label: string,
    subtitle: string,
    kind: FortressInteractable['kind'],
    x: number,
    z: number,
    col: number,
    extra?: { retainerId?: RetainerId; doorId?: string; radius?: number },
  ) => {
    const rad = extra?.radius ?? 1.45;
    const ringMesh = new THREE.Mesh(
      new THREE.RingGeometry(rad - 0.22, rad, 28),
      new THREE.MeshBasicMaterial({
        color: col,
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    );
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.set(x, 0.06, z);
    group.add(ringMesh);
    interactables.push({ id, label, subtitle, kind, retainerId: extra?.retainerId, doorId: extra?.doorId, x, y: 0, z, ringMesh });
    return 0;
  };

  // Helper: Split wall with tall Gothic doorway lintel + Openable Hinged Wooden Door
  const buildDoorwayWall = (
    axis: 'EW' | 'NS', // 'EW' = wall runs along X (fixed Z); 'NS' = wall runs along Z (fixed X)
    fixedCoord: number,
    spanStart: number,
    spanEnd: number,
    doorCenter: number,
    doorW: number,
    h: number,
    t: number,
    doorMeta?: { id: string; label: string; mat?: THREE.Material; openDir?: 1 | -1 },
  ) => {
    const doorClearH = Math.min(5.5, h - 1.1);
    const lintelH = Math.max(0.85, h - doorClearH);
    const seg1Len = doorCenter - doorW / 2 - spanStart;
    const seg2Len = spanEnd - (doorCenter + doorW / 2);
    if (axis === 'EW') {
      if (seg1Len > 0.2) addSolidWall(spanStart + seg1Len / 2, fixedCoord, seg1Len, t, h);
      if (seg2Len > 0.2) addSolidWall(doorCenter + doorW / 2 + seg2Len / 2, fixedCoord, seg2Len, t, h);
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(doorW + 0.55, lintelH, t + 0.25), darkStoneMat);
      lintel.position.set(doorCenter, doorClearH + lintelH / 2, fixedCoord);
      group.add(lintel);
      // Flanking gothic jamb pillars
      [-doorW / 2, doorW / 2].forEach((off) => {
        const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.46, doorClearH, t + 0.38), darkStoneMat);
        jamb.position.set(doorCenter + off, doorClearH / 2, fixedCoord);
        group.add(jamb);
      });
    } else {
      if (seg1Len > 0.2) addSolidWall(fixedCoord, spanStart + seg1Len / 2, t, seg1Len, h);
      if (seg2Len > 0.2) addSolidWall(fixedCoord, doorCenter + doorW / 2 + seg2Len / 2, t, seg2Len, h);
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(t + 0.25, lintelH, doorW + 0.55), darkStoneMat);
      lintel.position.set(fixedCoord, doorClearH + lintelH / 2, doorCenter);
      group.add(lintel);
      [-doorW / 2, doorW / 2].forEach((off) => {
        const jamb = new THREE.Mesh(new THREE.BoxGeometry(t + 0.38, doorClearH, 0.46), darkStoneMat);
        jamb.position.set(fixedCoord, doorClearH / 2, doorCenter + off);
        group.add(jamb);
      });
    }

    if (doorMeta) {
      const pivot = new THREE.Group();
      const leafW = doorW - 0.22;
      const doorMesh = new THREE.Mesh(new THREE.BoxGeometry(leafW, doorClearH - 0.08, 0.22), doorMeta.mat ?? oakMat);
      doorMesh.position.set(leafW / 2, (doorClearH - 0.08) / 2, 0);
      doorMesh.castShadow = true;
      const ironBand1 = new THREE.Mesh(new THREE.BoxGeometry(leafW, 0.18, 0.28), ironMat);
      ironBand1.position.set(leafW / 2, 1.15, 0);
      const ironBand2 = ironBand1.clone();
      ironBand2.position.y = 2.75;
      const ironBand3 = ironBand1.clone();
      ironBand3.position.y = 4.35;
      const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 12), brassMat);
      ring1.position.set(leafW - 0.52, 2.35, 0.18);
      const ring2 = ring1.clone();
      ring2.position.z = -0.18;
      pivot.add(doorMesh, ironBand1, ironBand2, ironBand3, ring1, ring2);

      const dir = doorMeta.openDir ?? 1;
      let dx = doorCenter;
      let dz = fixedCoord;
      let closedAngle = 0;
      let openAngle = dir * Math.PI * 0.56;
      let colliderHalfW = doorW / 2;
      let colliderHalfD = 0.45;
      if (axis === 'EW') {
        dx = doorCenter - leafW / 2;
        dz = fixedCoord;
      } else {
        dx = fixedCoord;
        dz = doorCenter - leafW / 2;
        closedAngle = -Math.PI / 2;
        openAngle = -Math.PI / 2 + dir * Math.PI * 0.56;
        colliderHalfW = 0.45;
        colliderHalfD = doorW / 2;
      }
      pivot.position.set(dx, 0, dz);
      pivot.rotation.y = closedAngle;
      group.add(pivot);

      const dcx = axis === 'EW' ? doorCenter : fixedCoord;
      const dcz = axis === 'EW' ? fixedCoord : doorCenter;
      doors.push({
        id: doorMeta.id,
        label: doorMeta.label,
        pivot,
        x: dcx,
        z: dcz,
        isOpen: false,
        currentAngle: closedAngle,
        openAngle,
        closedAngle,
        colliderHalfW,
        colliderHalfD,
      });
      makeStationRing(doorMeta.id, doorMeta.label, 'Open / Close Door', 'door', dcx, dcz, 0xd8b464, {
        doorId: doorMeta.id,
        radius: 1.55,
      });
    }
  };

  // Helper: Tall pointed Gothic stained-glass lancet window
  const addStainedWindow = (x: number, y: number, z: number, rotY: number, w: number, h: number, mat: THREE.Material) => {
    const wg = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, h + 0.5, 0.35), darkStoneMat);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    glass.position.z = 0.2;
    const archTop = new THREE.Mesh(new THREE.ConeGeometry(w * 0.52, w * 0.9, 4), mat);
    archTop.rotation.y = Math.PI / 4;
    archTop.scale.set(1, 1, 0.08);
    archTop.position.set(0, h / 2 + w * 0.4, 0.2);
    wg.add(frame, glass, archTop);
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;
    group.add(wg);
  };

  // Helper: Wall banner with horizontal iron bar
  const addBanner = (x: number, y: number, z: number, rotY: number, w = 1.6, h = 4.2, mat: THREE.Material = indigoBannerMat) => {
    const bg = new THREE.Group();
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, w + 0.45, 8), brassMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.y = h / 2;
    const cloth = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    bg.add(rod, cloth);
    bg.position.set(x, y, z);
    bg.rotation.y = rotY;
    group.add(bg);
    animatedProps.push({ obj: cloth, kind: 'banner', phase: x * 0.13 + z * 0.09 });
  };

  // Helper: Standing Candelabra / Brazier (solid collision!)
  const addBrazier = (x: number, z: number, flameColor = 0xffa64a, lightDist = 18, intensity = 2.6, y = 0) => {
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.28, 1.35, 8), ironMat);
    stand.position.set(x, y + 0.68, z);
    const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.2, 0.24, 8), brassMat);
    bowl.position.set(x, y + 1.4, z);
    const fl = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24, 0),
      new THREE.MeshBasicMaterial({ color: flameColor }),
    );
    fl.position.set(x, y + 1.72, z);
    group.add(stand, bowl, fl);
    flames.push(fl);
    wallColliders.push({ xMin: x - 0.45, xMax: x + 0.45, zMin: z - 0.45, zMax: z + 0.45 });
    if (intensity > 0) {
      const pt = new THREE.PointLight(flameColor, intensity, lightDist);
      pt.position.set(x, y + 2.35, z);
      group.add(pt);
    }
  };

  // Helper: Potted Bastion Cypress / Lush Indoor Planter (with swaying fronds + solid urn collider)
  const addPlanter = (x: number, z: number, scale = 1.0) => {
    const pg = new THREE.Group();
    const urn = new THREE.Mesh(new THREE.CylinderGeometry(0.56 * scale, 0.38 * scale, 0.85 * scale, 8), darkStoneMat);
    urn.position.y = 0.42 * scale;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55 * scale, 0.06 * scale, 6, 12), brassMat);
    rim.rotation.x = Math.PI / 2;
    rim.position.y = 0.84 * scale;
    const fronds = new THREE.Group();
    fronds.position.y = 0.85 * scale;
    for (let f = 0; f < 6; f++) {
      const a = (f / 6) * Math.PI * 2 + x * 0.2;
      const leaf = new THREE.Mesh(
        new THREE.ConeGeometry(0.22 * scale, (1.1 + (f % 2) * 0.35) * scale, 5),
        pineMat,
      );
      leaf.position.set(Math.cos(a) * 0.24 * scale, 0.48 * scale, Math.sin(a) * 0.24 * scale);
      leaf.rotation.set(Math.sin(a) * 0.34, 0, -Math.cos(a) * 0.34);
      fronds.add(leaf);
    }
    const centerSpire = new THREE.Mesh(new THREE.ConeGeometry(0.26 * scale, 1.45 * scale, 6), pineMat);
    centerSpire.position.y = 0.72 * scale;
    fronds.add(centerSpire);
    pg.add(urn, rim, fronds);
    pg.position.set(x, 0, z);
    group.add(pg);
    animatedProps.push({ obj: fronds, kind: 'sway', phase: x * 0.37 + z * 0.29 });
    wallColliders.push({ xMin: x - 0.62 * scale, xMax: x + 0.62 * scale, zMin: z - 0.62 * scale, zMax: z + 0.62 * scale });
  };

  // Helper: Tall wooden Bookshelf filled with colorful bound tomes (solid collider!)
  const addBookshelf = (x: number, z: number, rotY: number, w = 3.6, h = 4.2) => {
    const sg = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.72), darkWoodMat);
    frame.position.y = h / 2;
    frame.castShadow = true;
    sg.add(frame);
    const bookColors = [0x6e242a, 0x263864, 0x5c4224, 0x2e4e38, 0x4e2d5e, 0x82623a];
    for (let row = 0; row < 4; row++) {
      const by = 0.65 + row * 0.9;
      const ledge = new THREE.Mesh(new THREE.BoxGeometry(w - 0.16, 0.08, 0.8), oakMat);
      ledge.position.set(0, by - 0.34, 0.05);
      sg.add(ledge);
      for (let b = 0; b < 7; b++) {
        const bw = (w - 0.6) / 7;
        const bh = 0.42 + ((row * 3 + b * 7) % 10) * 0.018;
        const book = new THREE.Mesh(
          new THREE.BoxGeometry(bw - 0.05, bh, 0.48),
          new THREE.MeshStandardMaterial({ color: bookColors[(row + b) % bookColors.length], roughness: 0.85 }),
        );
        book.position.set(-w / 2 + 0.3 + bw * (b + 0.5), by - 0.3 + bh / 2, 0.15);
        sg.add(book);
      }
    }
    sg.position.set(x, 0, z);
    sg.rotation.y = rotY;
    group.add(sg);
    const extX = Math.abs(Math.cos(rotY)) * (w / 2) + Math.abs(Math.sin(rotY)) * 0.42;
    const extZ = Math.abs(Math.sin(rotY)) * (w / 2) + Math.abs(Math.cos(rotY)) * 0.42;
    wallColliders.push({ xMin: x - extX, xMax: x + extX, zMin: z - extZ, zMax: z + extZ });
  };

  // Helper: Weapon Rack with gleaming blades (solid collider!)
  const addWeaponRack = (x: number, z: number, rotY: number) => {
    const rg = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.25, 0.65), oakMat);
    base.position.y = 0.125;
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.18, 0.18), oakMat);
    bar.position.y = 1.65;
    [-1.2, 1.2].forEach((px) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.9, 0.18), oakMat);
      post.position.set(px, 0.95, 0);
      rg.add(post);
    });
    for (let i = -2; i <= 2; i++) {
      const blade = new THREE.Mesh(
        new THREE.BoxGeometry(0.08, 1.55, 0.04),
        new THREE.MeshStandardMaterial({ color: 0xadb4bf, metalness: 0.85, roughness: 0.25 }),
      );
      blade.position.set(i * 0.48, 1.25, 0.14);
      const guard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.08), brassMat);
      guard.position.set(i * 0.48, 0.68, 0.14);
      rg.add(blade, guard);
    }
    rg.add(base, bar);
    rg.position.set(x, 0, z);
    rg.rotation.y = rotY;
    group.add(rg);
    const extX = Math.abs(Math.cos(rotY)) * 1.42 + Math.abs(Math.sin(rotY)) * 0.4;
    const extZ = Math.abs(Math.sin(rotY)) * 1.42 + Math.abs(Math.cos(rotY)) * 0.4;
    wallColliders.push({ xMin: x - extX, xMax: x + extX, zMin: z - extZ, zMax: z + extZ });
  };

  // Helper: Ornate Gilded Framed Portrait of the Sovereign or a Demon King
  const addFramedPortrait = (
    x: number,
    y: number,
    z: number,
    rotY: number,
    title: string,
    subtitle: string,
    cloakHex: string,
    crownHex: string,
    w = 2.0,
    h = 2.8,
  ) => {
    const pg = new THREE.Group();
    const frameOuter = new THREE.Mesh(new THREE.BoxGeometry(w + 0.34, h + 0.34, 0.14), brassMat);
    const frameInner = new THREE.Mesh(new THREE.BoxGeometry(w + 0.14, h + 0.14, 0.16), darkWoodMat);
    const tex = createKingPortraitTexture(title, subtitle, cloakHex, crownHex, maxAnisotropy);
    const canvas = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.48, metalness: 0.08 }),
    );
    canvas.position.z = 0.095;
    const crownCrest = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), brassMat);
    crownCrest.position.set(0, h * 0.5 + 0.24, 0.06);
    pg.add(frameOuter, frameInner, canvas, crownCrest);
    pg.position.set(x, y, z);
    pg.rotation.y = rotY;
    group.add(pg);
  };

  // Helper: Standing Armor Display Mannequin on Stone Plinth (with greatsword/halberd/shield)
  const addArmorDisplay = (
    x: number,
    z: number,
    rotY: number,
    plateHex: number,
    capeHex: number,
    trimHex: number,
    weaponMode: 'sword' | 'halberd' | 'shield' = 'sword',
  ) => {
    const ag = new THREE.Group();
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 1.5), darkStoneMat);
    plinth.position.y = 0.21;
    const rim = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.1, 1.58), brassMat);
    rim.position.y = 0.42;
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.9, 6), oakMat);
    post.position.y = 1.35;
    const pMat = new THREE.MeshStandardMaterial({ color: plateHex, metalness: 0.82, roughness: 0.28 });
    const tMat = new THREE.MeshStandardMaterial({ color: trimHex, metalness: 0.88, roughness: 0.22 });
    const cuirass = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.3, 0.92, 8), pMat);
    cuirass.scale.set(1.15, 1, 0.78);
    cuirass.position.y = 1.85;
    const belt = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.56), tMat);
    belt.position.y = 1.42;
    [-0.5, 0.5].forEach((sx) => {
      const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.24, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.65), pMat);
      pauldron.position.set(sx, 2.22, 0);
      ag.add(pauldron);
    });
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.23, 0.44, 8), pMat);
    helm.position.y = 2.58;
    const helmCrest = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.34, 5), tMat);
    helmCrest.position.y = 2.9;
    const cape = new THREE.Mesh(
      new THREE.BoxGeometry(0.84, 1.45, 0.08),
      new THREE.MeshStandardMaterial({ color: capeHex, roughness: 0.88 }),
    );
    cape.position.set(0, 1.55, -0.3);
    cape.rotation.x = 0.08;
    ag.add(plinth, rim, post, cuirass, belt, helm, helmCrest, cape);
    if (weaponMode === 'sword') {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.11, 2.1, 0.04), pMat);
      blade.position.set(0.56, 1.52, 0.36);
      const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.08, 0.09), tMat);
      hilt.position.set(0.56, 2.1, 0.36);
      ag.add(blade, hilt);
    } else if (weaponMode === 'halberd') {
      const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.9, 6), oakMat);
      shaft.position.set(0.58, 1.9, 0.3);
      const axeHead = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.05), pMat);
      axeHead.position.set(0.72, 2.95, 0.3);
      ag.add(shaft, axeHead);
    } else {
      const shield = new THREE.Mesh(new THREE.BoxGeometry(0.74, 1.05, 0.08), pMat);
      shield.position.set(-0.56, 1.58, 0.34);
      shield.rotation.y = 0.25;
      const boss = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), tMat);
      boss.position.set(-0.56, 1.58, 0.41);
      ag.add(shield, boss);
    }
    ag.position.set(x, 0, z);
    ag.rotation.y = rotY;
    group.add(ag);
    wallColliders.push({ xMin: x - 0.82, xMax: x + 0.82, zMin: z - 0.82, zMax: z + 0.82 });
  };

  // Helper: Wall-Mounted Crossed Swords & Heraldic Shield Plaque
  const addWallWeaponPlaque = (x: number, y: number, z: number, rotY: number) => {
    const wg = new THREE.Group();
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.85, 0.14), darkWoodMat);
    const shield = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.12, 0.12), ironMat);
    shield.position.z = 0.14;
    const boss = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), brassMat);
    boss.position.z = 0.24;
    const steelBladeMat = new THREE.MeshStandardMaterial({ color: 0x9aa2b2, metalness: 0.88, roughness: 0.24 });
    [-0.65, 0.65].forEach((rot) => {
      const sw = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.1, 0.05), steelBladeMat);
      sw.rotation.z = rot;
      sw.position.z = 0.09;
      const gd = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.07, 0.08), brassMat);
      gd.rotation.z = rot;
      gd.position.set(Math.sin(rot) * 0.55, -Math.cos(rot) * 0.55, 0.1);
      wg.add(sw, gd);
    });
    wg.add(back, shield, boss);
    wg.position.set(x, y, z);
    wg.rotation.y = rotY;
    group.add(wg);
  };

  // Helper: Ornate Gothic Wall / Standing Mirror
  const mirrorTex = createMirrorTexture('#9bb8de', maxAnisotropy);
  const mirrorMat = new THREE.MeshStandardMaterial({
    map: mirrorTex,
    roughness: 0.12,
    metalness: 0.88,
    emissive: 0x1e2a3c,
    emissiveIntensity: 0.25,
  });
  const addBastionMirror = (x: number, y: number, z: number, rotY: number, w = 1.6, h = 2.8) => {
    const mg = new THREE.Group();
    const frame = new THREE.Mesh(new THREE.BoxGeometry(w + 0.3, h + 0.3, 0.16), brassMat);
    const glass = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mirrorMat);
    glass.position.z = 0.1;
    const ped = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 0.3, 0.45), darkStoneMat);
    ped.position.set(0, -h * 0.5 - 0.15, 0.12);
    mg.add(frame, glass, ped);
    mg.position.set(x, y, z);
    mg.rotation.y = rotY;
    group.add(mg);
  };

  // ══════════════════════════════════════════════════════════════════════
  // OUTER CURTAIN WALLS, BATTLEMENT MERLONS, CORNER TOWERS & EXTERIOR KEEP
  // ══════════════════════════════════════════════════════════════════════
  const outerH = 12.0;
  const outerT = 2.4;
  // North Curtain Wall behind Throne Room / Sanctum / Study
  addSolidWall(0, -34.5, 80, outerT, outerH, darkStoneMat);
  // South Curtain Wall with grand gatehouse portal centered at x=0
  buildDoorwayWall('EW', 34.5, -40, 40, 0, 8.2, outerH, outerT);
  // West Curtain Wall
  addSolidWall(-38.5, 0, outerT, 71, outerH, darkStoneMat);
  // East Curtain Wall with fortified doorway opening onto the East Causeway Bridge
  buildDoorwayWall('NS', 38.5, -35.5, 35.5, 0, 6.0, outerH, outerT, {
    id: 'door_vault_bridge',
    label: 'Vault Bridge',
    mat: brassMat,
    openDir: 1,
  });

  // Battlement Crenellations (Merlons) along all four curtain walls
  for (let x = -38; x <= 38; x += 3.6) {
    [-34.5, 34.5].forEach((z) => {
      if (z > 0 && Math.abs(x) < 5) return;
      const m = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.7, 2.7), stoneMat);
      m.position.set(x, outerH + 0.85, z);
      group.add(m);
    });
  }
  for (let z = -32; z <= 32; z += 3.6) {
    [-38.5, 38.5].forEach((x) => {
      if (x > 0 && Math.abs(z) < 4.5) return; // Clear opening for East Vault Bridge
      const m = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.7, 1.6), stoneMat);
      m.position.set(x, outerH + 0.85, z);
      group.add(m);
    });
  }

  // 4 Grand Octagonal Corner Watchtowers with Pointed Slate Spires
  [
    [-39, -35],
    [39, -35],
    [-39, 35],
    [39, 35],
  ].forEach(([tx, tz]) => {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 5.4, 24, 8), stoneMat);
    shaft.position.set(tx, 12, tz);
    shaft.castShadow = true;
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(5.1, 4.7, 2.0, 8), darkStoneMat);
    crown.position.set(tx, 23.6, tz);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(5.4, 11.5, 8), slateRoofMat);
    roof.position.set(tx, 30.2, tz);
    const finial = new THREE.Mesh(new THREE.ConeGeometry(0.32, 3.2, 6), brassMat);
    finial.position.set(tx, 37.2, tz);
    // Warm amber tower slit windows
    for (let wi = 0; wi < 4; wi++) {
      const wa = (wi / 4) * Math.PI * 2;
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.65, 2.2, 0.25), amberWindowMat);
      win.position.set(tx + Math.sin(wa) * 4.85, 18.2, tz + Math.cos(wa) * 4.85);
      win.rotation.y = wa;
      group.add(win);
    }
    group.add(shaft, crown, roof, finial);
  });

  // Grand North Cathedral Keep Facade (with glowing Clock/Rose Window & 3 soaring spires!)
  const keepBody = new THREE.Mesh(new THREE.BoxGeometry(28, 30, 8), darkStoneMat);
  keepBody.position.set(0, 15, -39.5);
  keepBody.castShadow = true;
  const keepGable = new THREE.Mesh(new THREE.ConeGeometry(16, 14, 4), slateRoofMat);
  keepGable.rotation.y = Math.PI / 4;
  keepGable.scale.set(1.2, 1, 0.45);
  keepGable.position.set(0, 35, -39.5);
  // Central glowing Rose / Clock Window facing the interior & courtyard
  const roseWin = new THREE.Mesh(new THREE.CircleGeometry(5.6, 32), roseWindowMat);
  roseWin.position.set(0, 21.5, -35.3);
  const roseRing = new THREE.Mesh(new THREE.TorusGeometry(5.75, 0.45, 8, 32), stoneMat);
  roseRing.position.set(0, 21.5, -35.25);
  // Three towering Gothic spires
  [
    { x: 0, h: 48, r: 3.4 },
    { x: -12.5, h: 39, r: 2.8 },
    { x: 12.5, h: 39, r: 2.8 },
  ].forEach((sp) => {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(sp.r * 0.85, sp.r, sp.h - 14, 8), stoneMat);
    t.position.set(sp.x, (sp.h - 14) / 2, -40.5);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(sp.r * 1.15, 14, 8), slateRoofMat);
    roof.position.set(sp.x, sp.h - 7, -40.5);
    const pin = new THREE.Mesh(new THREE.ConeGeometry(0.28, 3.6, 6), brassMat);
    pin.position.set(sp.x, sp.h + 1.6, -40.5);
    group.add(t, roof, pin);
  });
  addBanner(-9.5, 17, -34.2, 0, 2.2, 7.2, indigoBannerMat);
  addBanner(9.5, 17, -34.2, 0, 2.2, 7.2, indigoBannerMat);
  group.add(keepBody, keepGable, roseWin, roseRing);

  // South Fortified Gatehouse Towers, Huge Indigo Banners & Stone Approach Bridge
  [-6.8, 6.8].forEach((gx) => {
    const gTower = new THREE.Mesh(new THREE.BoxGeometry(6.4, 21, 7.2), stoneMat);
    gTower.position.set(gx, 10.5, 36.2);
    gTower.castShadow = true;
    const gCap = new THREE.Mesh(new THREE.ConeGeometry(4.4, 6.8, 4), slateRoofMat);
    gCap.rotation.y = Math.PI / 4;
    gCap.position.set(gx, 24.4, 36.2);
    group.add(gTower, gCap);
    // Iconic paired giant indigo-gold banners facing cleanly outward & inward (flush in front of towers without wall clipping)
    addBanner(gx, 12.2, 40.0, 0, 2.6, 8.2, indigoBannerMat);
    addBanner(gx, 10.4, 32.35, Math.PI, 2.2, 6.2, indigoBannerMat);
    addBrazier(gx > 0 ? 4.4 : -4.4, 32.0, 0xffaa48, 16, 2.2);
  });
  // Wide Stone Approach Bridge extending south across the alpine ravine
  const bridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(10.5, 2.4, 34), floorMat);
  bridgeDeck.position.set(0, -1.2, 52.5);
  group.add(bridgeDeck);
  [-5.2, 5.2].forEach((px) => {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 34), stoneMat);
    parapet.position.set(px, 0.9, 52.5);
    group.add(parapet);
  });
  [44, 58].forEach((pz) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(10.8, 22, 3.2), darkStoneMat);
    pier.position.set(0, -12, pz);
    group.add(pier);
  });

  // ══════════════════════════════════════════════════════════════════════
  // INTERIOR 9-ROOM PARTITION WALLS & ENLARGED HINGED DOORS (1:1 BLUEPRINT)
  // ══════════════════════════════════════════════════════════════════════
  const wH = 8.6;
  const wT = 0.75;

  // Inner Central Ring (War Table Rotunda: x ∈ [-11, 11], z ∈ [-10, 10])
  buildDoorwayWall('EW', -10, -11, 11, 0, 5.8, wH, wT); // North open archway to Throne Room
  buildDoorwayWall('EW', 10, -11, 11, 0, 5.8, wH, wT);  // South open archway to Grand Entry Hall
  buildDoorwayWall('NS', -11, -10, 10, 0, 5.0, wH, wT, { id: 'door_war_west', label: "Hunter's Lodge Corridor", openDir: -1 });
  buildDoorwayWall('NS', 11, -10, 10, 0, 5.0, wH, wT, { id: 'door_war_east', label: 'Chapel Corridor', openDir: 1 });

  // Outer Wing Dividing Walls along x = -16 and x = +16 (separating central halls from East/West wings)
  // West spine wall (z from -34 to +34) with doors to Arcane Sanctum (-18), Hunter's Lodge (0), Barracks (+18)
  buildDoorwayWall('NS', -16, -33.5, -10, -18, 4.6, wH, wT, { id: 'door_sanctum', label: 'Arcane Sanctum', openDir: -1 });
  buildDoorwayWall('NS', -16, -10, 10, 0, 4.8, wH, wT, { id: 'door_lodge', label: "Hunter's Lodge", openDir: -1 });
  buildDoorwayWall('NS', -16, 10, 33.5, 18, 4.6, wH, wT, { id: 'door_barracks', label: 'Barracks', openDir: -1 });

  // East spine wall (z from -34 to +34) with doors to Vizier's Study (-18), Chapel (0), Armory & Forge (+18)
  buildDoorwayWall('NS', 16, -33.5, -10, -18, 4.6, wH, wT, { id: 'door_study', label: "Grand Vizier's Study", openDir: 1 });
  buildDoorwayWall('NS', 16, -10, 10, 0, 4.8, wH, wT, { id: 'door_chapel', label: 'Chapel', openDir: 1 });
  buildDoorwayWall('NS', 16, 10, 33.5, 18, 4.6, wH, wT, { id: 'door_armory', label: 'Armory & Forge', openDir: 1 });

  // Central North (Throne Room) & South (Grand Entry Hall) Entrance Doors
  buildDoorwayWall('EW', -13, -16, 16, 0, 5.4, wH, wT, { id: 'door_throne', label: 'Throne Room', mat: darkWoodMat, openDir: 1 });
  buildDoorwayWall('EW', 13, -16, 16, 0, 5.4, wH, wT, { id: 'door_entry', label: 'Grand Entry Hall', mat: brassMat, openDir: -1 });

  // West Wing interior horizontal dividers: Sanctum | Lodge | Barracks
  buildDoorwayWall('EW', -9.5, -37.5, -16, -26, 4.4, wH, wT, { id: 'door_sanctum_lodge', label: "Sanctum ↔ Lodge", openDir: 1 });
  buildDoorwayWall('EW', 9.5, -37.5, -16, -26, 4.4, wH, wT, { id: 'door_lodge_barracks', label: 'Lodge ↔ Barracks', openDir: -1 });

  // East Wing interior horizontal dividers: Study | Chapel | Armory
  buildDoorwayWall('EW', -9.5, 16, 37.5, 26, 4.4, wH, wT, { id: 'door_study_chapel', label: 'Study ↔ Chapel', openDir: 1 });
  buildDoorwayWall('EW', 9.5, 16, 37.5, 26, 4.4, wH, wT, { id: 'door_chapel_armory', label: 'Chapel ↔ Armory', openDir: -1 });

  // ══════════════════════════════════════════════════════════════════════
  // 1. CENTER ROTUNDA — WAR TABLE (0, 0) [Campaign & Skills]
  // ══════════════════════════════════════════════════════════════════════
  const wtPlinth = new THREE.Mesh(new THREE.CylinderGeometry(6.8, 7.6, 0.36, 32), darkStoneMat);
  wtPlinth.position.set(0, 0.18, 0);
  wtPlinth.receiveShadow = true;
  const wtRing = new THREE.Mesh(new THREE.RingGeometry(4.6, 5.1, 32), new THREE.MeshBasicMaterial({ color: 0x5c8ad6, side: THREE.DoubleSide }));
  wtRing.rotation.x = -Math.PI / 2;
  wtRing.position.set(0, 0.38, 0);
  const wtBase = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 3.6, 0.92, 24), darkStoneMat);
  wtBase.position.set(0, 0.82, 0);
  const wtFrame = new THREE.Mesh(new THREE.TorusGeometry(3.55, 0.24, 10, 32), brassMat);
  wtFrame.rotation.x = Math.PI / 2;
  wtFrame.position.set(0, 1.32, 0);
  const wtDisc = new THREE.Mesh(new THREE.CylinderGeometry(3.45, 3.45, 0.16, 32), warMapMat);
  wtDisc.position.set(0, 1.32, 0);
  const wtLight = new THREE.PointLight(0x88b4ff, 3.2, 24);
  wtLight.position.set(0, 3.6, 0);
  group.add(wtPlinth, wtRing, wtBase, wtFrame, wtDisc, wtLight);
  wallColliders.push({ xMin: -3.55, xMax: 3.55, zMin: -3.55, zMax: 3.55 });

  // Miniature brass army pins across the glowing War Table map
  for (let p = 0; p < 6; p++) {
    const pa = (p / 6) * Math.PI * 2 + 0.3;
    const pr = 1.1 + (p % 2) * 1.1;
    const pin = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.42, 6), p % 2 === 0 ? brassMat : emberMat);
    pin.position.set(Math.cos(pa) * pr, 1.62, Math.sin(pa) * pr);
    group.add(pin);
  }
  // 4 Rotunda Stone Columns with indigo-gold banners
  [
    [-7.8, -6.8],
    [7.8, -6.8],
    [-7.8, 6.8],
    [7.8, 6.8],
  ].forEach(([cx, cz]) => {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, wH, 10), stoneMat);
    col.position.set(cx, wH / 2, cz);
    col.castShadow = true;
    group.add(col);
    wallColliders.push({ xMin: cx - 0.68, xMax: cx + 0.68, zMin: cz - 0.68, zMax: cz + 0.68 });
    addBanner(cx * 0.88, 3.8, cz, cx < 0 ? Math.PI / 2 : -Math.PI / 2, 1.1, 2.8, indigoBannerMat);
  });
  addPlanter(-6.2, -7.8, 0.92);
  addPlanter(6.2, -7.8, 0.92);
  addPlanter(-6.2, 7.8, 0.92);
  addPlanter(6.2, 7.8, 0.92);
  addBrazier(-5.8, 0, 0xffb85e, 14, 1.8);
  addBrazier(5.8, 0, 0xffb85e, 14, 1.8);
  makeStationRing('station_war_table', 'Imperial War Table', 'Campaign & Skills', 'war_table', 0, 4.9, 0x6ea8ff, { radius: 1.75 });

  // ══════════════════════════════════════════════════════════════════════
  // 2. NORTH CENTER — THRONE ROOM (0, -22) [Compact Royal Court]
  // ══════════════════════════════════════════════════════════════════════
  const trCarpet = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 21), crimsonCarpetMat);
  trCarpet.rotation.x = -Math.PI / 2;
  trCarpet.position.set(0, 0.04, -21);
  group.add(trCarpet);

  // Raised stone throne dais steps at north end
  for (let s = 0; s < 3; s++) {
    const step = new THREE.Mesh(new THREE.BoxGeometry(10 - s * 1.4, 0.28, 6.5 - s * 1.1), darkStoneMat);
    step.position.set(0, 0.14 + s * 0.28, -28.6 - s * 0.4);
    step.receiveShadow = true;
    group.add(step);
  }
  const tY = 0.84;
  // Ornate Iron & Gold Sovereign Throne
  const throneSeat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.56, 1.5), crimsonCarpetMat);
  throneSeat.position.set(0, tY + 0.48, -29.4);
  const throneBase = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.36, 1.7), ironMat);
  throneBase.position.set(0, tY + 0.18, -29.4);
  const throneBack = new THREE.Mesh(new THREE.BoxGeometry(2.3, 4.2, 0.42), ironMat);
  throneBack.position.set(0, tY + 2.25, -30.0);
  const throneSpire = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.8, 4), brassMat);
  throneSpire.position.set(0, tY + 5.1, -30.0);
  [-1.08, 1.08].forEach((ax) => {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 1.45), brassMat);
    arm.position.set(ax, tY + 0.82, -29.4);
    group.add(arm);
  });
  group.add(throneSeat, throneBase, throneBack, throneSpire);
  wallColliders.push({ xMin: -2.0, xMax: 2.0, zMin: -31.2, zMax: -27.8 });

  // Tall Gothic stained-glass lancet windows flanking throne on north wall
  [-7.2, 0, 7.2].forEach((wx) => {
    addStainedWindow(wx, 5.2, -33.1, 0, wx === 0 ? 3.8 : 2.6, 6.2, stainedSilverMat);
  });
  addBanner(-5.2, 4.0, -32.7, 0, 1.8, 5.2, crimsonBannerMat);
  addBanner(5.2, 4.0, -32.7, 0, 1.8, 5.2, crimsonBannerMat);
  addBanner(-12.2, 3.8, -22, Math.PI / 2, 1.5, 4.2, crimsonBannerMat);
  addBanner(12.2, 3.8, -22, -Math.PI / 2, 1.5, 4.2, crimsonBannerMat);
  // ONLY TWO royal portraits in the entire Bastion: Chaein (King of Sorrow & Destruction) and The Emperor — both in the Throne Room
  addFramedPortrait(-15.35, 3.9, -22.5, Math.PI / 2, 'Chaein', 'King of Sorrow & Destruction', '#541b35', '#f0d28d', 2.4, 3.3);
  addFramedPortrait(15.35, 3.9, -22.5, -Math.PI / 2, 'The Emperor', 'Imperial Citadel', '#7a1928', '#f5be58', 2.4, 3.3);
  addArmorDisplay(-13.6, -29.8, 0.35, 0x3b404f, 0x5c1824, 0xf0d28d, 'halberd');
  addArmorDisplay(13.6, -29.8, -0.35, 0x3b404f, 0x32215e, 0xf0d28d, 'halberd');
  addBastionMirror(-12.8, 2.2, -32.6, 0.32, 1.5, 2.8);
  addBastionMirror(12.8, 2.2, -32.6, -0.32, 1.5, 2.8);
  addBrazier(-4.6, -24.5, 0xffaa48, 22, 3.2);
  addBrazier(4.6, -24.5, 0xffaa48, 22, 3.2);
  addBrazier(-4.6, -17.5, 0xffaa48, 18, 2.2);
  addBrazier(4.6, -17.5, 0xffaa48, 18, 2.2);
  makeStationRing('station_throne', 'Sovereign Throne', 'Royal Court Council', 'throne', 0, -25.4, 0xf0d28d, { radius: 1.7 });

  // ══════════════════════════════════════════════════════════════════════
  // 3. SOUTH CENTER — GRAND ENTRY HALL (0, +22) [Stepped Gatehouse Vestibule]
  // ══════════════════════════════════════════════════════════════════════
  const entryRunner = new THREE.Mesh(
    new THREE.PlaneGeometry(5.6, 19.5),
    new THREE.MeshStandardMaterial({ color: 0x3b225c, roughness: 0.88, metalness: 0.1 }),
  );
  entryRunner.rotation.x = -Math.PI / 2;
  entryRunner.position.set(0, 0.04, 22.8);
  group.add(entryRunner);

  // Broad decorative marble entry steps leading from gatehouse up toward War Table threshold
  for (let s = 0; s < 5; s++) {
    const tread = new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.16, 1.35), stoneMat);
    tread.position.set(0, 0.06, 30.2 - s * 1.45);
    tread.receiveShadow = true;
    group.add(tread);
  }

  // Flanking stone colonnade pillars, clean unclipped banners, royal portraits, armor guards & warm sconces
  [-7.4, 7.4].forEach((px) => {
    [18.2, 26.8].forEach((pz) => {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.64, wH, 10), darkStoneMat);
      col.position.set(px, wH / 2, pz);
      col.castShadow = true;
      group.add(col);
      wallColliders.push({ xMin: px - 0.65, xMax: px + 0.65, zMin: pz - 0.65, zMax: pz + 0.65 });
    });
    const wingX = px > 0 ? 15.38 : -15.38;
    const wingRot = px > 0 ? -Math.PI / 2 : Math.PI / 2;
    addPlanter(px > 0 ? 5.6 : -5.6, 30.2, 1.0);
    addPlanter(px > 0 ? 5.6 : -5.6, 15.8, 0.96);
    addBanner(wingX, 4.1, 26.8, wingRot, 1.6, 4.4, indigoBannerMat);
    addBanner(px > 0 ? 11.4 : -11.4, 4.0, 32.8, Math.PI, 1.6, 4.4, indigoBannerMat);
    addBanner(px > 0 ? 5.6 : -5.6, 4.0, 13.7, 0, 1.4, 4.0, indigoBannerMat);
    addArmorDisplay(px > 0 ? 13.4 : -13.4, 15.2, px > 0 ? -0.5 : 0.5, 0x3b404f, 0x2b1d4a, 0xd8bc82, 'sword');
    addBrazier(px * 0.72, 22.5, 0xffb85e, 18, 2.2);
  });

  // Gilded threshold arch framing the northern doorway into the War Table rotunda
  const entryArch = new THREE.Mesh(new THREE.TorusGeometry(3.0, 0.34, 8, 22, Math.PI), brassMat);
  entryArch.position.set(0, 2.5, 13.55);
  group.add(entryArch);
  const entryGlow = new THREE.PointLight(0xb08cff, 2.6, 22);
  entryGlow.position.set(0, 4.6, 22.5);
  group.add(entryGlow);

  // ══════════════════════════════════════════════════════════════════════
  // 3B. EAST CAUSEWAY BRIDGE & DETACHED OCTAGONAL TREASURE VAULT (59.5, 0)
  // ══════════════════════════════════════════════════════════════════════
  const vaultCx = 59.5;
  const vaultCz = 0;
  const vaultR = 11.4;

  // Elevated stone bridge connecting Chapel east portal (x=38.5) to Vault west entrance (x=49.5)
  const eastBridgeDeck = new THREE.Mesh(new THREE.BoxGeometry(12.2, 2.2, 8.6), floorMat);
  eastBridgeDeck.position.set(44.2, -1.1, 0);
  eastBridgeDeck.receiveShadow = true;
  group.add(eastBridgeDeck);
  const bridgeCarpet = new THREE.Mesh(
    new THREE.PlaneGeometry(11.6, 3.2),
    new THREE.MeshStandardMaterial({ color: 0x4b2478, roughness: 0.88 }),
  );
  bridgeCarpet.rotation.x = -Math.PI / 2;
  bridgeCarpet.position.set(44.2, 0.04, 0);
  group.add(bridgeCarpet);
  [-4.2, 4.2].forEach((pz) => {
    const parapet = new THREE.Mesh(new THREE.BoxGeometry(12.2, 1.85, 0.85), stoneMat);
    parapet.position.set(44.2, 0.92, pz);
    parapet.castShadow = true;
    group.add(parapet);
    wallColliders.push({ xMin: 38.0, xMax: 50.2, zMin: pz - 0.55, zMax: pz + 0.55 });
  });
  [41.5, 46.8].forEach((bx) => {
    const pier = new THREE.Mesh(new THREE.BoxGeometry(2.4, 22, 8.8), darkStoneMat);
    pier.position.set(bx, -12, 0);
    group.add(pier);
  });
  addBrazier(44.2, -3.1, 0xffc048, 14, 1.9);
  addBrazier(44.2, 3.1, 0xffc048, 14, 1.9);
  addBanner(44.2, 3.8, -4.55, Math.PI, 1.5, 3.8, indigoBannerMat);
  addBanner(44.2, 3.8, 4.55, 0, 1.5, 3.8, indigoBannerMat);

  // Detached Octagonal Vault Cliff Base & Floor Slab
  const vaultCliff = new THREE.Mesh(new THREE.CylinderGeometry(13.2, 19.5, 25, 8), rockMat);
  vaultCliff.position.set(vaultCx, -13.0, vaultCz);
  vaultCliff.rotation.y = Math.PI / 8;
  group.add(vaultCliff);
  const vaultFloor = new THREE.Mesh(new THREE.CylinderGeometry(vaultR, vaultR + 0.4, 0.8, 8), floorMat);
  vaultFloor.position.set(vaultCx, -0.4, vaultCz);
  vaultFloor.rotation.y = Math.PI / 8;
  vaultFloor.receiveShadow = true;
  group.add(vaultFloor);
  const vaultGoldOverlay = new THREE.Mesh(
    new THREE.CircleGeometry(vaultR - 1.2, 8),
    new THREE.MeshStandardMaterial({ color: 0x70531f, roughness: 0.72, metalness: 0.16, transparent: true, opacity: 0.42 }),
  );
  vaultGoldOverlay.rotation.x = -Math.PI / 2;
  vaultGoldOverlay.rotation.z = Math.PI / 8;
  vaultGoldOverlay.position.set(vaultCx, 0.03, vaultCz);
  group.add(vaultGoldOverlay);

  // Octagonal Perimeter Battlement Walls (skip face 4 facing West toward East Causeway Bridge)
  const vaultWallH = 9.8;
  for (let i = 0; i < 8; i++) {
    if (i === 4) continue; // West entrance open to bridge
    const angle = (i / 8) * Math.PI * 2;
    const wx = vaultCx + Math.cos(angle) * (vaultR - 0.6);
    const wz = vaultCz + Math.sin(angle) * (vaultR - 0.6);
    const seg = new THREE.Mesh(new THREE.BoxGeometry(1.4, vaultWallH, 8.9), darkStoneMat);
    seg.position.set(wx, vaultWallH / 2, wz);
    seg.rotation.y = -angle;
    seg.castShadow = true;
    seg.receiveShadow = true;
    group.add(seg);
    // Merlon crest atop octagonal parapet
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.3, 4.2), stoneMat);
    cap.position.set(wx, vaultWallH + 0.65, wz);
    cap.rotation.y = -angle;
    group.add(cap);
  }
  // West doorway lintel closing the bridge entrance cleanly up to vaultWallH so the dome rests flush
  const westLintel = new THREE.Mesh(new THREE.BoxGeometry(1.5, vaultWallH - 5.5, 9.2), darkStoneMat);
  westLintel.position.set(vaultCx - (vaultR - 0.6), 5.5 + (vaultWallH - 5.5) / 2, vaultCz);
  group.add(westLintel);
  // Clean AABB wall colliders enclosing North, South, and East sides of the Vault
  wallColliders.push({ xMin: vaultCx - 10.8, xMax: vaultCx + 11.4, zMin: -11.4, zMax: -9.8 });
  wallColliders.push({ xMin: vaultCx - 10.8, xMax: vaultCx + 11.4, zMin: 9.8, zMax: 11.4 });
  wallColliders.push({ xMin: vaultCx + 9.4, xMax: vaultCx + 11.6, zMin: -10.8, zMax: 10.8 });

  // Corner spire turrets on outer octagonal vertices
  [0, 1, 2, 6, 7].forEach((i) => {
    const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
    const tx = vaultCx + Math.cos(a) * (vaultR + 0.2);
    const tz = vaultCz + Math.sin(a) * (vaultR + 0.2);
    const turret = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.0, 14.5, 6), stoneMat);
    turret.position.set(tx, 7.25, tz);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(2.1, 6.2, 6), slateRoofMat);
    spire.position.set(tx, 17.5, tz);
    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.6, 5), brassMat);
    fin.position.set(tx, 21.1, tz);
    group.add(turret, spire, fin);
  });

  // Towering Golden Vaulted Arch on East Inner Wall
  const vaultArch = new THREE.Mesh(new THREE.TorusGeometry(3.4, 0.52, 10, 24, Math.PI), brassMat);
  vaultArch.rotation.y = -Math.PI / 2;
  vaultArch.position.set(vaultCx + 8.6, 1.8, 0);
  group.add(vaultArch);
  const vaultDoor = new THREE.Mesh(new THREE.CircleGeometry(3.15, 16, 0, Math.PI), goldCoinMat);
  vaultDoor.rotation.y = -Math.PI / 2;
  vaultDoor.position.set(vaultCx + 8.85, 1.8, 0);
  group.add(vaultDoor);
  const vaultBase = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.0, 6.3), goldCoinMat);
  vaultBase.position.set(vaultCx + 8.85, 1.0, 0);
  group.add(vaultBase);

  // Glittering mounds of gold coins + ornate gilded treasure chests inside the octagonal vault
  [
    [vaultCx - 3.6, -5.8, 2.0],
    [vaultCx + 2.2, -6.4, 2.3],
    [vaultCx - 3.6, 5.8, 2.1],
    [vaultCx + 2.4, 6.2, 2.2],
    [vaultCx + 5.8, -4.4, 1.7],
    [vaultCx + 5.8, 4.4, 1.7],
  ].forEach(([gx, gz, r]) => {
    const mound = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.5), goldCoinMat);
    mound.scale.set(1.2, 0.55, 1.0);
    mound.position.set(gx, 0, gz);
    group.add(mound);
    wallColliders.push({ xMin: gx - r * 0.85, xMax: gx + r * 0.85, zMin: gz - r * 0.75, zMax: gz + r * 0.75 });
  });
  [
    [vaultCx + 5.2, -6.8, -0.4],
    [vaultCx + 5.2, 6.8, 0.4],
    [vaultCx - 5.2, -3.8, Math.PI / 2],
    [vaultCx - 5.2, 3.8, Math.PI / 2],
  ].forEach(([cx, cz, ry]) => {
    const chest = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.8, 1.0, 1.15), darkWoodMat);
    box.position.y = 0.5;
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 1.82, 8, 1, false, 0, Math.PI), brassMat);
    lid.rotation.z = Math.PI / 2;
    lid.position.y = 1.0;
    const lock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.34, 0.14), goldCoinMat);
    lock.position.set(0, 0.9, 0.62);
    chest.add(box, lid, lock);
    chest.position.set(cx, 0, cz);
    chest.rotation.y = ry;
    group.add(chest);
    wallColliders.push({ xMin: cx - 0.85, xMax: cx + 0.85, zMin: cz - 0.78, zMax: cz + 0.78 });
  });

  // Twin Roaring Golden Braziers & Warm Radiant Vault Light
  addBrazier(vaultCx + 4.4, -3.2, 0xffca48, 22, 3.2);
  addBrazier(vaultCx + 4.4, 3.2, 0xffca48, 22, 3.2);
  addBanner(vaultCx - 1.5, 4.4, -9.8, 0, 1.8, 4.6, indigoBannerMat);
  addBanner(vaultCx - 1.5, 4.4, 9.8, Math.PI, 1.8, 4.6, indigoBannerMat);
  const vaultGlow = new THREE.PointLight(0xffcb5c, 4.6, 30);
  vaultGlow.position.set(vaultCx + 1.5, 5.2, 0);
  group.add(vaultGlow);

  // ══════════════════════════════════════════════════════════════════════
  // 4. NORTH-WEST — ARCANE SANCTUM (-25, -18) [Magister Serepha + Codex]
  // ══════════════════════════════════════════════════════════════════════
  const runeDisc = new THREE.Mesh(
    new THREE.RingGeometry(2.8, 3.6, 32),
    new THREE.MeshBasicMaterial({ color: 0xa664ff, side: THREE.DoubleSide, transparent: true, opacity: 0.72 }),
  );
  runeDisc.rotation.x = -Math.PI / 2;
  runeDisc.position.set(-26, 0.05, -20.5);
  group.add(runeDisc);

  // Giant Spinning Brass Armillary Sphere / Astrolabe (signature prop from blueprint!)
  const astroGroup = new THREE.Group();
  astroGroup.position.set(-26, 3.1, -20.5);
  [0, Math.PI / 3, (2 * Math.PI) / 3].forEach((ang, idx) => {
    const r = new THREE.Mesh(new THREE.TorusGeometry(2.1 - idx * 0.36, 0.08, 8, 32), brassMat);
    r.rotation.set(ang * 0.7, ang, idx * 0.5);
    astroGroup.add(r);
  });
  const astroCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 0), violetCrystalMat);
  astroGroup.add(astroCore);
  group.add(astroGroup);
  animatedProps.push({ obj: astroGroup, kind: 'spin', phase: 0.5 });
  wallColliders.push({ xMin: -27.2, xMax: -24.8, zMin: -21.7, zMax: -19.3 });

  // Glowing Violet Crystal Pedestals + Packed Bookshelves + Sanctum Planters
  [
    [-33.5, -26.5],
    [-19.5, -26.5],
    [-33.5, -13.5],
  ].forEach(([ox, oz]) => {
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.48, 1.5, 8), darkStoneMat);
    ped.position.set(ox, 0.75, oz);
    const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 0), violetCrystalMat);
    orb.position.set(ox, 1.88, oz);
    const light = new THREE.PointLight(0xa65aff, 2.4, 14);
    light.position.set(ox, 2.4, oz);
    group.add(ped, orb, light);
    wallColliders.push({ xMin: ox - 0.55, xMax: ox + 0.55, zMin: oz - 0.55, zMax: oz + 0.55 });
  });
  addPlanter(-19.2, -13.2, 0.88);
  addBookshelf(-26, -32.4, 0, 5.4, 4.4);
  addBookshelf(-36.4, -20, Math.PI / 2, 5.2, 4.4);
  addBastionMirror(-16.65, 2.2, -26.2, -Math.PI / 2, 1.5, 2.7);
  const sanctumLight = new THREE.PointLight(0x9b59ff, 3.8, 22);
  sanctumLight.position.set(-25, 4.8, -19);
  group.add(sanctumLight);
  makeStationRing('station_codex', 'Arcane Grimoire', 'Library · Codex & Materials', 'codex', -22.2, -16.2, 0xb47bff, { radius: 1.5 });

  // ══════════════════════════════════════════════════════════════════════
  // 5. MID-WEST — HUNTER'S LODGE (-25, 0) [Huntress Kaelith]
  // ══════════════════════════════════════════════════════════════════════
  // Rustic timber planning table + warm hearth + weapon rack
  const lodgeTable = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 2.2), oakMat);
  lodgeTable.position.set(-25, 1.05, -0.5);
  [-1.7, 1.7].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.36, 1.05, 1.8), darkWoodMat);
    leg.position.set(-25 + lx, 0.525, -0.5);
    group.add(leg);
  });
  group.add(lodgeTable);
  wallColliders.push({ xMin: -27.25, xMax: -22.75, zMin: -1.65, zMax: 0.65 });
  const peltRug = new THREE.Mesh(new THREE.CircleGeometry(3.6, 10), new THREE.MeshStandardMaterial({ color: 0x4d3426, roughness: 0.96 }));
  peltRug.rotation.x = -Math.PI / 2;
  peltRug.scale.set(1.25, 0.88, 1);
  peltRug.position.set(-25, 0.04, 1.0);
  group.add(peltRug);

  // Signature Mounted Stag Head Trophy with Branching Antlers on West Wall!
  const stagGroup = new THREE.Group();
  stagGroup.position.set(-36.9, 3.6, 0);
  stagGroup.rotation.y = Math.PI / 2;
  const plaque = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.72, 0.16, 8), darkWoodMat);
  plaque.rotation.x = Math.PI / 2;
  const head = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.25, 6), trunkMat);
  head.rotation.x = Math.PI / 2;
  head.position.set(0, -0.05, 0.55);
  [-1, 1].forEach((s) => {
    const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.08, 1.5, 5), pillowMat);
    antler.position.set(s * 0.52, 0.78, 0.35);
    antler.rotation.z = s * -0.55;
    const tine = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.75, 5), pillowMat);
    tine.position.set(s * 0.92, 1.15, 0.42);
    tine.rotation.z = s * -0.95;
    stagGroup.add(antler, tine);
  });
  stagGroup.add(plaque, head);
  group.add(stagGroup);
  addWeaponRack(-35.6, -5.2, Math.PI / 2);
  addWeaponRack(-35.6, 5.2, Math.PI / 2);
  addWallWeaponPlaque(-37.0, 3.6, -5.2, Math.PI / 2);
  addBrazier(-20.2, -5.8, 0xffaa52, 16, 2.2);
  addBrazier(-20.2, 5.8, 0xffaa52, 16, 2.2);
  const lodgeLight = new THREE.PointLight(0xffb464, 3.4, 22);
  lodgeLight.position.set(-26, 4.4, 0);
  group.add(lodgeLight);

  // ══════════════════════════════════════════════════════════════════════
  // 6. SOUTH-WEST — BARRACKS (-25, +18) [Lord Veydran & Garrison Bunks]
  // ══════════════════════════════════════════════════════════════════════
  // Two neat rows of wooden bunk beds with slate blankets & pillows
  [-32.5, -27.5, -22.5].forEach((bx) => {
    [13.4, 28.6].forEach((bz) => {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.42, 2.8), oakMat);
      frame.position.set(bx, 0.25, bz);
      const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.22, 1.9), slateBlanketMat);
      blanket.position.set(bx, 0.56, bz + 0.35);
      const pillow = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.2, 0.52), pillowMat);
      pillow.position.set(bx, 0.58, bz - 0.92);
      const chestZ = bz > 20 ? bz - 1.9 : bz + 1.9;
      const chest = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.52, 0.58), darkWoodMat);
      chest.position.set(bx, 0.26, chestZ);
      group.add(frame, blanket, pillow, chest);
      wallColliders.push({
        xMin: bx - 0.8,
        xMax: bx + 0.8,
        zMin: Math.min(bz - 1.45, chestZ - 0.35),
        zMax: Math.max(bz + 1.45, chestZ + 0.35),
      });
    });
  });
  addBanner(-36.9, 3.8, 18, Math.PI / 2, 1.5, 4.0, indigoBannerMat);
  addWeaponRack(-35.6, 23.0, Math.PI / 2);
  addWallWeaponPlaque(-37.0, 3.8, 24.5, Math.PI / 2);
  addWallWeaponPlaque(-37.0, 3.8, 13.5, Math.PI / 2);
  addArmorDisplay(-18.2, 12.2, -Math.PI / 4, 0x4b5364, 0x26324d, 0xc8a86b, 'shield');
  addBrazier(-19.5, 13.8, 0xffaa48, 16, 2.2);
  const barracksLight = new THREE.PointLight(0xffcb82, 3.1, 24);
  barracksLight.position.set(-25, 4.8, 20);
  group.add(barracksLight);

  // Attackable Training Dummy inside the clear center-east corner of the Barracks
  const dummyX = -20.0;
  const dummyZ = 24.5;
  const dummyRig = buildTrainingDummyRig();
  dummyRig.root.position.set(dummyX, 0, dummyZ);
  group.add(dummyRig.root);

  // ══════════════════════════════════════════════════════════════════════
  // 7. NORTH-EAST — GRAND VIZIER'S STUDY (+25, -18) [Malveris + Codex]
  // ══════════════════════════════════════════════════════════════════════
  const studyRug = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 5.2), crimsonCarpetMat);
  studyRug.rotation.x = -Math.PI / 2;
  studyRug.position.set(26, 0.04, -20);
  group.add(studyRug);
  // Heavy Oak Writing Desk + Brass Globe + Armchair + Scroll Stacks
  const desk = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.05, 1.6), darkWoodMat);
  desk.position.set(26, 0.525, -21.5);
  desk.castShadow = true;
  const globeStand = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 0.5, 8), brassMat);
  globeStand.position.set(27.2, 1.25, -21.6);
  const globe = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), warMapMat);
  globe.position.set(27.2, 1.65, -21.6);
  const chair = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 1.0), crimsonCarpetMat);
  chair.position.set(26, 0.9, -23.0);
  group.add(desk, globeStand, globe, chair);
  wallColliders.push({ xMin: 24.0, xMax: 28.0, zMin: -23.6, zMax: -20.6 });
  addBookshelf(26, -32.4, 0, 5.8, 4.6);
  addBookshelf(36.4, -20, -Math.PI / 2, 5.4, 4.6);
  addBookshelf(20.0, -32.4, 0, 3.8, 4.4);
  addBastionMirror(16.65, 2.2, -26.2, Math.PI / 2, 1.5, 2.7);
  addBrazier(21.0, -14.5, 0xffc068, 18, 2.2);
  const studyLight = new THREE.PointLight(0xffcb80, 3.5, 22);
  studyLight.position.set(26, 4.5, -20);
  group.add(studyLight);
  makeStationRing('station_codex_vizier', 'Archive of Seven Crowns', 'Library · Codex & Materials', 'codex', 22.8, -16.2, 0x68c4d8, { radius: 1.5 });

  // ══════════════════════════════════════════════════════════════════════
  // 8. MID-EAST — CHAPEL (+25, 0) [High Priest Thalor · Bridge Gate East]
  // ══════════════════════════════════════════════════════════════════════
  const chapelRunner = new THREE.Mesh(new THREE.PlaneGeometry(21.5, 3.4), crimsonCarpetMat);
  chapelRunner.rotation.x = -Math.PI / 2;
  chapelRunner.position.set(27.0, 0.04, 0);
  group.add(chapelRunner);
  // Twin tall sapphire stained-glass lancets flanking the east Vault Bridge doorway
  [-5.8, 5.8].forEach((wz) => {
    addStainedWindow(36.9, 4.2, wz, -Math.PI / 2, 2.4, 5.4, stainedBlueMat);
  });
  // Two neat rows of carved wooden pews flanking the central bridge aisle
  [-5.2, 5.2].forEach((pz) => {
    [19.8, 23.8].forEach((px) => {
      const pew = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 0.65), darkWoodMat);
      pew.position.set(px, 0.48, pz);
      group.add(pew);
      wallColliders.push({ xMin: px - 1.35, xMax: px + 1.35, zMin: pz - 0.38, zMax: pz + 0.38 });
    });
  });
  addPlanter(18.6, -7.6, 0.86);
  addPlanter(18.6, 7.6, 0.86);
  // Sacred Stone Altar + Golden Chalice tucked in north alcove clear of the bridge aisle
  const altar = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.35, 1.8), stoneMat);
  altar.position.set(29.0, 0.675, -7.2);
  const chalice = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.16, 0.56, 8), goldCoinMat);
  chalice.position.set(29.0, 1.63, -7.2);
  group.add(altar, chalice);
  wallColliders.push({ xMin: 27.2, xMax: 30.8, zMin: -8.2, zMax: -6.2 });
  addBrazier(34.2, -3.6, 0xffc864, 16, 2.2);
  addBrazier(34.2, 3.6, 0xffc864, 16, 2.2);
  const chapelLight = new THREE.PointLight(0x88b0ff, 3.4, 24);
  chapelLight.position.set(29, 5.0, 0);
  group.add(chapelLight);

  // ══════════════════════════════════════════════════════════════════════
  // 9. SOUTH-EAST — ARMORY & FORGE (+25, +18) [Runeforge Anvil → Armory]
  // ══════════════════════════════════════════════════════════════════════
  const hearth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.4, 4.2), darkStoneMat);
  hearth.position.set(35.2, 2.2, 18.0);
  const hood = new THREE.Mesh(new THREE.ConeGeometry(2.8, 3.2, 4), ironMat);
  hood.rotation.y = Math.PI / 4;
  hood.position.set(34.6, 5.6, 18.0);
  const forgeCoal = new THREE.Mesh(new THREE.SphereGeometry(1.05, 10, 8), emberMat);
  forgeCoal.scale.set(0.65, 0.48, 1.35);
  forgeCoal.position.set(33.5, 1.0, 18.0);
  const anvilStump = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.88, 0.85, 8), oakMat);
  anvilStump.position.set(27.0, 0.425, 18.0);
  const anvil = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.52, 0.65), ironMat);
  anvil.position.set(27.0, 1.1, 18.0);
  const trough = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.72, 1.1), darkWoodMat);
  trough.position.set(30.4, 0.36, 22.8);
  const tWater = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.82), waterMat);
  tWater.rotation.x = -Math.PI / 2;
  tWater.position.set(30.4, 0.74, 22.8);
  group.add(hearth, hood, forgeCoal, anvilStump, anvil, trough, tWater);
  wallColliders.push({ xMin: 33.4, xMax: 37.0, zMin: 15.8, zMax: 20.2 });
  wallColliders.push({ xMin: 26.1, xMax: 27.9, zMin: 17.1, zMax: 18.9 });
  wallColliders.push({ xMin: 29.2, xMax: 31.6, zMin: 22.1, zMax: 23.5 });
  flames.push(forgeCoal);
  addWeaponRack(25.0, 31.8, 0);
  addWeaponRack(30.5, 31.8, 0);
  addWeaponRack(18.6, 23.2, Math.PI / 2);
  // Armor Display Mannequins showcasing Sovereign & Kingdom warplate inside the Armory!
  addArmorDisplay(18.4, 12.6, 0.4, 0x453b59, 0x3b1f5e, 0xd8b566, 'sword');
  addArmorDisplay(21.8, 12.6, 0.1, 0x5c2224, 0x701518, 0xf5be58, 'halberd');
  addArmorDisplay(18.4, 29.8, 0.9, 0x7d8ea6, 0x263859, 0xdbe8fa, 'shield');
  addArmorDisplay(34.8, 29.8, -0.8, 0x856a2c, 0x4d1e28, 0xf5be58, 'sword');
  // Wall-Mounted Crossed Weapon & Shield Plaques along Armory perimeter
  addWallWeaponPlaque(16.55, 3.6, 25.0, Math.PI / 2);
  addWallWeaponPlaque(37.1, 3.6, 24.8, -Math.PI / 2);
  addWallWeaponPlaque(21.8, 3.6, 33.0, Math.PI);
  addWallWeaponPlaque(32.8, 3.6, 33.0, Math.PI);
  // Spinning Grindstone Wheel & Stacked Ingot Crates
  const grindGroup = new THREE.Group();
  const gStand = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.72, 0.85), oakMat);
  gStand.position.y = 0.36;
  const gWheel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.24, 14), stoneMat);
  gWheel.rotation.z = Math.PI / 2;
  gWheel.position.y = 0.88;
  grindGroup.add(gStand, gWheel);
  grindGroup.position.set(32.6, 0, 12.6);
  group.add(grindGroup);
  wallColliders.push({ xMin: 31.8, xMax: 33.4, zMin: 12.0, zMax: 13.2 });
  const crateMat = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 1.3), darkWoodMat);
  crateMat.position.set(34.8, 0.45, 24.6);
  const ingots = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.75), brassMat);
  ingots.position.set(34.8, 1.0, 24.6);
  group.add(crateMat, ingots);
  wallColliders.push({ xMin: 34.0, xMax: 35.6, zMin: 23.8, zMax: 25.4 });
  addBrazier(20.5, 25.5, 0xff8a30, 18, 2.5);
  const forgeLight = new THREE.PointLight(0xff8430, 4.4, 24);
  forgeLight.position.set(31.5, 3.6, 18.0);
  group.add(forgeLight);
  makeStationRing('station_forge', 'Runeforge Anvil', 'Armory · Forge & Upgrade Weapons', 'forge', 24.4, 18.0, 0xf08538, { radius: 1.75 });

  // ══════════════════════════════════════════════════════════════════════
  // 6 ROYAL COURT RETAINERS PLACED IN THEIR EXACT BLUEPRINT ROOMS
  // ══════════════════════════════════════════════════════════════════════
  const retainerPlacements: Array<{
    id: RetainerId;
    name: string;
    roleTitle: string;
    x: number;
    z: number;
    yaw: number;
    role: AllyRig['role'];
    idleKind: FortressNpcMotion['idleKind'];
    color: number;
    wp: Array<{ x: number; z: number }>;
  }> = [
    {
      id: 'first_knight',
      name: 'Lord Veydran',
      roleTitle: 'First Knight · Barracks',
      x: -25.0,
      z: 20.5,
      yaw: Math.PI / 2,
      role: 'veydran',
      idleKind: 'weapon_flourish',
      color: 0xf0d28d,
      wp: [{ x: -25.0, z: 18.2 }, { x: -25.0, z: 23.0 }, { x: -29.0, z: 21.0 }],
    },
    {
      id: 'royal_huntress',
      name: 'Huntress Kaelith',
      roleTitle: "Master Forge-Scout · Hunter's Lodge",
      x: -25.0,
      z: 3.0,
      yaw: 0,
      role: 'arbalest',
      idleKind: 'look_around',
      color: 0x7ad8e8,
      wp: [{ x: -29.0, z: 3.2 }, { x: -21.0, z: 3.2 }, { x: -25.0, z: -4.4 }],
    },
    {
      id: 'blood_steward',
      name: 'Steward Orvath',
      roleTitle: 'Keeper of the Treasure Vault',
      x: 59.5,
      z: 0,
      yaw: -Math.PI / 2,
      role: 'vanguard',
      idleKind: 'breathing',
      color: 0xf0c258,
      wp: [{ x: 56.5, z: -2.4 }, { x: 62.5, z: 0 }, { x: 56.5, z: 2.4 }],
    },
    {
      id: 'grand_vizier',
      name: 'Grand Vizier Malveris',
      roleTitle: "Grand Vizier's Study",
      x: 26.0,
      z: -17.5,
      yaw: Math.PI,
      role: 'commander',
      idleKind: 'read_tome',
      color: 0xc8a86b,
      wp: [{ x: 22.6, z: -18.5 }, { x: 29.4, z: -18.5 }, { x: 22.8, z: -24.5 }],
    },
    {
      id: 'royal_magister',
      name: 'Magister Serepha',
      roleTitle: 'Arcane Sanctum',
      x: -22.5,
      z: -21.5,
      yaw: -Math.PI / 2,
      role: 'mage',
      idleKind: 'cast_orb',
      color: 0xb47bff,
      wp: [{ x: -22.0, z: -24.2 }, { x: -30.2, z: -24.0 }, { x: -30.0, z: -15.5 }],
    },
    {
      id: 'high_priest',
      name: 'High Priest Thalor',
      roleTitle: 'Chapel of the Old Altar',
      x: 29.0,
      z: -3.8,
      yaw: 0,
      role: 'mage',
      idleKind: 'pray',
      color: 0xe8cfa0,
      wp: [{ x: 26.8, z: -3.4 }, { x: 31.2, z: -3.4 }, { x: 29.0, z: -5.0 }],
    },
  ];

  retainerPlacements.forEach((r, i) => {
    makeStationRing(`npc_${r.id}`, r.name, r.roleTitle, 'retainer', r.x, r.z, r.color, { retainerId: r.id, radius: 1.4 });
    const rig = buildAllyRig(r.role);
    rig.hpBarGroup.visible = false;
    rig.root.position.set(r.x, 0, r.z);
    rig.root.rotation.y = r.yaw;
    group.add(rig.root);
    retainerRigs.push({ id: r.id, rig, baseYaw: r.yaw });
    npcMotions.push({
      id: r.id,
      rig,
      baseYaw: r.yaw,
      homeX: r.x,
      homeZ: r.z,
      waypoints: r.wp,
      wpIdx: 0,
      waitTimer: 1.8 + i * 0.4,
      idleKind: r.idleKind,
      phase: i * 1.15,
      speed: 1.25,
      x: r.x,
      z: r.z,
    });
  });

  // Patrolling Ash Guard Sentinels flanking the War Table & Great Halls
  const patrolGuards: Array<{ x: number; z: number; yaw: number; role: AllyRig['role']; wp: Array<{ x: number; z: number }> }> = [
    { x: -13.5, z: 5.5, yaw: 0, role: 'commander', wp: [{ x: -13.5, z: 8 }, { x: -13.5, z: -8 }] },
    { x: 13.5, z: -5.5, yaw: Math.PI, role: 'halberd', wp: [{ x: 13.5, z: -8 }, { x: 13.5, z: 8 }] },
    { x: -6.0, z: -18.5, yaw: 0, role: 'vanguard', wp: [{ x: -6.0, z: -15.5 }, { x: -6.0, z: -22.5 }] },
    { x: 6.0, z: -18.5, yaw: 0, role: 'mage', wp: [{ x: 6.0, z: -22.5 }, { x: 6.0, z: -15.5 }] },
  ];
  patrolGuards.forEach((pg, idx) => {
    makeStationRing(`npc_guard_${idx}`, 'Bastion Sentinel', 'Loyal Garrison Guard', 'soldier', pg.x, pg.z, 0x76b8c8, { radius: 1.2 });
    const gRig = buildAllyRig(pg.role);
    gRig.hpBarGroup.visible = false;
    gRig.root.position.set(pg.x, 0, pg.z);
    gRig.root.rotation.y = pg.yaw;
    group.add(gRig.root);
    retainerRigs.push({ id: 'soldier', rig: gRig, baseYaw: pg.yaw });
    npcMotions.push({
      id: 'soldier',
      rig: gRig,
      baseYaw: pg.yaw,
      homeX: pg.x,
      homeZ: pg.z,
      waypoints: pg.wp,
      wpIdx: 0,
      waitTimer: 1.2 + idx * 0.5,
      idleKind: pg.role === 'mage' ? 'cast_orb' : pg.role === 'commander' ? 'weapon_flourish' : 'look_around',
      phase: idx * 1.3,
      speed: 1.65,
      x: pg.x,
      z: pg.z,
    });
  });

  // ══════════════════════════════════════════════════════════════════════
  // MONUMENTAL BASTION STATUES & INTERIOR SCULPTURAL DECORATIONS
  // ══════════════════════════════════════════════════════════════════════
  const addBastionStatue = (sx: number, sz: number, rotY: number, scale = 1.0, accentHex = 0xd8bc82) => {
    const sg = new THREE.Group();
    const plinthBase = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 1.9), darkStoneMat);
    plinthBase.position.y = 0.21;
    const plinthBody = new THREE.Mesh(new THREE.BoxGeometry(1.45, 1.15, 1.45), stoneMat);
    plinthBody.position.y = 0.99;
    const plinthCap = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.2, 1.68), brassMat);
    plinthCap.position.y = 1.62;
    const statueMat = new THREE.MeshStandardMaterial({ color: 0x625e6c, roughness: 0.62, metalness: 0.32 });
    const trimMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.36, metalness: 0.72 });
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.56, 1.75, 8), statueMat);
    robe.position.y = 2.6;
    const torso = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.95, 0.46), statueMat);
    torso.position.y = 3.5;
    const helm = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.42, 8), statueMat);
    helm.position.y = 4.22;
    const crown = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 6, 8), trimMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.y = 4.46;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.35, 0.04), trimMat);
    blade.position.set(0, 2.85, 0.42);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.08, 0.09), trimMat);
    guard.position.set(0, 3.62, 0.42);
    sg.add(plinthBase, plinthBody, plinthCap, robe, torso, helm, crown, blade, guard);
    sg.position.set(sx, 0, sz);
    sg.rotation.y = rotY;
    sg.scale.setScalar(scale);
    group.add(sg);
    wallColliders.push({ xMin: sx - 0.95 * scale, xMax: sx + 0.95 * scale, zMin: sz - 0.95 * scale, zMax: sz + 0.95 * scale });
  };

  // Flanking Sovereign Guardian Statues in Throne Room, Entry Hall, Rotunda & Chapel
  addBastionStatue(-9.4, -27.2, 0.45, 1.05, 0xf0d28d);
  addBastionStatue(9.4, -27.2, -0.45, 1.05, 0xf0d28d);
  addBastionStatue(-9.4, 29.5, 0.35, 1.0, 0x9aa6c8);
  addBastionStatue(9.4, 29.5, -0.35, 1.0, 0x9aa6c8);
  addBastionStatue(-12.6, 5.8, Math.PI / 3, 0.9, 0xb47bff);
  addBastionStatue(12.6, 5.8, -Math.PI / 3, 0.9, 0xb47bff);
  addBastionStatue(33.2, -7.8, -Math.PI * 0.72, 0.88, 0xf5be58);
  addBastionStatue(33.2, 7.8, -Math.PI * 0.28, 0.88, 0xf5be58);

  // ══════════════════════════════════════════════════════════════════════
  // SOLID ARCHITECTURAL GOTHIC ROOFS, VAULTED SLABS & CHANDELIERS
  // ══════════════════════════════════════════════════════════════════════
  const bastionRoofGroup = new THREE.Group();
  bastionRoofGroup.userData.isRoof = true;

  const addRoomCeiling = (cx: number, cz: number, w: number, d: number, y: number, color: number, beamColor = 0x2b2330, chandelier = true) => {
    const cMat = new THREE.MeshStandardMaterial({ color, map: wallTex.map, roughness: 0.88, metalness: 0.1, side: THREE.DoubleSide });
    const bMat = new THREE.MeshStandardMaterial({ color: beamColor, roughness: 0.78, metalness: 0.18 });
    // Solid thick stone vault slab (no paper-thin walk-through plane!)
    const slabThickness = 0.75;
    const panel = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, slabThickness, d + 0.8), cMat);
    panel.position.set(cx, y + slabThickness * 0.5, cz);
    panel.castShadow = true;
    panel.receiveShadow = true;
    bastionRoofGroup.add(panel);

    // Pitched exterior Gothic slate roof ridge seated flush above the vault slab
    const ridgeH = Math.min(4.8, Math.max(2.6, Math.min(w, d) * 0.2));
    const gablePts = new THREE.Shape();
    gablePts.moveTo(-w * 0.5 - 0.55, 0);
    gablePts.lineTo(w * 0.5 + 0.55, 0);
    gablePts.lineTo(0, ridgeH);
    gablePts.closePath();
    const gableGeo = new THREE.ExtrudeGeometry(gablePts, { depth: d + 0.9, bevelEnabled: false });
    gableGeo.translate(0, 0, -(d + 0.9) * 0.5);
    const pitchedRoof = new THREE.Mesh(gableGeo, slateRoofMat);
    pitchedRoof.position.set(cx, y + slabThickness - 0.05, cz);
    pitchedRoof.castShadow = true;
    pitchedRoof.receiveShadow = true;
    bastionRoofGroup.add(pitchedRoof);

    // Brass/iron ridge crest spine along roof peak
    const ridgeCrest = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, d + 1.1), brassMat);
    ridgeCrest.position.set(cx, y + slabThickness + ridgeH, cz);
    bastionRoofGroup.add(ridgeCrest);

    // Transverse vaulted timber/stone ceiling ribs inside room
    const ribs = 3;
    for (let i = 0; i < ribs; i++) {
      const rz = cz - d * 0.32 + (i / (ribs - 1)) * d * 0.64;
      const rib = new THREE.Mesh(new THREE.BoxGeometry(w - 0.4, 0.6, 0.72), bMat);
      rib.position.set(cx, y - 0.3, rz);
      rib.castShadow = true;
      bastionRoofGroup.add(rib);
    }
    if (chandelier) {
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 1.5, 6), ironMat);
      chain.position.set(cx, y - 0.75, cz);
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.08, 6, 16), brassMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(cx, y - 1.5, cz);
      const glow = new THREE.Mesh(new THREE.SphereGeometry(0.28, 8, 8), amberWindowMat);
      glow.position.set(cx, y - 1.45, cz);
      bastionRoofGroup.add(chain, wheel, glow);
    }
  };

  // Main Keep 9 Rooms + Grand Entry Roofs — seated flush onto interior partition walls (wH = 8.6)
  addRoomCeiling(0, 0, 22.8, 20.6, wH, 0x201c33, 0x3b3152, true);         // War Table Rotunda
  addRoomCeiling(0, -23.5, 32.0, 21.5, wH, 0x291a2e, 0x452d3f, true);     // Throne Room
  addRoomCeiling(0, 23.5, 32.0, 21.5, wH, 0x231d30, 0x382d46, true);      // Grand Entry Hall
  addRoomCeiling(-27.2, -21.8, 22.4, 24.4, wH, 0x2c1e48, 0x47336e, true); // Arcane Sanctum
  addRoomCeiling(-27.2, 0, 22.4, 19.6, wH, 0x342419, 0x4f3624, true);     // Hunter's Lodge
  addRoomCeiling(-27.2, 21.8, 22.4, 24.4, wH, 0x232530, 0x393c4d, false); // Barracks
  addRoomCeiling(27.2, -21.8, 22.4, 24.4, wH, 0x30241b, 0x4a3828, true);  // Grand Vizier's Study
  addRoomCeiling(27.2, 0, 22.4, 19.6, wH, 0x1d233d, 0x35426b, true);      // Chapel
  addRoomCeiling(27.2, 21.8, 22.4, 24.4, wH, 0x291b18, 0x3f2922, false);  // Armory & Forge

  // Detached East Octagonal Treasure Vault stone cornice collar + solid gilded dome seated flush on vaultWallH (9.4)
  const vaultCollar = new THREE.Mesh(
    new THREE.CylinderGeometry(vaultR + 0.55, vaultR + 0.55, 0.9, 8),
    darkStoneMat,
  );
  vaultCollar.position.set(vaultCx, vaultWallH + 0.15, vaultCz);
  vaultCollar.rotation.y = Math.PI / 8;
  vaultCollar.castShadow = true;
  vaultCollar.receiveShadow = true;
  bastionRoofGroup.add(vaultCollar);
  const vaultDome = new THREE.Mesh(
    new THREE.ConeGeometry(vaultR + 0.75, 5.4, 8, 1, false),
    new THREE.MeshStandardMaterial({ color: 0x3b2a18, roughness: 0.65, metalness: 0.42, side: THREE.DoubleSide }),
  );
  vaultDome.position.set(vaultCx, vaultWallH + 2.85, vaultCz);
  vaultDome.rotation.y = Math.PI / 8;
  vaultDome.castShadow = true;
  vaultDome.receiveShadow = true;
  bastionRoofGroup.add(vaultDome);
  const vaultFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.65, 0), brassMat);
  vaultFinial.position.set(vaultCx, vaultWallH + 5.95, vaultCz);
  bastionRoofGroup.add(vaultFinial);
  group.add(bastionRoofGroup);

  // Enable cast/receive shadows systematically across solid Bastion architecture & furnishings
  group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || obj === skyDome || obj.userData?.noShadow) return;
    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    if (!mat) return;
    const std = mat as THREE.MeshStandardMaterial;
    if (std.blending === THREE.AdditiveBlending) return;
    if ((mat as THREE.MeshBasicMaterial).isMeshBasicMaterial) return;
    const isPlaneFloor = mesh.geometry instanceof THREE.PlaneGeometry && Math.abs(mesh.rotation.x + Math.PI / 2) < 0.15;
    mesh.receiveShadow = true;
    if (!isPlaneFloor) {
      mesh.castShadow = true;
    }
  });

  return {
    group,
    skyDome,
    flames,
    animatedProps,
    interactables,
    doors,
    wallColliders,
    npcMotions,
    retainerRigs,
    trainingDummy: { ...dummyRig, x: dummyX, y: 0, z: dummyZ },
  };
}

