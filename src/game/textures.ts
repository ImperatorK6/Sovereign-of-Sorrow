import * as THREE from 'three';

export interface StoneFloorTextureSet {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  normalMap?: THREE.CanvasTexture;
}

/**
 * Generates a linear tangent-space normal map from a height/bump canvas using Sobel gradients.
 */
export function bumpCanvasToNormalTexture(
  bumpCanvas: HTMLCanvasElement,
  strength: number,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = bumpCanvas.width;
  const h = bumpCanvas.height;
  const srcCtx = bumpCanvas.getContext('2d')!;
  const srcData = srcCtx.getImageData(0, 0, w, h).data;

  const nCanvas = document.createElement('canvas');
  nCanvas.width = w;
  nCanvas.height = h;
  const nCtx = nCanvas.getContext('2d')!;
  const out = nCtx.createImageData(w, h);
  const dst = out.data;

  const sample = (x: number, y: number): number => {
    const sx = (x + w) % w;
    const sy = (y + h) % h;
    return srcData[(sy * w + sx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const tl = sample(x - 1, y - 1);
      const t = sample(x, y - 1);
      const tr = sample(x + 1, y - 1);
      const l = sample(x - 1, y);
      const r = sample(x + 1, y);
      const bl = sample(x - 1, y + 1);
      const b = sample(x, y + 1);
      const br = sample(x + 1, y + 1);

      const dx = (tr + 2 * r + br - (tl + 2 * l + bl)) * strength;
      const dy = (bl + 2 * b + br - (tl + 2 * t + tr)) * strength;
      const dz = 1.0;
      const len = Math.hypot(dx, dy, dz) || 1;
      const i = (y * w + x) * 4;
      dst[i] = Math.round(((-dx / len) * 0.5 + 0.5) * 255);
      dst[i + 1] = Math.round(((-dy / len) * 0.5 + 0.5) * 255);
      dst[i + 2] = Math.round(((dz / len) * 0.5 + 0.5) * 255);
      dst[i + 3] = 255;
    }
  }
  nCtx.putImageData(out, 0, 0);

  const tex = new THREE.CanvasTexture(nCanvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createStoneFloorTexture(
  baseColor: string,
  accentColor: string,
  maxAnisotropy: number,
): StoneFloorTextureSet {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#0e0c11';
  ctx.fillRect(0, 0, size, size);

  const bCanvas = document.createElement('canvas');
  bCanvas.width = size;
  bCanvas.height = size;
  const bCtx = bCanvas.getContext('2d')!;
  bCtx.fillStyle = '#181818';
  bCtx.fillRect(0, 0, size, size);

  const rCanvas = document.createElement('canvas');
  rCanvas.width = size;
  rCanvas.height = size;
  const rCtx = rCanvas.getContext('2d')!;
  rCtx.fillStyle = '#e0e0e0';
  rCtx.fillRect(0, 0, size, size);

  const rows = 8;
  const rowH = size / rows;

  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    const cols = 4 + (r % 2);
    const colW = size / cols;
    const offset = r % 2 === 0 ? 0 : colW * 0.5;
    for (let c = -1; c <= cols; c++) {
      const x = c * colW + offset;
      const hash = Math.sin(r * 19.7 + c * 11.3) * 0.5 + 0.5;

      // Dark mortar groove & warm chisel rim
      ctx.fillStyle = 'rgba(4,3,7,0.88)';
      ctx.fillRect(x, y, colW, 4);
      ctx.fillRect(x, y, 4, rowH);

      // Albedo stone slab with inner highlight bevel & mineral speckling
      ctx.fillStyle = hash > 0.52 ? accentColor : baseColor;
      ctx.globalAlpha = 0.82 + hash * 0.18;
      ctx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);

      ctx.strokeStyle = 'rgba(255,248,232,0.16)';
      ctx.lineWidth = 2.4;
      ctx.globalAlpha = 1;
      ctx.strokeRect(x + 4, y + 4, colW - 8, rowH - 8);

      // Chiseled edge shadow & mortar dirt gradient
      ctx.fillStyle = 'rgba(0,0,0,0.36)';
      ctx.fillRect(x + 5, y + rowH - 11, colW - 10, 6);
      ctx.fillRect(x + colW - 9, y + 5, 4, rowH - 10);

      // Chipped stone corner notches
      if (hash > 0.62) {
        ctx.fillStyle = 'rgba(12,10,16,0.55)';
        ctx.beginPath();
        ctx.moveTo(x + 3, y + 3);
        ctx.lineTo(x + 15, y + 3);
        ctx.lineTo(x + 3, y + 14);
        ctx.closePath();
        ctx.fill();
      }

      // Bump slab with deep recessed mortar
      bCtx.fillStyle = '#0d0d0d';
      bCtx.fillRect(x, y, colW, 3);
      bCtx.fillRect(x, y, 3, rowH);
      const bVal = Math.round(138 + hash * 96);
      bCtx.fillStyle = `rgb(${bVal},${bVal},${bVal})`;
      bCtx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);
      bCtx.strokeStyle = 'rgb(248,248,248)';
      bCtx.lineWidth = 2.6;
      bCtx.strokeRect(x + 5, y + 5, colW - 10, rowH - 10);

      // Roughness slab (damp reflective spots glint under firelight)
      const rVal = hash > 0.68 ? 48 : Math.round(154 + hash * 78);
      rCtx.fillStyle = `rgb(${rVal},${rVal},${rVal})`;
      rCtx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);
    }
  }

  // Wet dark puddles across flagstones for realistic specular sheen
  for (let i = 0; i < 10; i++) {
    const px = Math.random() * size;
    const py = Math.random() * size;
    const rad = 42 + Math.random() * 78;
    const rg = rCtx.createRadialGradient(px, py, 6, px, py, rad);
    rg.addColorStop(0, 'rgba(16,16,16,0.95)');
    rg.addColorStop(0.6, 'rgba(52,52,52,0.68)');
    rg.addColorStop(1, 'rgba(200,200,200,0)');
    rCtx.fillStyle = rg;
    rCtx.beginPath();
    rCtx.arc(px, py, rad, 0, Math.PI * 2);
    rCtx.fill();

    const ag = ctx.createRadialGradient(px, py, 6, px, py, rad);
    ag.addColorStop(0, 'rgba(6,5,10,0.48)');
    ag.addColorStop(1, 'rgba(6,5,10,0)');
    ctx.fillStyle = ag;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // Surface grit, mineral quartz flecks & weathering
  for (let i = 0; i < 8200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const w = 1 + Math.random() * 2.5;
    ctx.fillStyle = Math.random() > 0.48 ? 'rgba(255,248,235,0.065)' : 'rgba(0,0,0,0.32)';
    ctx.fillRect(x, y, w, w);
    bCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.22)' : 'rgba(0,0,0,0.32)';
    bCtx.fillRect(x, y, w, w);
  }

  // Deep fractures
  ctx.strokeStyle = 'rgba(0,0,0,0.68)';
  bCtx.strokeStyle = '#0c0c0c';
  ctx.lineWidth = 1.9;
  bCtx.lineWidth = 2.8;
  for (let i = 0; i < 32; i++) {
    let cx = Math.random() * size;
    let cy = Math.random() * size;
    ctx.beginPath();
    bCtx.beginPath();
    ctx.moveTo(cx, cy);
    bCtx.moveTo(cx, cy);
    for (let s = 0; s < 5; s++) {
      cx += (Math.random() - 0.5) * 48;
      cy += (Math.random() - 0.5) * 48;
      ctx.lineTo(cx, cy);
      bCtx.lineTo(cx, cy);
    }
    ctx.stroke();
    bCtx.stroke();
  }

  const configure = (c: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(18, 18);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };

  return {
    map: configure(canvas, true),
    bumpMap: configure(bCanvas, false),
    roughnessMap: configure(rCanvas, false),
    normalMap: bumpCanvasToNormalTexture(bCanvas, 2.6, 18, 18, maxAnisotropy),
  };
}

export function createGothicStoneWallTexture(maxAnisotropy: number): StoneFloorTextureSet {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#0c0a0f';
  ctx.fillRect(0, 0, size, size);

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;
  bCtx.fillStyle = '#141414';
  bCtx.fillRect(0, 0, size, size);

  const r = document.createElement('canvas');
  r.width = size;
  r.height = size;
  const rCtx = r.getContext('2d')!;
  rCtx.fillStyle = '#d8d8d8';
  rCtx.fillRect(0, 0, size, size);

  const rows = 10;
  const rowH = size / rows;
  for (let row = 0; row < rows; row++) {
    const cols = 4 + (row % 2);
    const colW = size / cols;
    const off = row % 2 === 0 ? 0 : colW * 0.5;
    for (let col = -1; col <= cols; col++) {
      const x = col * colW + off;
      const y = row * rowH;
      const h = Math.sin(row * 17.3 + col * 29.7) * 0.5 + 0.5;
      const shade = Math.round(30 + h * 34);
      ctx.fillStyle = `rgb(${shade + 4}, ${shade + 1}, ${shade + 9})`;
      ctx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);
      // Ashlar chisel bevel + warm rim light
      ctx.fillStyle = 'rgba(255,244,222,0.095)';
      ctx.fillRect(x + 3, y + 3, colW - 6, 4);
      ctx.fillRect(x + 3, y + 3, 3, rowH - 6);
      ctx.fillStyle = 'rgba(0,0,0,0.48)';
      ctx.fillRect(x + 3, y + rowH - 7, colW - 6, 4);
      ctx.fillRect(x + colW - 7, y + 3, 4, rowH - 6);
      // Chisel striations across ashlar face
      ctx.strokeStyle = 'rgba(255,250,240,0.045)';
      ctx.lineWidth = 1;
      for (let st = 10; st < colW - 12; st += 14) {
        ctx.beginPath();
        ctx.moveTo(x + st, y + 8);
        ctx.lineTo(x + st + 5, y + rowH - 9);
        ctx.stroke();
      }

      const bv = Math.round(104 + h * 124);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);
      bCtx.strokeStyle = '#f6f6f6';
      bCtx.lineWidth = 2.2;
      bCtx.strokeRect(x + 5, y + 5, colW - 10, rowH - 10);

      const rv = Math.round(126 + h * 96);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x + 3, y + 3, colW - 6, rowH - 6);
    }
  }

  // Deep chiseled hairline masonry cracks
  ctx.strokeStyle = 'rgba(0,0,0,0.62)';
  bCtx.strokeStyle = '#090909';
  ctx.lineWidth = 1.6;
  bCtx.lineWidth = 2.4;
  for (let i = 0; i < 24; i++) {
    let cx = Math.random() * size;
    let cy = Math.random() * size;
    ctx.beginPath();
    bCtx.beginPath();
    ctx.moveTo(cx, cy);
    bCtx.moveTo(cx, cy);
    for (let s = 0; s < 4; s++) {
      cx += (Math.random() - 0.5) * 44;
      cy += (Math.random() - 0.5) * 32;
      ctx.lineTo(cx, cy);
      bCtx.lineTo(cx, cy);
    }
    ctx.stroke();
    bCtx.stroke();
  }

  // Fine chiselled stone grain & micro-pits
  for (let i = 0; i < 6400; i++) {
    const gx = Math.random() * size;
    const gy = Math.random() * size;
    const gw = 1 + Math.random() * 2.1;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,248,232,0.048)' : 'rgba(0,0,0,0.3)';
    ctx.fillRect(gx, gy, gw, gw);
    bCtx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.24)';
    bCtx.fillRect(gx, gy, gw, gw);
  }

  // Vertical soot / rain streaks for dark cathedral weathering
  for (let i = 0; i < 42; i++) {
    const sx = Math.random() * size;
    const grad = ctx.createLinearGradient(sx, 0, sx, size * 0.88);
    grad.addColorStop(0, 'rgba(6,5,8,0.56)');
    grad.addColorStop(1, 'rgba(6,5,8,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(sx, 0, 4 + Math.random() * 9, size * 0.88);
  }

  // Subtle damp moss creeping up from base courses
  const mossGrad = ctx.createLinearGradient(0, size * 0.72, 0, size);
  mossGrad.addColorStop(0, 'rgba(32,52,34,0)');
  mossGrad.addColorStop(1, 'rgba(28,46,30,0.36)');
  ctx.fillStyle = mossGrad;
  ctx.fillRect(0, size * 0.72, size, size * 0.28);

  const cfg = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };
  return {
    map: cfg(c, true),
    bumpMap: cfg(b, false),
    roughnessMap: cfg(r, false),
  };
}

export function createMistTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, size, size);
  for (let i = 0; i < 9; i++) {
    const x = 64 + Math.random() * 128;
    const y = 64 + Math.random() * 128;
    const rad = 42 + Math.random() * 56;
    const g = ctx.createRadialGradient(x, y, 4, x, y, rad);
    g.addColorStop(0, 'rgba(185, 195, 210, 0.22)');
    g.addColorStop(1, 'rgba(185, 195, 210, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createForgedMetalTexture(maxAnisotropy: number): {
  map: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
  normalMap: THREE.CanvasTexture;
} {
  const size = 512;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#25222b';
  ctx.fillRect(0, 0, size, size);

  const b = document.createElement('canvas');
  b.width = size;
  b.height = size;
  const bCtx = b.getContext('2d')!;
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);

  const r = document.createElement('canvas');
  r.width = size;
  r.height = size;
  const rCtx = r.getContext('2d')!;
  rCtx.fillStyle = '#5c5c5c';
  rCtx.fillRect(0, 0, size, size);

  // Folded Damascus steel ripples & hammer-peen patina
  for (let i = 0; i < 64; i++) {
    const y = (i / 64) * size;
    ctx.strokeStyle = i % 2 === 0 ? 'rgba(205,200,224,0.065)' : 'rgba(10,8,14,0.2)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(size * 0.33, y + Math.sin(i * 0.8) * 16, size * 0.66, y - Math.cos(i * 0.9) * 16, size, y);
    ctx.stroke();

    bCtx.strokeStyle = i % 2 === 0 ? 'rgba(210,210,210,0.12)' : 'rgba(48,48,48,0.14)';
    bCtx.lineWidth = 2.2;
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.bezierCurveTo(size * 0.33, y + Math.sin(i * 0.8) * 16, size * 0.66, y - Math.cos(i * 0.9) * 16, size, y);
    bCtx.stroke();
  }
  for (let i = 0; i < 340; i++) {
    const hx = Math.random() * size;
    const hy = Math.random() * size;
    const hr = 3 + Math.random() * 10;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(220,215,235,0.045)' : 'rgba(6,5,10,0.12)';
    ctx.beginPath();
    ctx.arc(hx, hy, hr, 0, Math.PI * 2);
    ctx.fill();

    const grad = bCtx.createRadialGradient(hx, hy, 0, hx, hy, hr);
    grad.addColorStop(0, i % 2 === 0 ? 'rgba(185,185,185,0.14)' : 'rgba(60,60,60,0.16)');
    grad.addColorStop(1, 'rgba(128,128,128,0)');
    bCtx.fillStyle = grad;
    bCtx.beginPath();
    bCtx.arc(hx, hy, hr, 0, Math.PI * 2);
    bCtx.fill();
  }

  // Brushed anisotropic micro-grain & battle edge scratches
  for (let i = 0; i < 1200; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const len = 10 + Math.random() * 58;
    const ang = (Math.random() - 0.5) * 0.55;
    const bright = Math.random() > 0.6;
    ctx.strokeStyle = bright ? 'rgba(220,215,236,0.12)' : 'rgba(8,6,10,0.22)';
    ctx.lineWidth = Math.random() > 0.88 ? 1.6 : 0.7;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    ctx.stroke();

    bCtx.strokeStyle = bright ? 'rgba(170,170,170,0.14)' : 'rgba(32,32,32,0.22)';
    bCtx.lineWidth = Math.random() > 0.88 ? 1.8 : 0.8;
    bCtx.beginPath();
    bCtx.moveTo(x, y);
    bCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    bCtx.stroke();

    rCtx.strokeStyle = bright ? 'rgba(218,218,218,0.18)' : 'rgba(28,28,28,0.28)';
    rCtx.beginPath();
    rCtx.moveTo(x, y);
    rCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len);
    rCtx.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(r);
  roughnessMap.wrapS = roughnessMap.wrapT = THREE.RepeatWrapping;
  roughnessMap.anisotropy = maxAnisotropy;

  const bumpMap = new THREE.CanvasTexture(b);
  bumpMap.wrapS = bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.anisotropy = maxAnisotropy;

  const normalMap = bumpCanvasToNormalTexture(b, 2.0, 1, 1, maxAnisotropy);

  return { map, roughnessMap, bumpMap, normalMap };
}

export function createBloodDecalTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const mid = size / 2;

  ctx.clearRect(0, 0, size, size);
  const g = ctx.createRadialGradient(mid, mid, 8, mid, mid, 82);
  g.addColorStop(0, 'rgba(72, 6, 8, 0.92)');
  g.addColorStop(0.55, 'rgba(108, 12, 14, 0.72)');
  g.addColorStop(1, 'rgba(42, 4, 5, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(mid, mid, 82, 0, Math.PI * 2);
  ctx.fill();

  // Organic splatter drops
  for (let i = 0; i < 28; i++) {
    const a = Math.random() * Math.PI * 2;
    const dist = 36 + Math.random() * 78;
    const rad = 3 + Math.random() * 14;
    ctx.fillStyle = `rgba(${78 + Math.round(Math.random() * 38)}, 8, 10, ${0.55 + Math.random() * 0.35})`;
    ctx.beginPath();
    ctx.ellipse(
      mid + Math.cos(a) * dist,
      mid + Math.sin(a) * dist,
      rad * (0.8 + Math.random() * 0.7),
      rad * 0.75,
      a,
      0,
      Math.PI * 2,
    );
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createRunicCircleTexture(accentHex: string): THREE.CanvasTexture {
  const size = 1024;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const mid = size / 2;

  ctx.clearRect(0, 0, size, size);
  ctx.strokeStyle = accentHex;
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 5;

  ctx.beginPath();
  ctx.arc(mid, mid, 468, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.arc(mid, mid, 422, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(mid, mid, 300, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(mid, mid, 195, 0, Math.PI * 2);
  ctx.stroke();

  // 7-point sovereign star for the seven kingdoms
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  for (let i = 0; i <= 7; i++) {
    const idx = (i * 3) % 7;
    const angle = (idx / 7) * Math.PI * 2 - Math.PI / 2;
    const px = mid + Math.cos(angle) * 418;
    const py = mid + Math.sin(angle) * 418;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();

  // Outer carved runes
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 56; i++) {
    const a = (i / 56) * Math.PI * 2;
    const r0 = i % 8 === 0 ? 424 : 440;
    ctx.beginPath();
    ctx.moveTo(mid + Math.cos(a) * r0, mid + Math.sin(a) * r0);
    ctx.lineTo(mid + Math.cos(a) * 468, mid + Math.sin(a) * 468);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSoftShadowTexture(): THREE.CanvasTexture {
  const size = 128;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 4, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(0,0,0,0.78)');
  grad.addColorStop(0.5, 'rgba(0,0,0,0.34)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

export function createParticleGlowTexture(): THREE.CanvasTexture {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.32, 'rgba(255,255,255,0.68)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(c);
}

export function createKingPortraitTexture(
  name: string,
  subtitle: string,
  cloakHex: string,
  crownHex: string,
  maxAnisotropy = 4,
): THREE.CanvasTexture {
  const w = 256;
  const h = 384;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;

  // Moody dark-oil canvas background
  const bg = ctx.createRadialGradient(w * 0.5, h * 0.36, 18, w * 0.5, h * 0.45, h * 0.65);
  bg.addColorStop(0, '#2a1f2c');
  bg.addColorStop(0.55, '#130e17');
  bg.addColorStop(1, '#07050a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Faint royal halo behind the king's head
  ctx.strokeStyle = crownHex;
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.33, 56, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;

  // Royal cloak & armored shoulders silhouette
  const cloakGrad = ctx.createLinearGradient(w * 0.2, h * 0.45, w * 0.8, h * 0.88);
  cloakGrad.addColorStop(0, cloakHex);
  cloakGrad.addColorStop(1, '#0a070d');
  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(w * 0.14, h * 0.86);
  ctx.quadraticCurveTo(w * 0.18, h * 0.5, w * 0.5, h * 0.47);
  ctx.quadraticCurveTo(w * 0.82, h * 0.5, w * 0.86, h * 0.86);
  ctx.closePath();
  ctx.fill();

  // Gilded shoulder pauldrons & breastplate chest highlight
  ctx.strokeStyle = crownHex;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(w * 0.24, h * 0.57);
  ctx.quadraticCurveTo(w * 0.5, h * 0.66, w * 0.76, h * 0.57);
  ctx.stroke();

  // Neck & pale/armored sovereign visage
  ctx.fillStyle = '#221c27';
  ctx.fillRect(w * 0.44, h * 0.4, w * 0.12, h * 0.1);
  ctx.fillStyle = '#c8bfb5';
  ctx.beginPath();
  ctx.ellipse(w * 0.5, h * 0.34, 24, 31, 0, 0, Math.PI * 2);
  ctx.fill();
  // Deep shadow over lower face / helm visor
  ctx.fillStyle = 'rgba(12, 8, 18, 0.55)';
  ctx.fillRect(w * 0.38, h * 0.33, w * 0.24, 28);

  // Glowing eyes
  ctx.fillStyle = crownHex;
  ctx.beginPath();
  ctx.arc(w * 0.44, h * 0.32, 3, 0, Math.PI * 2);
  ctx.arc(w * 0.56, h * 0.32, 3, 0, Math.PI * 2);
  ctx.fill();

  // Ornate multi-spired Crown
  ctx.fillStyle = crownHex;
  ctx.beginPath();
  ctx.moveTo(w * 0.36, h * 0.26);
  ctx.lineTo(w * 0.34, h * 0.16);
  ctx.lineTo(w * 0.42, h * 0.22);
  ctx.lineTo(w * 0.5, h * 0.12);
  ctx.lineTo(w * 0.58, h * 0.22);
  ctx.lineTo(w * 0.66, h * 0.16);
  ctx.lineTo(w * 0.64, h * 0.26);
  ctx.closePath();
  ctx.fill();

  // Gilded brass nameplate & inscribed title at bottom
  ctx.fillStyle = 'rgba(16, 12, 20, 0.92)';
  ctx.fillRect(20, h - 54, w - 40, 36);
  ctx.strokeStyle = crownHex;
  ctx.lineWidth = 2;
  ctx.strokeRect(20, h - 54, w - 40, 36);
  ctx.fillStyle = '#f2e6cf';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(name.toUpperCase(), w * 0.5, h - 35);
  ctx.fillStyle = crownHex;
  ctx.font = '11px Georgia, serif';
  ctx.fillText(subtitle, w * 0.5, h - 22);

  // Outer carved oil-frame vignette bevel
  ctx.strokeStyle = 'rgba(214, 178, 108, 0.65)';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, w - 8, h - 8);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createMirrorTexture(tintHex = '#8ea6c8', maxAnisotropy = 4): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  const ctx = c.getContext('2d')!;
  const g = ctx.createLinearGradient(0, 0, size, size);
  g.addColorStop(0, '#1e2736');
  g.addColorStop(0.32, tintHex);
  g.addColorStop(0.48, '#dbe8fa');
  g.addColorStop(0.62, '#41526e');
  g.addColorStop(1, '#141923');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // Diagonal reflection sheen bars
  ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.beginPath();
  ctx.moveTo(40, 0);
  ctx.lineTo(95, 0);
  ctx.lineTo(0, 95);
  ctx.lineTo(0, 40);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(130, 0);
  ctx.lineTo(158, 0);
  ctx.lineTo(0, 158);
  ctx.lineTo(0, 130);
  ctx.closePath();
  ctx.fill();

  // Subtle frost bevel
  ctx.strokeStyle = 'rgba(235, 244, 255, 0.45)';
  ctx.lineWidth = 6;
  ctx.strokeRect(5, 5, size - 10, size - 10);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export function createSkyDome(
  zenithColor: number,
  horizonColor: number,
  emberColor: number,
): THREE.Mesh {
  const geo = new THREE.SphereGeometry(165, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      uZenith: { value: new THREE.Color(zenithColor) },
      uHorizon: { value: new THREE.Color(horizonColor) },
      uEmber: { value: new THREE.Color(emberColor) },
      uTime: { value: 0 },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uZenith;
      uniform vec3 uHorizon;
      uniform vec3 uEmber;
      uniform float uTime;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
          f.y
        );
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y, 0.0, 1.0);
        vec3 col = mix(uHorizon, uZenith, pow(h, 0.52));

        // Multi-octave swirling dark storm cloud banks (Dark Souls / Irithyll sky)
        vec2 cuv = dir.xz / (dir.y + 0.22) * 1.45;
        float c1 = noise(cuv + vec2(uTime * 0.022, uTime * 0.01));
        float c2 = noise(cuv * 2.4 - vec2(uTime * 0.016, -uTime * 0.008));
        float c3 = noise(cuv * 4.8 + vec2(0.0, uTime * 0.02));
        float fbm = c1 * 0.56 + c2 * 0.30 + c3 * 0.14;
        float clouds = smoothstep(0.32, 0.86, fbm) * (1.0 - smoothstep(0.62, 0.98, h));
        col += mix(uHorizon * 0.65, uEmber * 0.32, smoothstep(0.55, 0.9, fbm)) * clouds * 0.72;

        // Eclipse glow band & moonlit rim along the north sky
        vec3 eclipseDir = normalize(vec3(0.0, 0.28, -1.0));
        float northGlow = pow(max(0.0, dot(dir, eclipseDir)), 6.0);
        col += uEmber * northGlow * 0.58;
        col += vec3(0.85, 0.72, 0.55) * pow(max(0.0, dot(dir, eclipseDir)), 28.0) * 0.35;

        // Faint distant storm sheet flicker
        float bolt = smoothstep(0.96, 1.0, sin(uTime * 0.73) * sin(uTime * 1.91));
        col += mix(uHorizon, vec3(0.75, 0.72, 0.85), 0.35) * bolt * clouds * 0.28;

        // Subtle fiery horizon ash wash
        float band = pow(1.0 - h, 4.6);
        col += uEmber * band * 0.2;

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

/* -------------------------------------------------------------------------- */
/*  Additional Procedural PBR Texture Sets for Realistic Zones & 3D Props     */
/* -------------------------------------------------------------------------- */

function finalizePbrSet(
  albedo: HTMLCanvasElement,
  bump: HTMLCanvasElement,
  rough: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number,
): StoneFloorTextureSet {
  const cfg = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    return tex;
  };
  return {
    map: cfg(albedo, true),
    bumpMap: cfg(bump, false),
    roughnessMap: cfg(rough, false),
    normalMap: bumpCanvasToNormalTexture(bump, 2.2, repeatX, repeatY, maxAnisotropy),
  };
}

export function createBarkTexture(maxAnisotropy: number): StoneFloorTextureSet {
  const s = 256;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const b = document.createElement('canvas'); b.width = b.height = s;
  const r = document.createElement('canvas'); r.width = r.height = s;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;
  const rCtx = r.getContext('2d')!;

  ctx.fillStyle = '#241c17'; ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#686868'; bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#ececec'; rCtx.fillRect(0, 0, s, s);

  for (let i = 0; i < 65; i++) {
    const x = (i / 65) * s + (Math.random() - 0.5) * 6;
    const w = 2 + Math.random() * 6;
    const shade = 20 + Math.round(Math.random() * 28);
    ctx.fillStyle = `rgb(${shade + 10}, ${shade + 4}, ${shade})`;
    bCtx.fillStyle = `rgb(${95 + Math.round(Math.random() * 120)},${95 + Math.round(Math.random() * 120)},${95 + Math.round(Math.random() * 120)})`;
    let cy = 0;
    ctx.beginPath(); bCtx.beginPath();
    ctx.moveTo(x, cy); bCtx.moveTo(x, cy);
    while (cy < s) {
      cy += 22;
      const nx = x + Math.sin(cy * 0.08 + i) * 5;
      ctx.lineTo(nx, cy); bCtx.lineTo(nx, cy);
    }
    ctx.lineWidth = w; ctx.stroke();
    bCtx.lineWidth = w; bCtx.stroke();
  }

  // Deep vertical bark crevices + moss patches
  for (let i = 0; i < 38; i++) {
    const x = Math.random() * s;
    ctx.strokeStyle = 'rgba(8,6,5,0.72)';
    bCtx.strokeStyle = '#121212';
    ctx.lineWidth = 1.5 + Math.random() * 2;
    bCtx.lineWidth = 2.2;
    ctx.beginPath(); bCtx.beginPath();
    ctx.moveTo(x, 0); bCtx.moveTo(x, 0);
    for (let y = 0; y <= s; y += 32) {
      const ox = x + (Math.random() - 0.5) * 9;
      ctx.lineTo(ox, y); bCtx.lineTo(ox, y);
    }
    ctx.stroke(); bCtx.stroke();
  }

  for (let i = 0; i < 14; i++) {
    const mx = Math.random() * s;
    const my = Math.random() * s;
    const rad = 14 + Math.random() * 26;
    const mg = ctx.createRadialGradient(mx, my, 2, mx, my, rad);
    mg.addColorStop(0, 'rgba(42, 62, 36, 0.52)');
    mg.addColorStop(1, 'rgba(42, 62, 36, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(mx, my, rad, 0, Math.PI * 2); ctx.fill();
  }

  return finalizePbrSet(c, b, r, 2, 4, maxAnisotropy);
}

export function createDarkOakTexture(maxAnisotropy: number): StoneFloorTextureSet {
  const s = 256;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const b = document.createElement('canvas'); b.width = b.height = s;
  const r = document.createElement('canvas'); r.width = r.height = s;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;
  const rCtx = r.getContext('2d')!;

  ctx.fillStyle = '#18110c'; ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#181818'; bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#c8c8c8'; rCtx.fillRect(0, 0, s, s);

  const planks = 6;
  const ph = s / planks;
  for (let p = 0; p < planks; p++) {
    const y = p * ph;
    const h = Math.sin(p * 17.3) * 0.5 + 0.5;
    const rr = Math.round(48 + h * 26);
    const gg = Math.round(32 + h * 18);
    const bb = Math.round(22 + h * 14);
    ctx.fillStyle = `rgb(${rr},${gg},${bb})`;
    ctx.fillRect(0, y + 2, s, ph - 4);
    bCtx.fillStyle = `rgb(${150 + Math.round(h * 45)},${150 + Math.round(h * 45)},${150 + Math.round(h * 45)})`;
    bCtx.fillRect(0, y + 2, s, ph - 4);
    const rv = Math.round(148 + h * 65);
    rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
    rCtx.fillRect(0, y + 2, s, ph - 4);

    // Fine wood grain fibers + chamfered plank highlight
    ctx.fillStyle = 'rgba(210,165,120,0.08)';
    ctx.fillRect(0, y + 2, s, 2.5);
    ctx.fillStyle = 'rgba(0,0,0,0.42)';
    ctx.fillRect(0, y + ph - 5, s, 3);
    for (let g = 0; g < 22; g++) {
      const gy = y + 4 + Math.random() * (ph - 8);
      ctx.strokeStyle = g % 2 === 0 ? 'rgba(18,10,6,0.42)' : 'rgba(145,108,74,0.2)';
      ctx.lineWidth = 0.8 + Math.random() * 1.1;
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.bezierCurveTo(s * 0.33, gy + (Math.random() - 0.5) * 5, s * 0.66, gy + (Math.random() - 0.5) * 5, s, gy);
      ctx.stroke();
    }
    // Natural oval timber knot
    const kx = 48 + ((p * 83) % (s - 96));
    const ky = y + ph * (0.35 + (p % 2) * 0.28);
    ctx.strokeStyle = 'rgba(18,11,7,0.52)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(kx, ky, 10, 4.5, 0.08, 0, Math.PI * 2);
    ctx.stroke();

    // Iron nails at plank ends
    ctx.fillStyle = '#18161b';
    bCtx.fillStyle = '#f4f4f4';
    for (const nx of [10, s - 10]) {
      ctx.beginPath(); ctx.arc(nx, y + ph * 0.35, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(nx, y + ph * 0.72, 2.4, 0, Math.PI * 2); ctx.fill();
      bCtx.beginPath(); bCtx.arc(nx, y + ph * 0.35, 2.4, 0, Math.PI * 2); bCtx.fill();
      bCtx.beginPath(); bCtx.arc(nx, y + ph * 0.72, 2.4, 0, Math.PI * 2); bCtx.fill();
    }
  }

  return finalizePbrSet(c, b, r, 2, 2, maxAnisotropy);
}

export function createForestFloorTexture(maxAnisotropy: number): StoneFloorTextureSet {
  const s = 512;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const b = document.createElement('canvas'); b.width = b.height = s;
  const r = document.createElement('canvas'); r.width = r.height = s;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;
  const rCtx = r.getContext('2d')!;

  ctx.fillStyle = '#171915'; ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#707070'; bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#e0e0e0'; rCtx.fillRect(0, 0, s, s);

  // Mossy soil blotches
  for (let i = 0; i < 48; i++) {
    const x = Math.random() * s;
    const y = Math.random() * s;
    const rad = 28 + Math.random() * 68;
    const isMoss = Math.random() > 0.45;
    const g = ctx.createRadialGradient(x, y, 4, x, y, rad);
    if (isMoss) {
      g.addColorStop(0, 'rgba(34, 48, 32, 0.56)');
      g.addColorStop(1, 'rgba(20, 26, 18, 0)');
    } else {
      g.addColorStop(0, 'rgba(42, 34, 26, 0.55)');
      g.addColorStop(1, 'rgba(20, 16, 12, 0)');
    }
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
  }

  // Wet muddy sheen pockets
  for (let i = 0; i < 7; i++) {
    const x = Math.random() * s;
    const y = Math.random() * s;
    const rad = 28 + Math.random() * 52;
    const rg = rCtx.createRadialGradient(x, y, 4, x, y, rad);
    rg.addColorStop(0, 'rgba(55,55,55,0.85)');
    rg.addColorStop(1, 'rgba(215,215,215,0)');
    rCtx.fillStyle = rg;
    rCtx.beginPath(); rCtx.arc(x, y, rad, 0, Math.PI * 2); rCtx.fill();
  }

  // Embedded roots & twigs
  for (let i = 0; i < 36; i++) {
    let x = Math.random() * s;
    let y = Math.random() * s;
    ctx.strokeStyle = 'rgba(24, 18, 12, 0.72)';
    bCtx.strokeStyle = '#c8c8c8';
    ctx.lineWidth = 2 + Math.random() * 2.5;
    bCtx.lineWidth = 3;
    ctx.beginPath(); bCtx.beginPath();
    ctx.moveTo(x, y); bCtx.moveTo(x, y);
    for (let k = 0; k < 5; k++) {
      x += (Math.random() - 0.5) * 44;
      y += (Math.random() - 0.5) * 44;
      ctx.lineTo(x, y); bCtx.lineTo(x, y);
    }
    ctx.stroke(); bCtx.stroke();
  }

  // Fallen dead leaves & ash pebbles
  for (let i = 0; i < 1600; i++) {
    const x = Math.random() * s;
    const y = Math.random() * s;
    const w = 1.5 + Math.random() * 3.5;
    const roll = Math.random();
    if (roll > 0.72) ctx.fillStyle = 'rgba(72, 46, 28, 0.5)';
    else if (roll > 0.42) ctx.fillStyle = 'rgba(42, 54, 34, 0.45)';
    else ctx.fillStyle = 'rgba(10, 10, 10, 0.36)';
    ctx.fillRect(x, y, w, w * 0.7);
    bCtx.fillStyle = roll > 0.5 ? 'rgba(215,215,215,0.22)' : 'rgba(25,25,25,0.25)';
    bCtx.fillRect(x, y, w, w);
  }

  return finalizePbrSet(c, b, r, 10, 10, maxAnisotropy);
}

export function createRoofSlateTexture(maxAnisotropy: number): StoneFloorTextureSet {
  const s = 256;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const b = document.createElement('canvas'); b.width = b.height = s;
  const r = document.createElement('canvas'); r.width = r.height = s;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;
  const rCtx = r.getContext('2d')!;

  ctx.fillStyle = '#0e0f14'; ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#181818'; bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#909090'; rCtx.fillRect(0, 0, s, s);

  const rows = 8;
  const rh = s / rows;
  const cols = 6;
  const cw = s / cols;

  for (let row = 0; row < rows; row++) {
    const off = row % 2 === 0 ? 0 : cw * 0.5;
    for (let col = -1; col <= cols; col++) {
      const x = col * cw + off;
      const y = row * rh;
      const h = Math.sin(row * 11.7 + col * 23.1) * 0.5 + 0.5;
      const v = Math.round(30 + h * 26);
      ctx.fillStyle = `rgb(${v},${v + 2},${v + 9})`;
      ctx.fillRect(x + 1, y + 1, cw - 2, rh - 2);
      ctx.fillStyle = 'rgba(255,255,255,0.06)';
      ctx.fillRect(x + 1, y + 1, cw - 2, 3);
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.fillRect(x + 1, y + rh - 4, cw - 2, 3);

      const bv = Math.round(120 + h * 90);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x + 1, y + 1, cw - 2, rh - 2);

      const rv = Math.round(95 + h * 85);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x + 1, y + 1, cw - 2, rh - 2);
    }
  }

  return finalizePbrSet(c, b, r, 3, 2, maxAnisotropy);
}

export function createBannerTapestryTexture(
  accentHex: string,
  maxAnisotropy: number,
): StoneFloorTextureSet {
  const w = 256;
  const h = 512;
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const b = document.createElement('canvas'); b.width = w; b.height = h;
  const r = document.createElement('canvas'); r.width = w; r.height = h;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;
  const rCtx = r.getContext('2d')!;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#421218');
  grad.addColorStop(0.55, '#2b0b12');
  grad.addColorStop(1, '#120508');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  bCtx.fillStyle = '#808080'; bCtx.fillRect(0, 0, w, h);
  rCtx.fillStyle = '#d8d8d8'; rCtx.fillRect(0, 0, w, h);

  // Subtle woven fabric linen grid
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let y = 0; y < h; y += 4) ctx.fillRect(0, y, w, 1);
  for (let x = 0; x < w; x += 4) ctx.fillRect(x, 0, 1, h);

  // Gold embroidered border
  ctx.strokeStyle = '#c8a86b';
  ctx.lineWidth = 7;
  ctx.strokeRect(18, 18, w - 36, h - 64);
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(30, 30, w - 60, h - 88);

  // Sovereign heraldic emblem
  ctx.save();
  ctx.translate(w / 2, h * 0.44);
  ctx.strokeStyle = '#d8bc82';
  ctx.fillStyle = '#d8bc82';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, -108); ctx.lineTo(54, -18); ctx.lineTo(0, 118); ctx.lineTo(-54, -18);
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-42, -52); ctx.lineTo(-26, -78); ctx.lineTo(0, -56); ctx.lineTo(26, -78); ctx.lineTo(42, -52);
  ctx.lineTo(36, -30); ctx.lineTo(-36, -30); ctx.closePath();
  ctx.fill();
  ctx.beginPath(); ctx.arc(0, 18, 14, 0, Math.PI * 2); ctx.fillStyle = accentHex; ctx.fill();
  ctx.restore();

  bCtx.strokeStyle = '#f2f2f2';
  bCtx.lineWidth = 7;
  bCtx.strokeRect(18, 18, w - 36, h - 64);
  rCtx.strokeStyle = '#505050';
  rCtx.lineWidth = 7;
  rCtx.strokeRect(18, 18, w - 36, h - 64);

  return finalizePbrSet(c, b, r, 1, 1, maxAnisotropy);
}

export function createCarpetRunnerTexture(
  accentHex: string,
  maxAnisotropy: number,
): StoneFloorTextureSet {
  const s = 512;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const b = document.createElement('canvas'); b.width = b.height = s;
  const r = document.createElement('canvas'); r.width = r.height = s;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;
  const rCtx = r.getContext('2d')!;

  ctx.fillStyle = '#3c0f16'; ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#909090'; bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#e4e4e4'; rCtx.fillRect(0, 0, s, s);

  // Side gold brocade borders
  ctx.fillStyle = '#c8a86b';
  ctx.fillRect(16, 0, 16, s);
  ctx.fillRect(s - 32, 0, 16, s);
  ctx.fillStyle = '#1d070a';
  ctx.fillRect(40, 0, 8, s);
  ctx.fillRect(s - 48, 0, 8, s);

  // Repeating diamond medallions
  ctx.strokeStyle = '#c8a86b';
  ctx.lineWidth = 4;
  for (let y = 64; y < s; y += 128) {
    ctx.beginPath();
    ctx.moveTo(s / 2, y - 46);
    ctx.lineTo(s / 2 + 78, y);
    ctx.lineTo(s / 2, y + 46);
    ctx.lineTo(s / 2 - 78, y);
    ctx.closePath();
    ctx.stroke();

    ctx.fillStyle = accentHex;
    ctx.globalAlpha = 0.25;
    ctx.fill();
    ctx.globalAlpha = 1;

    ctx.beginPath();
    ctx.arc(s / 2, y, 11, 0, Math.PI * 2);
    ctx.fillStyle = '#d8bc82';
    ctx.fill();
  }

  // Velvet wear & weave noise
  for (let i = 0; i < 4200; i++) {
    const x = Math.random() * s;
    const y = Math.random() * s;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(0,0,0,0.16)' : 'rgba(255,215,180,0.04)';
    ctx.fillRect(x, y, 2, 2);
    bCtx.fillStyle = Math.random() > 0.5 ? 'rgba(210,210,210,0.15)' : 'rgba(60,60,60,0.2)';
    bCtx.fillRect(x, y, 2, 2);
  }

  return finalizePbrSet(c, b, r, 1, 6, maxAnisotropy);
}

export function createStainedGlassTexture(accentHex: string): THREE.CanvasTexture {
  const s = 512;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const ctx = c.getContext('2d')!;
  const mid = s / 2;

  ctx.fillStyle = '#09070d';
  ctx.fillRect(0, 0, s, s);

  const g = ctx.createRadialGradient(mid, mid, 14, mid, mid, 240);
  g.addColorStop(0, '#ffd89a');
  g.addColorStop(0.28, accentHex);
  g.addColorStop(0.68, '#38154a');
  g.addColorStop(1, '#09070d');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(mid, mid, 236, 0, Math.PI * 2); ctx.fill();

  // Jewel petal panes
  const petals = 12;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    ctx.save();
    ctx.translate(mid, mid);
    ctx.rotate(a);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(235, 85, 65, 0.72)' : 'rgba(130, 95, 235, 0.72)';
    ctx.beginPath();
    ctx.moveTo(0, 32);
    ctx.quadraticCurveTo(38, 128, 0, 210);
    ctx.quadraticCurveTo(-38, 128, 0, 32);
    ctx.fill();
    ctx.strokeStyle = '#0b0910';
    ctx.lineWidth = 7;
    ctx.stroke();
    ctx.restore();
  }

  // Concentric iron stone tracery rings
  ctx.strokeStyle = '#0c0a12';
  for (const [rad, lw] of [[236, 16], [156, 10], [88, 9], [36, 8]]) {
    ctx.lineWidth = lw;
    ctx.beginPath(); ctx.arc(mid, mid, rad, 0, Math.PI * 2); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createMossyStoneTexture(maxAnisotropy: number): StoneFloorTextureSet {
  const base = createGothicStoneWallTexture(maxAnisotropy);
  const c = base.map.image as HTMLCanvasElement;
  const ctx = c.getContext('2d')!;
  const s = c.width;

  for (let i = 0; i < 18; i++) {
    const mx = Math.random() * s;
    const my = s * (0.42 + Math.random() * 0.58);
    const rad = 16 + Math.random() * 38;
    const mg = ctx.createRadialGradient(mx, my, 2, mx, my, rad);
    mg.addColorStop(0, 'rgba(42, 68, 36, 0.55)');
    mg.addColorStop(1, 'rgba(26, 40, 22, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(mx, my, rad, 0, Math.PI * 2); ctx.fill();
  }
  base.map.needsUpdate = true;
  return base;
}

export function createMarbleReliefTexture(
  baseColor: string,
  accentHex: string,
  maxAnisotropy: number,
): StoneFloorTextureSet {
  const s = 512;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const b = document.createElement('canvas'); b.width = b.height = s;
  const r = document.createElement('canvas'); r.width = r.height = s;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;
  const rCtx = r.getContext('2d')!;

  ctx.fillStyle = baseColor; ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#c8c8c8'; bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#525252'; rCtx.fillRect(0, 0, s, s);

  const tiles = 4;
  const tw = s / tiles;
  for (let ty = 0; ty < tiles; ty++) {
    for (let tx = 0; tx < tiles; tx++) {
      const dark = (tx + ty) % 2 === 0;
      ctx.fillStyle = dark ? 'rgba(8,6,14,0.52)' : 'rgba(255,245,230,0.09)';
      ctx.fillRect(tx * tw + 2, ty * tw + 2, tw - 4, tw - 4);
      ctx.strokeStyle = accentHex;
      ctx.globalAlpha = 0.34;
      ctx.lineWidth = 2.4;
      ctx.strokeRect(tx * tw + 6, ty * tw + 6, tw - 12, tw - 12);
      ctx.globalAlpha = 0.16;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(tx * tw + 14, ty * tw + 14, tw - 28, tw - 28);
      ctx.globalAlpha = 1;

      bCtx.strokeStyle = '#242424';
      bCtx.lineWidth = 5;
      bCtx.strokeRect(tx * tw, ty * tw, tw, tw);

      rCtx.fillStyle = dark ? '#343434' : '#686868';
      rCtx.fillRect(tx * tw + 3, ty * tw + 3, tw - 6, tw - 6);
    }
  }

  // Polished marble & faint gilt veins
  for (let i = 0; i < 34; i++) {
    let vx = Math.random() * s;
    let vy = Math.random() * s;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(218,184,116,0.22)' : 'rgba(215,210,226,0.14)';
    ctx.lineWidth = 0.9 + Math.random() * 1.5;
    ctx.beginPath(); ctx.moveTo(vx, vy);
    for (let k = 0; k < 7; k++) {
      vx += (Math.random() - 0.5) * 68;
      vy += (Math.random() - 0.5) * 68;
      ctx.lineTo(vx, vy);
    }
    ctx.stroke();
  }

  return finalizePbrSet(c, b, r, 6, 6, maxAnisotropy);
}

export function createSkinFaceTexture(
  baseHex: string,
  cheekHex: string,
  lipHex: string,
  browHex: string,
  maxAnisotropy: number,
  options?: { stubble?: boolean; scar?: boolean; weathered?: boolean },
): { map: THREE.CanvasTexture; roughnessMap: THREE.CanvasTexture; normalMap: THREE.CanvasTexture } {
  const s = 512;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const b = document.createElement('canvas'); b.width = b.height = s;
  const r = document.createElement('canvas'); r.width = r.height = s;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;
  const rCtx = r.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = options?.weathered ? '#b8b8b8' : '#8f8f8f';
  rCtx.fillRect(0, 0, s, s);

  // Subtle organic skin pores & tonal variation (+ bump micro-pores for normalMap)
  for (let i = 0; i < 1400; i++) {
    const px = Math.random() * s;
    const py = Math.random() * s;
    const pr = 1 + Math.random() * 2.5;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,245,250,0.032)' : 'rgba(60,35,48,0.038)';
    ctx.fillRect(px, py, pr, pr);
    bCtx.fillStyle = i % 2 === 0 ? 'rgba(155,155,155,0.2)' : 'rgba(102,102,102,0.22)';
    bCtx.fillRect(px, py, pr, pr);
  }

  // Face center UV on SphereGeometry faces +X/-Z; we orient face UV cleanly at u=0.5, v=0.5
  const cx = s * 0.5;
  const cy = s * 0.48;

  // Soft temple & jawline ambient occlusion
  const ao = ctx.createRadialGradient(cx, cy, s * 0.14, cx, cy, s * 0.46);
  ao.addColorStop(0, 'rgba(0,0,0,0)');
  ao.addColorStop(1, 'rgba(24,14,26,0.34)');
  ctx.fillStyle = ao;
  ctx.fillRect(0, 0, s, s);

  // Rosy/cool cheekbone contour
  [-0.085, 0.085].forEach((ox) => {
    const cg = ctx.createRadialGradient(cx + s * ox, cy + s * 0.055, 2, cx + s * ox, cy + s * 0.055, s * 0.08);
    cg.addColorStop(0, cheekHex);
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.beginPath(); ctx.arc(cx + s * ox, cy + s * 0.055, s * 0.08, 0, Math.PI * 2); ctx.fill();

    // Soft under-eye shadow & sunken gothic socket
    const eg = ctx.createRadialGradient(cx + s * (ox * 0.72), cy - s * 0.02, 2, cx + s * (ox * 0.72), cy - s * 0.02, s * 0.058);
    eg.addColorStop(0, options?.weathered ? 'rgba(18,12,22,0.58)' : 'rgba(54,28,46,0.42)');
    eg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eg;
    ctx.beginPath(); ctx.arc(cx + s * (ox * 0.72), cy - s * 0.02, s * 0.058, 0, Math.PI * 2); ctx.fill();

    // Painted dark upper eyelid lash line
    ctx.strokeStyle = '#0e0a12';
    ctx.lineWidth = 4;
    ctx.beginPath();
    const ex = cx + s * (ox * 0.72);
    const ey = cy - s * 0.025;
    ctx.moveTo(ex - s * 0.032, ey + 3);
    ctx.quadraticCurveTo(ex, ey - 10, ex + s * 0.032, ey + 3);
    ctx.stroke();

    // Sharp sculpted eyebrow
    const dir = ox < 0 ? -1 : 1;
    ctx.strokeStyle = browHex;
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - dir * s * 0.028, ey - s * 0.036);
    ctx.quadraticCurveTo(ex, ey - s * 0.054, ex + dir * s * 0.038, ey - s * 0.038);
    ctx.stroke();

    // Cheek specular highlight in roughness map
    rCtx.fillStyle = '#5e5e5e';
    rCtx.beginPath(); rCtx.arc(cx + s * ox, cy + s * 0.04, s * 0.04, 0, Math.PI * 2); rCtx.fill();
  });

  // Subtle nose bridge highlight & nostril shadows
  const noseGrad = ctx.createLinearGradient(cx, cy - s * 0.02, cx, cy + s * 0.065);
  noseGrad.addColorStop(0, 'rgba(255,255,255,0.2)');
  noseGrad.addColorStop(1, 'rgba(255,255,255,0.04)');
  ctx.fillStyle = noseGrad;
  ctx.fillRect(cx - 5, cy - s * 0.015, 10, s * 0.08);
  ctx.fillStyle = 'rgba(42,24,36,0.45)';
  ctx.beginPath(); ctx.ellipse(cx - 8, cy + s * 0.068, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 8, cy + s * 0.068, 5, 3, 0, 0, Math.PI * 2); ctx.fill();

  // Philtrum & natural sculpted lips
  ctx.fillStyle = 'rgba(55,32,44,0.22)';
  ctx.fillRect(cx - 4, cy + s * 0.075, 8, s * 0.025);
  ctx.fillStyle = lipHex;
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.046, cy + s * 0.118);
  ctx.quadraticCurveTo(cx - s * 0.016, cy + s * 0.1, cx, cy + s * 0.11);
  ctx.quadraticCurveTo(cx + s * 0.016, cy + s * 0.1, cx + s * 0.046, cy + s * 0.118);
  ctx.quadraticCurveTo(cx, cy + s * 0.142, cx - s * 0.046, cy + s * 0.118);
  ctx.fill();
  ctx.strokeStyle = 'rgba(32,12,20,0.68)';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - s * 0.044, cy + s * 0.119);
  ctx.quadraticCurveTo(cx, cy + s * 0.125, cx + s * 0.044, cy + s * 0.119);
  ctx.stroke();

  if (options?.stubble) {
    ctx.fillStyle = 'rgba(20,16,22,0.28)';
    for (let i = 0; i < 600; i++) {
      const sx = cx + (Math.random() - 0.5) * s * 0.22;
      const sy = cy + s * 0.08 + Math.random() * s * 0.14;
      ctx.fillRect(sx, sy, 1.5, 2.5);
    }
  }
  if (options?.scar) {
    ctx.strokeStyle = 'rgba(115,38,48,0.68)';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.048, cy - s * 0.075);
    ctx.lineTo(cx + s * 0.068, cy + s * 0.082);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(240,210,218,0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.052, cy - s * 0.075);
    ctx.lineTo(cx + s * 0.072, cy + s * 0.082);
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = maxAnisotropy;
  const roughnessMap = new THREE.CanvasTexture(r);
  roughnessMap.anisotropy = maxAnisotropy;
  const normalMap = bumpCanvasToNormalTexture(b, 1.35, 1, 1, maxAnisotropy);
  return { map, roughnessMap, normalMap };
}

export function createHairStrandTexture(
  baseHex: string,
  highlightHex: string,
  maxAnisotropy: number,
): StoneFloorTextureSet {
  const s = 512;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const b = document.createElement('canvas'); b.width = b.height = s;
  const r = document.createElement('canvas'); r.width = r.height = s;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;
  const rCtx = r.getContext('2d')!;

  ctx.fillStyle = baseHex; ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#666666'; bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#6a6a6a'; rCtx.fillRect(0, 0, s, s);

  for (let i = 0; i < 420; i++) {
    const x = Math.random() * s;
    const w = 0.8 + Math.random() * 2.4;
    const bright = Math.random() > 0.78;
    ctx.strokeStyle = bright ? highlightHex : 'rgba(6,4,10,0.48)';
    ctx.globalAlpha = bright ? 0.28 + Math.random() * 0.24 : 0.45;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.bezierCurveTo(x + (Math.random() - 0.5) * 16, s * 0.35, x + (Math.random() - 0.5) * 16, s * 0.65, x, s);
    ctx.stroke();

    bCtx.strokeStyle = bright ? '#e0e0e0' : '#282828';
    bCtx.lineWidth = w;
    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    bCtx.lineTo(x + (Math.random() - 0.5) * 6, s);
    bCtx.stroke();

    rCtx.strokeStyle = bright ? '#383838' : '#8c8c8c';
    rCtx.lineWidth = w;
    rCtx.beginPath();
    rCtx.moveTo(x, 0);
    rCtx.lineTo(x, s);
    rCtx.stroke();
  }
  ctx.globalAlpha = 1;

  // Silky horizontal anisotropic hair-sheen band
  const sheen = ctx.createLinearGradient(0, s * 0.22, 0, s * 0.52);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.5, 'rgba(200,192,225,0.16)');
  sheen.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, s * 0.22, s, s * 0.3);

  return finalizePbrSet(c, b, r, 2, 1, maxAnisotropy);
}

export function createEngravedArmorTexture(
  baseHex: string,
  trimHex: string,
  maxAnisotropy: number,
): StoneFloorTextureSet {
  const s = 512;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const b = document.createElement('canvas'); b.width = b.height = s;
  const r = document.createElement('canvas'); r.width = r.height = s;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;
  const rCtx = r.getContext('2d')!;

  ctx.fillStyle = baseHex; ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#909090'; bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#4a4a4a'; rCtx.fillRect(0, 0, s, s);

  // Subtle hammered steel micro-noise, Damascus bands & battle scratches
  for (let i = 0; i < 620; i++) {
    const px = Math.random() * s;
    const py = Math.random() * s;
    const rad = 2 + Math.random() * 14;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,0,0,0.08)';
    ctx.beginPath(); ctx.arc(px, py, rad, 0, Math.PI * 2); ctx.fill();
    bCtx.fillStyle = i % 2 === 0 ? 'rgba(220,220,220,0.06)' : 'rgba(30,30,30,0.06)';
    bCtx.beginPath(); bCtx.arc(px, py, rad, 0, Math.PI * 2); bCtx.fill();
  }
  for (let i = 0; i < 130; i++) {
    const sx = Math.random() * s;
    const sy = Math.random() * s;
    const ang = (Math.random() - 0.5) * 2.4;
    const len = 18 + Math.random() * 72;
    ctx.strokeStyle = 'rgba(225,220,238,0.2)';
    ctx.lineWidth = 0.85;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len); ctx.stroke();
    rCtx.strokeStyle = '#1e1e1e';
    rCtx.beginPath(); rCtx.moveTo(sx, sy); rCtx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len); rCtx.stroke();
    bCtx.strokeStyle = '#4e4e4e';
    bCtx.beginPath(); bCtx.moveTo(sx, sy); bCtx.lineTo(sx + Math.cos(ang) * len, sy + Math.sin(ang) * len); bCtx.stroke();
  }

  // Embossed gothic plate seams, crevice AO shadowing & ornamental filigree scrolls
  ctx.lineWidth = 4.5;
  for (let row = 0; row < 4; row++) {
    const y = (row + 0.5) * (s / 4);
    // Dark recessed crease AO shadow beside seam
    ctx.strokeStyle = 'rgba(0,0,0,0.52)';
    ctx.lineWidth = 9;
    ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.moveTo(0, y + 2); ctx.lineTo(s, y + 2); ctx.stroke();

    ctx.strokeStyle = trimHex;
    ctx.lineWidth = 4.0;
    ctx.globalAlpha = 0.58;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(s, y); ctx.stroke();
    bCtx.strokeStyle = '#383838'; bCtx.lineWidth = 9;
    bCtx.beginPath(); bCtx.moveTo(0, y + 2); bCtx.lineTo(s, y + 2); bCtx.stroke();
    bCtx.strokeStyle = '#f2f2f2'; bCtx.lineWidth = 4.5;
    bCtx.beginPath(); bCtx.moveTo(0, y); bCtx.lineTo(s, y); bCtx.stroke();
    rCtx.strokeStyle = '#242424'; rCtx.lineWidth = 4.5;
    rCtx.beginPath(); rCtx.moveTo(0, y); rCtx.lineTo(s, y); rCtx.stroke();

    for (let col = 0; col < 4; col++) {
      const x = (col + 0.5) * (s / 4);
      // Pointed gothic filigree diamond emblem + inner quatrefoil & acanthus curls
      ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(x, y - 34);
      ctx.quadraticCurveTo(x + 28, y, x, y + 34);
      ctx.quadraticCurveTo(x - 28, y, x, y - 34);
      ctx.stroke();

      ctx.strokeStyle = trimHex; ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.moveTo(x, y - 34);
      ctx.quadraticCurveTo(x + 28, y, x, y + 34);
      ctx.quadraticCurveTo(x - 28, y, x, y - 34);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x, y, 8.5, 0, Math.PI * 2);
      ctx.stroke();
      // Diagonal inner tracery cross-ribs
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 16, y); ctx.lineTo(x + 16, y);
      ctx.moveTo(x, y - 20); ctx.lineTo(x, y + 20);
      ctx.stroke();

      bCtx.strokeStyle = '#f8f8f8'; bCtx.lineWidth = 3.6;
      bCtx.beginPath();
      bCtx.moveTo(x, y - 34);
      bCtx.quadraticCurveTo(x + 28, y, x, y + 34);
      bCtx.quadraticCurveTo(x - 28, y, x, y - 34);
      bCtx.stroke();
      bCtx.beginPath();
      bCtx.arc(x, y, 8.5, 0, Math.PI * 2);
      bCtx.stroke();

      rCtx.strokeStyle = '#202020'; rCtx.lineWidth = 3.0;
      rCtx.beginPath();
      rCtx.moveTo(x, y - 34);
      rCtx.quadraticCurveTo(x + 28, y, x, y + 34);
      rCtx.quadraticCurveTo(x - 28, y, x, y - 34);
      rCtx.stroke();

      // Forged iron rivets with AO halo
      [x - 42, x + 42].forEach((rx) => {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.beginPath(); ctx.arc(rx, y + 10, 6.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = trimHex;
        ctx.beginPath(); ctx.arc(rx, y + 10, 4.4, 0, Math.PI * 2); ctx.fill();
        bCtx.fillStyle = '#ffffff';
        bCtx.beginPath(); bCtx.arc(rx, y + 10, 4.8, 0, Math.PI * 2); bCtx.fill();
        rCtx.fillStyle = '#181818';
        rCtx.beginPath(); rCtx.arc(rx, y + 10, 4.4, 0, Math.PI * 2); rCtx.fill();
      });
    }
  }
  ctx.globalAlpha = 1;

  return finalizePbrSet(c, b, r, 2, 2, maxAnisotropy);
}

export function createClothWeaveTexture(
  baseHex: string,
  accentHex: string,
  maxAnisotropy: number,
): StoneFloorTextureSet {
  const s = 512;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const b = document.createElement('canvas'); b.width = b.height = s;
  const r = document.createElement('canvas'); r.width = r.height = s;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;
  const rCtx = r.getContext('2d')!;

  ctx.fillStyle = baseHex; ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#7c7c7c'; bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#d8d8d8'; rCtx.fillRect(0, 0, s, s);

  // Fine woven velvet warp & weft threads
  for (let i = 0; i < s; i += 4) {
    ctx.fillStyle = i % 8 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)';
    ctx.fillRect(i, 0, 2, s);
    ctx.fillRect(0, i, s, 2);
    bCtx.fillStyle = i % 8 === 0 ? '#a8a8a8' : '#585858';
    bCtx.fillRect(i, 0, 2, s);
  }

  // Embroidered gothic border near hem (bottom edge)
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.72;
  ctx.fillRect(0, s - 54, s, 6);
  ctx.fillRect(0, s - 22, s, 8);
  for (let x = 16; x < s; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, s - 46);
    ctx.lineTo(x + 12, s - 34);
    ctx.lineTo(x, s - 24);
    ctx.lineTo(x - 12, s - 34);
    ctx.closePath();
    ctx.fill();
    rCtx.fillStyle = '#525252';
    rCtx.fillRect(x - 10, s - 44, 20, 18);
  }
  ctx.globalAlpha = 1;

  // Weathered dark ash gradient along hem
  const grime = ctx.createLinearGradient(0, s * 0.65, 0, s);
  grime.addColorStop(0, 'rgba(0,0,0,0)');
  grime.addColorStop(1, 'rgba(8,6,10,0.52)');
  ctx.fillStyle = grime;
  ctx.fillRect(0, s * 0.65, s, s * 0.35);

  return finalizePbrSet(c, b, r, 1, 1, maxAnisotropy);
}

export function createChainmailTexture(maxAnisotropy: number): StoneFloorTextureSet {
  const s = 256;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const b = document.createElement('canvas'); b.width = b.height = s;
  const r = document.createElement('canvas'); r.width = r.height = s;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;
  const rCtx = r.getContext('2d')!;

  ctx.fillStyle = '#121016'; ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#181818'; bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#9e9e9e'; rCtx.fillRect(0, 0, s, s);

  const stepX = 16;
  const stepY = 12;
  for (let row = -1; row < s / stepY + 2; row++) {
    for (let col = -1; col < s / stepX + 2; col++) {
      const cx = col * stepX + (row % 2 === 0 ? 0 : stepX / 2);
      const cy = row * stepY;
      ctx.strokeStyle = (row + col) % 2 === 0 ? '#787584' : '#585564';
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 7.5, 5.8, row % 2 === 0 ? 0.25 : -0.25, 0, Math.PI * 2);
      ctx.stroke();

      bCtx.strokeStyle = '#efefef';
      bCtx.lineWidth = 3.5;
      bCtx.beginPath();
      bCtx.ellipse(cx, cy, 7.5, 5.8, row % 2 === 0 ? 0.25 : -0.25, 0, Math.PI * 2);
      bCtx.stroke();

      rCtx.strokeStyle = '#363636';
      rCtx.lineWidth = 3;
      rCtx.beginPath();
      rCtx.ellipse(cx, cy, 7.5, 5.8, row % 2 === 0 ? 0.25 : -0.25, 0, Math.PI * 2);
      rCtx.stroke();
    }
  }

  return finalizePbrSet(c, b, r, 3, 3, maxAnisotropy);
}

export function createBoneTexture(maxAnisotropy: number): StoneFloorTextureSet {
  const s = 256;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const b = document.createElement('canvas'); b.width = b.height = s;
  const r = document.createElement('canvas'); r.width = r.height = s;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;
  const rCtx = r.getContext('2d')!;

  ctx.fillStyle = '#c8bca6'; ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#a0a0a0'; bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#b4b4b4'; rCtx.fillRect(0, 0, s, s);

  for (let i = 0; i < 240; i++) {
    const px = Math.random() * s;
    const py = Math.random() * s;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(80,68,54,0.18)' : 'rgba(245,238,220,0.14)';
    ctx.fillRect(px, py, 2 + Math.random() * 6, 8 + Math.random() * 28);
    bCtx.fillStyle = i % 2 === 0 ? '#787878' : '#c8c8c8';
    bCtx.fillRect(px, py, 2, 16);
  }
  // Fine fracture cracks
  for (let i = 0; i < 14; i++) {
    let x = Math.random() * s;
    let y = Math.random() * s;
    ctx.strokeStyle = 'rgba(42,32,26,0.52)';
    ctx.lineWidth = 1.1;
    ctx.beginPath(); ctx.moveTo(x, y);
    for (let k = 0; k < 4; k++) {
      x += (Math.random() - 0.5) * 26;
      y += Math.random() * 24;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  return finalizePbrSet(c, b, r, 1, 1, maxAnisotropy);
}

export function createFurPeltTexture(maxAnisotropy: number): StoneFloorTextureSet {
  const s = 512;
  const c = document.createElement('canvas'); c.width = c.height = s;
  const b = document.createElement('canvas'); b.width = b.height = s;
  const r = document.createElement('canvas'); r.width = r.height = s;
  const ctx = c.getContext('2d')!;
  const bCtx = b.getContext('2d')!;
  const rCtx = r.getContext('2d')!;

  ctx.fillStyle = '#2a2220'; ctx.fillRect(0, 0, s, s);
  bCtx.fillStyle = '#404040'; bCtx.fillRect(0, 0, s, s);
  rCtx.fillStyle = '#dfdfdf'; rCtx.fillRect(0, 0, s, s);

  const tones = ['#1a1414', '#382f2c', '#584c45', '#7c6e64', '#9e9288'];
  for (let i = 0; i < 1400; i++) {
    const x = Math.random() * s;
    const y = Math.random() * s;
    const len = 18 + Math.random() * 34;
    const drift = (Math.random() - 0.5) * 14;
    const tone = tones[Math.floor(Math.random() * tones.length)];
    ctx.strokeStyle = tone;
    ctx.lineWidth = 1.4 + Math.random() * 2.2;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + drift * 0.5, y + len * 0.5, x + drift, y + len); ctx.stroke();

    bCtx.strokeStyle = Math.random() > 0.4 ? '#d8d8d8' : '#262626';
    bCtx.lineWidth = 2;
    bCtx.beginPath(); bCtx.moveTo(x, y); bCtx.lineTo(x + drift, y + len); bCtx.stroke();
  }

  return finalizePbrSet(c, b, r, 2, 1, maxAnisotropy);
}

/**
 * Generates a baked radial ambient/warmth lightmap texture for arena & Bastion floors.
 */
export function createLightmapBakeTexture(): THREE.CanvasTexture {
  const s = 512;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d')!;

  // Cool ambient bounce in corners / outer edges
  ctx.fillStyle = '#484a5e';
  ctx.fillRect(0, 0, s, s);

  // Warm central hearth/oculus glow pool
  const gCenter = ctx.createRadialGradient(s * 0.5, s * 0.5, s * 0.04, s * 0.5, s * 0.5, s * 0.48);
  gCenter.addColorStop(0, '#fff2dc');
  gCenter.addColorStop(0.32, '#c8b498');
  gCenter.addColorStop(0.68, '#726c78');
  gCenter.addColorStop(1, '#323244');
  ctx.fillStyle = gCenter;
  ctx.fillRect(0, 0, s, s);

  // Secondary brazier/sconce light pools around cardinal perimeter
  const poolCoords = [
    [0.2, 0.2],
    [0.8, 0.2],
    [0.2, 0.8],
    [0.8, 0.8],
    [0.5, 0.16],
    [0.5, 0.84],
  ];
  ctx.globalCompositeOperation = 'lighter';
  for (const [px, py] of poolCoords) {
    const pg = ctx.createRadialGradient(s * px, s * py, 4, s * px, s * py, s * 0.18);
    pg.addColorStop(0, 'rgba(255, 196, 118, 0.42)');
    pg.addColorStop(0.5, 'rgba(180, 110, 68, 0.16)');
    pg.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = pg;
    ctx.fillRect(0, 0, s, s);
  }
  ctx.globalCompositeOperation = 'source-over';

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Generates a 4x4 (16-frame) animated painterly flame sprite sheet for Sprite animation.
 */
export function createAnimatedFlameSpriteTexture(): THREE.CanvasTexture {
  const cols = 4;
  const rows = 4;
  const cell = 128;
  const w = cols * cell;
  const h = rows * cell;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  for (let f = 0; f < cols * rows; f++) {
    const col = f % cols;
    const row = Math.floor(f / cols);
    const ox = col * cell;
    const oy = row * cell;
    const phase = (f / (cols * rows)) * Math.PI * 2;
    const cx = ox + cell * 0.5;
    const baseY = oy + cell * 0.9;

    // Outer ember halo
    const halo = ctx.createRadialGradient(cx, baseY - 34, 4, cx, baseY - 38, 52);
    halo.addColorStop(0, 'rgba(255, 165, 64, 0.55)');
    halo.addColorStop(0.55, 'rgba(220, 68, 28, 0.22)');
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, baseY - 38, 52, 0, Math.PI * 2);
    ctx.fill();

    // Animated swirling flame tongues
    for (let t = 0; t < 4; t++) {
      const tp = phase + t * 1.55;
      const sway = Math.sin(tp) * (10 + t * 3);
      const height = 64 + Math.cos(tp * 1.3) * 14 - t * 6;
      const width = 22 - t * 3.5;

      const fg = ctx.createLinearGradient(cx, baseY, cx + sway, baseY - height);
      if (t === 3) {
        fg.addColorStop(0, 'rgba(255, 252, 224, 0.96)');
        fg.addColorStop(0.5, 'rgba(255, 214, 108, 0.85)');
        fg.addColorStop(1, 'rgba(255, 120, 32, 0)');
      } else {
        fg.addColorStop(0, 'rgba(255, 148, 38, 0.92)');
        fg.addColorStop(0.45, 'rgba(232, 72, 24, 0.72)');
        fg.addColorStop(1, 'rgba(110, 18, 12, 0)');
      }
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(cx - width, baseY);
      ctx.quadraticCurveTo(cx - width * 0.9 + sway * 0.4, baseY - height * 0.55, cx + sway, baseY - height);
      ctx.quadraticCurveTo(cx + width * 0.9 + sway * 0.4, baseY - height * 0.5, cx + width, baseY);
      ctx.closePath();
      ctx.fill();
    }

    // Floating sparks
    for (let sp = 0; sp < 5; sp++) {
      const sProg = ((f / 16) + sp * 0.21) % 1;
      const sx = cx + Math.sin(phase * 2 + sp * 2.1) * (16 + sProg * 14);
      const sy = baseY - 18 - sProg * 88;
      const alpha = (1 - sProg) * 0.9;
      ctx.fillStyle = `rgba(255, 232, 160, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2 * (1 - sProg * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(1 / cols, 1 / rows);
  return tex;
}

/**
 * Generates an alpha-cutout Gothic fern/grass/ash-reed clump texture for InstancedMesh foliage.
 */
export function createFoliageAlphaCutoutTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, s, s);

  const bladeCount = 15;
  for (let i = 0; i < bladeCount; i++) {
    const t = i / (bladeCount - 1) - 0.5;
    const baseX = s * 0.5 + t * s * 0.44;
    const h = s * (0.48 + (1 - Math.abs(t) * 1.4) * 0.36 + (Math.sin(i * 4.3) * 0.08));
    const lean = t * s * 0.46 + Math.sin(i * 2.7) * 18;
    const w = 10 + (1 - Math.abs(t)) * 12;

    const grad = ctx.createLinearGradient(baseX, s, baseX + lean, s - h);
    grad.addColorStop(0, '#2a332a');
    grad.addColorStop(0.55, '#4e634c');
    grad.addColorStop(1, '#849a74');
    ctx.fillStyle = grad;

    ctx.beginPath();
    ctx.moveTo(baseX - w * 0.5, s);
    ctx.quadraticCurveTo(baseX - w * 0.1 + lean * 0.45, s - h * 0.58, baseX + lean, s - h);
    ctx.quadraticCurveTo(baseX + w * 0.4 + lean * 0.45, s - h * 0.52, baseX + w * 0.5, s);
    ctx.closePath();
    ctx.fill();

    // Central vein accent
    ctx.strokeStyle = 'rgba(190, 210, 165, 0.45)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(baseX, s - 2);
    ctx.quadraticCurveTo(baseX + lean * 0.45, s - h * 0.55, baseX + lean * 0.9, s - h + 6);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Generates a tileable Gothic mountain & spire silhouette band with alpha for horizon parallax rings.
 */
export function createParallaxHorizonTexture(
  ridgeColor: string,
  spireTint: string,
  maxAnisotropy: number,
): THREE.CanvasTexture {
  const w = 1024;
  const h = 256;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  // Back mountain ridge layer
  ctx.fillStyle = ridgeColor;
  ctx.beginPath();
  ctx.moveTo(0, h);
  for (let x = 0; x <= w; x += 8) {
    const a = (x / w) * Math.PI * 2;
    const ridge =
      h * 0.52 +
      Math.sin(a * 4) * 32 +
      Math.sin(a * 9 + 1.2) * 20 +
      Math.cos(a * 17 + 0.5) * 10;
    ctx.lineTo(x, ridge);
  }
  ctx.lineTo(w, h);
  ctx.closePath();
  ctx.fill();

  // Gothic cathedral spires along the ridge silhouette
  ctx.fillStyle = spireTint;
  const spireCount = 14;
  for (let i = 0; i < spireCount; i++) {
    const sx = ((i + 0.5) / spireCount) * w + Math.sin(i * 3.1) * 18;
    const sw = 10 + (i % 3) * 5;
    const sh = 68 + ((i * 29) % 72);
    ctx.fillRect(sx - sw * 0.5, h - sh, sw, sh);
    ctx.beginPath();
    ctx.moveTo(sx - sw * 0.65, h - sh);
    ctx.lineTo(sx, h - sh - 38 - (i % 2) * 22);
    ctx.lineTo(sx + sw * 0.65, h - sh);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = maxAnisotropy;
  return tex;
}



