// Real-Time Curved Gull-Wing 3D Storybook Pop-Up Book Engine (Zero External Dependencies)
// Features:
//  - Thick floating gilded hardcover -> click to smoothly zoom & fan open
//  - TRUE curved arched gull-wing open pages with visible fanned sheet stack layers & printed text
//  - Rounded plush hardcover spine cradle + hanging bookmark ribbon
//  - Sculpted 3D dioramas popping out with GSAP-grade elastic/back squash-and-stretch
//  - Real multi-segment vertex-curling 3D turning page leaf
//  - Seamless studio cyclorama backdrop matching all 4 themes (Sky-Blue / Golden-Dark / Cream / Night)
import * as THREE from '../vendor/three/three.module.js';
import { BOOK_CONFIG } from '../core/config.js';
import { getUi, formatStr } from '../core/i18n.js';
import {
  THEME_VISUALS,
  createBackdropTexture,
  createGlowTexture,
  createContactShadowTexture,
  createPageEdgeTexture,
  createPaperBumpTexture,
  createSpreadPageTexture,
  createBookCoverTexture
} from './popupTextures.js';
import { createDioramaMaterials, buildDiorama } from './popupModels.js';
import { easeInOutCubic, easeOutCubic, clamp01 } from './popupMotion.js';

const BOOK_W = 3.05; // Width of ONE page
const BOOK_H = 4.25; // Taller Depth (Z) of book
const COVER_T = 0.09;
const STACK_H = 0.28;

// Reusable module-scope math helpers
const _camPosTarget = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _lookCurrent = new THREE.Vector3(0, 0.85, 0);
const _ndc = new THREE.Vector2();

function detectSoftwareGl() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function buildStudioEnvironment(renderer) {
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x3a3f4a);

  const panelGeo = new THREE.PlaneGeometry(14, 9);
  const topPanel = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide }));
  topPanel.position.set(0, 9, 0);
  topPanel.rotation.x = Math.PI / 2;
  envScene.add(topPanel);

  const warmSide = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0xffe0b0, side: THREE.DoubleSide }));
  warmSide.position.set(10, 3, 2);
  warmSide.rotation.y = -Math.PI / 2;
  envScene.add(warmSide);

  const coolSide = new THREE.Mesh(panelGeo, new THREE.MeshBasicMaterial({ color: 0x8fd6f5, side: THREE.DoubleSide }));
  coolSide.position.set(-10, 3, 2);
  coolSide.rotation.y = Math.PI / 2;
  envScene.add(coolSide);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const tex = pmrem.fromScene(envScene, 0.06).texture;
  pmrem.dispose();
  panelGeo.dispose();
  topPanel.material.dispose();
  warmSide.material.dispose();
  coolSide.material.dispose();
  return tex;
}

// Mathematical gull-wing open-book arch height (0 = spine, 1 = outer edge)
function pageArch(u) {
  return Math.sin(u * Math.PI * 0.86) * 0.21 - Math.pow(1 - u, 3) * 0.095 + 0.03;
}

// Build a TRUE curved top sheet geometry (left or right side, exact UVs so text reads crisply!)
function buildCurvedSheetGeo(side) {
  const segX = 24;
  const segZ = 4;
  const geo = new THREE.PlaneGeometry(BOOK_W, BOOK_H, segX, segZ);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i); // -BOOK_W/2 .. +BOOK_W/2
    // Map so u = 0 is ALWAYS at spine (x=0) and u = 1 at outer page edge
    const u = side === 'right' ? (lx + BOOK_W / 2) / BOOK_W : 1 - (lx + BOOK_W / 2) / BOOK_W;
    const worldX = side === 'right' ? u * BOOK_W : -u * BOOK_W;
    pos.setX(i, worldX);
    pos.setY(i, pageArch(u));
  }
  geo.computeVertexNormals();
  return geo;
}

// Build the visible thick curved front/back/outer page-stack wall hugging the gull-wing arch!
function buildCurvedStackWall(side, thickness, edgeMat) {
  const g = new THREE.Group();
  const segX = 24;
  const buildStrip = (zPos, invertNormal) => {
    const pos = [];
    const uv = [];
    const idx = [];
    for (let i = 0; i <= segX; i++) {
      const u = i / segX;
      const x = side === 'right' ? u * BOOK_W : -u * BOOK_W;
      const topY = pageArch(u);
      const botY = -thickness;
      pos.push(x, topY, zPos, x, botY, zPos);
      uv.push(u * 1.4, 0, u * 1.4, 1);
      if (i < segX) {
        const b = i * 2;
        if (invertNormal) {
          idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
        } else {
          idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
        }
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, edgeMat);
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  };

  // Front face (+Z) & Back face (-Z)
  g.add(buildStrip(BOOK_H / 2, side === 'left'));
  g.add(buildStrip(-BOOK_H / 2, side === 'right'));

  // Outer vertical edge wall (u = 1)
  const outerX = side === 'right' ? BOOK_W : -BOOK_W;
  const outerH = pageArch(1) + thickness;
  const outerGeo = new THREE.PlaneGeometry(BOOK_H, outerH);
  outerGeo.rotateY(side === 'right' ? Math.PI / 2 : -Math.PI / 2);
  const outerMesh = new THREE.Mesh(outerGeo, edgeMat);
  outerMesh.position.set(outerX, pageArch(1) - outerH / 2, 0);
  outerMesh.castShadow = true;
  outerMesh.receiveShadow = true;
  g.add(outerMesh);

  return g;
}

// Build a crisp extra fanned sheet layer along the top front curve (like Refs #1, #2, #3!)
function buildFannedLip(side, offsetY, inset, mat) {
  const segX = 22;
  const geo = new THREE.PlaneGeometry(BOOK_W - inset, BOOK_H - inset * 0.5, segX, 2);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const lx = pos.getX(i);
    const u = side === 'right' ? (lx + (BOOK_W - inset) / 2) / (BOOK_W - inset) : 1 - (lx + (BOOK_W - inset) / 2) / (BOOK_W - inset);
    const x = side === 'right' ? u * (BOOK_W - inset) : -u * (BOOK_W - inset);
    pos.setX(i, x);
    pos.setY(i, pageArch(u) * (1 - offsetY * 0.14) - offsetY);
  }
  geo.computeVertexNormals();
  const m = new THREE.Mesh(geo, mat);
  m.receiveShadow = true;
  return m;
}

export function createPopupBook3D(hostEl, callbacks = {}) {
  if (!hostEl) {
    return {
      setMode: () => {},
      setChapter: () => {},
      setTheme: () => {},
      setLanguage: () => {},
      flipPage: () => {},
      burst: () => {},
      dispose: () => {}
    };
  }

  let renderer;
  try {
    const isSoftwareGl = detectSoftwareGl();
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: false,
      powerPreference: 'high-performance'
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    const initTheme = THEME_VISUALS[callbacks.initialTheme] || THEME_VISUALS.encyclopedia;
    renderer.toneMappingExposure = initTheme.exposure;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    hostEl.appendChild(renderer.domElement);

    const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy() || 1);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(initTheme.skyMid);
    scene.fog = new THREE.FogExp2(initTheme.fog, 0.024);
    scene.environment = buildStudioEnvironment(renderer);

    const camera = new THREE.PerspectiveCamera(36, window.innerWidth / Math.max(1, window.innerHeight), 0.1, 80);
    camera.position.set(0, 3.2, 10.2);

    // Three-point theatrical Pixar / Museum lighting rig
    const hemi = new THREE.HemisphereLight(initTheme.hemiSky, initTheme.hemiGround, initTheme.hemiIntensity);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(initTheme.keyColor, initTheme.keyIntensity);
    keyLight.position.set(4.8, 7.2, 6.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(isSoftwareGl ? 512 : 2048, isSoftwareGl ? 512 : 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    const d = 6.5;
    keyLight.shadow.camera.left = -d;
    keyLight.shadow.camera.right = d;
    keyLight.shadow.camera.top = d;
    keyLight.shadow.camera.bottom = -d;
    keyLight.shadow.bias = -0.0004;
    keyLight.shadow.normalBias = 0.025;
    keyLight.shadow.radius = 3.2;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initTheme.rimColor, initTheme.rimIntensity);
    rimLight.position.set(-5.8, 4.8, -5.2);
    scene.add(rimLight);

    const sparkleLight = new THREE.PointLight(0xffcf78, 1.4, 12, 1.6);
    sparkleLight.position.set(0, 2.2, 1.4);
    scene.add(sparkleLight);

    // Seamless Cyclorama Studio Backdrop Dome/Wall (exact studio gradient!)
    let backdropTex = createBackdropTexture(callbacks.initialTheme || 'encyclopedia');
    const backdropMat = new THREE.MeshBasicMaterial({ map: backdropTex, depthWrite: false });
    const backdropWall = new THREE.Mesh(new THREE.PlaneGeometry(42, 24), backdropMat);
    backdropWall.position.set(0, 5.2, -5.8);
    scene.add(backdropWall);

    // Matte Studio Floor catching soft contact shadow
    const deskMat = new THREE.MeshStandardMaterial({
      color: initTheme.desk,
      roughness: 0.92,
      metalness: 0.02
    });
    const desk = new THREE.Mesh(new THREE.PlaneGeometry(44, 30), deskMat);
    desk.rotation.x = -Math.PI / 2;
    desk.position.y = -0.45;
    desk.receiveShadow = true;
    scene.add(desk);

    // Shared procedural textures
    const bumpTex = createPaperBumpTexture();
    const glowTex = createGlowTexture();
    const contactShadowTex = createContactShadowTexture();
    let edgeTex = createPageEdgeTexture(callbacks.initialTheme || 'encyclopedia');
    const mats = createDioramaMaterials(bumpTex);

    // Soft breathing contact shadow under the floating/open book
    const contactShadow = new THREE.Mesh(
      new THREE.PlaneGeometry(8.6, 6.4),
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        opacity: 0.54,
        depthWrite: false
      })
    );
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.y = -0.42;
    scene.add(contactShadow);

    // =================================================================
    // Hero Object: Rounded Hardcover + Curved Gull-Wing Fanned Open Book
    // =================================================================
    const bookRoot = new THREE.Group();
    scene.add(bookRoot);

    const coverMat = new THREE.MeshStandardMaterial({
      color: initTheme.coverColor,
      roughness: 0.54,
      metalness: 0.08,
      bumpMap: bumpTex,
      bumpScale: 0.015
    });
    const goldMat = new THREE.MeshStandardMaterial({
      color: initTheme.coverRim,
      roughness: 0.24,
      metalness: 0.86
    });
    const edgeMat = new THREE.MeshStandardMaterial({
      map: edgeTex,
      roughness: 0.84,
      metalness: 0.01,
      side: THREE.DoubleSide
    });
    const lipMat = new THREE.MeshStandardMaterial({
      color: initTheme.pageEdge,
      roughness: 0.82,
      metalness: 0.01,
      side: THREE.DoubleSide
    });

    // Rounded thick hardcover boards (Left & Right halves hinged around center spine)
    const openBookGroup = new THREE.Group();
    bookRoot.add(openBookGroup);

    const boardGeo = new THREE.BoxGeometry(BOOK_W + 0.18, COVER_T, BOOK_H + 0.24);
    const rightBoard = new THREE.Mesh(boardGeo, coverMat);
    rightBoard.position.set(BOOK_W / 2 + 0.07, -STACK_H - COVER_T / 2, 0);
    rightBoard.castShadow = true;
    rightBoard.receiveShadow = true;
    openBookGroup.add(rightBoard);

    const leftBoard = new THREE.Mesh(boardGeo, coverMat);
    leftBoard.position.set(-BOOK_W / 2 - 0.07, -STACK_H - COVER_T / 2, 0);
    leftBoard.castShadow = true;
    leftBoard.receiveShadow = true;
    openBookGroup.add(leftBoard);

    // Plush curved rounded spine cradle joining both hardcover boards (Refs #1, #2!)
    const spineGeo = new THREE.CylinderGeometry(0.28, 0.28, BOOK_H + 0.24, 24, 1, false, Math.PI / 2, Math.PI);
    spineGeo.rotateX(Math.PI / 2);
    spineGeo.scale(1.18, 0.72, 1);
    const spineMesh = new THREE.Mesh(spineGeo, coverMat);
    spineMesh.position.set(0, -STACK_H - COVER_T * 0.25, 0);
    spineMesh.castShadow = true;
    spineMesh.receiveShadow = true;
    openBookGroup.add(spineMesh);

    // Gold decorative edge strips along cover spine groove
    [-0.24, 0.24].forEach((gx) => {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.02, BOOK_H + 0.22), goldMat);
      strip.position.set(gx, -STACK_H - 0.02, 0);
      openBookGroup.add(strip);
    });

    // Curved Left & Right Open Page Textures + Gull-Wing Meshes
    let leftPageTex = createSpreadPageTexture(callbacks.initialTheme || 'encyclopedia', 'left', 'Break the Job Trap', 'Interactive 3D Edition', '01', maxAniso);
    let rightPageTex = createSpreadPageTexture(callbacks.initialTheme || 'encyclopedia', 'right', '', 'Escape the System · Chirag Joshi', '02', maxAniso);
    const leftPageMat = new THREE.MeshStandardMaterial({
      map: leftPageTex,
      roughness: 0.72,
      metalness: 0.03,
      bumpMap: bumpTex,
      bumpScale: 0.01,
      side: THREE.DoubleSide
    });
    const rightPageMat = new THREE.MeshStandardMaterial({
      map: rightPageTex,
      roughness: 0.72,
      metalness: 0.03,
      bumpMap: bumpTex,
      bumpScale: 0.01,
      side: THREE.DoubleSide
    });

    // Right curved gull-wing block + fanned sheet edges
    const rightSheet = new THREE.Mesh(buildCurvedSheetGeo('right'), rightPageMat);
    rightSheet.receiveShadow = true;
    rightSheet.castShadow = true;
    openBookGroup.add(rightSheet);
    openBookGroup.add(buildCurvedStackWall('right', STACK_H, edgeMat));
    openBookGroup.add(buildFannedLip('right', 0.08, -0.04, lipMat));
    openBookGroup.add(buildFannedLip('right', 0.17, -0.09, lipMat));

    // Left curved gull-wing block + fanned sheet edges
    const leftSheet = new THREE.Mesh(buildCurvedSheetGeo('left'), leftPageMat);
    leftSheet.receiveShadow = true;
    leftSheet.castShadow = true;
    openBookGroup.add(leftSheet);
    openBookGroup.add(buildCurvedStackWall('left', STACK_H, edgeMat));
    openBookGroup.add(buildFannedLip('left', 0.08, -0.04, lipMat));
    openBookGroup.add(buildFannedLip('left', 0.17, -0.09, lipMat));

    // Bookmark ribbon hanging gracefully over the front edge (Ref #2!)
    const ribbonMat = new THREE.MeshStandardMaterial({ color: initTheme.ribbon, roughness: 0.65, side: THREE.DoubleSide });
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.42, -0.06, BOOK_H / 2 - 0.1),
      new THREE.Vector3(0.44, -0.04, BOOK_H / 2 + 0.08),
      new THREE.Vector3(0.46, -0.26, BOOK_H / 2 + 0.24),
      new THREE.Vector3(0.48, -0.58, BOOK_H / 2 + 0.26)
    ]);
    const rPts = ribCurve.getPoints(16);
    const rPos = [];
    const rIdx = [];
    for (let i = 0; i <= 16; i++) {
      const p = rPts[i];
      rPos.push(p.x - 0.09, p.y, p.z, p.x + 0.09, p.y, p.z);
      if (i < 16) {
        const b = i * 2;
        rIdx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
      }
    }
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(rPos, 3));
    rGeo.setIndex(rIdx);
    rGeo.computeVertexNormals();
    openBookGroup.add(new THREE.Mesh(rGeo, ribbonMat));

    // =================================================================
    // Floating Closed Hero Hardcover Book (visible ONLY in 'cover' mode)
    // Seamless cinematic swap as cover opens!
    // =================================================================
    const closedBookGroup = new THREE.Group();
    const initUi = getUi(callbacks.initialLang || 'en');
    let coverTex = createBookCoverTexture(callbacks.initialTheme || 'encyclopedia', initUi.title, initUi.kicker, maxAniso, initUi.coverCtaCanvas);
    const frontFaceMat = new THREE.MeshStandardMaterial({ map: coverTex, roughness: 0.56, metalness: 0.12 });

    const cBack = new THREE.Mesh(new THREE.BoxGeometry(BOOK_W + 0.18, COVER_T, BOOK_H + 0.22), coverMat);
    cBack.position.y = -STACK_H * 0.85;
    cBack.castShadow = true;
    closedBookGroup.add(cBack);

    const cPages = new THREE.Mesh(new THREE.BoxGeometry(BOOK_W, STACK_H * 1.45, BOOK_H), edgeMat);
    cPages.position.set(0.05, 0, 0);
    cPages.castShadow = true;
    closedBookGroup.add(cPages);

    const cSpine = new THREE.Mesh(new THREE.CylinderGeometry(STACK_H * 0.82, STACK_H * 0.82, BOOK_H + 0.22, 18), coverMat);
    cSpine.rotation.x = Math.PI / 2;
    cSpine.position.set(-BOOK_W / 2 - 0.04, 0, 0);
    cSpine.castShadow = true;
    closedBookGroup.add(cSpine);

    // Hinged top cover flap that dramatically swings open when clicked!
    const cFrontHinge = new THREE.Group();
    cFrontHinge.position.set(-BOOK_W / 2 - 0.04, STACK_H * 0.82, 0);
    const cFrontBoard = new THREE.Mesh(new THREE.BoxGeometry(BOOK_W + 0.18, COVER_T, BOOK_H + 0.22), coverMat);
    cFrontBoard.position.set(BOOK_W / 2 + 0.04, COVER_T / 2, 0);
    cFrontBoard.castShadow = true;
    cFrontHinge.add(cFrontBoard);
    const cArt = new THREE.Mesh(new THREE.PlaneGeometry(BOOK_W + 0.12, BOOK_H + 0.14), frontFaceMat);
    cArt.rotation.x = -Math.PI / 2;
    cArt.position.set(BOOK_W / 2 + 0.04, COVER_T + 0.006, 0);
    cFrontHinge.add(cArt);
    // Gold brass corner clasps
    const claspGeo = new THREE.BoxGeometry(0.28, COVER_T + 0.03, 0.28);
    [-BOOK_H / 2 + 0.04, BOOK_H / 2 - 0.04].forEach((cz) => {
      const cl = new THREE.Mesh(claspGeo, goldMat);
      cl.position.set(BOOK_W + 0.02, COVER_T / 2, cz);
      cFrontHinge.add(cl);
    });
    closedBookGroup.add(cFrontHinge);
    bookRoot.add(closedBookGroup);

    // =================================================================
    // Real Multi-Segment Sine-Curling Turning Paper Leaf
    // =================================================================
    const leafGeo = new THREE.PlaneGeometry(BOOK_W - 0.04, BOOK_H - 0.06, 26, 4);
    leafGeo.translate((BOOK_W - 0.04) / 2, 0, 0);
    leafGeo.rotateX(-Math.PI / 2);
    const leafBasePos = leafGeo.attributes.position.array.slice();
    const leafMat = new THREE.MeshStandardMaterial({
      color: initTheme.pageTop,
      roughness: 0.78,
      metalness: 0.02,
      bumpMap: bumpTex,
      bumpScale: 0.014,
      side: THREE.DoubleSide
    });
    const turningLeaf = new THREE.Mesh(leafGeo, leafMat);
    turningLeaf.position.y = 0.06;
    turningLeaf.castShadow = true;
    turningLeaf.receiveShadow = true;
    turningLeaf.visible = false;
    openBookGroup.add(turningLeaf);

    function deformLeaf(progress, dir) {
      const posAttr = leafGeo.attributes.position;
      const arr = posAttr.array;
      const angle = dir === 'next' ? progress * Math.PI : (1 - progress) * Math.PI;
      const lift = Math.sin(progress * Math.PI);
      for (let i = 0; i < posAttr.count; i++) {
        const i3 = i * 3;
        const bx = leafBasePos[i3];
        const bz = leafBasePos[i3 + 2];
        const u = bx / Math.max(0.01, BOOK_W);
        const curlAngle = angle - Math.sin(u * Math.PI * 0.85) * lift * 0.62 * (dir === 'next' ? 1 : -1);
        arr[i3] = Math.cos(curlAngle) * bx;
        arr[i3 + 1] = Math.sin(curlAngle) * bx + Math.sin(u * Math.PI) * lift * 0.42 + pageArch(u) * (1 - lift * 0.4);
        arr[i3 + 2] = bz;
      }
      posAttr.needsUpdate = true;
      leafGeo.computeVertexNormals();
    }

    // Lush 3D Pop-Up Diorama Mount sitting directly on the curved open pages!
    const dioramaHost = new THREE.Group();
    openBookGroup.add(dioramaHost);

    // Floating golden ambient motes + burst sparkles
    const moteCount = 72;
    const mPos = new Float32Array(moteCount * 3);
    const mVel = new Float32Array(moteCount);
    const mPhase = new Float32Array(moteCount);
    for (let i = 0; i < moteCount; i++) {
      mPos[i * 3] = (Math.random() - 0.5) * 10;
      mPos[i * 3 + 1] = Math.random() * 5.2;
      mPos[i * 3 + 2] = (Math.random() - 0.5) * 5;
      mVel[i] = 0.14 + Math.random() * 0.22;
      mPhase[i] = Math.random() * Math.PI * 2;
    }
    const moteGeo = new THREE.BufferGeometry();
    moteGeo.setAttribute('position', new THREE.BufferAttribute(mPos, 3));
    const moteMat = new THREE.PointsMaterial({
      map: glowTex,
      color: initTheme.moteColor,
      size: 0.17,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    scene.add(new THREE.Points(moteGeo, moteMat));

    const burstCount = 56;
    const bPos = new Float32Array(burstCount * 3);
    const bVel = new Float32Array(burstCount * 3);
    const bGeo = new THREE.BufferGeometry();
    bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
    const bMat = new THREE.PointsMaterial({
      map: glowTex,
      color: 0xffdf8c,
      size: 0.26,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    scene.add(new THREE.Points(bGeo, bMat));

    // =================================================================
    // State & Cinematic Transition Choreography
    // =================================================================
    let mode = 'cover'; // 'cover' | 'popup' | 'read'
    let activeThemeId = callbacks.initialTheme || 'encyclopedia';
    let activeLang = callbacks.initialLang || 'en';
    let currentChapter = 'intro';
    let currentDiorama = null;
    let openProgress = 0; // 0 = floating closed, 1 = curved spread open!
    let popElapsed = 0;
    let orbitYaw = 0;
    let orbitPitch = 0;
    let zoomOffset = 0;
    let interactionEnergy = 0;
    let burstAlpha = 0;
    let isTurning = false;
    let turnProgress = 0;
    let turnDir = 'next';
    let queuedChapter = null;

    function updateSpreadText(themeId, chapterKey, titleText) {
      const ui = getUi(activeLang);
      const oldL = leftPageTex;
      const oldR = rightPageTex;
      const isIntro = chapterKey === 'intro';
      const isClosing = chapterKey === 'ch-12';
      const numStr = isIntro ? '00' : chapterKey.replace('ch-', '');
      const leftBadge = isIntro ? 'Intro' : isClosing ? 'Conclusion' : `Ch. ${numStr}`;
      const leftSub = isIntro
        ? ui.spreadIntroSub
        : isClosing
          ? ui.spreadClosingSub || 'Escape the System · Final Notes'
          : formatStr(ui.spreadChSub, { num: numStr });
      leftPageTex = createSpreadPageTexture(
        themeId,
        'left',
        titleText || ui.title,
        leftSub,
        leftBadge,
        maxAniso
      );
      rightPageTex = createSpreadPageTexture(
        themeId,
        'right',
        '',
        ui.spreadRightSub,
        isIntro ? 'Intro' : isClosing ? 'Finale' : `Ch. ${numStr}`,
        maxAniso
      );
      leftPageMat.map = leftPageTex;
      rightPageMat.map = rightPageTex;
      leftPageMat.needsUpdate = true;
      rightPageMat.needsUpdate = true;
      oldL.dispose();
      oldR.dispose();
    }

    function updateCoverTexture(themeId) {
      const ui = getUi(activeLang);
      const oldCover = coverTex;
      coverTex = createBookCoverTexture(themeId, ui.title, ui.kicker, maxAniso, ui.coverCtaCanvas);
      frontFaceMat.map = coverTex;
      frontFaceMat.needsUpdate = true;
      oldCover.dispose();
    }

    function swapDiorama(chapterKey) {
      if (currentDiorama) {
        dioramaHost.remove(currentDiorama.root);
        currentDiorama.dispose();
        currentDiorama = null;
      }
      currentChapter = chapterKey;
      currentDiorama = buildDiorama(chapterKey, mats);
      dioramaHost.add(currentDiorama.root);
      popElapsed = 0;
    }

    swapDiorama('intro');

    // Orbit Drag + Wheel Zoom + Click Interaction
    const raycaster = new THREE.Raycaster();
    let dragging = false;
    let dragMoved = false;
    let lastX = 0;
    let lastY = 0;
    const dom = renderer.domElement;

    const onPointerDown = (e) => {
      if (mode === 'read') return;
      dragging = true;
      dragMoved = false;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e) => {
      if (!dragging || mode === 'read') return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      if (Math.abs(dx) + Math.abs(dy) > 3) dragMoved = true;
      lastX = e.clientX;
      lastY = e.clientY;
      orbitYaw = THREE.MathUtils.clamp(orbitYaw - dx * 0.0055, -0.72, 0.72);
      orbitPitch = THREE.MathUtils.clamp(orbitPitch + dy * 0.004, -0.22, 0.44);
    };
    const onPointerUp = (e) => {
      if (!dragging) return;
      dragging = false;
      if (dragMoved || mode === 'read') return;
      _ndc.x = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      _ndc.y = -(e.clientY / Math.max(1, window.innerHeight)) * 2 + 1;
      raycaster.setFromCamera(_ndc, camera);
      const targetObj = mode === 'cover' ? closedBookGroup : openBookGroup;
      if (raycaster.intersectObject(targetObj, true).length > 0) {
        if (mode === 'cover') {
          callbacks.onBookClickOpen?.(e.clientX, e.clientY);
        } else {
          interactionEnergy = 0.5;
          callbacks.onPopupClick?.(currentChapter, e.clientX, e.clientY);
        }
      }
    };
    const onWheel = (e) => {
      if (mode === 'read') return;
      zoomOffset = THREE.MathUtils.clamp(zoomOffset + e.deltaY * 0.0035, -1.8, 2.6);
    };
    const onResize = () => {
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('resize', onResize);

    // Smooth Theme Morphing
    const tBg = new THREE.Color(initTheme.skyMid);
    const tFog = new THREE.Color(initTheme.fog);
    const tDesk = new THREE.Color(initTheme.desk);
    const tCover = new THREE.Color(initTheme.coverColor);
    const tGold = new THREE.Color(initTheme.coverRim);
    const tRibbon = new THREE.Color(initTheme.ribbon);
    const tLip = new THREE.Color(initTheme.pageEdge);
    const tMote = new THREE.Color(initTheme.moteColor);

    function setTheme(themeId) {
      const p = THEME_VISUALS[themeId] || THEME_VISUALS.encyclopedia;
      activeThemeId = themeId;
      tBg.set(p.skyMid);
      tFog.set(p.fog);
      tDesk.set(p.desk);
      tCover.set(p.coverColor);
      tGold.set(p.coverRim);
      tRibbon.set(p.ribbon);
      tLip.set(p.pageEdge);
      tMote.set(p.moteColor);

      renderer.toneMappingExposure = p.exposure;
      keyLight.color.set(p.keyColor);
      keyLight.intensity = p.keyIntensity;
      rimLight.color.set(p.rimColor);
      rimLight.intensity = p.rimIntensity;
      hemi.color.set(p.hemiSky);
      hemi.groundColor.set(p.hemiGround);
      hemi.intensity = p.hemiIntensity;
      leafMat.color.set(p.pageTop);

      const oldBackdrop = backdropTex;
      backdropTex = createBackdropTexture(themeId);
      backdropMat.map = backdropTex;
      backdropMat.needsUpdate = true;
      oldBackdrop.dispose();

      const oldEdge = edgeTex;
      edgeTex = createPageEdgeTexture(themeId);
      edgeMat.map = edgeTex;
      edgeMat.needsUpdate = true;
      oldEdge.dispose();

      updateCoverTexture(themeId);
      updateSpreadText(themeId, currentChapter);
    }

    function setLanguage(langId, titleText) {
      activeLang = langId || 'en';
      updateCoverTexture(activeThemeId);
      updateSpreadText(activeThemeId, currentChapter, titleText);
    }

    function setMode(nextMode) {
      const prev = mode;
      mode = nextMode;
      if (nextMode === 'cover') {
        orbitYaw = 0;
        orbitPitch = 0;
        zoomOffset = 0;
      } else if (nextMode === 'popup') {
        zoomOffset = 0;
        if (prev === 'cover') {
          popElapsed = 0;
        }
      } else {
        orbitYaw = 0;
        orbitPitch = 0;
      }
    }

    function flipPage(dir, chapterKey, titleText) {
      if (isTurning) return;
      turnDir = dir === 'prev' ? 'prev' : 'next';
      isTurning = true;
      turnProgress = 0;
      queuedChapter = { key: chapterKey, title: titleText };
      turningLeaf.visible = true;
      deformLeaf(0, turnDir);
    }

    function setChapter(chapterKey, titleText) {
      if (chapterKey === currentChapter && !isTurning) return;
      updateSpreadText(activeThemeId, chapterKey, titleText);
      swapDiorama(chapterKey);
    }

    function burst(strength = 1.0) {
      const arr = bGeo.attributes.position.array;
      for (let i = 0; i < burstCount; i++) {
        const i3 = i * 3;
        const a = Math.random() * Math.PI * 2;
        const spd = (1.6 + Math.random() * 3.8) * strength;
        arr[i3] = (Math.random() - 0.5) * 0.9;
        arr[i3 + 1] = mode === 'cover' ? 1.25 : 0.85;
        arr[i3 + 2] = (Math.random() - 0.5) * 0.6;
        bVel[i3] = Math.cos(a) * spd;
        bVel[i3 + 1] = 1.5 + Math.random() * 2.8 * strength;
        bVel[i3 + 2] = Math.sin(a) * spd * 0.55;
      }
      bGeo.attributes.position.needsUpdate = true;
      burstAlpha = 1.0;
    }

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb) {
      const gl = renderer.getContext();
      if (!gl || !gl.fenceSync) {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) frameId = window.setTimeout(poll, 5);
        else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      // Smooth theme color interpolation
      const lr = Math.min(1, dt * 4.5);
      scene.background.lerp(tBg, lr);
      scene.fog.color.lerp(tFog, lr);
      deskMat.color.lerp(tDesk, lr);
      coverMat.color.lerp(tCover, lr);
      goldMat.color.lerp(tGold, lr);
      ribbonMat.color.lerp(tRibbon, lr);
      lipMat.color.lerp(tLip, lr);
      moteMat.color.lerp(tMote, lr);

      // Gentle scrolling water shimmer
      mats.waterTex.offset.x = (t * 0.03) % 1;
      mats.waterTex.offset.y = Math.sin(t * 0.4) * 0.02;

      // Smooth, unhurried open/close master progress (0 = closed hero book, 1 = curved open pop-up!)
      const targetOpen = mode === 'cover' ? 0 : 1;
      openProgress = THREE.MathUtils.damp(openProgress, targetOpen, 2.35, dt);
      const isClosedVis = openProgress < 0.42;

      closedBookGroup.visible = isClosedVis;
      openBookGroup.visible = !isClosedVis;

      const bob = mode === 'cover' ? Math.sin(t * 1.45) * 0.14 : Math.sin(t * 1.1) * 0.018;
      if (isClosedVis) {
        const coverSwing = easeOutCubic(clamp01(openProgress / 0.42)) * Math.PI * 0.72;
        cFrontHinge.rotation.z = coverSwing;
        closedBookGroup.position.y = 1.05 + bob;
        closedBookGroup.rotation.x = 0.92 + Math.sin(t * 0.85) * 0.04;
        closedBookGroup.rotation.y = -0.26 + Math.sin(t * 0.65) * 0.07;
        closedBookGroup.rotation.z = 0.04;
        bookRoot.position.y = 0;
        bookRoot.rotation.set(0, 0, 0);
      } else {
        // Silky settle-flat scale fan on the curved open book!
        const spreadT = easeOutCubic(clamp01((openProgress - 0.35) / 0.65));
        openBookGroup.scale.set(0.6 + spreadT * 0.4, 0.85 + spreadT * 0.15, 0.9 + spreadT * 0.1);
        bookRoot.position.y = bob;
        bookRoot.rotation.set(0.06, Math.sin(t * 0.32) * 0.025, 0);
      }

      // Soft contact shadow tracks floating book elevation
      const sScale = isClosedVis ? 0.62 - bob * 0.28 : 1.16;
      contactShadow.scale.set(sScale, sScale * 0.92, 1);
      contactShadow.material.opacity = isClosedVis ? 0.44 - bob * 0.3 : 0.56;

      // Dynamic Hero Framing Camera
      const isNarrow = window.innerWidth < 800;
      const idleBreathX = dragging ? 0 : Math.sin(t * 0.35) * 0.22;
      if (mode === 'cover') {
        const dist = (isNarrow ? 12.0 : 9.4) + zoomOffset;
        _camPosTarget.set(Math.sin(orbitYaw) * dist * 0.55 + idleBreathX, 2.15 + orbitPitch * 3.0, Math.cos(orbitYaw) * dist);
        _lookTarget.set(0, 1.05, 0);
      } else if (mode === 'popup') {
        const dist = (isNarrow ? 11.8 : 9.2) + zoomOffset;
        _camPosTarget.set(Math.sin(orbitYaw) * dist + idleBreathX, 2.85 + orbitPitch * 4.2, Math.cos(orbitYaw) * dist);
        _lookTarget.set(0, 0.92, -0.15);
      } else {
        _camPosTarget.set(0, 3.45, isNarrow ? 12.0 : 9.8);
        _lookTarget.set(0, 0.72, -0.3);
      }
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camPosTarget.x, 3.6, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camPosTarget.y, 3.6, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camPosTarget.z, 3.6, dt);
      _lookCurrent.x = THREE.MathUtils.damp(_lookCurrent.x, _lookTarget.x, 4.2, dt);
      _lookCurrent.y = THREE.MathUtils.damp(_lookCurrent.y, _lookTarget.y, 4.2, dt);
      _lookCurrent.z = THREE.MathUtils.damp(_lookCurrent.z, _lookTarget.z, 4.2, dt);
      camera.lookAt(_lookCurrent);

      // Slow, silky curved 3D turning page leaf choreography
      let showPopups = openProgress > 0.5;
      if (isTurning) {
        turnProgress += dt / 1.32;
        if (turnProgress < 0.45) showPopups = false;
        if (turnProgress >= 0.45 && queuedChapter) {
          const next = queuedChapter;
          queuedChapter = null;
          updateSpreadText(activeThemeId, next.key, next.title);
          swapDiorama(next.key);
        }
        if (turnProgress >= 1) {
          isTurning = false;
          turnProgress = 0;
          turningLeaf.visible = false;
        } else {
          deformLeaf(easeInOutCubic(turnProgress), turnDir);
        }
      }

      // Update juicy elastic/back staggered diorama animation
      if (showPopups) popElapsed += dt;
      interactionEnergy = Math.max(0, interactionEnergy - dt * 1.4);
      if (currentDiorama) {
        currentDiorama.updatePop(popElapsed, showPopups, dt, interactionEnergy, t);
      }

      // Rising ambient golden dust motes
      const ma = moteGeo.attributes.position.array;
      for (let i = 0; i < moteCount; i++) {
        const i3 = i * 3;
        ma[i3 + 1] += mVel[i] * dt;
        ma[i3] += Math.sin(t * 0.7 + mPhase[i]) * 0.08 * dt;
        if (ma[i3 + 1] > 5.4) ma[i3 + 1] = -0.25;
      }
      moteGeo.attributes.position.needsUpdate = true;

      // Burst sparkles
      if (burstAlpha > 0.01) {
        burstAlpha = Math.max(0, burstAlpha - dt * 0.95);
        bMat.opacity = burstAlpha;
        const ba = bGeo.attributes.position.array;
        for (let i = 0; i < burstCount; i++) {
          const i3 = i * 3;
          ba[i3] += bVel[i3] * dt;
          ba[i3 + 1] += bVel[i3 + 1] * dt;
          ba[i3 + 2] += bVel[i3 + 2] * dt;
          bVel[i3 + 1] -= 1.8 * dt;
        }
        bGeo.attributes.position.needsUpdate = true;
      } else if (bMat.opacity !== 0) {
        bMat.opacity = 0;
      }

      sparkleLight.intensity = 1.2 + Math.sin(t * 2.2) * 0.18 + interactionEnergy * 1.4;

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    function dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      if (currentDiorama) currentDiorama.dispose();
      mats.dispose();
      [backdropTex, bumpTex, glowTex, contactShadowTex, edgeTex, coverTex, leftPageTex, rightPageTex].forEach((tx) => tx?.dispose());
      scene.environment?.dispose();
      renderer.dispose();
      if (dom.parentElement === hostEl) hostEl.removeChild(dom);
    }

    tick();
    return { setMode, setChapter, setTheme, setLanguage, flipPage, burst, dispose };
  } catch (err) {
    console.warn('3D Pop-Up Book fallback:', err);
    return {
      setMode: () => {},
      setChapter: () => {},
      setTheme: () => {},
      setLanguage: () => {},
      flipPage: () => {},
      burst: () => {},
      dispose: () => {}
    };
  }
}
