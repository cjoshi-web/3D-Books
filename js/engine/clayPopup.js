// Editorial 3D Art Plate Stage — Clean, unobstructed full-bleed Oman logistics renders
// Subtle hover depth tilt, soft glass sheen, quiet caption underneath, refined click SFX
import {
  playShipHorn,
  playTruckHonk,
  playRadarPing,
  playStampThud,
  playSuccess,
  playClick
} from '../core/sound.js';

export const CLAY_SCENES = {
  intro: {
    image: './assets/images/art-ship.jpg',
    label: 'GCC & ઓમાન શિપિંગ નેટવર્ક',
    hint: 'ઓડિયો સાંભળવા ક્લિક કરો',
    burst: 'મુસાફરી શરૂ!',
    sound: 'horn'
  },
  'ch-01': {
    image: './assets/images/art-packing.jpg',
    label: 'આઉટબાઉન્ડ પેકિંગ & સ્કેન હબ',
    hint: 'ક્લિક કરો — સ્કેન અપડેટ',
    burst: 'સ્કેન & સીલ ✓',
    sound: 'ping'
  },
  'ch-02': {
    image: './assets/images/art-handover.jpg',
    label: 'મેન્યુઅલ ટ્રાન્સફર નોટ & સહી',
    hint: 'ક્લિક કરો — મંજૂરી સ્ટેમ્પ',
    burst: 'સહી & સ્ટેમ્પ ✓',
    sound: 'stamp'
  },
  'ch-03': {
    image: './assets/images/art-dispatch.jpg',
    label: 'કોર્પોરેટ ઇમેઇલ & કંટ્રોલ ટાવર',
    hint: 'ક્લિક કરો — ડિસ્પેચ સંકેત',
    burst: 'મેઇલ મોકલાયો',
    sound: 'ping'
  },
  'ch-04': {
    image: './assets/images/art-ship.jpg',
    label: 'સમુદ્રી કાર્ગો જહાજ આગમન',
    hint: 'ક્લિક કરો — જહાજનું હોર્ન',
    burst: 'હોં… હોં…! ⚓',
    sound: 'horn'
  },
  'ch-05': {
    image: './assets/images/art-variance.jpg',
    label: 'હવાઈ, દરિયાઈ & રોડ નિરીક્ષણ',
    hint: 'ક્લિક કરો — તફાવત ચકાસો',
    burst: 'તફાવત ચકાસાયો!',
    sound: 'ping'
  },
  'ch-06': {
    image: './assets/images/art-truck.jpg',
    label: 'ઓમાન હાઇવે શેડ્યૂલ્ડ ડિલિવરી',
    hint: 'ક્લિક કરો — ટ્રકનું હોર્ન',
    burst: 'પીં… પીં…!',
    sound: 'honk'
  },
  'ch-07': {
    image: './assets/images/art-shuttle.jpg',
    label: 'બેકડોર શટલ વાન ટ્રાન્સફર',
    hint: 'ક્લિક કરો — શટલ અપડેટ',
    burst: 'તાત્કાલિક ટ્રાન્સફર!',
    sound: 'honk'
  },
  'ch-08': {
    image: './assets/images/art-tracking.jpg',
    label: 'લાઇવ GPS રૂટ & ટ્રેકિંગ',
    hint: 'ક્લિક કરો — રડાર પિંગ',
    burst: 'ટ્રક ટ્રેક થયો ◎',
    sound: 'ping'
  },
  'ch-09': {
    image: './assets/images/art-shield.jpg',
    label: 'સ્ટોર એસેટ સુરક્ષા કવચ',
    hint: 'ક્લિક કરો — સુરક્ષા ચકાસો',
    burst: '100% સુરક્ષિત ★',
    sound: 'success'
  }
};

function playSceneSound(kind) {
  if (kind === 'horn') playShipHorn();
  else if (kind === 'honk') playTruckHonk();
  else if (kind === 'ping') playRadarPing();
  else if (kind === 'stamp') playStampThud();
  else if (kind === 'success') playSuccess();
  else playClick();
}

export function setClayTheme() {
  // Handled seamlessly through CSS theme framing & ambient lighting tint
}

export function renderClayPlaceholder(sceneKey, heroMode = false) {
  const meta = CLAY_SCENES[sceneKey] || CLAY_SCENES.intro;

  return `
    <figure
      class="editorial-plate ${heroMode ? 'is-hero' : ''}"
      data-clay-host="${sceneKey}"
      data-clay-hero="${heroMode ? '1' : '0'}"
      data-clay-sound="${meta.sound}"
      data-clay-burst="${meta.burst}"
      role="button"
      tabindex="0"
      aria-label="${meta.label} — ${meta.hint}"
    >
      <div class="editorial-plate-frame">
        <div class="editorial-plate-tilt">
          <img
            src="${meta.image}"
            alt="${meta.label}"
            class="editorial-plate-img"
            loading="eager"
            decoding="async"
            draggable="false"
          />
          <div class="editorial-plate-sheen" aria-hidden="true"></div>
        </div>
      </div>
      <figcaption class="editorial-plate-caption">
        <span class="editorial-plate-title">${meta.label}</span>
        <span class="editorial-plate-hint">${meta.hint}</span>
      </figcaption>
    </figure>
  `;
}

export function bindClayStage(root) {
  root.querySelectorAll('[data-clay-host]').forEach((host) => {
    const tilt = host.querySelector('.editorial-plate-tilt');
    const sheen = host.querySelector('.editorial-plate-sheen');
    const sceneKey = host.dataset.clayHost || 'intro';
    const isHero = host.dataset.clayHero === '1';

    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      const rect = host.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5;
      const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5;
      const maxDeg = isHero ? 4 : 2.6;
      if (tilt) {
        tilt.style.transform = `perspective(1200px) rotateY(${(nx * maxDeg * 2).toFixed(2)}deg) rotateX(${(-ny * maxDeg * 1.6).toFixed(2)}deg) scale(1.02)`;
      }
      if (sheen) {
        sheen.style.setProperty('--mx', `${(50 + nx * 84).toFixed(1)}%`);
        sheen.style.setProperty('--my', `${(50 + ny * 84).toFixed(1)}%`);
        sheen.style.opacity = '1';
      }
    };

    const onLeave = () => {
      if (tilt) tilt.style.transform = '';
      if (sheen) sheen.style.opacity = '0';
    };

    host.addEventListener('pointermove', onMove);
    host.addEventListener('pointerleave', onLeave);

    const onPlateClick = () => {
      playSceneSound(host.dataset.claySound);
    };

    host.addEventListener('click', onPlateClick);
    host.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onPlateClick();
      }
    });
    void sceneKey;
  });
}
