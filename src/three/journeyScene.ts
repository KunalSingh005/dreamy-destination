import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  DELHI_HUB,
  JOURNEY_DESTINATIONS,
  computeJourneyTelemetry,
  createGreatCirclePoints,
  latLonToVector3,
} from '../utils/journeyMath';
import { createProceduralGlobeTextures, createSoftParticleTexture } from './worldMapTexture';

const GLOBE_RADIUS = 2.05;

// Pre-allocated scratch helpers (zero GC inside render loop)
const _vecA = new THREE.Vector3();
const _vecB = new THREE.Vector3();
const _vecC = new THREE.Vector3();
const _up = new THREE.Vector3();
const _right = new THREE.Vector3();
const _mat = new THREE.Matrix4();
const _targetQuat = new THREE.Quaternion();
const _camPosTarget = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2') || probe.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

/**
 * Composite 9-part procedural luxury jetliner (aligned with nose along +Z, wings along +/-X, tail up +Y).
 */
function buildJetAircraft(
  bodyMat: THREE.Material,
  goldMat: THREE.Material,
  visorMat: THREE.Material,
  engineMat: THREE.Material
): THREE.Group {
  const jet = new THREE.Group();
  jet.name = 'luxury-jet';

  // 1. Sculpted tapered fuselage via LatheGeometry (Y-axis -> rotated to +Z)
  const lathePts = [
    new THREE.Vector2(0.0, -0.24),
    new THREE.Vector2(0.016, -0.21),
    new THREE.Vector2(0.036, -0.14),
    new THREE.Vector2(0.044, -0.02),
    new THREE.Vector2(0.045, 0.08),
    new THREE.Vector2(0.038, 0.16),
    new THREE.Vector2(0.02, 0.22),
    new THREE.Vector2(0.0, 0.25),
  ];
  const fuselageGeo = new THREE.LatheGeometry(lathePts, 18);
  fuselageGeo.rotateX(Math.PI / 2);
  const fuselage = new THREE.Mesh(fuselageGeo, bodyMat);
  jet.add(fuselage);

  // 2. Gold equatorial livery band along fuselage
  const stripeGeo = new THREE.CylinderGeometry(0.0462, 0.0462, 0.18, 18, 1, true);
  stripeGeo.rotateX(Math.PI / 2);
  const stripe = new THREE.Mesh(stripeGeo, goldMat);
  stripe.scale.set(1, 0.22, 1);
  stripe.position.set(0, 0.004, 0.015);
  jet.add(stripe);

  // 3. Cockpit optical visor
  const visorGeo = new THREE.BoxGeometry(0.044, 0.016, 0.042);
  const visor = new THREE.Mesh(visorGeo, visorMat);
  visor.position.set(0, 0.025, 0.165);
  visor.rotation.x = 0.28;
  jet.add(visor);

  // 4. Swept beveled main wings
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, 0.045);
  wingShape.lineTo(0.24, -0.075);
  wingShape.lineTo(0.24, -0.11);
  wingShape.lineTo(0, -0.055);
  wingShape.lineTo(-0.24, -0.11);
  wingShape.lineTo(-0.24, -0.075);
  wingShape.closePath();
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, {
    depth: 0.009,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
  });
  wingGeo.rotateX(Math.PI / 2);
  const wings = new THREE.Mesh(wingGeo, bodyMat);
  wings.position.set(0, 0.002, 0.025);
  jet.add(wings);

  // 5 & 6. Upturned brass winglets
  const wingletGeo = new THREE.BoxGeometry(0.008, 0.046, 0.032);
  const leftWinglet = new THREE.Mesh(wingletGeo, goldMat);
  leftWinglet.position.set(-0.24, 0.02, -0.068);
  leftWinglet.rotation.z = 0.34;
  leftWinglet.rotation.x = -0.22;
  jet.add(leftWinglet);

  const rightWinglet = leftWinglet.clone();
  rightWinglet.position.x = 0.24;
  rightWinglet.rotation.z = -0.34;
  jet.add(rightWinglet);

  // 7 & 8. Twin under-wing turbine nacelles
  const nacelleGeo = new THREE.CylinderGeometry(0.017, 0.015, 0.075, 14);
  nacelleGeo.rotateX(Math.PI / 2);
  const leftEngine = new THREE.Mesh(nacelleGeo, engineMat);
  leftEngine.position.set(-0.095, -0.02, 0.01);
  jet.add(leftEngine);
  const rightEngine = leftEngine.clone();
  rightEngine.position.x = 0.095;
  jet.add(rightEngine);

  // 9. Tail assembly (horizontal stabilizers + vertical gold-trimmed fin)
  const hTailShape = new THREE.Shape();
  hTailShape.moveTo(0, 0.02);
  hTailShape.lineTo(0.095, -0.04);
  hTailShape.lineTo(0.095, -0.058);
  hTailShape.lineTo(0, -0.032);
  hTailShape.lineTo(-0.095, -0.058);
  hTailShape.lineTo(-0.095, -0.04);
  hTailShape.closePath();
  const hTailGeo = new THREE.ExtrudeGeometry(hTailShape, { depth: 0.006, bevelEnabled: false });
  hTailGeo.rotateX(Math.PI / 2);
  const hTail = new THREE.Mesh(hTailGeo, bodyMat);
  hTail.position.set(0, 0.012, -0.185);
  jet.add(hTail);

  const vFinShape = new THREE.Shape();
  vFinShape.moveTo(0, 0);
  vFinShape.lineTo(-0.075, 0);
  vFinShape.lineTo(-0.038, 0.088);
  vFinShape.lineTo(0.008, 0.088);
  vFinShape.closePath();
  const vFinGeo = new THREE.ExtrudeGeometry(vFinShape, {
    depth: 0.007,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2,
  });
  vFinGeo.rotateY(-Math.PI / 2);
  const vFin = new THREE.Mesh(vFinGeo, goldMat);
  vFin.position.set(0.0035, 0.015, -0.145);
  jet.add(vFin);

  jet.scale.setScalar(1.38);
  return jet;
}

/**
 * Composite 3-part brass city pin standing normal to the globe surface.
 */
function buildCityBeacon(
  baseMat: THREE.Material,
  tipMat: THREE.Material,
  isOrigin: boolean
): THREE.Group {
  const group = new THREE.Group();
  const stemHeight = isOrigin ? 0.16 : 0.09;
  const stemGeo = new THREE.CylinderGeometry(isOrigin ? 0.012 : 0.008, isOrigin ? 0.016 : 0.01, stemHeight, 10);
  const stem = new THREE.Mesh(stemGeo, baseMat);
  stem.position.y = stemHeight / 2;
  group.add(stem);

  const ringGeo = new THREE.TorusGeometry(isOrigin ? 0.068 : 0.04, 0.006, 8, 24);
  ringGeo.rotateX(Math.PI / 2);
  const ring = new THREE.Mesh(ringGeo, tipMat);
  ring.position.y = 0.01;
  group.add(ring);

  const headGeo = new THREE.SphereGeometry(isOrigin ? 0.036 : 0.024, 14, 14);
  const head = new THREE.Mesh(headGeo, tipMat);
  head.position.y = stemHeight;
  group.add(head);

  return group;
}

export interface JourneySceneController {
  setTargetProgress: (progress: number) => void;
  setActiveDestination: (destId: string) => void;
  setPointerParallax: (nx: number, ny: number) => void;
  resize: (width: number, height: number) => void;
  dispose: () => void;
}

interface ArcEntry {
  destId: string;
  curve: THREE.CatmullRomCurve3;
  baseLine: THREE.Line;
  activeTube: THREE.Mesh;
  beacon: THREE.Group;
  beaconMat: THREE.MeshStandardMaterial;
  baseMat: THREE.LineBasicMaterial;
  activeTubeMat: THREE.MeshStandardMaterial;
  totalIndices: number;
}

export function mountJourneyScene(
  container: HTMLElement,
  initialDestId: string,
  initialProgress: number
): JourneySceneController | null {
  const isSoftwareGl = detectSoftwareGl();
  let renderer: THREE.WebGLRenderer;

  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = false;
  renderer.setClearColor(0x060f1c, 1);

  const rect = container.getBoundingClientRect();
  const width = Math.max(1, Math.round(rect.width));
  const height = Math.max(1, Math.round(rect.height));
  renderer.setSize(width, height);
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060f1c);
  scene.fog = new THREE.FogExp2(0x060f1c, 0.022);

  // Mandatory studio PMREM reflections so brushed gold glints naturally
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 80);
  camera.position.set(0.9, 1.35, 6.2);

  // Balanced warm-key + cool hemisphere fill + golden rim (soft studio contrast, zero white glare)
  const hemi = new THREE.HemisphereLight(0x8fb0e0, 0x0b1626, 0.9);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(0xffe1a8, 1.55);
  keyLight.position.set(5.8, 3.8, 6.2);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xd9ad4d, 1.45);
  rimLight.position.set(-5.2, 1.2, -3.5);
  scene.add(rimLight);

  // World root rotates smoothly to frame Delhi -> Destination
  const worldGroup = new THREE.Group();
  scene.add(worldGroup);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures = createProceduralGlobeTextures(maxAniso);

  const globeGeo = new THREE.SphereGeometry(GLOBE_RADIUS, isSoftwareGl ? 48 : 72, isSoftwareGl ? 36 : 48);
  const globeMat = new THREE.MeshStandardMaterial({
    map: textures.colorMap,
    roughnessMap: textures.roughnessMap,
    emissive: new THREE.Color(0xdfb24c),
    emissiveMap: textures.emissiveMap,
    emissiveIntensity: 0.72,
    roughness: 0.85,
    metalness: 0.24,
  });
  const globeMesh = new THREE.Mesh(globeGeo, globeMat);
  worldGroup.add(globeMesh);

  // Soft atmospheric halo that fades seamlessly into space with zero hard circular rim
  const atmoGeo = new THREE.SphereGeometry(GLOBE_RADIUS * 1.16, 48, 36);
  const atmoMat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.BackSide,
    uniforms: {
      uGlowColor: { value: new THREE.Color(0xe5c158) },
      uRimBlue: { value: new THREE.Color(0x3a6aa3) },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
        vNormal = normalize(normalMatrix * normal);
        vViewDir = normalize(-mvPos.xyz);
        gl_Position = projectionMatrix * mvPos;
      }
    `,
    fragmentShader: `
      uniform vec3 uGlowColor;
      uniform vec3 uRimBlue;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        float facing = max(0.0, dot(-vNormal, vViewDir));
        float glow = pow(facing, 3.6) * 0.72;
        vec3 col = mix(uRimBlue, uGlowColor, pow(facing, 1.8) * 0.45);
        gl_FragColor = vec4(col, glow);
      }
    `,
  });
  worldGroup.add(new THREE.Mesh(atmoGeo, atmoMat));

  // Brushed gold horological astrolabe rings
  const goldMetalMat = new THREE.MeshPhysicalMaterial({
    color: 0xdab254,
    metalness: 0.94,
    roughness: 0.22,
    clearcoat: 0.35,
  });
  const darkBrassMat = new THREE.MeshStandardMaterial({
    color: 0x8f6b24,
    metalness: 0.88,
    roughness: 0.38,
  });

  const ringGroup = new THREE.Group();
  scene.add(ringGroup);

  const outerRingGeo = new THREE.TorusGeometry(GLOBE_RADIUS * 1.28, 0.011, 10, 128);
  const outerRing = new THREE.Mesh(outerRingGeo, goldMetalMat);
  outerRing.rotation.x = Math.PI * 0.36;
  outerRing.rotation.y = 0.2;
  ringGroup.add(outerRing);

  const innerRingGeo = new THREE.TorusGeometry(GLOBE_RADIUS * 1.18, 0.007, 10, 128);
  const innerRing = new THREE.Mesh(innerRingGeo, darkBrassMat);
  innerRing.rotation.x = -Math.PI * 0.28;
  innerRing.rotation.z = 0.45;
  ringGroup.add(innerRing);

  const equatorRingGeo = new THREE.TorusGeometry(GLOBE_RADIUS * 1.37, 0.0045, 8, 128);
  const equatorRing = new THREE.Mesh(equatorRingGeo, goldMetalMat);
  equatorRing.rotation.x = Math.PI * 0.5;
  equatorRing.rotation.y = -0.14;
  ringGroup.add(equatorRing);

  // Subtle starfield using radial sprite texture (no square pixels)
  const starCount = isSoftwareGl ? 180 : 340;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    const r = 9 + Math.random() * 14;
    const t = Math.random() * Math.PI * 2;
    const p = Math.acos(2 * Math.random() - 1);
    starPos[i * 3] = r * Math.sin(p) * Math.cos(t);
    starPos[i * 3 + 1] = r * Math.cos(p);
    starPos[i * 3 + 2] = r * Math.sin(p) * Math.sin(t);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const particleTex = createSoftParticleTexture();
  const starMat = new THREE.PointsMaterial({
    map: particleTex,
    color: 0xf4dca0,
    size: 0.14,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const stars = new THREE.Points(starGeo, starMat);
  scene.add(stars);

  // Delhi Hub Beacon
  const delhiPos = latLonToVector3(DELHI_HUB.lat, DELHI_HUB.lon, GLOBE_RADIUS);
  const delhiTipMat = new THREE.MeshStandardMaterial({
    color: 0xffe49a,
    emissive: 0xe5c158,
    emissiveIntensity: 0.9,
    metalness: 0.3,
    roughness: 0.25,
  });
  const delhiBeacon = buildCityBeacon(goldMetalMat, delhiTipMat, true);
  delhiBeacon.position.set(delhiPos.x, delhiPos.y, delhiPos.z);
  delhiBeacon.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(delhiPos.x, delhiPos.y, delhiPos.z).normalize()
  );
  worldGroup.add(delhiBeacon);

  // Great-circle flight arcs + destination beacons
  const arcs: ArcEntry[] = [];
  for (const dest of JOURNEY_DESTINATIONS) {
    const destPos = latLonToVector3(dest.lat, dest.lon, GLOBE_RADIUS);
    const beaconTipMat = new THREE.MeshStandardMaterial({
      color: dest.id === initialDestId ? 0xffe49a : 0xd5af59,
      emissive: 0xc89b3c,
      emissiveIntensity: dest.id === initialDestId ? 0.9 : 0.3,
      metalness: 0.35,
      roughness: 0.3,
    });
    const beacon = buildCityBeacon(darkBrassMat, beaconTipMat, false);
    beacon.position.set(destPos.x, destPos.y, destPos.z);
    beacon.quaternion.setFromUnitVectors(
      new THREE.Vector3(0, 1, 0),
      new THREE.Vector3(destPos.x, destPos.y, destPos.z).normalize()
    );
    worldGroup.add(beacon);

    // Lift height scaled gently by flight distance
    const dist = Math.hypot(
      destPos.x - delhiPos.x,
      destPos.y - delhiPos.y,
      destPos.z - delhiPos.z
    );
    const peakLift = Math.max(0.28, Math.min(0.68, dist * 0.24));
    const rawPts = createGreatCirclePoints(DELHI_HUB, dest, GLOBE_RADIUS + 0.015, peakLift, 72);
    const vecPts = rawPts.map((p) => new THREE.Vector3(p.x, p.y, p.z));
    const curve = new THREE.CatmullRomCurve3(vecPts);

    const baseGeo = new THREE.BufferGeometry().setFromPoints(vecPts);
    const baseMat = new THREE.LineBasicMaterial({
      color: 0xc89b3c,
      transparent: true,
      opacity: dest.id === initialDestId ? 0.35 : 0.16,
    });
    const baseLine = new THREE.Line(baseGeo, baseMat);
    worldGroup.add(baseLine);

    // Rich 3D glowing champagne-gold ribbon tube for the active corridor
    const tubeSegments = 64;
    const tubeRadialSegments = 6;
    const activeTubeGeo = new THREE.TubeGeometry(curve, tubeSegments, 0.014, tubeRadialSegments, false);
    const totalIndices = activeTubeGeo.index
      ? activeTubeGeo.index.count
      : activeTubeGeo.attributes.position.count;
    const activeTubeMat = new THREE.MeshStandardMaterial({
      color: 0xffe59b,
      emissive: 0xe5c158,
      emissiveIntensity: 0.95,
      metalness: 0.45,
      roughness: 0.25,
      transparent: true,
      opacity: dest.id === initialDestId ? 0.96 : 0,
    });
    const activeTube = new THREE.Mesh(activeTubeGeo, activeTubeMat);
    activeTubeGeo.setDrawRange(0, 0);
    worldGroup.add(activeTube);

    arcs.push({
      destId: dest.id,
      curve,
      baseLine,
      activeTube,
      beacon,
      beaconMat: beaconTipMat,
      baseMat,
      activeTubeMat,
      totalIndices,
    });
  }

  // Composite 9-part luxury jetliner
  const jetBodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xf4f6fa,
    metalness: 0.55,
    roughness: 0.22,
    clearcoat: 0.8,
  });
  const jetVisorMat = new THREE.MeshStandardMaterial({
    color: 0x0b192c,
    metalness: 0.9,
    roughness: 0.12,
  });
  const jetEngineMat = new THREE.MeshStandardMaterial({
    color: 0x22324a,
    metalness: 0.85,
    roughness: 0.28,
  });
  const jet = buildJetAircraft(jetBodyMat, goldMetalMat, jetVisorMat, jetEngineMat);
  worldGroup.add(jet);

  // Align worldGroup so New Delhi + active corridor naturally faces the viewer
  const baseLonCenter = 74; // centered comfortably on India/Middle-East/Europe/Asia
  function targetWorldRotationYForDest(destId: string): number {
    const dest = JOURNEY_DESTINATIONS.find((d) => d.id === destId);
    const focusLon = dest ? (DELHI_HUB.lon + dest.lon) * 0.5 : baseLonCenter;
    // Rotate sphere so longitude `focusLon` faces +Z (camera)
    return (-(focusLon + 90) * Math.PI) / 180;
  }

  let activeDestId = initialDestId;
  let targetProgress = initialProgress;
  let currentProgress = initialProgress;
  let pointerX = 0;
  let pointerY = 0;
  let currentPointerX = 0;
  let currentPointerY = 0;
  let currentRotY = targetWorldRotationYForDest(initialDestId);
  let targetRotY = currentRotY;
  let currentRotX = 0.48;
  let targetRotX = 0.48;

  const isNarrow = () => container.clientWidth < 900;

  function applySceneState(p: number) {
    const telemetry = computeJourneyTelemetry(p);

    // Subtle rotation progression as user scrolls across stages
    worldGroup.rotation.y = currentRotY + (p - 0.5) * 0.36 + currentPointerX * 0.12;
    worldGroup.rotation.x = currentRotX + currentPointerY * 0.08;

    // Astrolabe rings slowly turn like a Swiss tourbillon
    ringGroup.rotation.y = currentRotY * 0.35 + p * Math.PI * 0.85;
    ringGroup.rotation.z = p * 0.42;

    // Starfield subtle drift
    stars.rotation.y = p * 0.16;

    // Active route & jet placement along exact CatmullRomCurve3
    const activeArc = arcs.find((a) => a.destId === activeDestId) ?? arcs[0];
    const arcT = telemetry.flightArcProgress;

    for (const entry of arcs) {
      const isSelected = entry.destId === activeArc.destId;
      entry.baseMat.opacity = isSelected ? 0.34 : 0.14 + telemetry.stageIndex * 0.025;
      entry.activeTubeMat.opacity = isSelected ? 0.96 : 0;
      entry.beaconMat.emissiveIntensity = isSelected ? 1.05 : 0.28;
      if (isSelected) {
        // Reveal tube progressively in triangle multiples (36 indices per tubular segment: 6 * 6)
        const stride = 36;
        const rawCount = Math.floor(arcT * entry.totalIndices);
        const count = Math.max(0, Math.min(entry.totalIndices, Math.floor(rawCount / stride) * stride));
        entry.activeTube.geometry.setDrawRange(0, count);
        entry.activeTube.visible = count > 0;
      } else {
        entry.activeTube.visible = false;
      }
    }

    // Position and orient the jet smoothly along the active arc
    const clampedT = Math.max(0.01, Math.min(0.99, arcT));
    activeArc.curve.getPointAt(clampedT, _vecA);
    activeArc.curve.getTangentAt(clampedT, _vecB).normalize();
    _up.copy(_vecA).normalize();
    _right.crossVectors(_up, _vecB).normalize();
    _vecC.crossVectors(_vecB, _right).normalize();
    _mat.makeBasis(_right, _vecC, _vecB);
    _targetQuat.setFromRotationMatrix(_mat);

    jet.position.copy(_vecA);
    jet.quaternion.copy(_targetQuat);
    // Keep jet slightly larger at cruise for crisp silhouette readability
    const jetScale = 1.24 + Math.sin(Math.PI * clampedT) * 0.28;
    jet.scale.setScalar(jetScale);

    // Camera choreography: desktop shifts globe right; mobile frames globe cleanly above copy in the upper viewport half
    const mobile = isNarrow();
    const offsetX = mobile ? 0 : -1.26;
    const baseZ = mobile ? 19.5 : 7.55;

    // Choreographed camera distance across the 5 narrative chapters
    const stageZoom = [0.22, -0.52, 0.3, -0.22, 0.65];
    const smoothZoom =
      THREE.MathUtils.lerp(
        stageZoom[telemetry.stageIndex],
        stageZoom[Math.min(4, telemetry.stageIndex + 1)],
        telemetry.stageLocalProgress
      ) * 0.72;

    const camZ = baseZ + smoothZoom;
    const camY = mobile ? 0.45 - p * 0.1 : 0.92 - Math.sin(p * Math.PI) * 0.28;
    const camX = offsetX + Math.sin(p * Math.PI * 1.4) * (mobile ? 0.05 : 0.22);

    _camPosTarget.set(camX, camY, camZ);
    _lookTarget.set(mobile ? 0 : -1.22, mobile ? -3.45 : -0.18, 0);

    camera.position.copy(_camPosTarget);
    camera.lookAt(_lookTarget);
  }

  let disposed = false;
  let frameId = 0;
  let renderBusy = false;
  let renderDirty = false;
  let lastTime = performance.now();

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl.fenceSync) {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 65);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function needsSettling(): boolean {
    return (
      Math.abs(targetProgress - currentProgress) > 0.0008 ||
      Math.abs(targetRotY - currentRotY) > 0.001 ||
      Math.abs(targetRotX - currentRotX) > 0.001 ||
      Math.abs(pointerX - currentPointerX) > 0.001 ||
      Math.abs(pointerY - currentPointerY) > 0.001
    );
  }

  function requestRender() {
    if (disposed) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = window.requestAnimationFrame((now) => {
      if (disposed) {
        renderBusy = false;
        return;
      }
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      renderDirty = false;

      if (isSoftwareGl) {
        // Snap damping faster on software GL so screenshots & headless scroll checks settle immediately
        currentProgress = THREE.MathUtils.lerp(currentProgress, targetProgress, 0.85);
        currentRotY = THREE.MathUtils.lerp(currentRotY, targetRotY, 0.85);
        currentRotX = THREE.MathUtils.lerp(currentRotX, targetRotX, 0.85);
        currentPointerX = pointerX;
        currentPointerY = pointerY;
      } else {
        currentProgress = THREE.MathUtils.damp(currentProgress, targetProgress, 8.5, dt);
        currentRotY = THREE.MathUtils.damp(currentRotY, targetRotY, 4.8, dt);
        currentRotX = THREE.MathUtils.damp(currentRotX, targetRotX, 4.8, dt);
        currentPointerX = THREE.MathUtils.damp(currentPointerX, pointerX, 5.2, dt);
        currentPointerY = THREE.MathUtils.damp(currentPointerY, pointerY, 5.2, dt);
      }

      applySceneState(currentProgress);
      renderer.render(scene, camera);

      const finish = () => {
        renderBusy = false;
        if (disposed) return;
        if (renderDirty || needsSettling()) {
          requestRender();
        }
      };

      if (isSoftwareGl) {
        afterDraw(finish);
      } else {
        finish();
      }
    });
  }

  const onContextLost = (event: Event) => {
    event.preventDefault();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);

  // Initial synchronous state & shader pre-warm (skipped on software GL)
  applySceneState(currentProgress);
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }
  requestRender();

  return {
    setTargetProgress: (progress: number) => {
      targetProgress = Math.max(0, Math.min(1, progress));
      requestRender();
    },
    setActiveDestination: (destId: string) => {
      if (destId === activeDestId) return;
      activeDestId = destId;
      targetRotY = targetWorldRotationYForDest(destId);
      requestRender();
    },
    setPointerParallax: (nx: number, ny: number) => {
      pointerX = Math.max(-1, Math.min(1, nx));
      pointerY = Math.max(-1, Math.min(1, ny));
      requestRender();
    },
    resize: (nextWidth: number, nextHeight: number) => {
      const w = Math.max(1, Math.round(nextWidth));
      const h = Math.max(1, Math.round(nextHeight));
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    },
    dispose: () => {
      disposed = true;
      window.cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh || (obj as THREE.Line).isLine || (obj as THREE.Points).isPoints) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry?.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material?.dispose();
          }
        }
      });

      textures.dispose();
      particleTex.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };
}
