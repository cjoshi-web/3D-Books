import { playClick } from '../core/sound.js';

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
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
        <img
          src="${escapeHtml(block.image)}"
          alt="${escapeHtml(block.alt)}"
          class="hotspot-img"
          loading="lazy"
          referrerpolicy="no-referrer"
          data-fallback-label="${escapeHtml(block.alt)}"
        />
        ${pins}
      </div>
      <div class="hotspot-detail" data-hotspot-detail="${blockId}">
        <div class="hotspot-detail-title">${escapeHtml(`1. ${first.title}`)}</div>
        <div>${first.body}</div>
      </div>
      <p style="font-size:0.76rem; color:var(--ink-muted); margin-top:6px;">
        ચિત્ર પરના નંબર (${block.points.length}) પર ક્લિક કરીને વિગતવાર સમજૂતી જુઓ.
      </p>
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
      fallback.textContent = img.dataset.fallbackLabel || 'ચિત્ર ઉપલબ્ધ નથી';
      parent.insertBefore(fallback, parent.firstChild);
    });
  });

  root.querySelectorAll('[data-hotspot-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const gid = btn.dataset.hotspotGroup;
      const idx = Number(btn.dataset.idx);
      const block = blocksMap[gid];
      if (!block || !block.points[idx]) return;

      playClick();
      const container = root.querySelector(`[data-hotspot-container="${gid}"]`);
      if (!container) return;

      container.querySelectorAll('.hotspot-pin').forEach((p) => p.classList.remove('is-active'));
      btn.classList.add('is-active');

      const pt = block.points[idx];
      const detail = container.querySelector(`[data-hotspot-detail="${gid}"]`);
      if (detail) {
        detail.innerHTML = `<div class="hotspot-detail-title">${escapeHtml(`${idx + 1}. ${pt.title}`)}</div><div>${pt.body}</div>`;
      }

      const img = container.querySelector('.hotspot-img');
      if (img) {
        const tx = Math.max(-6, Math.min(6, (50 - pt.x) * 0.14));
        const ty = Math.max(-6, Math.min(6, (50 - pt.y) * 0.14));
        img.style.transformOrigin = `${pt.x}% ${pt.y}%`;
        img.style.transform = `scale(1.07) translate(${tx}%, ${ty}%)`;
      }
    });
  });
}
