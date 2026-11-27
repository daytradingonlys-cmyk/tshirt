import * as THREE from 'three';
import {
  GarmentDetails,
  GarmentFitOption,
  TShirtCut,
} from '../types/apparel';
import {
  sampleTorsoPoint,
  getTorsoProfile,
  getArmFrame,
  getArmRadius,
  NECK_BASE_Y,
} from './anatomyMath';
import { FabricMaterialBundle } from './fabricMaterials';

export interface GarmentBuildResult {
  group: THREE.Group;
  frontMesh: THREE.Mesh;
  backMesh: THREE.Mesh;
  leftSleeveMesh: THREE.Mesh | null;
  rightSleeveMesh: THREE.Mesh | null;
  dispose: () => void;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

interface GarmentMetrics {
  hemBaseY: number;
  armpitY: number;
  shoulderTipY: number;
  shoulderTipX: number;
  shoulderTipZ: number;
  armpitX: number;
  armholeCenterZ: number;
  armholeDepth: number;
  neckHalfW: number;
  neckCenterZ: number;
  neckFrontZ: number;
  neckBackZ: number;
  cutWidthBoost: number;
  shoulderDropAmt: number;
}

function getGarmentMetrics(
  cut: TShirtCut,
  fit: GarmentFitOption,
  bundles: FabricMaterialBundle
): GarmentMetrics {
  const gsm = bundles.gsmPhysics;
  const effectiveLengthScale = cut.threeDConfig.isCropped
    ? Math.min(fit.lengthScale, 0.72)
    : fit.lengthScale;

  const fullLength = 0.700; // Regular Fit: 1.532 - 0.700 = 0.832m (clean hip-skimming hem)
  const hemBaseY = NECK_BASE_Y - fullLength * effectiveLengthScale;

  const shoulderDropAmt =
    fit.shoulderDrop + (cut.id === 'heavy-drop-shoulder' ? 0.020 : 0);
  const cutWidthBoost = (cut.threeDConfig.torsoWidth - 1.0) * 0.068;

  const armpitY = cut.threeDConfig.isSleeveless
    ? 1.215
    : 1.258 - fit.armholeDrop * 0.75;

  const shoulderTipY = 1.454 - Math.max(0, shoulderDropAmt) * 0.55;
  const shoulderProf = getTorsoProfile(shoulderTipY);
  const shoulderTipX =
    0.208 +
    Math.max(0, fit.chestEase) * 0.48 +
    Math.max(0, shoulderDropAmt) * 0.65 +
    cutWidthBoost * 0.5;
  const shoulderTipZ = -0.012;

  const armpitProf = getTorsoProfile(armpitY);
  const armpitX =
    armpitProf.halfW +
    Math.max(0.012, fit.chestEase + gsm.standoffEase + cutWidthBoost);

  const armholeCenterZ = armpitProf.centerZ;
  const armholeDepth =
    0.072 +
    Math.max(0, fit.chestEase) * 0.42 +
    gsm.standoffEase * 0.45 +
    cutWidthBoost * 0.25;

  const neckHalfW =
    cut.threeDConfig.collarCut === 'tank'
      ? 0.098
      : fit.id === 'oversized' || fit.id === 'boxy'
      ? 0.088
      : 0.082;
  const neckCenterZ = shoulderProf.centerZ + 0.004;
  const neckFrontZ = 0.078 + gsm.standoffEase * 0.35;
  const neckBackZ = 0.074 + gsm.standoffEase * 0.35;

  return {
    hemBaseY,
    armpitY,
    shoulderTipY,
    shoulderTipX,
    shoulderTipZ,
    armpitX,
    armholeCenterZ,
    armholeDepth,
    neckHalfW,
    neckCenterZ,
    neckFrontZ,
    neckBackZ,
    cutWidthBoost,
    shoulderDropAmt,
  };
}

/**
 * Computes the neckline cutout height y at normalized collar radial coordinate tCollar in [0, 1]
 * (0 = center front/back, 1 = side edge of neck opening meeting shoulder seam).
 */
function getNecklineY(
  collarCut: TShirtCut['threeDConfig']['collarCut'],
  isFront: boolean,
  tCollar: number,
  fit: GarmentFitOption
): number {
  const baseTop = NECK_BASE_Y - 0.006;
  const inNeck = Math.max(0, 1 - tCollar);

  if (!isFront) {
    const backDip = collarCut === 'tank' ? 0.055 : 0.024;
    return baseTop - Math.pow(inNeck, 1.45) * backDip;
  }

  if (collarCut === 'v') {
    return baseTop - inNeck * 0.132;
  }
  if (collarCut === 'henley') {
    return baseTop - Math.pow(inNeck, 1.45) * 0.082;
  }
  if (collarCut === 'polo') {
    return baseTop - Math.pow(inNeck, 1.45) * 0.068;
  }
  if (collarCut === 'tank') {
    return baseTop - Math.pow(inNeck, 1.25) * 0.142;
  }

  // Classic Crewneck curve
  const crewDip = fit.id === 'oversized' || fit.id === 'boxy' ? 0.070 : 0.078;
  return baseTop - Math.pow(inNeck, 1.45) * crewDip;
}

/**
 * Exact closed 3D armhole scye loop for side = +1 (left, +X) or -1 (right, -X).
 * phi = 0: Top of shoulder seam
 * phi = PI/2: Front of armhole
 * phi = PI: Underarm pit
 * phi = 3PI/2: Back of armhole
 */
function sampleArmholeLoopPoint(
  side: 1 | -1,
  phi: number,
  cut: TShirtCut,
  fit: GarmentFitOption,
  bundles: FabricMaterialBundle,
  m: GarmentMetrics,
  innerOffset = 0
): THREE.Vector3 {
  const h = 0.5 * (1 + Math.cos(phi)); // 1 at top (phi=0), 0 at bottom (phi=PI)
  const sinP = Math.sin(phi);

  let x = side * lerp(m.armpitX, m.shoulderTipX, h);
  // Subtle anatomical scye inset across front chest / back scapula at mid-height
  x -= side * Math.abs(sinP) * (cut.threeDConfig.isSleeveless ? 0.036 : 0.008);

  const y = lerp(m.armpitY, m.shoulderTipY, h);
  const z =
    lerp(m.armholeCenterZ, m.shoulderTipZ, h) +
    sinP * (m.armholeDepth - innerOffset * 0.4);

  // Pull inner lining slightly inward toward body center
  x -= side * innerOffset * 0.5;
  return new THREE.Vector3(x, y, z);
}

/**
 * Evaluates a watertight 3D vertex on either Front (`isFront=true`) or Back (`isFront=false`)
 * torso panel at `(s, v)`:
 * - s in [-1, +1]: right-to-left on Front, left-to-right on Back
 * - v in [0, 1]: bottom hem (`0`) to shoulder seam / collar edge (`1`)
 */
const V_ARMPIT_RATIO = 0.55; // 22/40 rings below armpit, 18/40 rings armhole-to-shoulder

function samplePanelVertex(
  isFront: boolean,
  s: number,
  v: number,
  cut: TShirtCut,
  fit: GarmentFitOption,
  bundles: FabricMaterialBundle,
  details: GarmentDetails,
  m: GarmentMetrics,
  innerOffset = 0
): THREE.Vector3 {
  const gsm = bundles.gsmPhysics;
  const dirX = isFront ? s : -s; // -1 = Right (-X), 0 = Center, +1 = Left (+X)
  const side: 1 | -1 = dirX >= 0 ? 1 : -1;
  const absDirX = Math.abs(dirX);
  const uCollar = 0.39;

  // 1. Compute top boundary at this horizontal fraction `absDirX`
  let topY: number;
  let topX: number;
  let topZ: number;

  if (absDirX <= uCollar) {
    const tCollar = absDirX / uCollar;
    topY = getNecklineY(cut.threeDConfig.collarCut, isFront, tCollar, fit);
    topX = dirX * (m.neckHalfW / uCollar);
    const neckDepth = isFront ? m.neckFrontZ : -m.neckBackZ;
    topZ =
      m.neckCenterZ +
      neckDepth * Math.sqrt(Math.max(0.0001, 1 - tCollar * tCollar * 0.92));
    if (isFront) {
      const chestAtNeck = sampleTorsoPoint(
        Math.min(NECK_BASE_Y, topY),
        dirX * 0.45
      );
      topZ = Math.max(
        topZ,
        chestAtNeck.z + Math.max(0.009, fit.chestEase * 0.5 + gsm.standoffEase) - innerOffset * 0.7
      );
    }
  } else {
    const tSh = (absDirX - uCollar) / (1 - uCollar);
    const collarEdgeY = getNecklineY(cut.threeDConfig.collarCut, isFront, 1.0, fit);
    let neckCornerZ =
      m.neckCenterZ + (isFront ? m.neckFrontZ : -m.neckBackZ) * Math.sqrt(0.08);
    if (isFront) {
      const chestAtCorner = sampleTorsoPoint(
        Math.min(NECK_BASE_Y, collarEdgeY),
        side * uCollar * 0.45
      );
      neckCornerZ = Math.max(
        neckCornerZ,
        chestAtCorner.z + Math.max(0.009, fit.chestEase * 0.5 + gsm.standoffEase) - innerOffset * 0.7
      );
    }
    topY = lerp(collarEdgeY, m.shoulderTipY, smoothstep(0, 1, tSh));
    topX = side * lerp(m.neckHalfW, m.shoulderTipX, tSh);
    topZ = lerp(neckCornerZ, m.shoulderTipZ, smoothstep(0, 0.25, tSh));
  }

  // 2. Compute bottom hem Y at this horizontal angle
  let hemY = m.hemBaseY;
  const hemCos = Math.sqrt(Math.max(0, 1 - absDirX * absDirX * 0.85));
  if (details.hemStyle === 'drop-tail' && !isFront) {
    hemY -= Math.pow(hemCos, 1.4) * 0.030;
  }

  // 3. Determine base cylindrical point vs upper armhole cutout
  const inUpper = v > V_ARMPIT_RATIO;
  const tUpper = inUpper ? (v - V_ARMPIT_RATIO) / (1 - V_ARMPIT_RATIO) : 0;
  const tLower = inUpper ? 1 : v / V_ARMPIT_RATIO;

  // Armhole boundary vertex on |dirX| = 1 for upper zone
  // phi = PI at underarm (tUpper=0), phi = 0 on Front / 2*PI on Back at shoulder tip (tUpper=1)
  const phiEdge = isFront ? lerp(Math.PI, 0, tUpper) : lerp(Math.PI, Math.PI * 2, tUpper);
  const armholeEdgePt = sampleArmholeLoopPoint(
    side,
    phiEdge,
    cut,
    fit,
    bundles,
    m,
    innerOffset
  );

  // Height interpolation: smoothly spans hem -> armpit -> shoulder/collar top
  let y: number;
  if (!inUpper) {
    y = lerp(hemY, m.armpitY, tLower);
  } else {
    // Blend height toward armholeEdgePt.y near side edge so edge matches armhole loop 1:1
    const centerTopY = lerp(m.armpitY, topY, tUpper);
    const edgeWeight = smoothstep(0.60, 1.0, absDirX);
    y = lerp(centerTopY, armholeEdgePt.y, edgeWeight);
  }

  const clampedBodyY = Math.max(0.84, Math.min(NECK_BASE_Y + 0.01, y));
  const prof = getTorsoProfile(clampedBodyY);
  const theta = (isFront ? 0 : Math.PI) + s * (Math.PI / 2);
  const body = sampleTorsoPoint(clampedBodyY, theta);
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const absSinT = Math.abs(sinT);

  // 4. Fit Ease & Silhouette Shaping (each Fit creates genuine 3D garment volume)
  const waistMask = Math.exp(-Math.pow((clampedBodyY - 1.06) / 0.16, 2));
  const hemMask = 1 - smoothstep(0.0, 0.32, v);
  const hipBeltMask = smoothstep(0.96, 0.84, clampedBodyY);

  let easeW =
    fit.chestEase +
    gsm.standoffEase +
    m.cutWidthBoost +
    waistMask * fit.waistTaper * 0.9 +
    hemMask * (fit.id === 'boxy' || fit.id === 'oversized' ? 0.018 : 0.004) +
    hipBeltMask * 0.007;

  let easeD =
    fit.chestEase * 0.92 +
    gsm.standoffEase +
    m.cutWidthBoost * 0.60 +
    waistMask * fit.waistTaper * 0.65 +
    hipBeltMask * 0.008;

  if (isFront) {
    const sternumBridge =
      Math.exp(-Math.pow(sinT / 0.24, 2)) *
      Math.exp(-Math.pow((clampedBodyY - 1.29) / 0.10, 2));
    easeD += sternumBridge * 0.012;

    const belowChest = smoothstep(1.26, 0.95, clampedBodyY);
    const frontCenter = Math.pow(Math.max(0, cosT), 1.2);
    const hangMultiplier =
      fit.id === 'slim' || fit.id === 'athletic'
        ? 0.38
        : fit.id === 'oversized' || fit.id === 'boxy'
        ? 1.32
        : 0.85;
    easeD += belowChest * frontCenter * 0.016 * hangMultiplier;
  } else {
    const spineBridge =
      Math.exp(-Math.pow(sinT / 0.22, 2)) *
      Math.exp(-Math.pow((clampedBodyY - 1.33) / 0.11, 2));
    easeD += spineBridge * 0.011;
    const lumbarDrape =
      smoothstep(1.25, 0.95, clampedBodyY) * Math.pow(Math.abs(cosT), 1.2);
    easeD += lumbarDrape * 0.015;
  }

  easeW = Math.max(0.011, easeW) - innerOffset;
  easeD = Math.max(0.012, easeD) - innerOffset;

  const targetHalfW = prof.halfW + easeW;
  const targetFrontD = prof.frontD + easeD;
  const targetBackD = prof.backD + easeD;

  let x = targetHalfW * Math.sign(sinT) * Math.pow(absSinT, 0.86);
  let z =
    prof.centerZ +
    (isFront ? targetFrontD : -targetBackD) * Math.pow(Math.abs(cosT), 0.76);

  // Anatomical clearance guard over pectorals & shoulder blades
  if (isFront && clampedBodyY > 1.18) {
    const chestCrest =
      Math.exp(-Math.pow((clampedBodyY - 1.31) / 0.08, 2)) * Math.max(0, cosT);
    z = Math.max(z, body.z + 0.010 + chestCrest * 0.004 - innerOffset * 0.85);
  } else if (!isFront && clampedBodyY > 1.16) {
    z = Math.min(z, body.z - 0.010 + innerOffset * 0.85);
  }

  // 5. Subtle natural cotton folds & draping (kept realistic, never noisy)
  const foldRoom =
    fit.id === 'slim'
      ? 0.45
      : fit.id === 'oversized' || fit.id === 'relaxed'
      ? 1.25
      : 0.92;
  const amp = gsm.foldAmplitude * foldRoom;
  const freq = gsm.foldFrequency;

  const lowerMask = smoothstep(0.68, 0.06, v);
  const verticalColumns =
    Math.sin(theta * freq + v * 2.2) * 0.48 +
    Math.sin(theta * (freq * 1.65) - v * 2.8) * 0.25;
  const underarmMask =
    Math.exp(-Math.pow((v - V_ARMPIT_RATIO) / 0.16, 2)) *
    smoothstep(0.32, 0.88, absDirX);
  const tensionFold = Math.sin((absDirX * 9 - v * 8) * 1.3) * 0.55;
  const hemRipple =
    (1 - smoothstep(0.0, 0.22, v)) * Math.sin(theta * 7 + 0.5) * 0.35;

  // Taper folds to zero at seams & armhole edges so front/back/sleeves remain 100% watertight
  const seamTaper = smoothstep(1.0, 0.86, absDirX) * smoothstep(1.0, 0.90, v);
  const radialFold =
    (verticalColumns * lowerMask + tensionFold * underarmMask + hemRipple) *
    amp *
    seamTaper;

  const normLen = Math.hypot(x, z - prof.centerZ) || 1;
  x += (x / normLen) * radialFold;
  z += ((z - prof.centerZ) / normLen) * radialFold;

  // 6. Snap smoothly onto exact Collar/Shoulder Top Seam (`v -> 1`) and Armhole Scye (`|dirX| -> 1` in upper zone)
  if (inUpper) {
    const topBlend = smoothstep(0.50, 1.0, tUpper);
    x = lerp(x, topX - side * innerOffset * 0.35, topBlend);
    z = lerp(z, topZ - (isFront ? 1 : -1) * innerOffset * 0.55, topBlend);

    // Exact armhole scye join along |dirX| -> 1
    const edgeBlend = smoothstep(0.55, 1.0, absDirX);
    x = lerp(x, armholeEdgePt.x, edgeBlend);
    y = lerp(y, armholeEdgePt.y, edgeBlend);
    z = lerp(z, armholeEdgePt.z, edgeBlend);
  }

  // Split-vent hem notch
  if (details.hemStyle === 'split-vent' && v < 0.08 && absDirX > 0.94) {
    y += (0.08 - v) * 0.28;
  }

  return new THREE.Vector3(x, y, z);
}

/**
 * Builds an independent Front or Back torso panel geometry with clean UVs & outward normals.
 */
function buildTorsoPanelGeometry(
  isFrontPanel: boolean,
  cut: TShirtCut,
  fit: GarmentFitOption,
  bundles: FabricMaterialBundle,
  details: GarmentDetails,
  m: GarmentMetrics,
  innerOffset = 0
): THREE.BufferGeometry {
  const rings = 40; // r=22 is exactly V_ARMPIT_RATIO (0.55), giving 18 upper armhole segments
  const cols = 38;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let r = 0; r <= rings; r++) {
    const v = r / rings;
    for (let c = 0; c <= cols; c++) {
      const u = c / cols;
      const s = lerp(-1, 1, u);
      const pt = samplePanelVertex(
        isFrontPanel,
        s,
        v,
        cut,
        fit,
        bundles,
        details,
        m,
        innerOffset
      );
      positions.push(pt.x, pt.y, pt.z);
      uvs.push(u, v);
    }
  }

  for (let r = 0; r < rings; r++) {
    for (let c = 0; c < cols; c++) {
      const a = r * (cols + 1) + c;
      const b = (r + 1) * (cols + 1) + c;
      const d = (r + 1) * (cols + 1) + (c + 1);
      const e = r * (cols + 1) + (c + 1);

      if (innerOffset === 0) {
        // Outward normal: (e - a) x (b - a) = (+X) x (+Y) = +Z on Front, (-X) x (+Y) = -Z on Back
        indices.push(a, e, b);
        indices.push(b, e, d);
      } else {
        // Inward normal for inner lining (rendered with FrontSide)
        indices.push(a, b, e);
        indices.push(b, d, e);
      }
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
 * Builds a properly constructed tubular 3D sleeve whose Ring 0 (`r=0`) attaches
 * vertex-for-vertex onto `sampleArmholeLoopPoint`, wraps smoothly around the deltoid & upper arm,
 * uses verified outward triangle winding on BOTH left (`side=+1`) and right (`side=-1`) arms,
 * and ends cleanly at a folded cuff opening.
 */
function buildTailoredSleeve(
  side: 1 | -1,
  cut: TShirtCut,
  fit: GarmentFitOption,
  bundles: FabricMaterialBundle,
  details: GarmentDetails,
  m: GarmentMetrics,
  material: THREE.Material
): { group: THREE.Group; outerMesh: THREE.Mesh } {
  const sleeveGroup = new THREE.Group();
  const gsm = bundles.gsmPhysics;

  const isLong = cut.threeDConfig.isLongSleeve || false;
  const sleeveEndT = isLong
    ? 0.92
    : Math.min(
        0.37,
        Math.max(
          0.21,
          0.26 * fit.sleeveLengthScale * (cut.threeDConfig.sleeveLength / 0.65)
        )
      );
  const tStart = 0.04;

  const rings = isLong ? 30 : 20;
  // 36 radial segments -> matches cleanly around the armhole loop
  const radial = 36;

  const outerPos: number[] = [];
  const outerUvs: number[] = [];
  const outerIdx: number[] = [];

  const innerPos: number[] = [];
  const innerUvs: number[] = [];
  const innerIdx: number[] = [];

  const cuffRingOuter: THREE.Vector3[] = [];
  const cuffFrame = getArmFrame(side, sleeveEndT);

  for (let r = 0; r <= rings; r++) {
    const v = r / rings;
    const t = lerp(tStart, sleeveEndT, v);
    const frame = getArmFrame(side, t);
    const armR = getArmRadius(t);

    const widthEase =
      (0.015 + gsm.sleeveStandoff) *
      fit.sleeveWidthScale *
      (isLong ? lerp(1.06, 0.72, v) : lerp(1.0, 1.05, v));

    const cuffPinch = isLong && v > 0.88 ? smoothstep(0.88, 1.0, v) * 0.007 : 0;
    const rx = armR.rx + widthEase - cuffPinch;
    const rz = armR.rz + widthEase * 0.96 - cuffPinch;

    const gravitySag =
      (isLong ? 0.005 : 0.009) * fit.sleeveWidthScale * Math.sin(v * Math.PI * 0.75);

    for (let s = 0; s <= radial; s++) {
      const u = s / radial;
      const phi = u * Math.PI * 2;
      const cosP = Math.cos(phi);
      const sinP = Math.sin(phi);

      const armholePt = sampleArmholeLoopPoint(side, phi, cut, fit, bundles, m, 0);
      const armholeInnerPt = sampleArmholeLoopPoint(
        side,
        phi,
        cut,
        fit,
        bundles,
        m,
        gsm.wallThickness
      );

      // Subtle natural fabric folds along sleeve
      const capFold =
        smoothstep(0.05, 0.25, v) *
        (1 - smoothstep(0.25, 0.65, v)) *
        Math.sin(phi * 5) *
        gsm.foldAmplitude *
        0.38;
      const elbowFold = isLong
        ? Math.exp(-Math.pow((v - 0.52) / 0.14, 2)) *
          Math.sin(phi * 5 + v * 6) *
          0.0028
        : 0;

      const radX = rx + capFold + elbowFold;
      const radZ = rz + capFold + elbowFold;

      // Tubular point in twist-free (outward, forward) cross-section plane
      const tubePt = frame.center
        .clone()
        .addScaledVector(frame.outward, cosP * radX)
        .addScaledVector(frame.forward, sinP * radZ);

      // Slight natural gravity sag on underside of sleeve (phi near PI -> cosP < 0)
      const underside = Math.max(0, -cosP * 0.7 + 0.2);
      tubePt.y -= gravitySag * underside;

      // Blend seamlessly from Ring 0 (armhole scye seam) to tubular sleeve
      const blend = smoothstep(0.0, 0.42, v);
      const finalPt = new THREE.Vector3().lerpVectors(armholePt, tubePt, blend);

      // Deltoid & bicep clearance guard: ensure arm skin NEVER clips through sleeve fabric
      if (v > 0.04) {
        const rel = finalPt.clone().sub(frame.center);
        const uProj = rel.dot(frame.outward);
        const fProj = rel.dot(frame.forward);
        const minRx = armR.rx + 0.011;
        const minRz = armR.rz + 0.011;
        const normR = Math.hypot(uProj / minRx, fProj / minRz);
        if (normR < 1.0 && normR > 0.001) {
          const pushFactor = lerp(1.0, 1.0 / normR, smoothstep(0.04, 0.16, v));
          const deltaU = uProj * (pushFactor - 1);
          const deltaF = fProj * (pushFactor - 1);
          finalPt
            .addScaledVector(frame.outward, deltaU)
            .addScaledVector(frame.forward, deltaF);
        }
      }

      outerPos.push(finalPt.x, finalPt.y, finalPt.z);
      outerUvs.push(u, v);

      // Inner lining offset inward along local radial direction
      const radialDir = frame.outward
        .clone()
        .multiplyScalar(cosP)
        .addScaledVector(frame.forward, sinP)
        .normalize();
      const innerTubePt = finalPt.clone().addScaledVector(radialDir, -gsm.wallThickness);
      const innerFinal = new THREE.Vector3().lerpVectors(
        armholeInnerPt,
        innerTubePt,
        smoothstep(0.0, 0.18, v)
      );
      innerPos.push(innerFinal.x, innerFinal.y, innerFinal.z);
      innerUvs.push(u, v);

      if (r === rings) {
        cuffRingOuter.push(finalPt.clone());
      }
    }
  }

  for (let r = 0; r < rings; r++) {
    for (let s = 0; s < radial; s++) {
      const a = r * (radial + 1) + s;
      const b = (r + 1) * (radial + 1) + s;
      const c = (r + 1) * (radial + 1) + (s + 1);
      const d = r * (radial + 1) + (s + 1);

      if (side === 1) {
        // Left arm (+X): (d - a) = +forward, (b - a) = +tangent -> forward x tangent = +outward (+X)
        outerIdx.push(a, d, b);
        outerIdx.push(b, d, c);
        // Inner lining faces inward toward arm (FrontSide material)
        innerIdx.push(a, b, d);
        innerIdx.push(b, c, d);
      } else {
        // Right arm (-X): (b - a) = +tangent, (d - a) = +forward -> tangent x forward = +outward (-X)
        outerIdx.push(a, b, d);
        outerIdx.push(b, c, d);
        // Inner lining faces inward toward arm (FrontSide material)
        innerIdx.push(a, d, b);
        innerIdx.push(b, d, c);
      }
    }
  }

  const outerGeo = new THREE.BufferGeometry();
  outerGeo.setAttribute('position', new THREE.Float32BufferAttribute(outerPos, 3));
  outerGeo.setAttribute('uv', new THREE.Float32BufferAttribute(outerUvs, 2));
  outerGeo.setIndex(outerIdx);
  outerGeo.computeVertexNormals();

  const outerMesh = new THREE.Mesh(outerGeo, material);
  outerMesh.castShadow = true;
  outerMesh.receiveShadow = true;
  sleeveGroup.add(outerMesh);

  const innerGeo = new THREE.BufferGeometry();
  innerGeo.setAttribute('position', new THREE.Float32BufferAttribute(innerPos, 3));
  innerGeo.setAttribute('uv', new THREE.Float32BufferAttribute(innerUvs, 2));
  innerGeo.setIndex(innerIdx);
  innerGeo.computeVertexNormals();
  const innerMesh = new THREE.Mesh(innerGeo, bundles.interiorMaterial);
  sleeveGroup.add(innerMesh);

  // Folded Cuff Hem Rim / Rolled Cuff / Ribbed Cuff at sleeve opening
  const cuffRadius =
    details.sleeveFinish === 'rolled-cuff'
      ? 0.0068 * gsm.hemThickScale
      : details.sleeveFinish === 'ribbed-cuff' || isLong
      ? 0.0056 * gsm.hemThickScale
      : details.sleeveFinish === 'raw-hem'
      ? 0.0020
      : 0.0036 * gsm.hemThickScale;

  const cuffCurve = new THREE.CatmullRomCurve3(cuffRingOuter.slice(0, -1), true);
  const cuffGeo = new THREE.TubeGeometry(cuffCurve, 40, cuffRadius, 8, true);
  const cuffMat =
    details.sleeveFinish === 'ribbed-cuff' || isLong
      ? bundles.ribMaterial
      : material;
  const cuffMesh = new THREE.Mesh(cuffGeo, cuffMat);
  cuffMesh.castShadow = true;
  sleeveGroup.add(cuffMesh);

  // Double-needle cuff topstitch line slightly above opening
  if (details.sleeveFinish !== 'raw-hem') {
    const stitchPts = cuffRingOuter.slice(0, -1).map((p) => {
      return p.clone().addScaledVector(cuffFrame.tangent, -0.016);
    });
    const stitchCurve = new THREE.CatmullRomCurve3(stitchPts, true);
    const stitchGeo = new THREE.TubeGeometry(stitchCurve, 40, 0.0010, 6, true);
    sleeveGroup.add(new THREE.Mesh(stitchGeo, bundles.seamMaterial));
  }

  return { group: sleeveGroup, outerMesh };
}

/**
 * Builds a flat-lying, anatomically contoured ribbed crew-neck collar band
 * (plus V-Neck miter, Henley 3-button placket, or Polo folded collar + 2-button placket).
 */
function buildCollarAndPlacket(
  cut: TShirtCut,
  fit: GarmentFitOption,
  bundles: FabricMaterialBundle,
  details: GarmentDetails,
  m: GarmentMetrics
): THREE.Group {
  const collarGroup = new THREE.Group();
  const gsm = bundles.gsmPhysics;
  const collarCut = cut.threeDConfig.collarCut;
  const neckMat = cut.threeDConfig.isRaglan ? bundles.contrastMaterial : bundles.ribMaterial;

  // Sample exact closed neckline ring directly from Front & Back panel top boundaries
  const halfSamples = 28;
  const neckRing: THREE.Vector3[] = [];
  // Front half: s = -0.39 -> +0.39
  for (let i = 0; i <= halfSamples; i++) {
    const s = lerp(-0.39, 0.39, i / halfSamples);
    neckRing.push(samplePanelVertex(true, s, 1.0, cut, fit, bundles, details, m, 0));
  }
  // Back half: s = -0.39 (+X) -> +0.39 (-X)
  for (let i = 1; i < halfSamples; i++) {
    const s = lerp(-0.39, 0.39, i / halfSamples);
    neckRing.push(samplePanelVertex(false, s, 1.0, cut, fit, bundles, details, m, 0));
  }

  // Construct an authentic flat ribbed knit band (NOT a round floating torus wire!)
  const bandHeight =
    details.collarStyle === 'heavy-rib'
      ? 0.024
      : details.collarStyle === 'raw-edge'
      ? 0.008
      : details.collarStyle === 'bound-trim'
      ? 0.014
      : 0.0185;
  const bandThick = 0.0042 * gsm.collarThickScale;

  const nPts = neckRing.length;
  const profileSteps = 10; // Cross-section loop around the flat rib band
  const pos: number[] = [];
  const uvs: number[] = [];
  const idx: number[] = [];

  for (let i = 0; i <= nPts; i++) {
    const p = neckRing[i % nPts];
    const prev = neckRing[(i - 1 + nPts) % nPts];
    const next = neckRing[(i + 1) % nPts];
    const tan = new THREE.Vector3().subVectors(next, prev).normalize();

    // Outward radial horizontal direction from neck center
    const outward = new THREE.Vector3(p.x, 0, p.z - m.neckCenterZ).normalize();
    const upDir = new THREE.Vector3(0, 1, 0);
    // Tilt rib band subtly inward toward neck as it rises (real sewn collar posture!)
    const slopeDir = upDir
      .clone()
      .multiplyScalar(0.82)
      .addScaledVector(outward, -0.57)
      .normalize();
    const thickDir = new THREE.Vector3().crossVectors(tan, slopeDir).normalize();
    if (thickDir.dot(outward) < 0) thickDir.negate();

    for (let j = 0; j <= profileSteps; j++) {
      const a = (j / profileSteps) * Math.PI * 2;
      // Flat stadium/ribbon cross-section: tall along slopeDir, thin along thickDir
      const alongBand = (Math.cos(a) * 0.5 + 0.32) * bandHeight;
      const acrossThick = Math.sin(a) * bandThick;

      const vx = p.x + slopeDir.x * alongBand + thickDir.x * acrossThick;
      const vy = p.y + slopeDir.y * alongBand + thickDir.y * acrossThick;
      const vz = p.z + slopeDir.z * alongBand + thickDir.z * acrossThick;

      pos.push(vx, vy, vz);
      uvs.push(i / nPts, j / profileSteps);
    }
  }

  for (let i = 0; i < nPts; i++) {
    for (let j = 0; j < profileSteps; j++) {
      const a = i * (profileSteps + 1) + j;
      const b = (i + 1) * (profileSteps + 1) + j;
      const c = (i + 1) * (profileSteps + 1) + (j + 1);
      const d = i * (profileSteps + 1) + (j + 1);
      idx.push(a, d, b);
      idx.push(b, d, c);
    }
  }

  const collarGeo = new THREE.BufferGeometry();
  collarGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  collarGeo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  collarGeo.setIndex(idx);
  collarGeo.computeVertexNormals();

  const collarMesh = new THREE.Mesh(collarGeo, neckMat);
  collarMesh.castShadow = true;
  collarMesh.receiveShadow = true;
  collarGroup.add(collarMesh);

  // Subtle collar-to-body binding topstitch seam
  if (details.collarStyle !== 'raw-edge') {
    const stitchPts = neckRing.map((p) => {
      const outward = new THREE.Vector3(p.x, 0, p.z - m.neckCenterZ).normalize();
      return p
        .clone()
        .add(new THREE.Vector3(outward.x * 0.0025, -0.0035, outward.z * 0.0025));
    });
    const stitchCurve = new THREE.CatmullRomCurve3(stitchPts, true);
    const stitchGeo = new THREE.TubeGeometry(stitchCurve, 56, 0.0010, 6, true);
    collarGroup.add(new THREE.Mesh(stitchGeo, bundles.seamMaterial));
  }

  // Henley 3-button placket OR Polo 2-button placket + folded collar wings
  if (collarCut === 'henley' || collarCut === 'polo') {
    const numButtons = collarCut === 'henley' ? 3 : 2;
    const placketTopY = samplePanelVertex(
      true,
      0,
      1.0,
      cut,
      fit,
      bundles,
      details,
      m,
      0
    ).y;
    const placketBottomY = placketTopY - (collarCut === 'henley' ? 0.145 : 0.125);

    const placketPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 10; i++) {
      const py = lerp(placketTopY, placketBottomY, i / 10);
      const vApprox = Math.max(
        0,
        Math.min(1, (py - m.hemBaseY) / (NECK_BASE_Y - m.hemBaseY))
      );
      const pt = samplePanelVertex(true, 0, vApprox, cut, fit, bundles, details, m, 0);
      placketPts.push(new THREE.Vector3(0, py, pt.z + 0.0025));
    }

    const placketGroup = new THREE.Group();
    const stripGeo = new THREE.BoxGeometry(
      0.028,
      placketTopY - placketBottomY,
      0.0045,
      2,
      10,
      1
    );
    const sPos = stripGeo.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      const ly = sPos.getY(i);
      const t =
        1 - (ly + (placketTopY - placketBottomY) / 2) / (placketTopY - placketBottomY);
      const idxP = Math.min(10, Math.max(0, Math.round(t * 10)));
      sPos.setY(i, placketPts[idxP].y);
      sPos.setZ(i, sPos.getZ(i) + placketPts[idxP].z);
    }
    stripGeo.computeVertexNormals();
    const stripMesh = new THREE.Mesh(stripGeo, bundles.outerMaterial);
    stripMesh.castShadow = true;
    placketGroup.add(stripMesh);

    const buttonMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color('#272320'),
      roughness: 0.35,
      metalness: 0.08,
    });
    for (let b = 0; b < numButtons; b++) {
      const bt = (b + 0.65) / (numButtons + 0.35);
      const idxP = Math.min(10, Math.round(bt * 10));
      const p = placketPts[idxP];
      const btnGeo = new THREE.CylinderGeometry(0.0062, 0.0062, 0.0030, 16);
      btnGeo.rotateX(Math.PI / 2);
      const btn = new THREE.Mesh(btnGeo, buttonMat);
      btn.position.set(0, p.y, p.z + 0.0032);
      btn.castShadow = true;
      placketGroup.add(btn);
    }

    collarGroup.add(placketGroup);

    if (collarCut === 'polo') {
      ([-1, 1] as const).forEach((side) => {
        const wingShape = new THREE.Shape();
        wingShape.moveTo(0, 0);
        wingShape.lineTo(side * 0.055, -0.022);
        wingShape.lineTo(side * 0.042, -0.058);
        wingShape.lineTo(side * 0.004, -0.036);
        wingShape.closePath();

        const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
          depth: 0.0045,
          bevelEnabled: true,
          bevelThickness: 0.0015,
          bevelSize: 0.0015,
          bevelSegments: 2,
        });
        const wing = new THREE.Mesh(wingGeo, neckMat);
        const anchor = samplePanelVertex(
          true,
          side * 0.14,
          1.0,
          cut,
          fit,
          bundles,
          details,
          m,
          0
        );
        wing.position.set(side * 0.012, anchor.y + 0.016, anchor.z + 0.005);
        wing.rotation.set(-0.22, side * 0.36, side * -0.10);
        wing.castShadow = true;
        collarGroup.add(wing);
      });
    }
  }

  return collarGroup;
}

/**
 * Builds authentic construction seams (side seams, shoulder seams, raglan/armhole seams, and continuous bottom hem).
 */
function buildConstructionSeamsAndHem(
  cut: TShirtCut,
  fit: GarmentFitOption,
  bundles: FabricMaterialBundle,
  details: GarmentDetails,
  m: GarmentMetrics
): THREE.Group {
  const seamGroup = new THREE.Group();
  const gsm = bundles.gsmPhysics;

  // 1. Left & Right Side Seams (exact join line between front & back panels below underarm)
  ([-1, 1] as const).forEach((side) => {
    const seamPts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const v = lerp(details.hemStyle === 'split-vent' ? 0.08 : 0.0, V_ARMPIT_RATIO, i / 16);
      seamPts.push(
        samplePanelVertex(true, side, v, cut, fit, bundles, details, m, 0)
      );
    }
    const curve = new THREE.CatmullRomCurve3(seamPts);
    const seamGeo = new THREE.TubeGeometry(curve, 24, 0.0016, 6, false);
    seamGroup.add(new THREE.Mesh(seamGeo, bundles.seamMaterial));
  });

  // 2. Shoulder Seams OR Raglan Diagonal Seams
  ([-1, 1] as const).forEach((side) => {
    const pts: THREE.Vector3[] = [];
    if (cut.threeDConfig.isRaglan) {
      for (let i = 0; i <= 14; i++) {
        const t = i / 14;
        const s = side * lerp(0.39, 1.0, t);
        const v = lerp(1.0, V_ARMPIT_RATIO, t);
        pts.push(samplePanelVertex(true, s, v, cut, fit, bundles, details, m, 0));
      }
    } else {
      for (let i = 0; i <= 12; i++) {
        const s = side * lerp(0.39, 1.0, i / 12);
        pts.push(samplePanelVertex(true, s, 1.0, cut, fit, bundles, details, m, 0));
      }
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const seamGeo = new THREE.TubeGeometry(curve, 20, 0.0017, 6, false);
    seamGroup.add(new THREE.Mesh(seamGeo, bundles.seamMaterial));
  });

  // 3. Armhole Scye Trim (Ribbed binding on Tank OR subtle sewn armhole seam on Set-In Sleeves)
  ([-1, 1] as const).forEach((side) => {
    const loopPts: THREE.Vector3[] = [];
    for (let i = 0; i < 36; i++) {
      const phi = (i / 36) * Math.PI * 2;
      loopPts.push(
        sampleArmholeLoopPoint(side, phi, cut, fit, bundles, m, 0)
      );
    }
    const curve = new THREE.CatmullRomCurve3(loopPts, true);
    if (cut.threeDConfig.isSleeveless) {
      const trimGeo = new THREE.TubeGeometry(
        curve,
        36,
        0.0052 * gsm.collarThickScale,
        8,
        true
      );
      seamGroup.add(new THREE.Mesh(trimGeo, bundles.ribMaterial));
    } else if (!cut.threeDConfig.isRaglan) {
      const seamGeo = new THREE.TubeGeometry(curve, 36, 0.0015, 6, true);
      seamGroup.add(new THREE.Mesh(seamGeo, bundles.seamMaterial));
    }
  });

  // 4. Continuous Bottom Hem Folded Rim + Double-Needle Stitch Line
  const hemPts: THREE.Vector3[] = [];
  const hemStitchPts: THREE.Vector3[] = [];
  const hemSamples = 28;
  for (let i = 0; i <= hemSamples; i++) {
    const s = lerp(-1, 1, i / hemSamples);
    hemPts.push(samplePanelVertex(true, s, 0.0, cut, fit, bundles, details, m, 0));
    hemStitchPts.push(
      samplePanelVertex(true, s, 0.032, cut, fit, bundles, details, m, 0)
    );
  }
  for (let i = 1; i < hemSamples; i++) {
    const s = lerp(-1, 1, i / hemSamples);
    hemPts.push(samplePanelVertex(false, s, 0.0, cut, fit, bundles, details, m, 0));
    hemStitchPts.push(
      samplePanelVertex(false, s, 0.032, cut, fit, bundles, details, m, 0)
    );
  }

  const hemCurve = new THREE.CatmullRomCurve3(hemPts, true);
  const hemRadius = 0.0040 * gsm.hemThickScale;
  const hemGeo = new THREE.TubeGeometry(hemCurve, 64, hemRadius, 8, true);
  const hemMesh = new THREE.Mesh(hemGeo, bundles.outerMaterial);
  hemMesh.castShadow = true;
  seamGroup.add(hemMesh);

  const hemStitchCurve = new THREE.CatmullRomCurve3(hemStitchPts, true);
  const hemStitchGeo = new THREE.TubeGeometry(hemStitchCurve, 64, 0.0010, 6, true);
  seamGroup.add(new THREE.Mesh(hemStitchGeo, bundles.seamMaterial));

  return seamGroup;
}

export function buildThreeDTShirt(
  cut: TShirtCut,
  fit: GarmentFitOption,
  bundles: FabricMaterialBundle,
  details: GarmentDetails
): GarmentBuildResult {
  const group = new THREE.Group();
  group.name = 'CustomThreeDTShirt';

  const metrics = getGarmentMetrics(cut, fit, bundles);

  // 1. Watertight Front & Back Torso Panels (with true armhole cutouts & shoulder seams)
  const frontGeo = buildTorsoPanelGeometry(true, cut, fit, bundles, details, metrics, 0);
  const frontMesh = new THREE.Mesh(frontGeo, bundles.outerMaterial);
  frontMesh.name = 'TShirtFrontPanel';
  frontMesh.castShadow = true;
  frontMesh.receiveShadow = true;
  group.add(frontMesh);

  const backGeo = buildTorsoPanelGeometry(false, cut, fit, bundles, details, metrics, 0);
  const backMesh = new THREE.Mesh(backGeo, bundles.outerMaterial);
  backMesh.name = 'TShirtBackPanel';
  backMesh.castShadow = true;
  backMesh.receiveShadow = true;
  group.add(backMesh);

  // Interior fabric shells (visible inside neckline & hem openings)
  const frontInnerGeo = buildTorsoPanelGeometry(
    true,
    cut,
    fit,
    bundles,
    details,
    metrics,
    bundles.gsmPhysics.wallThickness
  );
  group.add(new THREE.Mesh(frontInnerGeo, bundles.interiorMaterial));

  const backInnerGeo = buildTorsoPanelGeometry(
    false,
    cut,
    fit,
    bundles,
    details,
    metrics,
    bundles.gsmPhysics.wallThickness
  );
  group.add(new THREE.Mesh(backInnerGeo, bundles.interiorMaterial));

  // 2. Watertight Tubular Sleeves joined directly onto Armhole Scye Openings
  let leftSleeveMesh: THREE.Mesh | null = null;
  let rightSleeveMesh: THREE.Mesh | null = null;

  if (!cut.threeDConfig.isSleeveless) {
    const sleeveMat = cut.threeDConfig.isRaglan
      ? bundles.contrastMaterial
      : bundles.outerMaterial;

    const leftBuilt = buildTailoredSleeve(
      1,
      cut,
      fit,
      bundles,
      details,
      metrics,
      sleeveMat
    );
    leftSleeveMesh = leftBuilt.outerMesh;
    leftSleeveMesh.name = 'TShirtLeftSleeve';
    group.add(leftBuilt.group);

    const rightBuilt = buildTailoredSleeve(
      -1,
      cut,
      fit,
      bundles,
      details,
      metrics,
      sleeveMat
    );
    rightSleeveMesh = rightBuilt.outerMesh;
    rightSleeveMesh.name = 'TShirtRightSleeve';
    group.add(rightBuilt.group);
  }

  // 3. Flat-lying Ribbed Collar Band & Henley / Polo Plackets
  group.add(buildCollarAndPlacket(cut, fit, bundles, details, metrics));

  // 4. Construction Seams & Continuous Bottom Hem
  group.add(buildConstructionSeamsAndHem(cut, fit, bundles, details, metrics));

  return {
    group,
    frontMesh,
    backMesh,
    leftSleeveMesh,
    rightSleeveMesh,
    dispose: () => {
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
    },
  };
}
