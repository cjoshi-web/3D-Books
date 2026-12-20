import { playClick, playSuccess, playSoftError } from '../core/sound.js';
import { icon } from '../core/icons.js';

// Fun Visual Activities — Zero boring plain range sliders!
export function renderSliderCalc(block, blockId) {
  if (block.mode === 'variance') {
    return `
      <div class="activity-card" data-calc="${blockId}" data-calc-mode="variance">
        <div class="activity-controls">
          <div class="stepper-box">
            <span class="stepper-label">અપેક્ષિત (Expected)</span>
            <div class="stepper-row">
              <button type="button" class="stepper-btn" data-step="expected:-1" aria-label="ઘટાડો">−</button>
              <strong class="stepper-num tabular" data-val="expected">8</strong>
              <button type="button" class="stepper-btn" data-step="expected:1" aria-label="વધારો">+</button>
            </div>
          </div>
          <div class="stepper-box">
            <span class="stepper-label">મળેલા (Received)</span>
            <div class="stepper-row">
              <button type="button" class="stepper-btn" data-step="received:-1" aria-label="ઘટાડો">−</button>
              <strong class="stepper-num tabular" data-val="received">6</strong>
              <button type="button" class="stepper-btn" data-step="received:1" aria-label="વધારો">+</button>
            </div>
          </div>
        </div>

        <div class="carton-grid" data-carton-grid aria-label="કાર્ટન વિઝ્યુઅલ ગણતરી"></div>

        <div class="variance-result-bar" data-summary></div>

        <div class="activity-footer">
          <button type="button" class="btn-secondary btn-compact" data-open-excel="${blockId}">
            ${icon('copy', 15)}
            <span>10-કોલમ Excel ફોર્મેટ જુઓ</span>
          </button>
        </div>
      </div>
    `;
  }

  if (block.mode === 'attempts') {
    return `
      <div class="activity-card" data-calc="${blockId}" data-calc-mode="attempts">
        <div class="attempt-steps" data-attempt-steps>
          <button type="button" class="attempt-card is-active" data-attempt="1">
            <span class="attempt-num">1</span>
            <span class="attempt-txt">1લો પ્રયત્ન</span>
          </button>
          <button type="button" class="attempt-card" data-attempt="2">
            <span class="attempt-num">2</span>
            <span class="attempt-txt">2જો પ્રયત્ન</span>
          </button>
          <button type="button" class="attempt-card" data-attempt="3">
            <span class="attempt-num">3</span>
            <span class="attempt-txt">3જો પ્રયત્ન</span>
          </button>
          <button type="button" class="attempt-card" data-attempt="4">
            <span class="attempt-num">4</span>
            <span class="attempt-txt">4થો પ્રયત્ન</span>
          </button>
        </div>
        <div class="route-track">
          <div class="route-progress" data-route-progress style="width:25%;"></div>
        </div>
        <div class="variance-result-bar" data-summary></div>
      </div>
    `;
  }

  // Pending transfer calendar day tiles (replaces plain slider!)
  const days = [0, 1, 2, 3, 4, 5]
    .map(
      (d) => `
      <button type="button" class="day-tile ${d === 2 ? 'is-active' : ''} ${d <= 2 ? 'is-safe' : 'is-alert'}" data-day="${d}">
        <span class="day-num tabular">${d === 5 ? '5+' : d}</span>
        <span class="day-lbl">દિવસ</span>
      </button>`
    )
    .join('');

  return `
    <div class="activity-card" data-calc="${blockId}" data-calc-mode="days">
      <div class="day-tiles-grid">${days}</div>
      <div class="variance-result-bar" data-summary></div>
    </div>
  `;
}

function openExcelModal(exp, rec) {
  const diff = rec - exp;
  const remark = diff === 0 ? 'No variance' : diff < 0 ? `Short ${Math.abs(diff)} pcs` : `Excess ${diff} pcs`;
  const existing = document.querySelector('#excel-modal-backdrop');
  if (existing) existing.remove();

  const wrap = document.createElement('div');
  wrap.id = 'excel-modal-backdrop';
  wrap.className = 'backdrop is-center';
  wrap.innerHTML = `
    <div class="modal-card excel-modal" role="dialog" aria-modal="true" aria-label="10-કોલમ Excel ફોર્મેટ">
      <div class="drawer-header" style="padding:0 0 12px;">
        <h3 style="font-size:1.05rem;">SKU-Level Excel રિપોર્ટ ફોર્મેટ (10 કોલમ)</h3>
        <button type="button" class="btn-icon" id="excel-close" aria-label="બંધ કરો">${icon('x')}</button>
      </div>
      <div class="excel-preview">
        <table>
          <thead>
            <tr>
              <th>BOL_NBR / ASN</th>
              <th>AWB No.</th>
              <th>Store / WH Name & Code</th>
              <th>Carton ID</th>
              <th>Date of Receipt</th>
              <th>Item Barcode #</th>
              <th>Expected Qty</th>
              <th>Received Qty</th>
              <th>Variance (+/-)</th>
              <th>Remarks</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td class="mono">ASN-DEMO-01</td>
              <td class="mono">AWB-10293</td>
              <td>Store-A (01)</td>
              <td class="mono">CTN-04</td>
              <td class="mono">2026-12-20</td>
              <td class="mono">890123456</td>
              <td class="tabular">${exp}</td>
              <td class="tabular">${rec}</td>
              <td class="tabular" style="font-weight:700;">${diff > 0 ? '+' + diff : diff}</td>
              <td>${remark}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p style="font-size:0.84rem; color:var(--ink-secondary); margin-top:4px;">
        આ Excel ફોર્મેટ સાથે ફોટા/વીડિયો જોડીને મૂળ પ્રી-અલર્ટ ઇમેઇલના Reply માં મોકલો.
      </p>
      <div style="display:flex; justify-content:flex-end; gap:10px;">
        <button type="button" class="btn-secondary btn-compact" id="excel-copy-row">${icon('copy', 15)} CSV કોપી કરો</button>
        <button type="button" class="btn-primary btn-compact" id="excel-done">બંધ કરો</button>
      </div>
    </div>
  `;
  document.body.appendChild(wrap);

  const close = () => wrap.remove();
  wrap.querySelector('#excel-close')?.addEventListener('click', close);
  wrap.querySelector('#excel-done')?.addEventListener('click', close);
  wrap.addEventListener('click', (e) => { if (e.target === wrap) close(); });
  wrap.querySelector('#excel-copy-row')?.addEventListener('click', () => {
    const csv = `BOL_NBR / ASN,AWB No.,Store / WH Name & Code,Carton ID,Date of Receipt,Item Barcode #,Expected Qty,Received Qty,Variance (+/-),Remarks\nASN-DEMO-01,AWB-10293,Store-A (01),CTN-04,2026-12-20,890123456,${exp},${rec},${diff > 0 ? '+' + diff : diff},${remark}`;
    navigator.clipboard?.writeText(csv).catch(() => {});
    playSuccess();
    const btn = wrap.querySelector('#excel-copy-row');
    if (btn) btn.textContent = '✓ કોપી થયું!';
  });
}

export function bindSliderCalcs(root) {
  root.querySelectorAll('[data-calc]').forEach((box) => {
    const mode = box.dataset.calcMode;

    if (mode === 'variance') {
      let expected = 8;
      let received = 6;
      const grid = box.querySelector('[data-carton-grid]');
      const summary = box.querySelector('[data-summary]');

      function renderVariance() {
        const diff = received - expected;
        box.querySelector('[data-val="expected"]').textContent = expected;
        box.querySelector('[data-val="received"]').textContent = received;

        const maxBoxes = Math.max(expected, received, 1);
        let html = '';
        for (let i = 0; i < maxBoxes; i++) {
          let cls = 'is-ok';
          let sym = '✓';
          if (i >= received && i < expected) {
            cls = 'is-short';
            sym = '−';
          } else if (i >= expected && i < received) {
            cls = 'is-extra';
            sym = '+';
          }
          html += `<button type="button" class="carton-tile ${cls}" data-box-idx="${i}" title="કાર્ટન ${i + 1}"><span>${sym}</span></button>`;
        }
        grid.innerHTML = html;

        grid.querySelectorAll('[data-box-idx]').forEach((tile) => {
          tile.addEventListener('click', () => {
            const idx = Number(tile.dataset.boxIdx);
            received = idx + 1 === received ? idx : idx + 1;
            playClick();
            renderVariance();
          });
        });

        summary.classList.remove('is-ok', 'is-warn', 'is-danger');
        if (diff === 0) {
          summary.classList.add('is-ok');
          summary.innerHTML = `<strong>બરાબર મેળ (Variance: 0)</strong> — મૂળ પ્રી-અલર્ટ પર "No variance" Reply મોકલો.`;
        } else if (diff < 0) {
          summary.classList.add('is-danger');
          summary.innerHTML = `<strong>ઘટ / Short (Variance: ${diff})</strong> — ${Math.abs(diff)} કાર્ટન ઓછા! ફોટા સાથે રિપોર્ટ કરો.`;
        } else {
          summary.classList.add('is-warn');
          summary.innerHTML = `<strong>વધારો / Excess (Variance: +${diff})</strong> — પીઅર સ્ટોર મિક્સ-અપ ચકાસો.`;
        }
      }

      box.querySelectorAll('[data-step]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const [key, deltaStr] = btn.dataset.step.split(':');
          const delta = Number(deltaStr);
          if (key === 'expected') expected = Math.max(1, Math.min(18, expected + delta));
          if (key === 'received') received = Math.max(0, Math.min(18, received + delta));
          playClick();
          renderVariance();
        });
      });

      box.querySelector('[data-open-excel]')?.addEventListener('click', () => {
        playClick();
        openExcelModal(expected, received);
      });

      renderVariance();
    } else if (mode === 'attempts') {
      const cards = Array.from(box.querySelectorAll('[data-attempt]'));
      const progress = box.querySelector('[data-route-progress]');
      const summary = box.querySelector('[data-summary]');

      function pickAttempt(n) {
        cards.forEach((c) => c.classList.toggle('is-active', Number(c.dataset.attempt) === n));
        progress.style.width = `${n * 25}%`;
        progress.classList.remove('is-ok', 'is-warn', 'is-danger');
        summary.classList.remove('is-ok', 'is-warn', 'is-danger');

        if (n === 1) {
          progress.classList.add('is-ok');
          summary.classList.add('is-ok');
          summary.innerHTML = '<strong>આદર્શ ડિલિવરી:</strong> સ્ટાફ સમયસર હાજર — કોઈ વધારાનો દંડ કે ખર્ચ નથી.';
        } else if (n === 2) {
          progress.classList.add('is-warn');
          summary.classList.add('is-warn');
          summary.innerHTML = '<strong>2જો પ્રયત્ન — વધારાનો ખર્ચ લાગુ:</strong> બેદરકારી કે ગેરહાજરીથી ફરી ડિલિવરી થાય તો ખર્ચ સ્ટોરને ભોગવવો પડશે.';
        } else {
          progress.classList.add('is-danger');
          summary.classList.add('is-danger');
          summary.innerHTML = `<strong>${n}મો પ્રયત્ન — ગંભીર વિલંબ & વધારાનો ખર્ચ:</strong> તરત Cluster/Area/Ops Manager ને જાણ કરો!`;
        }
      }

      cards.forEach((c) => {
        c.addEventListener('click', () => {
          const n = Number(c.dataset.attempt);
          if (n >= 3) playSoftError();
          else if (n === 1) playSuccess();
          else playClick();
          pickAttempt(n);
        });
      });
      pickAttempt(1);
    } else if (mode === 'days') {
      const tiles = Array.from(box.querySelectorAll('[data-day]'));
      const summary = box.querySelector('[data-summary]');

      function pickDay(d) {
        tiles.forEach((t) => t.classList.toggle('is-active', Number(t.dataset.day) === d));
        summary.classList.remove('is-ok', 'is-warn', 'is-danger');

        if (d <= 1) {
          summary.classList.add('is-ok');
          summary.innerHTML = `<strong>દિવસ ${d} — સામાન્ય:</strong> ટ્રાન્સફર ટ્રેક કરો અને ડિલિવરી થતાં સિસ્ટમમાં બંધ કરો.`;
        } else if (d === 2) {
          summary.classList.add('is-warn');
          summary.innerHTML = `<strong>દિવસ 2 — અંતિમ મર્યાદા:</strong> આજે બંધ ન થાય તો તરત રિકન્સિલિયેશન ફોલો-અપ કરો.`;
        } else {
          summary.classList.add('is-danger');
          summary.innerHTML = `<strong>દિવસ ${d === 5 ? '5+' : d} — એસ્કેલેશન ફરજિયાત!</strong> Origin/Peer Store, Managers & <strong>Inventory Team</strong> ને તરત જાણ કરો.`;
        }
      }

      tiles.forEach((t) => {
        t.addEventListener('click', () => {
          const d = Number(t.dataset.day);
          if (d >= 3) playSoftError();
          else playClick();
          pickDay(d);
        });
      });
      pickDay(2);
    }
  });
}
