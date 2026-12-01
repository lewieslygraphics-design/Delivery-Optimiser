import * as db from './db.js';

const VERSION = '1.0.0';

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

const CATS = {
  repair: {
    label: 'Repair', chip: 'Repairs', due: 'Due by', amount: 'Cost (£)', who: 'Tradesperson',
    whoPh: 'e.g. Dave the plumber', titlePh: 'e.g. Leaking tap in the kitchen',
    detailsPh: "What's broken, what's needed, sizes, parts…",
  },
  upgrade: {
    label: 'Upgrade', chip: 'Upgrades', due: 'Due by', amount: 'Budget (£)', who: 'Supplier / trade',
    whoPh: 'e.g. Screwfix, local electrician', titlePh: 'e.g. Smart thermostat',
    detailsPh: 'What you want, measurements, links, ideas…',
  },
  billing: {
    label: 'Bill to chase', chip: 'Bills', due: 'Chase by', amount: 'Amount (£)', who: 'Who to chase',
    whoPh: 'e.g. Energy supplier, landlord', titlePh: 'e.g. Refund for overcharge',
    detailsPh: "What it's for, reference numbers, what was agreed…",
  },
  upkeep: {
    label: 'Upkeep', chip: 'Upkeep', due: 'Due by', amount: 'Cost (£)', who: 'Who',
    whoPh: 'Optional', titlePh: 'e.g. Clear the gutters',
    detailsPh: 'Notes, how often it needs doing…',
  },
  other: {
    label: 'Other', chip: 'Other', due: 'Due by', amount: 'Cost (£)', who: 'Who',
    whoPh: 'Optional', titlePh: 'e.g. Sort out the loft',
    detailsPh: 'What needs doing…',
  },
};
const CAT_KEYS = Object.keys(CATS);
const PRIORITIES = { low: 'Low', normal: 'Normal', high: 'High', urgent: 'Urgent' };
const PRI_RANK = { urgent: 0, high: 1, normal: 2, low: 3 };
const STATUS = { todo: 'To do', doing: 'In progress', done: 'Done' };
const STATUS_TABS = { open: 'Open', overdue: 'Overdue', done: 'Done', all: 'All' };
const SORTS = { smart: 'Most urgent', newest: 'Newest', oldest: 'Oldest', due: 'Due date' };
const CHASE_METHODS = {
  Phone: 'Chased by phone', Email: 'Chased by email', Letter: 'Chased by letter',
  'In person': 'Chased in person', Online: 'Chased online', Other: 'Chased',
};

/* ------------------------------------------------------------------ */
/* Icons                                                               */
/* ------------------------------------------------------------------ */

const svg = (paths, extra = '') =>
  `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"${extra}>${paths}</svg>`;

const I = {
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  back: svg('<path d="M15 18l-6-6 6-6"/>'),
  sliders: svg('<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>'),
  camera: svg('<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.6-2.2h5.8L16.5 7h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.3"/>'),
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  play: svg('<path d="M8 5.5v13l10-6.5z"/>'),
  undo: svg('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  send: svg('<path d="M21 3L10.5 13.5"/><path d="M21 3l-6.5 18-4-7.5L3 9.5z"/>'),
  x: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  download: svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  upload: svg('<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>'),
  table: svg('<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M10 10v9"/>'),
  cat: {
    repair: svg('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'),
    upgrade: svg('<path d="M12 3l1.8 4.9L18.7 9.7l-4.9 1.8L12 16.4l-1.8-4.9-4.9-1.8 4.9-1.8z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>'),
    billing: svg('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9.5 8h5M9.5 12h5M9.5 16h3"/>'),
    upkeep: svg('<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/>'),
    other: svg('<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>'),
  },
};

const HOUSE_ART = `<svg class="art" viewBox="0 0 160 120" aria-hidden="true">
  <path d="M20 108h120" stroke="var(--line)" stroke-width="3" stroke-linecap="round" stroke-dasharray="2 8"/>
  <rect x="98" y="22" width="14" height="26" rx="2" fill="var(--surface-2)"/>
  <path d="M80 18l46 38v48a4 4 0 0 1-4 4H38a4 4 0 0 1-4-4V56z" fill="var(--surface)" stroke="var(--accent)" stroke-width="4" stroke-linejoin="round"/>
  <rect x="68" y="76" width="24" height="32" rx="3" fill="var(--accent-soft)" stroke="var(--accent)" stroke-width="3"/>
  <rect x="46" y="64" width="14" height="14" rx="2" fill="var(--accent-soft)"/>
  <rect x="100" y="64" width="14" height="14" rx="2" fill="var(--accent-soft)"/>
</svg>`;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const $ = (sel, root = document) => root.querySelector(sel);
const app = $('#app');

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

const pad = (n) => String(n).padStart(2, '0');
const localDateStr = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const todayStr = () => localDateStr(new Date());
const parseLocalDate = (s) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const startOfDay = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const daysBetween = (a, b) => Math.round((startOfDay(b) - startOfDay(a)) / 86400000);
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

function fmtDay(d) {
  const opts = { weekday: 'short', day: 'numeric', month: 'short' };
  if (d.getFullYear() !== new Date().getFullYear()) opts.year = 'numeric';
  return d.toLocaleDateString('en-GB', opts);
}
const fmtDateTime = (d) =>
  d.toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

function ago(d) {
  const n = daysBetween(d, new Date());
  if (n <= 0) return 'today';
  if (n === 1) return 'yesterday';
  if (n < 14) return `${n} days ago`;
  if (n < 60) return `${Math.round(n / 7)} weeks ago`;
  if (n < 730) return `${Math.round(n / 30.4)} months ago`;
  return `${Math.round(n / 365)} years ago`;
}

function loggedText(d) {
  const n = daysBetween(d, new Date());
  if (n <= 0) return 'Logged today';
  if (n === 1) return 'Logged yesterday';
  return `Logged ${fmtDay(d)} (${ago(d)})`;
}

const gbp = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
const gbp0 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP', maximumFractionDigits: 0 });
const money = (n) => (n == null || n === '' ? '' : gbp.format(n));

function fmtBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(0)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}

const logEntry = (type, text) => ({ id: uid(), at: new Date().toISOString(), type, text });
const chasesOf = (j) => (j.log || []).filter((l) => l.type === 'chase');

const isOverdue = (j) => j.status !== 'done' && !!j.due && j.due < todayStr();

function dueInfo(j) {
  if (!j.due || j.status === 'done') return null;
  const n = daysBetween(new Date(), parseLocalDate(j.due));
  const verb = j.category === 'billing' ? 'Chase' : 'Due';
  if (n < 0) return { cls: 'overdue', text: `${n === -1 ? '1 day' : `${-n} days`} overdue` };
  if (n === 0) return { cls: 'soon', text: `${verb} today` };
  if (n === 1) return { cls: 'soon', text: `${verb} tomorrow` };
  if (n <= 6) return { cls: n <= 3 ? 'soon' : '', text: `${verb} in ${n} days` };
  return { cls: '', text: `${verb} ${fmtDay(parseLocalDate(j.due))}` };
}

const prefs = {
  get(key, fallback) {
    try {
      const v = localStorage.getItem(`house-jobs:${key}`);
      return v == null ? fallback : JSON.parse(v);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(`house-jobs:${key}`, JSON.stringify(value));
    } catch {
      /* storage unavailable: preference just won't stick */
    }
  },
};

let toastTimer;
function toast(msg) {
  let t = $('#toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.setAttribute('role', 'status');
    document.body.append(t);
  }
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
}

function blobToDataURL(blob) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(blob);
  });
}

function dataURLToBlob(url) {
  const [head, b64] = url.split(',');
  const mime = (head.match(/^data:([^;]+)/) || [])[1] || 'image/jpeg';
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

/* ------------------------------------------------------------------ */
/* Photos                                                              */
/* ------------------------------------------------------------------ */

// Shrink camera photos so a few hundred jobs don't eat the phone's storage.
async function processImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const full = await scaleTo(img, 1600, 0.82);
    const thumb = await scaleTo(img, 360, 0.72);
    return { full: full || file, thumb: thumb || full || file };
  } finally {
    URL.revokeObjectURL(url);
  }
}

function scaleTo(img, max, quality) {
  const w = img.naturalWidth;
  const h = img.naturalHeight;
  const s = Math.min(1, max / Math.max(w, h));
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w * s));
  c.height = Math.max(1, Math.round(h * s));
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return new Promise((resolve) => c.toBlob(resolve, 'image/jpeg', quality));
}

function pickFiles(accept, multiple) {
  return new Promise((resolve) => {
    const input = $('#fileInput');
    input.accept = accept;
    input.multiple = multiple;
    input.value = '';
    input.onchange = () => resolve([...input.files]);
    input.click();
  });
}
const pickPhotos = () => pickFiles('image/*', true);

const urlCache = new Map();
function photoURL(id, kind = 'thumb') {
  const key = `${id}:${kind}`;
  if (!urlCache.has(key)) {
    urlCache.set(
      key,
      db.getPhoto(id).then((r) => (r ? URL.createObjectURL(r[kind] || r.full) : null)).catch(() => null),
    );
  }
  return urlCache.get(key);
}
function forgetPhotos(ids) {
  for (const id of ids) {
    for (const kind of ['thumb', 'full']) {
      const key = `${id}:${kind}`;
      const p = urlCache.get(key);
      if (p) p.then((u) => u && URL.revokeObjectURL(u));
      urlCache.delete(key);
    }
  }
}
function hydrate(root) {
  root.querySelectorAll('img[data-photo]').forEach((img) => {
    photoURL(img.dataset.photo, img.dataset.kind || 'thumb').then((u) => {
      if (u) img.src = u;
      else img.parentElement?.classList.add('missing');
    });
  });
}

/* ------------------------------------------------------------------ */
/* State & navigation                                                  */
/* ------------------------------------------------------------------ */

const state = {
  jobs: [],
  filter: { cat: 'all', status: 'open', sort: 'smart', ...prefs.get('filter', {}) },
  q: '',
  view: null,
  currentId: null,
  homeScroll: 0,
  renderToken: 0,
};
if (state.filter.cat !== 'all' && !CATS[state.filter.cat]) state.filter.cat = 'all';
if (!STATUS_TABS[state.filter.status]) state.filter.status = 'open';
if (!SORTS[state.filter.sort]) state.filter.sort = 'smart';
const saveFilter = () => prefs.set('filter', state.filter);

function upsert(job) {
  const i = state.jobs.findIndex((j) => j.id === job.id);
  if (i === -1) state.jobs.push(job);
  else state.jobs[i] = job;
}

async function persist(job, added = [], removed = []) {
  job.updatedAt = new Date().toISOString();
  await db.saveJob(job, added, removed);
  upsert(job);
}

// Hash router with a small in-app history stack, so "back" inside the app
// behaves like the phone's back gesture instead of piling up entries.
const nav = { stack: [location.hash || '#/'], replacing: false };

function onHashChange() {
  const h = location.hash || '#/';
  const s = nav.stack;
  if (nav.replacing) {
    s[s.length - 1] = h;
    nav.replacing = false;
  } else if (s.length > 1 && s[s.length - 2] === h) {
    s.pop();
  } else {
    s.push(h);
  }
  route();
}
function replaceHash(h) {
  if ((location.hash || '#/') === h) return route();
  nav.replacing = true;
  location.replace(h);
}
function goBack(fallback = '#/') {
  if (nav.stack.length > 1) history.back();
  else replaceHash(fallback);
}

function route() {
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  if (state.view === 'home') state.homeScroll = window.scrollY;
  state.renderToken++;
  const [, view, id] = (location.hash.slice(1) || '/').split('/');
  if (!view) return renderHome();
  if (view === 'job' && id) return renderJob(id);
  if (view === 'new') return renderForm();
  if (view === 'edit' && id) return renderForm(id);
  if (view === 'settings') return renderSettings();
  replaceHash('#/');
}

function setView(name) {
  state.view = name;
  document.body.dataset.view = name;
}

/* ------------------------------------------------------------------ */
/* Home: list of jobs                                                  */
/* ------------------------------------------------------------------ */

function matchesStatus(j, s) {
  if (s === 'open') return j.status !== 'done';
  if (s === 'done') return j.status === 'done';
  if (s === 'overdue') return isOverdue(j);
  return true;
}

function matchesQuery(j, q) {
  if (!q) return true;
  const hay = [j.title, j.details, j.location, j.who, CATS[j.category]?.label, ...(j.log || []).map((l) => l.text)]
    .join(' ')
    .toLowerCase();
  return q.toLowerCase().split(/\s+/).filter(Boolean).every((t) => hay.includes(t));
}

function sortJobs(list, sort) {
  const newest = (a, b) => b.createdAt.localeCompare(a.createdAt);
  const byDue = (a, b) => (a.due || '9999').localeCompare(b.due || '9999');
  if (sort === 'newest') return list.sort(newest);
  if (sort === 'oldest') return list.sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (sort === 'due') return list.sort((a, b) => byDue(a, b) || newest(a, b));
  // "Most urgent": open before done, overdue first, then priority, due date, newest.
  return list.sort((a, b) => {
    const da = a.status === 'done';
    const dB = b.status === 'done';
    if (da !== dB) return da ? 1 : -1;
    if (da) return (b.completedAt || '').localeCompare(a.completedAt || '');
    const oa = isOverdue(a);
    const oB = isOverdue(b);
    if (oa !== oB) return oa ? -1 : 1;
    const pa = PRI_RANK[a.priority] ?? 2;
    const pb = PRI_RANK[b.priority] ?? 2;
    return pa - pb || byDue(a, b) || newest(a, b);
  });
}

function renderHome() {
  setView('home');
  state.currentId = null;
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  app.innerHTML = `
    <header class="top">
      <div>
        <p class="eyebrow">${esc(today)}</p>
        <h1>House Jobs</h1>
      </div>
      <a class="icon-btn" href="#/settings" aria-label="Settings and backup">${I.sliders}</a>
    </header>
    <div id="banner"></div>
    <section class="stats" id="stats" aria-label="Summary"></section>
    <label class="search">
      ${I.search}
      <span class="vh">Search jobs</span>
      <input type="search" id="q" placeholder="Search jobs, rooms, people…" value="${esc(state.q)}" autocomplete="off" enterkeyhint="search">
    </label>
    <div class="chips" id="chips" aria-label="Filter by type"></div>
    <div class="tabs" id="tabs" aria-label="Filter by status"></div>
    <div class="list-head">
      <span id="count"></span>
      <label class="sort"><span class="vh">Sort by</span>
        <select id="sort">${Object.entries(SORTS).map(([k, v]) => `<option value="${k}"${state.filter.sort === k ? ' selected' : ''}>${v}</option>`).join('')}</select>
      </label>
    </div>
    <div class="list" id="list"></div>
    <a class="fab" href="#/new">${I.plus}<span>New job</span></a>`;

  $('#q').addEventListener('input', (e) => {
    state.q = e.target.value;
    updateHome();
  });
  $('#sort').addEventListener('change', (e) => {
    state.filter.sort = e.target.value;
    saveFilter();
    updateHome();
  });
  updateHome();
  window.scrollTo(0, state.homeScroll);
}

function updateHome() {
  if (state.view !== 'home') return;
  const { cat, status, sort } = state.filter;
  const jobs = state.jobs;
  const open = jobs.filter((j) => j.status !== 'done');
  const overdue = open.filter(isOverdue).length;
  const owed = open.filter((j) => j.category === 'billing').reduce((s, j) => s + (Number(j.amount) || 0), 0);
  const billsOpen = open.filter((j) => j.category === 'billing').length;

  $('#banner').innerHTML = bannerHTML();

  const statActive = (c, s) => (cat === c && status === s ? ' active' : '');
  $('#stats').innerHTML = `
    <button class="stat${statActive('all', 'open')}" data-act="stat" data-cat="all" data-status="open">
      <b>${open.length}</b><span>open job${open.length === 1 ? '' : 's'}</span></button>
    <button class="stat${overdue ? ' alert' : ''}${statActive('all', 'overdue')}" data-act="stat" data-cat="all" data-status="overdue">
      <b>${overdue}</b><span>overdue</span></button>
    <button class="stat${statActive('billing', 'open')}" data-act="stat" data-cat="billing" data-status="open">
      <b>${owed ? gbp0.format(owed) : billsOpen}</b><span>${owed ? 'to chase' : `bill${billsOpen === 1 ? '' : 's'} to chase`}</span></button>`;

  const inStatus = jobs.filter((j) => matchesStatus(j, status));
  $('#chips').innerHTML = [
    `<button class="chip" data-act="cat" data-cat="all" aria-pressed="${cat === 'all'}">All <span class="n">${inStatus.length}</span></button>`,
    ...CAT_KEYS.map((k) => {
      const n = inStatus.filter((j) => j.category === k).length;
      return `<button class="chip cat-${k}" data-act="cat" data-cat="${k}" aria-pressed="${cat === k}"><i class="dot"></i>${CATS[k].chip} <span class="n">${n}</span></button>`;
    }),
  ].join('');

  $('#tabs').innerHTML = Object.entries(STATUS_TABS)
    .map(([k, v]) => `<button data-act="status" data-status="${k}" aria-pressed="${status === k}">${v}${k === 'overdue' && overdue ? ` <span class="badge">${overdue}</span>` : ''}</button>`)
    .join('');

  const list = sortJobs(
    jobs.filter((j) => (cat === 'all' || j.category === cat) && matchesStatus(j, status) && matchesQuery(j, state.q)),
    sort,
  );
  $('#count').textContent = `${list.length} job${list.length === 1 ? '' : 's'}`;
  const el = $('#list');
  el.innerHTML = list.length ? list.map(cardHTML).join('') : emptyHTML();
  hydrate(el);
}

function bannerHTML() {
  if (state.jobs.length < 3) return '';
  const last = prefs.get('lastBackup', null);
  if (last && daysBetween(new Date(last), new Date()) < 30) return '';
  const snooze = prefs.get('backupSnooze', null);
  if (snooze && daysBetween(new Date(snooze), new Date()) < 7) return '';
  const msg = last ? `Last backup was ${ago(new Date(last))}.` : 'Your jobs are only saved on this device.';
  return `<div class="banner"><span>${msg} <a href="#/settings">Back up now</a></span>
    <button data-act="snooze-backup" aria-label="Dismiss">${I.x}</button></div>`;
}

function emptyHTML() {
  if (!state.jobs.length) {
    return `<div class="empty">${HOUSE_ART}
      <h2>Nothing logged yet</h2>
      <p>Snap a photo of the first thing that needs fixing, upgrading or chasing.</p>
      <a class="btn primary" href="#/new">${I.camera} Log a job</a></div>`;
  }
  if (state.filter.status === 'overdue' && !state.q) {
    return `<div class="empty"><h2>Nothing overdue</h2><p>You're on top of things.</p>
      <button class="btn secondary" data-act="clear-filters">Show open jobs</button></div>`;
  }
  return `<div class="empty"><h2>No matching jobs</h2><p>Try a different filter or search.</p>
    <button class="btn secondary" data-act="clear-filters">Clear filters</button></div>`;
}

function cardHTML(j) {
  const c = CATS[j.category] || CATS.other;
  const due = dueInfo(j);
  const created = new Date(j.createdAt);
  const photos = j.photoIds || [];
  const chases = chasesOf(j);
  const flags = [
    `<span class="tag">${c.label}</span>`,
    j.priority === 'high' || j.priority === 'urgent' ? `<span class="pri pri-${j.priority}">${PRIORITIES[j.priority]}</span>` : '',
    j.status === 'doing' ? '<span class="pill">In progress</span>' : '',
    j.status === 'done' ? `<span class="pill done">${I.check}Done</span>` : '',
    j.amount ? `<span class="amt">${money(j.amount)}</span>` : '',
  ].join('');
  const where = [j.location, j.who].filter(Boolean).map(esc).join(' · ');
  let extra = '';
  if (j.status === 'done') {
    if (j.completedAt) extra = `<div class="due">${j.category === 'billing' ? 'Sorted' : 'Done'} ${fmtDay(new Date(j.completedAt))}</div>`;
  } else {
    const bits = [
      due ? `<span class="${due.cls}">${due.text}</span>` : '',
      chases.length ? `<span>Chased ${chases.length}×, last ${ago(new Date(chases[chases.length - 1].at))}</span>` : '',
    ].filter(Boolean);
    if (bits.length) extra = `<div class="due">${bits.join('<span class="sep">·</span>')}</div>`;
  }
  return `<a class="card cat-${j.category}${j.status === 'done' ? ' is-done' : ''}${isOverdue(j) ? ' is-overdue' : ''}" href="#/job/${j.id}">
    <div class="thumb">${photos.length ? `<img data-photo="${photos[0]}" alt="">` : I.cat[j.category] || I.cat.other}${photos.length > 1 ? `<span class="count">${photos.length}</span>` : ''}</div>
    <div class="card-body">
      <div class="card-title">${esc(j.title)}</div>
      <div class="meta">${flags}</div>
      <div class="sub">${where ? `${where} · ` : ''}${loggedText(created)}</div>
      ${extra}
    </div>
  </a>`;
}

/* ------------------------------------------------------------------ */
/* Job detail                                                          */
/* ------------------------------------------------------------------ */

function renderJob(id) {
  setView('job');
  state.currentId = id;
  const j = state.jobs.find((x) => x.id === id);
  if (!j) {
    app.innerHTML = `<header class="bar"><button class="link-btn" data-act="back">${I.back}Jobs</button></header>
      <div class="empty"><h2>Job not found</h2><p>It may have been deleted.</p></div>`;
    return;
  }
  const c = CATS[j.category] || CATS.other;
  const created = new Date(j.createdAt);
  const due = dueInfo(j);
  const photos = j.photoIds || [];
  const chases = chasesOf(j);
  const lastChase = chases[chases.length - 1];

  const facts = [
    ['Logged', `${fmtDateTime(created)}<small>${ago(created)}</small>`],
    j.due ? [c.due, `${fmtDay(parseLocalDate(j.due))}${due ? `<small class="${due.cls}">${due.text}</small>` : ''}`] : null,
    j.location ? ['Where', esc(j.location)] : null,
    j.amount != null && j.amount !== '' ? [c.amount.replace(' (£)', ''), money(j.amount)] : null,
    j.who ? [c.who, esc(j.who)] : null,
    lastChase ? ['Last chased', `${fmtDay(new Date(lastChase.at))}<small>${chases.length} chase${chases.length === 1 ? '' : 's'} in total</small>`] : null,
    j.completedAt && j.status === 'done' ? [j.category === 'billing' ? 'Sorted' : 'Done', fmtDateTime(new Date(j.completedAt))] : null,
  ].filter(Boolean);

  app.innerHTML = `
    <header class="bar">
      <button class="link-btn" data-act="back">${I.back}Jobs</button>
      <a class="link-btn" href="#/edit/${j.id}">Edit</a>
    </header>
    ${
      photos.length
        ? `<div class="gallery${photos.length > 1 ? ' multi' : ''}">${photos
            .map((pid, i) => `<button class="shot" data-act="view-photo" data-i="${i}" aria-label="View photo ${i + 1}"><img data-photo="${pid}" data-kind="full" alt=""></button>`)
            .join('')}</div>`
        : `<button class="hero-add" data-act="add-photos">${I.camera}<span>Add a photo</span></button>`
    }
    <article class="detail cat-${j.category}">
      <div class="meta">
        <span class="tag">${c.label}</span>
        <span class="pill status-${j.status}">${j.category === 'billing' && j.status === 'done' ? 'Sorted' : STATUS[j.status]}</span>
        ${j.priority !== 'normal' ? `<span class="pri pri-${j.priority}">${PRIORITIES[j.priority]} priority</span>` : ''}
      </div>
      <h1 class="detail-title">${esc(j.title)}</h1>
      ${j.details ? `<p class="details">${esc(j.details)}</p>` : ''}
      <dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <div class="actions">${actionsHTML(j)}</div>

      <section class="timeline">
        <h2>History</h2>
        <form class="note-form" id="noteForm">
          <label class="vh" for="noteText">Add an update</label>
          <textarea id="noteText" name="text" rows="1" placeholder="Add an update or note…"></textarea>
          <button class="btn secondary" type="submit">Add</button>
        </form>
        <ol>${[...(j.log || [])].reverse().map(logItemHTML).join('')}</ol>
      </section>

      <div class="footer-actions">
        ${photos.length ? `<button class="btn secondary block" data-act="add-photos">${I.camera} Add more photos</button>` : ''}
        <button class="btn danger block" data-act="delete">Delete job</button>
      </div>
    </article>`;

  hydrate(app);
  window.scrollTo(0, 0);

  const noteText = $('#noteText');
  noteText.addEventListener('input', () => {
    noteText.style.height = 'auto';
    noteText.style.height = `${Math.max(50, noteText.scrollHeight + 2)}px`;
  });
  $('#noteForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = $('#noteText').value.trim();
    if (!text) return $('#noteText').focus();
    j.log = [...(j.log || []), logEntry('note', text)];
    await safely(() => persist(j));
    renderJob(j.id);
    toast('Update added');
  });
}

function actionsHTML(j) {
  if (j.status === 'done') {
    return `<button class="btn secondary block" data-act="set-status" data-status="todo">${I.undo} Reopen</button>`;
  }
  if (j.category === 'billing') {
    return `<button class="btn primary" data-act="chase">${I.send} Log a chase</button>
      <button class="btn secondary" data-act="set-status" data-status="done">${I.check} Paid / sorted</button>`;
  }
  if (j.status === 'doing') {
    return `<button class="btn secondary" data-act="set-status" data-status="todo">${I.undo} Not started</button>
      <button class="btn primary" data-act="set-status" data-status="done">${I.check} Mark done</button>`;
  }
  return `<button class="btn secondary" data-act="set-status" data-status="doing">${I.play} Start</button>
    <button class="btn primary" data-act="set-status" data-status="done">${I.check} Mark done</button>`;
}

function logItemHTML(l) {
  const removable = l.type === 'note' || l.type === 'chase';
  return `<li class="t-${l.type}">
    <div class="t-text">${esc(l.text)}</div>
    <time datetime="${esc(l.at)}">${fmtDateTime(new Date(l.at))}</time>
    ${removable ? `<button class="t-del" data-act="del-log" data-id="${esc(l.id)}" aria-label="Delete this entry">${I.x}</button>` : ''}
  </li>`;
}

function applyStatus(job, status) {
  const from = job.status;
  if (from === status) return;
  job.status = status;
  job.completedAt = status === 'done' ? new Date().toISOString() : null;
  const text =
    status === 'done'
      ? job.category === 'billing' ? 'Marked as paid / sorted' : 'Marked as done'
      : status === 'doing' ? 'Started' : from === 'done' ? 'Reopened' : 'Moved back to to-do';
  job.log = [...(job.log || []), logEntry('status', text)];
}

function openChaseSheet(job) {
  const next = localDateStr(addDays(new Date(), 7));
  sheet(
    `<h2 tabindex="-1" autofocus>Log a chase</h2>
    <p class="muted">${job.who ? `Chasing ${esc(job.who)}.` : 'Record that you chased this up today.'}</p>
    <div class="field" role="radiogroup" aria-label="How you chased">
      <span class="label">How</span>
      <div class="choices">${Object.keys(CHASE_METHODS).map((m, i) => choice('method', m, m, i === 0)).join('')}</div>
    </div>
    <label class="field"><span class="label">Notes (optional)</span>
      <textarea name="note" rows="2" placeholder="Who you spoke to, reference number, what they said…"></textarea></label>
    <label class="field"><span class="label">Chase again by</span>
      <input type="date" name="next" value="${next}"></label>
    <div class="sheet-actions">
      <button type="button" class="btn secondary" data-close>Cancel</button>
      <button type="submit" class="btn primary">${I.send} Log chase</button>
    </div>`,
    async (fd) => {
      const note = String(fd.get('note') || '').trim();
      const text = CHASE_METHODS[fd.get('method')] || 'Chased';
      job.log = [...(job.log || []), logEntry('chase', note ? `${text}: ${note}` : text)];
      if (fd.get('next')) job.due = fd.get('next');
      await safely(() => persist(job));
      if (state.currentId === job.id) renderJob(job.id);
      toast('Chase logged');
    },
  );
}

function openViewer(job, index) {
  const ids = job.photoIds || [];
  const d = document.createElement('dialog');
  d.className = 'viewer';
  d.innerHTML = `
    <div class="viewer-track">${ids.map((id) => `<figure><img data-photo="${id}" data-kind="full" alt=""></figure>`).join('')}</div>
    <button class="viewer-close" aria-label="Close">${I.x}</button>
    ${ids.length > 1 ? '<div class="viewer-count"></div>' : ''}`;
  document.body.append(d);
  const track = $('.viewer-track', d);
  const count = $('.viewer-count', d);
  const update = () => {
    if (count) count.textContent = `${Math.round(track.scrollLeft / track.clientWidth) + 1} / ${ids.length}`;
  };
  track.addEventListener('scroll', update, { passive: true });
  $('.viewer-close', d).addEventListener('click', () => d.close());
  d.addEventListener('close', () => d.remove());
  d.showModal();
  hydrate(d);
  track.scrollLeft = index * track.clientWidth;
  update();
}

async function addPhotosToJob(job) {
  const files = await pickPhotos();
  if (!files.length) return;
  toast(files.length > 1 ? 'Adding photos…' : 'Adding photo…');
  const now = new Date().toISOString();
  const recs = [];
  for (const f of files) {
    try {
      const { full, thumb } = await processImage(f);
      recs.push({ id: uid(), jobId: job.id, full, thumb, createdAt: now });
    } catch {
      toast(`Couldn't read ${f.name || 'that image'}`);
    }
  }
  if (!recs.length) return;
  job.photoIds = [...(job.photoIds || []), ...recs.map((r) => r.id)];
  job.log = [...(job.log || []), logEntry('photo', `Added ${recs.length} photo${recs.length === 1 ? '' : 's'}`)];
  if (await safely(() => persist(job, recs))) {
    if (state.currentId === job.id && state.view === 'job') renderJob(job.id);
    toast(`${recs.length} photo${recs.length === 1 ? '' : 's'} added`);
  }
}

async function deleteCurrentJob(job) {
  if (!confirm(`Delete “${job.title}”? This removes its photos and history too.`)) return;
  if (!(await safely(() => db.deleteJob(job.id)))) return;
  forgetPhotos(job.photoIds || []);
  state.jobs = state.jobs.filter((j) => j.id !== job.id);
  toast('Job deleted');
  goBack('#/');
}

/* ------------------------------------------------------------------ */
/* Add / edit form                                                     */
/* ------------------------------------------------------------------ */

let draft = null; // { photos: [{id, url?, full?, thumb?, saved, pending}], removed: [], dirty }

function choice(name, value, label, checked, cls = '') {
  return `<label class="choice ${cls}"><input type="radio" name="${name}" value="${esc(value)}"${checked ? ' checked' : ''}><span>${label}</span></label>`;
}

function renderForm(id) {
  setView('form');
  const existing = id ? state.jobs.find((j) => j.id === id) : null;
  state.currentId = existing?.id ?? null;
  if (id && !existing) {
    app.innerHTML = `<header class="bar"><button class="link-btn" data-act="back">${I.back}Jobs</button></header>
      <div class="empty"><h2>Job not found</h2></div>`;
    return;
  }
  const j = existing || {
    category: CATS[state.filter.cat] ? state.filter.cat : 'repair',
    priority: 'normal',
    status: 'todo',
  };
  const c = CATS[j.category] || CATS.other;
  draft = {
    photos: (existing?.photoIds || []).map((pid) => ({ id: pid, saved: true })),
    removed: [],
    dirty: false,
  };
  const locations = [...new Set(state.jobs.map((x) => x.location).filter(Boolean))].sort();

  app.innerHTML = `
    <header class="bar form-bar">
      <button class="link-btn" data-act="cancel-form">Cancel</button>
      <h2>${existing ? 'Edit job' : 'New job'}</h2>
      <button class="link-btn strong" type="submit" form="jobForm">Save</button>
    </header>
    <form id="jobForm" class="form" novalidate autocomplete="off">
      <div class="photos" id="photoGrid"></div>

      <label class="field" id="titleField"><span class="label">What's the job?</span>
        <input name="title" maxlength="140" required placeholder="${esc(c.titlePh)}" value="${esc(j.title)}" enterkeyhint="next">
        <span class="error" hidden>Give the job a short name.</span>
      </label>

      <label class="field"><span class="label">What needs doing</span>
        <textarea name="details" rows="4" placeholder="${esc(c.detailsPh)}">${esc(j.details)}</textarea></label>

      <div class="field" role="radiogroup" aria-label="Type of job"><span class="label">Type</span>
        <div class="choices">${CAT_KEYS.map((k) => choice('category', k, `<i class="dot"></i>${CATS[k].label}`, j.category === k, `cat-${k}`)).join('')}</div>
      </div>

      <div class="field" role="radiogroup" aria-label="Priority"><span class="label">Priority</span>
        <div class="choices">${Object.entries(PRIORITIES).map(([k, v]) => choice('priority', k, v, j.priority === k, `p-${k}`)).join('')}</div>
      </div>

      ${
        existing
          ? `<div class="field" role="radiogroup" aria-label="Status"><span class="label">Status</span>
          <div class="choices">${Object.entries(STATUS).map(([k, v]) => choice('status', k, v, j.status === k)).join('')}</div></div>`
          : ''
      }

      <div class="row2">
        <label class="field"><span class="label">Where</span>
          <input name="location" list="locations" placeholder="e.g. Kitchen" value="${esc(j.location)}" autocapitalize="words"></label>
        <label class="field"><span class="label" id="dueLabel">${c.due}</span>
          <input type="date" name="due" value="${esc(j.due)}"></label>
      </div>
      <div class="row2">
        <label class="field" id="amountField"><span class="label" id="amountLabel">${c.amount}</span>
          <input name="amount" inputmode="decimal" placeholder="0.00" value="${j.amount ?? ''}">
          <span class="error" hidden>Numbers only, e.g. 120.50</span></label>
        <label class="field"><span class="label" id="whoLabel">${c.who}</span>
          <input name="who" placeholder="${esc(c.whoPh)}" value="${esc(j.who)}" autocapitalize="words"></label>
      </div>

      <p class="logged-note">${existing ? `Logged ${fmtDateTime(new Date(existing.createdAt))}` : `Today's date and time will be logged automatically.`}</p>
      <button class="btn primary block" type="submit">${existing ? 'Save changes' : `${I.plus} Add job`}</button>
    </form>
    <datalist id="locations">${locations.map((l) => `<option value="${esc(l)}">`).join('')}</datalist>`;

  renderPhotoGrid();
  window.scrollTo(0, 0);

  const form = $('#jobForm');
  const f = (name) => form.elements.namedItem(name);
  form.addEventListener('input', () => (draft.dirty = true));
  form.addEventListener('change', (e) => {
    draft.dirty = true;
    if (e.target.name === 'category') {
      const cc = CATS[e.target.value];
      $('#dueLabel').textContent = cc.due;
      $('#amountLabel').textContent = cc.amount;
      $('#whoLabel').textContent = cc.who;
      f('who').placeholder = cc.whoPh;
      f('title').placeholder = cc.titlePh;
      f('details').placeholder = cc.detailsPh;
    }
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    submitForm(form, existing);
  });
  if (!existing) f('title').focus({ preventScroll: true });
}

function renderPhotoGrid() {
  const grid = $('#photoGrid');
  if (!grid) return;
  const tiles = draft.photos.map((p, i) => {
    if (p.pending) return '<div class="tile pending" aria-label="Processing photo"></div>';
    const img = p.saved ? `<img data-photo="${p.id}" alt="">` : `<img src="${p.url}" alt="">`;
    return `<div class="tile">${img}<button type="button" class="tile-x" data-act="remove-photo" data-i="${i}" aria-label="Remove photo">${I.x}</button></div>`;
  });
  const none = !draft.photos.length;
  tiles.push(
    `<button type="button" class="tile add${none ? ' big' : ''}" data-act="pick-photo">${I.camera}<span>${none ? 'Take or choose a photo' : 'Add more'}</span></button>`,
  );
  grid.innerHTML = tiles.join('');
  hydrate(grid);
}

async function addDraftPhotos() {
  const files = await pickPhotos();
  if (!files.length || !draft) return;
  const d = draft;
  d.dirty = true;
  const slots = files.map(() => {
    const p = { id: uid(), pending: true };
    d.photos.push(p);
    return p;
  });
  renderPhotoGrid();
  await Promise.all(
    files.map(async (f, i) => {
      const p = slots[i];
      try {
        const { full, thumb } = await processImage(f);
        Object.assign(p, { full, thumb, url: URL.createObjectURL(thumb), pending: false, saved: false });
      } catch {
        d.photos.splice(d.photos.indexOf(p), 1);
        toast(`Couldn't read ${f.name || 'that image'}`);
      }
    }),
  );
  if (draft === d) renderPhotoGrid();
}

function removeDraftPhoto(i) {
  const p = draft.photos[i];
  if (!p) return;
  draft.photos.splice(i, 1);
  draft.dirty = true;
  if (p.saved) draft.removed.push(p.id);
  else if (p.url) URL.revokeObjectURL(p.url);
  renderPhotoGrid();
}

async function submitForm(form, existing) {
  const fd = new FormData(form);
  const title = String(fd.get('title') || '').trim();
  const titleErr = $('#titleField .error');
  titleErr.hidden = !!title;
  $('#titleField').classList.toggle('invalid', !title);
  if (!title) {
    form.elements.namedItem('title').focus();
    return;
  }
  const amountRaw = String(fd.get('amount') || '').replace(/[£,\s]/g, '');
  const amount = amountRaw === '' ? null : Number(amountRaw);
  const amountBad = amountRaw !== '' && !Number.isFinite(amount);
  $('#amountField .error').hidden = !amountBad;
  $('#amountField').classList.toggle('invalid', amountBad);
  if (amountBad) {
    form.elements.namedItem('amount').focus();
    return;
  }
  if (draft.photos.some((p) => p.pending)) {
    toast('Hang on, still processing photos…');
    return;
  }

  const now = new Date().toISOString();
  const job = existing
    ? { ...existing, log: [...(existing.log || [])] }
    : { id: uid(), createdAt: now, status: 'todo', completedAt: null, log: [logEntry('created', 'Job logged')] };
  const fields = {
    title,
    details: String(fd.get('details') || '').trim(),
    category: CATS[fd.get('category')] ? fd.get('category') : 'other',
    priority: PRIORITIES[fd.get('priority')] ? fd.get('priority') : 'normal',
    location: String(fd.get('location') || '').trim(),
    due: String(fd.get('due') || ''),
    amount,
    who: String(fd.get('who') || '').trim(),
  };
  if (existing && Object.keys(fields).some((k) => (existing[k] ?? '') !== (fields[k] ?? ''))) {
    job.log.push(logEntry('edit', 'Details edited'));
  }
  Object.assign(job, fields);
  if (existing && STATUS[fd.get('status')]) applyStatus(job, fd.get('status'));

  const added = draft.photos
    .filter((p) => !p.saved)
    .map((p) => ({ id: p.id, jobId: job.id, full: p.full, thumb: p.thumb, createdAt: now }));
  if (existing && added.length) {
    job.log.push(logEntry('photo', `Added ${added.length} photo${added.length === 1 ? '' : 's'}`));
  }
  job.photoIds = draft.photos.map((p) => p.id);

  if (!(await safely(() => persist(job, added, draft.removed)))) return;
  draft.photos.filter((p) => !p.saved && p.url).forEach((p) => urlCache.set(`${p.id}:thumb`, Promise.resolve(p.url)));
  forgetPhotos(draft.removed);
  draft = null;
  requestPersistentStorage();
  toast(existing ? 'Changes saved' : 'Job logged');
  if (existing) goBack(`#/job/${job.id}`);
  else replaceHash(`#/job/${job.id}`);
}

function cancelForm() {
  if (draft?.dirty && !confirm('Discard your changes?')) return;
  draft?.photos.forEach((p) => !p.saved && p.url && URL.revokeObjectURL(p.url));
  draft = null;
  goBack(state.currentId ? `#/job/${state.currentId}` : '#/');
}

/* ------------------------------------------------------------------ */
/* Settings, backup & restore                                          */
/* ------------------------------------------------------------------ */

async function renderSettings() {
  setView('settings');
  state.currentId = null;
  const token = state.renderToken;
  const [photoCount, estimate, persisted] = await Promise.all([
    db.countPhotos().catch(() => 0),
    navigator.storage?.estimate?.().catch(() => null),
    navigator.storage?.persisted?.().catch(() => false),
  ]);
  if (token !== state.renderToken) return; // user navigated away meanwhile
  const last = prefs.get('lastBackup', null);
  const n = state.jobs.length;

  app.innerHTML = `
    <header class="bar">
      <button class="link-btn" data-act="back">${I.back}Jobs</button>
      <h2>Settings &amp; backup</h2>
      <span class="bar-spacer"></span>
    </header>

    <section class="panel">
      <h3>Your data</h3>
      <p>Jobs and photos are saved privately on this device, not uploaded anywhere. Back up every so often so a lost or reset phone doesn't take them with it.</p>
      <dl class="facts plain">
        <div><dt>Jobs</dt><dd>${n}</dd></div>
        <div><dt>Photos</dt><dd>${photoCount}</dd></div>
        ${estimate?.usage != null ? `<div><dt>Space used</dt><dd>${fmtBytes(estimate.usage)}</dd></div>` : ''}
        <div><dt>Last backup</dt><dd>${last ? `${fmtDay(new Date(last))} <small>${ago(new Date(last))}</small>` : 'Never'}</dd></div>
        ${persisted != null ? `<div><dt>Protected from clean-up</dt><dd>${persisted ? 'Yes' : 'Not yet'}</dd></div>` : ''}
      </dl>
      <div class="stack">
        <button class="btn primary block" data-act="export"${n ? '' : ' disabled'}>${I.download} Back up jobs &amp; photos</button>
        <button class="btn secondary block" data-act="import">${I.upload} Restore from a backup</button>
        <button class="btn secondary block" data-act="csv"${n ? '' : ' disabled'}>${I.table} Export as spreadsheet (CSV)</button>
      </div>
    </section>

    <section class="panel">
      <h3>Put it on your home screen</h3>
      <p><b>iPhone:</b> open this page in Safari, tap Share, then <i>Add to Home Screen</i>.<br>
      <b>Android:</b> open in Chrome, tap ⋮, then <i>Install app</i> or <i>Add to Home screen</i>.</p>
      <p>It then opens full-screen like a normal app and works offline. On iPhone, installing also stops Safari clearing the data if you don't open it for a while.</p>
    </section>

    <section class="panel">
      <h3>Start again</h3>
      <p>Permanently delete every job and photo on this device.</p>
      <button class="btn danger-outline block" data-act="wipe"${n ? '' : ' disabled'}>Delete all jobs</button>
    </section>

    <p class="version">House Jobs v${VERSION}</p>`;
  window.scrollTo(0, 0);
}

// Show a sheet with a button: sharing/downloading needs a fresh tap on iOS.
function offerFile(blob, name, title, detail, onSaved) {
  sheet(
    `<h2 tabindex="-1" autofocus>${esc(title)}</h2>
    <p class="muted">${esc(detail)}<br>${esc(name)} · ${fmtBytes(blob.size)}</p>
    <div class="sheet-actions">
      <button type="button" class="btn secondary" data-close>Cancel</button>
      <button type="submit" class="btn primary">${I.download} Save file</button>
    </div>`,
    async () => {
      if (await saveFile(blob, name)) onSaved?.();
    },
  );
}

async function saveFile(blob, name) {
  const file = new File([blob], name, { type: blob.type });
  const touch = matchMedia('(pointer: coarse)').matches;
  if (touch && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: name });
      return true;
    } catch (e) {
      if (e.name === 'AbortError') return false;
      // fall through to a normal download
    }
  }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  return true;
}

async function exportBackup() {
  toast('Preparing backup…');
  try {
    const [jobs, photos] = await Promise.all([db.getAllJobs(), db.getAllPhotos()]);
    const out = {
      app: 'house-jobs',
      version: 1,
      exportedAt: new Date().toISOString(),
      jobs,
      photos: await Promise.all(
        photos.map(async (p) => ({
          id: p.id,
          jobId: p.jobId,
          createdAt: p.createdAt,
          full: await blobToDataURL(p.full),
          thumb: await blobToDataURL(p.thumb || p.full),
        })),
      ),
    };
    const blob = new Blob([JSON.stringify(out)], { type: 'application/json' });
    offerFile(
      blob,
      `house-jobs-backup-${todayStr()}.json`,
      'Backup ready',
      `${jobs.length} job${jobs.length === 1 ? '' : 's'} and ${photos.length} photo${photos.length === 1 ? '' : 's'}. Save it somewhere safe, like iCloud Drive or Google Drive.`,
      () => {
        prefs.set('lastBackup', new Date().toISOString());
        toast('Backup saved');
        if (state.view === 'settings') renderSettings();
      },
    );
  } catch (e) {
    toast(`Backup failed: ${e.message}`);
  }
}

async function importBackup() {
  const [file] = await pickFiles('.json,application/json', false);
  if (!file) return;
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    return toast("That file isn't a backup");
  }
  if (data?.app !== 'house-jobs' || !Array.isArray(data.jobs)) return toast("That isn't a House Jobs backup");
  const jobs = data.jobs.filter((j) => j && typeof j.id === 'string' && typeof j.title === 'string' && j.createdAt);
  const known = new Set(state.jobs.map((j) => j.id));
  const fresh = jobs.filter((j) => !known.has(j.id)).length;
  const msg =
    `Restore ${jobs.length} job${jobs.length === 1 ? '' : 's'} from ${file.name}?` +
    (jobs.length - fresh ? `\n\n${jobs.length - fresh} already on this device will be replaced with the backup copy.` : '');
  if (!confirm(msg)) return;
  try {
    const photos = (Array.isArray(data.photos) ? data.photos : [])
      .filter((p) => p && typeof p.id === 'string' && typeof p.full === 'string' && p.full.startsWith('data:image/'))
      .map((p) => ({
        id: p.id,
        jobId: p.jobId,
        createdAt: p.createdAt,
        full: dataURLToBlob(p.full),
        thumb: dataURLToBlob(typeof p.thumb === 'string' && p.thumb.startsWith('data:image/') ? p.thumb : p.full),
      }));
    jobs.forEach((j) => {
      j.log = Array.isArray(j.log) ? j.log : [];
      j.photoIds = Array.isArray(j.photoIds) ? j.photoIds : [];
      if (!CATS[j.category]) j.category = 'other';
      if (!STATUS[j.status]) j.status = 'todo';
      if (!PRIORITIES[j.priority]) j.priority = 'normal';
    });
    await db.importAll(jobs, photos);
    forgetPhotos(photos.map((p) => p.id));
    state.jobs = await db.getAllJobs();
    toast(`Restored ${jobs.length} job${jobs.length === 1 ? '' : 's'}`);
    requestPersistentStorage();
    if (state.view === 'settings') renderSettings();
  } catch (e) {
    toast(`Restore failed: ${e.message}`);
  }
}

function exportCSV() {
  const lastChase = (j) => chasesOf(j).pop();
  const stamp = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return `${localDateStr(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };
  const cols = [
    ['Title', (j) => j.title],
    ['Type', (j) => CATS[j.category]?.label],
    ['Status', (j) => STATUS[j.status]],
    ['Priority', (j) => PRIORITIES[j.priority]],
    ['Where', (j) => j.location],
    ['Logged', (j) => stamp(j.createdAt)],
    ['Due / chase by', (j) => j.due],
    ['Amount (£)', (j) => j.amount ?? ''],
    ['Who', (j) => j.who],
    ['Times chased', (j) => chasesOf(j).length || ''],
    ['Last chased', (j) => stamp(lastChase(j)?.at)],
    ['Completed', (j) => stamp(j.completedAt)],
    ['Photos', (j) => (j.photoIds || []).length],
    ['What needs doing', (j) => j.details],
  ];
  const cell = (v) => {
    let s = String(v ?? '');
    if (typeof v === 'string' && /^[=+\-@\t\r]/.test(s)) s = `'${s}`; // stop spreadsheets running it as a formula
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const rows = sortJobs([...state.jobs], 'newest').map((j) => cols.map(([, f]) => f(j)));
  const csv = [cols.map(([h]) => h), ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
  const blob = new Blob(['﻿', csv], { type: 'text/csv' });
  offerFile(blob, `house-jobs-${todayStr()}.csv`, 'Spreadsheet ready', `${rows.length} jobs, no photos. Opens in Excel, Numbers or Google Sheets.`);
}

async function wipeAll() {
  const n = state.jobs.length;
  if (!confirm(`Delete all ${n} job${n === 1 ? '' : 's'} and their photos from this device?\n\nThis can't be undone.`)) return;
  if (!(await safely(() => db.clearAll()))) return;
  forgetPhotos(state.jobs.flatMap((j) => j.photoIds || []));
  state.jobs = [];
  toast('Everything deleted');
  renderSettings();
}

function requestPersistentStorage() {
  navigator.storage?.persist?.().catch(() => {});
}

/* ------------------------------------------------------------------ */
/* Bottom sheet dialog                                                 */
/* ------------------------------------------------------------------ */

function sheet(inner, onSubmit) {
  const d = document.createElement('dialog');
  d.className = 'sheet';
  d.innerHTML = `<form class="sheet-body">${inner}</form>`;
  document.body.append(d);
  const form = $('form', d);
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('[type=submit]');
    if (btn) btn.disabled = true;
    try {
      await onSubmit?.(new FormData(form));
    } finally {
      if (d.open) d.close();
    }
  });
  d.addEventListener('click', (e) => {
    if (e.target === d || e.target.closest('[data-close]')) d.close();
  });
  d.addEventListener('close', () => d.remove());
  d.showModal();
  return d;
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

async function safely(fn) {
  try {
    await fn();
    return true;
  } catch (e) {
    console.error(e);
    toast(`Couldn't save: ${e?.message || e}`);
    return false;
  }
}

const STATUS_TOAST = { done: 'Nice one, marked as done', doing: 'Job started', todo: 'Job reopened' };

app.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const job = state.jobs.find((j) => j.id === state.currentId);

  switch (act) {
    case 'cat':
      state.filter.cat = el.dataset.cat;
      saveFilter();
      updateHome();
      break;
    case 'status':
      state.filter.status = el.dataset.status;
      saveFilter();
      updateHome();
      break;
    case 'stat':
      state.filter.cat = el.dataset.cat;
      state.filter.status = el.dataset.status;
      saveFilter();
      updateHome();
      break;
    case 'clear-filters':
      state.filter.cat = 'all';
      state.filter.status = 'open';
      state.q = '';
      $('#q').value = '';
      saveFilter();
      updateHome();
      break;
    case 'snooze-backup':
      prefs.set('backupSnooze', new Date().toISOString());
      $('#banner').innerHTML = '';
      break;
    case 'back':
      goBack('#/');
      break;
    case 'set-status':
      if (!job) break;
      applyStatus(job, el.dataset.status);
      if (await safely(() => persist(job))) {
        renderJob(job.id);
        toast(job.category === 'billing' && job.status === 'done' ? 'Marked as sorted' : STATUS_TOAST[job.status]);
      }
      break;
    case 'chase':
      if (job) openChaseSheet(job);
      break;
    case 'view-photo':
      if (job) openViewer(job, Number(el.dataset.i));
      break;
    case 'add-photos':
      if (job) addPhotosToJob(job);
      break;
    case 'del-log':
      if (!job || !confirm('Delete this entry from the history?')) break;
      job.log = job.log.filter((l) => l.id !== el.dataset.id);
      if (await safely(() => persist(job))) renderJob(job.id);
      break;
    case 'delete':
      if (job) deleteCurrentJob(job);
      break;
    case 'pick-photo':
      addDraftPhotos();
      break;
    case 'remove-photo':
      removeDraftPhoto(Number(el.dataset.i));
      break;
    case 'cancel-form':
      cancelForm();
      break;
    case 'export':
      exportBackup();
      break;
    case 'import':
      importBackup();
      break;
    case 'csv':
      exportCSV();
      break;
    case 'wipe':
      wipeAll();
      break;
  }
});

window.addEventListener('hashchange', onHashChange);

// Dates like "today" / "overdue" go stale if the app sits open overnight.
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && state.view === 'home') updateHome();
});

async function init() {
  try {
    state.jobs = await db.getAllJobs();
  } catch (e) {
    app.innerHTML = `<div class="empty">${HOUSE_ART}<h2>Can't open storage</h2>
      <p>${esc(e?.message || e)}. Private browsing mode can block saving. Try a normal tab.</p></div>`;
    return;
  }
  route();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

init();
