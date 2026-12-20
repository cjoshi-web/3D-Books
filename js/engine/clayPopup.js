// Editorial 3D Art Plate Stage — Clean interactive theme stage with local icon fallback & sound cues
import {
  playShipHorn,
  playTruckHonk,
  playRadarPing,
  playStampThud,
  playSuccess,
  playClick
} from '../core/sound.js';
import { state } from '../core/state.js';
import { getUi } from '../core/i18n.js';

export const CLAY_SCENES = {
  intro: { image: './assets/icons/icon.svg', label: 'Introduction · Escape the System', hint: 'Tap for sound', burst: 'The Journey Begins', sound: 'success' },
  'ch-01': { image: './assets/icons/icon.svg', label: 'Chapter 1 · What Is Education', hint: 'Tap for sound', burst: 'Ignition Switch', sound: 'ping' },
  'ch-02': { image: './assets/icons/icon.svg', label: 'Chapter 2 · What Are Skills', hint: 'Tap for sound', burst: 'Competence & Craft', sound: 'stamp' },
  'ch-03': { image: './assets/icons/icon.svg', label: 'Chapter 3 · What Is a Job', hint: 'Tap for sound', burst: 'Platform, Not Cage', sound: 'honk' },
  'ch-04': { image: './assets/icons/icon.svg', label: 'Chapter 4 · How to Get a Job?', hint: 'Tap for sound', burst: 'Select Yourself', sound: 'ping' },
  'ch-05': { image: './assets/icons/icon.svg', label: 'Chapter 5 · Facing an Interview', hint: 'Tap for sound', burst: 'Poise Under Pressure', sound: 'ping' },
  'ch-06': { image: './assets/icons/icon.svg', label: 'Chapter 6 · Interviewer Psychology', hint: 'Tap for sound', burst: 'Lowest Regret Choice', sound: 'stamp' },
  'ch-07': { image: './assets/icons/icon.svg', label: 'Chapter 7 · Avoid Rejection', hint: 'Tap for sound', burst: 'Behavioral X-Ray', sound: 'ping' },
  'ch-08': { image: './assets/icons/icon.svg', label: 'Chapter 8 · Dark Psychology', hint: 'Tap for sound', burst: 'Controlled Force', sound: 'horn' },
  'ch-09': { image: './assets/icons/icon.svg', label: 'Chapter 9 · Salary Negotiation', hint: 'Tap for sound', burst: 'Reset the Anchor', sound: 'success' },
  'ch-10': { image: './assets/icons/icon.svg', label: 'Chapter 10 · After Getting a Job?', hint: 'Tap for sound', burst: 'Salary Is Fuel', sound: 'stamp' },
  'ch-11': { image: './assets/icons/icon.svg', label: 'Chapter 11 · Career Pivot', hint: 'Tap for sound', burst: 'Design Your Evolution', sound: 'horn' },
  'ch-12': { image: './assets/icons/icon.svg', label: 'Conclusion & Closing Notes', hint: 'Tap for sound', burst: 'Hold the Pen', sound: 'success' }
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
  const localized = getUi(state.lang).clay?.[sceneKey] || meta;

  return `
    <figure
      class="editorial-plate ${heroMode ? 'is-hero' : ''}"
      data-clay-host="${sceneKey}"
      data-clay-hero="${heroMode ? '1' : '0'}"
      data-clay-sound="${meta.sound}"
      data-clay-burst="${localized.burst}"
      role="button"
      tabindex="0"
      aria-label="${localized.label} — ${localized.hint}"
    >
      <div class="editorial-plate-frame">
        <div class="editorial-plate-tilt">
          <img
            src="${meta.image}"
            alt="${localized.label}"
            class="editorial-plate-img"
            loading="eager"
            decoding="async"
            draggable="false"
          />
          <div class="editorial-plate-sheen" aria-hidden="true"></div>
        </div>
      </div>
      <figcaption class="editorial-plate-caption">
        <span class="editorial-plate-title">${localized.label}</span>
        <span class="editorial-plate-hint">${localized.hint}</span>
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
