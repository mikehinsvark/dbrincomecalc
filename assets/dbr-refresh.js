/* Progressive enhancements only. Compensation state and formulas belong to the original app. */
(() => {
  'use strict';
  const root = document.documentElement;
  const storageKey = 'dbr-income-theme';
  const ids = ['quantum', 'group-health', 'rd', 'nest-egg', 'guidelines', 'statistics'];
  const icons = {
    sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4L19 5"/></svg>',
    moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M20.5 14A8.5 8.5 0 0 1 10 3.5 8.5 8.5 0 1 0 20.5 14Z"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>',
    close: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m6 6 12 12M6 18 18 6"/></svg>',
    down: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M12 4v16m-6-6 6 6 6-6"/></svg>'
  };
  const loc = line => document.querySelector(`[data-loc="client/src/pages/Home.tsx:${line}"]`);
  let menuOpen = false;
  let scheduled = false;
  let inputSequence = 0;

  // The retained bundle requests smooth scrolling explicitly; honor reduced motion there too.
  const originalScrollTo = window.scrollTo.bind(window);
  window.scrollTo = (...args) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches && args[0] && typeof args[0] === 'object' && args[0].behavior === 'smooth') {
      args[0] = { ...args[0], behavior: 'auto' };
    }
    return originalScrollTo(...args);
  };

  function setTheme(theme, persist = true) {
    if (theme !== 'light' && theme !== 'dark') return;
    root.dataset.theme = theme;
    root.classList.toggle('dark', theme === 'dark');
    document.body.classList.toggle('dark', theme === 'dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#080f1b' : '#f5f6f2');
    document.querySelectorAll('[data-dbr-theme]').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.dbrTheme === theme));
    });
    if (persist) {
      try { localStorage.setItem(storageKey, theme); } catch (_) { /* private browsing still supports this session */ }
    }
  }

  function scrollToCalculator() {
    requestAnimationFrame(() => {
      const main = document.getElementById('calculators');
      if (!main) return;
      main.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      main.focus({ preventScroll: true });
    });
  }

  function setMenu(open, restoreFocus = false) {
    menuOpen = open;
    const header = document.querySelector('.dbr-header');
    const menu = document.getElementById('dbr-menu-button');
    if (header) header.dataset.menu = open ? 'open' : 'closed';
    if (menu) {
      menu.setAttribute('aria-expanded', String(open));
      menu.setAttribute('aria-label', open ? 'Close calculator menu' : 'Open calculator menu');
      menu.innerHTML = open ? icons.close : icons.menu;
      if (restoreFocus) menu.focus();
    }
  }

  function enhanceInputs(main) {
    main.querySelectorAll('input').forEach(input => {
      if (input.dataset.dbrLabelled) return;
      let container = input.parentElement;
      let label = null;
      for (let depth = 0; container && depth < 4; depth++, container = container.parentElement) {
        const labels = container.querySelectorAll('label');
        if (labels.length === 1) { label = labels[0]; break; }
        if (container === main) break;
      }
      if (!input.id) input.id = `dbr-field-${++inputSequence}`;
      if (label) {
        label.htmlFor = input.id;
        // Only actual adjacent right-hand units belong in a numeric field's name.
        const suffix = input.type === 'number' && [...input.parentElement.children].find(element => element !== input && (element.getAttribute('class') || '').includes('right-'));
        const unit = suffix && suffix.textContent.trim();
        if (unit) input.setAttribute('aria-label', `${label.textContent.trim()} — ${unit}`);
      } else {
        input.setAttribute('aria-label', input.getAttribute('aria-label') || 'Calculator value');
      }
      if (input.type === 'number') {
        const source = input.getAttribute('data-loc');
        if ([691, 845, 867].some(line => source === `client/src/pages/Home.tsx:${line}`)) input.classList.add('dbr-has-prefix');
        const hasSuffix = [...input.parentElement.children].some(element => element !== input && (element.getAttribute('class') || '').includes('right-'));
        if (hasSuffix) input.classList.add('dbr-has-suffix');
        input.inputMode = input.step && input.step !== '1' ? 'decimal' : 'numeric';
        if (!input.hasAttribute('placeholder')) input.placeholder = '0';
      }
      input.dataset.dbrLabelled = 'true';
    });
  }

  function enhance() {
    const header = document.querySelector('#root header');
    const hero = loc(316) || document.querySelector('#root section[style*="background-image"]');
    const main = document.querySelector('#root main');
    if (!header || !hero || !main) return;
    if (!header.classList.contains('dbr-header')) {
      header.classList.add('dbr-header');
      const masthead = header.firstElementChild;
      masthead.classList.add('dbr-masthead');
      masthead.firstElementChild.classList.add('dbr-brand');
      const nav = header.querySelector('nav');
      nav.classList.add('dbr-nav');
      nav.id = 'dbr-calculator-navigation';
      nav.setAttribute('aria-label', 'Calculators and resources');
      const actions = masthead.lastElementChild;
      actions.classList.add('dbr-actions');
      const originalMenu = loc(266);
      if (originalMenu) originalMenu.hidden = true;
      if (originalMenu) originalMenu.style.display = 'none';
      const themes = document.createElement('div');
      themes.className = 'dbr-themes';
      themes.setAttribute('role', 'group');
      themes.setAttribute('aria-label', 'Color theme');
      themes.innerHTML = `<button type="button" data-dbr-theme="dark" aria-label="Dark theme" title="Dark theme">${icons.moon}<span>Dark</span></button><button type="button" data-dbr-theme="light" aria-label="Light theme" title="Light theme">${icons.sun}<span>Light</span></button>`;
      themes.addEventListener('click', event => {
        const button = event.target.closest('[data-dbr-theme]');
        if (button) setTheme(button.dataset.dbrTheme);
      });
      actions.appendChild(themes);
      const menu = document.createElement('button');
      menu.type = 'button';
      menu.className = 'dbr-menu';
      menu.id = 'dbr-menu-button';
      menu.setAttribute('aria-controls', nav.id);
      menu.addEventListener('click', () => setMenu(!menuOpen));
      actions.appendChild(menu);
      setMenu(false);
      nav.addEventListener('click', event => {
        if (event.target.closest('button')) {
          setMenu(false);
          // The existing React handler remains responsible for state and URL updates.
          setTimeout(scrollToCalculator, 60);
        }
      });
      const skip = document.createElement('a');
      skip.className = 'dbr-skip';
      skip.href = '#calculators';
      skip.textContent = 'Skip to calculator';
      skip.addEventListener('click', event => { event.preventDefault(); scrollToCalculator(); });
      document.body.prepend(skip);
    }
    if (!hero.classList.contains('dbr-hero')) {
      hero.classList.add('dbr-hero');
      hero.querySelector('.glass-card')?.classList.add('dbr-projection');
      const launch = loc(331) || [...hero.querySelectorAll('button')].find(button => button.textContent.includes('Launch Calculators'));
      if (launch) {
        launch.classList.add('dbr-launch');
        launch.addEventListener('click', () => setTimeout(scrollToCalculator, 60));
      }
      const explore = document.createElement('a');
      explore.className = 'dbr-explore';
      explore.href = '#calculators';
      explore.innerHTML = `${icons.down}<span>Explore your income potential</span>`;
      explore.addEventListener('click', event => { event.preventDefault(); scrollToCalculator(); });
      hero.firstElementChild.firstElementChild.appendChild(explore);
      const how = document.createElement('div');
      how.className = 'dbr-how-wrap';
      how.innerHTML = '<div class="dbr-how"><div class="dbr-how-item"><b>01</b><span>Choose an income stream</span></div><div class="dbr-how-item"><b>02</b><span>Enter your numbers</span></div><div class="dbr-how-item"><b>03</b><span>Explore the projection</span></div><span class="dbr-how-note">Illustrative estimates. Not guaranteed income.</span></div>';
      hero.after(how);
    }
    if (!main.id) main.id = 'calculators';
    main.tabIndex = -1;
    main.querySelectorAll('[class*="lg:w-[400px]"]').forEach(sidebar => sidebar.classList.add('dbr-summary'));
    enhanceInputs(main);
    document.querySelectorAll('.dbr-nav button').forEach((button, index) => {
      const current = button.className.includes('bg-[#00f0ff]');
      if (current) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
      if (ids[index]) button.dataset.calculator = ids[index];
    });
    document.querySelectorAll('img[alt="Dreams Business Resources Logo"]').forEach(img => {
      if (!img.src.endsWith('/assets/dbr-logo.webp')) img.src = '/assets/dbr-logo.webp';
      img.width = 44; img.height = 44;
    });
    setTheme(root.dataset.theme || 'dark', false);
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => { scheduled = false; enhance(); });
  }
  new MutationObserver(schedule).observe(document.getElementById('root'), { childList: true, subtree: true });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menuOpen) setMenu(false, true);
  });
  window.addEventListener('hashchange', () => {
    const hashless = !location.hash;
    const id = location.hash.slice(1) || 'quantum';
    if (!ids.includes(id)) return;
    const button = document.querySelector(`.dbr-nav [data-calculator="${id}"]`);
    if (!button || button.getAttribute('aria-current') === 'page') return;
    if (!hashless) { button.click(); return; }
    // Make the native handler a no-op for URL history, then restore the original root URL.
    const url = location.pathname + location.search;
    const state = history.state;
    history.replaceState(state, '', `${url}#quantum`);
    try { button.click(); } finally { history.replaceState(state, '', url); }
  });
  window.addEventListener('storage', event => {
    if (event.key === storageKey && (event.newValue === 'dark' || event.newValue === 'light')) setTheme(event.newValue, false);
  });
  enhance();
})();
