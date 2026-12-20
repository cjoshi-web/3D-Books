import { BOOK_CONFIG } from '../core/config.js';
import { CHAPTERS } from '../../content/book-index.js';
import { GLOSSARY_TERMS } from '../../content/glossary-data.js';
import { icon } from '../core/icons.js';
import { state, persistPrefs, toggleBookmark, setNote } from '../core/state.js';
import { setSoundEnabled, playClick, playSuccess } from '../core/sound.js';
import { canInstall, triggerInstall } from '../core/pwa.js';

let toolsMenuOpen = false;

export function closeToolsPopover() {
  if (!toolsMenuOpen) return;
  toolsMenuOpen = false;
  document.querySelector('#tools-popover')?.remove();
}

export function buildSearchIndex() {
  const entries = [];
  CHAPTERS.forEach((ch, idx) => {
    const textParts = [
      ch.title,
      ch.subtitle,
      ch.leftPage.title,
      ch.leftPage.lead || '',
      ch.rightPage.title,
      ch.rightPage.lead || ''
    ];
    const pushBlocks = (blocks = []) => {
      blocks.forEach((b) => {
        if (b.text) textParts.push(b.text);
        if (b.label) textParts.push(b.label);
        if (b.items) textParts.push(b.items.join(' '));
        if (b.groups) {
          b.groups.forEach((g) => {
            textParts.push(g.label);
            g.rows.forEach((r) => textParts.push(`${r.type} ${r.to} ${r.cc} ${r.timeline}`));
          });
        }
        if (b.points) b.points.forEach((p) => textParts.push(`${p.title} ${p.body}`));
      });
    };
    pushBlocks(ch.leftPage.blocks);
    pushBlocks(ch.rightPage.blocks);

    entries.push({
      title: `પ્રકરણ ${ch.number}: ${ch.title}`,
      subtitle: ch.subtitle,
      pageIdx: idx * 2 + 2,
      haystack: textParts.join(' ').replace(/<[^>]+>/g, ' ').toLowerCase()
    });
  });

  Object.values(GLOSSARY_TERMS).forEach((entry) => {
    entries.push({
      title: `શબ્દકોશ · ${entry.term}`,
      subtitle: entry.short,
      glossaryEntry: entry,
      haystack: `${entry.term} ${entry.short}`.toLowerCase()
    });
  });

  return entries;
}

// Whisper-quiet top bar — zero clutter, maximum space for the 3D book
export function renderTopBar(topbarEl, { onGoHome, onOpenDrawer, onToggle3D }) {
  const showInstall = canInstall();
  const showModeToggle = state.viewMode === 'read' || state.viewMode === 'popup';

  topbarEl.innerHTML = `
    <button type="button" class="topbar-brand" id="tb-brand">
      ${icon('bookOpen', 19)}
      <span>${BOOK_CONFIG.brand}</span>
    </button>

    <div class="topbar-actions">
      ${
        showModeToggle
          ? `<button type="button" class="xp-chip" id="btn-toggle-3d" title="${state.viewMode === 'read' ? '3D પોપ-અપ જુઓ' : 'પાનું વાંચો'}">
              ${icon(state.viewMode === 'read' ? 'layers3d' : 'bookOpen', 14)}
              <span>${state.viewMode === 'read' ? '3D પોપ-અપ' : 'વાંચો'}</span>
            </button>`
          : ''
      }
      ${
        showInstall
          ? `<button type="button" class="btn-primary btn-compact" id="btn-install-app">${icon('download', 15)}<span>ઇન્સ્ટોલ</span></button>`
          : state.viewMode !== 'cover'
            ? `<button type="button" class="btn-icon" id="btn-top-home" title="કવર પર જાઓ" aria-label="કવર પર જાઓ">${icon('home', 18)}</button>`
            : ''
      }
    </div>
  `;

  topbarEl.querySelector('#tb-brand')?.addEventListener('click', onGoHome);
  topbarEl.querySelector('#btn-top-home')?.addEventListener('click', onGoHome);
  topbarEl.querySelector('#btn-toggle-3d')?.addEventListener('click', () => onToggle3D?.());
  topbarEl.querySelector('#btn-install-app')?.addEventListener('click', () => {
    triggerInstall(() => onOpenDrawer('ios'));
  });
}

function toggleToolsPopover(engine, callbacks) {
  if (toolsMenuOpen) {
    closeToolsPopover();
    return;
  }
  toolsMenuOpen = true;
  const isBookmarked = state.bookmarks.includes(state.pageIndex);
  const scale = Math.round((BOOK_CONFIG.fontScales[state.fontScaleIndex] || 1) * 100);

  const menu = document.createElement('div');
  menu.id = 'tools-popover';
  menu.className = 'tools-popover';
  menu.setAttribute('role', 'menu');
  menu.innerHTML = `
    <button type="button" class="tools-menu-item" data-tool="toc">
      <span class="tools-menu-left">${icon('menu')}<span>અનુક્રમણિકા</span></span>
    </button>
    <button type="button" class="tools-menu-item" data-tool="search">
      <span class="tools-menu-left">${icon('search')}<span>પુસ્તકમાં શોધો</span></span>
    </button>
    <button type="button" class="tools-menu-item" data-tool="glossary">
      <span class="tools-menu-left">${icon('glossary')}<span>શબ્દકોશ</span></span>
    </button>
    <button type="button" class="tools-menu-item" data-tool="bookmark">
      <span class="tools-menu-left">${icon(isBookmarked ? 'bookmarkFilled' : 'bookmark')}<span>${isBookmarked ? 'બુકમાર્ક દૂર કરો' : 'બુકમાર્ક કરો'}</span></span>
    </button>
    <button type="button" class="tools-menu-item" data-tool="notes">
      <span class="tools-menu-left">${icon('note')}<span>મારી નોટ્સ</span></span>
    </button>
    <button type="button" class="tools-menu-item" data-tool="font">
      <span class="tools-menu-left">${icon('type')}<span>અક્ષર કદ</span></span>
      <span class="tabular" style="font-size:0.78rem; color:var(--ink-muted);">${scale}%</span>
    </button>
    <button type="button" class="tools-menu-item" data-tool="cover">
      <span class="tools-menu-left">${icon('home')}<span>કવર પર જાઓ</span></span>
    </button>
    <button type="button" class="tools-menu-item" data-tool="full">
      <span class="tools-menu-left">${icon(document.fullscreenElement ? 'minimize' : 'maximize')}<span>${document.fullscreenElement ? 'ફુલસ્ક્રીન બંધ' : 'ફુલસ્ક્રીન'}</span></span>
    </button>
  `;

  document.body.appendChild(menu);

  menu.querySelectorAll('[data-tool]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const action = btn.dataset.tool;
      closeToolsPopover();

      if (action === 'toc' || action === 'search' || action === 'glossary' || action === 'notes') {
        playClick();
        callbacks.onOpenDrawer(action);
      } else if (action === 'bookmark') {
        const added = toggleBookmark(state.pageIndex);
        if (added) playSuccess();
        else playClick();
        callbacks.onToast(added ? 'પાનું બુકમાર્ક થયું!' : 'બુકમાર્ક દૂર થયું');
        engine.render(null);
      } else if (action === 'font') {
        state.fontScaleIndex = (state.fontScaleIndex + 1) % BOOK_CONFIG.fontScales.length;
        const nextScale = BOOK_CONFIG.fontScales[state.fontScaleIndex];
        document.documentElement.style.setProperty('--reader-font-scale', String(nextScale));
        persistPrefs();
        playClick();
        callbacks.onToast(`અક્ષર કદ: ${Math.round(nextScale * 100)}%`);
      } else if (action === 'cover') {
        engine.closeToCover();
      } else if (action === 'full') {
        playClick();
        if (!document.fullscreenElement) {
          document.documentElement.requestFullscreen?.().catch(() => {});
        } else {
          document.exitFullscreen?.().catch(() => {});
        }
      }
    });
  });
}

// Calm, minimal 6-control floating dock
export function renderToolbar(toolbarEl, engine, callbacks) {
  closeToolsPopover();
  if (state.viewMode === 'cover') {
    toolbarEl.classList.add('hidden');
    return;
  }
  toolbarEl.classList.remove('hidden');

  const mobile = window.innerWidth < 960;
  const pageLabel = mobile
    ? `${state.pageIndex + 1} / ${engine.pages.length}`
    : `${state.pageIndex + 1}–${Math.min(state.pageIndex + 2, engine.pages.length)} / ${engine.pages.length}`;

  const themeButtons = BOOK_CONFIG.themes
    .map(
      (t) => `<button type="button" class="theme-btn ${state.theme === t.id ? 'is-active' : ''}" data-theme-set="${t.id}">${t.label}</button>`
    )
    .join('');

  toolbarEl.innerHTML = `
    <button type="button" class="btn-icon" id="tl-prev" ${state.pageIndex <= 0 ? 'disabled' : ''} title="પાછલું પાનું" aria-label="પાછલું પાનું">${icon('chevronLeft')}</button>
    <button type="button" class="toolbar-page-btn tabular" id="tl-toc" title="અનુક્રમણિકા ખોલો">${pageLabel}</button>
    <button type="button" class="btn-icon" id="tl-next" ${state.pageIndex >= engine.getMaxPageIndex() ? 'disabled' : ''} title="આગળનું પાનું" aria-label="આગળનું પાનું">${icon('chevronRight')}</button>

    <div class="toolbar-sep hide-mobile"></div>
    <div class="theme-segmented hide-mobile" role="group" aria-label="થીમ બદલો">${themeButtons}</div>
    <button type="button" class="btn-icon ${!mobile ? 'hidden' : ''}" id="tl-theme-cycle" title="થીમ બદલો" aria-label="થીમ બદલો">
      ${icon(state.theme === 'dark' || state.theme === 'vintage' ? 'sun' : 'moon')}
    </button>

    <div class="toolbar-sep"></div>
    <button type="button" class="btn-icon ${state.soundEnabled ? 'is-active' : ''}" id="tl-sound" title="અવાજ ચાલુ/બંધ" aria-label="અવાજ ચાલુ/બંધ">${icon(state.soundEnabled ? 'volumeOn' : 'volumeOff')}</button>
    <button type="button" class="btn-icon" id="tl-more" title="વધુ વિકલ્પો" aria-label="વધુ વિકલ્પો">${icon('more')}</button>
  `;

  toolbarEl.querySelector('#tl-prev')?.addEventListener('click', engine.prevPage);
  toolbarEl.querySelector('#tl-next')?.addEventListener('click', engine.nextPage);
  toolbarEl.querySelector('#tl-toc')?.addEventListener('click', () => {
    playClick();
    callbacks.onOpenDrawer('toc');
  });
  toolbarEl.querySelector('#tl-sound')?.addEventListener('click', () => {
    state.soundEnabled = !state.soundEnabled;
    setSoundEnabled(state.soundEnabled);
    persistPrefs();
    if (state.soundEnabled) playClick();
    callbacks.onToast(state.soundEnabled ? 'અવાજ ચાલુ થયો' : 'અવાજ બંધ થયો');
    renderToolbar(toolbarEl, engine, callbacks);
  });
  toolbarEl.querySelector('#tl-theme-cycle')?.addEventListener('click', () => {
    const ids = BOOK_CONFIG.themes.map((t) => t.id);
    const next = ids[(ids.indexOf(state.theme) + 1) % ids.length];
    callbacks.onSetTheme(next);
  });
  toolbarEl.querySelectorAll('[data-theme-set]').forEach((btn) => {
    btn.addEventListener('click', () => callbacks.onSetTheme(btn.dataset.themeSet));
  });
  toolbarEl.querySelector('#tl-more')?.addEventListener('click', (e) => {
    e.stopPropagation();
    playClick();
    toggleToolsPopover(engine, callbacks);
  });
}

export function renderDrawer(drawerRoot, engine, searchIndex, callbacks) {
  closeToolsPopover();
  const kind = state.activeDrawer;
  if (!kind) {
    drawerRoot.innerHTML = '';
    return;
  }

  if (kind === 'ios') {
    drawerRoot.innerHTML = `
      <div class="backdrop is-center" id="drawer-backdrop">
        <div class="modal-card" role="dialog" aria-modal="true" aria-label="iPhone પર ઇન્સ્ટોલ કરો">
          <div class="drawer-header" style="padding:0 0 10px;">
            <h3>iPhone / iPad પર ઇન્સ્ટોલ કરો</h3>
            <button type="button" class="btn-icon" id="drawer-close" aria-label="બંધ કરો">${icon('x')}</button>
          </div>
          <p style="font-size:0.92rem; color:var(--ink-secondary); line-height:1.65;">
            1. Safari ટૂલબારમાં <strong>Share</strong> બટન પર ટેપ કરો.<br/>
            2. નીચે સ્ક્રોલ કરી <strong>Add to Home Screen</strong> પસંદ કરો.<br/>
            3. ઉપર <strong>Add</strong> દબાવો — આ પુસ્તક ઓફલાઇન એપ તરીકે ખૂલશે.
          </p>
          <button type="button" class="btn-primary" id="ios-ok">સમજાઈ ગયું</button>
        </div>
      </div>
    `;
    const close = () => callbacks.onCloseDrawer();
    drawerRoot.querySelector('#drawer-close')?.addEventListener('click', close);
    drawerRoot.querySelector('#ios-ok')?.addEventListener('click', close);
    drawerRoot.querySelector('#drawer-backdrop')?.addEventListener('click', (e) => {
      if (e.target.id === 'drawer-backdrop') close();
    });
    return;
  }

  let title = '';
  let bodyHtml = '';

  if (kind === 'toc') {
    title = 'અનુક્રમણિકા';
    const bookmarksHtml = state.bookmarks.length
      ? `<div style="margin-bottom:10px;">
          <div class="ch-kicker">બુકમાર્ક્સ</div>
          ${state.bookmarks
            .map(
              (p) => `<button type="button" class="search-result" style="width:100%;margin-bottom:6px;" data-goto-page="${p}"><strong>પૃષ્ઠ ${p + 1}</strong><span style="font-size:0.78rem;color:var(--ink-muted);">${engine.pages[p]?.headerTitle || ''}</span></button>`
            )
            .join('')}
        </div>`
      : '';

    bodyHtml = `
      ${bookmarksHtml}
      <div class="ch-kicker">પ્રકરણો</div>
      <div class="toc-list">
        <button type="button" class="toc-item" data-goto-page="0">
          <span class="toc-item-left"><span class="toc-num">00</span><span class="toc-title">પરિચય & અનુક્રમણિકા</span></span>
          <span class="toc-meta">પૃ. 1</span>
        </button>
        ${CHAPTERS.map((ch, idx) => {
          const done = state.completedChapters.includes(ch.id);
          return `
            <button type="button" class="toc-item" data-goto-page="${idx * 2 + 2}">
              <span class="toc-item-left">
                <span class="toc-num tabular">${ch.number}</span>
                <span class="toc-text"><span class="toc-title">${ch.title}</span><span class="toc-sub">${ch.subtitle}</span></span>
              </span>
              <span class="toc-meta ${done ? 'is-done' : ''}">${done ? '✓' : `પૃ. ${idx * 2 + 3}`}</span>
            </button>
          `;
        }).join('')}
      </div>
      <div style="margin-top:12px;">
        <div class="ch-kicker" style="margin-bottom:6px;">પુસ્તક થીમ</div>
        <div class="theme-segmented" style="width:100%; justify-content:space-between;">
          ${BOOK_CONFIG.themes
            .map((t) => `<button type="button" class="theme-btn ${state.theme === t.id ? 'is-active' : ''}" style="flex:1;" data-drawer-theme="${t.id}">${t.label}</button>`)
            .join('')}
        </div>
      </div>
    `;
  } else if (kind === 'glossary') {
    title = 'શબ્દકોશ';
    bodyHtml = Object.values(GLOSSARY_TERMS)
      .map(
        (g) => `
        <div class="search-result" style="cursor:default;">
          <strong style="color:var(--accent-primary); font-size:0.9rem;">${g.term}</strong>
          <span style="font-size:0.84rem; color:var(--ink-secondary);">${g.short}</span>
        </div>
      `
      )
      .join('');
  } else if (kind === 'search') {
    title = 'પુસ્તકમાં શોધો';
    bodyHtml = `
      <input type="search" class="search-input" id="book-search-input" placeholder="દા.ત. UAE DC, WhatsApp, 48, AWB..." autofocus />
      <div id="book-search-results" style="display:flex; flex-direction:column; gap:8px;"></div>
    `;
  } else if (kind === 'notes') {
    title = `મારી નોટ્સ (પૃ. ${state.pageIndex + 1})`;
    const current = state.notes[state.pageIndex] || '';
    const savedKeys = Object.keys(state.notes);
    bodyHtml = `
      <p style="font-size:0.84rem; color:var(--ink-muted);">આ નોટ તમારા ડિવાઇસ પર ઓફલાઇન સચવાય છે.</p>
      <textarea class="note-textarea" id="page-note-input" placeholder="આ પાના માટે તમારી નોંધ લખો...">${current}</textarea>
      <button type="button" class="btn-primary" id="save-note-btn">નોટ સાચવો</button>
      ${
        savedKeys.length
          ? `<div style="margin-top:10px;"><div class="ch-kicker" style="margin-bottom:6px;">અન્ય સાચવેલી નોટ્સ</div>
            ${savedKeys
              .map(
                (k) => `<button type="button" class="search-result" style="width:100%;margin-bottom:6px;" data-goto-page="${k}"><strong>પૃષ્ઠ ${Number(k) + 1}</strong><span style="font-size:0.8rem; color:var(--ink-secondary);">${state.notes[k].slice(0, 72)}</span></button>`
              )
              .join('')}</div>`
          : ''
      }
    `;
  }

  drawerRoot.innerHTML = `
    <div class="backdrop" id="drawer-backdrop">
      <aside class="drawer" role="dialog" aria-modal="true" aria-label="${title}">
        <div class="drawer-header">
          <h3 style="font-size:1.05rem;">${title}</h3>
          <button type="button" class="btn-icon" id="drawer-close" aria-label="બંધ કરો">${icon('x')}</button>
        </div>
        <div class="drawer-body">${bodyHtml}</div>
      </aside>
    </div>
  `;

  drawerRoot.querySelector('#drawer-close')?.addEventListener('click', callbacks.onCloseDrawer);
  drawerRoot.querySelector('#drawer-backdrop')?.addEventListener('click', (e) => {
    if (e.target.id === 'drawer-backdrop') callbacks.onCloseDrawer();
  });

  drawerRoot.querySelectorAll('[data-goto-page]').forEach((btn) => {
    btn.addEventListener('click', () => {
      callbacks.onCloseDrawer();
      engine.goToPage(Number(btn.dataset.gotoPage));
    });
  });

  drawerRoot.querySelectorAll('[data-drawer-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      callbacks.onSetTheme(btn.dataset.drawerTheme);
      renderDrawer(drawerRoot, engine, searchIndex, callbacks);
    });
  });

  if (kind === 'notes') {
    drawerRoot.querySelector('#save-note-btn')?.addEventListener('click', () => {
      const val = drawerRoot.querySelector('#page-note-input')?.value || '';
      setNote(state.pageIndex, val);
      playSuccess();
      callbacks.onToast('નોટ સાચવાઈ ગઈ!');
      callbacks.onCloseDrawer();
      callbacks.onStateSync();
    });
  }

  if (kind === 'search') {
    const inp = drawerRoot.querySelector('#book-search-input');
    const results = drawerRoot.querySelector('#book-search-results');
    const runSearch = () => {
      const q = (inp.value || '').trim().toLowerCase();
      if (!q) {
        results.innerHTML = `<div style="font-size:0.84rem; color:var(--ink-muted);">ઇમેઇલ, સમયમર્યાદા કે કોઈપણ શબ્દ લખીને શોધો.</div>`;
        return;
      }
      const matches = searchIndex.filter((e) => e.haystack.includes(q));
      if (!matches.length) {
        results.innerHTML = `<div style="font-size:0.86rem; color:var(--ink-muted);">"${q}" માટે કોઈ પરિણામ મળ્યું નથી.</div>`;
        return;
      }
      results.innerHTML = matches
        .map(
          (m, i) => `
          <button type="button" class="search-result" data-search-hit="${i}">
            <strong style="font-size:0.9rem; color:var(--ink-primary);">${m.title}</strong>
            <span style="font-size:0.8rem; color:var(--ink-secondary);">${m.subtitle}</span>
          </button>`
        )
        .join('');
      results.querySelectorAll('[data-search-hit]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const hit = matches[Number(btn.dataset.searchHit)];
          callbacks.onCloseDrawer();
          if (hit.glossaryEntry) {
            callbacks.onOpenGlossary(hit.glossaryEntry);
          } else {
            engine.goToPage(hit.pageIdx);
          }
        });
      });
    };
    inp?.addEventListener('input', runSearch);
    runSearch();
  }
}
