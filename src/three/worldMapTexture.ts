import * as THREE from 'three';
import { DELHI_HUB, JOURNEY_DESTINATIONS } from '../utils/journeyMath';

type LatLonRing = Array<[number, number]>; // [lon, lat]

// Clean, accurate simplified world continent silhouettes for crisp architectural cartography.
const CONTINENT_POLYGONS: LatLonRing[] = [
  // North America
  [
    [-168, 65], [-162, 70], [-140, 70], [-125, 70], [-110, 68], [-94, 68], [-82, 63],
    [-76, 56], [-64, 59], [-55, 51], [-66, 44], [-70, 41], [-75, 36], [-81, 30], [-81, 25],
    [-84, 30], [-92, 29], [-97, 26], [-96, 19], [-90, 21], [-87, 21], [-84, 15], [-83, 10],
    [-79, 8], [-82, 8], [-86, 12], [-92, 14], [-104, 19], [-109, 25], [-114, 31], [-117, 33],
    [-123, 39], [-124, 48], [-131, 55], [-141, 60], [-152, 59], [-162, 55], [-166, 60],
  ],
  // Greenland
  [
    [-51, 60], [-42, 60], [-25, 70], [-18, 81], [-42, 83], [-60, 81], [-71, 76], [-56, 70], [-52, 64],
  ],
  // South America
  [
    [-79, 9], [-72, 12], [-62, 10], [-52, 4], [-48, 0], [-39, -3], [-35, -6], [-38, -14],
    [-41, -22], [-48, -26], [-53, -34], [-58, -38], [-65, -43], [-67, -55], [-73, -53],
    [-75, -44], [-72, -33], [-70, -18], [-77, -12], [-81, -5], [-79, 1], [-77, 7],
  ],
  // Europe (mainland + Scandinavia + Iberia + Italy + Greece)
  [
    [-9, 37], [-9, 43], [-2, 43], [-5, 48], [2, 51], [8, 54], [10, 58], [5, 61], [10, 65],
    [16, 69], [28, 71], [31, 69], [25, 65], [21, 60], [18, 59], [14, 55], [20, 55], [28, 60],
    [32, 62], [44, 66], [56, 68], [60, 58], [50, 50], [42, 46], [36, 46], [31, 46], [28, 42],
    [24, 37], [19, 40], [14, 45], [16, 40], [15, 38], [12, 41], [9, 44], [5, 43], [3, 42],
    [-2, 37], [-6, 36],
  ],
  // UK & Ireland
  [
    [-6, 50], [2, 51], [1, 53], [-1, 56], [-4, 58], [-6, 57], [-5, 53], [-6, 50],
  ],
  [
    [-10, 51], [-6, 52], [-6, 55], [-9, 55], [-10, 53],
  ],
  // Africa
  [
    [-17, 15], [-16, 21], [-10, 31], [-6, 36], [3, 37], [11, 37], [11, 33], [20, 32], [25, 32],
    [33, 31], [38, 22], [43, 12], [51, 11], [47, 5], [41, -3], [40, -14], [35, -20], [32, -26],
    [28, -33], [18, -34], [15, -26], [12, -17], [13, -8], [9, -1], [8, 4], [2, 6], [-8, 5],
    [-13, 9],
  ],
  // Madagascar
  [
    [44, -25], [47, -25], [50, -15], [49, -12], [45, -16], [44, -21],
  ],
  // Asia + Middle East + India + Southeast Asia
  [
    [27, 41], [35, 42], [42, 41], [48, 45], [56, 52], [60, 68], [72, 72], [90, 74], [112, 73],
    [134, 71], [156, 69], [176, 67], [170, 60], [160, 54], [156, 51], [142, 54], [135, 43],
    [129, 36], [126, 39], [122, 41], [121, 32], [121, 24], [114, 22], [108, 21], [109, 13],
    [104, 10], [101, 13], [104, 2], [101, 3], [98, 12], [96, 17], [92, 22], [89, 22],
    [85, 20], [80, 13], [77, 8], [74, 14], [72, 21], [67, 25], [59, 25], [54, 26], [51, 29],
    [59, 22], [54, 16], [44, 13], [41, 18], [35, 29], [35, 36], [28, 36],
  ],
  // Sri Lanka
  [
    [79.7, 9.7], [81.2, 8.7], [81.8, 7.1], [80.5, 5.9], [79.8, 7.2],
  ],
  // Japan
  [
    [130, 31], [132, 34], [136, 34], [140, 36], [142, 40], [145, 44], [141, 45], [140, 41],
    [137, 37], [133, 35], [130, 33],
  ],
  // Sumatra / Java / Borneo (Indonesia)
  [
    [95, 5], [99, 2], [105, -6], [104, -6], [98, 0],
  ],
  [
    [105, -6], [115, -8.8], [116, -8.3], [106, -5.8],
  ],
  [
    [109, 1], [115, 5], [119, 1], [116, -4], [110, -3],
  ],
  // Philippines
  [
    [120, 18], [123, 18], [126, 7], [122, 7], [121, 14],
  ],
  // Australia
  [
    [114, -22], [122, -18], [129, -15], [136, -12], [141, -16], [143, -11], [146, -18],
    [153, -27], [151, -34], [149, -37], [141, -38], [134, -33], [126, -32], [115, -34], [113, -26],
  ],
  // New Zealand
  [
    [172, -34], [178, -38], [174, -41], [167, -46], [170, -45], [173, -39],
  ],
];

function lonToX(lon: number, width: number): number {
  return ((lon + 180) / 360) * width;
}

function latToY(lat: number, height: number): number {
  return ((90 - lat) / 180) * height;
}

export interface GlobeTextureBundle {
  colorMap: THREE.CanvasTexture;
  roughnessMap: THREE.CanvasTexture;
  emissiveMap: THREE.CanvasTexture;
  dispose: () => void;
}

export function createProceduralGlobeTextures(maxAnisotropy: number): GlobeTextureBundle {
  const width = 2048;
  const height = 1024;

  // 1. Albedo / Color Map
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const ctx = colorCanvas.getContext('2d')!;

  const oceanGrad = ctx.createLinearGradient(0, 0, 0, height);
  oceanGrad.addColorStop(0, '#07111F');
  oceanGrad.addColorStop(0.25, '#0B1A2E');
  oceanGrad.addColorStop(0.5, '#0E223B');
  oceanGrad.addColorStop(0.75, '#0B1A2E');
  oceanGrad.addColorStop(1, '#060E1A');
  ctx.fillStyle = oceanGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle lat/lon cartographic graticule
  ctx.strokeStyle = 'rgba(200, 155, 60, 0.11)';
  ctx.lineWidth = 1;
  for (let lon = -180; lon <= 180; lon += 15) {
    const x = lonToX(lon, width);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    const y = latToY(lat, height);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }
  // Slightly brighter equator & tropic hairlines
  ctx.strokeStyle = 'rgba(229, 193, 88, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, latToY(0, height));
  ctx.lineTo(width, latToY(0, height));
  ctx.stroke();

  // Fill continents in rich architectural midnight slate-navy with gold coastlines
  const drawContinents = (target: CanvasRenderingContext2D, fill: string, stroke?: string, strokeW = 1.8) => {
    for (const poly of CONTINENT_POLYGONS) {
      target.beginPath();
      poly.forEach(([lon, lat], idx) => {
        const x = lonToX(lon, width);
        const y = latToY(lat, height);
        if (idx === 0) target.moveTo(x, y);
        else target.lineTo(x, y);
      });
      target.closePath();
      target.fillStyle = fill;
      target.fill();
      if (stroke) {
        target.strokeStyle = stroke;
        target.lineWidth = strokeW;
        target.stroke();
      }
    }
  };

  drawContinents(ctx, '#13253D', 'rgba(232, 196, 98, 0.56)', 2.1);

  // Subtle highlight glow over India & major travel regions
  const indiaGrad = ctx.createRadialGradient(
    lonToX(77.2, width),
    latToY(22.5, height),
    4,
    lonToX(77.2, width),
    latToY(22.5, height),
    95
  );
  indiaGrad.addColorStop(0, 'rgba(229, 193, 88, 0.3)');
  indiaGrad.addColorStop(1, 'rgba(229, 193, 88, 0)');
  ctx.fillStyle = indiaGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Roughness Map (satin-matte ocean ~0.50 -> #808080 avoids harsh white glare, land matte ~0.86 -> #DCDCDC)
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = width;
  roughCanvas.height = height;
  const rCtx = roughCanvas.getContext('2d')!;
  rCtx.fillStyle = '#808080';
  rCtx.fillRect(0, 0, width, height);
  drawContinents(rCtx, '#DCDCDC');

  // 3. Emissive Map (subtle golden coastlines + destination city glows)
  const emCanvas = document.createElement('canvas');
  emCanvas.width = width;
  emCanvas.height = height;
  const eCtx = emCanvas.getContext('2d')!;
  eCtx.fillStyle = '#000000';
  eCtx.fillRect(0, 0, width, height);

  for (const poly of CONTINENT_POLYGONS) {
    eCtx.beginPath();
    poly.forEach(([lon, lat], idx) => {
      const x = lonToX(lon, width);
      const y = latToY(lat, height);
      if (idx === 0) eCtx.moveTo(x, y);
      else eCtx.lineTo(x, y);
    });
    eCtx.closePath();
    eCtx.strokeStyle = 'rgba(200, 155, 60, 0.28)';
    eCtx.lineWidth = 1.6;
    eCtx.stroke();
  }

  // City hub lights
  const hubs = [
    DELHI_HUB,
    ...JOURNEY_DESTINATIONS,
    { lat: 40.71, lon: -74.01 }, // NYC
    { lat: -33.87, lon: 151.21 }, // Sydney
    { lat: 41.9, lon: 12.5 }, // Rome
    { lat: 52.52, lon: 13.4 }, // Berlin
    { lat: 13.75, lon: 100.5 }, // Bangkok
    { lat: -8.34, lon: 115.09 }, // Bali
    { lat: 46.95, lon: 7.45 }, // Switzerland
  ];
  for (const hub of hubs) {
    const cx = lonToX(hub.lon, width);
    const cy = latToY(hub.lat, height);
    const g = eCtx.createRadialGradient(cx, cy, 0, cx, cy, 18);
    g.addColorStop(0, 'rgba(255, 226, 138, 0.95)');
    g.addColorStop(0.35, 'rgba(200, 155, 60, 0.45)');
    g.addColorStop(1, 'rgba(200, 155, 60, 0)');
    eCtx.fillStyle = g;
    eCtx.beginPath();
    eCtx.arc(cx, cy, 18, 0, Math.PI * 2);
    eCtx.fill();
  }

  const colorMap = new THREE.CanvasTexture(colorCanvas);
  colorMap.colorSpace = THREE.SRGBColorSpace;
  colorMap.anisotropy = maxAnisotropy;

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.anisotropy = maxAnisotropy;

  const emissiveMap = new THREE.CanvasTexture(emCanvas);
  emissiveMap.colorSpace = THREE.SRGBColorSpace;
  emissiveMap.anisotropy = maxAnisotropy;

  return {
    colorMap,
    roughnessMap,
    emissiveMap,
    dispose: () => {
      colorMap.dispose();
      roughnessMap.dispose();
      emissiveMap.dispose();
    },
  };
}

export function createSoftParticleTexture(): THREE.CanvasTexture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 240, 194, 1)');
  grad.addColorStop(0.35, 'rgba(229, 193, 88, 0.55)');
  grad.addColorStop(1, 'rgba(229, 193, 88, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
