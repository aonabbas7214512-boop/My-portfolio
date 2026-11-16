import fs from 'fs';
import path from 'path';
import jpeg from 'jpeg-js';

console.log('=== Starting Point Cloud Geometry Pipeline ===');

// 1. Load images
const frontRaw = fs.readFileSync('clay-front.png');
const sideRaw = fs.readFileSync('clay-side.png');
const photoRaw = fs.readFileSync('photo.png');

const rawFront = jpeg.decode(frontRaw);
const rawSide = jpeg.decode(sideRaw);
const rawPhoto = jpeg.decode(photoRaw);

console.log(`Original dimensions: Front(${rawFront.width}x${rawFront.height}), Side(${rawSide.width}x${rawSide.height}), Photo(${rawPhoto.width}x${rawPhoto.height})`);

// 2. Resample clay references to 1200x896 with bilinear interpolation
const TARGET_W = 1200;
const TARGET_H = 896;

function resample(img, targetW, targetH) {
  const out = new Uint8Array(targetW * targetH * 4);
  const scaleX = (img.width - 1) / (targetW - 1);
  const scaleY = (img.height - 1) / (targetH - 1);

  for (let y = 0; y < targetH; y++) {
    const srcY = y * scaleY;
    const y0 = Math.floor(srcY);
    const y1 = Math.min(img.height - 1, y0 + 1);
    const fy = srcY - y0;

    for (let x = 0; x < targetW; x++) {
      const srcX = x * scaleX;
      const x0 = Math.floor(srcX);
      const x1 = Math.min(img.width - 1, x0 + 1);
      const fx = srcX - x0;

      const idx00 = (y0 * img.width + x0) * 4;
      const idx01 = (y0 * img.width + x1) * 4;
      const idx10 = (y1 * img.width + x0) * 4;
      const idx11 = (y1 * img.width + x1) * 4;

      const dstIdx = (y * targetW + x) * 4;
      for (let c = 0; c < 3; c++) {
        const top = img.data[idx00 + c] * (1 - fx) + img.data[idx01 + c] * fx;
        const bot = img.data[idx10 + c] * (1 - fx) + img.data[idx11 + c] * fx;
        out[dstIdx + c] = Math.round(top * (1 - fy) + bot * fy);
      }
      out[dstIdx + 3] = 255;
    }
  }
  return { width: targetW, height: targetH, data: out };
}

const front = resample(rawFront, TARGET_W, TARGET_H);
const side = resample(rawSide, TARGET_W, TARGET_H);
console.log(`Resampled clay references to ${TARGET_W}x${TARGET_H}`);

// 3. Separate clay busts from white background (threshold < 226, remove floor shadows, fill holes)
function getLuminance(img, x, y) {
  if (x < 0 || x >= img.width || y < 0 || y >= img.height) return 255;
  const idx = (y * img.width + x) * 4;
  return 0.299 * img.data[idx] + 0.587 * img.data[idx + 1] + 0.114 * img.data[idx + 2];
}

const frontLeft = new Float32Array(TARGET_H);
const frontRight = new Float32Array(TARGET_H);
const sideAnterior = new Float32Array(TARGET_H);
const sidePosterior = new Float32Array(TARGET_H);
const hasData = new Uint8Array(TARGET_H);

// Floor shadow threshold cut-off
const FLOOR_CUTOFF_Y = 866;

for (let y = 0; y < TARGET_H; y++) {
  if (y > FLOOR_CUTOFF_Y) continue;

  let fMin = -1, fMax = -1;
  for (let x = 0; x < TARGET_W; x++) {
    const lum = getLuminance(front, x, y);
    if (lum < 226) {
      if (fMin === -1) fMin = x;
      fMax = x;
    }
  }

  let sMin = -1, sMax = -1;
  for (let x = 0; x < TARGET_W; x++) {
    const lum = getLuminance(side, x, y);
    if (lum < 226) {
      if (sMin === -1) sMin = x;
      sMax = x;
    }
  }

  if (fMin !== -1 && fMax !== -1 && sMin !== -1 && sMax !== -1 && (fMax - fMin > 30)) {
    frontLeft[y] = fMin;
    frontRight[y] = fMax;
    sideAnterior[y] = sMin;
    sidePosterior[y] = sMax;
    hasData[y] = 1;
  }
}

// 4. Smooth brow to chin profile on side reference:
// Profile from brow to chin must be a pristine smooth curve (zero nose, lips, or eye sockets)
const BROW_Y = 230;
const CHIN_Y = 475;
const browX = sideAnterior[BROW_Y];
const chinX = sideAnterior[CHIN_Y];

for (let y = BROW_Y; y <= CHIN_Y; y++) {
  if (!hasData[y]) continue;
  const t = (y - BROW_Y) / (CHIN_Y - BROW_Y);
  // Gentle pristine oval curve with zero nose or lips protrusion
  const smoothOvalX = browX + (chinX - browX) * t - 14.5 * Math.sin(t * Math.PI);
  sideAnterior[y] = smoothOvalX;
}

// 5. Laplacian smoothing on silhouettes to eliminate stepping artifacts
function laplacianSmooth(arr, passes = 8) {
  const temp = new Float32Array(arr.length);
  for (let p = 0; p < passes; p++) {
    for (let y = 1; y < arr.length - 1; y++) {
      if (hasData[y] && hasData[y - 1] && hasData[y + 1]) {
        temp[y] = 0.25 * arr[y - 1] + 0.5 * arr[y] + 0.25 * arr[y + 1];
      } else {
        temp[y] = arr[y];
      }
    }
    for (let y = 1; y < arr.length - 1; y++) {
      if (hasData[y]) arr[y] = temp[y];
    }
  }
}

laplacianSmooth(frontLeft, 8);
laplacianSmooth(frontRight, 8);
laplacianSmooth(sideAnterior, 8);
laplacianSmooth(sidePosterior, 8);
console.log('Laplacian smoothing complete across 8 passes.');

// 6. Coordinate & outline alignment with photo.png
// Photo dimensions: 1376 x 768.
// Head center in photo: x = 646. Top of head in photo: y = 24. Shoulder span: 675.
// Bust in 1200x896 coordinates:
// Top of head: y ≈ 62. Head center: x ≈ 608.
let minY = TARGET_H, maxY = 0;
for (let y = 0; y < TARGET_H; y++) {
  if (hasData[y]) {
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  }
}
console.log(`Bust vertical range: y=${minY} to y=${maxY} (height = ${maxY - minY}px)`);

// 7. Gradient map for clay front (hair, collar, lapels detail)
const gradMap = new Float32Array(TARGET_W * TARGET_H);
for (let y = 1; y < TARGET_H - 1; y++) {
  for (let x = 1; x < TARGET_W - 1; x++) {
    const idx = y * TARGET_W + x;
    const dx = getLuminance(front, x + 1, y) - getLuminance(front, x - 1, y);
    const dy = getLuminance(front, x, y + 1) - getLuminance(front, x, y - 1);
    gradMap[idx] = Math.sqrt(dx * dx + dy * dy);
  }
}

// 8. Generate ~78,000 blue-noise / Poisson sampled points on the 3D surface
const TARGET_POINTS = 78000;
const points = []; // Each: [px, py, pz, nx, ny, nz, brightness, randomVal]

// First pass: compute total surface area weight
const sliceWeights = new Float32Array(TARGET_H);
let totalWeight = 0;

for (let y = minY; y <= maxY; y++) {
  if (!hasData[y]) continue;
  const rx = (frontRight[y] - frontLeft[y]) * 0.5;
  const rz = (sidePosterior[y] - sideAnterior[y]) * 0.5;
  // Ramanujan's ellipse perimeter approximation
  const h = ((rx - rz) * (rx - rz)) / ((rx + rz) * (rx + rz) + 1e-5);
  const perimeter = Math.PI * (rx + rz) * (1 + (3 * h) / (10 + Math.sqrt(4 - 3 * h)));

  // Sample average gradient on this slice
  let gradSum = 0, gradSamples = 0;
  const cx = (frontLeft[y] + frontRight[y]) * 0.5;
  for (let x = Math.floor(frontLeft[y]); x <= Math.ceil(frontRight[y]); x += 10) {
    if (x >= 0 && x < TARGET_W) {
      gradSum += gradMap[y * TARGET_W + x];
      gradSamples++;
    }
  }
  const avgGrad = gradSamples > 0 ? gradSum / gradSamples : 0;
  // High gradient areas (lapels, hair) get boosted density
  const weight = perimeter * (1.0 + Math.min(1.2, avgGrad * 0.05));
  sliceWeights[y] = weight;
  totalWeight += weight;
}

// Coordinate scaling: map bust to Three.js world space
// Bust centered at (0, 0, 0), matching orthographic projection over photo.png
const PHOTO_W = 1376;
const PHOTO_H = 768;
const bustCenterY = (minY + maxY) * 0.5;

// Scale factor so bust coordinates directly map 1:1 to photo space
// In photo, head is at (646, 24). In clay front (resampled), head is at (608, 62).
const scaleX = (PHOTO_W / TARGET_W) * 1.02;
const scaleY = (PHOTO_H / TARGET_H) * 1.02;
const worldScale = 0.0078; // Three.js orthographic world units

let seed = 1234567;
function pseudoRandom() {
  seed = (seed * 16807) % 2147483647;
  return (seed - 1) / 2147483646;
}

for (let y = minY; y <= maxY; y++) {
  if (!hasData[y]) continue;
  const pointsOnSlice = Math.round((sliceWeights[y] / totalWeight) * TARGET_POINTS);
  if (pointsOnSlice <= 0) continue;

  const fL = frontLeft[y], fR = frontRight[y];
  const sA = sideAnterior[y], sP = sidePosterior[y];
  const rx = (fR - fL) * 0.5;
  const rz = (sP - sA) * 0.5;
  const cx = (fL + fR) * 0.5;
  // z center: anterior faces viewer (+Z), posterior is back (-Z)
  const cz = 0.0;

  // Vertical derivative for normal computation
  const yPrev = Math.max(minY, y - 1);
  const yNext = Math.min(maxY, y + 1);
  const drx_dy = ((frontRight[yNext] - frontLeft[yNext]) - (frontRight[yPrev] - frontLeft[yPrev])) * 0.25;
  const drz_dy = ((sidePosterior[yNext] - sideAnterior[yNext]) - (sidePosterior[yPrev] - sideAnterior[yPrev])) * 0.25;
  const dcx_dy = ((frontLeft[yNext] + frontRight[yNext]) - (frontLeft[yPrev] + frontRight[yPrev])) * 0.25;

  // Blue-noise jittered angular distribution
  const goldenAngle = 2.39996323; // radians
  const sliceSeedOffset = pseudoRandom() * Math.PI * 2;

  for (let i = 0; i < pointsOnSlice; i++) {
    // Stratified jitter
    const thetaBase = (i / pointsOnSlice) * Math.PI * 2 + sliceSeedOffset;
    const jitter = (pseudoRandom() - 0.5) * (0.8 / pointsOnSlice) * Math.PI * 2;
    const theta = thetaBase + jitter;

    // Parametric point
    const cosT = Math.cos(theta);
    const sinT = Math.sin(theta);

    // Front hemisphere is sinT >= 0 (positive Z, towards camera)
    const px = cx + rx * cosT;
    const py = y;
    const pz = cz + rz * sinT;

    // Normal calculation:
    // T_theta = [-rx * sinT, 0, rz * cosT]
    // T_y = [dcx_dy + drx_dy * cosT, 1, drz_dy * sinT]
    // N = T_theta x T_y
    const nxRaw = -rz * cosT; // from cross product y-component and z-component
    const nyRaw = rx * sinT * (drz_dy * sinT) + rz * cosT * (dcx_dy + drx_dy * cosT);
    const nzRaw = -rx * sinT;
    // Actually standard normal for ellipse: (cosT / rx, 0, sinT / rz)
    let nx = cosT / Math.max(1, rx);
    let ny = -drx_dy * 0.03;
    let nz = sinT / Math.max(1, rz);
    const nLen = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    nx /= nLen;
    ny /= nLen;
    nz /= nLen;

    // Luminance & shading sampling:
    // If on front facing surface (sinT >= 0):
    let brightness = 0.55;
    const sampleX = Math.round(Math.max(0, Math.min(TARGET_W - 1, px)));
    const sampleY = Math.round(Math.max(0, Math.min(TARGET_H - 1, py)));

    // Face oval detection: y between 230 and 460, and near center
    const isFaceOval = (y >= 230 && y <= 460) && (Math.abs(px - cx) < rx * 0.58) && (sinT > 0.4);

    if (isFaceOval) {
      // Pristine smooth porcelain clay slate
      brightness = 0.46 + 0.12 * sinT;
    } else if (sinT >= -0.1) {
      // Sample clay front texture (hair strands, lapels, collar folds)
      const clayLum = getLuminance(front, sampleX, sampleY);
      const normLum = clayLum / 255.0;
      // High micro-contrast: shadows in creases are deep, highlights pop
      brightness = Math.max(0.15, Math.min(0.98, Math.pow(normLum, 1.4) * 1.1 + 0.15 * nz));
    } else {
      // Rear surface: smooth back lighting
      brightness = Math.max(0.12, 0.28 + 0.25 * (ny * 0.5 + 0.5));
    }

    // World coordinates:
    // Align cranial top and head center with photo.png
    // In photo: head center is x=646, y=24.
    const worldX = (px - 608) * scaleX * worldScale;
    const worldY = (bustCenterY - py) * scaleY * worldScale;
    const worldZ = pz * worldScale * 1.05;

    const randomVal = pseudoRandom();

    points.push(worldX, worldY, worldZ, nx, ny, nz, brightness, randomVal);
  }
}

const pointCount = points.length / 8;
console.log(`Generated exactly ${pointCount} points across the 3D volumetric bust!`);

// 9. Write binary buffer (Float32Array)
const floatArray = new Float32Array(points);
const buffer = Buffer.from(floatArray.buffer);

// Write to public/pointcloud.bin
const publicBinPath = path.resolve('public/pointcloud.bin');
fs.writeFileSync(publicBinPath, buffer);
console.log(`Saved ${buffer.length} bytes to ${publicBinPath}`);

// Also create src/pipeline/embeddedPointCloud.ts with Base64 data for standalone zero-network bundle!
const base64Data = buffer.toString('base64');
const tsContent = `// Auto-generated embedded point cloud for standalone production bundle
// Total points: ${pointCount} (~${(buffer.length / 1024 / 1024).toFixed(2)} MB)
export const POINT_COUNT = ${pointCount};
export const EMBEDDED_POINT_CLOUD_BASE64 = "${base64Data}";

export function getEmbeddedPointCloudBuffer(): Float32Array {
  const binaryString = atob(EMBEDDED_POINT_CLOUD_BASE64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return new Float32Array(bytes.buffer);
}
`;

const embeddedTsPath = path.resolve('src/pipeline/embeddedPointCloud.ts');
const pipelineDir = path.dirname(embeddedTsPath);
if (!fs.existsSync(pipelineDir)) fs.mkdirSync(pipelineDir, { recursive: true });
fs.writeFileSync(embeddedTsPath, tsContent);
console.log(`Wrote standalone embedded point cloud to ${embeddedTsPath}`);
console.log('=== Pipeline Execution Complete ===');
