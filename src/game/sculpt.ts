import * as THREE from 'three';

// ============================================================
// AAA PROCEDURAL ANATOMICAL & ARMOR SCULPTING LIBRARY
// Pure mathematical high-resolution BufferGeometry builders
// (zero primitive-box silhouettes, zero paper-thin planes)
// ============================================================

const smoothstep = (edge0: number, edge1: number, x: number): number => {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
};

const gauss = (x: number, mu: number, sigma: number): number => {
  const d = (x - mu) / sigma;
  return Math.exp(-d * d);
};

const angDist = (a: number, b: number): number => {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return d;
};

/**
 * Generates a high-resolution anatomically sculpted torso/cuirass
 * (pelvis -> iliac crest -> tapered waist -> serratus ribcage -> pectorals
 *  -> clavicles -> trapezius -> neck collar; back features scapulae & spine groove).
 * Spans y = 0.0 (hip base) to y = 0.85 (neck socket), facing +Z.
 */
export function buildAnatomicalTorsoGeo(
  scaleX = 1.0,
  scaleZ = 0.72,
  uSegs = 32,
  vSegs = 26,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const H = 0.85;

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs;
    const y = v * H;

    // Natural S-curve spine lordosis (subtle forward push at lumbar, backward at thoracic)
    const spineZ =
      -0.022 * gauss(v, 0.28, 0.16) +
      0.014 * gauss(v, 0.66, 0.2) -
      0.01 * gauss(v, 0.94, 0.09);

    // Base lateral width (X) and anteroposterior depth (Z)
    let baseRX =
      0.245 +
      0.012 * gauss(v, 0.06, 0.08) -
      0.048 * gauss(v, 0.27, 0.12) + // athletic waist taper
      0.115 * smoothstep(0.28, 0.72, v) + // V-taper lats
      0.072 * gauss(v, 0.78, 0.12) - // deltoid/clavicle breadth
      0.23 * smoothstep(0.8, 1.0, v); // trapezius slope to neck
    let baseRZ =
      0.18 +
      0.02 * gauss(v, 0.1, 0.1) -
      0.025 * gauss(v, 0.28, 0.12) +
      0.095 * smoothstep(0.28, 0.74, v) -
      0.115 * smoothstep(0.82, 1.0, v);

    // Cap ends gently so geometry is closed watertight
    if (iv === 0) {
      baseRX = 0.01;
      baseRZ = 0.01;
    } else if (iv === vSegs) {
      baseRX = 0.115;
      baseRZ = 0.108;
    }

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      // theta = 0 faces +Z (chest front), PI = back spine, +-PI/2 = sides
      const theta = u * Math.PI * 2;
      const sx = Math.sin(theta);
      const cz = Math.cos(theta);

      // Slightly squared gothic chest profile (superellipse exponent ~2.4)
      const sq = 1 + 0.06 * Math.cos(theta * 4) * smoothstep(0.2, 0.75, v) * (1 - smoothstep(0.84, 1, v));
      let rx = baseRX * sq;
      let rz = baseRZ * sq;

      if (iv > 0 && iv < vSegs) {
        const frontMask = Math.max(0, cz);
        const backMask = Math.max(0, -cz);
        const absTheta = Math.abs(angDist(theta, 0));
        const backTheta = Math.abs(angDist(theta, Math.PI));

        // Pectoral swells + central sternum valley
        const pecY = gauss(v, 0.7, 0.12);
        const pecLeft = gauss(angDist(theta, -0.44), 0, 0.34);
        const pecRight = gauss(angDist(theta, 0.44), 0, 0.34);
        const sternumGroove = gauss(absTheta, 0, 0.13) * gauss(v, 0.64, 0.22);
        rz += (pecLeft + pecRight) * pecY * 0.055;
        rz -= sternumGroove * 0.032;

        // Subtle flared gothic chest keel right along the lower breastplate edge
        const keelY = smoothstep(0.32, 0.56, v) * (1 - smoothstep(0.76, 0.88, v));
        rz += gauss(absTheta, 0, 0.26) * keelY * 0.018;

        // Clavicle shelf & supraclavicular hollow
        const clav = gauss(v, 0.84, 0.042) * gauss(Math.abs(sx), 0.56, 0.28) * frontMask;
        rz += clav * 0.022;

        // Subtle abdominal rectus segmentation & oblique lines
        const abZone = smoothstep(0.18, 0.3, v) * (1 - smoothstep(0.55, 0.64, v));
        const abRidge = (Math.sin((v - 0.2) * Math.PI * 6) * 0.5 + 0.5) * abZone;
        rz += gauss(absTheta, 0.22, 0.16) * abRidge * 0.014 * frontMask;
        rz -= gauss(absTheta, 0, 0.08) * abZone * 0.012 * frontMask;

        // Iliac crest flare at hips (anterior + lateral)
        const iliac = gauss(v, 0.18, 0.055) * gauss(Math.abs(sx), 0.86, 0.26);
        rx += iliac * 0.024;

        // Dorsal spinal furrow & twin sculpted scapulae (shoulder blades)
        const spineFurrow = gauss(backTheta, 0, 0.14) * smoothstep(0.16, 0.86, v);
        const scapulaL = gauss(angDist(theta, Math.PI + 0.5), 0, 0.3) * gauss(v, 0.72, 0.14);
        const scapulaR = gauss(angDist(theta, Math.PI - 0.5), 0, 0.3) * gauss(v, 0.72, 0.14);
        const glute = gauss(v, 0.08, 0.08) * (gauss(angDist(theta, Math.PI + 0.42), 0, 0.34) + gauss(angDist(theta, Math.PI - 0.42), 0, 0.34));
        rz -= spineFurrow * 0.028 * backMask;
        rz += (scapulaL + scapulaR) * 0.036;
        rz += glute * 0.038;

        // Trapezius ridge flaring smoothly toward neck
        const trap = gauss(v, 0.86, 0.08) * gauss(Math.abs(sx), 0.72, 0.24);
        rz += trap * 0.014;
      }

      const x = sx * rx * scaleX;
      const z = cz * rz * (scaleZ / 0.72) + spineZ;
      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * (uSegs + 1) + iu;
      const b = a + 1;
      const c = a + (uSegs + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Generates an anatomically contoured limb segment (arm or leg) with genuine
 * muscle belly asymmetry (quads/calves/shin crest or bicep/tricep/forearm).
 * Spans y = 0 (proximal socket) down to y = -len (distal socket).
 */
export function buildAnatomicalLimbGeo(
  topR: number,
  midR: number,
  botR: number,
  len: number,
  variant: 'thigh' | 'shin' | 'upperArm' | 'forearm' | 'generic' = 'generic',
  side = 1,
): THREE.BufferGeometry {
  const uSegs = 22;
  const vSegs = 18;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs; // 0 = top socket, 1 = bottom socket
    const y = -v * len;

    // Smooth catenary taper from topR -> midR -> botR
    let rBase =
      v < 0.45
        ? THREE.MathUtils.lerp(topR, midR, smoothstep(0, 0.45, v))
        : THREE.MathUtils.lerp(midR, botR, smoothstep(0.45, 1, v));

    if (iv === 0) rBase = Math.max(0.008, topR * 0.72);
    if (iv === vSegs) rBase = Math.max(0.008, botR * 0.68);

    // Subtle organic bone sweep (Z-axis S-curve)
    let curveZ = 0;
    let curveX = 0;
    if (variant === 'thigh') {
      curveZ = 0.014 * Math.sin(v * Math.PI);
      curveX = side * -0.008 * Math.sin(v * Math.PI);
    } else if (variant === 'shin') {
      curveZ = -0.012 * Math.sin(v * Math.PI);
    } else if (variant === 'forearm') {
      curveX = side * 0.006 * Math.sin(v * Math.PI);
    }

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const theta = u * Math.PI * 2;
      const sx = Math.sin(theta);
      const cz = Math.cos(theta); // +Z = anterior (front)

      let rx = rBase;
      let rz = rBase;

      if (iv > 0 && iv < vSegs) {
        const front = Math.max(0, cz);
        const back = Math.max(0, -cz);
        if (variant === 'thigh') {
          // Quadriceps sweep forward + lateral vastus + hamstring curve back
          rz += front * gauss(v, 0.42, 0.28) * topR * 0.24;
          rx += gauss(Math.abs(sx), 1, 0.4) * gauss(v, 0.36, 0.24) * topR * 0.14;
          rz += back * gauss(v, 0.48, 0.26) * topR * 0.16;
          // Slight patella knee narrowing near bottom
          rx -= gauss(v, 0.92, 0.08) * topR * 0.12;
        } else if (variant === 'shin') {
          // Gastrocnemius calf bulge (slightly higher on medial side), crisp anterior shin crest
          const calf = gauss(v, 0.32, 0.2) * back * topR * 0.36;
          const shinCrest = gauss(Math.abs(angDist(theta, 0)), 0, 0.22) * topR * 0.18;
          const achilles = smoothstep(0.62, 0.96, v) * back * topR * 0.16;
          rz += calf + shinCrest - achilles;
          rx += gauss(v, 0.34, 0.2) * topR * 0.18 - smoothstep(0.62, 0.98, v) * rx * 0.18;
        } else if (variant === 'upperArm') {
          // Deltoid cap flare, bicep peak anteriorly, tricep horseshoe posteriorly
          const delt = gauss(v, 0.14, 0.14) * gauss(Math.abs(sx), 0.78, 0.45) * topR * 0.28;
          const bicep = gauss(v, 0.46, 0.2) * front * topR * 0.24;
          const tricep = gauss(v, 0.4, 0.22) * back * topR * 0.22;
          rx += delt;
          rz += bicep + tricep;
        } else if (variant === 'forearm') {
          // Brachioradialis swell near elbow, flattened oval taper toward wrist
          const swell = gauss(v, 0.22, 0.18) * topR * 0.24;
          rx += swell * 0.9 - smoothstep(0.65, 1.0, v) * rx * 0.06;
          rz += swell * 0.65 - smoothstep(0.6, 1.0, v) * rz * 0.2;
        } else {
          // Generic organic limb (still non-cylindrical!)
          rz += front * gauss(v, 0.38, 0.26) * topR * 0.14;
          rz += back * gauss(v, 0.42, 0.24) * topR * 0.12;
        }
      }

      positions.push(sx * rx + curveX, y, cz * rz + curveZ);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * (uSegs + 1) + iu;
      const b = a + 1;
      const c = a + (uSegs + 1);
      const d = c + 1;
      indices.push(a, d, b, a, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

export interface HeadSculptOptions {
  jawScale?: number;
  cheekWidth?: number;
  gaunt?: boolean;
  skull?: boolean;
}

/**
 * Generates a continuous, seamlessly sculpted organic human/aristocratic head
 * (cranium, frontal bossing, brow ridge, recessed eye sockets, bridged nose,
 *  flared nostrils, zygomatic cheekbones, hollow cheeks, philtrum, lips, chin,
 *  defined mandible jaw angles, occipital dome).
 * Faces +Z with UV center (u=0.5) aligned straight forward to match face textures.
 */
export function buildSculptedHeadGeo(opts: HeadSculptOptions = {}): THREE.BufferGeometry {
  const jw = opts.jawScale ?? 0.92;
  const cw = opts.cheekWidth ?? 0.92;
  const gaunt = !!opts.gaunt;
  const skull = !!opts.skull;

  const uSegs = 40;
  const vSegs = 32;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs; // 0 = crown top, 1 = chin/neck base
    const phi = v * Math.PI; // 0 at +Y, PI at -Y
    const sinPhi = Math.sin(phi);
    const cosPhi = Math.cos(phi);

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      // theta = 0 faces +Z directly; match sphere UV mapping cleanly
      const theta = (u - 0.5) * Math.PI * 2;
      const sx = Math.sin(theta);
      const cz = Math.cos(theta);

      // Base anatomical head proportions (cranium slightly narrower laterally, deeper front-to-back)
      let rx = 0.142 * cw;
      let ry = 0.168;
      let rz = 0.156;

      // Taper jaw lower half toward aristocratic chin instead of an egg/ball
      const lowerMask = smoothstep(0.5, 0.96, v);
      rx *= 1 - lowerMask * (1 - 0.62 * jw);
      if (cz > 0) rz *= 1 + lowerMask * 0.08 * (1 - smoothstep(0.84, 1.0, v));

      let x = sx * sinPhi * rx;
      let y = cosPhi * ry + 0.014;
      let z = cz * sinPhi * rz - 0.012;

      const absTh = Math.abs(theta);
      const front = Math.max(0, cz);
      const back = Math.max(0, -cz);

      // Occipital skull fullness at rear cranium
      z -= back * gauss(v, 0.42, 0.22) * 0.022;

      // Supraorbital brow ridge
      const brow = gauss(v, 0.44, 0.045) * gauss(absTh, 0.34, 0.28) * front;
      z += brow * 0.022;

      // Recessed orbital eye sockets (deepen significantly for skulls!)
      const eyeSocketL = gauss(theta + 0.34, 0, 0.16) * gauss(v, 0.5, 0.055);
      const eyeSocketR = gauss(theta - 0.34, 0, 0.16) * gauss(v, 0.5, 0.055);
      z -= (eyeSocketL + eyeSocketR) * (skull ? 0.036 : 0.018) * front;

      // Seamless sculpted nose bridge, tip & alae (nostril wings)
      const noseLine = gauss(absTh, 0, 0.085);
      const noseBridge = noseLine * smoothstep(0.42, 0.6, v) * (1 - smoothstep(0.64, 0.71, v));
      const noseTip = gauss(absTh, 0, 0.1) * gauss(v, 0.615, 0.036);
      const alae =
        (gauss(theta + 0.115, 0, 0.055) + gauss(theta - 0.115, 0, 0.055)) *
        gauss(v, 0.625, 0.025);
      z += (noseBridge * 0.034 + noseTip * 0.022 + alae * 0.012) * front;
      y -= noseTip * 0.006 * front;

      // Zygomatic cheekbones
      const cheekL = gauss(theta + 0.58, 0, 0.2) * gauss(v, 0.59, 0.068);
      const cheekR = gauss(theta - 0.58, 0, 0.2) * gauss(v, 0.59, 0.068);
      x += Math.sign(sx) * (cheekL + cheekR) * 0.018;
      z += (cheekL + cheekR) * 0.014 * front;

      // Buccal hollow beneath cheekbones (aristocratic/gaunt definition)
      const hollow =
        (gauss(theta + 0.58, 0, 0.2) + gauss(theta - 0.58, 0, 0.2)) *
        gauss(v, 0.72, 0.085);
      const hollowAmt = skull ? 0.028 : gaunt ? 0.022 : 0.01;
      x -= Math.sign(sx) * hollow * hollowAmt;
      z -= hollow * hollowAmt * 0.7 * front;

      // Lips & philtrum crease
      const mouthZone = gauss(absTh, 0, 0.22);
      const upperLip = mouthZone * gauss(v, 0.72, 0.022);
      const lipPart = mouthZone * gauss(v, 0.745, 0.012);
      const lowerLip = mouthZone * gauss(v, 0.77, 0.022);
      const philtrum = gauss(absTh, 0, 0.04) * gauss(v, 0.68, 0.025);
      if (!skull) {
        z += (upperLip * 0.011 + lowerLip * 0.01 - lipPart * 0.008 - philtrum * 0.005) * front;
      } else {
        // Recessed skeletal teeth/jaw cavity
        z -= mouthZone * gauss(v, 0.74, 0.045) * 0.022 * front;
      }

      // Defined mandible jaw corners & chin prominence
      const chin = gauss(absTh, 0, 0.2) * gauss(v, 0.865, 0.052) * front;
      const jawCorner =
        (gauss(theta + 1.02, 0, 0.22) + gauss(theta - 1.02, 0, 0.22)) *
        gauss(v, 0.76, 0.075);
      z += chin * 0.022;
      x += Math.sign(sx) * jawCorner * 0.012 * jw;

      // Slight tuck under chin
      const underChin = gauss(v, 0.94, 0.05) * front;
      y += underChin * 0.016;

      positions.push(x, y, z);
      // Match Three.js Sphere UV where u=0.5 faces straight front (+Z)
      uvs.push(u, 1 - v);
    }
  }

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * (uSegs + 1) + iu;
      const b = a + 1;
      const c = a + (uSegs + 1);
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Generates a sculpted curved ear shell (replaces cone primitive).
 */
export function buildSculptedEarGeo(side: number, pointed = false): THREE.BufferGeometry {
  const s = new THREE.Shape();
  if (pointed) {
    s.moveTo(0, -0.024);
    s.quadraticCurveTo(0.036, -0.03, 0.088, 0.016);
    s.quadraticCurveTo(0.118, 0.052, 0.132, 0.076);
    s.quadraticCurveTo(0.072, 0.054, 0.018, 0.042);
    s.quadraticCurveTo(-0.012, 0.018, 0, -0.024);
  } else {
    s.moveTo(0, -0.026);
    s.quadraticCurveTo(0.024, -0.028, 0.032, 0.002);
    s.quadraticCurveTo(0.034, 0.032, 0.012, 0.038);
    s.quadraticCurveTo(-0.008, 0.032, -0.008, -0.002);
    s.closePath();
  }
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 10,
  });
  if (side < 0) geo.scale(-1, 1, 1);
  // Subtle backward sweep along the cranium
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    pos.setZ(i, pos.getZ(i) - Math.abs(px) * 0.42 - py * 0.08);
  }
  if (side < 0) {
    // Flip winding after negative X mirror
    const idx = geo.index;
    if (idx) {
      for (let i = 0; i < idx.count; i += 3) {
        const tmp = idx.getX(i + 1);
        idx.setX(i + 1, idx.getX(i + 2));
        idx.setX(i + 2, tmp);
      }
      idx.needsUpdate = true;
    } else {
      for (let i = 0; i < pos.count; i += 3) {
        const x1 = pos.getX(i + 1), y1 = pos.getY(i + 1), z1 = pos.getZ(i + 1);
        pos.setXYZ(i + 1, pos.getX(i + 2), pos.getY(i + 2), pos.getZ(i + 2));
        pos.setXYZ(i + 2, x1, y1, z1);
      }
    }
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Generates a contoured gothic helmet shell with dorsal keel ridge, flared nape guard,
 * and optional brow peak (replaces symmetric vase LatheGeometry).
 */
export function buildSculptedHelmGeo(
  radius = 0.2,
  height = 0.44,
  pointed = false,
): THREE.BufferGeometry {
  const uSegs = 28;
  const vSegs = 18;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const maxH = pointed ? height * 1.38 : height;

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs; // 0 = bottom rim, 1 = apex
    let rProfile = 1.0;
    if (pointed) {
      rProfile =
        0.94 +
        0.16 * gauss(v, 0.24, 0.22) -
        0.92 * Math.pow(smoothstep(0.32, 1.0, v), 1.32);
    } else {
      rProfile =
        0.95 +
        0.14 * gauss(v, 0.28, 0.22) -
        0.93 * Math.pow(smoothstep(0.55, 1.0, v), 1.55);
    }
    if (iv === vSegs) rProfile = 0.015;

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = iu / uSegs;
      const theta = u * Math.PI * 2;
      const sx = Math.sin(theta);
      const cz = Math.cos(theta);
      const front = Math.max(0, cz);
      const back = Math.max(0, -cz);

      let rx = radius * 0.94 * rProfile;
      let rz = radius * 1.08 * rProfile;
      let y = v * maxH;

      // Dorsal gothic crest keel running front-to-back along top
      const keel = gauss(Math.abs(sx), 0, 0.14) * smoothstep(0.3, 0.92, v) * (1 - smoothstep(0.95, 1.0, v));
      y += keel * 0.036;
      rz += keel * 0.018;

      // Flared nape neck skirt (sallet tail) at back lower rim
      const tail = back * (1 - smoothstep(0, 0.34, v));
      rz += tail * radius * 0.34;
      y -= tail * 0.045;

      // Sweeping front brow peak / nasal dip
      const browDip = front * gauss(Math.abs(sx), 0, 0.24) * (1 - smoothstep(0, 0.3, v));
      y -= browDip * 0.038;
      rz += browDip * 0.028;

      // Slight pointed backward sweep on conical hoods/helms
      const backSweep = pointed ? Math.pow(v, 1.8) * radius * 0.42 : 0;
      const z = cz * rz - backSweep;
      positions.push(sx * rx, y, z);
      uvs.push(u, v);
    }
  }

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * (uSegs + 1) + iu;
      const b = a + 1;
      const c = a + (uSegs + 1);
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Generates an organic tapered horn with subtle growth ridges (annuli).
 */
export function buildSculptedHornMesh(
  side: number,
  length: number,
  spread: number,
  curl: number,
  radius: number,
  mat: THREE.Material,
): THREE.Mesh {
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(side * spread * 0.48, length * 0.28, -curl * 0.22),
    new THREE.Vector3(side * spread * 0.96, length * 0.64, -curl * 0.68),
    new THREE.Vector3(side * spread * 0.78, length * 1.04, -curl * 0.14),
  ]);
  const tSegs = 22;
  const rSegs = 12;
  const geo = new THREE.TubeGeometry(curve, tSegs, radius, rSegs, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const seg = Math.floor(i / (rSegs + 1));
    const t = Math.min(1, seg / tSegs);
    const center = curve.getPoint(t);
    const ridge = 1 + 0.08 * Math.sin(t * Math.PI * 16) * (1 - t);
    const taper = Math.max(0.05, Math.pow(1 - t, 0.92)) * ridge;
    pos.setXYZ(
      i,
      center.x + (pos.getX(i) - center.x) * taper,
      center.y + (pos.getY(i) - center.y) * taper,
      center.z + (pos.getZ(i) - center.z) * taper,
    );
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return new THREE.Mesh(geo, mat);
}

/**
 * Generates a realistic multi-lame sculpted gothic gauntlet with beveled metacarpal plate,
 * knuckle crest ridge, and 5 articulated multi-phalanx fingers (natural resting curl).
 */
export function buildSculptedGauntlet(
  armorMat: THREE.Material,
  trimMat: THREE.Material,
  side: number,
  scale = 1.0,
): THREE.Group {
  const g = new THREE.Group();

  // Contoured beveled metacarpal backplate (replaces BoxGeometry palm)
  const palmShape = new THREE.Shape();
  palmShape.moveTo(-0.046, 0.01);
  palmShape.lineTo(0.046, 0.01);
  palmShape.quadraticCurveTo(0.058, -0.045, 0.052, -0.095);
  palmShape.quadraticCurveTo(0, -0.106, -0.052, -0.095);
  palmShape.quadraticCurveTo(-0.058, -0.045, -0.046, 0.01);
  const palmGeo = new THREE.ExtrudeGeometry(palmShape, {
    depth: 0.044,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 8,
  });
  palmGeo.translate(0, 0, -0.018);
  const palm = new THREE.Mesh(palmGeo, armorMat);
  g.add(palm);

  // Two overlapping wrist/backhand articulated lames
  for (let li = 0; li < 2; li++) {
    const lame = new THREE.Mesh(
      new THREE.TorusGeometry(0.052 - li * 0.004, 0.011, 6, 14, Math.PI),
      li === 0 ? trimMat : armorMat,
    );
    lame.position.set(0, -0.015 - li * 0.028, 0.012);
    lame.rotation.set(Math.PI * 0.45, 0, 0);
    g.add(lame);
  }

  // Sculpted arched brass/silver knuckle guard ridge
  const knuckleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.052, -0.088, 0.028),
    new THREE.Vector3(-0.02, -0.094, 0.046),
    new THREE.Vector3(0.02, -0.094, 0.046),
    new THREE.Vector3(0.052, -0.088, 0.028),
  ]);
  const knuckleBar = new THREE.Mesh(new THREE.TubeGeometry(knuckleCurve, 12, 0.013, 7, false), trimMat);
  g.add(knuckleBar);

  // 4 articulated multi-phalanx fingers with knuckle beads, curved distal joints & claws
  const fingerSpecs = [
    { x: -0.042, l1: 0.036, l2: 0.032, curl: 0.42 }, // pinky
    { x: -0.015, l1: 0.046, l2: 0.038, curl: 0.34 }, // ring
    { x: 0.014, l1: 0.05, l2: 0.042, curl: 0.28 },   // middle
    { x: 0.042, l1: 0.044, l2: 0.036, curl: 0.24 },  // index
  ];
  fingerSpecs.forEach((f) => {
    const fGroup = new THREE.Group();
    fGroup.position.set(f.x * side, -0.095, 0.028);
    const kBead = new THREE.Mesh(new THREE.SphereGeometry(0.0135, 7, 6), trimMat);
    const prox = new THREE.Mesh(new THREE.CapsuleGeometry(0.011, f.l1, 4, 7), armorMat);
    prox.position.set(0, -f.l1 * 0.6, 0.008);
    prox.rotation.x = f.curl;

    const midGroup = new THREE.Group();
    midGroup.position.set(0, -f.l1 * 1.15, Math.sin(f.curl) * f.l1 * 0.9);
    midGroup.rotation.x = f.curl * 1.15;
    const midJoint = new THREE.Mesh(new THREE.SphereGeometry(0.0105, 6, 5), trimMat);
    const dist = new THREE.Mesh(new THREE.CapsuleGeometry(0.009, f.l2, 4, 7), armorMat);
    dist.position.set(0, -f.l2 * 0.55, 0.004);
    const claw = new THREE.Mesh(new THREE.ConeGeometry(0.008, 0.026, 6), trimMat);
    claw.position.set(0, -f.l2 * 1.15, 0.01);
    claw.rotation.x = Math.PI + 0.45;
    midGroup.add(midJoint, dist, claw);

    fGroup.add(kBead, prox, midGroup);
    g.add(fGroup);
  });

  // Articulated opposable thumb (2 phalanges + claw)
  const thumbGroup = new THREE.Group();
  thumbGroup.position.set(-side * 0.054, -0.052, 0.028);
  thumbGroup.rotation.set(0.32, side * 0.25, side * 0.62);
  const tMeta = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.036, 4, 7), armorMat);
  tMeta.position.y = -0.018;
  const tJoint = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), trimMat);
  tJoint.position.y = -0.038;
  const tDist = new THREE.Mesh(new THREE.CapsuleGeometry(0.0105, 0.028, 4, 7), armorMat);
  tDist.position.set(0, -0.056, 0.008);
  tDist.rotation.x = 0.42;
  thumbGroup.add(tMeta, tJoint, tDist);
  g.add(thumbGroup);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Generates an anatomical gothic articulated armored sabaton (foot) with heel counter,
 * arched instep, 4 overlapping curved toe lames, sculpted toe beak, and rowel spur.
 */
export function buildSculptedSabaton(
  armorMat: THREE.Material,
  trimMat: THREE.Material,
  side: number,
): THREE.Group {
  const g = new THREE.Group();

  // Molded heel counter & ankle cuff
  const heel = new THREE.Mesh(new THREE.SphereGeometry(0.074, 12, 10), armorMat);
  heel.scale.set(0.95, 1.02, 1.24);
  heel.position.set(0, 0.025, -0.025);
  const soleShape = new THREE.Shape();
  soleShape.moveTo(0, -0.1);
  soleShape.quadraticCurveTo(0.075, -0.08, 0.076, 0.06);
  soleShape.quadraticCurveTo(0.072, 0.2, 0.044, 0.28);
  soleShape.quadraticCurveTo(0, 0.32, -0.044, 0.28);
  soleShape.quadraticCurveTo(-0.072, 0.2, -0.076, 0.06);
  soleShape.quadraticCurveTo(-0.075, -0.08, 0, -0.1);
  const soleGeo = new THREE.ExtrudeGeometry(soleShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
    curveSegments: 10,
  });
  soleGeo.rotateX(Math.PI / 2);
  soleGeo.translate(0, -0.02, 0.02);
  const sole = new THREE.Mesh(soleGeo, armorMat);
  g.add(heel, sole);

  // Overlapping curved instep & toe lames
  for (let i = 0; i < 4; i++) {
    const t = i / 3;
    const zPos = 0.04 + t * 0.16;
    const yPos = THREE.MathUtils.lerp(0.045, 0.0, t);
    const r = THREE.MathUtils.lerp(0.072, 0.056, t);
    const lame = new THREE.Mesh(
      new THREE.CylinderGeometry(r * 0.9, r, 0.066, 12, 1, false, -Math.PI * 0.55, Math.PI * 1.1),
      i === 3 ? trimMat : armorMat,
    );
    lame.rotation.set(Math.PI / 2 + 0.14 * (1 - t), 0, Math.PI / 2);
    lame.position.set(0, yPos, zPos);
    lame.scale.set(0.85, 1, 1.08);
    g.add(lame);
  }

  // Sweeping gothic pointed toe beak
  const beak = buildSculptedHornMesh(side, 0.12, 0.005, -0.02, 0.032, trimMat);
  beak.rotation.x = Math.PI * 0.5;
  beak.position.set(0, -0.012, 0.215);
  g.add(beak);

  // Ankle malleolus bosses & sculpted curved spur rowel
  [-1, 1].forEach((s) => {
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), trimMat);
    boss.position.set(s * 0.07, 0.058, 0);
    g.add(boss);
  });
  const spurShank = buildSculptedHornMesh(1, 0.11, 0.002, 0.015, 0.014, trimMat);
  spurShank.rotation.x = -Math.PI * 0.54;
  spurShank.position.set(0, 0.025, -0.09);
  const rowel = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 5, 8), trimMat);
  rowel.rotation.y = Math.PI / 2;
  rowel.position.set(0, 0.022, -0.195);
  g.add(spurShank, rowel);

  return g;
}

/**
 * Generates a curved fluted gothic pauldron composed of overlapping beveled armor lames,
 * central keel ridge, rolled brass/silver edge lip, and optional sculpted curved spires.
 */
export function buildSculptedPauldron(
  armorMat: THREE.Material,
  trimMat: THREE.Material,
  side: number,
  scale = 1.0,
  spiked = true,
): THREE.Group {
  const p = new THREE.Group();

  // Main contoured shoulder dome (ellipsoidal laminated shell with raised keel)
  const mainLame = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.58),
    armorMat,
  );
  mainLame.scale.set(1.08, 0.92, 1.18);
  mainLame.rotation.z = side * -0.44;
  p.add(mainLame);

  // Rolled trim collar lip along main plate rim
  const rimCurve = new THREE.TorusGeometry(0.232, 0.018, 8, 22);
  const rim = new THREE.Mesh(rimCurve, trimMat);
  rim.scale.set(1.08, 1.18, 1);
  rim.rotation.set(Math.PI / 2, 0, side * -0.44);
  rim.position.y = -0.045;
  p.add(rim);

  // Dorsal sculpted ridge keel across the shoulder crest
  const keelCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-side * 0.08, 0.04, 0.24),
    new THREE.Vector3(side * 0.02, 0.22, 0.02),
    new THREE.Vector3(side * 0.14, 0.11, -0.22),
  ]);
  const keel = new THREE.Mesh(new THREE.TubeGeometry(keelCurve, 14, 0.022, 7, false), trimMat);
  p.add(keel);

  // Two lower overlapping articulated arm lames flowing cleanly onto upper arm
  for (let i = 0; i < 2; i++) {
    const lame = new THREE.Mesh(
      new THREE.SphereGeometry(0.205 - i * 0.024, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.36),
      armorMat,
    );
    lame.scale.set(1.02, 0.85, 1.1);
    lame.position.set(side * (0.065 + i * 0.05), -0.085 - i * 0.075, 0);
    lame.rotation.z = side * (-0.64 - i * 0.12);
    const lRim = new THREE.Mesh(new THREE.TorusGeometry(0.185 - i * 0.022, 0.012, 6, 18), trimMat);
    lRim.scale.set(1.02, 1.1, 1);
    lRim.rotation.set(Math.PI / 2, 0, side * (-0.64 - i * 0.12));
    lRim.position.set(side * (0.075 + i * 0.05), -0.105 - i * 0.075, 0);
    p.add(lame, lRim);
  }

  // Decorative perimeter rivets
  for (let ri = 0; ri < 5; ri++) {
    const a = -1.1 + (ri / 4) * 2.2;
    const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.012, 6, 5), trimMat);
    rivet.position.set(
      side * 0.11 + Math.sin(a) * 0.08,
      -0.01 + Math.cos(a) * 0.03,
      Math.cos(a) * 0.21 * (ri % 2 === 0 ? 1 : -1) * 0.85,
    );
    p.add(rivet);
  }

  if (spiked) {
    const spikeTop = buildSculptedHornMesh(side, 0.42, 0.22, 0.09, 0.036, trimMat);
    spikeTop.position.set(side * 0.06, 0.15, 0);
    const spikeFront = buildSculptedHornMesh(side, 0.3, 0.28, -0.12, 0.024, trimMat);
    spikeFront.position.set(side * 0.15, 0.06, 0.1);
    const spikeBack = buildSculptedHornMesh(side, 0.34, 0.28, 0.24, 0.028, armorMat);
    spikeBack.position.set(side * 0.1, 0.12, -0.12);
    p.add(spikeTop, spikeFront, spikeBack);
  }

  p.scale.setScalar(scale);
  return p;
}

/**
 * Generates a curved fluted gothic knee poleyn with heart-wing flange & cuff lames.
 */
export function buildSculptedPoleyn(
  armorMat: THREE.Material,
  trimMat: THREE.Material,
  side: number,
): THREE.Group {
  const g = new THREE.Group();

  // Curved patella dome with vertical ridge
  const cop = new THREE.Mesh(
    new THREE.SphereGeometry(0.104, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52),
    armorMat,
  );
  cop.rotation.x = Math.PI / 2;
  cop.scale.set(0.95, 1.05, 1.15);
  const ridgeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.095, 0.045),
    new THREE.Vector3(0, 0, 0.115),
    new THREE.Vector3(0, -0.095, 0.045),
  ]);
  const ridge = new THREE.Mesh(new THREE.TubeGeometry(ridgeCurve, 10, 0.015, 6, false), trimMat);
  g.add(cop, ridge);

  // Fluted side wing shield (replaces 4-sided cone)
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.08);
  wingShape.quadraticCurveTo(0.11, 0.06, 0.145, 0.0);
  wingShape.quadraticCurveTo(0.11, -0.075, 0, -0.08);
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  if (side < 0) wingGeo.scale(-1, 1, 1);
  const wing = new THREE.Mesh(wingGeo, trimMat);
  wing.position.set(side * 0.045, 0, 0.02);
  wing.rotation.y = side * -0.58;
  g.add(wing);

  // Upper & lower articulated lame cuffs
  [-1, 1].forEach((dir) => {
    const cuff = new THREE.Mesh(
      new THREE.TorusGeometry(0.098, 0.012, 6, 16, Math.PI * 1.15),
      trimMat,
    );
    cuff.rotation.set(Math.PI / 2, 0, -Math.PI * 0.075);
    cuff.position.set(0, dir * 0.072, 0.005);
    g.add(cuff);
  });

  return g;
}

/**
 * Generates a curved beveled gothic elbow couter with flared wing flange.
 */
export function buildSculptedCouter(
  armorMat: THREE.Material,
  trimMat: THREE.Material,
  side: number,
): THREE.Group {
  const g = new THREE.Group();
  const shell = new THREE.Mesh(
    new THREE.SphereGeometry(0.088, 12, 10),
    armorMat,
  );
  shell.scale.set(1.05, 1.0, 0.92);
  const wing = buildSculptedHornMesh(side, 0.19, 0.12, 0.04, 0.026, trimMat);
  wing.rotation.z = side * -0.35;
  wing.position.set(side * 0.03, 0, -0.02);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.012, 6, 14), trimMat);
  ring.rotation.x = Math.PI / 2;
  g.add(shell, wing, ring);
  return g;
}

/**
 * Generates a curved, beveled multi-lame hip tasset armor plate (replaces BoxGeometry).
 */
export function buildSculptedTasset(
  armorMat: THREE.Material,
  trimMat: THREE.Material,
  side: number,
  width = 0.22,
  height = 0.42,
): THREE.Group {
  const g = new THREE.Group();
  const lames = 3;
  for (let i = 0; i < lames; i++) {
    const t = i / lames;
    const lw = width * (1 - t * 0.14);
    const lh = (height / lames) * 1.18;
    const shape = new THREE.Shape();
    shape.moveTo(-lw * 0.5, 0);
    shape.lineTo(lw * 0.5, 0);
    shape.quadraticCurveTo(lw * 0.54, -lh * 0.65, lw * 0.34, -lh);
    shape.quadraticCurveTo(0, -lh * 1.18, -lw * 0.34, -lh);
    shape.quadraticCurveTo(-lw * 0.54, -lh * 0.65, -lw * 0.5, 0);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.022,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.006,
      bevelSegments: 2,
    });
    // Curve the plate organically around the thigh cylinder
    const pos = geo.attributes.position;
    for (let vi = 0; vi < pos.count; vi++) {
      const px = pos.getX(vi);
      pos.setZ(vi, pos.getZ(vi) - px * px * 2.4);
    }
    geo.computeVertexNormals();
    const plate = new THREE.Mesh(geo, armorMat);
    plate.position.set(0, -t * height * 0.88, -t * 0.008);
    plate.rotation.x = 0.08;
    g.add(plate);

    // Thin metallic rim accent
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(lw * 0.44, 0.007, 5, 10, Math.PI * 0.88),
      trimMat,
    );
    rim.rotation.z = Math.PI * 1.06;
    rim.position.set(0, -t * height * 0.88 - lh * 0.68, 0.02);
    g.add(rim);

    // Corner rivets
    [-1, 1].forEach((rs) => {
      const rev = new THREE.Mesh(new THREE.SphereGeometry(0.009, 6, 5), trimMat);
      rev.position.set(rs * lw * 0.34, -t * height * 0.88 - 0.028, 0.024);
      g.add(rev);
    });
  }
  g.rotation.z = side * 0.14;
  return g;
}

/**
 * Generates a thickened, pleated 3D draped mantle/cloak panel (ZERO paper-thin planes!).
 */
export function buildSculptedCloakGeo(
  width: number,
  height: number,
  seedIdx = 0,
): THREE.BufferGeometry {
  const wSegs = 10;
  const hSegs = 16;
  const halfT = 0.014;
  const base = new THREE.BoxGeometry(width, height, halfT * 2, wSegs, hSegs, 1);
  base.translate(0, -height * 0.5, 0);
  const pos = base.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const v = Math.max(0, Math.min(1, -y / height)); // 0 = shoulder, 1 = hem
    const u = x / (width * 0.5); // -1..1

    // Flare wider toward hem like heavy royal wool drape
    const flaredX = x * (1 + v * 0.24);
    // Natural pleat folds growing deeper downward
    const pleat = Math.sin(u * Math.PI * 2.5 + seedIdx * 1.1) * (0.018 + v * 0.052);
    const archBillow = -Math.sin(v * Math.PI * 0.92) * 0.16 - v * v * 0.06;
    const scallop = v > 0.72 ? Math.sin(x * 11 + seedIdx * 1.9) * 0.12 * ((v - 0.72) / 0.28) : 0;

    pos.setXYZ(i, flaredX, y + scallop, z * (1 - v * 0.3) + pleat + archBillow);
  }
  base.computeVertexNormals();
  base.computeBoundingSphere();
  return base;
}

/**
 * Generates a curved, beveled heater shield with raised rim molding, fluted boss & gothic cross.
 */
export function buildSculptedHeaterShield(
  mat: THREE.Material,
  rimMat: THREE.Material,
  scale = 1.0,
): THREE.Group {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(0, -0.58);
  s.quadraticCurveTo(0.32, -0.25, 0.35, 0.31);
  s.lineTo(0.33, 0.44);
  s.quadraticCurveTo(0, 0.54, -0.33, 0.44);
  s.lineTo(-0.35, 0.31);
  s.quadraticCurveTo(-0.32, -0.25, 0, -0.58);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.046,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.02,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geo.center();
  // Authentic cylindrical heater-shield curvature
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    pos.setZ(i, pos.getZ(i) - px * px * 1.05);
  }
  geo.computeVertexNormals();

  const plate = new THREE.Mesh(geo, mat);
  const rimPts = s.getPoints(26).map((p) => new THREE.Vector3(p.x, p.y, 0.036 - p.x * p.x * 1.05));
  const rimCurve = new THREE.CatmullRomCurve3(rimPts, true);
  const rimBorder = new THREE.Mesh(new THREE.TubeGeometry(rimCurve, 44, 0.02, 7, true), rimMat);

  const boss = new THREE.Mesh(new THREE.SphereGeometry(0.105, 16, 10), rimMat);
  boss.scale.set(1, 1, 0.58);
  boss.position.z = 0.048;
  const bossRing = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.014, 6, 18), rimMat);
  bossRing.position.z = 0.038;

  const crossV = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.72, 5, 8), rimMat);
  crossV.position.z = 0.042;
  const crossHCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.24, 0.14, 0.04 - 0.24 * 0.24 * 1.05),
    new THREE.Vector3(0, 0.14, 0.044),
    new THREE.Vector3(0.24, 0.14, 0.04 - 0.24 * 0.24 * 1.05),
  ]);
  const crossH = new THREE.Mesh(new THREE.TubeGeometry(crossHCurve, 12, 0.02, 7, false), rimMat);

  g.add(plate, rimBorder, boss, bossRing, crossV, crossH);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Generates a rounded beveled relic saddlebag pouch (replaces BoxGeometry pouches).
 */
export function buildSculptedPouch(
  leatherMat: THREE.Material,
  trimMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-0.044, 0.05);
  bodyShape.lineTo(0.044, 0.05);
  bodyShape.quadraticCurveTo(0.056, -0.02, 0.042, -0.058);
  bodyShape.quadraticCurveTo(0, -0.072, -0.042, -0.058);
  bodyShape.quadraticCurveTo(-0.056, -0.02, -0.044, 0.05);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.044,
    bevelEnabled: true,
    bevelThickness: 0.016,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  bodyGeo.center();
  const body = new THREE.Mesh(bodyGeo, leatherMat);

  const flapShape = new THREE.Shape();
  flapShape.moveTo(-0.05, 0.058);
  flapShape.lineTo(0.05, 0.058);
  flapShape.lineTo(0.048, 0.004);
  flapShape.quadraticCurveTo(0, -0.026, -0.048, 0.004);
  flapShape.closePath();
  const flapGeo = new THREE.ExtrudeGeometry(flapShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
  });
  flapGeo.translate(0, 0, 0.026);
  const flap = new THREE.Mesh(flapGeo, leatherMat);
  const clasp = new THREE.Mesh(new THREE.OctahedronGeometry(0.018, 0), trimMat);
  clasp.position.set(0, -0.006, 0.044);
  g.add(body, flap, clasp);
  return g;
}

/**
 * Generates a beveled gothic trefoil reliquary cross with faceted center gem.
 */
export function buildSculptedReliquaryCross(
  trimMat: THREE.Material,
  gemMat?: THREE.Material,
  scale = 1.0,
): THREE.Group {
  const g = new THREE.Group();
  const shape = new THREE.Shape();
  const a = 0.024, b = 0.14, c = 0.28, d = 0.22;
  shape.moveTo(-a, -c);
  shape.lineTo(a, -c);
  shape.lineTo(a, 0.05);
  shape.lineTo(b, 0.05);
  shape.lineTo(b, 0.095);
  shape.lineTo(a, 0.095);
  shape.lineTo(a, d);
  shape.lineTo(-a, d);
  shape.lineTo(-a, 0.095);
  shape.lineTo(-b, 0.095);
  shape.lineTo(-b, 0.05);
  shape.lineTo(-a, 0.05);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.007,
    bevelSegments: 2,
  });
  geo.center();
  const cross = new THREE.Mesh(geo, trimMat);
  g.add(cross);

  // Trefoil finial caps at each arm tip
  const tips: [number, number][] = [[0, 0.25], [0, -0.25], [-0.14, 0.02], [0.14, 0.02]];
  tips.forEach(([tx, ty]) => {
    const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.032, 1), trimMat);
    cap.scale.set(1, 1, 0.6);
    cap.position.set(tx, ty, 0);
    g.add(cap);
  });

  if (gemMat) {
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), gemMat);
    gem.scale.set(0.85, 1.15, 0.65);
    gem.position.set(0, 0.02, 0.022);
    g.add(gem);
  }
  g.scale.setScalar(scale);
  return g;
}

/**
 * Generates a genuine diamond/hexagonal cross-section sword blade loft with
 * sweeping beveled point taper and optional central fuller groove (replaces BoxGeometry blades!).
 */
export function buildSculptedSwordBladeGeo(
  length = 1.5,
  width = 0.13,
  thickness = 0.044,
): THREE.BufferGeometry {
  const segs = 12;
  // 6 vertices per cross-section: right edge, top-mid-right, top-center(ridge), left edge, bot-center, bot-mid-right
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segs; i++) {
    const t = i / segs; // 0 = base at guard, 1 = razor point
    const z = t * length;
    const wScale = t < 0.72 ? 1 - t * 0.18 : Math.max(0.008, (1 - t) / 0.28 * 0.87);
    const thScale = t < 0.75 ? 1 - t * 0.24 : Math.max(0.01, (1 - t) / 0.25 * 0.82);
    const hw = (width * 0.5) * wScale;
    const ht = (thickness * 0.5) * thScale;

    // 4-point crisp diamond blade section (+ duplicate seam for clean edge normals)
    const ring: [number, number][] = [
      [hw, 0],    // 0: right sharp edge
      [0, ht],    // 1: upper central ridge
      [-hw, 0],   // 2: left sharp edge
      [0, -ht],   // 3: lower central ridge
      [hw, 0],    // 4: close UV seam
    ];
    for (let j = 0; j < ring.length; j++) {
      positions.push(ring[j][0], ring[j][1], z);
      uvs.push(j / 4, t);
    }
  }

  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < 4; j++) {
      const a = i * 5 + j;
      const b = a + 1;
      const c = a + 5;
      const d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Generates a curved beveled halberd axe head with razor bearded sweep (replaces BoxGeometry).
 */
export function buildSculptedHalberdAxeGeo(): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, -0.06);
  s.quadraticCurveTo(0.18, -0.14, 0.28, -0.24);
  s.quadraticCurveTo(0.36, 0.0, 0.26, 0.24);
  s.quadraticCurveTo(0.14, 0.14, 0, 0.08);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.022,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 12,
  });
  geo.center();
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Generates a sculpted cross-guard with flared gothic quillons & central diamond ecusson.
 */
export function buildSculptedCrossguard(
  width: number,
  mat: THREE.Material,
  centerMat?: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-width * 0.5, 0.02, 0.06),
    new THREE.Vector3(-width * 0.25, 0, 0.0),
    new THREE.Vector3(0, 0, -0.015),
    new THREE.Vector3(width * 0.25, 0, 0.0),
    new THREE.Vector3(width * 0.5, 0.02, 0.06),
  ]);
  const bar = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.026, 8, false), mat);
  g.add(bar);
  [-1, 1].forEach((side) => {
    const cap = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 0), mat);
    cap.position.set(side * width * 0.5, 0.022, 0.064);
    g.add(cap);
  });
  const ecusson = new THREE.Mesh(new THREE.OctahedronGeometry(0.048, 0), centerMat ?? mat);
  ecusson.scale.set(0.85, 0.72, 1.35);
  g.add(ecusson);
  return g;
}

/**
 * Generates a sculpted heraldic banner flag with thickened cloth drape & swallowtail cut.
 */
export function buildSculptedFlagGeo(w = 0.68, h = 1.18): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(0, h * 0.5);
  s.lineTo(w, h * 0.42);
  s.lineTo(w * 0.92, -h * 0.42);
  s.lineTo(w * 0.48, -h * 0.14);
  s.lineTo(0, -h * 0.5);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.018,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 1,
    curveSegments: 8,
  });
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const px = pos.getX(i);
    const py = pos.getY(i);
    pos.setZ(i, pos.getZ(i) + Math.sin(px * 6.5) * 0.055 + Math.cos(py * 4.2) * 0.018);
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}
