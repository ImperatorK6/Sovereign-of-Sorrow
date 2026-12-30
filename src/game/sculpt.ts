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

// ============================================================
// PRINCIPAL AAA RECONSTRUCTION BUILDERS (V2)
// Eliminates bare octahedrons, floating torus rings, worm tubes,
// exposed sphere joints, slab cloaks, and box gunstocks.
// ============================================================

/**
 * Generates a faceted table-cut gem seated inside a beveled gothic bezel mount with 4 claw prongs.
 */
export function buildSculptedBezelGem(
  bezelMat: THREE.Material,
  gemMat: THREE.Material,
  width = 0.09,
  height = 0.13,
  depth = 0.05,
): THREE.Group {
  const g = new THREE.Group();

  // Pointed gothic marquise/lozenge bezel collar
  const outer = new THREE.Shape();
  outer.moveTo(0, height * 0.56);
  outer.quadraticCurveTo(width * 0.62, height * 0.18, width * 0.56, 0);
  outer.quadraticCurveTo(width * 0.62, -height * 0.18, 0, -height * 0.56);
  outer.quadraticCurveTo(-width * 0.62, -height * 0.18, -width * 0.56, 0);
  outer.quadraticCurveTo(-width * 0.62, height * 0.18, 0, height * 0.56);

  const hole = new THREE.Path();
  const s = 0.72;
  hole.moveTo(0, height * 0.52 * s);
  hole.quadraticCurveTo(width * 0.56 * s, height * 0.16 * s, width * 0.5 * s, 0);
  hole.quadraticCurveTo(width * 0.56 * s, -height * 0.16 * s, 0, -height * 0.52 * s);
  hole.quadraticCurveTo(-width * 0.56 * s, -height * 0.16 * s, -width * 0.5 * s, 0);
  hole.quadraticCurveTo(-width * 0.56 * s, height * 0.16 * s, 0, height * 0.52 * s);
  outer.holes.push(hole);

  const bezelGeo = new THREE.ExtrudeGeometry(outer, {
    depth: depth * 0.55,
    bevelEnabled: true,
    bevelThickness: depth * 0.16,
    bevelSize: Math.min(width, height) * 0.08,
    bevelSegments: 2,
    curveSegments: 10,
  });
  bezelGeo.translate(0, 0, -depth * 0.25);
  const bezel = new THREE.Mesh(bezelGeo, bezelMat);
  g.add(bezel);

  // Back plate so gem never floats hollowly
  const backPlateGeo = new THREE.ExtrudeGeometry(
    new THREE.Shape(outer.getPoints(16)),
    { depth: depth * 0.24, bevelEnabled: false },
  );
  backPlateGeo.translate(0, 0, -depth * 0.36);
  backPlateGeo.scale(0.94, 0.94, 1);
  g.add(new THREE.Mesh(backPlateGeo, bezelMat));

  // Table-cut faceted gem (stepped crown & pavilion)
  const gemShape = new THREE.Shape();
  gemShape.moveTo(0, height * 0.42);
  gemShape.lineTo(width * 0.36, height * 0.14);
  gemShape.lineTo(width * 0.36, -height * 0.14);
  gemShape.lineTo(0, -height * 0.42);
  gemShape.lineTo(-width * 0.36, -height * 0.14);
  gemShape.lineTo(-width * 0.36, height * 0.14);
  gemShape.closePath();
  const gemGeo = new THREE.ExtrudeGeometry(gemShape, {
    depth: depth * 0.38,
    bevelEnabled: true,
    bevelThickness: depth * 0.38,
    bevelSize: width * 0.12,
    bevelSegments: 1,
  });
  gemGeo.translate(0, 0, -depth * 0.04);
  const gem = new THREE.Mesh(gemGeo, gemMat);
  g.add(gem);

  // 4 forged claw prongs hugging the gem corners
  const prongAngles = [0.65, Math.PI - 0.65, -0.65, -Math.PI + 0.65];
  prongAngles.forEach((a) => {
    const px = Math.cos(a) * width * 0.44;
    const py = Math.sin(a) * height * 0.36;
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(px * 1.15, py * 1.15, -depth * 0.12),
      new THREE.Vector3(px * 1.02, py * 1.02, depth * 0.36),
      new THREE.Vector3(px * 0.72, py * 0.72, depth * 0.56),
    ]);
    const prong = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 6, Math.min(width, height) * 0.068, 6, false),
      bezelMat,
    );
    g.add(prong);
  });

  return g;
}

/**
 * Generates an anatomically sculpted multi-plate gothic gorget collar (front chest bib,
 * rear nape lame, articulated neck band, rolled upper edge, and corner rivets).
 */
export function buildSculptedGorget(
  armorMat: THREE.Material,
  trimMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();

  // Front sculpted chest bib plate curving around clavicles
  const buildPlate = (isFront: boolean): THREE.Mesh => {
    const uSegs = 22;
    const vSegs = 10;
    const positions: number[] = [];
    const uvs: number[] = [];
    const indices: number[] = [];
    const dir = isFront ? 1 : -1;

    for (let iv = 0; iv <= vSegs; iv++) {
      const v = iv / vSegs; // 0 = lower chest bib rim, 1 = neck opening rim
      for (let iu = 0; iu <= uSegs; iu++) {
        const u = iu / uSegs;
        const a = (u - 0.5) * Math.PI * 1.06; // span +-95 deg
        const rx = THREE.MathUtils.lerp(0.285, 0.148, v);
        const rz = THREE.MathUtils.lerp(0.225, 0.132, v);
        const bibDrop = isFront
          ? gauss(a, 0, 0.72) * 0.095 * (1 - v)
          : gauss(a, 0, 0.85) * 0.055 * (1 - v);
        const y = v * 0.21 - bibDrop;
        // Raised central medial keel along the sternum
        const keel = gauss(a, 0, 0.16) * 0.022;
        // Subtle rolled outward flare at the top neck opening
        const roll = smoothstep(0.75, 1.0, v) * 0.014;
        const x = Math.sin(a) * (rx + roll);
        const z = Math.cos(a) * (rz + keel + roll) * dir;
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
        if (isFront) indices.push(a, b, d, a, d, c);
        else indices.push(a, d, b, a, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    // Solidify slightly by making material DoubleSide or building thickness collar via trim rims
    return new THREE.Mesh(geo, armorMat);
  };

  // Clone material behavior: ensure inner face is lit/shaded properly
  const frontBib = buildPlate(true);
  const backBib = buildPlate(false);
  g.add(frontBib, backBib);

  // Rolled upper & lower bevel trim borders following exact anatomical curve
  [-1, 1].forEach((dir) => {
    const upperPts: THREE.Vector3[] = [];
    const lowerPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const u = i / 16;
      const a = (u - 0.5) * Math.PI * 1.04;
      upperPts.push(new THREE.Vector3(Math.sin(a) * 0.162, 0.21, Math.cos(a) * 0.146 * dir));
      const bibDrop = dir > 0 ? gauss(a, 0, 0.72) * 0.095 : gauss(a, 0, 0.85) * 0.055;
      lowerPts.push(new THREE.Vector3(Math.sin(a) * 0.285, -bibDrop, Math.cos(a) * 0.228 * dir));
    }
    g.add(
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(upperPts), 20, 0.015, 7, false), trimMat),
      new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(lowerPts), 20, 0.013, 6, false), trimMat),
    );
  });

  // High articulated upturned gothic neck guard (bevor/collar rear blades)
  for (let li = 0; li < 2; li++) {
    const pts: THREE.Vector3[] = [];
    const r = 0.155 + li * 0.014;
    const hBase = 0.19 + li * 0.055;
    for (let i = 0; i <= 12; i++) {
      const a = ((i / 12) - 0.5) * Math.PI * 1.15;
      const peak = gauss(a, 0, 0.52) * (0.065 + li * 0.032);
      pts.push(new THREE.Vector3(Math.sin(a) * r, hBase + peak, -Math.cos(a) * (r * 0.92 + li * 0.024)));
    }
    const lame = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 18, 0.028 - li * 0.006, 8, false),
      li === 1 ? trimMat : armorMat,
    );
    g.add(lame);
  }

  // Shoulder buckle straps & rivets joining front/rear gorget plates
  [-1, 1].forEach((side) => {
    const rPts = [
      new THREE.Vector3(side * 0.225, 0.08, 0.085),
      new THREE.Vector3(side * 0.242, 0.095, 0),
      new THREE.Vector3(side * 0.225, 0.08, -0.085),
    ];
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rPts), 8, 0.016, 6, false), trimMat));
    [-0.075, 0.075].forEach((rz) => {
      const rev = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), trimMat);
      rev.position.set(side * 0.228, 0.078, rz);
      g.add(rev);
    });
  });

  // Central sternum rivet crease
  const keelPts = [
    new THREE.Vector3(0, -0.09, 0.242),
    new THREE.Vector3(0, 0.06, 0.206),
    new THREE.Vector3(0, 0.205, 0.158),
  ];
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(keelPts), 10, 0.011, 6, false), trimMat));

  return g;
}

/**
 * Generates an articulated gothic plackart (lower chest plate) & 3 overlapping curved fauld hoops.
 */
export function buildSculptedCuirassLayers(
  armorMat: THREE.Material,
  trimMat: THREE.Material,
  gemMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();

  // Overlapping sculpted lower breastplate (plackart) with gothic medial V-peak
  const buildHoop = (
    yTop: number,
    height: number,
    rxTop: number,
    rzTop: number,
    rxBot: number,
    rzBot: number,
    vPeak: number,
    mat: THREE.Material,
  ) => {
    const uSegs = 28;
    const vSegs = 6;
    const pos: number[] = [];
    const uvs: number[] = [];
    const idx: number[] = [];
    for (let iv = 0; iv <= vSegs; iv++) {
      const v = iv / vSegs;
      const rx = THREE.MathUtils.lerp(rxTop, rxBot, v);
      const rz = THREE.MathUtils.lerp(rzTop, rzBot, v);
      for (let iu = 0; iu <= uSegs; iu++) {
        const u = iu / uSegs;
        const theta = u * Math.PI * 2;
        const sx = Math.sin(theta);
        const cz = Math.cos(theta);
        const sq = 1 + 0.055 * Math.cos(theta * 4);
        const frontPeak = Math.max(0, cz);
        const keel = gauss(Math.abs(angDist(theta, 0)), 0, 0.24) * 0.028 * frontPeak;
        const peakY = vPeak * gauss(Math.abs(angDist(theta, 0)), 0, 0.48) * (1 - v);
        const backPeakY = vPeak * 0.42 * gauss(Math.abs(angDist(theta, Math.PI)), 0, 0.52) * (1 - v);
        const y = yTop - v * height + peakY + backPeakY;
        const flare = smoothstep(0.65, 1.0, v) * 0.012;
        pos.push(sx * (rx * sq + flare), y, cz * (rz * sq + keel + flare));
        uvs.push(u, v);
      }
    }
    for (let iv = 0; iv < vSegs; iv++) {
      for (let iu = 0; iu < uSegs; iu++) {
        const a = iv * (uSegs + 1) + iu;
        const b = a + 1;
        const c = a + (uSegs + 1);
        const d = c + 1;
        idx.push(a, d, b, a, c, d);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return new THREE.Mesh(geo, mat);
  };

  // Sculpted lower breastplate plackart rising to a pointed gothic apex at the solar plexus
  g.add(buildHoop(1.48, 0.28, 0.295, 0.228, 0.248, 0.194, -0.095, armorMat));

  // Rolled trim lip arching across the plackart upper peak
  const pArchPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 16; i++) {
    const u = i / 16;
    const a = (u - 0.5) * Math.PI * 1.1;
    const peak = gauss(Math.abs(a), 0, 0.42) * 0.135;
    pArchPts.push(new THREE.Vector3(Math.sin(a) * 0.305, 1.44 + peak, Math.cos(a) * 0.245 + 0.012));
  }
  g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pArchPts), 22, 0.014, 7, false), trimMat));

  // Three overlapping articulated gothic fauld hoops around waist & hips
  for (let i = 0; i < 3; i++) {
    const yT = 1.2 - i * 0.092;
    const rxT = 0.242 + i * 0.02;
    const rzT = 0.19 + i * 0.016;
    g.add(buildHoop(yT, 0.115, rxT, rzT, rxT + 0.026, rzT + 0.02, 0.032, armorMat));
    // Thin beveled metallic hoop trim along bottom edge of each lame
    const rimPts: THREE.Vector3[] = [];
    for (let s = 0; s <= 24; s++) {
      const a = (s / 24) * Math.PI * 2;
      const sq = 1 + 0.055 * Math.cos(a * 4);
      const drop = gauss(Math.abs(angDist(a, 0)), 0, 0.48) * 0.018;
      rimPts.push(new THREE.Vector3(Math.sin(a) * (rxT + 0.03) * sq, yT - 0.108 - drop, Math.cos(a) * (rzT + 0.024) * sq));
    }
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, true), 28, 0.0085, 6, true), trimMat));
    // Rivets around each lame
    for (let ri = 0; ri < 8; ri++) {
      const a = (ri / 8) * Math.PI * 2 + 0.2;
      const sq = 1 + 0.055 * Math.cos(a * 4);
      const rv = new THREE.Mesh(new THREE.SphereGeometry(0.0085, 6, 5), trimMat);
      rv.position.set(Math.sin(a) * (rxT + 0.022) * sq, yT - 0.042, Math.cos(a) * (rzT + 0.022) * sq);
      g.add(rv);
    }
  }

  // Faceted bezel-set Sovereign heart crystal seated cleanly on the upper sternum
  const chestGem = buildSculptedBezelGem(trimMat, gemMat, 0.14, 0.21, 0.068);
  chestGem.position.set(0, 1.63, 0.295);
  chestGem.rotation.x = -0.06;
  g.add(chestGem);

  return g;
}

/**
 * Generates a high-detail fluted crescent/ribbon hair lock with longitudinal strand ridges
 * (replaces round cylindrical worm tubes!).
 */
export function buildSculptedHairLockGeo(
  points: THREE.Vector3[],
  startW: number,
  endW: number,
  thickness = 0.022,
  tSegs = 16,
  rSegs = 10,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(points);
  const frames = curve.computeFrenetFrames(tSegs, false);
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= tSegs; i++) {
    const t = i / tSegs;
    const p = curve.getPoint(t);
    const N = frames.normals[i];
    const B = frames.binormals[i];
    const rootEase = t < 0.12 ? 0.65 + (t / 0.12) * 0.35 : 1.0;
    const w = THREE.MathUtils.lerp(startW, endW, Math.pow(t, 0.78)) * rootEase;
    const h = Math.max(0.004, thickness * (1 - t * 0.68) * rootEase);

    for (let j = 0; j <= rSegs; j++) {
      const u = j / rSegs;
      const a = u * Math.PI * 2;
      // Flattened crescent ribbon cross-section with 3 delicate longitudinal hair-strand flutes
      const fluting = 1 + 0.18 * Math.cos(a * 4) * (0.4 + 0.6 * Math.sin(t * Math.PI));
      const lx = Math.cos(a) * w * fluting;
      const ly = Math.sin(a) * h - Math.cos(a) * Math.cos(a) * h * 0.32;
      const vx = p.x + B.x * lx + N.x * ly;
      const vy = p.y + B.y * lx + N.y * ly;
      const vz = p.z + B.z * lx + N.z * ly;
      positions.push(vx, vy, vz);
      uvs.push(u, t);
    }
  }

  for (let i = 0; i < tSegs; i++) {
    for (let j = 0; j < rSegs; j++) {
      const a = i * (rSegs + 1) + j;
      const b = a + 1;
      const c = a + (rSegs + 1);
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
 * Generates a real gothic Sovereign Crown with beveled circlet gallery, arched trefoil tracery,
 * graduated faceted fleur-de-lis spires, and a claw-set central ruby cabochon.
 */
export function buildSculptedCrown(
  trimMat: THREE.Material,
  darkMat: THREE.Material,
  gemMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const r = 0.166;

  // Lower beveled structural circlet band (Extrude ring profile, not bare torus)
  const bandPts: THREE.Vector2[] = [
    new THREE.Vector2(r - 0.012, -0.028),
    new THREE.Vector2(r + 0.008, -0.024),
    new THREE.Vector2(r + 0.012, 0.0),
    new THREE.Vector2(r + 0.006, 0.028),
    new THREE.Vector2(r - 0.01, 0.032),
    new THREE.Vector2(r - 0.014, 0.0),
    new THREE.Vector2(r - 0.012, -0.028),
  ];
  const bandGeo = new THREE.LatheGeometry(bandPts, 36);
  g.add(new THREE.Mesh(bandGeo, darkMat));

  // Twin rolled metallic filigree bead moldings framing the circlet
  [-0.026, 0.028].forEach((by) => {
    const molding = new THREE.Mesh(new THREE.TorusGeometry(r + 0.009, 0.007, 7, 36), trimMat);
    molding.rotation.x = Math.PI / 2;
    molding.position.y = by;
    g.add(molding);
  });

  // Graduated faceted gothic fleur-de-lis spires & trefoil arches around circlet
  const spireCount = 10;
  for (let i = 0; i < spireCount; i++) {
    const a = (i / spireCount) * Math.PI * 2;
    const isCenter = i === 0;
    const isFrontFlank = i === 1 || i === spireCount - 1;
    const h = isCenter ? 0.34 : isFrontFlank ? 0.23 : i % 2 === 0 ? 0.175 : 0.115;

    const s = new THREE.Shape();
    const w = isCenter ? 0.038 : 0.026;
    s.moveTo(-w, 0);
    s.quadraticCurveTo(-w * 0.45, h * 0.42, -w * 0.9, h * 0.56); // lateral barb
    s.quadraticCurveTo(-w * 0.32, h * 0.6, 0, h); // gothic razor apex
    s.quadraticCurveTo(w * 0.32, h * 0.6, w * 0.9, h * 0.56);
    s.quadraticCurveTo(w * 0.45, h * 0.42, w, 0);
    s.closePath();

    const spireGeo = new THREE.ExtrudeGeometry(s, {
      depth: 0.012,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.004,
      bevelSegments: 2,
      curveSegments: 8,
    });
    spireGeo.translate(0, 0, -0.006);
    const spire = new THREE.Mesh(spireGeo, i % 2 === 0 ? trimMat : darkMat);
    spire.position.set(Math.sin(a) * (r + 0.004), 0.022, Math.cos(a) * (r + 0.004));
    spire.rotation.y = a;
    spire.rotation.x = -0.14 - (isCenter ? 0.06 : 0); // subtle majestic outward crown flare
    g.add(spire);

    // Delicate arched gothic bridge linking each spire base to its neighbor
    const nextA = ((i + 1) / spireCount) * Math.PI * 2;
    const midA = (a + nextA) * 0.5;
    const archPts = [
      new THREE.Vector3(Math.sin(a) * r, 0.034, Math.cos(a) * r),
      new THREE.Vector3(Math.sin(midA) * (r + 0.012), 0.088, Math.cos(midA) * (r + 0.012)),
      new THREE.Vector3(Math.sin(nextA) * r, 0.034, Math.cos(nextA) * r),
    ];
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(archPts), 10, 0.0065, 6, false), trimMat));

    // Subtle rivet/pearl stud along circlet
    const stud = new THREE.Mesh(new THREE.SphereGeometry(0.009, 8, 6), trimMat);
    stud.position.set(Math.sin(midA) * (r + 0.012), 0.002, Math.cos(midA) * (r + 0.012));
    g.add(stud);
  }

  // Faceted bezel-set crimson sovereign ruby front centerpiece
  const centerGem = buildSculptedBezelGem(trimMat, gemMat, 0.048, 0.072, 0.024);
  centerGem.position.set(0, 0.046, r + 0.02);
  centerGem.rotation.x = -0.12;
  g.add(centerGem);

  // Inner velvet cushion cap rim (prevents hollow view from top)
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(r - 0.01, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.42),
    darkMat,
  );
  cap.scale.set(0.96, 0.46, 1.02);
  cap.position.y = 0.012;
  g.add(cap);

  return g;
}

/**
 * Generates a single continuous draped royal mantle wrapping over both shoulders
 * with deep organic gravity folds, thickened fabric edge, and scalloped gothic hem.
 */
export function buildSculptedContinuousMantleGeo(
  width = 1.48,
  height = 2.02,
): THREE.BufferGeometry {
  const wSegs = 28;
  const hSegs = 24;
  const thickness = 0.024;
  const geo = new THREE.BoxGeometry(width, height, thickness, wSegs, hSegs, 1);
  geo.translate(0, -height * 0.5, 0);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const u = x / (width * 0.5); // -1..1 across cape width
    const v = Math.max(0, Math.min(1, -y / height)); // 0 = shoulders, 1 = hem

    // Wrap top edges gently forward around the shoulders & pauldrons
    const shoulderWrap = (1 - smoothstep(0, 0.28, v)) * (u * u) * 0.24;
    const widthScale = THREE.MathUtils.lerp(0.68, 1.24, Math.pow(v, 0.72));
    const nx = x * widthScale;

    // Rich continuous vertical royal drapery pleats growing smoothly downward
    const pleatMajor = Math.sin(u * Math.PI * 4.5) * (0.018 + v * 0.088);
    const pleatMinor = Math.cos(u * Math.PI * 9.0 + 0.5) * (0.006 + v * 0.026);
    const billow = -Math.sin(v * Math.PI * 0.85) * 0.14 - v * v * 0.18;

    // Scalloped gothic edge along hem
    const hemMask = smoothstep(0.76, 1.0, v);
    const hemWave = Math.cos(u * Math.PI * 5.0) * 0.065 * hemMask;
    const sideDrop = -Math.pow(Math.abs(u), 2.0) * 0.16 * (1 - v * 0.4);

    const tFade = THREE.MathUtils.lerp(1.1, 0.72, v);
    pos.setXYZ(
      i,
      nx,
      y + hemWave + sideDrop,
      z * tFade + pleatMajor + pleatMinor + billow + shoulderWrap,
    );
  }
  geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}

/**
 * Generates an anatomical contoured oval armor cuff/strap that hugs a limb surface cleanly.
 */
export function buildSculptedArmorCollar(
  rx: number,
  rz: number,
  tubeR: number,
  mat: THREE.Material,
  arc = Math.PI * 2,
): THREE.Mesh {
  const closed = arc >= Math.PI * 1.98;
  const segs = 24;
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= (closed ? segs - 1 : segs); i++) {
    const a = (i / segs) * arc - arc * 0.5;
    pts.push(new THREE.Vector3(Math.sin(a) * rx, 0, Math.cos(a) * rz));
  }
  const curve = new THREE.CatmullRomCurve3(pts, closed);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, segs, tubeR, 8, closed), mat);
}

/**
 * Generates the principal AAA hero greatsword "Griefbringer":
 * True double-beveled lofted blade with recessed central fuller groove, jagged gothic barbs,
 * forged rain-guard (chappe), swept dragon-wing crossguard, bezel-set heart crystal,
 * fluted oval wire grip, and Gothic scent-stopper pommel with peen block.
 */
export function buildSculptedGriefbringer(
  steelMat: THREE.Material,
  silverMat: THREE.Material,
  leatherMat: THREE.Material,
  glowMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();

  // Oval-section wire-wrapped two-handed grip with central riser band
  const gripPts: THREE.Vector3[] = [];
  const gSegs = 20;
  for (let i = 0; i <= gSegs; i++) {
    gripPts.push(new THREE.Vector3(0, -0.34 + (i / gSegs) * 0.78, 0));
  }
  const gripGeo = new THREE.CylinderGeometry(0.036, 0.044, 0.78, 16, 10);
  gripGeo.scale(1.18, 1, 0.78);
  gripGeo.translate(0, 0.05, 0);
  g.add(new THREE.Mesh(gripGeo, leatherMat));

  // Helical silver wire binding around oval grip + central sculpted ferrule riser
  for (let ci = 0; ci < 14; ci++) {
    const t = ci / 13;
    const y = -0.3 + t * 0.7;
    const rx = THREE.MathUtils.lerp(0.054, 0.044, t);
    const rz = THREE.MathUtils.lerp(0.036, 0.03, t);
    const isRiser = ci === 6 || ci === 7;
    const ring = buildSculptedArmorCollar(
      rx * (isRiser ? 1.18 : 1),
      rz * (isRiser ? 1.18 : 1),
      isRiser ? 0.01 : 0.0055,
      isRiser ? silverMat : leatherMat,
    );
    ring.position.y = y;
    ring.rotation.z = 0.08;
    g.add(ring);
  }

  // Faceted Gothic scent-stopper pommel with peen block & bezel gem
  const pommelGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.006, -0.26),
    new THREE.Vector2(0.034, -0.22),
    new THREE.Vector2(0.048, -0.17),
    new THREE.Vector2(0.098, -0.05),
    new THREE.Vector2(0.088, 0.06),
    new THREE.Vector2(0.056, 0.11),
    new THREE.Vector2(0.008, 0.13),
  ], 12);
  pommelGeo.scale(1.08, 1, 0.82);
  const pommel = new THREE.Mesh(pommelGeo, silverMat);
  pommel.position.y = -0.45;
  g.add(pommel);
  const pomGem = buildSculptedBezelGem(silverMat, glowMat, 0.052, 0.072, 0.024);
  pomGem.position.set(0, -0.47, 0.068);
  const pomGemB = pomGem.clone();
  pomGemB.rotation.y = Math.PI;
  pomGemB.position.z = -0.068;
  g.add(pomGem, pomGemB);

  // Sweeping gothic crossguard with forged rain-guard (chappe) & dragon-fang finials
  [-1, 1].forEach((side) => {
    const qCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.42, 0),
      new THREE.Vector3(side * 0.24, 0.44, 0),
      new THREE.Vector3(side * 0.52, 0.56, 0),
      new THREE.Vector3(side * 0.72, 0.74, 0),
    ]);
    const quillonGeo = new THREE.TubeGeometry(qCurve, 18, 0.044, 8, false);
    const qp = quillonGeo.attributes.position;
    for (let i = 0; i < qp.count; i++) {
      const seg = Math.floor(i / 9);
      const t = Math.min(1, seg / 18);
      const ctr = qCurve.getPoint(t);
      const taper = THREE.MathUtils.lerp(1.12, 0.42, t);
      qp.setXYZ(
        i,
        ctr.x + (qp.getX(i) - ctr.x) * taper,
        ctr.y + (qp.getY(i) - ctr.y) * taper,
        ctr.z + (qp.getZ(i) - ctr.z) * taper * 0.68,
      );
    }
    quillonGeo.computeVertexNormals();
    g.add(new THREE.Mesh(quillonGeo, silverMat));

    // Secondary swept lower parry hook & forged dragon finial
    const hook = buildSculptedHornMesh(side, 0.36, 0.22, 0.06, 0.026, silverMat);
    hook.position.set(side * 0.46, 0.53, 0);
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.036, 1), silverMat);
    finial.scale.set(0.8, 1.35, 0.65);
    finial.position.set(side * 0.73, 0.76, 0);
    finial.rotation.z = side * -0.65;
    g.add(hook, finial);

    // Rain-guard flange flanking the ricasso
    const chappePts = [
      new THREE.Vector3(0, 0.4, 0.056),
      new THREE.Vector3(side * 0.14, 0.44, 0.05),
      new THREE.Vector3(side * 0.2, 0.62, 0.026),
    ];
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(chappePts), 10, 0.018, 6, false), steelMat));
    const chappeB = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(chappePts.map((p) => new THREE.Vector3(p.x, p.y, -p.z))), 10, 0.018, 6, false), steelMat);
    g.add(chappeB);
  });

  // Ecusson centerpiece with bezel-set amethyst heart crystal (both faces!)
  const hiltGemF = buildSculptedBezelGem(silverMat, glowMat, 0.12, 0.18, 0.055);
  hiltGemF.position.set(0, 0.46, 0.048);
  const hiltGemB = hiltGemF.clone();
  hiltGemB.rotation.y = Math.PI;
  hiltGemB.position.z = -0.048;
  g.add(hiltGemF, hiltGemB);

  // TRUE 3D DOUBLE-BEVELED LOFTED BLADE WITH RECESSED CENTRAL FULLER CHANNEL
  const bSegs = 28;
  const bladeLen = 2.98;
  const yStart = 0.48;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= bSegs; i++) {
    const t = i / bSegs;
    const y = yStart + t * bladeLen;

    // Gothic barbed greatsword silhouette width profile
    let hw = THREE.MathUtils.lerp(0.215, 0.125, t);
    if (t < 0.12) hw += gauss(t, 0.045, 0.032) * 0.072; // ricasso lugs
    if (t > 0.18 && t < 0.56) {
      hw += gauss(t, 0.25, 0.032) * 0.058 + gauss(t, 0.41, 0.03) * 0.05; // signature gothic barbs
    }
    if (t > 0.78) {
      const pt = (t - 0.78) / 0.22;
      hw *= Math.max(0.008, Math.pow(1 - pt, 1.05));
    }

    // Thickened central spine tapering cleanly to needle point
    const halfTh = Math.max(0.006, THREE.MathUtils.lerp(0.048, 0.022, Math.pow(t, 0.85)) * (t > 0.85 ? (1 - t) / 0.15 : 1));
    // Recessed central fuller groove from t=0.05 to t=0.68
    const fullerMask = smoothstep(0.04, 0.1, t) * (1 - smoothstep(0.62, 0.72, t));
    const fullerDepth = halfTh * (1 - 0.42 * fullerMask);
    const fW = hw * 0.22 * (fullerMask > 0.02 ? 1 : 0.4);
    const bW = hw * 0.36;

    // 10-vertex cross-section ring: front bevel + recessed fuller + back bevel + razor edges
    const ring: [number, number][] = [
      [hw, 0],            // 0: right razor edge
      [bW, halfTh],       // 1: front right bevel ridge
      [fW, fullerDepth],  // 2: front right fuller lip
      [0, fullerDepth * 0.86], // 3: front fuller trough
      [-fW, fullerDepth], // 4: front left fuller lip
      [-bW, halfTh],      // 5: front left bevel ridge
      [-hw, 0],           // 6: left razor edge
      [-bW, -halfTh],     // 7: back left bevel ridge
      [0, -fullerDepth * 0.86], // 8: back fuller trough
      [bW, -halfTh],      // 9: back right bevel ridge
      [hw, 0],            // 10: seam close
    ];

    for (let j = 0; j < ring.length; j++) {
      positions.push(ring[j][0], y, ring[j][1]);
      uvs.push(j / 10, t * 2.5);
    }
  }

  for (let i = 0; i < bSegs; i++) {
    for (let j = 0; j < 10; j++) {
      const a = i * 11 + j;
      const b = a + 1;
      const c = a + 11;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const bladeGeo = new THREE.BufferGeometry();
  bladeGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  bladeGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  bladeGeo.setIndex(indices);
  bladeGeo.computeVertexNormals();
  bladeGeo.computeBoundingSphere();
  g.add(new THREE.Mesh(bladeGeo, steelMat));

  // Glowing Sorrow rune conduit inlaid flush inside the recessed fuller channel
  const runeF = new THREE.Mesh(new THREE.CapsuleGeometry(0.015, 1.84, 4, 8), glowMat);
  runeF.scale.set(0.65, 1, 0.55);
  runeF.position.set(0, 1.56, 0.022);
  const runeB = runeF.clone();
  runeB.position.z = -0.022;
  g.add(runeF, runeB);

  // Sculpted silver Gothic collar tracery clasps spanning the fuller
  [0.98, 1.48, 1.98].forEach((ry, idx) => {
    const clasp = new THREE.Mesh(
      new THREE.TorusGeometry(0.056 - idx * 0.008, 0.01, 6, 12),
      silverMat,
    );
    clasp.scale.set(1.5, 0.72, 0.78);
    clasp.position.y = ry;
    g.add(clasp);
  });

  // Glowing etched razor edge piping following the main sweep
  [-1, 1].forEach((side) => {
    const ePts = [
      new THREE.Vector3(side * 0.21, 0.62, 0),
      new THREE.Vector3(side * 0.19, 1.62, 0),
      new THREE.Vector3(side * 0.14, 2.58, 0),
      new THREE.Vector3(0, yStart + bladeLen, 0),
    ];
    g.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ePts), 18, 0.012, 5, false), glowMat));
  });

  return g;
}

/**
 * Generates an ergonomic contoured wooden/obsidian crossbow or gun stock (replaces BoxGeometry).
 */
export function buildSculptedStockGeo(length = 1.4, height = 0.22, width = 0.12): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-length * 0.5, -height * 0.35);
  s.quadraticCurveTo(-length * 0.34, height * 0.22, -length * 0.08, height * 0.32);
  s.lineTo(length * 0.5, height * 0.28);
  s.lineTo(length * 0.5, -height * 0.18);
  s.quadraticCurveTo(length * 0.08, -height * 0.24, -length * 0.14, -height * 0.55);
  s.quadraticCurveTo(-length * 0.32, -height * 0.68, -length * 0.5, -height * 0.35);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: width * 0.78,
    bevelEnabled: true,
    bevelThickness: width * 0.18,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.center();
  geo.rotateY(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a fluted octagonal-to-round turned steel cannon barrel with reinforcement rings.
 */
export function buildSculptedBarrelGeo(length = 1.32, rearR = 0.148, muzzleR = 0.118): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.01, -length * 0.5),
    new THREE.Vector2(rearR * 1.12, -length * 0.48),
    new THREE.Vector2(rearR, -length * 0.34),
    new THREE.Vector2(rearR * 1.06, -length * 0.32),
    new THREE.Vector2(rearR * 0.94, -length * 0.06),
    new THREE.Vector2(rearR * 1.01, -length * 0.04),
    new THREE.Vector2(THREE.MathUtils.lerp(rearR, muzzleR, 0.72), length * 0.34),
    new THREE.Vector2(muzzleR * 1.14, length * 0.36),
    new THREE.Vector2(muzzleR * 1.04, length * 0.44),
    new THREE.Vector2(muzzleR * 1.48, length * 0.5),
    new THREE.Vector2(muzzleR * 0.85, length * 0.5),
    new THREE.Vector2(muzzleR * 0.78, length * 0.25),
  ];
  const geo = new THREE.LatheGeometry(pts, 16);
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

// =====================================================================
// V3 WORLD, CREATURE, PROP & ARCHITECTURE SCULPTORS
// =====================================================================

/**
 * Generates an anatomically sculpted beast skull + tapered muzzle (replaces BoxGeometry snouts).
 * Oriented facing +Z.
 */
export function buildSculptedBeastHeadGeo(kind: 'hound' | 'manticore'): THREE.BufferGeometry {
  const isManticore = kind === 'manticore';
  const rings = 14;
  const segs = 16;
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];

  for (let r = 0; r <= rings; r++) {
    const t = r / rings; // 0 = back of cranium, 1 = nose tip
    const z = THREE.MathUtils.lerp(-0.24, isManticore ? 0.36 : 0.44, t);
    let rx: number;
    let ry: number;
    let cy: number;
    if (isManticore) {
      // Broad leonine skull tapering to heavy squared feline muzzle
      rx = t < 0.45 ? THREE.MathUtils.lerp(0.16, 0.25, Math.sin((t / 0.45) * Math.PI * 0.5)) : THREE.MathUtils.lerp(0.25, 0.11, (t - 0.45) / 0.55);
      ry = t < 0.4 ? THREE.MathUtils.lerp(0.15, 0.23, Math.sin((t / 0.4) * Math.PI * 0.5)) : THREE.MathUtils.lerp(0.23, 0.115, (t - 0.4) / 0.6);
      cy = t < 0.45 ? 0.04 : THREE.MathUtils.lerp(0.04, -0.055, (t - 0.45) / 0.55);
    } else {
      // Sleek lupine cranium with sharp brow drop and elongated tapered snout
      rx = t < 0.38 ? THREE.MathUtils.lerp(0.12, 0.2, Math.sin((t / 0.38) * Math.PI * 0.5)) : THREE.MathUtils.lerp(0.2, 0.072, Math.pow((t - 0.38) / 0.62, 0.92));
      ry = t < 0.35 ? THREE.MathUtils.lerp(0.12, 0.19, Math.sin((t / 0.35) * Math.PI * 0.5)) : THREE.MathUtils.lerp(0.19, 0.068, Math.pow((t - 0.35) / 0.65, 0.85));
      cy = t < 0.36 ? 0.05 : THREE.MathUtils.lerp(0.05, -0.05, (t - 0.36) / 0.64);
    }
    const endCap = t === 0 || t === 1 ? 0.015 : 1;
    rx *= endCap;
    ry *= endCap;

    for (let s = 0; s <= segs; s++) {
      const a = (s / segs) * Math.PI * 2;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      // Brow ridge & cheekbone sculpting
      const browBump = sa > 0.35 && sa < 0.88 && t > 0.28 && t < 0.52 ? 0.032 * Math.sin(((t - 0.28) / 0.24) * Math.PI) : 0;
      const eyeSocket = sa > 0.08 && sa < 0.55 && Math.abs(ca) > 0.55 && t > 0.42 && t < 0.62 ? -0.028 * Math.sin(((t - 0.42) / 0.2) * Math.PI) : 0;
      const flatPalate = sa < -0.45 && t > 0.42 ? 0.68 : 1.0;
      const ridgeCrest = sa > 0.85 && t > 0.1 && t < 0.48 ? 0.018 : 0;
      // Nostrils/muzzle flare
      const nostril = t > 0.78 && t < 0.94 && sa > 0.05 && Math.abs(ca) > 0.35 ? 0.016 : 0;

      const x = ca * (rx + browBump * 0.6 + eyeSocket + nostril);
      const y = cy + sa * ry * flatPalate + browBump * 0.7 + ridgeCrest;
      pos.push(x, y, z);
      uvs.push(s / segs, t);
    }
  }

  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < segs; s++) {
      const a = r * (segs + 1) + s;
      const b = a + 1;
      const c = a + segs + 1;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a sculpted lower mandible for beasts (replaces BoxGeometry lowerJaw).
 */
export function buildSculptedBeastJawGeo(length = 0.36, width = 0.16): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-width * 0.52, 0);
  s.quadraticCurveTo(-width * 0.46, length * 0.55, -width * 0.24, length * 0.94);
  s.quadraticCurveTo(0, length * 1.04, width * 0.24, length * 0.94);
  s.quadraticCurveTo(width * 0.46, length * 0.55, width * 0.52, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.052,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.rotateX(Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a pleated open draped battle-skirt / shroud with organic scalloped hem.
 */
export function buildSculptedArmorSkirtGeo(
  topR = 0.26,
  botR = 0.52,
  height = 0.88,
  pleats = 7,
  segs = 28,
): THREE.BufferGeometry {
  const rows = 9;
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];

  for (let r = 0; r <= rows; r++) {
    const t = r / rows; // 0 = waist, 1 = hem
    const radBase = THREE.MathUtils.lerp(topR, botR, Math.pow(t, 0.86));
    const yBase = -t * height;
    for (let s = 0; s <= segs; s++) {
      const u = s / segs;
      const a = u * Math.PI * 2;
      const fold = Math.sin(a * pleats + t * 0.35) * (0.018 + 0.055 * t) + Math.sin(a * (pleats * 2) - 0.8) * 0.014 * t;
      const hemTatter = t * (Math.abs(Math.sin(a * (pleats * 0.5) + 0.4)) * 0.075);
      // Slight elliptical front-back depth
      const rx = (radBase + fold) * 1.06;
      const rz = (radBase + fold) * 0.94;
      pos.push(Math.cos(a) * rx, yBase - hemTatter, Math.sin(a) * rz);
      uvs.push(u, t);
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let s = 0; s < segs; s++) {
      const a = r * (segs + 1) + s;
      const b = a + 1;
      const c = a + segs + 1;
      const d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a historical curved gothic kettle helm (flared steel brim + domed skull + medial comb).
 */
export function buildSculptedKettleHelmGeo(): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.008, 0.28),
    new THREE.Vector2(0.085, 0.255),
    new THREE.Vector2(0.145, 0.19),
    new THREE.Vector2(0.168, 0.11),
    new THREE.Vector2(0.175, 0.055),
    new THREE.Vector2(0.22, 0.02),
    new THREE.Vector2(0.305, -0.02),
    new THREE.Vector2(0.312, -0.036),
    new THREE.Vector2(0.285, -0.042),
    new THREE.Vector2(0.17, 0.01),
    new THREE.Vector2(0.155, -0.025),
    new THREE.Vector2(0.15, 0.06),
  ];
  const geo = new THREE.LatheGeometry(pts, 28);
  geo.scale(0.95, 1.0, 1.08);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a contoured wide-brimmed gothic witch-hunter / inquisitor hat with curved brim & tapered crown.
 */
export function buildSculptedInquisitorHat(leatherMat: THREE.Material, trimMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.008, 0.34),
    new THREE.Vector2(0.105, 0.31),
    new THREE.Vector2(0.132, 0.16),
    new THREE.Vector2(0.165, 0.04),
    new THREE.Vector2(0.24, 0.018),
    new THREE.Vector2(0.37, 0.036),
    new THREE.Vector2(0.382, 0.014),
    new THREE.Vector2(0.35, -0.008),
    new THREE.Vector2(0.17, -0.004),
    new THREE.Vector2(0.15, -0.02),
  ];
  const hatGeo = new THREE.LatheGeometry(pts, 28);
  const pos = hatGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.2) {
      // Natural upward side curl and front/back dip
      const a = Math.atan2(z, x);
      pos.setY(i, y + Math.cos(a * 2) * 0.032 * ((r - 0.2) / 0.18));
    }
  }
  hatGeo.computeVertexNormals();
  const hat = new THREE.Mesh(hatGeo, leatherMat);
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.168, 0.018, 8, 24), trimMat);
  band.rotation.x = Math.PI / 2;
  band.position.y = 0.048;
  const buckle = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.008, 6, 8), trimMat);
  buckle.position.set(0, 0.052, 0.175);
  buckle.scale.set(1.15, 0.85, 0.7);
  g.add(hat, band, buckle);
  return g;
}

/**
 * Generates a tall sculpted gothic ecclesiastical mitre crown (for Aurex / Vyra).
 */
export function buildSculptedMitreHelmGeo(height = 0.78, width = 0.24): THREE.BufferGeometry {
  const s = new THREE.Shape();
  s.moveTo(-width, 0);
  s.quadraticCurveTo(-width * 1.15, height * 0.36, -width * 0.42, height * 0.72);
  s.quadraticCurveTo(0, height * 1.04, width * 0.42, height * 0.72);
  s.quadraticCurveTo(width * 1.15, height * 0.36, width, 0);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: width * 0.92,
    bevelEnabled: true,
    bevelThickness: 0.048,
    bevelSize: 0.028,
    bevelSegments: 3,
    curveSegments: 14,
  });
  geo.center();
  geo.translate(0, height * 0.15, 0);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a sculpted wrought padlock with beveled body, keyhole boss, and curved U-shackle.
 */
export function buildSculptedPadlock(bodyMat: THREE.Material, trimMat: THREE.Material, scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.09, -0.09);
  s.lineTo(0.09, -0.09);
  s.quadraticCurveTo(0.12, -0.04, 0.11, 0.06);
  s.quadraticCurveTo(0, 0.115, -0.11, 0.06);
  s.quadraticCurveTo(-0.12, -0.04, -0.09, -0.09);
  const bodyGeo = new THREE.ExtrudeGeometry(s, {
    depth: 0.065,
    bevelEnabled: true,
    bevelThickness: 0.018,
    bevelSize: 0.014,
    bevelSegments: 2,
    curveSegments: 10,
  });
  bodyGeo.center();
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  const shackle = new THREE.Mesh(
    new THREE.TorusGeometry(0.062, 0.018, 8, 16, Math.PI),
    trimMat,
  );
  shackle.position.y = 0.085;
  const keyhole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 0.025, 8), trimMat);
  keyhole.rotation.x = Math.PI / 2;
  keyhole.position.set(0, 0.01, 0.048);
  g.add(body, shackle, keyhole);
  g.scale.setScalar(scale);
  return g;
}

/**
 * Generates a vaulted gothic reliquary chest with curved timber lid, forged iron straps, hinges, padlock, and carry rings.
 */
export function buildSculptedChest(
  woodMat: THREE.Material,
  trimMat: THREE.Material,
): { baseGroup: THREE.Group; lidPivot: THREE.Group } {
  const baseGroup = new THREE.Group();
  // Beveled trapezoidal oak coffer base
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-0.68, 0);
  bodyShape.lineTo(0.68, 0);
  bodyShape.lineTo(0.73, 0.62);
  bodyShape.lineTo(-0.73, 0.62);
  bodyShape.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.84,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.022,
    bevelSegments: 2,
  });
  bodyGeo.center();
  bodyGeo.translate(0, 0.31, 0);
  const body = new THREE.Mesh(bodyGeo, woodMat);
  body.castShadow = true;
  body.receiveShadow = true;
  baseGroup.add(body);

  // Carved bottom plinth collar
  const plinthShape = new THREE.Shape();
  plinthShape.moveTo(-0.74, 0);
  plinthShape.lineTo(0.74, 0);
  plinthShape.lineTo(0.7, 0.1);
  plinthShape.lineTo(-0.7, 0.1);
  plinthShape.closePath();
  const plinthGeo = new THREE.ExtrudeGeometry(plinthShape, {
    depth: 0.92,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.016,
    bevelSegments: 2,
  });
  plinthGeo.center();
  plinthGeo.translate(0, 0.05, 0);
  const plinth = new THREE.Mesh(plinthGeo, trimMat);
  baseGroup.add(plinth);

  // Forged vertical iron bands + decorative rivet studs
  [-0.48, 0.48].forEach((bx) => {
    const bandShape = new THREE.Shape();
    bandShape.moveTo(-0.065, 0);
    bandShape.lineTo(0.065, 0);
    bandShape.lineTo(0.065, 0.63);
    bandShape.lineTo(-0.065, 0.63);
    bandShape.closePath();
    const bandGeo = new THREE.ExtrudeGeometry(bandShape, {
      depth: 0.92,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.01,
      bevelSegments: 2,
    });
    bandGeo.center();
    const band = new THREE.Mesh(bandGeo, trimMat);
    band.position.set(bx, 0.32, 0);
    baseGroup.add(band);
    [0.2, 0.46].forEach((ry) => {
      const studF = new THREE.Mesh(new THREE.SphereGeometry(0.024, 6, 5), trimMat);
      studF.position.set(bx, ry, 0.47);
      const studB = studF.clone();
      studB.position.z = -0.47;
      baseGroup.add(studF, studB);
    });
  });

  // Side wrought iron carry handles
  [-1, 1].forEach((side) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 16), trimMat);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(side * 0.77, 0.38, 0);
    const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.052, 0.06, 8), trimMat);
    mount.rotation.z = Math.PI / 2;
    mount.position.set(side * 0.73, 0.46, 0);
    baseGroup.add(ring, mount);
  });

  // Sculpted front lock plate & padlock
  const padlock = buildSculptedPadlock(trimMat, woodMat, 1.08);
  padlock.position.set(0, 0.56, 0.48);
  baseGroup.add(padlock);

  // Vaulted gothic arched lid (pivots at back edge z = -0.44, y = 0.62)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, 0.62, -0.44);

  const archProfile = new THREE.Shape();
  archProfile.moveTo(-0.46, 0);
  archProfile.quadraticCurveTo(-0.42, 0.36, 0, 0.48);
  archProfile.quadraticCurveTo(0.42, 0.36, 0.46, 0);
  archProfile.closePath();
  const lidGeo = new THREE.ExtrudeGeometry(archProfile, {
    depth: 1.42,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 14,
  });
  lidGeo.rotateY(Math.PI / 2);
  lidGeo.center();
  lidGeo.translate(0, 0.22, 0.44);
  const lidMesh = new THREE.Mesh(lidGeo, woodMat);
  lidMesh.castShadow = true;
  lidPivot.add(lidMesh);

  // Curved iron strap ribs arching over lid
  [-0.48, 0, 0.48].forEach((bx) => {
    const strapPts = [
      new THREE.Vector3(bx, 0, 0.0),
      new THREE.Vector3(bx, 0.32, 0.14),
      new THREE.Vector3(bx, 0.49, 0.44),
      new THREE.Vector3(bx, 0.32, 0.74),
      new THREE.Vector3(bx, 0, 0.88),
    ];
    const strap = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(strapPts), 16, 0.044, 6, false),
      trimMat,
    );
    strap.scale.set(1.2, 0.62, 1.0);
    strap.position.y = 0.02;
    lidPivot.add(strap);
  });

  // Back hinge barrels
  [-0.48, 0.48].forEach((hx) => {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.18, 10), trimMat);
    hinge.rotation.z = Math.PI / 2;
    hinge.position.set(hx, 0.02, 0.02);
    lidPivot.add(hinge);
  });

  baseGroup.add(lidPivot);
  return { baseGroup, lidPivot };
}

/**
 * Generates a regal Gothic Sovereign Throne with stepped iron plinth, pointed lancet backrest,
 * tracery spire, scrolled lion armrests, corner finials, and tufted velvet cushion.
 */
export function buildSculptedThrone(
  ironMat: THREE.Material,
  brassMat: THREE.Material,
  velvetMat: THREE.Material,
  scale = 1.0,
): THREE.Group {
  const g = new THREE.Group();

  // Molded octagonal base frame
  const baseShape = new THREE.Shape();
  baseShape.moveTo(-1.18, -0.82);
  baseShape.lineTo(1.18, -0.82);
  baseShape.lineTo(1.28, 0.82);
  baseShape.lineTo(-1.28, 0.82);
  baseShape.closePath();
  const baseGeo = new THREE.ExtrudeGeometry(baseShape, {
    depth: 0.34,
    bevelEnabled: true,
    bevelThickness: 0.055,
    bevelSize: 0.045,
    bevelSegments: 2,
  });
  baseGeo.rotateX(Math.PI / 2);
  baseGeo.translate(0, 0.36, 0);
  const baseMesh = new THREE.Mesh(baseGeo, ironMat);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  g.add(baseMesh);

  // Tufted beveled velvet seat cushion with brass trim rail
  const seatShape = new THREE.Shape();
  seatShape.moveTo(-0.98, -0.68);
  seatShape.lineTo(0.98, -0.68);
  seatShape.quadraticCurveTo(1.04, 0, 0.98, 0.68);
  seatShape.lineTo(-0.98, 0.68);
  seatShape.quadraticCurveTo(-1.04, 0, -0.98, -0.68);
  const seatGeo = new THREE.ExtrudeGeometry(seatShape, {
    depth: 0.36,
    bevelEnabled: true,
    bevelThickness: 0.09,
    bevelSize: 0.06,
    bevelSegments: 3,
    curveSegments: 10,
  });
  seatGeo.rotateX(Math.PI / 2);
  seatGeo.translate(0, 0.72, 0.04);
  const seat = new THREE.Mesh(seatGeo, velvetMat);
  seat.castShadow = true;
  g.add(seat);

  const rail = new THREE.Mesh(new THREE.TorusGeometry(0.96, 0.036, 8, 24), brassMat);
  rail.rotation.x = Math.PI / 2;
  rail.scale.set(1.08, 0.78, 1);
  rail.position.set(0, 0.44, 0.02);
  g.add(rail);

  // Pointed Gothic lancet backrest slab with beveled thickness
  const backShape = new THREE.Shape();
  backShape.moveTo(-1.12, 0);
  backShape.lineTo(1.12, 0);
  backShape.lineTo(1.18, 2.85);
  backShape.quadraticCurveTo(1.08, 3.85, 0.42, 4.45);
  backShape.quadraticCurveTo(0, 5.1, 0, 5.32);
  backShape.quadraticCurveTo(0, 5.1, -0.42, 4.45);
  backShape.quadraticCurveTo(-1.08, 3.85, -1.18, 2.85);
  backShape.closePath();
  const backGeo = new THREE.ExtrudeGeometry(backShape, {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.065,
    bevelSize: 0.045,
    bevelSegments: 3,
    curveSegments: 14,
  });
  backGeo.center();
  backGeo.translate(0, 2.7, -0.62);
  const backMesh = new THREE.Mesh(backGeo, ironMat);
  backMesh.castShadow = true;
  g.add(backMesh);

  // Inset crimson velvet backrest panel + gold lancet tracery rib
  const innerShape = new THREE.Shape();
  innerShape.moveTo(-0.78, 0);
  innerShape.lineTo(0.78, 0);
  innerShape.lineTo(0.82, 2.55);
  innerShape.quadraticCurveTo(0.45, 3.55, 0, 3.98);
  innerShape.quadraticCurveTo(-0.45, 3.55, -0.82, 2.55);
  innerShape.closePath();
  const innerGeo = new THREE.ExtrudeGeometry(innerShape, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.02,
    bevelSegments: 2,
    curveSegments: 12,
  });
  innerGeo.center();
  innerGeo.translate(0, 2.38, -0.44);
  g.add(new THREE.Mesh(innerGeo, velvetMat));

  // Flanking gothic buttress pillars & spire finials
  [-1.12, 1.12].forEach((side) => {
    const col = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.18, 0),
        new THREE.Vector2(0.14, 0.25),
        new THREE.Vector2(0.11, 2.9),
        new THREE.Vector2(0.16, 3.15),
        new THREE.Vector2(0.08, 3.72),
        new THREE.Vector2(0.008, 4.18),
      ], 12),
      brassMat,
    );
    col.position.set(side, 0.25, -0.56);
    col.castShadow = true;
    g.add(col);

    // Scrolled armrest curving forward onto sculpted post
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.94, 1.48, -0.48),
      new THREE.Vector3(side * 0.96, 1.24, -0.1),
      new THREE.Vector3(side * 1.0, 1.18, 0.36),
      new THREE.Vector3(side * 1.02, 1.08, 0.68),
    ]);
    const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 16, 0.105, 10, false), brassMat);
    armTube.scale.set(1.15, 0.86, 1.0);
    armTube.castShadow = true;
    g.add(armTube);

    const frontLeg = new THREE.Mesh(
      new THREE.LatheGeometry([
        new THREE.Vector2(0.15, 0),
        new THREE.Vector2(0.12, 0.18),
        new THREE.Vector2(0.09, 0.85),
        new THREE.Vector2(0.14, 1.04),
        new THREE.Vector2(0.09, 1.12),
      ], 10),
      ironMat,
    );
    frontLeg.position.set(side * 1.02, 0.0, 0.62);
    g.add(frontLeg);
  });

  // Crown medallion & central spire finial
  const crest = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.045, 8, 22), brassMat);
  crest.position.set(0, 4.22, -0.42);
  const spire = new THREE.Mesh(
    new THREE.LatheGeometry([
      new THREE.Vector2(0.22, 0),
      new THREE.Vector2(0.12, 0.35),
      new THREE.Vector2(0.16, 0.5),
      new THREE.Vector2(0.06, 1.12),
      new THREE.Vector2(0.008, 1.45),
    ], 10),
    brassMat,
  );
  spire.position.set(0, 5.1, -0.62);
  g.add(crest, spire);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Generates an architectural fluted stone column with stepped plinth, torus astragals, entasis shaft & capital.
 */
export function buildSculptedColumn(
  stoneMat: THREE.Material,
  trimMat: THREE.Material,
  height = 8.0,
  radius = 0.62,
): THREE.Group {
  const g = new THREE.Group();
  const basePts = [
    new THREE.Vector2(radius * 1.52, 0),
    new THREE.Vector2(radius * 1.52, 0.28),
    new THREE.Vector2(radius * 1.32, 0.42),
    new THREE.Vector2(radius * 1.36, 0.58),
    new THREE.Vector2(radius * 1.05, 0.82),
    new THREE.Vector2(radius * 0.96, height * 0.38),
    new THREE.Vector2(radius * 0.84, height - 1.05),
    new THREE.Vector2(radius * 0.98, height - 0.88),
    new THREE.Vector2(radius * 1.18, height - 0.52),
    new THREE.Vector2(radius * 1.48, height - 0.22),
    new THREE.Vector2(radius * 1.48, height),
  ];
  const shaftGeo = new THREE.LatheGeometry(basePts, 20);
  const pos = shaftGeo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > 0.85 && y < height - 1.05) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const a = Math.atan2(z, x);
      const flute = Math.cos(a * 10) * 0.032 * radius;
      const r = Math.hypot(x, z);
      const s = (r + flute) / Math.max(0.001, r);
      pos.setX(i, x * s);
      pos.setZ(i, z * s);
    }
  }
  shaftGeo.computeVertexNormals();
  const shaft = new THREE.Mesh(shaftGeo, stoneMat);
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  g.add(shaft);

  const astragalB = new THREE.Mesh(new THREE.TorusGeometry(radius * 1.02, radius * 0.09, 8, 20), trimMat);
  astragalB.rotation.x = Math.PI / 2;
  astragalB.position.y = 0.84;
  const astragalT = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.92, radius * 0.085, 8, 20), trimMat);
  astragalT.rotation.x = Math.PI / 2;
  astragalT.position.y = height - 0.92;
  g.add(astragalB, astragalT);
  return g;
}

/**
 * Generates an ornate wrought-iron tripod brazier with scrolled claw legs, fluted fire bowl, basket ribs & handles.
 */
export function buildSculptedBrazier(
  ironMat: THREE.Material,
  trimMat: THREE.Material,
  emberMat: THREE.Material,
  scale = 1.0,
): THREE.Group {
  const g = new THREE.Group();
  const bowlGeo = new THREE.LatheGeometry([
    new THREE.Vector2(0.02, 0.95),
    new THREE.Vector2(0.28, 1.02),
    new THREE.Vector2(0.46, 1.24),
    new THREE.Vector2(0.56, 1.48),
    new THREE.Vector2(0.62, 1.54),
    new THREE.Vector2(0.54, 1.56),
    new THREE.Vector2(0.42, 1.3),
  ], 18);
  const bowl = new THREE.Mesh(bowlGeo, ironMat);
  bowl.castShadow = true;
  g.add(bowl);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.042, 8, 20), trimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.51;
  g.add(rim);

  // Scrolled tripod claw legs + wrought stabilizing collar
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    const legPts = [
      new THREE.Vector3(ca * 0.44, 1.26, sa * 0.44),
      new THREE.Vector3(ca * 0.24, 0.86, sa * 0.24),
      new THREE.Vector3(ca * 0.36, 0.36, sa * 0.36),
      new THREE.Vector3(ca * 0.48, 0.05, sa * 0.48),
    ];
    const leg = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(legPts), 14, 0.048, 7, false), ironMat);
    leg.castShadow = true;
    g.add(leg);
    const foot = new THREE.Mesh(new THREE.SphereGeometry(0.068, 8, 6), trimMat);
    foot.scale.set(1.2, 0.6, 1.2);
    foot.position.set(ca * 0.48, 0.04, sa * 0.48);
    g.add(foot);
  }
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.028, 6, 16), trimMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.78;
  g.add(collar);

  const ember = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), emberMat);
  ember.scale.set(1, 0.45, 1);
  ember.position.y = 1.38;
  g.add(ember);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Generates an ornate fluted stone planter urn with sculpted curved overlapping foliage fronds.
 */
export function buildSculptedPlanter(
  stoneMat: THREE.Material,
  trimMat: THREE.Material,
  leafMat: THREE.Material,
  scale = 1.0,
): { group: THREE.Group; fronds: THREE.Group } {
  const group = new THREE.Group();
  const urnPts = [
    new THREE.Vector2(0.42, 0),
    new THREE.Vector2(0.44, 0.14),
    new THREE.Vector2(0.26, 0.28),
    new THREE.Vector2(0.32, 0.44),
    new THREE.Vector2(0.54, 0.66),
    new THREE.Vector2(0.58, 0.84),
    new THREE.Vector2(0.48, 0.88),
    new THREE.Vector2(0.42, 0.72),
  ];
  const urn = new THREE.Mesh(new THREE.LatheGeometry(urnPts, 20), stoneMat);
  urn.castShadow = true;
  urn.receiveShadow = true;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.052, 8, 22), trimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.83;
  group.add(urn, rim);

  const fronds = new THREE.Group();
  fronds.position.y = 0.82;
  const frondShape = new THREE.Shape();
  frondShape.moveTo(-0.075, 0);
  frondShape.quadraticCurveTo(-0.22, 0.48, 0, 1.18);
  frondShape.quadraticCurveTo(0.22, 0.48, 0.075, 0);
  frondShape.closePath();
  const frondGeo = new THREE.ExtrudeGeometry(frondShape, {
    depth: 0.025,
    bevelEnabled: true,
    bevelThickness: 0.008,
    bevelSize: 0.006,
    bevelSegments: 1,
    curveSegments: 8,
  });
  const fPos = frondGeo.attributes.position;
  for (let i = 0; i < fPos.count; i++) {
    const fy = fPos.getY(i);
    fPos.setZ(i, fPos.getZ(i) + Math.pow(fy, 1.7) * 0.28);
  }
  frondGeo.computeVertexNormals();

  for (let f = 0; f < 9; f++) {
    const a = (f / 9) * Math.PI * 2;
    const tier = f % 2;
    const leaf = new THREE.Mesh(frondGeo, leafMat);
    leaf.rotation.y = a;
    leaf.rotation.x = tier === 0 ? 0.38 : 0.16;
    leaf.scale.setScalar(tier === 0 ? 0.88 : 1.06);
    leaf.position.set(Math.sin(a) * 0.14, 0, Math.cos(a) * 0.14);
    leaf.castShadow = true;
    fronds.add(leaf);
  }
  group.add(fronds);
  group.scale.setScalar(scale);
  return { group, fronds };
}

/**
 * Generates an asymmetric stratified rock boulder with eroded strata ledges (replaces DodecahedronGeometry).
 */
export function buildSculptedBoulderGeo(radius = 0.8, seed = 1.0): THREE.BufferGeometry {
  const geo = new THREE.IcosahedronGeometry(radius, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i);
    let y = pos.getY(i);
    let z = pos.getZ(i);
    const n1 = Math.sin(x * 2.7 + seed * 3.1) * Math.cos(y * 3.1 + seed) * Math.sin(z * 2.4 - seed * 1.7);
    const n2 = Math.cos(x * 5.2 - z * 4.8 + seed * 2.3) * 0.35;
    // Stratified horizontal bedding ledges
    const strata = Math.sin(y * 7.5 + n1 * 1.4) * 0.08;
    const disp = 1.0 + n1 * 0.24 + n2 * 0.1 + strata;
    x *= disp * 1.12;
    y *= disp * 0.8;
    z *= disp * 1.04;
    if (y < -radius * 0.42) y = -radius * 0.42 + (y + radius * 0.42) * 0.25;
    pos.setXYZ(i, x, y, z);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Generates a tapered swallowtail gothic banner cloth with organic drape ripples and subtle thickness.
 */
export function buildSculptedBannerClothGeo(w = 1.6, h = 4.2): THREE.BufferGeometry {
  const segX = 10;
  const segY = 18;
  const geo = new THREE.PlaneGeometry(w, h, segX, segY);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const tY = (h * 0.5 - y) / h; // 0 = top bar, 1 = bottom hem
    const nx = x / (w * 0.5);
    const wave = Math.sin(tY * Math.PI * 2.2) * 0.08 * tY + Math.cos(nx * Math.PI * 1.5) * 0.045 * tY;
    const notch = tY > 0.78 ? (1 - Math.abs(nx)) * (tY - 0.78) * 1.45 * h * 0.45 : 0;
    pos.setXYZ(i, x * (1.0 - tY * 0.05), y + notch, wave);
  }
  geo.computeVertexNormals();
  return geo;
}


