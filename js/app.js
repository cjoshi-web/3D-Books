import { BOOK_CONFIG } from './core/config.js';
import { icon } from './core/icons.js';
import { state, persistPrefs } from './core/state.js';
import { playClick } from './core/sound.js';
import { initPWA } from './core/pwa.js';
import { createBookEngine } from './engine/bookEngine.js';
import { renderTopBar, renderToolbar, renderDrawer, buildSearchIndex } from './engine/toolbar.js';

function applyTheme(themeId) {
  state.theme = themeId;
  document.documentElement.setAttribute('data-theme', themeId);
  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute(
      'content',
      themeId === 'dark' ? '#0f1720' : themeId === 'cream' ? '#efe5d5' : '#0f766e'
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

  applyTheme(state.theme);
  const scale = BOOK_CONFIG.fontScales[state.fontScaleIndex] || 1;
  document.documentElement.style.setProperty('--reader-font-scale', String(scale));

  root.innerHTML = `
    <div class="app-shell">
      <header class="topbar" id="app-topbar"></header>
      <div id="offline-banner" class="offline-banner hidden">ઓફલાઇન મોડ — સાચવેલું પુસ્તક ખૂલી રહ્યું છે</div>
      <main class="book-stage" id="book-stage"></main>
      <nav class="reader-toolbar hidden" id="reader-toolbar" aria-label="વાંચન ટૂલબાર"></nav>
      <div id="drawer-root"></div>
      <div id="glossary-popup-root"></div>
    </div>
  `;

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

  const syncChrome = () => {
    renderTopBar(topbarEl, {
      onGoHome: () => engine.closeToCover(),
      onOpenDrawer: openDrawer,
      onInstallClick: () => {
        if (state.isOpen) engine.closeToCover();
        else engine.goToPage(0);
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
    onSetTheme: (themeId) => {
      playClick();
      applyTheme(themeId);
      syncChrome();
    }
  };

  engine = createBookEngine(stageEl, callbacks);
  searchIndex = buildSearchIndex(engine.pages);
  engine.render(null);

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea')) return;
    if (e.key === 'Escape') {
      if (state.activeDrawer) closeDrawer();
      if (state.activeGlossaryTerm) openGlossary(null);
      return;
    }
    if (!state.isOpen || state.activeDrawer) return;
    if (e.key === 'ArrowRight') engine.nextPage();
    if (e.key === 'ArrowLeft') engine.prevPage();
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
