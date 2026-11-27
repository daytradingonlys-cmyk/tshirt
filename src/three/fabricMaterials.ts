import * as THREE from 'three';
import { FabricMaterial, FabricMaterialId, GSMTier } from '../types/apparel';

export interface GSMPhysicsProfile {
  gsm: GSMTier;
  /** Physical wall thickness in meters (used for hem/collar/cuff thickness & inner shell offset) */
  wallThickness: number;
  /** Extra stand-off distance away from bare skin */
  standoffEase: number;
  /** Sleeve flare stiffness offset */
  sleeveStandoff: number;
  /** Collar rib thickness multiplier */
  collarThickScale: number;
  /** Hem band thickness multiplier */
  hemThickScale: number;
  /** Fabric drape fold amplitude & wavelength */
  foldAmplitude: number;
  foldFrequency: number;
  /** Normal map depth scale */
  normalStrength: number;
  /** Opacity (160 GSM has subtle lightness over skin; 220+ GSM is 100% opaque) */
  opacity: number;
}

export function getGSMPhysics(gsm: GSMTier): GSMPhysicsProfile {
  switch (gsm) {
    case 160:
      return {
        gsm,
        wallThickness: 0.0020,
        standoffEase: 0.002,
        sleeveStandoff: 0.004,
        collarThickScale: 0.78,
        hemThickScale: 0.78,
        foldAmplitude: 0.0022,
        foldFrequency: 11.5,
        normalStrength: 0.42,
        opacity: 0.94,
      };
    case 180:
      return {
        gsm,
        wallThickness: 0.0028,
        standoffEase: 0.005,
        sleeveStandoff: 0.008,
        collarThickScale: 0.92,
        hemThickScale: 0.92,
        foldAmplitude: 0.0030,
        foldFrequency: 9.5,
        normalStrength: 0.55,
        opacity: 0.98,
      };
    case 220:
      return {
        gsm,
        wallThickness: 0.0040,
        standoffEase: 0.010,
        sleeveStandoff: 0.014,
        collarThickScale: 1.08,
        hemThickScale: 1.08,
        foldAmplitude: 0.0040,
        foldFrequency: 7.8,
        normalStrength: 0.72,
        opacity: 1.0,
      };
    case 240:
      return {
        gsm,
        wallThickness: 0.0052,
        standoffEase: 0.014,
        sleeveStandoff: 0.019,
        collarThickScale: 1.22,
        hemThickScale: 1.20,
        foldAmplitude: 0.0048,
        foldFrequency: 6.8,
        normalStrength: 0.85,
        opacity: 1.0,
      };
    case 280:
      return {
        gsm,
        wallThickness: 0.0066,
        standoffEase: 0.019,
        sleeveStandoff: 0.025,
        collarThickScale: 1.38,
        hemThickScale: 1.34,
        foldAmplitude: 0.0056,
        foldFrequency: 5.8,
        normalStrength: 1.0,
        opacity: 1.0,
      };
    case 320:
      return {
        gsm,
        wallThickness: 0.0082,
        standoffEase: 0.024,
        sleeveStandoff: 0.031,
        collarThickScale: 1.56,
        hemThickScale: 1.48,
        foldAmplitude: 0.0064,
        foldFrequency: 5.0,
        normalStrength: 1.15,
        opacity: 1.0,
      };
  }
}

/**
 * Converts a grayscale height canvas into a tangent-space Three.js normal map.
 */
function heightCanvasToNormalTexture(
  heightCanvas: HTMLCanvasElement,
  strength: number,
  repeatX: number,
  repeatY: number,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const w = heightCanvas.width;
  const h = heightCanvas.height;
  const ctx = heightCanvas.getContext('2d')!;
  const src = ctx.getImageData(0, 0, w, h).data;

  const normalCanvas = document.createElement('canvas');
  normalCanvas.width = w;
  normalCanvas.height = h;
  const nCtx = normalCanvas.getContext('2d')!;
  const dst = nCtx.createImageData(w, h);

  const sampleH = (x: number, y: number) => {
    const wx = ((x % w) + w) % w;
    const wy = ((y % h) + h) % h;
    return src[(wy * w + wx) * 4] / 255;
  };

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const hL = sampleH(x - 1, y);
      const hR = sampleH(x + 1, y);
      const hU = sampleH(x, y - 1);
      const hD = sampleH(x, y + 1);

      let nx = (hL - hR) * strength;
      let ny = (hU - hD) * strength;
      let nz = 1.0;
      const len = Math.hypot(nx, ny, nz);
      nx /= len;
      ny /= len;
      nz /= len;

      const idx = (y * w + x) * 4;
      dst.data[idx] = Math.round((nx * 0.5 + 0.5) * 255);
      dst.data[idx + 1] = Math.round((ny * 0.5 + 0.5) * 255);
      dst.data[idx + 2] = Math.round((nz * 0.5 + 0.5) * 255);
      dst.data[idx + 3] = 255;
    }
  }

  nCtx.putImageData(dst, 0, 0);

  const tex = new THREE.CanvasTexture(normalCanvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildFabricHeightCanvas(id: FabricMaterialId): HTMLCanvasElement {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let h = 0.5;

      if (id === 'cotton-ringspun' || id === 'cotton-supima') {
        // Fine V-stitch jersey knit pattern
        const freq = id === 'cotton-supima' ? 0.55 : 0.44;
        const vStitch = Math.sin(x * freq + Math.abs((y % 8) - 4) * 0.65);
        const row = Math.sin(y * freq * 1.15);
        h = 0.5 + vStitch * 0.14 + row * 0.08;
      } else if (id === 'french-terry') {
        // Structured diagonal loopback knit face
        const wale = Math.sin(x * 0.36) * 0.18;
        const course = Math.sin(y * 0.42) * 0.14;
        const grain = Math.sin((x + y) * 0.3) * 0.08;
        h = 0.5 + wale + course + grain;
      } else if (id === 'tri-blend') {
        // Soft jersey with subtle fiber twist
        const stitch = Math.sin(x * 0.48) * Math.sin(y * 0.48) * 0.16;
        const noise = (Math.sin(x * 1.9 + y * 3.1) * 0.5 + 0.5) * 0.1;
        h = 0.48 + stitch + noise;
      } else if (id === 'moisture-wicking-poly') {
        // Precision honeycomb athletic micro-mesh
        const hx = Math.sin(x * 0.65);
        const hy = Math.sin(y * 0.65 + (Math.floor(x / 10) % 2) * Math.PI * 0.5);
        const cell = hx * hy;
        h = 0.5 + cell * 0.28;
      } else if (id === 'vintage-acid-wash') {
        // Softened distressed cotton weave with organic enzyme pockets
        const weave = Math.sin(x * 0.42) * Math.cos(y * 0.42) * 0.14;
        const wash =
          Math.sin(x * 0.07 + Math.cos(y * 0.05) * 2.1) * 0.16 +
          Math.cos(y * 0.08 + Math.sin(x * 0.06) * 1.8) * 0.12;
        h = 0.5 + weave + wash;
      } else if (id === 'bamboo-spandex') {
        // Ultra-smooth micro-modal jersey
        const fine = Math.sin(x * 0.62) * 0.08 + Math.sin(y * 0.62) * 0.06;
        h = 0.5 + fine;
      } else if (id === 'heavy-slub') {
        // Artisanal irregular thick/thin slub yarn streaks
        const slubRow =
          Math.sin(y * 0.22) * 0.16 +
          Math.sin(y * 0.73 + Math.sin(x * 0.04) * 3.0) * 0.18;
        const cross = Math.sin(x * 0.45) * 0.10;
        h = 0.5 + slubRow + cross;
      }

      const v = Math.max(0, Math.min(255, Math.round(h * 255)));
      const idx = (y * size + x) * 4;
      d[idx] = v;
      d[idx + 1] = v;
      d[idx + 2] = v;
      d[idx + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  return canvas;
}

function buildAlbedoVariationTexture(
  id: FabricMaterialId,
  colorHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture | null {
  if (
    id !== 'tri-blend' &&
    id !== 'vintage-acid-wash' &&
    id !== 'heavy-slub' &&
    id !== 'french-terry' &&
    id !== 'moisture-wicking-poly'
  ) {
    return null;
  }

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;

  const base = new THREE.Color(colorHex);
  const baseR = Math.round(base.r * 255);
  const baseG = Math.round(base.g * 255);
  const baseB = Math.round(base.b * 255);

  ctx.fillStyle = `rgb(${baseR}, ${baseG}, ${baseB})`;
  ctx.fillRect(0, 0, size, size);

  if (id === 'tri-blend') {
    // Authentic heather yarn flecks (subtle lighter & darker short horizontal fiber streaks)
    for (let i = 0; i < 4200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const w = 2 + Math.random() * 6;
      const light = Math.random() > 0.45;
      ctx.fillStyle = light
        ? 'rgba(255,255,255,0.14)'
        : 'rgba(15,23,42,0.13)';
      ctx.fillRect(x, y, w, 1.3);
    }
  } else if (id === 'vintage-acid-wash') {
    // Mineral enzyme stone-wash marbling
    for (let i = 0; i < 240; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const r = 10 + Math.random() * 28;
      const grad = ctx.createRadialGradient(x, y, 1, x, y, r);
      const isLight = Math.random() > 0.4;
      grad.addColorStop(
        0,
        isLight ? 'rgba(255,255,255,0.16)' : 'rgba(15,15,20,0.16)'
      );
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    // Fine distressed speckles
    for (let i = 0; i < 2200; i++) {
      ctx.fillStyle =
        Math.random() > 0.5 ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(Math.random() * size, Math.random() * size, 2, 2);
    }
  } else if (id === 'heavy-slub') {
    // Irregular horizontal slub yarn streaks
    for (let y = 0; y < size; y += 2) {
      const streak = Math.sin(y * 0.37) * 0.5 + 0.5;
      if (streak > 0.62) {
        ctx.fillStyle = 'rgba(255,255,255,0.08)';
        ctx.fillRect(0, y, size, 1.5);
      } else if (streak < 0.35) {
        ctx.fillStyle = 'rgba(0,0,0,0.07)';
        ctx.fillRect(0, y, size, 1.5);
      }
    }
  } else if (id === 'french-terry') {
    // Subtle structured twill tone depth
    for (let y = 0; y < size; y += 4) {
      ctx.fillStyle = 'rgba(0,0,0,0.035)';
      ctx.fillRect(0, y, size, 1.5);
    }
  } else if (id === 'moisture-wicking-poly') {
    // Subtle technical micro-mesh dot contrast
    for (let y = 0; y < size; y += 8) {
      for (let x = 0; x < size; x += 8) {
        ctx.fillStyle = 'rgba(0,0,0,0.06)';
        ctx.fillRect(x + ((y / 8) % 2) * 4, y, 2.5, 2.5);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(id === 'vintage-acid-wash' ? 2.5 : 8, id === 'vintage-acid-wash' ? 2.5 : 8);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

function buildRibNormalTexture(maxAnisotropy: number): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      // Classic 1x1 knit ribbing along collar & cuff circumference
      const rib = Math.sin(x * 0.98) * 0.36 + Math.sin(y * 0.45) * 0.08;
      const v = Math.max(0, Math.min(255, Math.round((0.5 + rib) * 255)));
      const idx = (y * size + x) * 4;
      img.data[idx] = v;
      img.data[idx + 1] = v;
      img.data[idx + 2] = v;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return heightCanvasToNormalTexture(canvas, 2.4, 14, 2, maxAnisotropy);
}

function buildTerryInteriorTexture(
  colorHex: string,
  maxAnisotropy: number
): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = new THREE.Color(colorHex).multiplyScalar(0.58);
  ctx.fillStyle = `#${c.getHexString()}`;
  ctx.fillRect(0, 0, size, size);

  // Visible loopback terry loops inside garment
  for (let y = 0; y < size; y += 8) {
    for (let x = 0; x < size; x += 8) {
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(x + 4, y + 4, 2.6, 0, Math.PI * 1.4);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.anisotropy = maxAnisotropy;
  return tex;
}

export interface FabricMaterialBundle {
  outerMaterial: THREE.MeshPhysicalMaterial;
  ribMaterial: THREE.MeshPhysicalMaterial;
  interiorMaterial: THREE.MeshStandardMaterial;
  seamMaterial: THREE.MeshStandardMaterial;
  contrastMaterial: THREE.MeshPhysicalMaterial;
  gsmPhysics: GSMPhysicsProfile;
  dispose: () => void;
}

export function createGarmentMaterialBundle(
  materialSpec: FabricMaterial,
  gsm: GSMTier,
  colorHex: string,
  stitchingContrast: 'tonal' | 'contrast-light' | 'contrast-dark',
  maxAnisotropy = 4
): FabricMaterialBundle {
  const gsmPhysics = getGSMPhysics(gsm);
  const texturesToDispose: THREE.Texture[] = [];

  const heightCanvas = buildFabricHeightCanvas(materialSpec.id);
  const repeatFactor =
    materialSpec.id === 'moisture-wicking-poly' ? 14 : materialSpec.id === 'heavy-slub' ? 8 : 11;
  const normalMap = heightCanvasToNormalTexture(
    heightCanvas,
    2.2 * gsmPhysics.normalStrength,
    repeatFactor,
    repeatFactor,
    maxAnisotropy
  );
  texturesToDispose.push(normalMap);

  const albedoMap = buildAlbedoVariationTexture(materialSpec.id, colorHex, maxAnisotropy);
  if (albedoMap) texturesToDispose.push(albedoMap);

  const ribNormalMap = buildRibNormalTexture(maxAnisotropy);
  texturesToDispose.push(ribNormalMap);

  // Calibrate PBR roughness & sheen per textile preset (never glossy plastic!)
  let roughness = 0.84;
  let sheen = 0.22;
  let sheenRoughness = 0.78;
  let normalScaleVal = 0.45 * gsmPhysics.normalStrength;

  switch (materialSpec.id) {
    case 'cotton-ringspun':
      roughness = 0.85;
      sheen = 0.22;
      sheenRoughness = 0.80;
      normalScaleVal = 0.38 * gsmPhysics.normalStrength;
      break;
    case 'cotton-supima':
      roughness = 0.70;
      sheen = 0.36;
      sheenRoughness = 0.62;
      normalScaleVal = 0.30 * gsmPhysics.normalStrength;
      break;
    case 'french-terry':
      roughness = 0.90;
      sheen = 0.16;
      sheenRoughness = 0.86;
      normalScaleVal = 0.65 * gsmPhysics.normalStrength;
      break;
    case 'tri-blend':
      roughness = 0.78;
      sheen = 0.30;
      sheenRoughness = 0.72;
      normalScaleVal = 0.42 * gsmPhysics.normalStrength;
      break;
    case 'moisture-wicking-poly':
      roughness = 0.50;
      sheen = 0.48;
      sheenRoughness = 0.48;
      normalScaleVal = 0.62 * gsmPhysics.normalStrength;
      break;
    case 'vintage-acid-wash':
      roughness = 0.92;
      sheen = 0.15;
      sheenRoughness = 0.88;
      normalScaleVal = 0.58 * gsmPhysics.normalStrength;
      break;
    case 'bamboo-spandex':
      roughness = 0.58;
      sheen = 0.42;
      sheenRoughness = 0.54;
      normalScaleVal = 0.25 * gsmPhysics.normalStrength;
      break;
    case 'heavy-slub':
      roughness = 0.90;
      sheen = 0.18;
      sheenRoughness = 0.85;
      normalScaleVal = 0.78 * gsmPhysics.normalStrength;
      break;
  }

  const baseColor = new THREE.Color(colorHex);
  const sheenTint = baseColor.clone().lerp(new THREE.Color('#ffffff'), 0.45);

  const outerMaterial = new THREE.MeshPhysicalMaterial({
    color: albedoMap ? new THREE.Color('#ffffff') : baseColor,
    map: albedoMap,
    normalMap,
    normalScale: new THREE.Vector2(normalScaleVal, normalScaleVal),
    roughness,
    metalness: 0.0,
    sheen,
    sheenRoughness,
    sheenColor: sheenTint,
    transparent: gsmPhysics.opacity < 0.999,
    opacity: gsmPhysics.opacity,
    side: THREE.FrontSide,
  });

  const ribMaterial = new THREE.MeshPhysicalMaterial({
    color: baseColor.clone().multiplyScalar(0.97),
    normalMap: ribNormalMap,
    normalScale: new THREE.Vector2(0.75 * gsmPhysics.normalStrength, 0.75 * gsmPhysics.normalStrength),
    roughness: Math.min(0.94, roughness + 0.04),
    metalness: 0.0,
    sheen: sheen * 0.9,
    sheenRoughness,
    sheenColor: sheenTint,
    side: THREE.DoubleSide,
  });

  // Contrast Raglan sleeves/collar color (auto-harmonized so it always looks authentic)
  const luminance = baseColor.r * 0.299 + baseColor.g * 0.587 + baseColor.b * 0.114;
  const contrastColor =
    luminance > 0.55 ? new THREE.Color('#1e293b') : new THREE.Color('#e2e8f0');

  const contrastMaterial = new THREE.MeshPhysicalMaterial({
    color: contrastColor,
    normalMap,
    normalScale: new THREE.Vector2(normalScaleVal, normalScaleVal),
    roughness,
    metalness: 0.0,
    sheen,
    sheenRoughness,
    sheenColor: contrastColor.clone().lerp(new THREE.Color('#ffffff'), 0.4),
    side: THREE.FrontSide,
  });

  // Interior lining material (French Terry shows visible loopback texture)
  let interiorMap: THREE.Texture | null = null;
  if (materialSpec.id === 'french-terry') {
    interiorMap = buildTerryInteriorTexture(colorHex, maxAnisotropy);
    texturesToDispose.push(interiorMap);
  }

  const interiorMaterial = new THREE.MeshStandardMaterial({
    color: interiorMap ? new THREE.Color('#ffffff') : baseColor.clone().multiplyScalar(0.52),
    map: interiorMap,
    normalMap,
    normalScale: new THREE.Vector2(normalScaleVal * 0.8, normalScaleVal * 0.8),
    roughness: 0.94,
    metalness: 0.0,
    side: THREE.FrontSide,
  });

  // Seam & topstitch material
  let seamColor = baseColor.clone().multiplyScalar(0.84);
  if (luminance < 0.18) {
    seamColor = baseColor.clone().lerp(new THREE.Color('#94a3b8'), 0.25);
  }
  if (stitchingContrast === 'contrast-light') {
    seamColor = new THREE.Color('#f8fafc');
  } else if (stitchingContrast === 'contrast-dark') {
    seamColor = new THREE.Color('#0f172a');
  }

  const seamMaterial = new THREE.MeshStandardMaterial({
    color: seamColor,
    roughness: 0.75,
    metalness: 0.02,
  });

  return {
    outerMaterial,
    ribMaterial,
    interiorMaterial,
    seamMaterial,
    contrastMaterial,
    gsmPhysics,
    dispose: () => {
      texturesToDispose.forEach((t) => t.dispose());
      outerMaterial.dispose();
      ribMaterial.dispose();
      interiorMaterial.dispose();
      seamMaterial.dispose();
      contrastMaterial.dispose();
    },
  };
}
