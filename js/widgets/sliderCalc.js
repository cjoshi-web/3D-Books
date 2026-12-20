import { state } from '../core/state.js';
import { t } from '../core/i18n.js';
import { playClick, playSuccess, playSoftError } from '../core/sound.js';
import { icon } from '../core/icons.js';

// Interactive Visual Labs for Interview Risk Score, Salary Anchor Stages & First 90 Days
export function renderSliderCalc(block, blockId) {
  if (block.mode === 'riskScore') {
    return `
      <div class="activity-card" data-calc="${blockId}" data-calc-mode="riskScore">
        <div class="activity-controls">
          <div class="stepper-box">
            <span class="stepper-label">${t(state.lang, 'prepSignals')}</span>
            <div class="stepper-row">
              <button type="button" class="stepper-btn" data-step="prep:-1" aria-label="${t(state.lang, 'decrease')}">−</button>
              <strong class="stepper-num tabular" data-val="prep">6</strong>
              <button type="button" class="stepper-btn" data-step="prep:1" aria-label="${t(state.lang, 'increase')}">+</button>
            </div>
          </div>
          <div class="stepper-box">
            <span class="stepper-label">${t(state.lang, 'riskTriggers')}</span>
            <div class="stepper-row">
              <button type="button" class="stepper-btn" data-step="risk:-1" aria-label="${t(state.lang, 'decrease')}">−</button>
              <strong class="stepper-num tabular" data-val="risk">2</strong>
              <button type="button" class="stepper-btn" data-step="risk:1" aria-label="${t(state.lang, 'increase')}">+</button>
            </div>
          </div>
        </div>

        <div class="carton-grid" data-carton-grid aria-label="${t(state.lang, 'riskGridAria')}"></div>

        <div class="variance-result-bar" data-summary></div>

        <div class="activity-footer">
          <button type="button" class="btn-secondary btn-compact" data-open-regret="${blockId}">
            ${icon('copy', 15)}
            <span>${t(state.lang, 'viewRiskBreakdown')}</span>
          </button>
        </div>
      </div>
    `;
  }

  if (block.mode === 'salaryAnchor') {
    return `
      <div class="activity-card" data-calc="${blockId}" data-calc-mode="salaryAnchor">
        <div class="attempt-steps" data-attempt-steps>
          <button type="button" class="attempt-card is-active" data-attempt="1">
            <span class="attempt-num">1</span>
            <span class="attempt-txt">${t(state.lang, 'salStage1')}</span>
          </button>
          <button type="button" class="attempt-card" data-attempt="2">
            <span class="attempt-num">2</span>
            <span class="attempt-txt">${t(state.lang, 'salStage2')}</span>
          </button>
          <button type="button" class="attempt-card" data-attempt="3">
            <span class="attempt-num">3</span>
            <span class="attempt-txt">${t(state.lang, 'salStage3')}</span>
          </button>
          <button type="button" class="attempt-card" data-attempt="4">
            <span class="attempt-num">4</span>
            <span class="attempt-txt">${t(state.lang, 'salStage4')}</span>
          </button>
        </div>
        <div class="route-track">
          <div class="route-progress" data-route-progress style="width:25%;"></div>
        </div>
        <div class="variance-result-bar" data-summary></div>
      </div>
    `;
  }

  // First 90 Days & Beyond Interactive Milestones (mode: first90Days)
  const phases = [1, 2, 3, 4, 5, 6]
    .map(
      (m) => `
      <button type="button" class="day-tile ${m === 1 ? 'is-active' : ''} ${m <= 4 ? 'is-safe' : 'is-alert'}" data-milestone="${m}">
        <span class="day-num tabular" style="font-size:0.95rem;">${t(state.lang, `milestone${m}Label`)}</span>
        <span class="day-lbl">${t(state.lang, 'milestoneSub')} ${m}</span>
      </button>`
    )
    .join('');

  return `
    <div class="activity-card" data-calc="${blockId}" data-calc-mode="first90Days">
      <div class="day-tiles-grid">${phases}</div>
      <div class="variance-result-bar" data-summary></div>
    </div>
  `;
}

function openRegretChecklistModal(prep, risk) {
  const net = prep - risk;
  const verdict = net >= 3 ? 'LOW REGRET (SAFE HIRE)' : net >= 1 ? 'NEUTRAL / UNCERTAIN' : 'HIGH REGRET RISK';
  const existing = document.querySelector('#excel-modal-backdrop');
  if (existing) existing.remove();

  const isGl = state.lang === 'gujlish';
  const headers = isGl
    ? ['Signal', 'Interviewer Su Check Kare Che', 'Tamaro Status', 'Asar']
    : ['Filter Signal', 'What Interviewer Checks Silently', 'Current Balance', 'Hiring Impact'];

  const rows = isGl
    ? [
        ['First 60–90s Impression', 'Walk, grooming, eye contact & calmness', `${prep} Prep Signals`, 'Halo Effect shuru kare che'],
        ['Pressure & Silence Test', 'Pause ma shant raho ke gabhrai over-explain karo?', `${risk} Risk Triggers`, 'Emotional predictability mapay che'],
        ['Weakness Accountability', 'Bhul svikaro ke ex-boss par dosh nakho?', net >= 2 ? 'Accountable ✓' : 'Needs Clarity', 'Blame game neon red flag che'],
        ['Cultural Fit & Flight Risk', 'Overqualified ego ke stable humble attitude?', verdict, 'Final lowest-regret selection']
      ]
    : [
        ['First 60–90s Window', 'Walk, grooming, posture, and settled tone', `${prep} Prep Signals`, 'Triggers Halo vs. Horn Effect'],
        ['Notepad Silence Probe', 'Hold poise during blank stares vs. panic rambling', `${risk} Risk Triggers`, 'Measures emotional predictability'],
        ['Weakness Accountability', 'Own gaps honestly without blaming former teams', net >= 2 ? 'Accountable ✓' : 'Needs Clarity', 'Blame shifts are neon red flags'],
        ['Cultural Fit & Stability', 'Humble adaptability vs. argumentative or flight risk', verdict, 'Drives lowest-regret hiring yes']
      ];

  const wrap = document.createElement('div');
  wrap.id = 'excel-modal-backdrop';
  wrap.className = 'backdrop is-center';
  wrap.innerHTML = `
    <div class="modal-card excel-modal" role="dialog" aria-modal="true" aria-label="${t(state.lang, 'riskTitle')}">
      <div class="drawer-header" style="padding:0 0 12px;">
        <h3 style="font-size:1.05rem;">${t(state.lang, 'riskTitle')}</h3>
        <button type="button" class="btn-icon" id="excel-close" aria-label="${t(state.lang, 'close')}">${icon('x')}</button>
      </div>
      <div class="excel-preview">
        <table>
          <thead>
            <tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr>
          </thead>
          <tbody>
            ${rows
              .map(
                (r) => `
              <tr>
                <td style="font-weight:700;">${r[0]}</td>
                <td>${r[1]}</td>
                <td class="tabular">${r[2]}</td>
                <td>${r[3]}</td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
      <p style="font-size:0.84rem; color:var(--ink-secondary); margin-top:4px;">
        ${t(state.lang, 'riskHint')}
      </p>
      <div style="display:flex; justify-content:flex-end; gap:10px;">
        <button type="button" class="btn-secondary btn-compact" id="excel-copy-row">${icon('copy', 15)} ${t(state.lang, 'copyChecklist')}</button>
        <button type="button" class="btn-primary btn-compact" id="excel-done">${t(state.lang, 'close')}</button>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);

  const close = () => wrap.remove();
  wrap.querySelector('#excel-close')?.addEventListener('click', close);
  wrap.querySelector('#excel-done')?.addEventListener('click', close);
  wrap.addEventListener('click', (e) => {
    if (e.target === wrap) close();
  });
  wrap.querySelector('#excel-copy-row')?.addEventListener('click', () => {
    const summaryTxt = rows.map((r) => `${r[0]} | ${r[1]} -> ${r[2]} (${r[3]})`).join('\n');
    navigator.clipboard?.writeText(`Interviewer Silent Regret Audit (Score: ${net >= 0 ? '+' + net : net})\n${summaryTxt}`).catch(() => {});
    playSuccess();
    const btn = wrap.querySelector('#excel-copy-row');
    if (btn) btn.textContent = t(state.lang, 'copiedCheck');
  });
}

export function bindSliderCalcs(root) {
  root.querySelectorAll('[data-calc]').forEach((box) => {
    const mode = box.dataset.calcMode;

    if (mode === 'riskScore') {
      let prep = 6;
      let risk = 2;
      const grid = box.querySelector('[data-carton-grid]');
      const summary = box.querySelector('[data-summary]');

      function renderRisk() {
        const net = prep - risk;
        box.querySelector('[data-val="prep"]').textContent = prep;
        box.querySelector('[data-val="risk"]').textContent = risk;

        const totalTiles = Math.max(prep + risk, 4);
        let html = '';
        for (let i = 0; i < totalTiles; i++) {
          let cls = 'is-ok';
          let sym = '✓';
          if (i < risk) {
            cls = 'is-short';
            sym = '!';
          } else if (i >= risk + prep) {
            cls = 'is-extra';
            sym = '·';
          }
          html += `<button type="button" class="carton-tile ${cls}" data-box-idx="${i}" title="${t(state.lang, 'signalWord')} ${i + 1}"><span>${sym}</span></button>`;
        }
        grid.innerHTML = html;

        grid.querySelectorAll('[data-box-idx]').forEach((tile) => {
          tile.addEventListener('click', () => {
            const idx = Number(tile.dataset.boxIdx);
            risk = Math.max(0, Math.min(10, idx + 1 === risk ? idx : Math.min(idx + 1, 8)));
            playClick();
            renderRisk();
          });
        });

        summary.classList.remove('is-ok', 'is-warn', 'is-danger');
        if (net >= 3) {
          summary.classList.add('is-ok');
          summary.innerHTML = t(state.lang, 'riskLow', { score: net });
        } else if (net >= 1) {
          summary.classList.add('is-warn');
          summary.innerHTML = t(state.lang, 'riskMed', { score: `+${net}` });
        } else {
          summary.classList.add('is-danger');
          summary.innerHTML = t(state.lang, 'riskHigh', { score: net });
        }
      }

      box.querySelectorAll('[data-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [key, deltaStr] = btn.dataset.step.split(':');
          const delta = Number(deltaStr);
          if (key === 'prep') prep = Math.max(1, Math.min(10, prep + delta));
          if (key === 'risk') risk = Math.max(0, Math.min(10, risk + delta));
          playClick();
          renderRisk();
        });
      });

      box.querySelector('[data-open-regret]')?.addEventListener('click', () => {
        playClick();
        openRegretChecklistModal(prep, risk);
      });

      renderRisk();
    } else if (mode === 'salaryAnchor') {
      const cards = Array.from(box.querySelectorAll('[data-attempt]'));
      const progress = box.querySelector('[data-route-progress]');
      const summary = box.querySelector('[data-summary]');

      function pickStage(n) {
        cards.forEach((c) => c.classList.toggle('is-active', Number(c.dataset.attempt) === n));
        progress.style.width = `${n * 25}%`;
        progress.classList.remove('is-ok', 'is-warn', 'is-danger');
        summary.classList.remove('is-ok', 'is-warn', 'is-danger');

        if (n === 4) {
          progress.classList.add('is-ok');
          summary.classList.add('is-ok');
        } else if (n === 2 || n === 3) {
          progress.classList.add('is-warn');
          summary.classList.add('is-warn');
        } else {
          progress.classList.add('is-danger');
          summary.classList.add('is-danger');
        }
        summary.innerHTML = t(state.lang, `salSummary${n}`);
      }

      cards.forEach((c) => {
        c.addEventListener('click', () => {
          const n = Number(c.dataset.attempt);
          if (n === 1) playSoftError();
          else if (n === 4) playSuccess();
          else playClick();
          pickStage(n);
        });
      });
      pickStage(1);
    } else if (mode === 'first90Days') {
      const tiles = Array.from(box.querySelectorAll('[data-milestone]'));
      const summary = box.querySelector('[data-summary]');

      function pickPhase(m) {
        tiles.forEach((tile) => tile.classList.toggle('is-active', Number(tile.dataset.milestone) === m));
        summary.classList.remove('is-ok', 'is-warn', 'is-danger');
        summary.classList.add(m >= 5 ? 'is-ok' : m >= 3 ? 'is-warn' : 'is-ok');
        summary.innerHTML = t(state.lang, `milestoneMsg${m}`);
      }

      tiles.forEach((tile) => {
        tile.addEventListener('click', () => {
          const m = Number(tile.dataset.milestone);
          if (m === 5 || m === 6) playSuccess();
          else playClick();
          pickPhase(m);
        });
      });
      pickPhase(1);
    }
  });
}
