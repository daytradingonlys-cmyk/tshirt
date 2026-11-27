import * as THREE from 'three';
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js';
import { PlacedSticker } from '../types/apparel';
import { GarmentBuildResult } from './garmentBuilder';
import { getArmCenterPoint, getArmTangent } from './anatomyMath';

function prepareSvgString(rawSvg: string, width = 1024, height = 1024): string {
  let svg = rawSvg.trim();

  if (svg.startsWith('data:image/svg+xml;utf8,')) {
    svg = decodeURIComponent(svg.replace('data:image/svg+xml;utf8,', ''));
  } else if (svg.startsWith('data:image/svg+xml;base64,')) {
    try {
      svg = atob(svg.replace('data:image/svg+xml;base64,', ''));
    } catch {
      // Keep as is
    }
  }

  if (svg.includes('<svg')) {
    if (!svg.includes('xmlns=')) {
      svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }
    if (svg.includes('width=')) {
      svg = svg.replace(/width="[^"]*"/, `width="${width}"`);
    } else {
      svg = svg.replace('<svg', `<svg width="${width}"`);
    }
    if (svg.includes('height=')) {
      svg = svg.replace(/height="[^"]*"/, `height="${height}"`);
    } else {
      svg = svg.replace('<svg', `<svg height="${height}"`);
    }
    if (!svg.includes('viewBox=')) {
      svg = svg.replace('<svg', `<svg viewBox="0 0 450 450"`);
    }
  }

  return svg;
}

export function renderStickerToCanvas(
  sticker: PlacedSticker,
  garmentColorHex: string,
  width = 1024,
  height = 1024
): Promise<HTMLCanvasElement> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d')!;

    const r = parseInt(garmentColorHex.slice(1, 3) || 'ff', 16);
    const g = parseInt(garmentColorHex.slice(3, 5) || 'ff', 16);
    const b = parseInt(garmentColorHex.slice(5, 7) || 'ff', 16);
    const isBrightGarment = (r * 299 + g * 587 + b * 114) / 1000 > 175;
    const textColor = isBrightGarment ? '#0f172a' : '#ffffff';

    const drawFallbackBadge = () => {
      ctx.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      ctx.save();
      ctx.fillStyle = isBrightGarment ? '#0f172a' : '#ffffff';
      ctx.beginPath();
      ctx.roundRect(80, 80, width - 160, height - 160, 60);
      ctx.fill();

      ctx.fillStyle = isBrightGarment ? '#ffffff' : '#0f172a';
      ctx.beginPath();
      ctx.roundRect(104, 104, width - 208, height - 208, 48);
      ctx.fill();

      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(cx, cy - 80, 70, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = textColor;
      ctx.font = '900 48px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(sticker.name || 'WEAR YOUR ART', cx, cy + 60);
      ctx.restore();
    };

    let source = sticker.url || '';
    let blobUrl: string | null = null;

    if (source.includes('<svg') || source.startsWith('data:image/svg+xml')) {
      const sanitized = prepareSvgString(source, width, height);
      try {
        const blob = new Blob([sanitized], { type: 'image/svg+xml;charset=utf-8' });
        blobUrl = URL.createObjectURL(blob);
        source = blobUrl;
      } catch {
        // Fallback below
      }
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    let resolved = false;
    const finish = () => {
      if (!resolved) {
        resolved = true;
        if (blobUrl) URL.revokeObjectURL(blobUrl);
        resolve(canvas);
      }
    };

    img.onload = () => {
      ctx.clearRect(0, 0, width, height);

      if (sticker.hasDieCutBorder) {
        ctx.save();
        ctx.shadowColor = isBrightGarment
          ? 'rgba(0, 0, 0, 0.35)'
          : 'rgba(255, 255, 255, 0.85)';
        ctx.shadowBlur = 20;
        ctx.drawImage(img, 48, 48, width - 96, height - 96);
        ctx.restore();
      }

      ctx.drawImage(img, 48, 48, width - 96, height - 96);

      // Subtle distressed halftone texture for Screenprint-Distressed
      if (sticker.printTechnique === 'Screenprint-Distressed') {
        ctx.save();
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        for (let i = 0; i < 3200; i++) {
          ctx.fillRect(Math.random() * width, Math.random() * height, 4, 2);
        }
        ctx.restore();
      }

      finish();
    };

    img.onerror = () => {
      drawFallbackBadge();
      finish();
    };

    img.src = source;
    setTimeout(() => {
      if (!resolved) {
        drawFallbackBadge();
        finish();
      }
    }, 650);
  });
}

/**
 * Projects a PlacedSticker conformally onto the exact 3D garment mesh surface
 * using Three.js Raycaster + DecalGeometry.
 */
export async function projectStickerOntoGarment(
  sticker: PlacedSticker,
  garment: GarmentBuildResult,
  garmentColorHex: string,
  maxAnisotropy: number
): Promise<{ mesh: THREE.Mesh; dispose: () => void } | null> {
  // Ensure world matrices are up to date for DecalGeometry & Raycaster
  garment.group.updateMatrixWorld(true);

  let targetMesh: THREE.Mesh | null = garment.frontMesh;
  const rayOrigin = new THREE.Vector3();
  const rayTarget = new THREE.Vector3();
  const upHint = new THREE.Vector3(0, 1, 0);

  const offX = (sticker.posX / 100) * 0.085;
  const offY = (sticker.posY / 100) * 0.095;

  let baseWidth = 0.165;
  let baseHeight = 0.165;
  let projDepth = 0.22;

  switch (sticker.placement) {
    case 'left-chest':
      targetMesh = garment.frontMesh;
      rayOrigin.set(0.088 + offX, 1.33 + offY, 0.85);
      rayTarget.set(0.088 + offX, 1.33 + offY, 0.0);
      baseWidth = 0.082;
      baseHeight = 0.082;
      projDepth = 0.18;
      break;

    case 'large-front':
      targetMesh = garment.frontMesh;
      rayOrigin.set(offX, 1.21 + offY, 0.90);
      rayTarget.set(offX, 1.21 + offY, 0.0);
      baseWidth = 0.245;
      baseHeight = 0.245;
      projDepth = 0.26;
      break;

    case 'full-back':
      targetMesh = garment.backMesh;
      rayOrigin.set(-offX, 1.24 + offY, -0.90);
      rayTarget.set(-offX, 1.24 + offY, 0.0);
      baseWidth = 0.235;
      baseHeight = 0.235;
      projDepth = 0.26;
      break;

    case 'back-neck':
      targetMesh = garment.backMesh;
      rayOrigin.set(-offX, 1.43 + offY, -0.85);
      rayTarget.set(-offX, 1.43 + offY, 0.0);
      baseWidth = 0.075;
      baseHeight = 0.075;
      projDepth = 0.16;
      break;

    case 'left-sleeve': {
      targetMesh = garment.leftSleeveMesh;
      if (!targetMesh) return null;
      const armT = Math.max(0.08, Math.min(0.22, 0.15 - offY * 0.45));
      const armPt = getArmCenterPoint(1, armT, new THREE.Vector3());
      const armTan = getArmTangent(1, armT, new THREE.Vector3());
      upHint.copy(armTan).negate();
      rayTarget.copy(armPt).add(new THREE.Vector3(0, 0, offX * 0.45));
      rayOrigin.copy(rayTarget).add(new THREE.Vector3(0.55, 0.06, 0));
      baseWidth = 0.068;
      baseHeight = 0.068;
      projDepth = 0.16;
      break;
    }

    case 'right-sleeve': {
      targetMesh = garment.rightSleeveMesh;
      if (!targetMesh) return null;
      const armT = Math.max(0.08, Math.min(0.22, 0.15 - offY * 0.45));
      const armPt = getArmCenterPoint(-1, armT, new THREE.Vector3());
      const armTan = getArmTangent(-1, armT, new THREE.Vector3());
      upHint.copy(armTan).negate();
      rayTarget.copy(armPt).add(new THREE.Vector3(0, 0, -offX * 0.45));
      rayOrigin.copy(rayTarget).add(new THREE.Vector3(-0.55, 0.06, 0));
      baseWidth = 0.068;
      baseHeight = 0.068;
      projDepth = 0.16;
      break;
    }

    case 'chest-center':
    default:
      targetMesh = garment.frontMesh;
      rayOrigin.set(offX, 1.28 + offY, 0.85);
      rayTarget.set(offX, 1.28 + offY, 0.0);
      baseWidth = 0.165;
      baseHeight = 0.165;
      projDepth = 0.22;
      break;
  }

  if (!targetMesh) return null;

  const rayDir = new THREE.Vector3().subVectors(rayTarget, rayOrigin).normalize();
  const raycaster = new THREE.Raycaster(rayOrigin, rayDir);
  const hits = raycaster.intersectObject(targetMesh, false);

  if (hits.length === 0) {
    // Fallback closer to torso center if user dragged offset far near edge
    rayOrigin.x *= 0.45;
    rayTarget.x *= 0.45;
    const retryDir = new THREE.Vector3().subVectors(rayTarget, rayOrigin).normalize();
    raycaster.set(rayOrigin, retryDir);
    const retryHits = raycaster.intersectObject(targetMesh, false);
    if (retryHits.length === 0) return null;
    hits.push(retryHits[0]);
  }

  const hit = hits[0];
  const hitPos = hit.point.clone();

  // Compute outward surface normal in world space
  const zAxis = new THREE.Vector3(0, 0, 1);
  if (hit.face) {
    zAxis.copy(hit.face.normal).transformDirection(targetMesh.matrixWorld).normalize();
  } else {
    zAxis.copy(rayDir).negate();
  }
  // Ensure normal points back toward rayOrigin
  if (zAxis.dot(rayDir) > 0) {
    zAxis.negate();
  }

  // Orthonormal projector basis (X = right, Y = up, Z = outward normal)
  const xAxis = new THREE.Vector3().crossVectors(upHint, zAxis).normalize();
  if (xAxis.lengthSq() < 0.001) {
    xAxis.set(1, 0, 0);
  }
  const yAxis = new THREE.Vector3().crossVectors(zAxis, xAxis).normalize();

  const rotMatrix = new THREE.Matrix4().makeBasis(xAxis, yAxis, zAxis);
  const rad = (sticker.rotation * Math.PI) / 180;
  rotMatrix.multiply(new THREE.Matrix4().makeRotationZ(-rad));

  const orientation = new THREE.Euler().setFromRotationMatrix(rotMatrix);

  const effectiveW = baseWidth * sticker.scale;
  const effectiveH = baseHeight * sticker.scale;
  const size = new THREE.Vector3(effectiveW, effectiveH, projDepth);

  // Render sticker artwork onto high-res transparent canvas
  const canvas = await renderStickerToCanvas(sticker, garmentColorHex, 1024, 1024);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;

  // Calibrate print ink finish by technique
  let roughness = 0.72;
  let sheen = 0.18;
  let polyOffset = -4;
  if (sticker.printTechnique === 'DTF-HighVibrancy') {
    roughness = 0.38;
    sheen = 0.35;
  } else if (sticker.printTechnique === 'Puff-3D') {
    roughness = 0.85;
    sheen = 0.45;
    polyOffset = -6;
    // Slightly proud of fabric surface for embossed puff look
    hitPos.addScaledVector(zAxis, 0.0014);
  } else if (sticker.printTechnique === 'Screenprint-Distressed') {
    roughness = 0.86;
    sheen = 0.12;
  }

  const decalGeo = new DecalGeometry(targetMesh, hitPos, orientation, size);
  const decalMat = new THREE.MeshPhysicalMaterial({
    map: texture,
    transparent: true,
    opacity: sticker.opacity ?? 1.0,
    roughness,
    metalness: 0.0,
    sheen,
    sheenRoughness: 0.65,
    depthTest: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: polyOffset,
    polygonOffsetUnits: polyOffset,
  });

  const decalMesh = new THREE.Mesh(decalGeo, decalMat);
  decalMesh.renderOrder = 10;

  return {
    mesh: decalMesh,
    dispose: () => {
      decalGeo.dispose();
      texture.dispose();
      decalMat.dispose();
    },
  };
}
