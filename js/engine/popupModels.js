// Next-Level Sculpted 3D Storybook Pop-Up Diorama Worlds (Zero External Dependencies)
// Directly inspired by:
//  Ref #1: Rounded Pixar/Blender clay harbor cabin, rope-post pier, tugboat, ducks, puffy 3D clouds
//  Ref #2: Crisp low-poly storm cloud + lightning + raindrops, rugged 4x4 truck, branching tree, pond
//  Ref #3: Golden-lit layered paper-cut mountain ridges, arched palace colonnade, soaring birds
import * as THREE from '../vendor/three/three.module.js';
import { createWoodTexture, createWaterTexture, createFacadeTexture } from './popupTextures.js';
import { clamp01, popScale } from './popupMotion.js';

const _vec = new THREE.Vector3();
const _tan = new THREE.Vector3();

// Rich matte-clay + wood + glossy-water + brushed-brass material palette
export function createDioramaMaterials(bumpTex) {
  const woodTex = createWoodTexture('#80522f', '#5a361b');
  const deckTex = createWoodTexture('#6b4124', '#4a2b16');
  const waterTex = createWaterTexture('#25bde0', '#1289b8');
  const palaceTex = createFacadeTexture('palace', '#dfbe88', '#52341c');
  const warehouseTex = createFacadeTexture('warehouse', '#ede4d3', '#157f79');
  const lighthouseTex = createFacadeTexture('lighthouse', '#f7f1e6', '#cf3730');

  const mk = (color, opts = {}) =>
    new THREE.MeshStandardMaterial({
      color,
      roughness: opts.roughness ?? 0.68,
      metalness: opts.metalness ?? 0.04,
      flatShading: opts.flat ?? false,
      bumpMap: opts.noBump ? null : bumpTex,
      bumpScale: opts.bumpScale ?? 0.012,
      map: opts.map ?? null,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.emissiveIntensity ?? 0,
      side: opts.double ? THREE.DoubleSide : THREE.FrontSide,
      transparent: opts.transparent ?? false,
      opacity: opts.opacity ?? 1
    });

  return {
    // Storybook clay tones (Ref #1)
    cream: mk(0xfbf5ea, { roughness: 0.64 }),
    ivory: mk(0xf2e7cf, { roughness: 0.68 }),
    whiteClay: mk(0xf8fbff, { roughness: 0.72, noBump: true }),
    cloudStorm: mk(0x6e7b88, { roughness: 0.88, flat: true, noBump: true }),
    cloudStormDark: mk(0x556270, { roughness: 0.9, flat: true, noBump: true }),
    logWood: mk(0x8a5430, { map: woodTex, roughness: 0.74 }),
    darkWood: mk(0x5d371e, { map: deckTex, roughness: 0.8 }),
    roofBrown: mk(0xc47d4b, { roughness: 0.62 }),
    rope: mk(0xefe2c6, { roughness: 0.92, noBump: true }),
    pineLight: mk(0x67b868, { roughness: 0.68 }),
    pineMid: mk(0x4a9b56, { roughness: 0.72 }),
    moss: mk(0x86b952, { roughness: 0.78 }),
    leafGold: mk(0xe6be57, { roughness: 0.76, flat: true }),
    leafAutumn: mk(0xd96832, { roughness: 0.74 }),
    leafSage: mk(0x87a86b, { roughness: 0.78, flat: true }),
    water: new THREE.MeshPhysicalMaterial({
      map: waterTex,
      color: 0x2ec8ea,
      roughness: 0.16,
      metalness: 0.06,
      clearcoat: 0.78,
      clearcoatRoughness: 0.12
    }),
    waterFoam: mk(0xe8f9ff, { roughness: 0.55, noBump: true }),
    // Boats & vehicles (Ref #1 & #2)
    boatGreen: mk(0x57c77f, { roughness: 0.42, noBump: true }),
    boatSky: mk(0x31a6e6, { roughness: 0.35, noBump: true }),
    truckBlue: mk(0x4aa3df, { roughness: 0.44, noBump: true }),
    teal: mk(0x0f8a82, { roughness: 0.48 }),
    tealLight: mk(0x2fbdb3, { roughness: 0.46 }),
    crimson: mk(0xd9383a, { roughness: 0.44 }),
    amber: mk(0xf4ad3d, { roughness: 0.48 }),
    orange: mk(0xeb782f, { roughness: 0.48 }),
    charcoal: mk(0x2c343d, { roughness: 0.68 }),
    slate: mk(0x495b69, { roughness: 0.72 }),
    // Golden paper-cut canyon tones (Ref #3)
    rockDark: mk(0x5c4738, { roughness: 0.88 }),
    rockMid: mk(0x9a754c, { roughness: 0.86 }),
    rockGold: mk(0xcf9f63, { roughness: 0.84 }),
    sand: mk(0xe0c08b, { roughness: 0.86 }),
    brass: mk(0xdca94a, { roughness: 0.24, metalness: 0.85, noBump: true }),
    windowWarm: mk(0xffdf82, { emissive: 0xffb83d, emissiveIntensity: 1.05, roughness: 0.2, noBump: true }),
    windowGlass: mk(0x6fd3f7, { emissive: 0x1a7fa6, emissiveIntensity: 0.28, roughness: 0.16, metalness: 0.12, noBump: true }),
    lightning: new THREE.MeshBasicMaterial({ color: 0xfff08a }),
    rain: new THREE.MeshBasicMaterial({ color: 0x8be2ff, transparent: true, opacity: 0.8 }),
    smoke: mk(0xf7f9fc, { roughness: 0.9, noBump: true }),
    palaceMat: mk(0xffffff, { map: palaceTex, roughness: 0.78 }),
    warehouseMat: mk(0xffffff, { map: warehouseTex, roughness: 0.74 }),
    lighthouseMat: mk(0xffffff, { map: lighthouseTex, roughness: 0.66 }),
    beam: new THREE.MeshBasicMaterial({
      color: 0xffe48d,
      transparent: true,
      opacity: 0.2,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    }),
    waterTex,
    dispose() {
      [woodTex, deckTex, waterTex, palaceTex, warehouseTex, lighthouseTex].forEach((t) => t.dispose());
      Object.values(this).forEach((v) => {
        if (v && v.isMaterial) v.dispose();
      });
    }
  };
}

function enableShadows(obj) {
  obj.traverse((c) => {
    if (c.isMesh && !c.material?.transparent && c.material?.type !== 'MeshBasicMaterial') {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  return obj;
}

// Wrap any 3D prop into a staggered GSAP-like pop-out actor with elastic overshoot!
function makeActor(child, x, y, z, delay = 0, opts = {}) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  if (opts.rotY) g.rotation.y = opts.rotY;
  g.add(child);
  g.userData = {
    isActor: true,
    delay,
    dur: opts.dur ?? 0.72,
    elastic: opts.elastic ?? true,
    baseY: y,
    rise: opts.rise ?? 0.24,
    phase: Math.random() * Math.PI * 2,
    baseScale: opts.scale ?? 1
  };
  g.scale.setScalar(0.001);
  return g;
}

// Sculpted pillowy 3D cloud cluster (Ref #1 matte clay look!)
function makePuffyCloud(mats, scale = 1, flatStorm = false) {
  const g = new THREE.Group();
  const mat = flatStorm ? mats.cloudStorm : mats.whiteClay;
  const matAlt = flatStorm ? mats.cloudStormDark : mats.whiteClay;
  const geo = flatStorm ? new THREE.IcosahedronGeometry(0.45, 1) : new THREE.SphereGeometry(0.42, 22, 18);

  const puffs = [
    [-0.58, 0.0, 0.0, 0.74, matAlt],
    [-0.16, 0.22, 0.05, 1.05, mat],
    [0.32, 0.14, -0.04, 0.92, mat],
    [0.68, -0.02, 0.06, 0.68, matAlt],
    [-0.08, -0.08, -0.14, 0.8, matAlt],
    [0.24, -0.08, 0.14, 0.76, mat]
  ];
  puffs.forEach(([x, y, z, s, m]) => {
    const p = new THREE.Mesh(geo, m);
    p.position.set(x, y, z);
    p.scale.set(s * 1.15, s * 0.92, s * 0.85);
    p.castShadow = !flatStorm;
    p.receiveShadow = true;
    g.add(p);
  });

  // Flat underside pill so cloud silhouette reads crisp like Ref #1
  if (!flatStorm) {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.22, 0.62), mat);
    base.position.set(0.05, -0.16, 0);
    g.add(base);
  }
  g.scale.setScalar(scale);
  return g;
}

// Jagged extruded lightning bolt + falling cyan rain drops (Ref #2!)
function makeStormEffect(mats) {
  const g = new THREE.Group();

  const boltShape = new THREE.Shape();
  boltShape.moveTo(0.08, 0.6);
  boltShape.lineTo(-0.22, 0.08);
  boltShape.lineTo(-0.02, 0.06);
  boltShape.lineTo(-0.18, -0.58);
  boltShape.lineTo(0.24, 0.04);
  boltShape.lineTo(0.02, 0.08);
  boltShape.closePath();
  const boltGeo = new THREE.ExtrudeGeometry(boltShape, { depth: 0.05, bevelEnabled: false });
  boltGeo.translate(0, 0, -0.025);
  const bolt = new THREE.Mesh(boltGeo, mats.lightning);
  bolt.position.set(-0.04, -0.56, 0);
  g.add(bolt);

  const dropGeo = new THREE.ConeGeometry(0.035, 0.14, 6);
  dropGeo.rotateX(Math.PI);
  const drops = [];
  for (let i = 0; i < 16; i++) {
    const d = new THREE.Mesh(dropGeo, mats.rain);
    d.position.set(((i % 4) - 1.5) * 0.42 + (Math.random() - 0.5) * 0.15, -0.35 - Math.random() * 1.4, (Math.random() - 0.5) * 0.45);
    d.userData.speed = 1.6 + Math.random() * 0.9;
    d.userData.startY = -0.25 - Math.random() * 0.35;
    g.add(d);
    drops.push(d);
  }
  return { group: g, bolt, drops };
}

// Storybook rounded tiered pine tree (Ref #1!)
function makeRoundPine(mats, height = 1.35, colorMat = null) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, height * 0.32, 12), mats.darkWood);
  trunk.position.y = height * 0.16;
  g.add(trunk);

  const leaf = colorMat || mats.pineMid;
  const tiers = [
    [0.44, 0.52, height * 0.38],
    [0.36, 0.48, height * 0.62],
    [0.26, 0.42, height * 0.84]
  ];
  tiers.forEach(([r, h, y], i) => {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 14), i === 1 ? mats.pineLight : leaf);
    cone.position.y = y;
    g.add(cone);
  });
  return enableShadows(g);
}

// Sculpted branching low-poly canopy tree (Ref #2!)
function makeBranchingTree(mats, scale = 1) {
  const g = new THREE.Group();
  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(-0.08, 0.45, 0.04),
    new THREE.Vector3(-0.18, 0.92, 0.02)
  ]);
  g.add(new THREE.Mesh(new THREE.TubeGeometry(trunkCurve, 12, 0.075, 8, false), mats.darkWood));

  const branches = [
    [new THREE.Vector3(-0.14, 0.68, 0.02), new THREE.Vector3(-0.78, 1.08, 0.08), 0.34, mats.leafGold],
    [new THREE.Vector3(-0.16, 0.78, 0.02), new THREE.Vector3(0.45, 1.24, -0.05), 0.38, mats.leafSage],
    [new THREE.Vector3(-0.18, 0.92, 0.02), new THREE.Vector3(-0.35, 1.48, -0.1), 0.42, mats.leafGold],
    [new THREE.Vector3(-0.12, 0.56, 0.02), new THREE.Vector3(-0.88, 0.74, -0.12), 0.24, mats.leafSage],
    [new THREE.Vector3(0.18, 1.04, -0.03), new THREE.Vector3(0.76, 1.12, 0.14), 0.32, mats.leafSage]
  ];
  const ico = new THREE.IcosahedronGeometry(1, 0);
  branches.forEach(([a, b, r, mat]) => {
    const curve = new THREE.LineCurve3(a, b);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 6, 0.038, 6, false), mats.darkWood));
    const puff = new THREE.Mesh(ico, mat);
    puff.position.copy(b);
    puff.scale.set(r, r * 0.88, r * 0.92);
    g.add(puff);
  });
  g.scale.setScalar(scale);
  return enableShadows(g);
}

// Layered autumn/sage paper fan tree (Ref #3!)
function makePaperFanTree(mats, height = 1.2, leafMat = null) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.055, height * 0.55, 8), mats.darkWood);
  trunk.position.y = height * 0.275;
  g.add(trunk);
  const m = leafMat || mats.leafAutumn;
  for (let i = 0; i < 6; i++) {
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.24 + (i % 2) * 0.08, 0.24 + (i % 2) * 0.08, 0.038, 14), m);
    const a = (i / 6) * Math.PI * 2;
    disc.position.set(Math.cos(a) * 0.18, height * (0.45 + (i % 3) * 0.18), Math.sin(a) * 0.14);
    disc.rotation.z = Math.sin(a) * 0.25;
    g.add(disc);
  }
  return enableShadows(g);
}

// Charming Pixar Log Cabin / Harbor Office with warm lit window & rising smoke puffs (Ref #1!)
function makeLogCabin(mats, scale = 1) {
  const g = new THREE.Group();

  // Horizontal stacked rounded logs wall body
  const logBody = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.86, 0.92), mats.logWood);
  logBody.position.y = 0.43;
  g.add(logBody);

  // Corner protruding log ends for authentic chunky toy charm
  const logEndGeo = new THREE.CylinderGeometry(0.068, 0.068, 1.38, 10);
  logEndGeo.rotateZ(Math.PI / 2);
  for (let row = 0; row < 6; row++) {
    const front = new THREE.Mesh(logEndGeo, mats.logWood);
    front.position.set(0, 0.1 + row * 0.132, 0.44);
    g.add(front);
    const back = front.clone();
    back.position.z = -0.44;
    g.add(back);
  }

  // Pitched overhanging wooden roof slabs
  const roofGeo = new THREE.BoxGeometry(1.48, 0.12, 0.78);
  const rL = new THREE.Mesh(roofGeo, mats.roofBrown);
  rL.position.set(0, 1.06, 0.29);
  rL.rotation.x = 0.62;
  g.add(rL);
  const rR = new THREE.Mesh(roofGeo, mats.roofBrown);
  rR.position.set(0, 1.06, -0.29);
  rR.rotation.x = -0.62;
  g.add(rR);
  const ridge = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 1.5, 10), mats.darkWood);
  ridge.rotation.z = Math.PI / 2;
  ridge.position.y = 1.29;
  g.add(ridge);

  // Glowing front grid window
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.06), mats.darkWood);
  winFrame.position.set(-0.26, 0.48, 0.48);
  g.add(winFrame);
  const winGlass = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.07), mats.windowWarm);
  winGlass.position.set(-0.26, 0.48, 0.485);
  g.add(winGlass);
  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.26, 0.08), mats.darkWood);
  mullionV.position.set(-0.26, 0.48, 0.49);
  g.add(mullionV);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.03, 0.08), mats.darkWood);
  mullionH.position.set(-0.26, 0.48, 0.49);
  g.add(mullionH);

  // Recessed wooden door with brass knob
  const door = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.56, 0.07), mats.amber);
  door.position.set(0.24, 0.28, 0.48);
  g.add(door);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 10, 10), mats.brass);
  knob.position.set(0.34, 0.28, 0.53);
  g.add(knob);

  // Brick/stone chimney + animated rising smoke puffs!
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.46, 0.22), mats.rockDark);
  chimney.position.set(0.34, 1.24, -0.14);
  g.add(chimney);

  const puffs = [];
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mats.smoke);
    p.position.set(0.34, 1.56 + i * 0.24, -0.14);
    p.userData.phase = i * 0.25;
    g.add(p);
    puffs.push(p);
  }

  g.scale.setScalar(scale);
  return { group: enableShadows(g), puffs };
}

// Wooden plank deck + rope-post railing pier (Signature charm of Ref #1!)
function makeRopePier(mats, width = 2.4, depth = 1.6, postsCount = 4, deckY = 0.28) {
  const g = new THREE.Group();

  const deck = new THREE.Mesh(new THREE.BoxGeometry(width, 0.09, depth), mats.darkWood);
  deck.position.y = deckY;
  g.add(deck);

  // Support pilings down to page
  const pXs = [];
  for (let i = 0; i < postsCount; i++) {
    const x = -width / 2 + 0.14 + (i / Math.max(1, postsCount - 1)) * (width - 0.28);
    pXs.push(x);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.072, deckY + 0.44, 12), mats.logWood);
    post.position.set(x, (deckY + 0.44) / 2, depth / 2 - 0.06);
    g.add(post);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), mats.roofBrown);
    cap.position.set(x, deckY + 0.44, depth / 2 - 0.06);
    g.add(cap);
  }

  // Sagging cream catenary ropes between every post
  for (let i = 0; i < pXs.length - 1; i++) {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(pXs[i], deckY + 0.34, depth / 2 - 0.04),
      new THREE.Vector3((pXs[i] + pXs[i + 1]) / 2, deckY + 0.19, depth / 2 - 0.02),
      new THREE.Vector3(pXs[i + 1], deckY + 0.34, depth / 2 - 0.04)
    ]);
    const rope = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.026, 6, false), mats.rope);
    g.add(rope);
  }

  return enableShadows(g);
}

// Plump rounded Storybook Tugboat / Cargo Vessel with lifebuoy & windows (Ref #1!)
function makeTugboat(mats, scale = 1, withContainers = false) {
  const g = new THREE.Group();

  // Soft beveled rounded hull
  const hullShape = new THREE.Shape();
  hullShape.absellipse(0, 0, 0.96, 0.56, 0, Math.PI * 2, false, 0);
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, {
    depth: 0.32,
    bevelEnabled: true,
    bevelThickness: 0.1,
    bevelSize: 0.08,
    bevelSegments: 4
  });
  hullGeo.rotateX(Math.PI / 2);
  hullGeo.translate(0, 0.34, 0);
  const hull = new THREE.Mesh(hullGeo, mats.whiteClay);
  g.add(hull);

  // Cheerful emerald upper bumper rail
  const rail = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.095, 12, 28), mats.boatGreen);
  rail.rotation.x = Math.PI / 2;
  rail.scale.set(1.24, 0.72, 1);
  rail.position.y = 0.42;
  g.add(rail);

  // Red hanging lifebuoy on side
  const buoy = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.036, 10, 18), mats.crimson);
  buoy.position.set(0.55, 0.28, 0.56);
  g.add(buoy);

  // Cute chunky wheelhouse cabin with glowing sky windows
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.54, 0.62), mats.whiteClay);
  cab.position.set(-0.22, 0.66, 0);
  g.add(cab);
  const winFront = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.3, 0.44), mats.boatSky);
  winFront.position.set(0.1, 0.7, 0);
  g.add(winFront);
  const winSide = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.3, 0.65), mats.boatSky);
  winSide.position.set(-0.22, 0.7, 0);
  g.add(winSide);

  // Bold smokestack funnel
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.18, 0.48, 16), mats.boatGreen);
  funnel.position.set(-0.48, 0.88, 0);
  g.add(funnel);
  const fCap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.18, 0.1, 16), mats.whiteClay);
  fCap.position.set(-0.48, 1.14, 0);
  g.add(fCap);

  // Optional colorful shipping containers on forward deck
  if (withContainers) {
    const cMats = [mats.orange, mats.tealLight, mats.amber];
    for (let i = 0; i < 3; i++) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.34), cMats[i]);
      box.position.set(0.32 + (i % 2) * 0.3, 0.5 + (i === 2 ? 0.22 : 0), 0);
      g.add(box);
    }
  }

  // Two cute portholes
  const portGeo = new THREE.TorusGeometry(0.075, 0.02, 8, 14);
  [-0.22, 0.16].forEach((px) => {
    const pr = new THREE.Mesh(portGeo, mats.boatGreen);
    pr.position.set(px, 0.28, 0.58);
    g.add(pr);
  });

  g.scale.setScalar(scale);
  return enableShadows(g);
}

// Adorable swimming white duck with orange beak (Ref #1!)
function makeDuck(mats, scale = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), mats.whiteClay);
  body.scale.set(1.25, 0.78, 0.88);
  body.position.y = 0.08;
  g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.09, 14, 12), mats.whiteClay);
  head.position.set(0.12, 0.21, 0);
  g.add(head);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.036, 0.09, 8), mats.orange);
  beak.rotation.z = -Math.PI / 2;
  beak.position.set(0.22, 0.2, 0);
  g.add(beak);
  g.scale.setScalar(scale);
  return enableShadows(g);
}

// Detailed Rugged 4x4 Jeep / Delivery Truck with roof rack & spinning wheels (Ref #2!)
function makeJeepTruck(mats, scale = 1, isCargo = false) {
  const g = new THREE.Group();

  const bodyMat = isCargo ? mats.teal : mats.truckBlue;
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.24, 0.58), bodyMat);
  chassis.position.set(0, 0.34, 0);
  g.add(chassis);

  if (isCargo) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.54, 0.62), mats.cream);
    box.position.set(-0.24, 0.64, 0);
    g.add(box);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.1, 0.64), mats.orange);
    band.position.set(-0.24, 0.6, 0);
    g.add(band);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.56), bodyMat);
    cab.position.set(0.4, 0.56, 0);
    g.add(cab);
  } else {
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.22, 0.54), bodyMat);
    hood.position.set(0.4, 0.42, 0);
    g.add(hood);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.34, 0.52), mats.slate);
    frame.position.set(-0.18, 0.6, 0);
    g.add(frame);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.06, 0.54), bodyMat);
    roof.position.set(-0.18, 0.78, 0);
    g.add(roof);
  }

  // Headlights
  const hGeo = new THREE.SphereGeometry(0.055, 10, 10);
  [-0.18, 0.18].forEach((z) => {
    const l = new THREE.Mesh(hGeo, mats.windowWarm);
    l.position.set(0.62, 0.36, z);
    g.add(l);
  });

  // Chunky oversized tires with bright orange rims
  const wheels = [];
  const tGeo = new THREE.CylinderGeometry(0.18, 0.18, 0.13, 18);
  tGeo.rotateX(Math.PI / 2);
  const rGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.15, 12);
  rGeo.rotateX(Math.PI / 2);
  [
    [-0.36, 0.18, 0.31],
    [-0.36, 0.18, -0.31],
    [0.36, 0.18, 0.31],
    [0.36, 0.18, -0.31]
  ].forEach(([wx, wy, wz]) => {
    const wg = new THREE.Group();
    wg.position.set(wx, wy, wz);
    wg.add(new THREE.Mesh(tGeo, mats.charcoal));
    wg.add(new THREE.Mesh(rGeo, mats.orange));
    g.add(wg);
    wheels.push(wg);
  });

  g.scale.setScalar(scale);
  return { group: enableShadows(g), wheels };
}

// Soaring stylized origami/paper bird (Ref #3!)
function makePaperBird(mats, scale = 1) {
  const g = new THREE.Group();
  const wGeo = new THREE.ConeGeometry(0.16, 0.42, 4);
  wGeo.scale(1, 1, 0.16);
  const wingL = new THREE.Mesh(wGeo, mats.cream);
  wingL.rotation.z = Math.PI / 2.2;
  wingL.position.set(-0.18, 0.04, 0);
  g.add(wingL);
  const wingR = new THREE.Mesh(wGeo, mats.cream);
  wingR.rotation.z = -Math.PI / 2.2;
  wingR.position.set(0.18, 0.04, 0);
  g.add(wingR);
  g.scale.setScalar(scale);
  return { group: g, wingL, wingR };
}

// Layered sculpted mountain canyon range (Ref #3 golden paper-cut strata!)
function makeMountainRidge(mats, width = 3.2, height = 2.0, mat = null) {
  const s = new THREE.Shape();
  s.moveTo(-width / 2, 0);
  s.lineTo(width / 2, 0);
  s.lineTo(width * 0.42, height * 0.55);
  s.lineTo(width * 0.24, height * 0.88);
  s.lineTo(width * 0.04, height * 0.62);
  s.lineTo(-width * 0.18, height);
  s.lineTo(-width * 0.36, height * 0.64);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.18,
    bevelEnabled: true,
    bevelThickness: 0.04,
    bevelSize: 0.03,
    bevelSegments: 2
  });
  geo.translate(0, 0, -0.09);
  const mesh = new THREE.Mesh(geo, mat || mats.rockMid);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

// Arched multi-tier palace / Oman fortress colonnade (Ref #3!)
function makeArchedPalace(mats, scale = 1) {
  const g = new THREE.Group();
  const main = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.05, 0.72), mats.palaceMat);
  main.position.y = 0.525;
  g.add(main);
  const top = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.48, 0.56), mats.palaceMat);
  top.position.y = 1.28;
  g.add(top);
  const cornice1 = new THREE.Mesh(new THREE.BoxGeometry(1.92, 0.09, 0.84), mats.rockGold);
  cornice1.position.y = 1.05;
  g.add(cornice1);
  const cornice2 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.08, 0.68), mats.sand);
  cornice2.position.y = 1.54;
  g.add(cornice2);
  // Warm interior sanctuary glow planes
  const glow = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.68, 0.75), mats.windowWarm);
  glow.position.y = 0.4;
  glow.scale.set(0.7, 0.7, 0.1);
  glow.position.z = 0.34;
  g.add(glow);
  g.scale.setScalar(scale);
  return enableShadows(g);
}

// Wooden trail signpost (Ref #2!)
function makeSignpost(mats) {
  const g = new THREE.Group();
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.68, 8), mats.darkWood);
  post.position.y = 0.34;
  g.add(post);
  const sign = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.18, 0.06), mats.roofBrown);
  sign.position.set(0.1, 0.56, 0);
  g.add(sign);
  return enableShadows(g);
}

// Paper airplane for air-dispatch arcs
function makePaperPlane(mats, scale = 1) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.64, 4), mats.cream);
  body.rotation.z = -Math.PI / 2;
  body.scale.set(1, 1, 0.38);
  g.add(body);
  const wing = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.025, 0.58), mats.amber);
  wing.position.x = -0.06;
  g.add(wing);
  g.scale.setScalar(scale);
  return enableShadows(g);
}

// =====================================================================
// Build All 10 Lush Animated 3D Pop-Up Chapter Dioramas
// =====================================================================
export function buildDiorama(chapterKey, mats) {
  const root = new THREE.Group();
  const actors = [];
  const updaters = [];

  const place = (child, x, y, z, delay = 0, opts = {}) => {
    const a = makeActor(child, x, y, z, delay, opts);
    actors.push(a);
    root.add(a);
    return a;
  };

  // Helper: add soaring birds circling gently above diorama peaks
  const addBirds = (count = 3, baseY = 2.65) => {
    for (let i = 0; i < count; i++) {
      const bird = makePaperBird(mats, 0.72 + i * 0.12);
      const wrap = place(bird.group, 0, baseY, -0.5, 0.45 + i * 0.1, { rise: 0.4 });
      const radius = 1.6 + i * 0.45;
      const spd = 0.5 + i * 0.12;
      const phase = i * 2.1;
      updaters.push((t) => {
        const ang = t * spd + phase;
        wrap.position.x = Math.cos(ang) * radius;
        wrap.position.z = Math.sin(ang) * 0.85 - 0.35;
        wrap.position.y = baseY + Math.sin(t * 1.4 + phase) * 0.22;
        wrap.rotation.y = -ang + Math.PI / 2;
        const flap = Math.sin(t * 7.5 + phase) * 0.45;
        bird.wingL.rotation.z = Math.PI / 2.2 + flap;
        bird.wingR.rotation.z = -Math.PI / 2.2 - flap;
      });
    }
  };

  // Helper: add smooth matte-clay puffy 3D clouds (Ref #1!)
  const addPuffyClouds = (specs) => {
    specs.forEach(([x, y, z, sc], i) => {
      const c = place(makePuffyCloud(mats, sc, false), x, y, z, 0.28 + i * 0.08, { rise: 0.35 });
      const spd = 0.45 + i * 0.12;
      updaters.push((t) => {
        c.position.x = x + Math.sin(t * spd + i) * 0.22;
        c.position.y = y + Math.cos(t * spd * 0.8 + i) * 0.08;
      });
    });
  };

  if (chapterKey === 'intro') {
    // FLAGSHIP REF #1 HARBOR DIORAMA: Log Cabin + Rope Pier + Pines + Bridge + Tugboat + 3 Ducks + Clouds!
    place(makeRopePier(mats, 2.55, 1.85, 5, 0.24), -1.38, 0.06, -0.05, 0.06);
    const cabin = makeLogCabin(mats, 0.92);
    place(cabin.group, -1.28, 0.3, -0.15, 0.16);

    place(makeRoundPine(mats, 1.45), -2.18, 0.3, -0.68, 0.22);
    place(makeRoundPine(mats, 1.15, mats.pineLight), -2.42, 0.3, -0.02, 0.28);
    place(makeRoundPine(mats, 1.32), -0.46, 0.3, -0.62, 0.24);

    // Connecting planked bridge with rope posts arching across center spine
    place(makeRopePier(mats, 1.25, 0.68, 4, 0.24), 0.32, 0.06, -0.32, 0.18);

    // Rounded cute green-and-white tugboat floating on right blue page!
    const boat = makeTugboat(mats, 0.88, true);
    const boatA = place(boat, 1.62, 0.14, 0.02, 0.26);

    // 3 adorable bobbing ducks gliding in front
    const ducks = [0, 1, 2].map((i) => {
      const d = makeDuck(mats, 0.92);
      const da = place(d, 0.72 + i * 0.42, 0.08, 0.92 + (i % 2) * 0.16, 0.38 + i * 0.08);
      return { da, baseX: 0.72 + i * 0.42, baseZ: 0.92 + (i % 2) * 0.16, phase: i * 1.4 };
    });

    addPuffyClouds([
      [-1.55, 2.75, -0.7, 0.88],
      [-0.2, 3.05, -0.95, 0.72],
      [1.45, 2.65, -0.65, 0.92]
    ]);
    addBirds(2, 2.45);

    updaters.push((t, _dt, energy) => {
      cabin.puffs.forEach((p, i) => {
        const u = (t * 0.48 + i * 0.25) % 1;
        p.position.y = 1.54 + u * 0.95;
        p.position.x = 0.34 + Math.sin(t * 1.8 + i) * 0.12 + u * 0.22;
        p.scale.setScalar(0.55 + Math.sin(u * Math.PI) * 0.85);
      });
      boatA.position.y = 0.14 + Math.sin(t * 2.1) * 0.045 + energy * 0.18;
      boatA.rotation.z = Math.sin(t * 1.6) * 0.055;
      boatA.rotation.x = Math.cos(t * 1.3) * 0.025;
      ducks.forEach((d) => {
        d.da.position.x = d.baseX + Math.sin(t * 0.9 + d.phase) * 0.16;
        d.da.position.y = 0.08 + Math.sin(t * 3.1 + d.phase) * 0.03 + energy * 0.12;
        d.da.rotation.y = Math.cos(t * 0.9 + d.phase) >= 0 ? 0.2 : Math.PI - 0.2;
      });
    });
  } else if (chapterKey === 'ch-01') {
    // OUTBOUND PACKING WHARF: Warehouse + moving conveyor boxes + waiting cargo truck + pine trees + clouds
    place(makeRopePier(mats, 4.9, 2.0, 7, 0.14), 0, 0.04, -0.1, 0.04);
    const wh = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.32, 1.05), mats.warehouseMat);
    wh.position.y = 0.66;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.14, 1.2), mats.teal);
    roof.position.y = 1.36;
    const whG = new THREE.Group();
    whG.add(wh, roof);
    place(enableShadows(whG), -1.32, 0.18, -0.28, 0.12);

    place(makeRoundPine(mats, 1.15), -2.4, 0.18, -0.58, 0.24);
    place(makeRoundPine(mats, 0.95, mats.pineLight), 2.35, 0.18, -0.65, 0.26);

    // Conveyor track + moving colorful cargo boxes
    const belt = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.12, 0.48), mats.charcoal);
    belt.position.y = 0.08;
    const arch = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 10, 24, Math.PI), mats.tealLight);
    arch.rotation.y = Math.PI / 2;
    arch.position.set(0, 0.14, 0);
    const convG = new THREE.Group();
    convG.add(belt, arch);
    const boxes = [];
    for (let i = 0; i < 4; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.28), [mats.orange, mats.amber, mats.tealLight, mats.crimson][i]);
      b.position.y = 0.26;
      convG.add(b);
      boxes.push(b);
    }
    place(enableShadows(convG), 0.18, 0.18, 0.22, 0.2);

    const truck = makeJeepTruck(mats, 0.95, true);
    const trA = place(truck.group, 1.65, 0.18, -0.28, 0.3);
    addPuffyClouds([
      [-1.4, 2.75, -0.75, 0.78],
      [1.25, 2.65, -0.7, 0.85]
    ]);

    updaters.push((t, _dt, energy) => {
      boxes.forEach((b, i) => {
        const u = (t * 0.28 + i * 0.25) % 1;
        b.position.x = -1.18 + u * 2.36;
        b.position.y = 0.26 + Math.abs(Math.sin(t * 4.5 + i)) * 0.02;
      });
      trA.position.y = 0.18 + Math.sin(t * 2.2) * 0.015 + energy * 0.15;
    });
  } else if (chapterKey === 'ch-02') {
    // MANUAL TRANSFER NOTE & HANDOVER: Big clipboard ledger + animated brass wax stamp + cabin + van
    const board = new THREE.Group();
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.92, 0.12), mats.logWood);
    back.position.y = 0.96;
    const paper = new THREE.Mesh(new THREE.BoxGeometry(1.36, 1.64, 0.06), mats.cream);
    paper.position.set(0, 0.92, 0.06);
    const clip = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.18, 0.18), mats.brass);
    clip.position.set(0, 1.84, 0.08);
    board.add(back, paper, clip);
    for (let i = 0; i < 5; i++) {
      const line = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.045, 0.03), mats.teal);
      line.position.set(0, 1.46 - i * 0.24, 0.1);
      board.add(line);
    }
    place(enableShadows(board), -1.05, 0.08, -0.35, 0.1);

    const stamp = new THREE.Group();
    const sBase = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.16, 22), mats.crimson);
    sBase.position.y = 0.08;
    const sStem = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.15, 0.56, 16), mats.brass);
    sStem.position.y = 0.42;
    const sKnob = new THREE.Mesh(new THREE.SphereGeometry(0.18, 16, 14), mats.brass);
    sKnob.position.y = 0.76;
    stamp.add(sBase, sStem, sKnob);
    const stampA = place(enableShadows(stamp), 0.75, 0.12, 0.28, 0.22);

    const cabin = makeLogCabin(mats, 0.62);
    place(cabin.group, 1.65, 0.08, -0.58, 0.24);
    const van = makeJeepTruck(mats, 0.85, true);
    place(van.group, -0.25, 0.08, 0.82, 0.32);

    addPuffyClouds([
      [-0.8, 2.85, -0.85, 0.76],
      [1.3, 2.7, -0.75, 0.82]
    ]);
    updaters.push((t, _dt, energy) => {
      stampA.position.y = 0.12 + Math.max(0, Math.sin(t * 2.4)) * 0.52 + energy * 0.28;
      cabin.puffs.forEach((p, i) => {
        const u = (t * 0.45 + i * 0.25) % 1;
        p.position.y = 1.54 + u * 0.85;
        p.scale.setScalar(0.5 + Math.sin(u * Math.PI) * 0.7);
      });
    });
  } else if (chapterKey === 'ch-03') {
    // EMAIL DISPATCH & AIR ROUTE: Control tower + Oman boutique + glowing flight arc with paper planes
    const cabin = makeLogCabin(mats, 0.72);
    place(cabin.group, -1.68, 0.08, -0.15, 0.12);

    const tower = new THREE.Group();
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.32, 1.48, 20), mats.cream);
    shaft.position.y = 0.74;
    const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.36, 0.38, 20), mats.teal);
    deck.position.y = 1.58;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.32, 20), mats.brass);
    cap.position.y = 1.92;
    const lightRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.04, 8, 24), mats.windowWarm);
    lightRing.rotation.x = Math.PI / 2;
    lightRing.position.y = 1.58;
    tower.add(shaft, deck, cap, lightRing);
    place(enableShadows(tower), 1.65, 0.08, -0.25, 0.18);

    const arcCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-1.55, 1.12, -0.08),
      new THREE.Vector3(-0.45, 2.38, 0.25),
      new THREE.Vector3(0.58, 2.28, -0.1),
      new THREE.Vector3(1.58, 1.68, -0.18)
    ]);
    const arcMesh = new THREE.Mesh(new THREE.TubeGeometry(arcCurve, 48, 0.036, 8, false), mats.amber);
    place(arcMesh, 0, 0, 0, 0.26, { rise: 0.1 });

    const planes = [0, 1, 2].map(() => {
      const pl = makePaperPlane(mats, 0.78);
      root.add(pl);
      return pl;
    });
    place(makeRoundPine(mats, 1.0), -0.68, 0.08, -0.78, 0.22);
    place(makeRoundPine(mats, 1.18, mats.pineLight), 0.78, 0.08, -0.75, 0.28);
    addPuffyClouds([
      [-1.15, 2.9, -0.8, 0.8],
      [1.15, 2.8, -0.85, 0.72]
    ]);
    updaters.push((t) => {
      planes.forEach((pl, i) => {
        const u = (t * 0.24 + i * 0.33) % 1;
        arcCurve.getPointAt(u, _vec);
        arcCurve.getTangentAt(u, _tan);
        pl.position.copy(_vec);
        pl.lookAt(_vec.x + _tan.x, _vec.y + _tan.y, _vec.z + _tan.z);
        pl.rotateY(-Math.PI / 2);
      });
    });
  } else if (chapterKey === 'ch-04') {
    // SEA CARGO & LIGHTHOUSE BAY (Ref #1 + Ref #3!): Ocean basin + striped lighthouse + rotating beam + ship + ducks!
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(2.15, 2.2, 0.09, 32), mats.water);
    basin.scale.set(1.2, 1, 0.78);
    place(basin, 0, 0.05, 0.1, 0.04, { rise: 0.04 });

    // Striped red & white lighthouse on rocky cliff island
    const island = new THREE.Group();
    const rock = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.88, 0.44, 12), mats.sand);
    rock.position.y = 0.22;
    const lh = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.28, 1.48, 20), mats.lighthouseMat);
    lh.position.y = 1.05;
    const lantern = new THREE.Mesh(new THREE.SphereGeometry(0.16, 16, 16), mats.windowWarm);
    lantern.position.y = 1.88;
    const roofCap = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.24, 16), mats.crimson);
    roofCap.position.y = 2.08;
    island.add(rock, lh, lantern, roofCap);

    const beamPivot = new THREE.Group();
    beamPivot.position.y = 1.88;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.62, 2.8, 20, 1, true), mats.beam);
    cone.rotation.z = Math.PI / 2;
    cone.position.x = -1.4;
    beamPivot.add(cone);
    island.add(beamPivot);
    place(enableShadows(island), 1.65, 0.08, -0.32, 0.14);

    // Mountain ridge behind horizon
    place(makeMountainRidge(mats, 3.2, 1.5, mats.rockMid), -1.15, 0.08, -1.05, 0.12);

    // Plump container tugboat sailing in the lagoon
    const ship = makeTugboat(mats, 0.96, true);
    const shipA = place(ship, -0.65, 0.14, 0.25, 0.24);
    const d1 = place(makeDuck(mats, 0.86), 0.72, 0.1, 0.82, 0.34);
    const d2 = place(makeDuck(mats, 0.74), 1.12, 0.1, 0.96, 0.4);
    addPuffyClouds([
      [-1.5, 2.85, -0.75, 0.9],
      [0.35, 3.05, -0.9, 0.76]
    ]);
    addBirds(3, 2.45);
    updaters.push((t, _dt, energy) => {
      shipA.position.x = -0.65 + Math.sin(t * 0.65) * 0.52;
      shipA.position.y = 0.14 + Math.sin(t * 2.2) * 0.045 + energy * 0.16;
      shipA.rotation.z = Math.sin(t * 1.8) * 0.06;
      beamPivot.rotation.y = Math.sin(t * 0.7) * 0.65;
      d1.position.y = 0.1 + Math.sin(t * 3.0) * 0.025;
      d2.position.y = 0.1 + Math.sin(t * 3.0 + 1.2) * 0.025;
    });
  } else if (chapterKey === 'ch-05') {
    // DIRECT HOMAGE TO REF #2! Storm cloud + flashing lightning + falling rain + 4x4 Jeep + signpost on LEFT,
    // Branching low-poly tree + glossy turquoise pond + bobbing float + magnifying glass on RIGHT!
    const jeep = makeJeepTruck(mats, 0.96, false);
    const jeepA = place(jeep.group, -1.25, 0.08, 0.18, 0.18);
    place(makeSignpost(mats), -0.42, 0.08, 0.36, 0.24);

    // Scattered stylized pebbles/rocks on left page
    const pebbleGeo = new THREE.DodecahedronGeometry(0.11, 0);
    [[-1.8, 0.6], [-0.95, 0.75], [-1.55, -0.45], [-0.62, 0.08], [-1.95, 0.05]].forEach(([rx, rz], i) => {
      const rock = new THREE.Mesh(pebbleGeo, mats.sand);
      rock.scale.set(1.2, 0.65, 1);
      place(rock, rx, 0.1, rz, 0.2 + i * 0.04, { rise: 0.08 });
    });

    // Dramatic low-poly stormy raincloud hovering over left page with lightning & raindrops!
    const stormCloud = makePuffyCloud(mats, 1.05, true);
    const stormFx = makeStormEffect(mats);
    stormCloud.add(stormFx.group);
    const stormA = place(stormCloud, -1.35, 2.38, 0.08, 0.28);

    // Right page: green patch + recessed turquoise pond + branching low-poly tree + distant small cloud!
    const grass = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.18, 0.04, 24), mats.moss);
    place(grass, 1.38, 0.05, 0.12, 0.12, { rise: 0.04 });
    const pond = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.76, 0.06, 24), mats.water);
    place(pond, 1.38, 0.07, 0.12, 0.16, { rise: 0.04 });
    const bobber = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 12), mats.crimson);
    const bobA = place(bobber, 1.35, 0.12, 0.12, 0.3);

    place(makeBranchingTree(mats, 1.12), 2.15, 0.08, -0.45, 0.24);
    place(makePuffyCloud(mats, 0.48, true), 2.25, 2.55, -0.65, 0.36);

    updaters.push((t, dt, energy) => {
      stormA.position.y = 2.38 + Math.sin(t * 1.4) * 0.08;
      // Playful periodic lightning flash (also flashes immediately on click!)
      const flash = Math.sin(t * 2.6) > 0.9 || energy > 0.35;
      stormFx.bolt.visible = flash;
      stormFx.drops.forEach((d) => {
        d.position.y -= d.userData.speed * dt;
        if (d.position.y < -2.1) d.position.y = d.userData.startY;
      });
      jeepA.position.y = 0.08 + energy * 0.18;
      jeep.wheels.forEach((w) => {
        w.rotation.z -= dt * (0.4 + energy * 4);
      });
      bobA.position.y = 0.12 + Math.sin(t * 3.4) * 0.035;
    });
  } else if (chapterKey === 'ch-06') {
    // HIGHWAY VIADUCT & LAYERED SANDSTONE CANYON (Ref #3 + Ref #2!)
    place(makeMountainRidge(mats, 3.2, 1.85, mats.rockDark), -1.05, 0.08, -1.05, 0.08);
    place(makeMountainRidge(mats, 3.0, 1.65, mats.rockGold), 1.05, 0.08, -0.82, 0.14);
    place(makePaperFanTree(mats, 1.18, mats.leafAutumn), -2.2, 0.08, -0.15, 0.22);
    place(makePaperFanTree(mats, 1.1, mats.leafSage), 2.25, 0.08, -0.22, 0.26);

    // Exact custom arched road ribbon so piers and moving cargo truck rest mathematically flush!
    const roadCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2.5, 0.12, 0.42),
      new THREE.Vector3(-1.15, 0.56, 0.24),
      new THREE.Vector3(0, 0.72, 0.32),
      new THREE.Vector3(1.15, 0.52, 0.22),
      new THREE.Vector3(2.5, 0.12, 0.42)
    ]);
    const segs = 44;
    const hw = 0.28;
    const dtH = 0.07;
    const pos = [];
    const idx = [];
    const pts = roadCurve.getPoints(segs);
    for (let i = 0; i <= segs; i++) {
      const p = pts[i];
      const tan = roadCurve.getTangent(i / segs);
      const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize().multiplyScalar(hw);
      pos.push(
        p.x - side.x, p.y, p.z - side.z,
        p.x + side.x, p.y, p.z + side.z,
        p.x - side.x, p.y - dtH, p.z - side.z,
        p.x + side.x, p.y - dtH, p.z + side.z
      );
      if (i < segs) {
        const b = i * 4;
        const n = b + 4;
        idx.push(b, b + 1, n, b + 1, n + 1, n);
        idx.push(b + 2, n + 2, b + 3, b + 3, n + 2, n + 3);
        idx.push(b, n, b + 2, b + 2, n, n + 2);
        idx.push(b + 1, b + 3, n + 1, b + 3, n + 3, n + 1);
      }
    }
    const rGeo = new THREE.BufferGeometry();
    rGeo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    rGeo.setIndex(idx);
    rGeo.computeVertexNormals();
    const deckMesh = new THREE.Mesh(rGeo, mats.slate);
    place(enableShadows(deckMesh), 0, 0, 0, 0.18, { rise: 0.05 });

    [
      [-1.15, 0.52, 0.24],
      [0, 0.68, 0.32],
      [1.15, 0.48, 0.22]
    ].forEach(([px, py, pz]) => {
      const pier = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, py, 10), mats.ivory);
      pier.position.set(px, py / 2, pz);
      root.add(enableShadows(pier));
    });

    const truck = makeJeepTruck(mats, 0.88, true);
    root.add(truck.group);
    addPuffyClouds([
      [-1.2, 2.85, -0.8, 0.8],
      [1.35, 2.75, -0.85, 0.72]
    ]);
    addBirds(3, 2.45);

    updaters.push((t, dt) => {
      const u = (t * 0.16) % 1;
      roadCurve.getPointAt(u, _vec);
      roadCurve.getTangentAt(u, _tan);
      truck.group.position.copy(_vec);
      truck.group.lookAt(_vec.x + _tan.x, _vec.y + _tan.y, _vec.z + _tan.z);
      truck.group.rotateY(-Math.PI / 2);
      truck.wheels.forEach((w) => {
        w.rotation.z -= dt * 5.2;
      });
    });
  } else if (chapterKey === 'ch-07') {
    // TWIN BOUTIQUE COURTYARD SHUTTLE: Two arched Oman shops + rope walkway + lush trees + shuttle van!
    const shopL = makeArchedPalace(mats, 0.72);
    place(shopL, -1.62, 0.08, -0.35, 0.12);
    const shopR = makeArchedPalace(mats, 0.72);
    place(shopR, 1.62, 0.08, -0.35, 0.18);
    place(makeRopePier(mats, 2.4, 1.05, 5, 0.12), 0, 0.04, 0.56, 0.14);
    place(makeBranchingTree(mats, 0.92), -0.45, 0.08, -0.68, 0.24);
    place(makeRoundPine(mats, 1.25), 0.52, 0.08, -0.72, 0.26);

    const van = makeJeepTruck(mats, 0.78, true);
    const vanA = place(van.group, 0, 0.2, 0.56, 0.3);
    addPuffyClouds([
      [-1.0, 2.85, -0.8, 0.8],
      [1.15, 2.75, -0.85, 0.76]
    ]);
    updaters.push((t, dt) => {
      const s = Math.sin(t * 0.92);
      vanA.position.x = s * 1.15;
      vanA.rotation.y = Math.cos(t * 0.92) >= 0 ? 0 : Math.PI;
      van.wheels.forEach((w) => {
        w.rotation.z -= dt * 4;
      });
    });
  } else if (chapterKey === 'ch-08') {
    // GPS TRACKING & RADAR STORM MAP: Layered topographic plateau + giant crimson GPS pin + expanding radar + storm cloud!
    const t1 = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.14, 1.85), mats.sand);
    place(enableShadows(t1), 0, 0.1, -0.05, 0.08, { rise: 0.05 });
    const t2 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.14, 1.28), mats.moss);
    place(enableShadows(t2), 0.15, 0.24, -0.08, 0.14, { rise: 0.05 });
    const pond = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.06, 20), mats.water);
    place(pond, -0.95, 0.2, 0.18, 0.18, { rise: 0.04 });

    const pin = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.68, 16), mats.crimson);
    stem.rotation.x = Math.PI;
    stem.position.y = 0.54;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 18), mats.crimson);
    head.position.y = 0.98;
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 14), mats.windowWarm);
    core.position.set(0, 0.98, 0.24);
    pin.add(stem, head, core);
    const pinA = place(enableShadows(pin), 0.35, 0.32, -0.08, 0.24);

    const rings = [];
    for (let i = 0; i < 3; i++) {
      const r = new THREE.Mesh(
        new THREE.RingGeometry(0.28, 0.35, 36),
        new THREE.MeshBasicMaterial({ color: 0x35e0d4, side: THREE.DoubleSide, transparent: true, opacity: 0.72 })
      );
      r.rotation.x = -Math.PI / 2;
      r.position.set(0.35, 0.33, -0.08);
      root.add(r);
      rings.push(r);
    }

    const stormCloud = makePuffyCloud(mats, 0.78, true);
    const stormFx = makeStormEffect(mats);
    stormCloud.add(stormFx.group);
    place(stormCloud, -1.35, 2.38, -0.15, 0.32);

    place(makeSignpost(mats), 1.48, 0.18, 0.52, 0.28);
    addBirds(2, 2.55);

    updaters.push((t, dt, energy) => {
      pinA.position.y = 0.32 + Math.sin(t * 2.6) * 0.08 + energy * 0.22;
      rings.forEach((r, i) => {
        const u = (t * 0.52 + i * 0.33) % 1;
        r.scale.setScalar(0.85 + u * 2.4);
        r.material.opacity = (1 - u) * 0.75;
      });
      stormFx.bolt.visible = Math.sin(t * 2.4) > 0.92 || energy > 0.35;
      stormFx.drops.forEach((d) => {
        d.position.y -= d.userData.speed * dt;
        if (d.position.y < -1.9) d.position.y = d.userData.startY;
      });
    });
  } else {
    // CHAPTER 09 — DIRECT HOMAGE TO REF #3! Golden layered canyon ridges + palace vault + turquoise basin
    // + orange/sage paper fan trees + soaring birds + levitating emerald-gold shield!
    place(makeMountainRidge(mats, 4.2, 2.35, mats.rockDark), -0.95, 0.08, -1.12, 0.06);
    place(makeMountainRidge(mats, 3.6, 2.05, mats.rockMid), 1.15, 0.08, -0.95, 0.1);
    place(makeMountainRidge(mats, 2.6, 1.55, mats.rockGold), -0.15, 0.08, -0.78, 0.14);

    // Recessed turquoise pool right in front of the golden arched palace
    const pool = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.5, 0.08, 28), mats.water);
    pool.scale.set(1.25, 1, 0.65);
    place(pool, 0, 0.06, 0.58, 0.12, { rise: 0.04 });

    place(makeArchedPalace(mats, 1.05), 0, 0.12, -0.35, 0.18);

    // Autumn-orange & sage layered paper fan trees framing both sides (Ref #3!)
    place(makePaperFanTree(mats, 1.48, mats.leafAutumn), 1.88, 0.08, 0.18, 0.24);
    place(makePaperFanTree(mats, 1.25, mats.leafGold), -1.85, 0.08, 0.12, 0.26);
    place(makePaperFanTree(mats, 1.0, mats.leafSage), 1.45, 0.08, 0.62, 0.3);

    // Levitating brass & emerald shield emblem crowning the sanctuary
    const shield = new THREE.Group();
    const sShape = new THREE.Shape();
    sShape.moveTo(0, -0.46);
    sShape.bezierCurveTo(0.36, -0.26, 0.44, 0.1, 0.4, 0.38);
    sShape.lineTo(0, 0.5);
    sShape.lineTo(-0.4, 0.38);
    sShape.bezierCurveTo(-0.44, 0.1, -0.36, -0.26, 0, -0.46);
    const sGeo = new THREE.ExtrudeGeometry(sShape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 2 });
    sGeo.translate(0, 0, -0.05);
    shield.add(new THREE.Mesh(sGeo, mats.brass));
    const inner = new THREE.Mesh(sGeo, mats.teal);
    inner.scale.set(0.8, 0.8, 1.18);
    shield.add(inner);
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mats.windowWarm);
    gem.position.set(0, 0.04, 0.09);
    shield.add(gem);
    const shieldA = place(enableShadows(shield), 0, 1.42, 0.42, 0.32);

    addBirds(4, 2.55);

    updaters.push((t, _dt, energy) => {
      shieldA.position.y = 1.42 + Math.sin(t * 2.0) * 0.1 + energy * 0.22;
      shield.rotation.y = Math.sin(t * 0.85) * 0.38;
      gem.rotation.y = t * 1.6;
    });
  }

  // Update staggered GSAP-like elastic/back pop-out animation every frame
  function updatePop(elapsed, isOpen, dt, energy = 0, t = 0) {
    for (const a of actors) {
      const { delay, dur, elastic, baseY, rise, baseScale } = a.userData;
      if (isOpen) {
        const local = clamp01((elapsed - delay) / dur);
        const s = popScale(local, elastic);
        a.scale.set(s.sx * baseScale, s.sy * baseScale, s.sz * baseScale);
        if (local < 1) {
          a.position.y = baseY - (1 - Math.min(1, s.sy)) * rise;
        }
      } else {
        // Quick playful tuck when closing or turning pages
        const k = Math.max(0.001, a.scale.x * Math.exp(-dt * 12));
        a.scale.setScalar(k);
      }
    }
    for (const fn of updaters) fn(t, dt, energy);
  }

  return {
    root,
    updatePop,
    dispose() {
      root.traverse((c) => {
        if (c.isMesh) {
          c.geometry?.dispose();
          if (c.material && !Object.values(mats).includes(c.material)) {
            c.material.dispose?.();
          }
        }
      });
    }
  };
}
