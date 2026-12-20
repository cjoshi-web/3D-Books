import { playClick, playSuccess } from '../core/sound.js';
import { icon } from '../core/icons.js';

export function renderMatrix(block, blockId) {
  const tabs = block.groups
    .map(
      (g, i) => `<button type="button" class="matrix-tab ${i === 0 ? 'is-active' : ''}" data-matrix-tab="${blockId}" data-idx="${i}">${g.label}</button>`
    )
    .join('');

  return `
    <div data-matrix="${blockId}">
      <div class="matrix-tabs">${tabs}</div>
      <div class="matrix-card" data-matrix-body="${blockId}"></div>
    </div>
  `;
}

export function bindMatrices(root, blocksMap, onToast) {
  root.querySelectorAll('[data-matrix]').forEach((wrap) => {
    const id = wrap.dataset.matrix;
    const block = blocksMap[id];
    if (!block) return;
    const body = wrap.querySelector(`[data-matrix-body="${id}"]`);

    function renderGroup(idx) {
      const group = block.groups[idx];
      if (!group) return;
      const rows = group.rows
        .map(
          (r) => `
          <div class="matrix-row">
            <div class="matrix-row-head">
              <span>${r.type}</span>
              <span class="matrix-deadline ${r.is48 ? 'is-48' : ''}">${r.timeline}</span>
            </div>
            <div class="email-copy-row">
              <span class="mono">To: ${r.to}</span>
              <button type="button" class="btn-icon" style="width:30px;height:30px;" data-copy-text="${r.to}" title="ઇમેઇલ કોપી કરો" aria-label="ઇમેઇલ કોપી કરો">${icon('copy', 15)}</button>
            </div>
            <div style="font-size:0.78rem; color:var(--ink-secondary);"><strong>Cc:</strong> ${r.cc}</div>
          </div>
        `
        )
        .join('');
      body.innerHTML = rows;

      body.querySelectorAll('[data-copy-text]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const text = btn.dataset.copyText;
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(text).catch(() => {});
          }
          playSuccess();
          onToast?.('ઇમેઇલ કોપી થઈ ગયો!');
        });
      });
    }

    wrap.querySelectorAll(`[data-matrix-tab="${id}"]`).forEach((tab) => {
      tab.addEventListener('click', () => {
        playClick();
        wrap.querySelectorAll(`[data-matrix-tab="${id}"]`).forEach((t) => t.classList.remove('is-active'));
        tab.classList.add('is-active');
        renderGroup(Number(tab.dataset.idx));
      });
    });

    renderGroup(0);
  });
}

export function renderEmailDraft(block, blockId) {
  return `
    <div class="draft-box" data-draft="${blockId}">
      <div style="font-weight:700; font-size:0.88em;">${block.title}</div>
      <div class="draft-fields">
        <input type="text" data-draft-field="ref" placeholder="Transfer Ref (દા.ત. TR-4021)" value="TR-4021" />
        <input type="text" data-draft-field="date" placeholder="Collection Date" value="2026-12-18" />
        <input type="text" data-draft-field="cartons" placeholder="Carton Count" value="6" />
        <input type="text" data-draft-field="store" placeholder="Origin / Dest Store" value="Store A → Store B" />
      </div>
      <div class="draft-preview" data-draft-preview></div>
      <div style="display:flex; justify-content:flex-end;">
        <button type="button" class="btn-secondary btn-compact" data-draft-copy>${icon('copy', 15)} ડ્રાફ્ટ કોપી કરો</button>
      </div>
    </div>
  `;
}

export function bindEmailDrafts(root, onToast) {
  root.querySelectorAll('[data-draft]').forEach((box) => {
    const preview = box.querySelector('[data-draft-preview]');
    const fields = {};
    box.querySelectorAll('[data-draft-field]').forEach((inp) => {
      fields[inp.dataset.draftField] = inp;
      inp.addEventListener('input', update);
    });

    function buildText() {
      return `To: OmanLogistics@apparelgroup.com\nSubject: Escalation - Undelivered Shipment (${fields.ref.value})\n\nDear Team,\n\nPlease note the shipment below has exceeded the agreed delivery schedule:\n- Transfer Reference: ${fields.ref.value}\n- Collection Date: ${fields.date.value}\n- Carton Count: ${fields.cartons.value}\n- Route: ${fields.store.value}\n\nKindly advise the updated delivery schedule.\n\nRegards,\nStore Management`;
    }

    function update() {
      preview.textContent = buildText();
    }

    box.querySelector('[data-draft-copy]')?.addEventListener('click', () => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(buildText()).catch(() => {});
      }
      playSuccess();
      onToast?.('એસ્કેલેશન ઇમેઇલ ડ્રાફ્ટ કોપી થયો!');
    });

    update();
  });
}
