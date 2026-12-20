import { BOOK_CONFIG } from './core/config.js';
import { icon } from './core/icons.js';
import { state, persistPrefs } from './core/state.js';
import {
  playClick,
  playMagicOpen,
  playShipHorn,
  playTruckHonk,
  playRadarPing,
  playStampThud,
  playSuccess
} from './core/sound.js';
import { initPWA } from './core/pwa.js';
import { createBookEngine } from './engine/bookEngine.js';
import { createPopupBook3D } from './engine/popupBook3D.js';
import { setClayTheme } from './engine/clayPopup.js';
import { renderTopBar, renderToolbar, renderDrawer, buildSearchIndex, closeToolsPopover } from './engine/toolbar.js';

let popup3D = null;

function playChapterSurpriseSound(chKey) {
  if (chKey === 'ch-04' || chKey === 'intro') playShipHorn();
  else if (chKey === 'ch-06' || chKey === 'ch-07') playTruckHonk();
  else if (chKey === 'ch-02') playStampThud();
  else if (chKey === 'ch-09') playSuccess();
  else playRadarPing();
}

function getChapterKeyForPage(pageIdx) {
  if (pageIdx < 2) return 'intro';
  const chNum = Math.floor((pageIdx - 2) / 2) + 1;
  return `ch-${String(Math.min(9, Math.max(1, chNum))).padStart(2, '0')}`;
}

function applyTheme(themeId) {
  state.theme = themeId;
  document.documentElement.setAttribute('data-theme', themeId);
  popup3D?.setTheme(themeId);
  setClayTheme(themeId);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute(
      'content',
      themeId === 'dark' ? '#0a1426' : themeId === 'vintage' ? '#121319' : themeId === 'cream' ? '#cfbfb0' : '#2c7ec1'
    );
  }
  persistPrefs();
}

function showToast(msg) {
  const existing = document.querySelector('#app-toast');
  if (existing) existing.remove();
  const el = document.createElement('div');
  el.id = 'app-toast';
  el.className = 'toast';
  el.textContent = msg;
  document.body.appendChild(el);
  window.setTimeout(() => el.remove(), 2200);
}

function renderGlossaryPopup(root, entry, onClose) {
  if (!entry) {
    root.innerHTML = '';
    return;
  }
  root.innerHTML = `
    <div class="glossary-popup" role="dialog" aria-label="${entry.term}">
      <div class="glossary-popup-head">
        <strong style="color:var(--accent-primary); font-size:0.94rem;">${entry.term}</strong>
        <button type="button" class="btn-icon" style="width:30px;height:30px;" id="gl-close" aria-label="બંધ કરો">${icon('x', 16)}</button>
      </div>
      <div style="font-size:0.88rem; color:var(--ink-secondary); line-height:1.58;">${entry.short}</div>
    </div>
  `;
  root.querySelector('#gl-close')?.addEventListener('click', onClose);
}

function boot() {
  const root = document.querySelector('#root');
  if (!root) return;

  root.innerHTML = `
    <div id="magic-canvas-host" aria-label="ઇન્ટરેક્ટિવ 3D પોપ-અપ પુસ્તક"></div>
    <div class="app-shell">
      <header class="topbar" id="app-topbar"></header>
      <div id="offline-banner" class="offline-banner hidden">ઓફલાઇન મોડ — સાચવેલું પુસ્તક ખૂલી રહ્યું છે</div>
      <main class="book-stage" id="book-stage"></main>
      <nav class="reader-toolbar hidden" id="reader-toolbar" aria-label="વાંચન ટૂલબાર"></nav>
      <div id="drawer-root"></div>
      <div id="glossary-popup-root"></div>
    </div>
  `;

  const canvasHost = root.querySelector('#magic-canvas-host');
  const topbarEl = root.querySelector('#app-topbar');
  const stageEl = root.querySelector('#book-stage');
  const toolbarEl = root.querySelector('#reader-toolbar');
  const drawerRoot = root.querySelector('#drawer-root');
  const glossaryRoot = root.querySelector('#glossary-popup-root');
  const offlineBanner = root.querySelector('#offline-banner');

  let engine;
  let searchIndex = [];

  const openDrawer = (kind) => {
    state.activeDrawer = kind;
    renderDrawer(drawerRoot, engine, searchIndex, callbacks);
  };

  const closeDrawer = () => {
    state.activeDrawer = null;
    renderDrawer(drawerRoot, engine, searchIndex, callbacks);
  };

  const openGlossary = (entry) => {
    state.activeGlossaryTerm = entry;
    renderGlossaryPopup(glossaryRoot, entry, () => {
      state.activeGlossaryTerm = null;
      renderGlossaryPopup(glossaryRoot, null, () => {});
    });
  };

  const syncModeClasses = () => {
    const mode = state.viewMode || 'cover';
    document.body.dataset.viewMode = mode;
    canvasHost?.classList.toggle('is-interactive', mode !== 'read');
    popup3D?.setMode(mode);
  };

  const syncChrome = () => {
    syncModeClasses();
    renderTopBar(topbarEl, {
      onGoHome: () => engine.closeToCover(),
      onOpenDrawer: openDrawer,
      onToggle3D: () => {
        if (state.viewMode === 'read') engine.showPopupMode();
        else if (state.viewMode === 'popup') engine.showReadMode();
      },
      onInstallClick: () => {
        if (state.viewMode === 'cover') engine.openToPopup();
        else engine.closeToCover();
      }
    });
    renderToolbar(toolbarEl, engine, callbacks);
  };

  const callbacks = {
    onStateSync: syncChrome,
    onOpenDrawer: openDrawer,
    onCloseDrawer: closeDrawer,
    onOpenGlossary: openGlossary,
    onToast: showToast,
    onMagicBurst: (strength) => popup3D?.burst(strength),
    on3DFlip: (dir, pageIdx, titleText) => {
      popup3D?.flipPage(dir, getChapterKeyForPage(pageIdx), titleText);
    },
    on3DChapter: (pageIdx, titleText) => {
      popup3D?.setChapter(getChapterKeyForPage(pageIdx), titleText);
    },
    onSetTheme: (themeId) => {
      playClick();
      applyTheme(themeId);
      popup3D?.burst(0.5);
      syncChrome();
    }
  };

  // Mount real local Three.js Floating 3D Paper-Cut Pop-Up Book!
  popup3D = createPopupBook3D(canvasHost, {
    initialTheme: state.theme,
    onBookClickOpen: () => {
      playMagicOpen();
      engine?.openToPopup(state.pageIndex > 0 ? state.pageIndex : 0);
    },
    onPopupClick: (chKey) => {
      playChapterSurpriseSound(chKey);
    }
  });

  applyTheme(state.theme);
  const scale = BOOK_CONFIG.fontScales[state.fontScaleIndex] || 1;
  document.documentElement.style.setProperty('--reader-font-scale', String(scale));

  engine = createBookEngine(stageEl, callbacks);
  searchIndex = buildSearchIndex(engine.pages);
  engine.render(null);

  window.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea')) return;
    if (e.key === 'Escape') {
      closeToolsPopover();
      document.querySelector('#excel-modal-backdrop')?.remove();
      if (state.activeDrawer) closeDrawer();
      if (state.activeGlossaryTerm) openGlossary(null);
      return;
    }
    if (state.activeDrawer) return;
    if (state.viewMode === 'cover' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      engine.openToPopup();
      return;
    }
    if (state.viewMode === 'cover') return;
    if (e.key === 'ArrowRight') engine.nextPage();
    if (e.key === 'ArrowLeft') engine.prevPage();
  });

  document.addEventListener('click', (e) => {
    if (!e.target.closest('#tools-popover') && !e.target.closest('#tl-more')) {
      closeToolsPopover();
    }
  });

  document.addEventListener('fullscreenchange', syncChrome);

  initPWA({
    onInstallStateChange: () => syncChrome(),
    onConnectivityChange: (online) => {
      offlineBanner.classList.toggle('hidden', online);
    }
  });
}

boot();
