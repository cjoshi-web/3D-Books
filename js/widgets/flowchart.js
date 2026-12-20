import { playClick, playSuccess } from '../core/sound.js';

export function renderFlowchart(block, blockId) {
  return `
    <div class="flow-box" data-flow="${blockId}">
      <div class="flow-trail" data-flow-trail="${blockId}">પગલું 1 — પસંદગી કરો</div>
      <div class="flow-body" data-flow-body="${blockId}"></div>
    </div>
  `;
}

export function bindFlowcharts(root, blocksMap) {
  root.querySelectorAll('[data-flow]').forEach((box) => {
    const id = box.dataset.flow;
    const flow = blocksMap[id];
    if (!flow) return;

    const trailEl = box.querySelector(`[data-flow-trail="${id}"]`);
    const bodyEl = box.querySelector(`[data-flow-body="${id}"]`);
    const history = [];

    function showNode(nodeId) {
      const node = flow.nodes[nodeId];
      if (!node) return;

      trailEl.textContent = history.length
        ? `માર્ગ: ${history.join(' → ')}`
        : flow.startLabel || 'નિર્ણય માર્ગદર્શિકા — યોગ્ય વિકલ્પ પસંદ કરો';

      if (node.result) {
        playSuccess();
        const tone = node.tone ? `is-${node.tone}` : '';
        bodyEl.innerHTML = `
          <div class="flow-result ${tone}">
            <strong>${node.resultTitle}</strong>
            <div style="margin-top:4px;">${node.result}</div>
          </div>
          <div style="margin-top:10px; display:flex; justify-content:flex-end;">
            <button type="button" class="btn-secondary btn-compact" data-flow-reset>ફરી શરૂ કરો</button>
          </div>
        `;
        bodyEl.querySelector('[data-flow-reset]')?.addEventListener('click', () => {
          playClick();
          history.length = 0;
          showNode(flow.start);
        });
        return;
      }

      const choicesHtml = node.choices
        .map(
          (ch, idx) => `<button type="button" class="flow-choice-btn" data-flow-choice="${idx}">${ch.label}</button>`
        )
        .join('');

      bodyEl.innerHTML = `
        <div class="flow-step-q">${node.question}</div>
        <div class="flow-choices">${choicesHtml}</div>
      `;

      bodyEl.querySelectorAll('[data-flow-choice]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const ch = node.choices[Number(btn.dataset.flowChoice)];
          if (!ch) return;
          playClick();
          history.push(ch.label);
          showNode(ch.next);
        });
      });
    }

    showNode(flow.start);
  });
}
