import { playClick } from '../core/sound.js';

export function renderSliderCalc(block, blockId) {
  if (block.mode === 'variance') {
    return `
      <div class="calc-box" data-calc="${blockId}" data-calc-mode="variance">
        <div class="calc-slider-group">
          <div class="calc-slider-label">
            <span>અપેક્ષિત જથ્થો (Expected Qty)</span>
            <span class="tabular" data-val="expected">20</span>
          </div>
          <input type="range" min="1" max="50" value="20" data-input="expected" aria-label="અપેક્ષિત જથ્થો" />
        </div>
        <div class="calc-slider-group">
          <div class="calc-slider-label">
            <span>મળેલો જથ્થો (Received Qty)</span>
            <span class="tabular" data-val="received">18</span>
          </div>
          <input type="range" min="0" max="50" value="18" data-input="received" aria-label="મળેલો જથ્થો" />
        </div>
        <div class="calc-bars">
          <div class="calc-bar-row">
            <span>અપેક્ષિત</span>
            <div class="calc-track"><div class="calc-fill is-secondary" data-bar="expected" style="width:40%"></div></div>
            <span class="tabular" data-bar-txt="expected">20</span>
          </div>
          <div class="calc-bar-row">
            <span>મળેલો</span>
            <div class="calc-track"><div class="calc-fill" data-bar="received" style="width:36%"></div></div>
            <span class="tabular" data-bar-txt="received">18</span>
          </div>
        </div>
        <div class="calc-summary" data-summary></div>
        <div class="excel-preview">
          <table>
            <thead>
              <tr>
                <th>BOL_NBR / ASN</th>
                <th>AWB No.</th>
                <th>Store / WH</th>
                <th>Carton ID</th>
                <th>Date of Receipt</th>
                <th>Item Barcode #</th>
                <th>Expected Qty</th>
                <th>Received Qty</th>
                <th>Variance (+/-)</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody data-excel-body></tbody>
          </table>
        </div>
      </div>
    `;
  }

  if (block.mode === 'attempts') {
    return `
      <div class="calc-box" data-calc="${blockId}" data-calc-mode="attempts">
        <div class="calc-slider-group">
          <div class="calc-slider-label">
            <span>ડિલિવરી પ્રયત્નો (Delivery Attempts)</span>
            <span class="tabular" data-val="attempts">2</span>
          </div>
          <input type="range" min="1" max="4" value="2" step="1" data-input="attempts" aria-label="ડિલિવરી પ્રયત્નો" />
        </div>
        <div class="calc-bars">
          <div class="calc-bar-row">
            <span>ખર્ચ સૂચક</span>
            <div class="calc-track"><div class="calc-fill is-warn" data-bar="cost" style="width:50%"></div></div>
            <span class="tabular" data-bar-txt="cost">2x</span>
          </div>
        </div>
        <div class="calc-summary" data-summary></div>
        <div style="font-size:0.74rem; color:var(--ink-muted);">નોંધ: આ ફક્ત સમજવા માટેનો સૂચક (illustrative) સ્કેલ છે — વાસ્તવિક ફ્લીટ/કુરિયર ચાર્જ કરાર મુજબ અલગ હોય છે.</div>
      </div>
    `;
  }

  // Pending inter-store transfer days meter
  return `
    <div class="calc-box" data-calc="${blockId}" data-calc-mode="days">
      <div class="calc-slider-group">
        <div class="calc-slider-label">
          <span>સિસ્ટમ ટ્રાન્સફર બન્યાના દિવસો</span>
          <span class="tabular" data-val="days">2 દિવસ</span>
        </div>
        <input type="range" min="0" max="7" value="2" step="1" data-input="days" aria-label="પેન્ડિંગ દિવસો" />
      </div>
      <div class="calc-bars">
        <div class="calc-bar-row">
          <span>સમય મર્યાદા</span>
          <div class="calc-track"><div class="calc-fill is-ok" data-bar="days" style="width:28%"></div></div>
          <span class="tabular" data-bar-txt="days">2/7</span>
        </div>
      </div>
      <div class="calc-summary" data-summary></div>
    </div>
  `;
}

export function bindSliderCalcs(root) {
  root.querySelectorAll('[data-calc]').forEach((box) => {
    const mode = box.dataset.calcMode;

    if (mode === 'variance') {
      const expInput = box.querySelector('[data-input="expected"]');
      const recInput = box.querySelector('[data-input="received"]');
      const update = () => {
        const exp = Number(expInput.value);
        const rec = Number(recInput.value);
        const diff = rec - exp;
        box.querySelector('[data-val="expected"]').textContent = exp;
        box.querySelector('[data-val="received"]').textContent = rec;
        box.querySelector('[data-bar="expected"]').style.width = `${Math.min(100, exp * 2)}%`;
        box.querySelector('[data-bar="received"]').style.width = `${Math.min(100, rec * 2)}%`;
        box.querySelector('[data-bar-txt="expected"]').textContent = exp;
        box.querySelector('[data-bar-txt="received"]').textContent = rec;

        const recBar = box.querySelector('[data-bar="received"]');
        recBar.classList.remove('is-ok', 'is-danger', 'is-warn');

        let statusText = '';
        let remark = '';
        if (diff === 0) {
          recBar.classList.add('is-ok');
          statusText = '<strong style="color:var(--state-ok);">બરાબર મેળ (Variance: 0)</strong> — મૂળ પ્રી-અલર્ટ ઇમેઇલ પર "No variance" કન્ફર્મેશન મોકલો.';
          remark = 'No variance';
        } else if (diff < 0) {
          recBar.classList.add('is-danger');
          statusText = `<strong style="color:var(--state-danger);">ઘટ / Short (Variance: ${diff})</strong> — ફોટા/વીડિયો સાથે 48 કલાકમાં (કાર્ટન ઘટ હોય તો તરત જ!) મૂળ ઇમેઇલ પર રિપોર્ટ કરો.`;
          remark = `Short ${Math.abs(diff)} pcs`;
        } else {
          recBar.classList.add('is-warn');
          statusText = `<strong style="color:var(--state-warn);">વધારો / Excess (Variance: +${diff})</strong> — પીઅર સ્ટોર સાથે મિક્સ-અપ ચકાસી સમયમર્યાદામાં રિપોર્ટ કરો.`;
          remark = `Excess ${diff} pcs`;
        }
        box.querySelector('[data-summary]').innerHTML = statusText;
        box.querySelector('[data-excel-body]').innerHTML = `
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
        `;
      };
      expInput.addEventListener('input', update);
      recInput.addEventListener('input', update);
      update();
    } else if (mode === 'attempts') {
      const inp = box.querySelector('[data-input="attempts"]');
      const update = () => {
        const a = Number(inp.value);
        box.querySelector('[data-val="attempts"]').textContent = `${a} પ્રયત્ન`;
        const bar = box.querySelector('[data-bar="cost"]');
        bar.style.width = `${a * 25}%`;
        bar.classList.remove('is-ok', 'is-warn', 'is-danger');
        box.querySelector('[data-bar-txt="cost"]').textContent = `${a}x`;

        const summary = box.querySelector('[data-summary]');
        if (a === 1) {
          bar.classList.add('is-ok');
          summary.innerHTML = '<strong style="color:var(--state-ok);">આદર્શ સ્થિતિ (1st Attempt):</strong> સ્ટોર પ્રતિનિધિ સમયસર હાજર છે — કોઈ વધારાનો દંડ કે ડિલિવરી ખર્ચ નથી.';
        } else {
          bar.classList.add(a >= 3 ? 'is-danger' : 'is-warn');
          summary.innerHTML = `<strong style="color:${a >= 3 ? 'var(--state-danger)' : 'var(--state-warn)'};">વધારાનો ખર્ચ (${a - 1} Extra Attempt):</strong> સ્ટોરની બેદરકારી કે સ્ટાફની ગેરહાજરીથી ડિલિવરી નિષ્ફળ જાય તો 2જા અને તે પછીના પ્રયત્નનો વધારાનો ખર્ચ સંબંધિત સ્ટોરને ભોગવવો પડશે.`;
        }
      };
      inp.addEventListener('input', () => {
        playClick();
        update();
      });
      update();
    } else if (mode === 'days') {
      const inp = box.querySelector('[data-input="days"]');
      const update = () => {
        const d = Number(inp.value);
        box.querySelector('[data-val="days"]').textContent = `${d} દિવસ`;
        const bar = box.querySelector('[data-bar="days"]');
        bar.style.width = `${Math.max(8, (d / 7) * 100)}%`;
        bar.classList.remove('is-ok', 'is-danger');
        box.querySelector('[data-bar-txt="days"]').textContent = `${d} દિવસ`;

        const summary = box.querySelector('[data-summary]');
        if (d <= 2) {
          bar.classList.add('is-ok');
          summary.innerHTML = '<strong style="color:var(--state-ok);">સામાન્ય મર્યાદામાં (0–2 દિવસ):</strong> ટ્રાન્સફરની સ્થિતિ તપાસી રાખો — ડિલિવરી કન્ફર્મ થાય એટલે સિસ્ટમમાં તરત બંધ કરો.';
        } else {
          bar.classList.add('is-danger');
          summary.innerHTML = '<strong style="color:var(--state-danger);">એસ્કેલેશન જરૂરી (2 દિવસથી વધુ!):</strong> Origin/Peer Store, Cluster/Area/Operations Managers અને <strong>Inventory Team</strong> ને તાત્કાલિક જાણ કરો અને નક્કી કરો કે માલ કલેક્શનની રાહમાં છે, ડિલિવરીમાં છે, કે મળી ગયો પણ સિસ્ટમમાં બંધ નથી થયો.';
        }
      };
      inp.addEventListener('input', update);
      update();
    }
  });
}
