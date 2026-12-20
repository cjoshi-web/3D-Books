import { state } from '../core/state.js';
import { t } from '../core/i18n.js';
import { playClick } from '../core/sound.js';

export function renderFlipCards(block) {
  const cards = block.cards
    .map(
      (c, i) => `
      <div class="flip-card" role="button" tabindex="0" aria-pressed="false" data-flip-card="${i}">
        <div class="flip-inner">
          <div class="flip-face flip-front">
            <div class="flip-title">${c.frontTitle}</div>
            <div style="font-size:0.82em; color:var(--ink-secondary);">${c.frontSub || ''}</div>
            <div class="flip-hint">${t(state.lang, 'tapToReveal')}</div>
          </div>
          <div class="flip-face flip-back">
            <div>${c.backText}</div>
            <div class="flip-hint">${t(state.lang, 'tapToFlipBack')}</div>
          </div>
        </div>
      </div>`
    )
    .join('');

  return `<div class="flip-grid">${cards}</div>`;
}

export function bindFlipCards(root) {
  root.querySelectorAll('.flip-card').forEach((card) => {
    const toggle = () => {
      playClick();
      const flipped = card.classList.toggle('is-flipped');
      card.setAttribute('aria-pressed', String(flipped));
    };
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
}
