import { state } from '../core/state.js';
import { t } from '../core/i18n.js';
import { playClick, playSuccess } from '../core/sound.js';
import { icon } from '../core/icons.js';
import { decorateGlossary } from './glossary.js';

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

    const isGl = state.lang === 'gujlish';
    const actionLabel = isGl ? 'Move:' : 'Move:';
    const reasonLabel = isGl ? 'Psychology:' : 'Why:';

    function renderGroup(idx) {
      const group = block.groups[idx];
      if (!group) return;
      const rows = group.rows
        .map((r) => {
          const plainCopy = String(r.to || '').replace(/\[\[[^|\]]+\|([^\]]+)\]\]/g, '$1').replace(/\[\[([^\]]+)\]\]/g, '$1');
          return `
          <div class="matrix-row">
            <div class="matrix-row-head">
              <span>${decorateGlossary(r.type)}</span>
              <span class="matrix-deadline ${r.is48 ? 'is-48' : ''}">${r.timeline}</span>
            </div>
            <div class="email-copy-row">
              <span class="mono"><strong>${actionLabel}</strong> ${decorateGlossary(r.to)}</span>
              <button type="button" class="btn-icon" style="width:30px;height:30px;" data-copy-text="${plainCopy}" title="${t(state.lang, 'copyEmail')}" aria-label="${t(state.lang, 'copyEmail')}">${icon('copy', 15)}</button>
            </div>
            <div style="font-size:0.78rem; color:var(--ink-secondary);"><strong>${reasonLabel}</strong> ${decorateGlossary(r.cc)}</div>
          </div>
        `;
        })
        .join('');
      body.innerHTML = rows;

      body.querySelectorAll('[data-copy-text]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const text = btn.dataset.copyText;
          if (navigator.clipboard?.writeText) {
            navigator.clipboard.writeText(text).catch(() => {});
          }
          playSuccess();
          onToast?.(t(state.lang, 'emailCopied'));
        });
      });
    }

    wrap.querySelectorAll(`[data-matrix-tab="${id}"]`).forEach((tab) => {
      tab.addEventListener('click', () => {
        playClick();
        wrap.querySelectorAll(`[data-matrix-tab="${id}"]`).forEach((tabBtn) => tabBtn.classList.remove('is-active'));
        tab.classList.add('is-active');
        renderGroup(Number(tab.dataset.idx));
      });
    });

    renderGroup(0);
  });
}

export function renderEmailDraft(block, blockId) {
  const isGl = state.lang === 'gujlish';
  return `
    <div class="draft-box" data-draft="${blockId}">
      <div style="font-weight:700; font-size:0.88em;">${block.title}</div>
      <div class="draft-fields">
        <input type="text" data-draft-field="role" placeholder="${t(state.lang, 'draftRefPlaceholder')}" value="${isGl ? 'Senior Analyst' : 'Senior Analyst'}" />
        <input type="text" data-draft-field="anchor" placeholder="${isGl ? 'Employer Low Anchor' : 'Their Low Anchor'}" value="${isGl ? '10L/yr budget' : '$75k budget'}" />
        <input type="text" data-draft-field="range" placeholder="${isGl ? 'Your Researched Range' : 'Your Researched Range'}" value="${isGl ? '13L – 15L/yr' : '$92k – $105k'}" />
        <input type="text" data-draft-field="perk" placeholder="${isGl ? 'Total Opportunity Lever' : 'Total Opportunity Lever'}" value="${isGl ? '6-month review + bonus' : '6-month review + hybrid flexibility'}" />
      </div>
      <div class="draft-preview" data-draft-preview></div>
      <div style="display:flex; justify-content:flex-end;">
        <button type="button" class="btn-secondary btn-compact" data-draft-copy>${icon('copy', 15)} ${t(state.lang, 'copyDraft')}</button>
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
      const role = fields.role?.value || 'this role';
      const anchor = fields.anchor?.value || 'initial range';
      const range = fields.range?.value || 'researched market range';
      const perk = fields.perk?.value || 'performance bonus & appraisal review';

      if (state.lang === 'gujlish') {
        return `[1. Early Timing Reset — ${role}]\n"Hu pahela ${role} ni responsibilities ane expectations samjva mangu chu jethi aapne ek fair number par pahonchi shakiye."\n\n[2. Low Anchor (${anchor}) + Range Move]\n"Aa role na scope ane market value ne dhyan ma rakhine maru researched range ${range} aaspas che." -> (Pachi SHANT raho — Silence upyog karo)\n\n[3. Budget Excuse Counter + Total Opportunity]\n"Jo ${role} no scope mari growth ane contribution sathe match thashe to aapne ${perk} sathe mutually beneficial structure jarur banavi shakiye."`;
      }

      return `[1. Early Timing Reset — ${role}]\n"I’d prefer to understand the responsibilities and expectations for the ${role} position before we arrive at a fair number."\n\n[2. Counter Low Anchor (${anchor}) With a Researched Range]\n"Based on the scope and market benchmarks for this contribution, my researched range is ${range}." -> (STOP talking & hold Strategic Silence)\n\n[3. Budget Constraint Counter + Total Opportunity]\n"If the role’s scope aligns with my responsibilities and growth path, I’m sure we can find a mutually beneficial structure—such as ${perk}."`;
    }

    function update() {
      preview.textContent = buildText();
    }

    box.querySelector('[data-draft-copy]')?.addEventListener('click', () => {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard.writeText(buildText()).catch(() => {});
      }
      playSuccess();
      onToast?.(t(state.lang, 'draftCopied'));
    });

    update();
  });
}
