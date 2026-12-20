import {
  playShipHorn,
  playTruckHonk,
  playRadarPing,
  playStampThud,
  playSuccess,
  playClick
} from '../core/sound.js';

const SCENE_MAP = {
  intro: {
    id: 'overview',
    label: 'GCC લોજિસ્ટિક્સ વિશ્વ',
    hint: 'ક્લિક કરો — જહાજ, વિમાન & ટ્રક!',
    burst: 'શરૂ થઈ મુસાફરી!',
    sound: 'horn'
  },
  'ch-01': {
    id: 'packing-conveyor',
    label: 'આઉટબાઉન્ડ પેકિંગ & લોડિંગ',
    hint: 'ક્લિક કરો — સ્કેન & ફાસ્ટ બેલ્ટ!',
    burst: 'સ્કેન & સીલ ✓',
    sound: 'ping'
  },
  'ch-02': {
    id: 'handover-clipboard',
    label: 'મેન્યુઅલ ટ્રાન્સફર નોટ & સહી',
    hint: 'ક્લિક કરો — મંજૂરી સ્ટેમ્પ લગાવો!',
    burst: 'સહી & સ્ટેમ્પ ✓',
    sound: 'stamp'
  },
  'ch-03': {
    id: 'dispatch-radar',
    label: 'ઇમેઇલ વિનંતી & WhatsApp',
    hint: 'ક્લિક કરો — એક્સપ્રેસ મેઇલ ઉડાડો!',
    burst: 'મેઇલ મોકલાયો ✈',
    sound: 'ping'
  },
  'ch-04': {
    id: 'port-ship',
    label: 'સમુદ્રી કાર્ગો જહાજ આગમન',
    hint: 'ક્લિક કરો — જહાજનું હોર્ન વગાડો!',
    burst: 'હોં… હોં…! ⚓',
    sound: 'horn'
  },
  'ch-05': {
    id: 'cargo-express',
    label: 'હવાઈ, દરિયાઈ & રોડ ચેક',
    hint: 'ક્લિક કરો — તફાવત સ્કેનર!',
    burst: 'સ્કેન પૂર્ણ!',
    sound: 'ping'
  },
  'ch-06': {
    id: 'highway-truck',
    label: 'શેડ્યૂલ્ડ હાઇવે ડિલિવરી ટ્રક',
    hint: 'ક્લિક કરો — ટ્રકનું હોર્ન & ટર્બો!',
    burst: 'પીં… પીં…! ટર્બો!',
    sound: 'honk'
  },
  'ch-07': {
    id: 'store-shuttle',
    label: 'હંગામી બેકડોર શટલ વાન',
    hint: 'ક્લિક કરો — ઝડપી શટલ હોપ!',
    burst: 'તાત્કાલિક ટ્રાન્સફર!',
    sound: 'honk'
  },
  'ch-08': {
    id: 'tracking-radar',
    label: 'લાઇવ GPS ટ્રેકિંગ રડાર',
    hint: 'ક્લિક કરો — રડાર પિંગ!',
    burst: 'ટ્રક ટ્રેક થયો ◎',
    sound: 'ping'
  },
  'ch-09': {
    id: 'vault-shield',
    label: 'સ્ટોર એસેટ સુરક્ષા કવચ',
    hint: 'ક્લિક કરો — સુરક્ષા પલ્સ!',
    burst: '100% સુરક્ષિત ★',
    sound: 'success'
  }
};

function renderShipGroup(x = 0, y = 0, scale = 1) {
  return `
    <g transform="translate(${x},${y}) scale(${scale})">
      <g class="sc-ship-bob">
        <!-- Funnel & smoke -->
        <rect x="64" y="-34" width="14" height="22" rx="2" fill="#dc2626"/>
        <rect x="64" y="-34" width="14" height="6" rx="1" fill="#1e293b"/>
        <circle class="sc-smoke sc-smoke-1" cx="71" cy="-40" r="5" fill="#fff" opacity="0.72"/>
        <circle class="sc-smoke sc-smoke-2" cx="63" cy="-47" r="6.5" fill="#fff" opacity="0.52"/>
        <circle class="sc-smoke sc-smoke-3" cx="54" cy="-54" r="8" fill="#fff" opacity="0.34"/>
        <!-- Bridge -->
        <path d="M52 -12 L52 -28 L66 -28 L66 -12 Z" fill="#f8fafc"/>
        <rect x="55" y="-24" width="8" height="4" rx="1" fill="#0284c7"/>
        <!-- Colorful containers -->
        <rect x="10" y="-20" width="13" height="10" rx="1.2" fill="#0f766e"/>
        <rect x="24" y="-20" width="13" height="10" rx="1.2" fill="#f59e0b"/>
        <rect x="38" y="-20" width="13" height="10" rx="1.2" fill="#0284c7"/>
        <rect x="16" y="-30" width="13" height="10" rx="1.2" fill="#e11d48"/>
        <rect x="30" y="-30" width="13" height="10" rx="1.2" fill="#10b981"/>
        <!-- Hull -->
        <path d="M-4 -10 L96 -10 L86 10 L6 10 Z" fill="#1e3a5f"/>
        <path d="M-4 -10 L96 -10 L93 -4 L-1 -4 Z" fill="#ef4444"/>
        <circle cx="14" cy="1" r="1.8" fill="#fde68a"/>
        <circle cx="24" cy="1" r="1.8" fill="#fde68a"/>
        <circle cx="34" cy="1" r="1.8" fill="#fde68a"/>
        <path d="M84 4 Q96 2 102 8" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.7" stroke-linecap="round"/>
      </g>
    </g>
  `;
}

function renderTruckGroup(x = 0, y = 0, scale = 1, color = '#0f766e') {
  return `
    <g transform="translate(${x},${y}) scale(${scale})">
      <g class="sc-truck-bounce">
        <!-- Exhaust puff -->
        <circle class="sc-exhaust sc-exhaust-1" cx="-6" cy="2" r="4" fill="#e2e8f0" opacity="0.7"/>
        <circle class="sc-exhaust sc-exhaust-2" cx="-14" cy="-3" r="5.5" fill="#e2e8f0" opacity="0.45"/>
        <!-- Cargo trailer -->
        <rect x="0" y="-26" width="58" height="30" rx="4" fill="${color}"/>
        <rect x="4" y="-22" width="50" height="7" rx="1.5" fill="rgba(255,255,255,0.22)"/>
        <path d="M12 -10 L26 -10 M12 -5 L20 -5" stroke="rgba(255,255,255,0.55)" stroke-width="2" stroke-linecap="round"/>
        <!-- Cab -->
        <path d="M60 -18 L76 -18 L86 -6 L86 4 L60 4 Z" fill="#f59e0b"/>
        <path d="M64 -14 L74 -14 L81 -6 L64 -6 Z" fill="#bae6fd"/>
        <!-- Headlight beam -->
        <polygon class="sc-headlight" points="86,-3 122,-14 122,8 86,2" fill="#fde68a" opacity="0.28"/>
        <rect x="83" y="-3" width="4" height="4" rx="1" fill="#fef08a"/>
        <!-- Wheels -->
        <g transform="translate(16,6)">
          <g class="sc-wheel">
            <circle r="8" fill="#0f172a"/>
            <circle r="3.6" fill="#cbd5e1"/>
            <line x1="-6" y1="0" x2="6" y2="0" stroke="#64748b" stroke-width="1.3"/>
          </g>
        </g>
        <g transform="translate(72,6)">
          <g class="sc-wheel">
            <circle r="8" fill="#0f172a"/>
            <circle r="3.6" fill="#cbd5e1"/>
            <line x1="-6" y1="0" x2="6" y2="0" stroke="#64748b" stroke-width="1.3"/>
          </g>
        </g>
      </g>
    </g>
  `;
}

function renderPlaneGroup() {
  return `
    <g class="sc-plane-fly">
      <path d="M-24 0 L18 -2 L28 0 L18 2 Z" fill="#f8fafc"/>
      <path d="M-2 -1 L-12 -10 L-4 -10 L8 -1 Z" fill="#38bdf8"/>
      <path d="M-2 1 L-10 9 L-3 9 L7 1 Z" fill="#0284c7"/>
      <path d="M-22 0 L-27 -6 L-22 -6 L-17 0 Z" fill="#f59e0b"/>
      <line x1="-28" y1="0" x2="-60" y2="0" stroke="#ffffff" stroke-width="2" stroke-dasharray="6 5" opacity="0.55"/>
    </g>
  `;
}

function buildSvg(sceneId) {
  switch (sceneId) {
    case 'port-ship':
      return `
        <svg class="live-scene-svg" viewBox="0 0 420 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="skyShip" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0ea5e9"/>
              <stop offset="65%" stop-color="#7dd3fc"/>
              <stop offset="100%" stop-color="#fef3c7"/>
            </linearGradient>
            <linearGradient id="seaShip" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0284c7"/>
              <stop offset="100%" stop-color="#0f4c81"/>
            </linearGradient>
          </defs>
          <rect width="420" height="128" fill="url(#skyShip)"/>
          <!-- Sun glow -->
          <circle cx="348" cy="30" r="24" fill="#fde68a" opacity="0.35" class="sc-pulse-slow"/>
          <circle cx="348" cy="30" r="14" fill="#fef08a"/>
          <!-- Clouds -->
          <g class="sc-cloud sc-cloud-a" fill="#fff" opacity="0.86">
            <ellipse cx="64" cy="24" rx="22" ry="8"/><ellipse cx="78" cy="20" rx="14" ry="8"/>
          </g>
          <g class="sc-cloud sc-cloud-b" fill="#fff" opacity="0.72">
            <ellipse cx="230" cy="18" rx="18" ry="6"/><ellipse cx="244" cy="15" rx="12" ry="6"/>
          </g>
          <!-- Seagulls -->
          <g class="sc-bird" stroke="#1e293b" stroke-width="1.6" fill="none" stroke-linecap="round">
            <path d="M168 34 Q173 29 178 34 Q183 29 188 34"/>
            <path d="M196 26 Q200 22 204 26 Q208 22 212 26"/>
          </g>
          <!-- Lighthouse far right -->
          <g transform="translate(382,42)">
            <polygon class="sc-beacon" points="6,6 -90,-18 -90,22" fill="#fef08a" opacity="0.22"/>
            <path d="M0 40 L3 8 L11 8 L14 40 Z" fill="#f8fafc"/>
            <rect x="2" y="20" width="10" height="7" fill="#dc2626"/>
            <rect x="4" y="4" width="6" height="5" fill="#fef08a"/>
            <path d="M2 4 L7 -1 L12 4 Z" fill="#1e293b"/>
          </g>
          <!-- Back ocean wave -->
          <path class="sc-wave sc-wave-back" d="M-80 86 Q-40 76 0 86 T80 86 T160 86 T240 86 T320 86 T400 86 T480 86 T560 86 L560 128 L-80 128 Z" fill="url(#seaShip)"/>
          <!-- Sailing Container Ship -->
          <g class="sc-ship-sail">
            ${renderShipGroup(0, 82, 1.05)}
          </g>
          <!-- Bobbing Buoy -->
          <g class="sc-buoy" transform="translate(68,94)">
            <path d="M-5 2 L5 2 L3 -7 L-3 -7 Z" fill="#ef4444"/>
            <circle cx="0" cy="-9" r="2.2" fill="#fef08a"/>
          </g>
          <!-- Front ocean wave -->
          <path class="sc-wave sc-wave-front" d="M-80 100 Q-40 91 0 100 T80 100 T160 100 T240 100 T320 100 T400 100 T480 100 T560 100 L560 128 L-80 128 Z" fill="#0369a1" opacity="0.82"/>
          <path class="sc-wave sc-wave-crest" d="M-80 112 Q-40 105 0 112 T80 112 T160 112 T240 112 T320 112 T400 112 T480 112 T560 112" stroke="rgba(255,255,255,0.45)" stroke-width="2" fill="none"/>
        </svg>
      `;

    case 'highway-truck':
      return `
        <svg class="live-scene-svg" viewBox="0 0 420 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="skyRoad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0284c7"/>
              <stop offset="70%" stop-color="#bae6fd"/>
              <stop offset="100%" stop-color="#fef3c7"/>
            </linearGradient>
          </defs>
          <rect width="420" height="128" fill="url(#skyRoad)"/>
          <!-- Sun & clock -->
          <circle cx="62" cy="28" r="15" fill="#fde047"/>
          <g transform="translate(368,28)">
            <circle r="15" fill="#fff" stroke="#0f766e" stroke-width="2.5"/>
            <line class="sc-clock-hand" x1="0" y1="0" x2="0" y2="-9" stroke="#dc2626" stroke-width="2" stroke-linecap="round"/>
            <line x1="0" y1="0" x2="6" y2="0" stroke="#0f172a" stroke-width="2" stroke-linecap="round"/>
            <circle r="2" fill="#0f172a"/>
          </g>
          <!-- Clouds -->
          <g class="sc-cloud sc-cloud-a" fill="#fff" opacity="0.88">
            <ellipse cx="145" cy="22" rx="20" ry="7"/><ellipse cx="160" cy="18" rx="13" ry="7"/>
          </g>
          <!-- Distant rolling desert/hills -->
          <path d="M0 84 Q70 52 150 76 T310 68 T420 82 L420 96 L0 96 Z" fill="#d6d3d1" opacity="0.65"/>
          <path d="M0 88 Q90 66 200 84 T420 78 L420 96 L0 96 Z" fill="#86efac" opacity="0.5"/>
          <!-- Moving roadside trees & lamps -->
          <g class="sc-scenery-scroll">
            <g transform="translate(40,56)">
              <rect x="6" y="18" width="4" height="18" fill="#78350f"/>
              <circle cx="8" cy="14" r="11" fill="#15803d"/>
            </g>
            <g transform="translate(150,52)">
              <rect x="7" y="14" width="3" height="28" fill="#475569"/>
              <path d="M8 14 L18 14" stroke="#475569" stroke-width="2.5"/>
              <circle cx="18" cy="16" r="3" fill="#fef08a"/>
            </g>
            <g transform="translate(260,58)">
              <rect x="6" y="16" width="4" height="18" fill="#78350f"/>
              <circle cx="8" cy="12" r="10" fill="#16a34a"/>
            </g>
            <g transform="translate(380,52)">
              <rect x="7" y="14" width="3" height="28" fill="#475569"/>
              <path d="M8 14 L18 14" stroke="#475569" stroke-width="2.5"/>
              <circle cx="18" cy="16" r="3" fill="#fef08a"/>
            </g>
            <!-- Repeat for seamless wrap -->
            <g transform="translate(460,56)">
              <rect x="6" y="18" width="4" height="18" fill="#78350f"/>
              <circle cx="8" cy="14" r="11" fill="#15803d"/>
            </g>
            <g transform="translate(570,52)">
              <rect x="7" y="14" width="3" height="28" fill="#475569"/>
              <path d="M8 14 L18 14" stroke="#475569" stroke-width="2.5"/>
              <circle cx="18" cy="16" r="3" fill="#fef08a"/>
            </g>
          </g>
          <!-- Highway Road -->
          <rect x="0" y="92" width="420" height="36" fill="#334155"/>
          <rect x="0" y="92" width="420" height="4" fill="#94a3b8"/>
          <line class="sc-road-dashes" x1="0" y1="112" x2="420" y2="112" stroke="#fde68a" stroke-width="3.5" stroke-dasharray="22 22"/>
          <!-- Driving Truck -->
          ${renderTruckGroup(146, 94, 1.08, '#0f766e')}
        </svg>
      `;

    case 'packing-conveyor':
      return `
        <svg class="live-scene-svg" viewBox="0 0 420 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="420" height="128" fill="#f1f5f9"/>
          <!-- Warehouse grid backdrop -->
          <rect x="0" y="0" width="420" height="92" fill="#e2e8f0" opacity="0.5"/>
          <path d="M24 92 L24 22 L114 22 L114 92" fill="#cbd5e1"/>
          <rect x="34" y="34" width="22" height="16" rx="2" fill="#f59e0b"/>
          <rect x="60" y="34" width="22" height="16" rx="2" fill="#0f766e"/>
          <rect x="86" y="34" width="20" height="16" rx="2" fill="#0284c7"/>
          <rect x="34" y="58" width="22" height="16" rx="2" fill="#ef4444"/>
          <rect x="60" y="58" width="22" height="16" rx="2" fill="#f59e0b"/>
          <!-- Scanner Arch -->
          <rect x="194" y="26" width="10" height="66" rx="2" fill="#0f172a"/>
          <rect x="180" y="20" width="38" height="12" rx="3" fill="#0f766e"/>
          <line class="sc-laser" x1="199" y1="32" x2="199" y2="82" stroke="#ef4444" stroke-width="3" opacity="0.7"/>
          <!-- Conveyor belt -->
          <rect x="20" y="80" width="275" height="14" rx="7" fill="#334155"/>
          <g fill="#94a3b8" class="sc-rollers">
            <circle cx="38" cy="87" r="4"/><circle cx="72" cy="87" r="4"/><circle cx="106" cy="87" r="4"/>
            <circle cx="140" cy="87" r="4"/><circle cx="174" cy="87" r="4"/><circle cx="208" cy="87" r="4"/>
            <circle cx="242" cy="87" r="4"/><circle cx="276" cy="87" r="4"/>
          </g>
          <!-- Moving cartons -->
          <g class="sc-box-slide sc-box-1">
            <rect x="0" y="56" width="30" height="24" rx="3" fill="#d97706"/>
            <rect x="6" y="61" width="14" height="6" rx="1" fill="#fff"/>
          </g>
          <g class="sc-box-slide sc-box-2">
            <rect x="0" y="54" width="32" height="26" rx="3" fill="#b45309"/>
            <rect x="12" y="54" width="8" height="26" fill="#fde68a" opacity="0.65"/>
            <rect x="5" y="61" width="12" height="6" rx="1" fill="#fff"/>
          </g>
          <g class="sc-box-slide sc-box-3">
            <rect x="0" y="58" width="28" height="22" rx="3" fill="#0f766e"/>
            <rect x="5" y="63" width="12" height="5" rx="1" fill="#fff"/>
          </g>
          <!-- Waiting Dock Truck -->
          ${renderTruckGroup(302, 92, 0.92, '#0284c7')}
          <!-- Floor -->
          <rect x="0" y="102" width="420" height="26" fill="#64748b"/>
        </svg>
      `;

    case 'handover-clipboard':
      return `
        <svg class="live-scene-svg" viewBox="0 0 420 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="420" height="128" fill="#fef3c7"/>
          <rect x="0" y="96" width="420" height="32" fill="#e2e8f0"/>
          <!-- Idling Delivery Van -->
          ${renderTruckGroup(252, 86, 0.95, '#0f766e')}
          <!-- Clipboard Document -->
          <g transform="translate(56,14)">
            <rect x="0" y="6" width="118" height="94" rx="8" fill="#78350f"/>
            <rect x="7" y="13" width="104" height="80" rx="4" fill="#fffdf7"/>
            <rect x="36" y="-2" width="46" height="15" rx="4" fill="#d97706"/>
            <line x1="18" y1="30" x2="96" y2="30" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
            <line x1="18" y1="43" x2="88" y2="43" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
            <line x1="18" y1="56" x2="72" y2="56" stroke="#cbd5e1" stroke-width="3" stroke-linecap="round"/>
            <!-- Live signature wave -->
            <path class="sc-sign-path" d="M20 77 Q32 66 42 78 T64 74 T82 77" stroke="#0284c7" stroke-width="2.5" fill="none" stroke-linecap="round"/>
          </g>
          <!-- Animated Approval Stamp -->
          <g class="sc-stamp" transform="translate(154,68)">
            <circle r="22" fill="rgba(16,185,129,0.16)" stroke="#059669" stroke-width="3" stroke-dasharray="5 3"/>
            <text x="0" y="5" text-anchor="middle" fill="#059669" font-size="11" font-weight="800">OK ✓</text>
          </g>
          <!-- Floating pen -->
          <g class="sc-pen-bob" transform="translate(120,44)">
            <rect x="0" y="0" width="8" height="32" rx="3" fill="#1e293b" transform="rotate(28)"/>
            <polygon points="0,0 4,-8 8,0" fill="#f59e0b" transform="translate(-14,27) rotate(28)"/>
          </g>
        </svg>
      `;

    case 'dispatch-radar':
      return `
        <svg class="live-scene-svg" viewBox="0 0 420 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="skyComm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0f172a"/>
              <stop offset="100%" stop-color="#1e3a5f"/>
            </linearGradient>
          </defs>
          <rect width="420" height="128" fill="url(#skyComm)"/>
          <!-- Ground -->
          <rect x="0" y="98" width="420" height="30" fill="#0f766e" opacity="0.45"/>
          <!-- Dashed email arc -->
          <path d="M74 68 Q210 4 346 66" stroke="#38bdf8" stroke-width="2.5" stroke-dasharray="7 6" fill="none" opacity="0.75"/>
          <!-- Store Building (Left) -->
          <g transform="translate(36,48)">
            <rect x="0" y="14" width="66" height="38" rx="4" fill="#f8fafc"/>
            <rect x="-4" y="8" width="74" height="12" rx="3" fill="#f59e0b"/>
            <rect x="24" y="28" width="18" height="24" rx="2" fill="#0284c7"/>
            <rect x="6" y="28" width="12" height="12" rx="1.5" fill="#bae6fd"/>
            <rect x="48" y="28" width="12" height="12" rx="1.5" fill="#bae6fd"/>
          </g>
          <!-- Logistics Tower (Right) -->
          <g transform="translate(324,36)">
            <circle class="sc-ping sc-ping-1" cx="28" cy="14" r="14" fill="none" stroke="#38bdf8" stroke-width="2"/>
            <circle class="sc-ping sc-ping-2" cx="28" cy="14" r="14" fill="none" stroke="#38bdf8" stroke-width="2"/>
            <rect x="20" y="22" width="16" height="42" rx="3" fill="#e2e8f0"/>
            <rect x="6" y="8" width="44" height="18" rx="4" fill="#0284c7"/>
            <circle cx="28" cy="4" r="4" fill="#f59e0b"/>
          </g>
          <!-- Flying Paper Plane Email -->
          <g class="sc-mail-fly">
            <polygon points="-14,-8 18,0 -14,8 -7,0" fill="#fef08a"/>
            <polygon points="-7,0 18,0 -14,8" fill="#f59e0b"/>
          </g>
          <!-- WhatsApp Ping Bubble -->
          <g class="sc-chat-pop" transform="translate(182,76)">
            <rect x="0" y="0" width="56" height="24" rx="12" fill="#10b981"/>
            <text x="28" y="16" text-anchor="middle" fill="#fff" font-size="11" font-weight="800">OK ✓✓</text>
          </g>
        </svg>
      `;

    case 'cargo-express':
      return `
        <svg class="live-scene-svg" viewBox="0 0 420 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="skyTri" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#38bdf8"/>
              <stop offset="60%" stop-color="#bae6fd"/>
              <stop offset="100%" stop-color="#fef9c3"/>
            </linearGradient>
          </defs>
          <rect width="420" height="128" fill="url(#skyTri)"/>
          <!-- Flying cargo plane top -->
          <g transform="translate(0,22)">${renderPlaneGroup()}</g>
          <!-- Middle bay + ship -->
          <rect x="0" y="54" width="420" height="42" fill="#0284c7"/>
          <path class="sc-wave sc-wave-back" d="M-80 62 Q-40 56 0 62 T80 62 T160 62 T240 62 T320 62 T400 62 T480 62 L480 96 L-80 96 Z" fill="#0369a1"/>
          <g class="sc-ship-sail-slow">${renderShipGroup(0, 68, 0.72)}</g>
          <!-- Lower road + van -->
          <rect x="0" y="96" width="420" height="32" fill="#334155"/>
          <line class="sc-road-dashes" x1="0" y1="112" x2="420" y2="112" stroke="#fde68a" stroke-width="2.5" stroke-dasharray="16 18"/>
          <g class="sc-truck-zoom">${renderTruckGroup(0, 102, 0.62, '#dc2626')}</g>
          <!-- Sweeping Magnifier Scanner -->
          <g class="sc-scanner-sweep">
            <circle cx="0" cy="64" r="24" fill="rgba(255,255,255,0.16)" stroke="#fef08a" stroke-width="3.5"/>
            <line x1="16" y1="80" x2="32" y2="96" stroke="#f59e0b" stroke-width="5" stroke-linecap="round"/>
          </g>
        </svg>
      `;

    case 'store-shuttle':
      return `
        <svg class="live-scene-svg" viewBox="0 0 420 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="420" height="128" fill="#fef9c3"/>
          <rect x="0" y="92" width="420" height="36" fill="#475569"/>
          <line class="sc-road-dashes" x1="0" y1="110" x2="420" y2="110" stroke="#fff" stroke-width="2.5" stroke-dasharray="14 14" opacity="0.6"/>
          <!-- Origin Store A -->
          <g transform="translate(22,34)">
            <rect x="0" y="14" width="68" height="44" rx="4" fill="#fff"/>
            <rect x="-4" y="8" width="76" height="14" rx="3" fill="#0f766e"/>
            <text x="34" y="19" text-anchor="middle" fill="#fff" font-size="9" font-weight="800">STORE A</text>
            <rect x="24" y="34" width="20" height="24" rx="2" fill="#0284c7"/>
          </g>
          <!-- Facilitating Store B -->
          <g transform="translate(330,34)">
            <rect x="0" y="14" width="68" height="44" rx="4" fill="#fff"/>
            <rect x="-4" y="8" width="76" height="14" rx="3" fill="#d97706"/>
            <text x="34" y="19" text-anchor="middle" fill="#fff" font-size="9" font-weight="800">STORE B</text>
            <rect x="24" y="34" width="20" height="24" rx="2" fill="#f59e0b"/>
          </g>
          <!-- Back-and-forth TEMP shuttle van -->
          <g class="sc-shuttle-run">
            ${renderTruckGroup(0, 92, 0.85, '#d97706')}
            <rect x="8" y="64" width="38" height="14" rx="4" fill="#1e293b"/>
            <text x="27" y="74" text-anchor="middle" fill="#fde68a" font-size="8" font-weight="800">TEMP</text>
          </g>
        </svg>
      `;

    case 'tracking-radar':
      return `
        <svg class="live-scene-svg" viewBox="0 0 420 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <rect width="420" height="128" fill="#0b1d2e"/>
          <!-- Map grid -->
          <g stroke="rgba(56,189,248,0.16)" stroke-width="1">
            <line x1="0" y1="32" x2="420" y2="32"/><line x1="0" y1="64" x2="420" y2="64"/><line x1="0" y1="96" x2="420" y2="96"/>
            <line x1="70" y1="0" x2="70" y2="128"/><line x1="140" y1="0" x2="140" y2="128"/><line x1="210" y1="0" x2="210" y2="128"/>
            <line x1="280" y1="0" x2="280" y2="128"/><line x1="350" y1="0" x2="350" y2="128"/>
          </g>
          <!-- Radar sweep circle -->
          <g transform="translate(210,64)">
            <circle r="54" fill="none" stroke="rgba(16,185,129,0.28)" stroke-width="1.5"/>
            <circle r="34" fill="none" stroke="rgba(16,185,129,0.22)" stroke-width="1.5"/>
            <path class="sc-radar-arm" d="M0 0 L54 0 A54 54 0 0 0 38 -38 Z" fill="rgba(16,185,129,0.28)"/>
          </g>
          <!-- Route line -->
          <path d="M58 84 Q150 28 242 74 T364 44" stroke="#38bdf8" stroke-width="3" stroke-dasharray="8 6" fill="none"/>
          <!-- Origin & Destination pins -->
          <circle cx="58" cy="84" r="7" fill="#10b981"/>
          <circle cx="364" cy="44" r="7" fill="#f59e0b"/>
          <circle class="sc-ping sc-ping-1" cx="364" cy="44" r="10" fill="none" stroke="#f59e0b" stroke-width="2"/>
          <!-- Moving GPS Truck Dot -->
          <g class="sc-gps-dot">
            <circle r="10" fill="#ef4444" opacity="0.28"/>
            <circle r="5" fill="#fef08a"/>
          </g>
          <rect x="14" y="12" width="76" height="22" rx="11" fill="rgba(239,68,68,0.2)" stroke="#ef4444" stroke-width="1.2"/>
          <text x="52" y="27" text-anchor="middle" fill="#fecaca" font-size="10" font-weight="800">● 48h LIVE</text>
        </svg>
      `;

    case 'vault-shield':
      return `
        <svg class="live-scene-svg" viewBox="0 0 420 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="skyGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#0f766e"/>
              <stop offset="100%" stop-color="#1e3a5f"/>
            </linearGradient>
          </defs>
          <rect width="420" height="128" fill="url(#skyGold)"/>
          <!-- Rotating rays -->
          <g transform="translate(210,64)">
            <g class="sc-rays" opacity="0.16">
              <polygon points="0,0 -24,-90 24,-90" fill="#fde68a"/>
              <polygon points="0,0 90,-24 90,24" fill="#fde68a"/>
              <polygon points="0,0 -24,90 24,90" fill="#fde68a"/>
              <polygon points="0,0 -90,-24 -90,24" fill="#fde68a"/>
            </g>
          </g>
          <!-- Stacked safe cartons -->
          <g transform="translate(64,66)">
            <rect x="0" y="14" width="38" height="28" rx="3" fill="#d97706"/>
            <rect x="42" y="14" width="38" height="28" rx="3" fill="#f59e0b"/>
            <rect x="20" y="-14" width="38" height="28" rx="3" fill="#b45309"/>
          </g>
          <g transform="translate(280,66)">
            <rect x="0" y="14" width="38" height="28" rx="3" fill="#0284c7"/>
            <rect x="42" y="14" width="38" height="28" rx="3" fill="#10b981"/>
            <rect x="20" y="-14" width="38" height="28" rx="3" fill="#0ea5e9"/>
          </g>
          <!-- Center Floating Golden Shield -->
          <g class="sc-shield-float" transform="translate(210,64)">
            <path d="M0 -42 L34 -28 L30 12 Q24 34 0 44 Q-24 34 -30 12 L-34 -28 Z" fill="#f59e0b" stroke="#fef08a" stroke-width="3"/>
            <path d="M0 -30 L22 -20 L19 9 Q15 24 0 32 Q-15 24 -19 9 L-22 -20 Z" fill="#0f766e"/>
            <path d="M-11 2 L-2 11 L13 -7" stroke="#fef08a" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
          </g>
          <!-- Orbiting stars -->
          <text class="sc-star-orbit" x="150" y="34" fill="#fde68a" font-size="14">★</text>
          <text class="sc-star-orbit sc-star-2" x="268" y="38" fill="#fde68a" font-size="12">✦</text>
        </svg>
      `;

    default: // 'overview' (TOC Intro)
      return `
        <svg class="live-scene-svg" viewBox="0 0 420 128" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="skyAll" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#0284c7"/>
              <stop offset="58%" stop-color="#7dd3fc"/>
              <stop offset="100%" stop-color="#fef3c7"/>
            </linearGradient>
          </defs>
          <rect width="420" height="128" fill="url(#skyAll)"/>
          <circle cx="358" cy="24" r="14" fill="#fef08a"/>
          <g class="sc-cloud sc-cloud-a" fill="#fff" opacity="0.86">
            <ellipse cx="90" cy="20" rx="22" ry="7"/><ellipse cx="105" cy="16" rx="13" ry="7"/>
          </g>
          <!-- Flying plane -->
          <g transform="translate(0,28)">${renderPlaneGroup()}</g>
          <!-- Bay + Sailing ship -->
          <path class="sc-wave sc-wave-back" d="M-80 72 Q-40 65 0 72 T80 72 T160 72 T240 72 T320 72 T400 72 T480 72 L480 100 L-80 100 Z" fill="#0284c7"/>
          <g class="sc-ship-sail-slow">${renderShipGroup(0, 74, 0.78)}</g>
          <path class="sc-wave sc-wave-front" d="M-80 86 Q-40 79 0 86 T80 86 T160 86 T240 86 T320 86 T400 86 T480 86 L480 100 L-80 100 Z" fill="#0369a1" opacity="0.85"/>
          <!-- Coastal Highway + Driving Truck -->
          <rect x="0" y="96" width="420" height="32" fill="#334155"/>
          <line class="sc-road-dashes" x1="0" y1="112" x2="420" y2="112" stroke="#fde68a" stroke-width="2.5" stroke-dasharray="16 18"/>
          <g class="sc-truck-zoom">${renderTruckGroup(0, 102, 0.68, '#0f766e')}</g>
        </svg>
      `;
  }
}

export function renderLiveScene(chapterId) {
  const meta = SCENE_MAP[chapterId] || SCENE_MAP.intro;
  return `
    <button
      type="button"
      class="live-scene-stage"
      data-live-scene="${chapterId}"
      data-scene-sound="${meta.sound}"
      data-scene-burst="${meta.burst}"
      aria-label="${meta.label} — ${meta.hint}"
    >
      ${buildSvg(meta.id)}
      <span class="live-scene-badge">
        <span class="live-dot"></span>
        <span>${meta.label}</span>
      </span>
      <span class="live-scene-hint">${meta.hint}</span>
    </button>
  `;
}

export function bindLiveScenes(root) {
  root.querySelectorAll('[data-live-scene]').forEach((stage) => {
    stage.addEventListener('click', (e) => {
      const id = stage.dataset.liveScene;
      const snd = stage.dataset.sceneSound;
      const burst = stage.dataset.sceneBurst || 'વાહ!';

      stage.classList.remove('is-boost');
      void stage.offsetWidth;
      stage.classList.add('is-boost');
      window.setTimeout(() => stage.classList.remove('is-boost'), 1100);

      if (snd === 'horn') playShipHorn();
      else if (snd === 'honk') playTruckHonk();
      else if (snd === 'ping') playRadarPing();
      else if (snd === 'stamp') playStampThud();
      else if (snd === 'success') playSuccess();
      else playClick();
    });
  });
}
