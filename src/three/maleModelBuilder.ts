import * as THREE from 'three';
import {
  sampleTorsoPoint,
  getArmFrame,
  getArmRadius,
  getArmCenterPoint,
  NECK_BASE_Y,
} from './anatomyMath';

export interface MaleModelHandle {
  group: THREE.Group;
  dispose: () => void;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * Body skin albedo & micro-pore bump texture (warm lifelike human skin tone).
 */
function createSkinTextures(maxAnisotropy: number) {
  const albedoCanvas = document.createElement('canvas');
  albedoCanvas.width = 512;
  albedoCanvas.height = 512;
  const actx = albedoCanvas.getContext('2d')!;

  actx.fillStyle = '#e3b293';
  actx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3600; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const r = 1 + Math.random() * 3.5;
    const warm = Math.random() > 0.48;
    actx.fillStyle = warm ? 'rgba(204, 134, 102, 0.065)' : 'rgba(246, 208, 182, 0.06)';
    actx.beginPath();
    actx.arc(x, y, r, 0, Math.PI * 2);
    actx.fill();
  }

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = 512;
  bumpCanvas.height = 512;
  const bctx = bumpCanvas.getContext('2d')!;
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 10000; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const v = 112 + Math.floor(Math.random() * 32);
    bctx.fillStyle = `rgb(${v},${v},${v})`;
    bctx.fillRect(x, y, 2, 2);
  }

  const albedoTex = new THREE.CanvasTexture(albedoCanvas);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.RepeatWrapping;
  albedoTex.repeat.set(3, 3);
  albedoTex.anisotropy = maxAnisotropy;

  const bumpTex = new THREE.CanvasTexture(bumpCanvas);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(6, 6);
  bumpTex.anisotropy = maxAnisotropy;

  return { albedoTex, bumpTex };
}

/**
 * Dedicated 1024x1024 anatomical facial albedo texture aligned directly to Three.js
 * SphereGeometry UVs (u = 0.25 is frontal +Z center).
 * Adds natural orbital shading, lip tone, nostril shadow, cheekbone warmth, and clean-cut jaw shadow.
 */
function createFaceAlbedoTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const w = 1024;
  const h = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;

  // Base warm Caucasian/Mediterranean leading-man skin tone
  ctx.fillStyle = '#e3b293';
  ctx.fillRect(0, 0, w, h);

  // Subtle organic skin mottling
  for (let i = 0; i < 4500; i++) {
    const x = Math.random() * w;
    const y = Math.random() * h;
    const r = 2 + Math.random() * 6;
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(205, 136, 102, 0.045)' : 'rgba(248, 212, 188, 0.045)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Helper: map normalized sphere coordinates (nx, ny) on front face to UV canvas pixel
  const frontToPx = (nx: number, ny: number): [number, number] => {
    const nz = Math.sqrt(Math.max(0.01, 1 - nx * nx - ny * ny));
    const phi = Math.atan2(nz, -nx); // PI/2 at nx=0
    const u = phi / (Math.PI * 2);
    const v = 1 - Math.acos(Math.max(-1, Math.min(1, ny))) / Math.PI;
    return [u * w, (1 - v) * h];
  };

  // Subtle forehead & cheekbone warm flush
  const [fCx, fCy] = frontToPx(0, 0.35);
  const fGrad = ctx.createRadialGradient(fCx, fCy, 10, fCx, fCy, 110);
  fGrad.addColorStop(0, 'rgba(246, 206, 180, 0.24)');
  fGrad.addColorStop(1, 'rgba(246, 206, 180, 0)');
  ctx.fillStyle = fGrad;
  ctx.fillRect(0, 0, w, h);

  ([-1, 1] as const).forEach((side) => {
    // Natural orbital eye-socket & lash-line shading
    const [ex, ey] = frontToPx(side * 0.265, 0.115);
    const eyeShadow = ctx.createRadialGradient(ex, ey, 4, ex, ey, 34);
    eyeShadow.addColorStop(0, 'rgba(135, 86, 68, 0.28)');
    eyeShadow.addColorStop(0.6, 'rgba(155, 102, 82, 0.14)');
    eyeShadow.addColorStop(1, 'rgba(155, 102, 82, 0)');
    ctx.fillStyle = eyeShadow;
    ctx.beginPath();
    ctx.arc(ex, ey, 36, 0, Math.PI * 2);
    ctx.fill();

    // Warm healthy cheekbone tint
    const [cx, cy] = frontToPx(side * 0.44, -0.05);
    const cheekGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 52);
    cheekGrad.addColorStop(0, 'rgba(214, 128, 106, 0.20)');
    cheekGrad.addColorStop(1, 'rgba(214, 128, 106, 0)');
    ctx.fillStyle = cheekGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, 52, 0, Math.PI * 2);
    ctx.fill();

    // Subtle nostril wing shadow
    const [nxPx, nyPx] = frontToPx(side * 0.10, -0.18);
    const nosGrad = ctx.createRadialGradient(nxPx, nyPx, 1, nxPx, nyPx, 12);
    nosGrad.addColorStop(0, 'rgba(120, 72, 56, 0.34)');
    nosGrad.addColorStop(1, 'rgba(120, 72, 56, 0)');
    ctx.fillStyle = nosGrad;
    ctx.beginPath();
    ctx.arc(nxPx, nyPx, 12, 0, Math.PI * 2);
    ctx.fill();
  });

  // Subtle clean-cut 5-o'clock jaw/chin shadow (gives realistic adult male maturity)
  const [jawX, jawY] = frontToPx(0, -0.58);
  const jawGrad = ctx.createRadialGradient(jawX, jawY, 20, jawX, jawY, 135);
  jawGrad.addColorStop(0, 'rgba(132, 104, 92, 0.16)');
  jawGrad.addColorStop(0.65, 'rgba(132, 104, 92, 0.10)');
  jawGrad.addColorStop(1, 'rgba(132, 104, 92, 0)');
  ctx.fillStyle = jawGrad;
  ctx.beginPath();
  ctx.ellipse(jawX, jawY, 120, 78, 0, 0, Math.PI * 2);
  ctx.fill();

  // Natural upper & lower lips + subtle mouth line
  const [lipLX] = frontToPx(-0.18, -0.39);
  const [lipRX] = frontToPx(0.18, -0.39);
  const [, lipTopY] = frontToPx(0, -0.34);
  const [lipCX, lipMidY] = frontToPx(0, -0.395);
  const [, lipBotY] = frontToPx(0, -0.45);

  const lipGrad = ctx.createRadialGradient(lipCX, lipMidY, 4, lipCX, lipMidY, 44);
  lipGrad.addColorStop(0, 'rgba(176, 102, 92, 0.55)');
  lipGrad.addColorStop(0.7, 'rgba(184, 112, 100, 0.35)');
  lipGrad.addColorStop(1, 'rgba(184, 112, 100, 0)');
  ctx.fillStyle = lipGrad;
  ctx.beginPath();
  ctx.ellipse(
    lipCX,
    (lipTopY + lipBotY) * 0.5,
    (lipRX - lipLX) * 0.55,
    (lipBotY - lipTopY) * 0.65,
    0,
    0,
    Math.PI * 2
  );
  ctx.fill();

  // Subtle lip parting shadow line
  ctx.strokeStyle = 'rgba(105, 55, 50, 0.45)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(lipLX + 6, lipMidY);
  ctx.quadraticCurveTo(lipCX, lipMidY + 2.5, lipRX - 6, lipMidY);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

/**
 * Photorealistic human-proportioned blue eye texture (natural iris scale & radial stroma fibers).
 */
function createBlueEyeTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  const scleraGrad = ctx.createRadialGradient(256, 256, 30, 256, 256, 256);
  scleraGrad.addColorStop(0, '#fcfaf8');
  scleraGrad.addColorStop(0.65, '#f0e9e2');
  scleraGrad.addColorStop(1, '#d9c2b8');
  ctx.fillStyle = scleraGrad;
  ctx.fillRect(0, 0, 512, 512);

  const cx = 256;
  const cy = 256;
  const irisR = 54; // Authentic anatomical iris diameter

  const irisGrad = ctx.createRadialGradient(cx, cy, 12, cx, cy, irisR);
  irisGrad.addColorStop(0, '#183252');
  irisGrad.addColorStop(0.32, '#2d689b');
  irisGrad.addColorStop(0.70, '#4d92c7');
  irisGrad.addColorStop(0.88, '#26527d');
  irisGrad.addColorStop(1, '#102238');

  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, irisR, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy);
  for (let i = 0; i < 100; i++) {
    const a = (i / 100) * Math.PI * 2;
    ctx.strokeStyle =
      i % 2 === 0 ? 'rgba(176, 221, 255, 0.36)' : 'rgba(15, 42, 72, 0.34)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * 18, Math.sin(a) * 18);
    ctx.lineTo(Math.cos(a) * (irisR - 4), Math.sin(a) * (irisR - 4));
    ctx.stroke();
  }
  ctx.restore();

  // Crisp pupil
  ctx.fillStyle = '#07090e';
  ctx.beginPath();
  ctx.arc(cx, cy, 20, 0, Math.PI * 2);
  ctx.fill();

  // Subtle studio catchlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.beginPath();
  ctx.arc(cx - 12, cy - 13, 5.5, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function createHairTextures(maxAnisotropy: number) {
  const albedo = document.createElement('canvas');
  albedo.width = 512;
  albedo.height = 512;
  const actx = albedo.getContext('2d')!;
  actx.fillStyle = '#331e12';
  actx.fillRect(0, 0, 512, 512);

  const bump = document.createElement('canvas');
  bump.width = 512;
  bump.height = 512;
  const bctx = bump.getContext('2d')!;
  bctx.fillStyle = '#6e6e6e';
  bctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 3200; i++) {
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const len = 18 + Math.random() * 36;
    const shade = Math.random();
    actx.strokeStyle =
      shade > 0.65
        ? 'rgba(98, 62, 38, 0.48)'
        : shade > 0.3
        ? 'rgba(50, 30, 17, 0.58)'
        : 'rgba(24, 14, 8, 0.58)';
    actx.lineWidth = 1.1 + Math.random() * 1.3;
    actx.beginPath();
    actx.moveTo(x, y);
    actx.quadraticCurveTo(x + 3, y + len * 0.5, x + 1, y + len);
    actx.stroke();

    const bv = Math.floor(75 + shade * 110);
    bctx.strokeStyle = `rgb(${bv},${bv},${bv})`;
    bctx.lineWidth = 1.2;
    bctx.beginPath();
    bctx.moveTo(x, y);
    bctx.lineTo(x + 1, y + len);
    bctx.stroke();
  }

  const albedoTex = new THREE.CanvasTexture(albedo);
  albedoTex.colorSpace = THREE.SRGBColorSpace;
  albedoTex.wrapS = THREE.RepeatWrapping;
  albedoTex.wrapT = THREE.RepeatWrapping;
  albedoTex.repeat.set(3, 3);
  albedoTex.anisotropy = maxAnisotropy;

  const bumpTex = new THREE.CanvasTexture(bump);
  bumpTex.wrapS = THREE.RepeatWrapping;
  bumpTex.wrapT = THREE.RepeatWrapping;
  bumpTex.repeat.set(3, 3);
  bumpTex.anisotropy = maxAnisotropy;

  return { albedoTex, bumpTex };
}

/**
 * Classic medium-dark indigo denim texture matching fashion-studio apparel photography.
 */
function createDenimTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#253954';
  ctx.fillRect(0, 0, 256, 256);

  // Classic 3x1 indigo denim twill
  for (let i = -256; i < 512; i += 3) {
    ctx.strokeStyle =
      i % 6 === 0 ? 'rgba(255, 255, 255, 0.055)' : 'rgba(10, 18, 32, 0.14)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }

  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle =
      Math.random() > 0.5 ? 'rgba(148, 178, 214, 0.05)' : 'rgba(12, 22, 38, 0.06)';
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 12);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildTorsoSkinGeometry(): THREE.BufferGeometry {
  const yStart = 0.84;
  const yEnd = 1.555;
  const rings = 44;
  const radial = 56;

  const positions: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const baseSkin = new THREE.Color('#ffffff');
  const shadowTint = new THREE.Color('#edd2c2');

  for (let r = 0; r <= rings; r++) {
    const v = r / rings;
    const y = yStart + (yEnd - yStart) * v;

    for (let s = 0; s <= radial; s++) {
      const u = s / radial;
      const theta = u * Math.PI * 2;
      const p = sampleTorsoPoint(y, theta);

      positions.push(p.x, p.y, p.z);
      uvs.push(u, v);

      const c = baseSkin.clone();
      const underPec =
        Math.exp(-Math.pow((y - 1.245) / 0.028, 2)) * Math.max(0, Math.cos(theta));
      const clavicleShadow =
        Math.exp(-Math.pow((y - 1.485) / 0.022, 2)) * Math.max(0, Math.cos(theta));
      c.lerp(shadowTint, Math.min(1, underPec * 0.25 + clavicleShadow * 0.18));
      colors.push(c.r, c.g, c.b);
    }
  }

  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < radial; s++) {
      const a = r * (radial + 1) + s;
      const b = (r + 1) * (radial + 1) + s;
      const c = (r + 1) * (radial + 1) + (s + 1);
      const d = r * (radial + 1) + (s + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function buildNeckGeometry(): THREE.BufferGeometry {
  const yStart = NECK_BASE_Y - 0.024;
  const yEnd = 1.655;
  const rings = 20;
  const radial = 36;

  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rings; r++) {
    const v = r / rings;
    const y = yStart + (yEnd - yStart) * v;

    const centerZ = -0.008 + v * 0.018;
    const flare = Math.pow(1 - v, 2.1) * 0.020;
    const rx = 0.058 + flare;
    const rz = 0.056 + flare * 0.85;

    for (let s = 0; s <= radial; s++) {
      const u = s / radial;
      const theta = u * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);

      const x = rx * sinT;
      let z = centerZ + rz * cosT;

      if (cosT > 0) {
        const scm = Math.exp(-Math.pow((Math.abs(sinT) - 0.42 + v * 0.15) / 0.16, 2));
        z += scm * 0.0042 * (1 - v * 0.4);
        const adams =
          Math.exp(-Math.pow(sinT / 0.18, 2)) *
          Math.exp(-Math.pow((v - 0.56) / 0.15, 2));
        z += adams * 0.0045;
      }

      positions.push(x, y, z);
      uvs.push(u, v);
    }
  }

  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < radial; s++) {
      const a = r * (radial + 1) + s;
      const b = (r + 1) * (radial + 1) + s;
      const c = (r + 1) * (radial + 1) + (s + 1);
      const d = r * (radial + 1) + (s + 1);
      indices.push(a, d, b);
      indices.push(b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * High-resolution (96x72) sculpted adult male leading-man head:
 * strong square jawline, cheekbones, brow ridge, recessed orbital sockets,
 * sculpted nose bridge/tip/nostrils, philtrum & lips, chin, and clean mandibular underside.
 */
function buildSculptedHeadGeometry(): THREE.BufferGeometry {
  const segW = 96;
  const segH = 72;
  const geo = new THREE.SphereGeometry(1, segW, segH);
  const pos = geo.attributes.position;

  const centerY = 1.728;
  const centerZ = 0.011;

  for (let i = 0; i < pos.count; i++) {
    const nx = pos.getX(i);
    const ny = pos.getY(i);
    const nz = pos.getZ(i);

    let x = nx * 0.076;
    let y = ny * 0.114;
    let z = nz * 0.097;

    // Strong masculine jawline & clean mandibular chin taper
    if (ny < 0.06) {
      const jawCorner =
        Math.exp(-Math.pow((Math.abs(nx) - 0.64) / 0.22, 2)) *
        smoothstep(-0.82, -0.22, ny);
      const chinTaper = smoothstep(-0.34, -0.94, ny);
      x *= 1 - chinTaper * 0.44 + jawCorner * 0.09;
      if (nz > 0) {
        z += smoothstep(-0.28, -0.84, ny) * nz * 0.015;
      }
      if (ny < -0.56) {
        y += smoothstep(-0.56, -1.0, ny) * 0.015 * (1 - Math.max(0, nz) * 0.45);
      }
    }

    // Cranial back fullness (occiput)
    if (nz < -0.2 && ny > -0.22) {
      z -= Math.exp(-Math.pow((ny - 0.16) / 0.5, 2)) * Math.abs(nz) * 0.010;
    }

    // Subtle temple plane flattening
    const temple =
      Math.exp(-Math.pow((ny - 0.24) / 0.20, 2)) *
      smoothstep(0.46, 0.90, Math.abs(nx)) *
      smoothstep(-0.1, 0.5, nz);
    x *= 1 - temple * 0.08;

    if (nz > 0.08) {
      // Supraorbital brow ridge
      const browRidge =
        Math.exp(-Math.pow((ny - 0.235) / 0.085, 2)) *
        Math.exp(-Math.pow(nx / 0.56, 2));
      z += browRidge * 0.011;

      // Zygomatic cheekbones
      const cheekbone =
        Math.exp(-Math.pow((ny + 0.035) / 0.115, 2)) *
        Math.exp(-Math.pow((Math.abs(nx) - 0.48) / 0.19, 2));
      z += cheekbone * 0.010;
      x += Math.sign(nx) * cheekbone * 0.004;

      // Sculpted hollow beneath cheekbones
      const cheekHollow =
        Math.exp(-Math.pow((ny + 0.25) / 0.15, 2)) *
        Math.exp(-Math.pow((Math.abs(nx) - 0.44) / 0.17, 2));
      z -= cheekHollow * 0.0065;

      // Deepened orbital sockets so eyeballs sit realistically inside brow & cheeks
      const eyeSocket =
        Math.exp(-Math.pow((ny - 0.112) / 0.088, 2)) *
        Math.exp(-Math.pow((Math.abs(nx) - 0.265) / 0.125, 2));
      z -= eyeSocket * 0.0145;

      // Sculpted masculine nose (bridge, tip, nostril alae)
      const noseBridge =
        Math.exp(-Math.pow(nx / 0.105, 2)) *
        smoothstep(0.24, 0.06, ny) *
        smoothstep(-0.22, -0.04, ny);
      const noseTip =
        Math.exp(-Math.pow(nx / 0.115, 2)) *
        Math.exp(-Math.pow((ny + 0.135) / 0.075, 2));
      const nostrils =
        Math.exp(-Math.pow((Math.abs(nx) - 0.118) / 0.060, 2)) *
        Math.exp(-Math.pow((ny + 0.172) / 0.052, 2));
      z += noseBridge * 0.016 + noseTip * 0.023 + nostrils * 0.007;

      // Philtrum dimple & sculpted upper/lower lips
      const philtrum =
        Math.exp(-Math.pow(nx / 0.055, 2)) *
        Math.exp(-Math.pow((ny + 0.27) / 0.045, 2));
      const mouthWidth = Math.exp(-Math.pow(nx / 0.23, 2));
      const upperLip = Math.exp(-Math.pow((ny + 0.352) / 0.040, 2)) * mouthWidth;
      const lipPart = Math.exp(-Math.pow((ny + 0.402) / 0.020, 2)) * mouthWidth;
      const lowerLip =
        Math.exp(-Math.pow((ny + 0.444) / 0.042, 2)) *
        Math.exp(-Math.pow(nx / 0.20, 2));
      z += -philtrum * 0.0025 + upperLip * 0.0085 - lipPart * 0.007 + lowerLip * 0.0095;

      // Strong chin prominence
      const chin =
        Math.exp(-Math.pow(nx / 0.19, 2)) *
        Math.exp(-Math.pow((ny + 0.72) / 0.125, 2));
      z += chin * 0.0125;
    }

    pos.setXYZ(i, x, centerY + y, centerZ + z);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Layered, textured short dark brown hair with feathered hairline, side-part volume,
 * and tapered sides/nape matching the leading-man reference photos.
 */
function buildGroomedHairGroup(hairMat: THREE.Material): THREE.Group {
  const hairGroup = new THREE.Group();

  const capGeo = new THREE.SphereGeometry(1, 64, 48);
  const capPos = capGeo.attributes.position;
  const centerY = 1.734;
  const centerZ = 0.008;

  for (let i = 0; i < capPos.count; i++) {
    const nx = capPos.getX(i);
    const ny = capPos.getY(i);
    const nz = capPos.getZ(i);

    let x = nx * 0.0795;
    let y = ny * 0.116;
    let z = nz * 0.100;

    // Clean masculine hairline with subtle temple recession & textured waves
    const hairlineY =
      0.38 +
      Math.pow(Math.abs(nx), 1.55) * 0.14 +
      Math.sin(nx * 24) * 0.008;
    if (nz > 0.20 && ny < hairlineY) {
      const pull =
        smoothstep(hairlineY, hairlineY - 0.34, ny) * smoothstep(0.20, 0.54, nz);
      z -= pull * 0.042;
      y += pull * 0.025;
      x *= 1 - pull * 0.12;
    }

    // Taper around ears & short sideburns
    if (Math.abs(nx) > 0.54 && ny < 0.14) {
      const sidePull = smoothstep(0.14, -0.36, ny);
      x *= 1 - sidePull * 0.16;
      if (ny < -0.22 && nz > -0.2) {
        z -= sidePull * 0.022;
      }
    }

    // Clean tapered nape at back of neck
    if (nz < -0.15 && ny < -0.24) {
      const napeTaper = smoothstep(-0.24, -0.64, ny);
      z += napeTaper * 0.026;
      x *= 1 - napeTaper * 0.15;
    }

    // Textured short crop volume + side-swept top lift
    const strandRelief =
      Math.sin(nx * 32 + nz * 12) * 0.0018 + Math.cos(nz * 26 - nx * 9) * 0.0012;
    if (ny > 0.32) {
      const topMask = smoothstep(0.32, 0.86, ny);
      const frontLift = smoothstep(-0.18, 0.68, nz) * topMask;
      const sidePart = smoothstep(-0.3, 0.4, nx) * 0.004;
      y += topMask * 0.014 + frontLift * 0.011 + sidePart + strandRelief;
      z += frontLift * 0.007 + strandRelief * 0.5;
    }

    capPos.setXYZ(i, x, centerY + y, centerZ + z);
  }
  capGeo.computeVertexNormals();
  const capMesh = new THREE.Mesh(capGeo, hairMat);
  capMesh.castShadow = true;
  hairGroup.add(capMesh);

  // Textured front-crown layered sweep locks (blends cleanly into crown, zero floating spheres)
  const lockSpecs = [
    { rx: 0.048, ry: 0.017, rz: 0.036, px: 0.004, py: 1.833, pz: 0.044, rzRot: -0.10 },
    { rx: 0.034, ry: 0.014, rz: 0.028, px: -0.024, py: 1.829, pz: 0.038, rzRot: 0.18 },
    { rx: 0.036, ry: 0.013, rz: 0.030, px: 0.028, py: 1.825, pz: 0.034, rzRot: -0.22 },
  ];

  lockSpecs.forEach((spec, idx) => {
    const lGeo = new THREE.SphereGeometry(1, 24, 18);
    const lPos = lGeo.attributes.position;
    for (let i = 0; i < lPos.count; i++) {
      const nx = lPos.getX(i);
      const ny = lPos.getY(i);
      const nz = lPos.getZ(i);
      const wave =
        Math.sin(nx * 24 + nz * 8 + idx) * 0.0018 * Math.max(0, ny);
      const taperY = ny < 0 ? ny * 0.55 : ny;
      lPos.setXYZ(
        i,
        nx * spec.rx,
        taperY * spec.ry + wave,
        nz * spec.rz
      );
    }
    lGeo.computeVertexNormals();
    const lock = new THREE.Mesh(lGeo, hairMat);
    lock.position.set(spec.px, spec.py, spec.pz);
    lock.rotation.z = spec.rzRot;
    lock.castShadow = true;
    hairGroup.add(lock);
  });

  return hairGroup;
}

/**
 * Builds lofted left or right arm + sculpted relaxed hand using the twist-free
 * anatomical arm frame and verified OUTWARD triangle winding for both sides.
 */
function buildArmAndHand(side: 1 | -1, skinMat: THREE.Material): THREE.Group {
  const armGroup = new THREE.Group();

  const rings = 32;
  const radial = 30;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rings; r++) {
    const t = r / rings;
    const frame = getArmFrame(side, t);
    const { rx, rz } = getArmRadius(t);

    for (let s = 0; s <= radial; s++) {
      const u = s / radial;
      const phi = u * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      const pt = frame.center
        .clone()
        .addScaledVector(frame.outward, cosP * rx)
        .addScaledVector(frame.forward, sinP * rz);

      positions.push(pt.x, pt.y, pt.z);
      uvs.push(u, t);
    }
  }

  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < radial; s++) {
      const a = r * (radial + 1) + s;
      const b = (r + 1) * (radial + 1) + s;
      const c = (r + 1) * (radial + 1) + (s + 1);
      const d = r * (radial + 1) + (s + 1);

      if (side === 1) {
        // Outward winding for Left Arm (+X)
        indices.push(a, d, b);
        indices.push(b, d, c);
      } else {
        // Outward winding for Right Arm (-X)
        indices.push(a, b, d);
        indices.push(b, c, d);
      }
    }
  }

  const armGeo = new THREE.BufferGeometry();
  armGeo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  armGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  armGeo.setIndex(indices);
  armGeo.computeVertexNormals();

  const armMesh = new THREE.Mesh(armGeo, skinMat);
  armMesh.castShadow = true;
  armMesh.receiveShadow = true;
  armGroup.add(armMesh);

  // Sculpted relaxed hand attached at wrist
  const wrist = getArmCenterPoint(side, 1.0, new THREE.Vector3());
  const handGroup = new THREE.Group();
  handGroup.position.copy(wrist);
  handGroup.rotation.set(0.12, side * -0.10, side * 0.06);

  const palmGeo = new THREE.BoxGeometry(0.026, 0.080, 0.068, 6, 8, 6);
  const pPos = palmGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const px = pPos.getX(i);
    const py = pPos.getY(i);
    const pz = pPos.getZ(i);
    const round = 0.88 - Math.abs(py / 0.080) * 0.14;
    pPos.setXYZ(i, px * round, py - 0.041, pz * (1 - Math.abs(py) * 1.15));
  }
  palmGeo.computeVertexNormals();
  const palmMesh = new THREE.Mesh(palmGeo, skinMat);
  palmMesh.castShadow = true;
  handGroup.add(palmMesh);

  const thumbGeo = new THREE.CapsuleGeometry(0.0086, 0.042, 6, 10);
  const thumb = new THREE.Mesh(thumbGeo, skinMat);
  thumb.position.set(side * -0.005, -0.042, 0.037);
  thumb.rotation.set(0.45, 0, side * 0.22);
  thumb.castShadow = true;
  handGroup.add(thumb);

  const fingerSpecs = [
    { z: 0.023, len: 0.060, r: 0.0078, curl: 0.18 },
    { z: 0.008, len: 0.066, r: 0.0080, curl: 0.22 },
    { z: -0.008, len: 0.061, r: 0.0076, curl: 0.25 },
    { z: -0.022, len: 0.048, r: 0.0068, curl: 0.28 },
  ];
  fingerSpecs.forEach((f) => {
    const fGeo = new THREE.CapsuleGeometry(f.r, f.len, 6, 10);
    const finger = new THREE.Mesh(fGeo, skinMat);
    finger.position.set(side * -0.005, -0.084 - f.len * 0.42, f.z);
    finger.rotation.z = side * f.curl;
    finger.castShadow = true;
    handGroup.add(finger);
  });

  armGroup.add(handGroup);
  return armGroup;
}

/**
 * Builds classic medium-dark indigo denim jeans & crisp white minimalist leather sneakers grounded at y = 0.
 */
function buildLowerBody(maxAnisotropy: number): {
  group: THREE.Group;
  dispose: () => void;
} {
  const lowerGroup = new THREE.Group();
  const denimTex = createDenimTexture(maxAnisotropy);

  const denimMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    map: denimTex,
    roughness: 0.86,
    metalness: 0.03,
  });

  const shoeUpperMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#f4f2ed'),
    roughness: 0.46,
    metalness: 0.04,
  });

  const shoeSoleMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#faf8f5'),
    roughness: 0.68,
    metalness: 0.02,
  });

  const beltMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#221c18'),
    roughness: 0.44,
    metalness: 0.12,
  });

  // Pelvis / upper jean block (y = 0.75..0.895) tucked cleanly inside regular/slim T-shirt hems
  const pelvisRings = 14;
  const pelvisRadial = 40;
  const pVerts: number[] = [];
  const pUvs: number[] = [];
  const pIdx: number[] = [];

  for (let r = 0; r <= pelvisRings; r++) {
    const v = r / pelvisRings;
    const y = 0.75 + v * 0.145;
    const prof = sampleTorsoPoint(Math.max(0.84, y), 0);
    const halfW = prof.halfW + 0.003;
    const frontD = prof.frontD + 0.0035;
    const backD = prof.backD + 0.0045;

    for (let s = 0; s <= pelvisRadial; s++) {
      const u = s / pelvisRadial;
      const theta = u * Math.PI * 2;
      const sinT = Math.sin(theta);
      const cosT = Math.cos(theta);
      const x = halfW * Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.88);
      const z =
        prof.centerZ + (cosT >= 0 ? frontD : -backD) * Math.pow(Math.abs(cosT), 0.8);
      pVerts.push(x, y, z);
      pUvs.push(u, v);
    }
  }
  for (let r = 0; r < pelvisRings; r++) {
    for (let s = 0; s < pelvisRadial; s++) {
      const a = r * (pelvisRadial + 1) + s;
      const b = (r + 1) * (pelvisRadial + 1) + s;
      const c = (r + 1) * (pelvisRadial + 1) + (s + 1);
      const d = r * (pelvisRadial + 1) + (s + 1);
      pIdx.push(a, d, b);
      pIdx.push(b, d, c);
    }
  }
  const pelvisGeo = new THREE.BufferGeometry();
  pelvisGeo.setAttribute('position', new THREE.Float32BufferAttribute(pVerts, 3));
  pelvisGeo.setAttribute('uv', new THREE.Float32BufferAttribute(pUvs, 2));
  pelvisGeo.setIndex(pIdx);
  pelvisGeo.computeVertexNormals();
  const pelvisMesh = new THREE.Mesh(pelvisGeo, denimMat);
  pelvisMesh.castShadow = true;
  pelvisMesh.receiveShadow = true;
  lowerGroup.add(pelvisMesh);

  // Subtle leather belt (y = 0.885)
  const beltGeo = new THREE.CylinderGeometry(0.160, 0.164, 0.026, 36);
  beltGeo.scale(1.0, 1, 0.68);
  const belt = new THREE.Mesh(beltGeo, beltMat);
  belt.position.set(0, 0.885, 0.001);
  lowerGroup.add(belt);

  // Left & Right Denim Jean Legs + Crisp White Minimalist Sneakers
  ([-1, 1] as const).forEach((side) => {
    const legRings = 24;
    const legRadial = 28;
    const lVerts: number[] = [];
    const lUvs: number[] = [];
    const lIdx: number[] = [];

    for (let r = 0; r <= legRings; r++) {
      const v = r / legRings; // 0 = ankle (0.095), 1 = hip (0.83)
      const y = 0.095 + v * 0.735;
      const cx = side * (0.105 - v * 0.014);
      const cz = Math.sin(v * Math.PI) * 0.008;
      const rx = 0.056 + v * 0.042;
      const rz = 0.062 + v * 0.044;

      for (let s = 0; s <= legRadial; s++) {
        const u = s / legRadial;
        const theta = u * Math.PI * 2;
        const x = cx + Math.sin(theta) * rx;
        const z = cz + Math.cos(theta) * rz;
        lVerts.push(x, y, z);
        lUvs.push(u, v);
      }
    }
    for (let r = 0; r < legRings; r++) {
      for (let s = 0; s < legRadial; s++) {
        const a = r * (legRadial + 1) + s;
        const b = (r + 1) * (legRadial + 1) + s;
        const c = (r + 1) * (legRadial + 1) + (s + 1);
        const d = r * (legRadial + 1) + (s + 1);
        lIdx.push(a, d, b);
        lIdx.push(b, d, c);
      }
    }
    const legGeo = new THREE.BufferGeometry();
    legGeo.setAttribute('position', new THREE.Float32BufferAttribute(lVerts, 3));
    legGeo.setAttribute('uv', new THREE.Float32BufferAttribute(lUvs, 2));
    legGeo.setIndex(lIdx);
    legGeo.computeVertexNormals();

    const legMesh = new THREE.Mesh(legGeo, denimMat);
    legMesh.castShadow = true;
    legMesh.receiveShadow = true;
    lowerGroup.add(legMesh);

    const shoeGroup = new THREE.Group();
    shoeGroup.position.set(side * 0.108, 0, 0.032);
    shoeGroup.rotation.y = side * 0.06;

    const soleGeo = new THREE.BoxGeometry(0.096, 0.026, 0.255, 6, 2, 10);
    const sPos = soleGeo.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      const sx = sPos.getX(i);
      const sy = sPos.getY(i);
      const sz = sPos.getZ(i);
      const frontTaper = sz > 0.04 ? 1 - ((sz - 0.04) / 0.1) * 0.25 : 1;
      sPos.setXYZ(i, sx * frontTaper, sy + 0.013, sz);
    }
    soleGeo.computeVertexNormals();
    const soleMesh = new THREE.Mesh(soleGeo, shoeSoleMat);
    soleMesh.castShadow = true;
    soleMesh.receiveShadow = true;
    shoeGroup.add(soleMesh);

    const upperGeo = new THREE.BoxGeometry(0.088, 0.072, 0.238, 8, 6, 12);
    const uPos = upperGeo.attributes.position;
    for (let i = 0; i < uPos.count; i++) {
      const ux = uPos.getX(i);
      const uy = uPos.getY(i);
      const uz = uPos.getZ(i);
      const toeSlope = uz > 0.02 && uy > 0 ? smoothstep(0.02, 0.12, uz) * 0.032 : 0;
      const frontTaper = uz > 0.04 ? 1 - ((uz - 0.04) / 0.1) * 0.28 : 1;
      uPos.setXYZ(i, ux * frontTaper, Math.max(0.026, uy + 0.058 - toeSlope), uz);
    }
    upperGeo.computeVertexNormals();
    const upperMesh = new THREE.Mesh(upperGeo, shoeUpperMat);
    upperMesh.castShadow = true;
    upperMesh.receiveShadow = true;
    shoeGroup.add(upperMesh);

    lowerGroup.add(shoeGroup);
  });

  return {
    group: lowerGroup,
    dispose: () => {
      denimTex.dispose();
      denimMat.dispose();
      shoeUpperMat.dispose();
      shoeSoleMat.dispose();
      beltMat.dispose();
      lowerGroup.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
    },
  };
}

export function buildMaleFashionModel(maxAnisotropy = 4): MaleModelHandle {
  const root = new THREE.Group();
  root.name = 'MaleFashionModel';

  const { albedoTex: skinAlbedo, bumpTex: skinBump } = createSkinTextures(maxAnisotropy);
  const faceAlbedo = createFaceAlbedoTexture(maxAnisotropy);
  const eyeTex = createBlueEyeTexture(maxAnisotropy);
  const { albedoTex: hairAlbedo, bumpTex: hairBump } = createHairTextures(maxAnisotropy);

  const skinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    map: skinAlbedo,
    bumpMap: skinBump,
    bumpScale: 0.0011,
    roughness: 0.56,
    metalness: 0.0,
    sheen: 0.25,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color('#ffc4ae'),
    clearcoat: 0.03,
    clearcoatRoughness: 0.65,
  });

  const headSkinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    map: faceAlbedo,
    bumpMap: skinBump,
    bumpScale: 0.0009,
    roughness: 0.52,
    metalness: 0.0,
    sheen: 0.28,
    sheenRoughness: 0.68,
    sheenColor: new THREE.Color('#ffc4ae'),
    clearcoat: 0.04,
    clearcoatRoughness: 0.60,
  });

  const torsoSkinMat = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color('#ffffff'),
    map: skinAlbedo,
    bumpMap: skinBump,
    bumpScale: 0.0011,
    roughness: 0.56,
    metalness: 0.0,
    sheen: 0.25,
    sheenRoughness: 0.72,
    sheenColor: new THREE.Color('#ffc4ae'),
    vertexColors: true,
  });

  const eyeMat = new THREE.MeshPhysicalMaterial({
    map: eyeTex,
    roughness: 0.10,
    metalness: 0.0,
    clearcoat: 0.92,
    clearcoatRoughness: 0.06,
  });

  const hairMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#ffffff'),
    map: hairAlbedo,
    bumpMap: hairBump,
    bumpScale: 0.0034,
    roughness: 0.74,
    metalness: 0.04,
  });

  const browMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color('#342014'),
    roughness: 0.82,
  });

  // 1. Sculpted Torso & Neck
  const torsoMesh = new THREE.Mesh(buildTorsoSkinGeometry(), torsoSkinMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  root.add(torsoMesh);

  const neckMesh = new THREE.Mesh(buildNeckGeometry(), skinMat);
  neckMesh.castShadow = true;
  neckMesh.receiveShadow = true;
  root.add(neckMesh);

  // 2. Sculpted Head, Blue Eyes, Eyelids, Eyebrows, Ears & Short Groomed Brown Hair
  const headGroup = new THREE.Group();
  const headMesh = new THREE.Mesh(buildSculptedHeadGeometry(), headSkinMat);
  headMesh.castShadow = true;
  headMesh.receiveShadow = true;
  headGroup.add(headMesh);

  ([-1, 1] as const).forEach((side) => {
    // Realistic human eyeball seated cleanly inside orbital socket
    const eyeGeo = new THREE.SphereGeometry(0.0118, 24, 20);
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.position.set(side * 0.0252, 1.740, 0.0842);
    eye.rotation.y = -Math.PI / 2; // Align texture center (u=0.5) toward +Z
    headGroup.add(eye);

    // Sculpted upper & lower eyelid folds hugging the eyeball
    const lidGeo = new THREE.TorusGeometry(0.0124, 0.0020, 8, 18, Math.PI);
    const lid = new THREE.Mesh(lidGeo, skinMat);
    lid.position.set(side * 0.0252, 1.7425, 0.0852);
    lid.rotation.set(0.24, side * -0.14, 0);
    headGroup.add(lid);

    const lowerLidGeo = new THREE.TorusGeometry(0.0118, 0.0014, 6, 16, Math.PI);
    const lowerLid = new THREE.Mesh(lowerLidGeo, skinMat);
    lowerLid.position.set(side * 0.0252, 1.737, 0.0842);
    lowerLid.rotation.set(-0.22, side * -0.14, Math.PI);
    headGroup.add(lowerLid);

    // Tapered natural dark brown eyebrow along supraorbital ridge
    const browCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(side * 0.011, 1.758, 0.095),
      new THREE.Vector3(side * 0.027, 1.762, 0.092),
      new THREE.Vector3(side * 0.044, 1.757, 0.081),
    ]);
    const browGeo = new THREE.TubeGeometry(browCurve, 14, 0.0025, 6, false);
    const brow = new THREE.Mesh(browGeo, browMat);
    headGroup.add(brow);

    // Sculpted Ear (outer helix rim + concha body + lobe)
    const earGroup = new THREE.Group();
    earGroup.position.set(side * 0.0755, 1.727, 0.002);
    earGroup.rotation.set(-0.12, side * 0.24, side * -0.08);

    const earBodyGeo = new THREE.SphereGeometry(0.0175, 18, 14);
    earBodyGeo.scale(0.38, 1.24, 0.66);
    const earBody = new THREE.Mesh(earBodyGeo, skinMat);
    earBody.castShadow = true;
    earGroup.add(earBody);

    const helixGeo = new THREE.TorusGeometry(0.014, 0.0032, 8, 16, Math.PI * 1.45);
    const helix = new THREE.Mesh(helixGeo, skinMat);
    helix.rotation.y = Math.PI / 2;
    helix.rotation.x = -0.35;
    helix.position.set(side * 0.002, 0.002, -0.001);
    earGroup.add(helix);

    headGroup.add(earGroup);
  });

  headGroup.add(buildGroomedHairGroup(hairMat));
  root.add(headGroup);

  // 3. Left & Right Arms + Hands (verified outward winding on both sides)
  root.add(buildArmAndHand(1, skinMat));
  root.add(buildArmAndHand(-1, skinMat));

  // 4. Lower Body (Indigo Denim Jeans + White Minimalist Sneakers grounded at y=0)
  const lowerBody = buildLowerBody(maxAnisotropy);
  root.add(lowerBody.group);

  return {
    group: root,
    dispose: () => {
      skinAlbedo.dispose();
      skinBump.dispose();
      faceAlbedo.dispose();
      eyeTex.dispose();
      hairAlbedo.dispose();
      hairBump.dispose();
      skinMat.dispose();
      headSkinMat.dispose();
      torsoSkinMat.dispose();
      eyeMat.dispose();
      hairMat.dispose();
      browMat.dispose();
      lowerBody.dispose();
      root.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
    },
  };
}
