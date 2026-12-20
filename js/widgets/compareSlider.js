import { state } from '../core/state.js';
import { t } from '../core/i18n.js';

export function renderCompareSlider(block, blockId) {
  const beforeItems = block.before.points.map((p) => `<li>${p}</li>`).join('');
  const afterItems = block.after.points.map((p) => `<li>${p}</li>`).join('');

  return `
    <div class="compare-box" data-compare="${blockId}">
      <div class="compare-viewport">
        <div class="compare-pane compare-after">
          <div>
            <div class="compare-label">${block.after.label}</div>
            <ul class="compare-points">${afterItems}</ul>
          </div>
          <div style="font-size:0.75rem; color:var(--state-ok); font-weight:600;">${block.after.caption || ''}</div>
        </div>
        <div class="compare-pane compare-before" data-compare-clip="${blockId}" style="clip-path: inset(0 50% 0 0);">
          <div>
            <div class="compare-label">${block.before.label}</div>
            <ul class="compare-points">${beforeItems}</ul>
          </div>
          <div style="font-size:0.75rem; color:var(--state-danger); font-weight:600;">${block.before.caption || ''}</div>
        </div>
      </div>
      <div class="compare-range-row">
        <span>${t(state.lang, 'incorrect')}</span>
        <input type="range" min="0" max="100" value="50" data-compare-range="${blockId}" aria-label="${t(state.lang, 'compareSliderAria')}" />
        <span>${t(state.lang, 'correct')}</span>
      </div>
    </div>
  `;
}

export function bindCompareSliders(root) {
  root.querySelectorAll('[data-compare-range]').forEach((input) => {
    const id = input.dataset.compareRange;
    const clip = root.querySelector(`[data-compare-clip="${id}"]`);
    if (!clip) return;
    input.addEventListener('input', () => {
      const rightInset = 100 - Number(input.value);
      clip.style.clipPath = `inset(0 ${rightInset}% 0 0)`;
    });
  });
}
