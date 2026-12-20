import { state } from '../core/state.js';
import { t } from '../core/i18n.js';
import { playClick } from '../core/sound.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Compute clamped translate (%) so 2.25x zoom centers smoothly on (x, y) without exposing blank borders
function computeZoomTransform(x, y, scale) {
  if (scale <= 1.01) {
    return 'translate3d(0%, 0%, 0) scale(1)';
  }
  const maxShift = ((scale - 1) / (2 * scale)) * 100;
  const rawX = (50 - x);
  const rawY = (50 - y);
  const tx = Math.max(-maxShift, Math.min(maxShift, rawX));
  const ty = Math.max(-maxShift, Math.min(maxShift, rawY));
  return `scale(${scale}) translate3d(${tx.toFixed(2)}%, ${ty.toFixed(2)}%, 0)`;
}

export function renderHotspots(block, blockId) {
  const first = block.points[0] || { title: '', body: '' };
  const pins = block.points
    .map(
      (pt, i) => `
      <button
        type="button"
        class="hotspot-pin ${i === 0 ? 'is-active' : ''}"
        style="left:${pt.x}%; top:${pt.y}%;"
        data-hotspot-group="${blockId}"
        data-idx="${i}"
        aria-label="${escapeHtml(pt.title)}"
      >${i + 1}</button>`
    )
    .join('');

  return `
    <div class="hotspot-widget" data-hotspot-container="${blockId}">
      <div class="hotspot-frame ${block.wide ? 'is-wide' : ''}">
        <div class="hotspot-zoom-layer" data-zoom-layer="${blockId}">
          <img
            src="${escapeHtml(block.image)}"
            alt="${escapeHtml(block.alt)}"
            class="hotspot-img"
            loading="lazy"
            referrerpolicy="no-referrer"
            data-fallback-label="${escapeHtml(block.alt)}"
          />
          <div class="hotspot-spotlight" data-spotlight="${blockId}" style="opacity:0;"></div>
          ${pins}
        </div>
        <button type="button" class="zoom-reset-btn hidden" data-zoom-reset="${blockId}">${t(state.lang, 'fullImage')}</button>
        <div class="zoom-badge" data-zoom-badge="${blockId}">1×</div>
      </div>

      <div class="hotspot-detail" data-hotspot-detail="${blockId}">
        <div class="hotspot-detail-head">
          <div class="hotspot-detail-title" data-detail-title="${blockId}">${escapeHtml(`1. ${first.title}`)}</div>
          <div class="hotspot-step-btns">
            <button type="button" class="step-mini-btn" data-hs-prev="${blockId}" aria-label="${t(state.lang, 'prevPoint')}">‹</button>
            <button type="button" class="step-mini-btn" data-hs-next="${blockId}" aria-label="${t(state.lang, 'nextPoint')}">›</button>
          </div>
        </div>
        <div data-detail-body="${blockId}">${first.body}</div>
      </div>
      <div class="hotspot-tip">${t(state.lang, 'hotspotTip', { n: block.points.length })}</div>
    </div>
  `;
}

export function bindHotspots(root, blocksMap) {
  root.querySelectorAll('.hotspot-img').forEach((img) => {
    img.addEventListener('error', () => {
      const parent = img.parentElement;
      if (!parent || parent.querySelector('.img-fallback')) return;
      img.style.display = 'none';
      const fallback = document.createElement('div');
      fallback.className = 'img-fallback';
      fallback.textContent = img.dataset.fallbackLabel || t(state.lang, 'imageUnavailable');
      parent.insertBefore(fallback, parent.firstChild);
    });
  });

  root.querySelectorAll('[data-hotspot-container]').forEach((container) => {
    const gid = container.dataset.hotspotContainer;
    const block = blocksMap[gid];
    if (!block || !block.points?.length) return;

    const zoomLayer = container.querySelector(`[data-zoom-layer="${gid}"]`);
    const spotlight = container.querySelector(`[data-spotlight="${gid}"]`);
    const resetBtn = container.querySelector(`[data-zoom-reset="${gid}"]`);
    const badge = container.querySelector(`[data-zoom-badge="${gid}"]`);
    const titleEl = container.querySelector(`[data-detail-title="${gid}"]`);
    const bodyEl = container.querySelector(`[data-detail-body="${gid}"]`);
    const pins = Array.from(container.querySelectorAll(`.hotspot-pin[data-hotspot-group="${gid}"]`));

    let activeIdx = 0;
    let zoomed = false;

    function resetZoom() {
      zoomed = false;
      zoomLayer.style.transform = computeZoomTransform(50, 50, 1);
      spotlight.style.opacity = '0';
      resetBtn.classList.add('hidden');
      badge.textContent = '1×';
      pins.forEach((p) => p.classList.remove('is-dim'));
    }

    function focusPoint(idx, doZoom = true) {
      activeIdx = (idx + block.points.length) % block.points.length;
      const pt = block.points[activeIdx];
      playClick();

      pins.forEach((p, i) => {
        p.classList.toggle('is-active', i === activeIdx);
        p.classList.toggle('is-dim', doZoom && i !== activeIdx);
      });

      titleEl.textContent = `${activeIdx + 1}. ${pt.title}`;
      bodyEl.innerHTML = pt.body;

      if (doZoom) {
        const scale = 2.25;
        zoomed = true;
        zoomLayer.style.transform = computeZoomTransform(pt.x, pt.y, scale);
        spotlight.style.background = `radial-gradient(circle 14% at ${pt.x}% ${pt.y}%, transparent 0%, rgba(6, 14, 20, 0.48) 100%)`;
        spotlight.style.opacity = '1';
        resetBtn.classList.remove('hidden');
        badge.textContent = '2.25×';
      } else {
        resetZoom();
      }
    }

    pins.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        if (zoomed && activeIdx === i) resetZoom();
        else focusPoint(i, true);
      });
    });

    resetBtn?.addEventListener('click', () => {
      playClick();
      resetZoom();
    });

    container.querySelector(`[data-hs-prev="${gid}"]`)?.addEventListener('click', () => focusPoint(activeIdx - 1, true));
    container.querySelector(`[data-hs-next="${gid}"]`)?.addEventListener('click', () => focusPoint(activeIdx + 1, true));
  });
}
