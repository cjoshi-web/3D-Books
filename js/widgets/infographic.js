import { decorateGlossary } from './glossary.js';

function esc(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function richText(str = '') {
  return decorateGlossary(String(str || ''));
}

// Crisp static geometric SVG glyphs (100% static, zero animation, currentColor)
const GLYPHS = {
  compass: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><polygon points="15.8 8.2 13.7 13.7 8.2 15.8 10.3 10.3 15.8 8.2"/></svg>`,
  layers: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 3 3 8 12 13 21 8 12 3"/><polyline points="3 12.5 12 17.5 21 12.5"/><polyline points="3 17 12 22 21 17"/></svg>`,
  scale: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="12" y1="3" x2="12" y2="20"/><line x1="6" y1="20" x2="18" y2="20"/><line x1="4" y1="7" x2="20" y2="7"/><path d="M4 7l-2 6h4l-2-6z"/><path d="M20 7l-2 6h4l-2-6z"/></svg>`,
  flow: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="6" height="6" rx="1.5"/><rect x="15" y="4" width="6" height="6" rx="1.5"/><rect x="9" y="14" width="6" height="6" rx="1.5"/><path d="M9 7h6"/><path d="M18 10v2a2 2 0 0 1-2 2h-1"/><path d="M6 10v2a2 2 0 0 0 2 2h1"/></svg>`,
  radar: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4.5"/><line x1="12" y1="12" x2="18" y2="6"/></svg>`,
  shield: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l7 3v6c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6l7-3z"/><polyline points="9 12.2 11.2 14.4 15.4 10"/></svg>`,
  grid: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/></svg>`,
  bars: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="20" x2="20" y2="20"/><rect x="5" y="11" width="3.5" height="9" rx="1"/><rect x="10.25" y="7" width="3.5" height="13" rx="1"/><rect x="15.5" y="4" width="3.5" height="16" rx="1"/></svg>`,
  key: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="7.5" cy="14.5" r="4"/><path d="M10.5 11.5L19.5 3.5"/><path d="M16 7l3 3"/><path d="M18.5 4.5l2.5 2.5"/></svg>`,
  arrowRight: `<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="4" y1="10" x2="15" y2="10"/><polyline points="11 6 15 10 11 14"/></svg>`,
  chevronDown: `<svg viewBox="0 0 20 14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="5 4 10 9 15 4"/></svg>`
};

function getGlyph(name, kind) {
  if (name && GLYPHS[name]) return GLYPHS[name];
  switch (kind) {
    case 'vs': return GLYPHS.scale;
    case 'layers': return GLYPHS.layers;
    case 'pipeline': return GLYPHS.flow;
    case 'bars': return GLYPHS.bars;
    case 'matrix': return GLYPHS.grid;
    default: return GLYPHS.compass;
  }
}

function renderVs(block) {
  const rows = (block.items || [])
    .map((item) => `
      <div class="ig-vs-row">
        ${item.tag ? `<div class="ig-vs-tag">${esc(item.tag)}</div>` : ''}
        <div class="ig-vs-cols">
          <div class="ig-vs-cell is-left">
            <span class="ig-vs-mark is-left" aria-hidden="true">−</span>
            <div class="ig-vs-copy">${richText(item.left)}</div>
          </div>
          <div class="ig-vs-arrow" aria-hidden="true">${GLYPHS.arrowRight}</div>
          <div class="ig-vs-cell is-right">
            <span class="ig-vs-mark is-right" aria-hidden="true">+</span>
            <div class="ig-vs-copy">${richText(item.right)}</div>
          </div>
        </div>
      </div>
    `)
    .join('');

  return `
    <div class="ig-vs-head">
      <div class="ig-vs-colhead is-left">${esc(block.leftLabel || '')}</div>
      <div class="ig-vs-spacer" aria-hidden="true">VS</div>
      <div class="ig-vs-colhead is-right">${esc(block.rightLabel || '')}</div>
    </div>
    <div class="ig-vs-list">${rows}</div>
  `;
}

function renderLayers(block) {
  const total = (block.items || []).length;
  const rows = (block.items || [])
    .map((item, idx) => {
      const tone = item.tone || (idx === total - 1 ? 'ok' : idx === 0 ? 'muted' : 'primary');
      const num = String(idx + 1).padStart(2, '0');
      const connector = idx < total - 1
        ? `<div class="ig-layer-step" aria-hidden="true">${GLYPHS.chevronDown}</div>`
        : '';
      return `
        <div class="ig-layer-card is-tone-${esc(tone)}" style="--ig-depth:${idx};">
          <div class="ig-layer-badge tabular">${esc(item.badge || num)}</div>
          <div class="ig-layer-body">
            <div class="ig-layer-title">${esc(item.title)}</div>
            <div class="ig-layer-text">${richText(item.text)}</div>
          </div>
          ${item.meta ? `<div class="ig-layer-meta tabular">${esc(item.meta)}</div>` : ''}
        </div>
        ${connector}
      `;
    })
    .join('');

  return `<div class="ig-layers-stack">${rows}</div>`;
}

function renderPipeline(block) {
  const items = block.items || [];
  const cols = items.length >= 6 ? 3 : items.length === 4 ? 2 : items.length <= 3 ? items.length : 3;
  const nodes = items
    .map((item, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const tone = item.tone || (idx === items.length - 1 ? 'ok' : 'primary');
      return `
        <div class="ig-pipe-node is-tone-${esc(tone)}">
          <div class="ig-pipe-top">
            <span class="ig-pipe-num tabular">${esc(num)}</span>
            ${item.tag ? `<span class="ig-pipe-tag">${esc(item.tag)}</span>` : ''}
          </div>
          <div class="ig-pipe-title">${esc(item.title)}</div>
          <div class="ig-pipe-text">${richText(item.text)}</div>
        </div>
      `;
    })
    .join('');

  return `<div class="ig-pipe-grid" style="--ig-cols:${cols};">${nodes}</div>`;
}

function renderBars(block) {
  const rows = (block.items || [])
    .map((item) => {
      const pct = Math.max(8, Math.min(100, Number(item.value ?? 50)));
      const tone = item.tone || 'primary';
      return `
        <div class="ig-bar-row">
          <div class="ig-bar-head">
            <span class="ig-bar-label">${esc(item.title)}</span>
            <span class="ig-bar-val tabular is-tone-${esc(tone)}">${esc(item.display || `${pct}%`)}</span>
          </div>
          <div class="ig-bar-track" role="presentation">
            <div class="ig-bar-fill is-tone-${esc(tone)}" style="width:${pct}%;"></div>
          </div>
          ${item.text ? `<div class="ig-bar-note">${richText(item.text)}</div>` : ''}
        </div>
      `;
    })
    .join('');

  return `<div class="ig-bars-wrap">${rows}</div>`;
}

function renderMatrix(block) {
  const cells = (block.items || [])
    .map((item, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const tone = item.tone || 'primary';
      return `
        <div class="ig-matrix-cell is-tone-${esc(tone)}">
          <div class="ig-matrix-head">
            <span class="ig-matrix-num tabular">${esc(num)}</span>
            ${item.tag ? `<span class="ig-matrix-tag">${esc(item.tag)}</span>` : ''}
          </div>
          <div class="ig-matrix-title">${esc(item.title)}</div>
          <div class="ig-matrix-text">${richText(item.text)}</div>
          ${item.shift ? `<div class="ig-matrix-shift"><span class="ig-shift-arrow" aria-hidden="true">→</span><span>${richText(item.shift)}</span></div>` : ''}
        </div>
      `;
    })
    .join('');

  return `<div class="ig-matrix-grid">${cells}</div>`;
}

function renderPillars(block) {
  const items = block.items || [];
  const cols = items.length === 4 ? 2 : Math.min(3, Math.max(1, items.length));
  const cards = items
    .map((item, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const tone = item.tone || (idx === items.length - 1 ? 'gold' : 'primary');
      return `
        <div class="ig-pillar-card is-tone-${esc(tone)}">
          <div class="ig-pillar-index tabular">${esc(item.badge || num)}</div>
          <div class="ig-pillar-title">${esc(item.title)}</div>
          <div class="ig-pillar-text">${richText(item.text)}</div>
        </div>
      `;
    })
    .join('');

  return `<div class="ig-pillars-grid" style="--ig-pcols:${cols};">${cards}</div>`;
}

export function renderInfographic(block, id) {
  const kind = block.kind || 'pillars';
  let bodyHtml = '';
  switch (kind) {
    case 'vs':
      bodyHtml = renderVs(block);
      break;
    case 'layers':
      bodyHtml = renderLayers(block);
      break;
    case 'pipeline':
      bodyHtml = renderPipeline(block);
      break;
    case 'bars':
      bodyHtml = renderBars(block);
      break;
    case 'matrix':
      bodyHtml = renderMatrix(block);
      break;
    default:
      bodyHtml = renderPillars(block);
      break;
  }

  return `
    <figure class="ig-card is-kind-${esc(kind)}" id="ig-${esc(id)}" aria-label="${esc(block.title || block.eyebrow || 'Infographic')}">
      <figcaption class="ig-header">
        <div class="ig-header-icon" aria-hidden="true">${getGlyph(block.icon, kind)}</div>
        <div class="ig-header-text">
          ${block.eyebrow ? `<div class="ig-eyebrow">${esc(block.eyebrow)}</div>` : ''}
          ${block.title ? `<div class="ig-title">${esc(block.title)}</div>` : ''}
        </div>
      </figcaption>
      <div class="ig-body">${bodyHtml}</div>
      ${block.footer ? `<div class="ig-footer">${richText(block.footer)}</div>` : ''}
    </figure>
  `;
}
