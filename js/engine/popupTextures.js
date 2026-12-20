// High-Craft Procedural Canvas2D Textures for the 3D Storybook Pop-Up Book
// Zero external URLs — SRGBColorSpace + anisotropic filtering for razor-sharp rendering
import * as THREE from '../vendor/three/three.module.js';

export const THEME_VISUALS = {
  // Ref #1 Inspired: Vibrant Sky-Blue Pixar/Blender Miniature Storybook Studio
  encyclopedia: {
    skyTop: '#2c7ec1',
    skyMid: '#4c9dd6',
    skyBottom: '#78bae8',
    backdropGlow: '#9fd4f5',
    desk: '#3588c9',
    fog: '#5ca9de',
    pageTop: '#31b8e8',
    pageAlt: '#1fa2d4',
    pageEdge: '#d8eef7',
    pageLine: 'rgba(13, 88, 128, 0.25)',
    ink: '#ffffff',
    inkSoft: 'rgba(255, 255, 255, 0.72)',
    accent: '#ffffff',
    accent2: '#ffcb47',
    coverColor: '#d92f3b',
    coverRim: '#f2c14e',
    ribbon: '#f5b942',
    cloudColor: '#f8fbff',
    cloudFlat: false,
    moteColor: '#fff6c9',
    keyColor: '#fff5df',
    keyIntensity: 2.35,
    rimColor: '#9be2ff',
    rimIntensity: 0.95,
    hemiSky: '#c7ecff',
    hemiGround: '#24587e',
    hemiIntensity: 1.05,
    exposure: 1.06,
    showTextOnPage: true,
    darkStudio: false
  },
  // Ref #3 Inspired: Dramatic Golden-Lit Luxury Paper-Cut Canyon & Palace Diorama
  vintage: {
    skyTop: '#07080c',
    skyMid: '#121319',
    skyBottom: '#1c1916',
    backdropGlow: '#3c2a1b',
    desk: '#151418',
    fog: '#141214',
    pageTop: '#efe1c2',
    pageAlt: '#ddc89e',
    pageEdge: '#cbb286',
    pageLine: 'rgba(92, 62, 26, 0.28)',
    ink: '#2d1e10',
    inkSoft: 'rgba(65, 43, 20, 0.56)',
    accent: '#9b5a19',
    accent2: '#d9a441',
    coverColor: '#5c1d1c',
    coverRim: '#d9a441',
    ribbon: '#8f1f1b',
    cloudColor: '#d8c5a2',
    cloudFlat: true,
    moteColor: '#ffd470',
    keyColor: '#ffcb74',
    keyIntensity: 3.15,
    rimColor: '#6da5c9',
    rimIntensity: 0.58,
    hemiSky: '#6a523a',
    hemiGround: '#1a1109',
    hemiIntensity: 0.52,
    exposure: 1.08,
    showTextOnPage: false,
    darkStudio: true
  },
  // Ref #2 Inspired: Crisp Warm Alabaster Editorial Low-Poly Storytelling Book
  cream: {
    skyTop: '#cfbfb0',
    skyMid: '#ddcfc1',
    skyBottom: '#e8ddd0',
    backdropGlow: '#f6efe5',
    desk: '#d6c6b5',
    fog: '#ddd0c2',
    pageTop: '#faf6ef',
    pageAlt: '#ede5d7',
    pageEdge: '#dcd2c2',
    pageLine: 'rgba(85, 72, 58, 0.22)',
    ink: '#2f2923',
    inkSoft: 'rgba(47, 41, 35, 0.52)',
    accent: '#237991',
    accent2: '#d97a29',
    coverColor: '#b92c37',
    coverRim: '#e0b052',
    ribbon: '#2c9fd1',
    cloudColor: '#edf2f5',
    cloudFlat: true,
    moteColor: '#f5b942',
    keyColor: '#fff5e2',
    keyIntensity: 2.25,
    rimColor: '#c3e2ef',
    rimIntensity: 0.72,
    hemiSky: '#fff6eb',
    hemiGround: '#827160',
    hemiIntensity: 0.98,
    exposure: 1.02,
    showTextOnPage: true,
    darkStudio: false
  },
  // Moonlit Harbor Midnight Diorama
  dark: {
    skyTop: '#0a1426',
    skyMid: '#12223d',
    skyBottom: '#1c3254',
    backdropGlow: '#294872',
    desk: '#0d182b',
    fog: '#12223d',
    pageTop: '#243a59',
    pageAlt: '#1a2c47',
    pageEdge: '#324b6b',
    pageLine: 'rgba(180, 215, 250, 0.2)',
    ink: '#eaf3fc',
    inkSoft: 'rgba(220, 236, 252, 0.6)',
    accent: '#4fd1c5',
    accent2: '#ffd166',
    coverColor: '#0f2d3e',
    coverRim: '#64d2c7',
    ribbon: '#f59e0b',
    cloudColor: '#8ba8c9',
    cloudFlat: false,
    moteColor: '#7be3d9',
    keyColor: '#dcebff',
    keyIntensity: 2.1,
    rimColor: '#4fd1c5',
    rimIntensity: 0.88,
    hemiSky: '#446894',
    hemiGround: '#0a1220',
    hemiIntensity: 0.72,
    exposure: 1.1,
    showTextOnPage: true,
    darkStudio: true
  },
  // #5 Sakura: Japanese Washi Stationery & Morning Blossom Studio
  sakura: {
    skyTop: '#eab8c6',
    skyMid: '#f2cdd6',
    skyBottom: '#f8e4ea',
    backdropGlow: '#fff0f4',
    desk: '#e6bcc7',
    fog: '#f0cad3',
    pageTop: '#fef7f9',
    pageAlt: '#f4e3e8',
    pageEdge: '#f0dce2',
    pageLine: 'rgba(158, 56, 88, 0.22)',
    ink: '#3a1d28',
    inkSoft: 'rgba(74, 38, 52, 0.56)',
    accent: '#b02e56',
    accent2: '#d4899e',
    coverColor: '#7a2240',
    coverRim: '#ecc1a1',
    ribbon: '#d4899e',
    cloudColor: '#fff5f7',
    cloudFlat: false,
    moteColor: '#ffd6e2',
    keyColor: '#fff3f0',
    keyIntensity: 2.35,
    rimColor: '#ffc4d4',
    rimIntensity: 0.9,
    hemiSky: '#ffeef3',
    hemiGround: '#a87082',
    hemiIntensity: 1.05,
    exposure: 1.04,
    showTextOnPage: true,
    darkStudio: false
  },
  // #6 Botanical: Sunlit Greenhouse Mist & Heritage Emerald Folio
  emerald: {
    skyTop: '#a8cbb2',
    skyMid: '#c4dccb',
    skyBottom: '#e0ede2',
    backdropGlow: '#f0f7f1',
    desk: '#a9cbb3',
    fog: '#c4dccb',
    pageTop: '#f5faf5',
    pageAlt: '#e4efe5',
    pageEdge: '#d7e3d5',
    pageLine: 'rgba(25, 92, 62, 0.22)',
    ink: '#172b20',
    inkSoft: 'rgba(23, 43, 32, 0.56)',
    accent: '#196846',
    accent2: '#c4963a',
    coverColor: '#164430',
    coverRim: '#d9b560',
    ribbon: '#b5842a',
    cloudColor: '#f3f9f3',
    cloudFlat: false,
    moteColor: '#f4e3a8',
    keyColor: '#fff7e5',
    keyIntensity: 2.3,
    rimColor: '#b7e5c5',
    rimIntensity: 0.85,
    hemiSky: '#e8f5eb',
    hemiGround: '#436950',
    hemiIntensity: 1.02,
    exposure: 1.03,
    showTextOnPage: true,
    darkStudio: false
  },
  // #7 Obsidian: Architectural OLED Gallery Spotlight & Brushed Gold
  obsidian: {
    skyTop: '#060607',
    skyMid: '#0e0e11',
    skyBottom: '#18181d',
    backdropGlow: '#31291e',
    desk: '#111114',
    fog: '#101013',
    pageTop: '#1d1d22',
    pageAlt: '#141418',
    pageEdge: '#2e2d33',
    pageLine: 'rgba(220, 168, 87, 0.26)',
    ink: '#efeee9',
    inkSoft: 'rgba(230, 224, 210, 0.6)',
    accent: '#dca857',
    accent2: '#e8bf74',
    coverColor: '#1e1d21',
    coverRim: '#dca857',
    ribbon: '#dca857',
    cloudColor: '#5c5b63',
    cloudFlat: true,
    moteColor: '#f0ca82',
    keyColor: '#ffecd0',
    keyIntensity: 2.85,
    rimColor: '#c9d4e0',
    rimIntensity: 0.78,
    hemiSky: '#4a4640',
    hemiGround: '#0a0a0c',
    hemiIntensity: 0.56,
    exposure: 1.1,
    showTextOnPage: true,
    darkStudio: true
  },
  // #8 Glacier: Scandinavian Winter Skylight & Arctic Linen Book
  nordic: {
    skyTop: '#93b9dc',
    skyMid: '#b8d2ea',
    skyBottom: '#dce9f5',
    backdropGlow: '#f2f7fc',
    desk: '#a9c7e2',
    fog: '#bfd6ea',
    pageTop: '#f8fbff',
    pageAlt: '#e4edf7',
    pageEdge: '#d8e4f0',
    pageLine: 'rgba(28, 91, 166, 0.22)',
    ink: '#132438',
    inkSoft: 'rgba(19, 36, 56, 0.54)',
    accent: '#1c5ba6',
    accent2: '#14849a',
    coverColor: '#1d456b',
    coverRim: '#c9dcf0',
    ribbon: '#3888cc',
    cloudColor: '#ffffff',
    cloudFlat: false,
    moteColor: '#e4f2ff',
    keyColor: '#f4f9ff',
    keyIntensity: 2.38,
    rimColor: '#a6d4ff',
    rimIntensity: 0.96,
    hemiSky: '#e8f3ff',
    hemiGround: '#4a6b8c',
    hemiIntensity: 1.06,
    exposure: 1.05,
    showTextOnPage: true,
    darkStudio: false
  },
  // #9 Aurora: Twilight Polar Sky & Soft Mint-Iris Glow
  aurora: {
    skyTop: '#090d21',
    skyMid: '#131d40',
    skyBottom: '#1c3556',
    backdropGlow: '#205d67',
    desk: '#0d142c',
    fog: '#142042',
    pageTop: '#1f2747',
    pageAlt: '#151b35',
    pageEdge: '#2e3a61',
    pageLine: 'rgba(75, 227, 193, 0.24)',
    ink: '#eef2ff',
    inkSoft: 'rgba(210, 225, 255, 0.62)',
    accent: '#4be3c1',
    accent2: '#a594f9',
    coverColor: '#25265c',
    coverRim: '#62e7c9',
    ribbon: '#4be3c1',
    cloudColor: '#768db8',
    cloudFlat: false,
    moteColor: '#7cf2d8',
    keyColor: '#dfe9ff',
    keyIntensity: 2.15,
    rimColor: '#4be3c1',
    rimIntensity: 1.02,
    hemiSky: '#3b578f',
    hemiGround: '#0d132b',
    hemiIntensity: 0.74,
    exposure: 1.12,
    showTextOnPage: true,
    darkStudio: true
  },
  // #10 Oasis: Arabian Desert Golden Hour & Muscat Terracotta
  sunset: {
    skyTop: '#cc8962',
    skyMid: '#e6b28c',
    skyBottom: '#f6d8bc',
    backdropGlow: '#ffe9cf',
    desk: '#d99e77',
    fog: '#e6b894',
    pageTop: '#fdf7ef',
    pageAlt: '#f2e4d3',
    pageEdge: '#e6d3be',
    pageLine: 'rgba(181, 71, 28, 0.22)',
    ink: '#301c11',
    inkSoft: 'rgba(64, 36, 22, 0.56)',
    accent: '#b5471c',
    accent2: '#1e5c7a',
    coverColor: '#8f381b',
    coverRim: '#f0c574',
    ribbon: '#1e5c7a',
    cloudColor: '#fff2e4',
    cloudFlat: false,
    moteColor: '#ffe09a',
    keyColor: '#ffdfb0',
    keyIntensity: 2.65,
    rimColor: '#ffbe82',
    rimIntensity: 0.92,
    hemiSky: '#ffe8d2',
    hemiGround: '#825034',
    hemiIntensity: 0.98,
    exposure: 1.05,
    showTextOnPage: true,
    darkStudio: false
  }
};

function configureTex(canvas, isColor = true, maxAniso = 4) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.anisotropy = maxAniso;
  tex.needsUpdate = true;
  return tex;
}

// Seamless radial gradient studio backdrop texture (gives real Pixar studio depth!)
export function createBackdropTexture(themeId) {
  const p = THEME_VISUALS[themeId] || THEME_VISUALS.encyclopedia;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');

  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, p.skyTop);
  g.addColorStop(0.56, p.skyMid);
  g.addColorStop(1, p.skyBottom);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  // Luminous soft studio cyclorama halo behind the open book
  const rg = ctx.createRadialGradient(256, 260, 24, 256, 260, 265);
  rg.addColorStop(0, p.backdropGlow);
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = p.darkStudio ? 0.58 : 0.45;
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, 512, 512);
  ctx.globalAlpha = 1;

  return configureTex(c, true, 1);
}

// Soft radial glow sprite for dust motes, lightning flares, and lantern halos
export function createGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,244,200,0.85)');
  g.addColorStop(0.62, 'rgba(255,214,120,0.22)');
  g.addColorStop(1, 'rgba(255,200,90,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return configureTex(c, true, 1);
}

// Soft oval contact shadow beneath the floating book
export function createContactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.save();
  ctx.scale(2, 1);
  const g = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
  g.addColorStop(0, 'rgba(10, 18, 28, 0.56)');
  g.addColorStop(0.48, 'rgba(10, 18, 28, 0.24)');
  g.addColorStop(0.8, 'rgba(10, 18, 28, 0.06)');
  g.addColorStop(1, 'rgba(10, 18, 28, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 256, 256);
  ctx.restore();
  return configureTex(c, true, 1);
}

// Horizontal fanned-paper lines texture for thick book page stack edges
export function createPageEdgeTexture(themeId) {
  const p = THEME_VISUALS[themeId] || THEME_VISUALS.encyclopedia;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext('2d');
  ctx.fillStyle = p.pageEdge;
  ctx.fillRect(0, 0, 256, 128);

  for (let y = 0; y < 128; y += 3) {
    ctx.fillStyle = y % 6 === 0 ? p.pageLine : 'rgba(255,255,255,0.22)';
    ctx.fillRect(0, y, 256, 1.4);
  }
  const tex = configureTex(c, true, 4);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  return tex;
}

// Warm matte wooden plank texture for harbor decks, cabins & bridges (Ref #1!)
export function createWoodTexture(baseHex = '#7c4e2d', grainHex = '#59341b') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = grainHex;
  ctx.lineWidth = 3;
  for (let y = 0; y < 256; y += 28) {
    ctx.fillStyle = y % 56 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.07)';
    ctx.fillRect(0, y, 256, 28);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 0.22;
  for (let i = 0; i < 65; i++) {
    const yy = (i * 19) % 256;
    ctx.beginPath();
    ctx.moveTo(0, yy);
    ctx.bezierCurveTo(80, yy + 3, 180, yy - 3, 256, yy);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const tex = configureTex(c, true, 4);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Sparkling stylized turquoise water texture with soft wave caustics (Ref #1 & #3!)
export function createWaterTexture(topHex = '#20b9dc', deepHex = '#1089b5') {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, topHex);
  g.addColorStop(1, deepHex);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(255,255,255,0.34)';
  ctx.lineWidth = 3;
  for (let y = 26; y < 512; y += 38) {
    ctx.beginPath();
    for (let x = 0; x <= 512; x += 20) {
      const wave = Math.sin((x / 512) * Math.PI * 4 + y * 0.08) * 7;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  const tex = configureTex(c, true, 4);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

// Subtle cotton/clay bump texture so curved pages & cardstock catch soft studio light
export function createPaperBumpTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);
  let seed = 7331;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 3600; i++) {
    const v = Math.floor(114 + rand() * 30);
    ctx.fillStyle = `rgb(${v},${v},${v})`;
    ctx.globalAlpha = 0.2;
    ctx.fillRect(rand() * 256, rand() * 256, 1 + rand() * 3, 1);
  }
  ctx.globalAlpha = 1;
  const tex = configureTex(c, false, 2);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

// Open curved book page texture with crisp printed typography near the bottom edge (Ref #2!)
export function createSpreadPageTexture(themeId, side, title = '', subtitle = '', pageNum = '', maxAniso = 4) {
  const p = THEME_VISUALS[themeId] || THEME_VISUALS.encyclopedia;
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 640;
  const ctx = c.getContext('2d');

  // Rich soft center-gutter shading gradient
  const grad = ctx.createLinearGradient(side === 'left' ? 512 : 0, 0, side === 'left' ? 0 : 512, 0);
  grad.addColorStop(0, p.pageAlt);
  grad.addColorStop(0.16, p.pageTop);
  grad.addColorStop(0.94, p.pageTop);
  grad.addColorStop(1, p.pageAlt);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 640);

  // Subtle decorative gilded/ink inner frame
  const isGilded = themeId === 'vintage' || themeId === 'obsidian';
  ctx.strokeStyle = isGilded ? 'rgba(220,168,87,0.48)' : p.pageLine;
  ctx.lineWidth = isGilded ? 2.5 : 1.5;
  ctx.strokeRect(22, 22, 468, 596);

  // Delicate compass or ripple watermark in center margin
  ctx.save();
  ctx.globalAlpha = themeId === 'encyclopedia' ? 0.14 : 0.1;
  ctx.strokeStyle = p.ink;
  ctx.lineWidth = 2;
  const cx = side === 'left' ? 110 : 402;
  ctx.beginPath();
  ctx.arc(cx, 540, 26, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Printed storybook caption right along the front margin of the open 3D book!
  if (p.showTextOnPage) {
    ctx.textAlign = 'center';
    if (side === 'left' && title) {
      ctx.fillStyle = p.ink;
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText(title.slice(0, 22), 256, 548);
      if (subtitle) {
        ctx.fillStyle = p.inkSoft;
        ctx.font = '600 18px sans-serif';
        ctx.fillText(subtitle.slice(0, 28), 256, 582);
      }
    } else if (side === 'right') {
      ctx.fillStyle = p.inkSoft;
      ctx.font = 'italic 600 20px sans-serif';
      ctx.fillText(subtitle || 'Interactive 3D Pop-Up World', 256, 558);
      if (pageNum) {
        ctx.fillStyle = p.accent2;
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText(`✦  ${pageNum}  ✦`, 256, 592);
      }
    }
  } else if (pageNum) {
    ctx.textAlign = side === 'left' ? 'left' : 'right';
    ctx.fillStyle = 'rgba(138, 92, 34, 0.72)';
    ctx.font = 'bold 22px serif';
    ctx.fillText(pageNum, side === 'left' ? 42 : 470, 596);
  }

  // Subtle corner flourish when vintage or obsidian
  if (themeId === 'vintage' || themeId === 'obsidian') {
    ctx.strokeStyle = themeId === 'obsidian' ? 'rgba(220,168,87,0.42)' : 'rgba(217,164,65,0.5)';
    ctx.lineWidth = 1.6;
    ctx.strokeRect(30, 30, 452, 580);
  }

  return configureTex(c, true, maxAniso);
}

let cachedPdfCoverImg = null;
let cachedPdfCoverPromise = null;

function getPdfCoverImage() {
  if (cachedPdfCoverImg && cachedPdfCoverImg.complete && cachedPdfCoverImg.naturalWidth > 0) {
    return Promise.resolve(cachedPdfCoverImg);
  }
  if (!cachedPdfCoverPromise) {
    cachedPdfCoverPromise = new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        cachedPdfCoverImg = img;
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = './assets/images/cover-pdf.png';
    });
  }
  return cachedPdfCoverPromise;
}

function drawPdfCoverOnCanvas(ctx, img) {
  ctx.save();
  ctx.fillStyle = '#05111d';
  ctx.fillRect(0, 0, 768, 1024);

  // Center-crop to preserve exact typography aspect ratio without stretching
  const scale = Math.max(768 / img.naturalWidth, 1024 / img.naturalHeight);
  const drawW = img.naturalWidth * scale;
  const drawH = img.naturalHeight * scale;
  const dx = (768 - drawW) / 2;
  const dy = (1024 - drawH) / 2;
  ctx.drawImage(img, dx, dy, drawW, drawH);

  // Subtle physical hardcover spine hinge crease along left edge
  const sg = ctx.createLinearGradient(0, 0, 56, 0);
  sg.addColorStop(0, 'rgba(0,0,0,0.48)');
  sg.addColorStop(0.55, 'rgba(0,0,0,0.12)');
  sg.addColorStop(0.75, 'rgba(255,240,200,0.12)');
  sg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, 56, 1024);
  ctx.restore();
}

// Exact PDF book cover artwork mapped cleanly onto the 3D hardcover face
export function createBookCoverTexture(themeId, title, kicker, maxAniso = 4, ctaText = '✦  Click to Open 3D Book  ✦') {
  void themeId;
  void title;
  void kicker;
  void ctaText;
  const c = document.createElement('canvas');
  c.width = 768;
  c.height = 1024;
  const ctx = c.getContext('2d');

  // Crisp midnight fallback matching PDF cover palette while image decodes
  const g = ctx.createLinearGradient(0, 0, 0, 1024);
  g.addColorStop(0, '#071422');
  g.addColorStop(1, '#030a12');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 768, 1024);

  const tex = configureTex(c, true, maxAniso);

  if (cachedPdfCoverImg && cachedPdfCoverImg.complete && cachedPdfCoverImg.naturalWidth > 0) {
    drawPdfCoverOnCanvas(ctx, cachedPdfCoverImg);
    tex.needsUpdate = true;
  } else {
    getPdfCoverImage().then((img) => {
      if (!img) return;
      drawPdfCoverOnCanvas(ctx, img);
      tex.needsUpdate = true;
    });
  }

  return tex;
}

// Crisp architectural facade texture (windows, wooden slats, shutters, stone arches)
export function createFacadeTexture(variant = 'palace', baseHex = '#d8b482', accentHex = '#4a301a') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  if (variant === 'palace') {
    for (let x = 22; x < 236; x += 58) {
      ctx.fillStyle = accentHex;
      ctx.beginPath();
      ctx.arc(x + 18, 124, 18, Math.PI, 0);
      ctx.lineTo(x + 36, 212);
      ctx.lineTo(x, 212);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffdfa0';
      ctx.globalAlpha = 0.65;
      ctx.fillRect(x + 8, 134, 20, 62);
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = '#f2dfb8';
    ctx.fillRect(0, 40, 256, 12);
    ctx.fillRect(0, 212, 256, 16);
  } else if (variant === 'warehouse') {
    ctx.strokeStyle = 'rgba(0,0,0,0.14)';
    ctx.lineWidth = 3;
    for (let x = 14; x < 256; x += 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 256);
      ctx.stroke();
    }
    ctx.fillStyle = accentHex;
    ctx.fillRect(50, 96, 156, 160);
    ctx.strokeStyle = '#efe5d0';
    ctx.lineWidth = 4;
    for (let y = 114; y < 248; y += 22) {
      ctx.beginPath();
      ctx.moveTo(58, y);
      ctx.lineTo(198, y);
      ctx.stroke();
    }
  } else if (variant === 'lighthouse') {
    ctx.fillStyle = '#cf3730';
    for (let y = 26; y < 256; y += 68) {
      ctx.fillRect(0, y, 256, 30);
    }
  }

  return configureTex(c, true, 4);
}
