import { state, setChecklistTick } from '../core/state.js';
import { t } from '../core/i18n.js';
import { playClick, playSuccess } from '../core/sound.js';

export function renderChecklist(block, blockId) {
  const items = block.items
    .map((text, idx) => {
      const key = `${blockId}_${idx}`;
      const checked = Boolean(state.checkedItems[key]);
      return `
        <label class="check-row ${checked ? 'is-checked' : ''}" data-check-label="${key}">
          <input type="checkbox" data-check-key="${key}" data-check-group="${blockId}" ${checked ? 'checked' : ''} />
          <span>${text}</span>
        </label>
      `;
    })
    .join('');

  return `
    <div class="checklist-box" data-checklist="${blockId}">
      <div class="checklist-head">
        <span>${block.title}</span>
        <span class="tabular" data-check-pct="${blockId}">0%</span>
      </div>
      <div class="checklist-meter">
        <div class="checklist-meter-fill" data-check-fill="${blockId}" style="width:0%"></div>
      </div>
      <div class="checklist-items">${items}</div>
      <div class="completion-seal hidden" data-check-seal="${blockId}">
        ${block.doneLabel || t(state.lang, 'checklistDone')}
      </div>
    </div>
  `;
}

export function bindChecklists(root) {
  root.querySelectorAll('[data-checklist]').forEach((box) => {
    const gid = box.dataset.checklist;
    const pctEl = box.querySelector(`[data-check-pct="${gid}"]`);
    const fillEl = box.querySelector(`[data-check-fill="${gid}"]`);
    const sealEl = box.querySelector(`[data-check-seal="${gid}"]`);
    const inputs = Array.from(box.querySelectorAll(`[data-check-group="${gid}"]`));

    function sync(triggerSound = false) {
      const done = inputs.filter((el) => el.checked).length;
      const total = inputs.length || 1;
      const pct = Math.round((done / total) * 100);
      pctEl.textContent = `${pct}%`;
      fillEl.style.width = `${pct}%`;
      if (pct === 100) {
        if (sealEl.classList.contains('hidden') && triggerSound) {
          playSuccess();
        }
        sealEl.classList.remove('hidden');
      } else {
        sealEl.classList.add('hidden');
      }
    }

    inputs.forEach((inp) => {
      inp.addEventListener('change', () => {
        setChecklistTick(inp.dataset.checkKey, inp.checked);
        const label = box.querySelector(`[data-check-label="${inp.dataset.checkKey}"]`);
        label?.classList.toggle('is-checked', inp.checked);
        playClick();
        sync(true);
      });
    });

    sync(false);
  });
}
