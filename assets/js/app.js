/* ==========================================================================
   GP Kangra Notes — application script
   Everything on this site renders from data/catalog.json. To add a subject or
   a set of notes, edit that file; no code change is needed here.
   ========================================================================== */

(() => {
  'use strict';

  /* ---------------------------------------------------------------------- */
  /* Small helpers                                                          */
  /* ---------------------------------------------------------------------- */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /** Resolve a path relative to the site root, so pages work from any depth. */
  const BASE = document.documentElement.dataset.base || './';
  const url = (path) => BASE + path;

  /** Escape text destined for innerHTML. */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
  ));

  const ORDINALS = ['', '1st', '2nd', '3rd', '4th', '5th', '6th'];
  const ordinal = (n) => ORDINALS[n] || `${n}th`;

  const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

  /* ---------------------------------------------------------------------- */
  /* Icons — inline SVG so there is no icon-font request                     */
  /* ---------------------------------------------------------------------- */

  const ICONS = {
    cpu: '<path d="M6 6h12v12H6z"/><path d="M9 2v2m6-2v2M9 20v2m6-2v2M2 9h2m-2 6h2m16-6h2m-2 6h2"/><path d="M10 10h4v4h-4z"/>',
    bolt: '<path d="M13 2 4.09 12.11a1 1 0 0 0 .76 1.64H11l-1 8.25 8.91-10.11a1 1 0 0 0-.76-1.64H12z"/>',
    wave: '<path d="M2 12c2 0 2-6 4-6s2 12 4 12 2-12 4-12 2 6 4 6h2"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.6a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    gauge: '<path d="M12 14 8 9"/><path d="M20.4 17a9 9 0 1 0-16.8 0"/><circle cx="12" cy="15" r="1.5"/>',
    book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',
    notes: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>',
    syllabus: '<path d="M9 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2h-4"/><path d="M12 2v12"/><path d="m8 6 4-4 4 4"/>',
    practical: '<path d="M9 2v6L4.6 16.2A2 2 0 0 0 6.3 19h11.4a2 2 0 0 0 1.7-2.8L15 8V2"/><path d="M8 2h8"/><path d="M7 14h10"/>',
    paper: '<path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    arrow: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
    external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
    empty: '<path d="M20 13V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7"/><path d="M8 9h8M8 13h4"/><circle cx="18" cy="18" r="3"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    menu: '<path d="M3 6h18M3 12h18M3 18h18"/>'
  };

  const icon = (name, cls = '') => {
    const body = ICONS[name] || ICONS.book;
    return `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
  };

  /* ---------------------------------------------------------------------- */
  /* Theme — applied pre-paint by an inline script in <head>; this only      */
  /* wires the toggle.                                                      */
  /* ---------------------------------------------------------------------- */

  function initTheme() {
    const btn = $('#theme-toggle');
    if (!btn) return;

    const sync = () => {
      const dark = document.documentElement.dataset.theme === 'dark';
      btn.innerHTML = icon(dark ? 'sun' : 'moon');
      btn.setAttribute('aria-label', dark ? 'Switch to light theme' : 'Switch to dark theme');
      btn.setAttribute('title', dark ? 'Light theme' : 'Dark theme');
    };

    btn.addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      try { localStorage.setItem('theme', next); } catch { /* private mode */ }
      sync();
    });

    sync();
  }

  /* ---------------------------------------------------------------------- */
  /* Mobile navigation                                                      */
  /* ---------------------------------------------------------------------- */

  function initNav() {
    const toggle = $('#nav-toggle');
    const nav = $('#primary-nav');
    if (!toggle || !nav) return;

    toggle.innerHTML = icon('menu');

    const setOpen = (open) => {
      nav.dataset.open = String(open);
      toggle.setAttribute('aria-expanded', String(open));
    };

    toggle.addEventListener('click', () => setOpen(nav.dataset.open !== 'true'));

    document.addEventListener('click', (e) => {
      if (nav.dataset.open === 'true' && !nav.contains(e.target) && !toggle.contains(e.target)) {
        setOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && nav.dataset.open === 'true') { setOpen(false); toggle.focus(); }
    });

    // Mark the current page in the nav.
    const here = location.pathname.split('/').pop() || 'index.html';
    $$('a', nav).forEach((a) => {
      const target = a.getAttribute('href').split('/').pop().split('#')[0];
      if (target === here) a.setAttribute('aria-current', 'page');
    });
  }

  /* ---------------------------------------------------------------------- */
  /* Catalog loading                                                        */
  /* ---------------------------------------------------------------------- */

  let catalogPromise = null;

  function loadCatalog() {
    if (!catalogPromise) {
      catalogPromise = fetch(url('data/catalog.json'))
        .then((r) => {
          if (!r.ok) throw new Error(`catalog.json returned ${r.status}`);
          return r.json();
        });
    }
    return catalogPromise;
  }

  const findDept = (cat, id) => cat.departments.find((d) => d.id === id);
  const findSem = (dept, n) => dept && dept.semesters.find((s) => s.n === Number(n));
  const findSubject = (sem, id) => sem && sem.subjects.find((s) => s.id === id);

  const countResources = (sem) => sem.subjects.reduce((n, s) => n + s.resources.length, 0);
  const deptResourceCount = (dept) => dept.semesters.reduce((n, s) => n + countResources(s), 0);
  const deptSubjectCount = (dept) => dept.semesters.reduce((n, s) => n + s.subjects.length, 0);

  /* ---------------------------------------------------------------------- */
  /* Shared partials                                                        */
  /* ---------------------------------------------------------------------- */

  function renderBreadcrumb(el, trail) {
    if (!el) return;
    el.innerHTML = `<ol>${trail.map((item, i) => {
      const last = i === trail.length - 1;
      const label = esc(item.label);
      return `<li>${last
        ? `<span aria-current="page">${label}</span>`
        : `<a href="${esc(item.href)}">${label}</a>`}</li>`;
    }).join('')}</ol>`;
  }

  function emptyState({ title, body, action }) {
    return `
      <div class="empty">
        <div class="empty__icon">${icon('empty')}</div>
        <h3>${esc(title)}</h3>
        <p>${esc(body)}</p>
        ${action ? `<a class="btn btn--secondary btn--sm" href="${esc(action.href)}">${esc(action.label)}</a>` : ''}
      </div>`;
  }

  /** Set the document title and meta description for a JS-rendered view. */
  function setMeta(title, description) {
    document.title = title;
    const meta = $('meta[name="description"]');
    if (meta && description) meta.setAttribute('content', description);
  }

  /* ---------------------------------------------------------------------- */
  /* Cards                                                                  */
  /* ---------------------------------------------------------------------- */

  function deptCard(dept) {
    const subjects = deptSubjectCount(dept);
    const resources = deptResourceCount(dept);
    const meta = resources > 0
      ? `${plural(subjects, 'subject', 'subjects')} · ${plural(resources, 'file', 'files')}`
      : 'Notes coming soon';

    return `
      <a class="card" href="${url(`browse.html?dept=${dept.id}`)}">
        <span class="card__icon">${icon(dept.icon)}</span>
        <h3 class="card__title">${esc(dept.name)}</h3>
        <p class="card__desc">${esc(dept.blurb)}</p>
        <span class="card__meta">
          <span class="badge ${resources ? 'badge--accent' : 'badge--neutral'}">${esc(meta)}</span>
        </span>
      </a>`;
  }

  function semCard(dept, sem) {
    const count = countResources(sem);
    const empty = count === 0;
    return `
      <a class="card sem-card" href="${url(`browse.html?dept=${dept.id}&sem=${sem.n}`)}" data-empty="${empty}">
        <span class="sem-card__n">${sem.n}</span>
        <span class="sem-card__label">${ordinal(sem.n)} Semester</span>
        <span class="sem-card__count">${empty ? 'Coming soon' : plural(count, 'file', 'files')}</span>
      </a>`;
  }

  function subjectCard(dept, sem, subject) {
    const byType = subject.resources.reduce((acc, r) => {
      acc[r.type] = (acc[r.type] || 0) + 1;
      return acc;
    }, {});
    const chips = Object.entries(byType)
      .map(([type, n]) => `<span class="badge badge--${esc(type)}">${n > 1 ? `${n} ` : ''}${esc(type)}</span>`)
      .join('');

    return `
      <a class="card" href="${url(`subject.html?dept=${dept.id}&sem=${sem.n}&sub=${subject.id}`)}">
        <span class="card__icon">${icon('book')}</span>
        <h3 class="card__title">${esc(subject.name)}</h3>
        ${subject.code ? `<span class="code-chip" style="align-self:flex-start">${esc(subject.code)}</span>` : ''}
        <span class="card__meta">${chips || '<span class="badge badge--neutral">No files yet</span>'}</span>
      </a>`;
  }

  /* ---------------------------------------------------------------------- */
  /* Page: home                                                             */
  /* ---------------------------------------------------------------------- */

  async function renderHome() {
    const target = $('[data-render="departments"]');
    if (!target) return;

    const cat = await loadCatalog();
    target.innerHTML = cat.departments.map(deptCard).join('');

    const totals = cat.departments.reduce((acc, d) => {
      acc.subjects += deptSubjectCount(d);
      acc.resources += deptResourceCount(d);
      return acc;
    }, { subjects: 0, resources: 0 });

    const stat = (key, value) => {
      const el = $(`[data-stat="${key}"]`);
      if (el) el.textContent = value;
    };
    stat('departments', cat.departments.length);
    stat('subjects', totals.subjects);
    stat('resources', totals.resources);
  }

  /* ---------------------------------------------------------------------- */
  /* Page: browse (semesters, or subjects within a semester)                */
  /* ---------------------------------------------------------------------- */

  async function renderBrowse() {
    const target = $('[data-render="browse"]');
    if (!target) return;

    const params = new URLSearchParams(location.search);
    const deptId = params.get('dept');
    const semN = params.get('sem');

    const cat = await loadCatalog();
    const head = $('[data-render="browse-head"]');
    const crumb = $('[data-render="breadcrumb"]');
    const home = { label: 'Home', href: url('index.html') };

    const dept = findDept(cat, deptId);
    if (!dept) {
      renderBreadcrumb(crumb, [home, { label: 'Browse' }]);
      setMeta('Department not found — GP Kangra Notes');
      head.innerHTML = '<h1>Choose a department</h1>';
      target.innerHTML = `<div class="grid grid--3">${cat.departments.map(deptCard).join('')}</div>`;
      return;
    }

    /* --- Semester list ---------------------------------------------------- */
    if (!semN) {
      renderBreadcrumb(crumb, [home, { label: dept.name }]);
      setMeta(
        `${dept.name} Notes — GP Kangra`,
        `Semester-wise notes, syllabus and practicals for ${dept.name} at Government Polytechnic Kangra.`
      );
      head.innerHTML = `
        <span class="page-head__eyebrow">Department</span>
        <h1>${esc(dept.name)}</h1>
        <p class="page-head__lede">${esc(dept.blurb)}</p>
        <div class="cluster mt-6">
          <span class="badge badge--neutral">${esc(dept.duration)}</span>
          <span class="badge badge--neutral">${dept.intake} seats</span>
          <span class="badge badge--accent">${plural(deptResourceCount(dept), 'file', 'files')}</span>
        </div>`;
      target.innerHTML = `<div class="grid grid--6">${dept.semesters.map((s) => semCard(dept, s)).join('')}</div>`;
      return;
    }

    /* --- Subject list ----------------------------------------------------- */
    const sem = findSem(dept, semN);
    if (!sem) {
      renderBreadcrumb(crumb, [home, { label: dept.name, href: url(`browse.html?dept=${dept.id}`) }, { label: 'Not found' }]);
      setMeta('Semester not found — GP Kangra Notes');
      head.innerHTML = '<h1>Semester not found</h1>';
      target.innerHTML = emptyState({
        title: 'That semester does not exist',
        body: `${dept.name} runs semesters 1 to 6. Pick one from the department page.`,
        action: { label: `Back to ${dept.short}`, href: url(`browse.html?dept=${dept.id}`) }
      });
      return;
    }

    renderBreadcrumb(crumb, [
      home,
      { label: dept.name, href: url(`browse.html?dept=${dept.id}`) },
      { label: `${ordinal(sem.n)} Semester` }
    ]);
    setMeta(
      `${dept.name} ${ordinal(sem.n)} Semester Notes — GP Kangra`,
      `Subject notes, syllabus and practicals for ${dept.name} ${ordinal(sem.n)} semester at Government Polytechnic Kangra.`
    );
    head.innerHTML = `
      <span class="page-head__eyebrow">${esc(dept.name)}</span>
      <h1>${ordinal(sem.n)} Semester</h1>
      <p class="page-head__lede">${sem.subjects.length
        ? `${plural(sem.subjects.length, 'subject', 'subjects')}, ${plural(countResources(sem), 'file', 'files')} available.`
        : 'No subjects have been added for this semester yet.'}</p>`;

    target.innerHTML = sem.subjects.length
      ? `<div class="grid grid--3">${sem.subjects.map((s) => subjectCard(dept, sem, s)).join('')}</div>`
      : emptyState({
          title: 'Notes coming soon',
          body: `Nobody has contributed ${dept.name} ${ordinal(sem.n)} semester material yet. If you have notes for these subjects, sharing them takes a minute.`,
          action: { label: 'How to contribute', href: url('contribute.html') }
        });
  }

  /* ---------------------------------------------------------------------- */
  /* Page: subject                                                          */
  /* ---------------------------------------------------------------------- */

  async function renderSubject() {
    const target = $('[data-render="resources"]');
    if (!target) return;

    const params = new URLSearchParams(location.search);
    const cat = await loadCatalog();
    const dept = findDept(cat, params.get('dept'));
    const sem = findSem(dept, params.get('sem'));
    const subject = findSubject(sem, params.get('sub'));

    const head = $('[data-render="subject-head"]');
    const crumb = $('[data-render="breadcrumb"]');
    const home = { label: 'Home', href: url('index.html') };

    if (!subject) {
      renderBreadcrumb(crumb, [home, { label: 'Subject not found' }]);
      setMeta('Subject not found — GP Kangra Notes');
      head.innerHTML = '<h1>Subject not found</h1>';
      target.innerHTML = emptyState({
        title: 'We could not find that subject',
        body: 'The link may be out of date. Browse the departments to find what you are looking for.',
        action: { label: 'Browse departments', href: url('browse.html') }
      });
      return;
    }

    renderBreadcrumb(crumb, [
      home,
      { label: dept.name, href: url(`browse.html?dept=${dept.id}`) },
      { label: `${ordinal(sem.n)} Sem`, href: url(`browse.html?dept=${dept.id}&sem=${sem.n}`) },
      { label: subject.name }
    ]);

    setMeta(
      `${subject.name} Notes — ${dept.short} ${ordinal(sem.n)} Sem — GP Kangra`,
      `Download ${subject.name} notes, syllabus and practicals for ${dept.name} ${ordinal(sem.n)} semester, Government Polytechnic Kangra.`
    );

    head.innerHTML = `
      <span class="page-head__eyebrow">${esc(dept.name)} · ${ordinal(sem.n)} Semester</span>
      <h1>${esc(subject.name)}</h1>
      ${subject.code ? `<div class="cluster mt-6"><span class="code-chip">${esc(subject.code)}</span></div>` : ''}`;

    const types = cat.resourceTypes || {};

    target.innerHTML = subject.resources.length
      ? `<ul class="resource-list">${subject.resources.map((r) => {
          const typeLabel = (types[r.type] && types[r.type].label) || r.type;
          const hostLabel = r.host === 'mega' ? 'MEGA' : (r.host || 'External');
          return `
            <li>
              <a class="resource" href="${esc(r.url)}" target="_blank" rel="noopener noreferrer">
                <span class="resource__icon" data-type="${esc(r.type)}">${icon(r.type)}</span>
                <span class="resource__body">
                  <span class="resource__label">${esc(r.label)}</span>
                  <span class="resource__meta">
                    <span class="badge badge--${esc(r.type)}">${esc(typeLabel)}</span>
                    <span>Opens on ${esc(hostLabel)}</span>
                  </span>
                </span>
                <span class="resource__arrow">${icon('external')}</span>
              </a>
            </li>`;
        }).join('')}</ul>`
      : emptyState({
          title: 'No files for this subject yet',
          body: `${subject.name} has been listed but nobody has uploaded material for it. If you have notes, they would help the next batch.`,
          action: { label: 'How to contribute', href: url('contribute.html') }
        });
  }

  /* ---------------------------------------------------------------------- */
  /* Search                                                                 */
  /* ---------------------------------------------------------------------- */

  function buildIndex(cat) {
    const entries = [];
    cat.departments.forEach((dept) => {
      entries.push({
        title: dept.name,
        path: 'Department',
        href: url(`browse.html?dept=${dept.id}`),
        haystack: `${dept.name} ${dept.short} ${dept.blurb}`.toLowerCase()
      });
      dept.semesters.forEach((sem) => {
        sem.subjects.forEach((subject) => {
          entries.push({
            title: subject.name,
            path: `${dept.short} · ${ordinal(sem.n)} Semester`,
            href: url(`subject.html?dept=${dept.id}&sem=${sem.n}&sub=${subject.id}`),
            haystack: `${subject.name} ${subject.code || ''} ${dept.name} ${dept.short}`.toLowerCase()
          });
        });
      });
    });
    return entries;
  }

  /** Highlight the matched run inside a title. */
  function highlight(title, query) {
    const i = title.toLowerCase().indexOf(query.toLowerCase());
    if (i < 0 || !query) return esc(title);
    return esc(title.slice(0, i)) + '<mark>' + esc(title.slice(i, i + query.length)) + '</mark>' + esc(title.slice(i + query.length));
  }

  function initSearch() {
    const dialog = $('#search-dialog');
    const trigger = $('#search-trigger');
    if (!dialog || !trigger || typeof dialog.showModal !== 'function') {
      // Fall back to plain navigation if <dialog> is unsupported.
      if (trigger) trigger.addEventListener('click', () => { location.href = url('browse.html'); });
      return;
    }

    const input = $('#search-input');
    const results = $('#search-results');
    let index = [];
    let matches = [];
    let selected = 0;

    const open = async () => {
      dialog.showModal();
      input.value = '';
      if (!index.length) {
        try { index = buildIndex(await loadCatalog()); }
        catch { results.innerHTML = '<li class="search-empty">Could not load the catalog.</li>'; return; }
      }
      render('');
      input.focus();
    };

    function render(query) {
      const q = query.trim().toLowerCase();
      matches = q
        ? index.filter((e) => e.haystack.includes(q)).slice(0, 12)
        : index.slice(0, 8);
      selected = 0;

      if (!matches.length) {
        results.innerHTML = `<li class="search-empty">No subject matches “${esc(query)}”.</li>`;
        return;
      }

      results.innerHTML = matches.map((m, i) => `
        <li class="search-result" role="option" aria-selected="${i === 0}">
          <a href="${esc(m.href)}">
            ${icon('book')}
            <span>
              <span class="search-result__title">${highlight(m.title, query.trim())}</span>
              <span class="search-result__path">${esc(m.path)}</span>
            </span>
          </a>
        </li>`).join('');
    }

    function move(delta) {
      if (!matches.length) return;
      const items = $$('.search-result', results);
      items[selected]?.setAttribute('aria-selected', 'false');
      selected = (selected + delta + items.length) % items.length;
      items[selected].setAttribute('aria-selected', 'true');
      items[selected].scrollIntoView({ block: 'nearest' });
    }

    trigger.addEventListener('click', open);
    input.addEventListener('input', () => render(input.value));

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        const link = $$('.search-result a', results)[selected];
        if (link) location.href = link.href;
      }
    });

    // Clicking the backdrop closes the dialog.
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

    document.addEventListener('keydown', (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
      if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing && !dialog.open)) {
        e.preventDefault();
        open();
      }
    });
  }

  /* ---------------------------------------------------------------------- */
  /* Footer year                                                            */
  /* ---------------------------------------------------------------------- */

  function initFooter() {
    const el = $('[data-year]');
    if (el) el.textContent = new Date().getFullYear();
  }

  /* ---------------------------------------------------------------------- */
  /* Service worker                                                         */
  /* ---------------------------------------------------------------------- */

  function initServiceWorker() {
    if (!('serviceWorker' in navigator) || location.protocol === 'file:') return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(url('sw.js')).catch(() => { /* offline support is optional */ });
    });
  }

  /* ---------------------------------------------------------------------- */
  /* Boot                                                                   */
  /* ---------------------------------------------------------------------- */

  function showError(message) {
    $$('[data-render]').forEach((el) => {
      if (!el.innerHTML.trim()) {
        el.innerHTML = emptyState({
          title: 'Could not load the notes catalog',
          body: message,
          action: { label: 'Reload', href: location.href }
        });
      }
    });
  }

  function boot() {
    initTheme();
    initNav();
    initFooter();
    initSearch();
    initServiceWorker();

    Promise.all([renderHome(), renderBrowse(), renderSubject()]).catch((err) => {
      console.error(err);
      showError('The catalog file could not be reached. Check your connection and try again.');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
