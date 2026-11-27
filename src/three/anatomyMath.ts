import * as THREE from 'three';

/**
 * Shared anatomical coordinate system for the adult male fashion model (1.84m tall).
 * Grounded at y = 0.0. Used by both maleModelBuilder.ts and garmentBuilder.ts so
 * every T-shirt cut, fit, sleeve, armhole, and GSM weight aligns with the exact body.
 */

export const MODEL_HEIGHT = 1.84;
export const HIP_Y = 0.88;
export const WAIST_Y = 1.07;
export const CHEST_Y = 1.33;
export const SHOULDER_Y = 1.455;
export const NECK_BASE_Y = 1.532;
export const NECK_TOP_Y = 1.635;

export interface TorsoSample {
  x: number;
  y: number;
  z: number;
  halfW: number;
  frontD: number;
  backD: number;
  centerZ: number;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/**
 * Returns torso profile dimensions (half-width, front depth, back depth, spine Z-offset)
 * at any height y in [0.82, 1.55].
 */
export function getTorsoProfile(y: number): {
  halfW: number;
  frontD: number;
  backD: number;
  centerZ: number;
} {
  // Natural S-curve of human spine (subtle lumbar lordosis & thoracic kyphosis)
  const lumbarCurve = Math.sin(smoothstep(0.86, 1.25, y) * Math.PI) * 0.011;
  const upperBackCurve = -smoothstep(1.22, 1.50, y) * 0.013;
  const centerZ = lumbarCurve + upperBackCurve;

  // Width profile: hips -> athletic waist -> V-taper chest -> shoulder acromion -> trapezius slope to neck
  let halfW = 0.165;
  if (y < WAIST_Y) {
    const t = smoothstep(0.84, WAIST_Y, y);
    halfW = lerp(0.168, 0.154, t);
  } else if (y < CHEST_Y) {
    const t = smoothstep(WAIST_Y, CHEST_Y, y);
    halfW = lerp(0.154, 0.194, Math.pow(t, 0.86));
  } else if (y < SHOULDER_Y) {
    const t = smoothstep(CHEST_Y, SHOULDER_Y, y);
    halfW = lerp(0.194, 0.214, smoothstep(0, 1, t));
  } else {
    const t = smoothstep(SHOULDER_Y, NECK_BASE_Y + 0.015, y);
    halfW = lerp(0.214, 0.064, Math.pow(t, 0.80));
  }

  // Front & back depth profile
  let frontD = 0.106;
  let backD = 0.110;

  if (y < WAIST_Y) {
    const t = smoothstep(0.84, WAIST_Y, y);
    frontD = lerp(0.108, 0.101, t);
    backD = lerp(0.118, 0.099, t);
  } else if (y < CHEST_Y) {
    const t = smoothstep(WAIST_Y, CHEST_Y, y);
    frontD = lerp(0.101, 0.128, Math.pow(t, 0.82));
    backD = lerp(0.099, 0.116, t);
  } else if (y < SHOULDER_Y) {
    const t = smoothstep(CHEST_Y, SHOULDER_Y, y);
    frontD = lerp(0.128, 0.098, t);
    backD = lerp(0.116, 0.102, t);
  } else {
    const t = smoothstep(SHOULDER_Y, NECK_BASE_Y + 0.015, y);
    frontD = lerp(0.098, 0.060, t);
    backD = lerp(0.102, 0.062, t);
  }

  return { halfW, frontD, backD, centerZ };
}

/**
 * Samples a point on the anatomical male torso at height y and angle theta.
 * theta = 0 -> front center (+Z)
 * theta = +PI/2 -> left side (+X)
 * theta = PI -> back center (-Z)
 * theta = -PI/2 -> right side (-X)
 */
export function sampleTorsoPoint(y: number, theta: number): TorsoSample {
  const { halfW, frontD, backD, centerZ } = getTorsoProfile(y);

  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);
  const isFront = cosT >= 0;

  // Super-ellipse shaping so chest & upper back have natural breadth
  const baseX = halfW * Math.sign(sinT) * Math.pow(Math.abs(sinT), 0.88);
  let baseZ =
    centerZ +
    (isFront ? frontD : -backD) * Math.pow(Math.abs(cosT), 0.78);

  // Subtle anatomical muscle definition on bare skin
  const chestBand = Math.exp(-Math.pow((y - 1.31) / 0.075, 2));
  const pecLobe = Math.exp(-Math.pow((Math.abs(sinT) - 0.42) / 0.28, 2));
  const sternumDip = Math.exp(-Math.pow(sinT / 0.14, 2));

  if (isFront) {
    baseZ += chestBand * (pecLobe * 0.010 - sternumDip * 0.006) * cosT;
    const clavicleBand = Math.exp(-Math.pow((y - 1.47) / 0.022, 2));
    const clavicleSpan =
      smoothstep(0.12, 0.65, Math.abs(sinT)) * (1 - smoothstep(0.65, 0.92, Math.abs(sinT)));
    baseZ += clavicleBand * clavicleSpan * 0.005 * cosT;
    const absBand = Math.exp(-Math.pow((y - 1.12) / 0.11, 2));
    baseZ +=
      absBand *
      (Math.exp(-Math.pow((Math.abs(sinT) - 0.22) / 0.16, 2)) * 0.0035) *
      cosT;
  } else {
    const backBand = Math.exp(-Math.pow((y - 1.34) / 0.09, 2));
    const scapulaLobe = Math.exp(-Math.pow((Math.abs(sinT) - 0.45) / 0.25, 2));
    const spineFurrow = Math.exp(-Math.pow(sinT / 0.13, 2));
    baseZ -= backBand * (scapulaLobe * 0.008 - spineFurrow * 0.006) * Math.abs(cosT);
  }

  return {
    x: baseX,
    y,
    z: baseZ,
    halfW,
    frontD,
    backD,
    centerZ,
  };
}

/**
 * Arm centerline spline in world space for side = +1 (left arm, +X) or -1 (right arm, -X).
 * Relaxed neutral standing posture with natural ~4-5cm air gap between arms and torso.
 * t = 0.0: shoulder head / glenohumeral joint
 * t = 0.48: elbow
 * t = 1.0: wrist
 */
export function getArmCenterPoint(
  side: 1 | -1,
  t: number,
  out = new THREE.Vector3()
): THREE.Vector3 {
  const clamped = Math.max(0, Math.min(1, t));

  const p0x = side * 0.194;
  const p0y = 1.405;
  const p0z = -0.012;

  const p1x = side * 0.254;
  const p1y = 1.135;
  const p1z = -0.016;

  const p2x = side * 0.268;
  const p2y = 0.866;
  const p2z = 0.036;

  const u = 1 - clamped;
  const x = u * u * p0x + 2 * u * clamped * p1x + clamped * clamped * p2x;
  const y = u * u * p0y + 2 * u * clamped * p1y + clamped * clamped * p2y;
  const z = u * u * p0z + 2 * u * clamped * p1z + clamped * clamped * p2z;

  return out.set(x, y, z);
}

/**
 * Arm tangent direction along centerline at parameter t (points shoulder -> wrist).
 */
export function getArmTangent(
  side: 1 | -1,
  t: number,
  out = new THREE.Vector3()
): THREE.Vector3 {
  const dt = 0.005;
  const a = getArmCenterPoint(side, Math.max(0, t - dt), new THREE.Vector3());
  const b = getArmCenterPoint(side, Math.min(1, t + dt), new THREE.Vector3());
  return out.subVectors(b, a).normalize();
}

/**
 * Twist-free anatomical frame along the arm at parameter t:
 * - tangent: shoulder -> wrist
 * - forward: front of arm (+Z orthogonalized)
 * - outward: outer/lateral side of arm (+X for left arm side=+1, -X for right arm side=-1)
 */
export function getArmFrame(
  side: 1 | -1,
  t: number
): {
  center: THREE.Vector3;
  tangent: THREE.Vector3;
  forward: THREE.Vector3;
  outward: THREE.Vector3;
} {
  const center = getArmCenterPoint(side, t, new THREE.Vector3());
  const tangent = getArmTangent(side, t, new THREE.Vector3());
  const refForward = new THREE.Vector3(0, 0, 1);

  const forward = refForward
    .clone()
    .addScaledVector(tangent, -refForward.dot(tangent))
    .normalize();

  // For side = +1: forward (+Z) x tangent (-Y) = +X (outward left)
  // For side = -1: -1 * (forward x tangent) = -X (outward right)
  const outward = new THREE.Vector3()
    .crossVectors(forward, tangent)
    .multiplyScalar(side)
    .normalize();

  return { center, tangent, forward, outward };
}

/**
 * Anatomical arm cross-section radius (outward rx, sagittal rz) at parameter t in [0, 1].
 */
export function getArmRadius(t: number): { rx: number; rz: number } {
  const deltoid = Math.exp(-Math.pow((t - 0.07) / 0.11, 2)) * 0.013;
  const bicep = Math.exp(-Math.pow((t - 0.27) / 0.14, 2)) * 0.007;
  const forearm = Math.exp(-Math.pow((t - 0.60) / 0.14, 2)) * 0.0065;

  const base = lerp(0.052, 0.029, Math.pow(t, 0.85));
  const rx = base + deltoid * 0.85 + bicep * 0.72 + forearm * 0.78;
  const rz = base + deltoid * 1.04 + bicep * 1.12 + forearm * 0.88;

  return { rx, rz };
}
