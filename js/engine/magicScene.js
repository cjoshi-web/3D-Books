// Local standalone Three.js module — ZERO external CDN dependencies!
import * as THREE from '../vendor/three/three.module.js';

const THEME_PALETTES = {
  encyclopedia: {
    fog: 0xdeeeed,
    particle: 0xf59e0b,
    particleAlt: 0x0f766e,
    ringColor: 0xd4a03c,
    ringOpacity: 0.42,
    keyColor: 0xfff5dc,
    fillColor: 0x38bdf8,
    gemColor: 0x0d9488
  },
  vintage: {
    fog: 0x26170e,
    particle: 0xfbbf24,
    particleAlt: 0xd97706,
    ringColor: 0xd6ad60,
    ringOpacity: 0.62,
    keyColor: 0xffd58a,
    fillColor: 0x92400e,
    gemColor: 0xf59e0b
  },
  cream: {
    fog: 0xe6dac5,
    particle: 0xb47b2b,
    particleAlt: 0x1e4d45,
    ringColor: 0x9e7130,
    ringOpacity: 0.36,
    keyColor: 0xfff3d6,
    fillColor: 0xb6956a,
    gemColor: 0x1e4d45
  },
  dark: {
    fog: 0x0e1620,
    particle: 0x38bdf8,
    particleAlt: 0xfbbf24,
    ringColor: 0x38bdf8,
    ringOpacity: 0.46,
    keyColor: 0xe0f2fe,
    fillColor: 0x14b8a6,
    gemColor: 0x2dd4bf
  }
};

function createSoftGlowTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 64;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(32, 32, 1, 32, 32, 30);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.28, 'rgba(255,246,214,0.88)');
  g.addColorStop(0.65, 'rgba(255,215,120,0.22)');
  g.addColorStop(1, 'rgba(255,200,80,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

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

export function createMagicScene(hostEl) {
  if (!hostEl || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return { setTheme: () => {}, setOpenMode: () => {}, burst: () => {}, dispose: () => {} };
  }

  let renderer;
  try {
    const isSoftwareGl = detectSoftwareGl();
    renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setClearColor(0x000000, 0);
    hostEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(THEME_PALETTES.encyclopedia.fog, 0.04);

    const camera = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0.15, 11.5);

    // Warm key + cool/tinted hemisphere lighting rig
    const hemi = new THREE.HemisphereLight(0xfff8e7, 0x1e293b, 0.85);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(THEME_PALETTES.encyclopedia.keyColor, 1.55);
    keyLight.position.set(5, 6, 8);
    scene.add(keyLight);
    const fillLight = new THREE.DirectionalLight(THEME_PALETTES.encyclopedia.fillColor, 0.75);
    fillLight.position.set(-6, -3, 5);
    scene.add(fillLight);

    // Composite Enchanted Astrolabe Rings behind the book (4+ sculpted metallic parts)
    const astrolabe = new THREE.Group();
    astrolabe.position.set(0, 0.1, -2.5);
    scene.add(astrolabe);

    const ringMat = new THREE.MeshStandardMaterial({
      color: THEME_PALETTES.encyclopedia.ringColor,
      metalness: 0.82,
      roughness: 0.24,
      transparent: true,
      opacity: THEME_PALETTES.encyclopedia.ringOpacity,
      emissive: THEME_PALETTES.encyclopedia.ringColor,
      emissiveIntensity: 0.18
    });

    const outerRing = new THREE.Mesh(new THREE.TorusGeometry(4.35, 0.032, 14, 96), ringMat);
    astrolabe.add(outerRing);

    const midRing = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.022, 12, 84), ringMat.clone());
    midRing.rotation.set(0.65, 0.35, 0);
    astrolabe.add(midRing);

    const innerRing = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.018, 12, 72), ringMat.clone());
    innerRing.rotation.set(-0.55, 0.8, 0.3);
    astrolabe.add(innerRing);

    // Orbiting sculpted compass gems (octahedrons) around outer ring
    const gemGeo = new THREE.OctahedronGeometry(0.14, 0);
    const gemMat = new THREE.MeshStandardMaterial({
      color: THEME_PALETTES.encyclopedia.gemColor,
      metalness: 0.35,
      roughness: 0.18,
      emissive: THEME_PALETTES.encyclopedia.gemColor,
      emissiveIntensity: 0.45
    });
    const gems = [];
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      const gem = new THREE.Mesh(gemGeo, gemMat);
      gem.position.set(Math.cos(angle) * 4.35, Math.sin(angle) * 4.35, 0);
      gem.scale.setScalar(i % 2 === 0 ? 1.15 : 0.72);
      outerRing.add(gem);
      gems.push(gem);
    }

    // Floating enchanted ambient dust/fireflies
    const glowTex = createSoftGlowTexture();
    const ambientCount = 190;
    const ambPositions = new Float32Array(ambientCount * 3);
    const ambSpeeds = new Float32Array(ambientCount);
    const ambPhases = new Float32Array(ambientCount);
    for (let i = 0; i < ambientCount; i++) {
      ambPositions[i * 3] = (Math.random() - 0.5) * 20;
      ambPositions[i * 3 + 1] = (Math.random() - 0.5) * 12;
      ambPositions[i * 3 + 2] = -6 + Math.random() * 10;
      ambSpeeds[i] = 0.16 + Math.random() * 0.38;
      ambPhases[i] = Math.random() * Math.PI * 2;
    }
    const ambGeo = new THREE.BufferGeometry();
    ambGeo.setAttribute('position', new THREE.BufferAttribute(ambPositions, 3));
    const ambMat = new THREE.PointsMaterial({
      map: glowTex,
      color: THEME_PALETTES.encyclopedia.particle,
      size: 0.28,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const ambientPoints = new THREE.Points(ambGeo, ambMat);
    scene.add(ambientPoints);

    // Burst particle fountain (triggered on book open / page flip / quiz win)
    const burstCount = 90;
    const burstPos = new Float32Array(burstCount * 3);
    const burstVel = new Float32Array(burstCount * 3);
    const burstLife = new Float32Array(burstCount);
    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute('position', new THREE.BufferAttribute(burstPos, 3));
    const burstMat = new THREE.PointsMaterial({
      map: glowTex,
      color: 0xffe49e,
      size: 0.42,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const burstPoints = new THREE.Points(burstGeo, burstMat);
    scene.add(burstPoints);

    // Reusable scalars (zero GC inside tick)
    let targetMouseX = 0;
    let targetMouseY = 0;
    let curMouseX = 0;
    let curMouseY = 0;
    let isOpenBook = false;
    let targetScale = 1.0;
    let targetZ = -2.2;
    let curScale = 1.0;
    let burstAlpha = 0;

    const targetFogColor = new THREE.Color(THEME_PALETTES.encyclopedia.fog);
    const targetParticleColor = new THREE.Color(THEME_PALETTES.encyclopedia.particle);
    const targetRingColor = new THREE.Color(THEME_PALETTES.encyclopedia.ringColor);
    const targetGemColor = new THREE.Color(THEME_PALETTES.encyclopedia.gemColor);
    let targetRingOpacity = THEME_PALETTES.encyclopedia.ringOpacity;

    const onPointerMove = (e) => {
      targetMouseX = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      targetMouseY = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const onResize = () => {
      camera.aspect = window.innerWidth / Math.max(1, window.innerHeight);
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', onResize);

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
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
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

      // Smooth pointer parallax damping
      curMouseX = THREE.MathUtils.damp(curMouseX, targetMouseX, 3.2, dt);
      curMouseY = THREE.MathUtils.damp(curMouseY, targetMouseY, 3.2, dt);

      astrolabe.rotation.y = curMouseX * 0.28 + t * 0.06;
      astrolabe.rotation.x = curMouseY * 0.2 + Math.sin(t * 0.35) * 0.08;
      curScale = THREE.MathUtils.damp(curScale, targetScale, 3.5, dt);
      astrolabe.scale.setScalar(curScale);
      astrolabe.position.z = THREE.MathUtils.damp(astrolabe.position.z, targetZ, 3.2, dt);

      outerRing.rotation.z = t * 0.14;
      midRing.rotation.y = -t * 0.22;
      innerRing.rotation.x = t * 0.28;
      for (let i = 0; i < gems.length; i++) {
        gems[i].rotation.x += dt * 0.9;
        gems[i].rotation.y += dt * 1.1;
      }

      // Smooth color morphing for active theme
      scene.fog.color.lerp(targetFogColor, Math.min(1, dt * 4));
      ambMat.color.lerp(targetParticleColor, Math.min(1, dt * 4));
      ringMat.color.lerp(targetRingColor, Math.min(1, dt * 4));
      ringMat.emissive.lerp(targetRingColor, Math.min(1, dt * 4));
      ringMat.opacity = THREE.MathUtils.damp(ringMat.opacity, isOpenBook ? targetRingOpacity * 0.45 : targetRingOpacity, 4, dt);
      midRing.material.color.copy(ringMat.color);
      midRing.material.opacity = ringMat.opacity * 0.85;
      innerRing.material.color.copy(ringMat.color);
      innerRing.material.opacity = ringMat.opacity * 0.72;
      gemMat.color.lerp(targetGemColor, Math.min(1, dt * 4));
      gemMat.emissive.lerp(targetGemColor, Math.min(1, dt * 4));

      // Gentle upward drifting ambient dust
      const posAttr = ambGeo.attributes.position;
      const arr = posAttr.array;
      for (let i = 0; i < ambientCount; i++) {
        const i3 = i * 3;
        arr[i3 + 1] += ambSpeeds[i] * dt;
        arr[i3] += Math.sin(t * 0.8 + ambPhases[i]) * 0.12 * dt;
        if (arr[i3 + 1] > 6.5) arr[i3 + 1] = -6.5;
      }
      posAttr.needsUpdate = true;

      // Update burst particles if active
      if (burstAlpha > 0.01) {
        burstAlpha = Math.max(0, burstAlpha - dt * 0.92);
        burstMat.opacity = burstAlpha;
        const bAttr = burstGeo.attributes.position;
        const ba = bAttr.array;
        for (let i = 0; i < burstCount; i++) {
          const i3 = i * 3;
          ba[i3] += burstVel[i3] * dt;
          ba[i3 + 1] += burstVel[i3 + 1] * dt;
          ba[i3 + 2] += burstVel[i3 + 2] * dt;
          burstVel[i3 + 1] += 1.2 * dt; // upward magic float
          burstVel[i3] *= 0.975;
          burstVel[i3 + 2] *= 0.975;
        }
        bAttr.needsUpdate = true;
      } else if (burstMat.opacity !== 0) {
        burstMat.opacity = 0;
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    function setTheme(themeId) {
      const p = THEME_PALETTES[themeId] || THEME_PALETTES.encyclopedia;
      targetFogColor.setHex(p.fog);
      targetParticleColor.setHex(p.particle);
      targetRingColor.setHex(p.ringColor);
      targetGemColor.setHex(p.gemColor);
      targetRingOpacity = p.ringOpacity;
      keyLight.color.setHex(p.keyColor);
      fillLight.color.setHex(p.fillColor);
      burstMat.color.setHex(p.particle);
    }

    function setOpenMode(open) {
      isOpenBook = Boolean(open);
      targetScale = open ? 1.55 : 1.04;
      targetZ = open ? -5.6 : -1.8;
    }

    function burst(strength = 1.0) {
      const bAttr = burstGeo.attributes.position;
      const ba = bAttr.array;
      for (let i = 0; i < burstCount; i++) {
        const i3 = i * 3;
        const theta = Math.random() * Math.PI * 2;
        const phi = (Math.random() - 0.5) * Math.PI;
        const spd = (2.4 + Math.random() * 5.2) * strength;
        ba[i3] = (Math.random() - 0.5) * 0.8;
        ba[i3 + 1] = (Math.random() - 0.5) * 0.6;
        ba[i3 + 2] = 0.8;
        burstVel[i3] = Math.cos(theta) * Math.cos(phi) * spd;
        burstVel[i3 + 1] = Math.sin(phi) * spd * 0.85 + 0.6;
        burstVel[i3 + 2] = Math.sin(theta) * spd * 0.55 + 1.2;
        burstLife[i] = 1;
      }
      bAttr.needsUpdate = true;
      burstAlpha = 1.0;
    }

    function dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', onResize);
      ambGeo.dispose();
      ambMat.dispose();
      burstGeo.dispose();
      burstMat.dispose();
      glowTex.dispose();
      gemGeo.dispose();
      gemMat.dispose();
      renderer.dispose();
      if (renderer.domElement.parentElement === hostEl) {
        hostEl.removeChild(renderer.domElement);
      }
    }

    tick();
    return { setTheme, setOpenMode, burst, dispose };
  } catch {
    return { setTheme: () => {}, setOpenMode: () => {}, burst: () => {}, dispose: () => {} };
  }
}
