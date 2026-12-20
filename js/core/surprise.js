import { playSuccess, playMagicOpen, playClick } from './sound.js';

// Each chapter hides 1 secret golden curiosity tip ("રહસ્યમય ટિપ")!
export const SECRET_RELICS = {
  'ch-01': {
    title: 'ઝડપી ટિપ — લેબલ ગોલ્ડન રૂલ',
    text: 'કાર્ટન પર બહારથી ફક્ત "Store Name" લખવું પૂરતું નથી — Origin, Destination, Transfer Ref, Carton Count અને Qty બધું લખવાથી ખોવાયેલો માલ 10× ઝડપથી મળે છે!'
  },
  'ch-02': {
    title: 'ઝડપી ટિપ — ફોટો બેકઅપ',
    text: 'Manual Transfer Note પર ડ્રાઇવરની સહી થયા પછી 5 સેકન્ડમાં મોબાઇલથી તેનો ફોટો પાડી લો — કાગળ ખોવાય તો પણ તમારી પાસે પુરાવો રહેશે.'
  },
  'ch-03': {
    title: 'ઝડપી ટિપ — એક જ મેઇલ થ્રેડ',
    text: 'કલેક્શન વિનંતીનો ઇમેઇલ મોકલતી વખતે વિષય (Subject) માં સ્ટોર કોડ અને Transfer Ref લખો — WhatsApp પર ફક્ત તેનો રેફરન્સ આપી ઝડપી ફોલો-અપ થાય છે.'
  },
  'ch-04': {
    title: 'ઝડપી ટિપ — 60-સેકન્ડ નિરીક્ષણ',
    text: 'સહી કરતા પહેલાં કાર્ટનના 4 ખૂણા અને ટેપ સીલ ફક્ત 10 સેકન્ડમાં જોઈ લો — ભીનું કે છેડછાડ થયેલું હોય તો તરત અલગ મૂકી ફોટો લો.'
  },
  'ch-05': {
    title: 'ઝડપી ટિપ — Zero Delay ફોર્મ્યુલા',
    text: 'જો 10 કાર્ટનમાંથી 1 કાર્ટન ઓછું હોય અને SKU ગણતરી બાકી હોય, તો SKU ની રાહ જોયા વગર કાર્ટન ઘટ તરત જ (Immediately) રિપોર્ટ કરી દો!'
  },
  'ch-06': {
    title: 'ઝડપી ટિપ — આગોતરો કોલ',
    text: 'મોલ ગેટ/સિક્યોરિટીનો સમય બદલાયો હોય તો ટ્રક નીકળે તે પહેલાં જ Manager ને જાણ કરો — તેનાથી બીજી ડિલિવરીનો વધારાનો ખર્ચ બચી જશે.'
  },
  'ch-07': {
    title: 'ઝડપી ટિપ — હંગામી ટેગ',
    text: 'બીજા સ્ટોર પર હંગામી મૂકેલા કાર્ટન પર મોટું "TEMP — [તારીખ]" લેબલ લગાવો, જેથી તે ભૂલથી તેમના સ્ટોકમાં મિક્સ ન થાય.'
  },
  'ch-08': {
    title: 'ઝડપી ટિપ — સવારની 2-મિનિટ તપાસ',
    text: 'દરરોજ સવારે સ્ટોર ખૂલતાં જ 2 મિનિટ પેન્ડિંગ ટ્રાન્સફર લિસ્ટ જોઈ લો — 2 દિવસની સમયમર્યાદા પહેલાં જ બધું ક્લોઝ થઈ જશે.'
  },
  'ch-09': {
    title: 'અભિનંદન રહસ્ય — SOP માસ્ટર!',
    text: 'તમે છેલ્લા પ્રકરણ સુધીનું રહસ્ય શોધી કાઢ્યું! આખી ટીમ સાથે દર મહિને 5 મિનિટનું ક્વિક બ્રીફિંગ કરવાથી ભૂલો લગભગ શૂન્ય થઈ જાય છે.'
  }
};

export const RANKS = [
  { min: 0, label: 'નવો શિખાઉ' },
  { min: 60, label: 'SOP સંશોધક' },
  { min: 180, label: 'સ્ટોર રક્ષક' },
  { min: 320, label: 'ટ્રાન્સફર નિષ્ણાત' },
  { min: 480, label: 'લોજિસ્ટિક્સ માસ્ટર' }
];

export function getRank(xp) {
  let current = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.min) current = r;
  }
  const idx = RANKS.indexOf(current);
  const next = RANKS[idx + 1] || null;
  return { level: idx + 1, label: current.label, nextMin: next ? next.min : null };
}

export function spawnClickRipple() {
  // Intentionally silent — clean calm book reading experience
}

export function spawnConfetti() {
  // Intentionally silent — clean calm book reading experience
}

export function showSurpriseModal(relic, chapterNum, isNew) {
  const existing = document.querySelector('#surprise-modal-backdrop');
  if (existing) existing.remove();

  if (isNew) playMagicOpen();
  else playSuccess();

  const wrap = document.createElement('div');
  wrap.id = 'surprise-modal-backdrop';
  wrap.className = 'backdrop is-center';
  wrap.innerHTML = `
    <div class="modal-card surprise-card" role="dialog" aria-modal="true" aria-label="છુપાયેલું રહસ્ય">
      <div class="surprise-emblem">★</div>
      <div class="surprise-kicker">${isNew ? `નવું રહસ્ય શોધ્યું! · +50 XP` : `પ્રકરણ ${chapterNum} નું રહસ્ય`}</div>
      <h3 style="font-size:1.22rem; text-align:center;">${relic.title}</h3>
      <p style="font-size:0.94rem; color:var(--ink-secondary); text-align:center; line-height:1.68;">
        ${relic.text}
      </p>
      <button type="button" class="btn-primary" id="surprise-ok" style="align-self:center; margin-top:4px;">મજા આવી!</button>
    </div>
  `;
  document.body.appendChild(wrap);
  const close = () => {
    playClick();
    wrap.remove();
  };
  wrap.querySelector('#surprise-ok')?.addEventListener('click', close);
  wrap.addEventListener('click', (e) => {
    if (e.target === wrap) close();
  });
}

export function playCuriosityPop() {
  playClick();
}
