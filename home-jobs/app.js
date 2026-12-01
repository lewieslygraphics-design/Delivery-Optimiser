import * as db from './db.js';

const VERSION = '2.0.0';

/* ------------------------------------------------------------------ */
/* Config                                                              */
/* ------------------------------------------------------------------ */

const CATS = {
  repair: {
    label: 'Repair', short: 'Repair', chip: 'Repairs', due: 'Due by', amount: 'Cost', who: 'Tradesperson',
    whoPh: 'Dave the plumber', titlePh: 'e.g. Leaking tap in the kitchen',
    detailsPh: "What needs doing: what's broken, sizes, parts…",
  },
  upgrade: {
    label: 'Upgrade', short: 'Upgrade', chip: 'Upgrades', due: 'Due by', amount: 'Budget', who: 'Supplier',
    whoPh: 'Screwfix', titlePh: 'e.g. Smart thermostat',
    detailsPh: 'What needs doing: what you want, measurements, links…',
  },
  billing: {
    label: 'Bill to chase', short: 'Bill', chip: 'Bills', due: 'Chase by', amount: 'Amount', who: 'Who to chase',
    whoPh: 'Energy supplier', titlePh: 'e.g. Refund for overcharge',
    detailsPh: "What it's for, reference numbers, what was agreed…",
  },
  upkeep: {
    label: 'Upkeep', short: 'Upkeep', chip: 'Upkeep', due: 'Due by', amount: 'Cost', who: 'Who',
    whoPh: 'Optional', titlePh: 'e.g. Clear the gutters',
    detailsPh: 'What needs doing, how often…',
  },
  other: {
    label: 'Other', short: 'Other', chip: 'Other', due: 'Due by', amount: 'Cost', who: 'Who',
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
/* Icons (SF Symbols-ish line icons)                                   */
/* ------------------------------------------------------------------ */

const svg = (paths) =>
  `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

const I = {
  plus: svg('<path d="M12 5v14M5 12h14"/>'),
  back: svg('<path d="M14.5 5.5L8 12l6.5 6.5"/>'),
  chevron: svg('<path d="M9.5 5.5L16 12l-6.5 6.5"/>'),
  gear: svg('<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>'),
  camera: svg('<path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1.6-2.2h5.8L16.5 7h2A1.5 1.5 0 0 1 20 8.5v9a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z"/><circle cx="12" cy="12.8" r="3.3"/>'),
  search: svg('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  play: svg('<path d="M8 5.5v13l10-6.5z"/>'),
  undo: svg('<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>'),
  send: svg('<path d="M21 3L10.5 13.5"/><path d="M21 3l-6.5 18-4-7.5L3 9.5z"/>'),
  x: svg('<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>'),
  arrowUp: svg('<path d="M12 19V5.5M6 11l6-6 6 6"/>'),
  download: svg('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>'),
  upload: svg('<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>'),
  table: svg('<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M10 10v9"/>'),
  tray: svg('<path d="M4 13l2.5-7h11L20 13v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 13h4.5l1 2h5l1-2H20"/>'),
  clock: svg('<circle cx="12" cy="12" r="8"/><path d="M12 7.5V12l3 2"/>'),
  pound: svg('<path d="M16.5 7a3.5 3.5 0 0 0-6.5 1.5V13c0 2.3-.9 4-2.5 5H17M7.5 12.5H14"/>'),
  calendar: svg('<rect x="3.5" y="5" width="17" height="15" rx="3"/><path d="M3.5 10h17M8 3v4M16 3v4"/>'),
  pin: svg('<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>'),
  person: svg('<circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>'),
  bubble: svg('<path d="M20 12a7.5 7.5 0 0 1-11 6.6L4 20l1.4-4.6A7.5 7.5 0 1 1 20 12z"/>'),
  pencil: svg('<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
  exclaim: svg('<path d="M12 8.5v4.5M12 16.5v.01"/><path d="M10.3 3.9L2.6 17.5A2 2 0 0 0 4.3 20.5h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>'),
  shield: svg('<path d="M12 3l7 3v6c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/><path d="M9 12l2 2 4-4"/>'),
  phone: svg('<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3"/>'),
  doc: svg('<path d="M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M14 3v5h5"/>'),
  house: svg('<path d="M4 11.5L12 4l8 7.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-5.5H9v5.5H5.5A1.5 1.5 0 0 1 4 19z"/>'),
  sparkle: svg('<path d="M12 3l1.8 4.9L18.7 9.7l-4.9 1.8L12 16.4l-1.8-4.9-4.9-1.8 4.9-1.8z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>'),
  cat: {
    repair: svg('<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>'),
    upgrade: svg('<path d="M12 3l1.8 4.9L18.7 9.7l-4.9 1.8L12 16.4l-1.8-4.9-4.9-1.8 4.9-1.8z"/><path d="M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>'),
    billing: svg('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9.5 8h5M9.5 12h5M9.5 16h3"/>'),
    upkeep: svg('<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/>'),
    other: svg('<circle cx="6" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="18" cy="12" r="1.2"/>'),
  },
};
const catIcon = (k) => I.cat[k] || I.cat.other;

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const $ = (sel, root = document) => root.querySelector(sel);
const app = $('#app');

const esc = (s) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

const uid = () =>
  globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 10);

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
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
const fmtTime = (d) => d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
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
  if (n <= 0) return `Logged today, ${fmtTime(d)}`;
  if (n === 1) return 'Logged yesterday';
  return `Logged ${fmtDay(d)} · ${ago(d)}`;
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

const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const haptic = (ms = 10) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* not supported */
  }
};

// Dynamic-Island-style toast. Uses the popover top layer where available so it
// shows above open sheets too.
let toastTimer;
let toastHideTimer;
function toast(msg, kind = '') {
  let t = $('#toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'toast';
    t.setAttribute('role', 'status');
    if ('popover' in HTMLElement.prototype) t.popover = 'manual';
    document.body.append(t);
  }
  const icon = kind === 'ok' ? I.check : kind === 'error' ? I.exclaim : '';
  t.className = icon ? '' : 'plain';
  t.innerHTML = `${icon ? `<span class="toast-ico ${kind}">${icon}</span>` : ''}<span>${esc(msg)}</span>`;
  clearTimeout(toastTimer);
  clearTimeout(toastHideTimer);
  try {
    if (t.popover) {
      if (t.matches(':popover-open')) t.hidePopover();
      t.showPopover();
    }
  } catch {
    /* ignore */
  }
  void t.offsetWidth;
  t.classList.add('show');
  toastTimer = setTimeout(() => {
    t.classList.remove('show');
    toastHideTimer = setTimeout(() => {
      try {
        if (t.popover && t.matches(':popover-open')) t.hidePopover();
      } catch {
        /* ignore */
      }
    }, 450);
  }, 2400);
}

// Big check-mark HUD, for finishing a job.
function hud(text) {
  const h = document.createElement('div');
  h.className = 'hud';
  h.setAttribute('role', 'status');
  h.innerHTML = `<div class="hud-card"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><path d="M15 27l7.5 7.5L38 19"/></svg><span>${esc(text)}</span></div>`;
  document.body.append(h);
  haptic(18);
  setTimeout(() => h.classList.add('out'), 1100);
  setTimeout(() => h.remove(), 1450);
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
/* State, navigation & transitions                                     */
/* ------------------------------------------------------------------ */

const state = {
  jobs: [],
  filter: { cat: 'all', status: 'open', sort: 'smart', ...prefs.get('filter', {}) },
  q: '',
  view: null,
  currentId: null,
  homeScroll: 0,
  renderToken: 0,
  scrollThreshold: 40,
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
// behaves like the phone's back gesture instead of piling up entries. It also
// works out which way to animate: push, pop, or a modal sliding up/down.
const nav = { stack: [location.hash || '#/'], replacing: false };
let navDir = 'none';
let browserAnimated = false;
const isModalHash = (h) => /^#\/(new|edit)/.test(h);

window.addEventListener('popstate', (e) => {
  // Safari's swipe-back already animates; don't animate twice.
  browserAnimated = !!e.hasUAVisualTransition;
});

function onHashChange() {
  const h = location.hash || '#/';
  const s = nav.stack;
  const from = s[s.length - 1];
  let kind;
  if (nav.replacing) {
    s[s.length - 1] = h;
    nav.replacing = false;
    kind = 'replace';
  } else if (s.length > 1 && s[s.length - 2] === h) {
    s.pop();
    kind = 'pop';
  } else {
    s.push(h);
    kind = 'push';
  }
  if (kind === 'push') navDir = isModalHash(h) ? 'up' : 'forward';
  else if (kind === 'pop') navDir = isModalHash(from) ? 'down' : 'back';
  else navDir = isModalHash(from) ? 'down' : 'fade';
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
  const dir = navDir;
  const skip = browserAnimated;
  navDir = 'none';
  browserAnimated = false;
  if (!document.startViewTransition || reducedMotion.matches || skip || dir === 'none' || !state.view) {
    return renderRoute();
  }
  const root = document.documentElement;
  root.dataset.nav = dir;
  const vt = document.startViewTransition(() => renderRoute());
  vt.finished.finally(() => {
    if (root.dataset.nav === dir) delete root.dataset.nav;
  });
}

function renderRoute() {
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

function setView(name, scrollThreshold = 40) {
  state.view = name;
  state.scrollThreshold = scrollThreshold;
  document.body.dataset.view = name;
}

// Glass nav bar: transparent at the top, frosted once content scrolls under it.
function onScroll() {
  document.body.classList.toggle('scrolled', window.scrollY > state.scrollThreshold);
}
window.addEventListener('scroll', onScroll, { passive: true });

function navbar({ left = '', title = '', right = '', overlay = false, always = false } = {}) {
  return `<nav class="navbar${overlay ? ' overlay' : ''}${always ? ' always' : ''}">
    <div class="nav-side">${left}</div>
    <div class="nav-title">${title}</div>
    <div class="nav-side right">${right}</div>
  </nav>`;
}
const backButton = `<button class="glass-btn circle" data-act="back" aria-label="Back">${I.back}</button>`;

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
  setView('home', 44);
  state.currentId = null;
  const today = new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
  const tabKeys = Object.keys(STATUS_TABS);
  app.innerHTML = `
    ${navbar({ title: 'House Jobs', right: `<a class="glass-btn circle" href="#/settings" aria-label="Settings and backup">${I.gear}</a>` })}
    <header class="large-title">
      <p class="eyebrow">${esc(today)}</p>
      <h1>House Jobs</h1>
    </header>
    <div id="banner"></div>
    <section class="widgets" id="stats" aria-label="Summary"></section>
    <label class="search">
      ${I.search}
      <span class="vh">Search jobs</span>
      <input type="search" id="q" placeholder="Search" value="${esc(state.q)}" autocomplete="off" enterkeyhint="search">
    </label>
    <div class="chips" id="chips" aria-label="Filter by type"></div>
    <div class="segmented" id="tabs" aria-label="Filter by status" style="--n:${tabKeys.length}">
      ${tabKeys.map((k) => `<button data-act="status" data-status="${k}">${STATUS_TABS[k]}${k === 'overdue' ? '<span class="count-badge" hidden></span>' : ''}</button>`).join('')}
    </div>
    <div class="list-head">
      <span id="count"></span>
      <label class="sort"><span class="vh">Sort by</span>
        <select id="sort">${Object.entries(SORTS).map(([k, v]) => `<option value="${k}"${state.filter.sort === k ? ' selected' : ''}>${v}</option>`).join('')}</select>
      </label>
    </div>
    <div class="list" id="list"></div>
    <a class="fab" href="#/new" aria-label="New job">${I.plus}</a>`;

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
  onScroll();
}

function updateHome() {
  if (state.view !== 'home') return;
  const { cat, status, sort } = state.filter;
  const jobs = state.jobs;
  const open = jobs.filter((j) => j.status !== 'done');
  const overdue = open.filter(isOverdue).length;
  const bills = open.filter((j) => j.category === 'billing');
  const owed = bills.reduce((s, j) => s + (Number(j.amount) || 0), 0);

  $('#banner').innerHTML = bannerHTML();

  const active = (c, s) => (cat === c && status === s ? ' active' : '');
  $('#stats').innerHTML = `
    <button class="widget${active('all', 'open')}" style="--c:var(--blue)" data-act="stat" data-cat="all" data-status="open">
      <span class="wi">${I.tray}</span><b>${open.length}</b><span>Open</span></button>
    <button class="widget${overdue ? ' alert' : ''}${active('all', 'overdue')}" style="--c:var(--red)" data-act="stat" data-cat="all" data-status="overdue">
      <span class="wi">${I.clock}</span><b>${overdue}</b><span>Overdue</span></button>
    <button class="widget${active('billing', 'open')}" style="--c:var(--green)" data-act="stat" data-cat="billing" data-status="open">
      <span class="wi">${I.pound}</span><b>${owed ? gbp0.format(owed) : bills.length}</b><span>${owed ? 'To chase' : 'Bills to chase'}</span></button>`;

  const inStatus = jobs.filter((j) => matchesStatus(j, status));
  $('#chips').innerHTML = [
    `<button class="chip" data-act="cat" data-cat="all" aria-pressed="${cat === 'all'}">All <span class="n">${inStatus.length}</span></button>`,
    ...CAT_KEYS.map((k) => {
      const n = inStatus.filter((j) => j.category === k).length;
      return `<button class="chip cat-${k}" data-act="cat" data-cat="${k}" aria-pressed="${cat === k}"><i class="dot"></i>${CATS[k].chip} <span class="n">${n}</span></button>`;
    }),
  ].join('');

  const tabs = $('#tabs');
  const tabKeys = Object.keys(STATUS_TABS);
  tabs.style.setProperty('--i', Math.max(0, tabKeys.indexOf(status)));
  tabs.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.status === status)));
  const badge = $('.count-badge', tabs);
  badge.hidden = !overdue;
  badge.textContent = overdue;

  const list = sortJobs(
    jobs.filter((j) => (cat === 'all' || j.category === cat) && matchesStatus(j, status) && matchesQuery(j, state.q)),
    sort,
  );
  $('#count').textContent = plural(list.length, 'job');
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
  const msg = last ? `Last backup was ${ago(new Date(last))}.` : 'Jobs are only saved on this device.';
  return `<div class="banner"><span class="ri">${I.exclaim}</span>
    <span class="banner-text"><b>Back up your jobs</b><span class="muted">${msg}</span> <a href="#/settings">Back Up Now</a></span>
    <button data-act="snooze-backup" aria-label="Dismiss">${I.x}</button></div>`;
}

function emptyHTML() {
  if (!state.jobs.length) {
    return `<div class="empty"><span class="app-glyph">${I.house}</span>
      <h2>Nothing logged yet</h2>
      <p>Snap a photo of the first thing that needs fixing, upgrading or chasing.</p>
      <a class="btn primary" href="#/new">${I.camera} Log a Job</a></div>`;
  }
  if (state.filter.status === 'overdue' && !state.q) {
    return `<div class="empty"><span class="app-glyph">${I.check}</span><h2>Nothing overdue</h2><p>You're on top of things.</p>
      <button class="btn tinted" data-act="clear-filters">Show Open Jobs</button></div>`;
  }
  return `<div class="empty"><h2>No matching jobs</h2><p>Try a different filter or search.</p>
    <button class="btn tinted" data-act="clear-filters">Clear Filters</button></div>`;
}

function cardHTML(j) {
  const c = CATS[j.category] || CATS.other;
  const due = dueInfo(j);
  const photos = j.photoIds || [];
  const chases = chasesOf(j);
  const done = j.status === 'done';
  const meta = [`<span class="cat-label">${c.label}</span>`, j.location ? esc(j.location) : '', j.amount ? money(j.amount) : '']
    .filter(Boolean)
    .join('<span class="sep">·</span>');
  const badges = [];
  if (done) {
    if (j.completedAt) badges.push(`<span class="bp green">${I.check}${j.category === 'billing' ? 'Sorted' : 'Done'} ${fmtDay(new Date(j.completedAt))}</span>`);
  } else {
    if (due) badges.push(`<span class="bp ${due.cls === 'overdue' ? 'red' : due.cls === 'soon' ? 'orange' : ''}">${due.text}</span>`);
    if (j.priority === 'urgent') badges.push('<span class="bp red">Urgent</span>');
    if (j.priority === 'high') badges.push('<span class="bp orange">High</span>');
    if (j.status === 'doing') badges.push('<span class="bp blue">In progress</span>');
    if (chases.length) badges.push(`<span class="bp">Chased ${chases.length}×</span>`);
  }
  return `<a class="card cat-${j.category}${done ? ' is-done' : ''}${isOverdue(j) ? ' is-overdue' : ''}" href="#/job/${j.id}">
    <div class="thumb">${photos.length ? `<img data-photo="${photos[0]}" alt="">` : `<span class="glyph">${catIcon(j.category)}</span>`}${photos.length > 1 ? `<span class="count">${photos.length}</span>` : ''}${done ? `<span class="done-mark">${I.check}</span>` : ''}</div>
    <div class="card-body">
      <div class="card-title">${esc(j.title)}</div>
      <div class="card-meta">${meta}</div>
      ${badges.length ? `<div class="badges">${badges.join('')}</div>` : ''}
      <div class="card-foot">${loggedText(new Date(j.createdAt))}${j.who ? ` · ${esc(j.who)}` : ''}</div>
    </div>
    ${I.chevron.replace('class="ico"', 'class="ico chev"')}
  </a>`;
}

/* ------------------------------------------------------------------ */
/* Job detail                                                          */
/* ------------------------------------------------------------------ */

const fact = (icon, color, label, value, sub = '', subCls = '') =>
  `<div class="row has-icon"><span class="ri" style="--c:var(--${color})">${icon}</span><span class="rl">${label}</span><span class="rv">${value}${sub ? `<small class="${subCls}">${sub}</small>` : ''}</span></div>`;

function renderJob(id) {
  setView('job');
  state.currentId = id;
  const j = state.jobs.find((x) => x.id === id);
  if (!j) {
    app.innerHTML = `${navbar({ left: backButton, always: true })}
      <div class="empty"><h2>Job not found</h2><p>It may have been deleted.</p></div>`;
    return;
  }
  const c = CATS[j.category] || CATS.other;
  const created = new Date(j.createdAt);
  const due = dueInfo(j);
  const photos = j.photoIds || [];
  const chases = chasesOf(j);
  const lastChase = chases[chases.length - 1];
  const done = j.status === 'done';

  const facts = [
    fact(I.calendar, 'indigo', 'Logged', fmtDay(created), `${fmtTime(created)} · ${ago(created)}`),
    j.due ? fact(I.clock, due?.cls === 'overdue' ? 'red' : 'orange', c.due, fmtDay(parseLocalDate(j.due)), due?.text, due?.cls) : '',
    j.location ? fact(I.pin, 'blue', 'Where', esc(j.location)) : '',
    j.amount != null && j.amount !== '' ? fact(I.pound, 'green', c.amount, money(j.amount)) : '',
    j.who ? fact(I.person, 'pink', c.who, esc(j.who)) : '',
    lastChase ? fact(I.send, 'teal', 'Last chased', fmtDay(new Date(lastChase.at)), plural(chases.length, 'chase')) : '',
    done && j.completedAt ? fact(I.check, 'green', j.category === 'billing' ? 'Sorted' : 'Done', fmtDay(new Date(j.completedAt)), fmtTime(new Date(j.completedAt))) : '',
  ].join('');

  const statusBadge = done
    ? `<span class="bp green status-done">${I.check}${j.category === 'billing' ? 'Sorted' : 'Done'}</span>`
    : j.status === 'doing'
      ? '<span class="bp blue status-doing">In progress</span>'
      : '<span class="bp status-todo">To do</span>';

  app.innerHTML = `
    ${navbar({ overlay: true, left: backButton, title: esc(j.title), right: `<a class="glass-btn tint" href="#/edit/${j.id}">Edit</a>` })}
    ${
      photos.length
        ? `<div class="hero">
            <div class="gallery" id="gallery">${photos
              .map((pid, i) => `<button class="shot" data-act="view-photo" data-i="${i}" aria-label="View photo ${i + 1}"><img data-photo="${pid}" data-kind="full" alt=""></button>`)
              .join('')}</div>
            ${photos.length > 1 ? `<div class="dots" id="dots">${photos.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</div>` : ''}
          </div>`
        : `<div class="hero empty cat-${j.category}">
            <span class="hero-icon">${catIcon(j.category)}</span>
            <button class="glass-btn tint" data-act="add-photos">${I.camera} Add Photo</button>
          </div>`
    }
    <article class="detail cat-${j.category}">
      <div class="badges">
        <span class="bp cat">${c.label}</span>
        ${statusBadge}
        ${j.priority === 'urgent' ? '<span class="bp red">Urgent</span>' : j.priority === 'high' ? '<span class="bp orange">High priority</span>' : j.priority === 'low' ? '<span class="bp">Low priority</span>' : ''}
      </div>
      <h1 class="detail-title">${esc(j.title)}</h1>
      ${j.details ? `<p class="details">${esc(j.details)}</p>` : ''}
      <div class="actions">${actionsHTML(j)}</div>

      <div class="group" id="facts">${facts}</div>

      <h2 class="section-head">History</h2>
      <div class="group">
        <form class="row composer" id="noteForm">
          <label class="vh" for="noteText">Add an update</label>
          <textarea id="noteText" name="text" rows="1" placeholder="Add an update or note"></textarea>
          <button class="send" type="submit" aria-label="Add update" disabled>${I.arrowUp}</button>
        </form>
        <ol class="log">${[...(j.log || [])].reverse().map(logItemHTML).join('')}</ol>
      </div>

      <div class="group" style="margin-top:28px">
        <button class="row center action" data-act="add-photos">${I.camera} ${photos.length ? 'Add More Photos' : 'Add Photos'}</button>
        <button class="row center destructive" data-act="delete">Delete Job</button>
      </div>
    </article>`;

  hydrate(app);
  window.scrollTo(0, 0);
  const hero = $('.hero');
  state.scrollThreshold = Math.max(10, (hero?.offsetHeight || 0) - 90);
  onScroll();

  const gallery = $('#gallery');
  const dots = $('#dots');
  if (gallery && dots) {
    gallery.addEventListener(
      'scroll',
      () => {
        const i = Math.round(gallery.scrollLeft / gallery.clientWidth);
        dots.querySelectorAll('i').forEach((d, k) => d.classList.toggle('on', k === i));
      },
      { passive: true },
    );
  }

  const noteText = $('#noteText');
  const send = $('#noteForm .send');
  noteText.addEventListener('input', () => {
    send.disabled = !noteText.value.trim();
    noteText.style.height = 'auto';
    noteText.style.height = `${Math.max(36, noteText.scrollHeight)}px`;
  });
  $('#noteForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = noteText.value.trim();
    if (!text) return noteText.focus();
    j.log = [...(j.log || []), logEntry('note', text)];
    if (await safely(() => persist(j))) {
      haptic();
      renderJob(j.id);
      toast('Update added', 'ok');
    }
  });
}

function actionsHTML(j) {
  if (j.status === 'done') {
    return `<button class="btn tinted block" data-act="set-status" data-status="todo">${I.undo} Reopen</button>`;
  }
  if (j.category === 'billing') {
    return `<button class="btn primary" data-act="chase">${I.send} Log a Chase</button>
      <button class="btn tinted green" data-act="set-status" data-status="done">${I.check} Paid / Sorted</button>`;
  }
  if (j.status === 'doing') {
    return `<button class="btn tinted" data-act="set-status" data-status="todo">${I.undo} Not Started</button>
      <button class="btn success" data-act="set-status" data-status="done">${I.check} Mark Done</button>`;
  }
  return `<button class="btn tinted" data-act="set-status" data-status="doing">${I.play} Start</button>
    <button class="btn success" data-act="set-status" data-status="done">${I.check} Mark Done</button>`;
}

function logStyle(l) {
  if (l.type === 'chase') return [I.send, 'teal'];
  if (l.type === 'note') return [I.bubble, 'blue'];
  if (l.type === 'photo') return [I.camera, 'purple'];
  if (l.type === 'edit') return [I.pencil, 'gray'];
  if (l.type === 'created') return [I.sparkle, 'indigo'];
  if (/done|sorted/i.test(l.text)) return [I.check, 'green'];
  if (/started/i.test(l.text)) return [I.play, 'blue'];
  return [I.undo, 'orange'];
}

function logItemHTML(l) {
  const [icon, color] = logStyle(l);
  const removable = l.type === 'note' || l.type === 'chase';
  return `<li class="row has-icon t-${l.type}">
    <span class="ri" style="--c:var(--${color})">${icon}</span>
    <div class="rl"><div class="t-text">${esc(l.text)}</div><time datetime="${esc(l.at)}">${fmtDateTime(new Date(l.at))}</time></div>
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
    `<div class="sheet-head">
      <button type="button" class="glass-btn circle" data-close aria-label="Close">${I.x}</button>
      <h2 tabindex="-1" autofocus>Log a Chase</h2><span></span>
    </div>
    <p class="lede">${job.who ? `Chasing ${esc(job.who)}${job.amount ? ` for ${money(job.amount)}` : ''}.` : 'Record that you chased this up today.'}</p>
    <h3 class="section-head">How</h3>
    <div class="choices" role="radiogroup" aria-label="How you chased">${Object.keys(CHASE_METHODS).map((m, i) => choice('method', m, m, i === 0)).join('')}</div>
    <div class="group">
      <label class="row"><span class="vh">Notes</span>
        <textarea name="note" rows="2" placeholder="Notes: who you spoke to, reference number…"></textarea></label>
      <label class="row has-icon"><span class="ri" style="--c:var(--orange)">${I.calendar}</span><span class="rl">Next chase</span>
        <input type="date" name="next" class="date-pill" value="${next}"></label>
    </div>
    <button type="submit" class="btn primary block">${I.send} Log Chase</button>`,
    async (fd) => {
      const note = String(fd.get('note') || '').trim();
      const text = CHASE_METHODS[fd.get('method')] || 'Chased';
      job.log = [...(job.log || []), logEntry('chase', note ? `${text}: ${note}` : text)];
      if (fd.get('next')) job.due = fd.get('next');
      if (await safely(() => persist(job))) {
        haptic();
        if (state.currentId === job.id) renderJob(job.id);
        toast('Chase logged', 'ok');
      }
    },
  );
}

function openViewer(job, index) {
  const ids = job.photoIds || [];
  const d = document.createElement('dialog');
  d.className = 'viewer';
  d.innerHTML = `
    <div class="viewer-track">${ids.map((id) => `<figure><img data-photo="${id}" data-kind="full" alt=""></figure>`).join('')}</div>
    <button class="glass-btn circle viewer-close" aria-label="Close">${I.x}</button>
    ${ids.length > 1 ? '<div class="viewer-count"></div>' : ''}`;
  document.body.append(d);
  const track = $('.viewer-track', d);
  const count = $('.viewer-count', d);
  const update = () => {
    if (count) count.textContent = `${Math.round(track.scrollLeft / track.clientWidth) + 1} of ${ids.length}`;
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
      toast(`Couldn't read ${f.name || 'that image'}`, 'error');
    }
  }
  if (!recs.length) return;
  job.photoIds = [...(job.photoIds || []), ...recs.map((r) => r.id)];
  job.log = [...(job.log || []), logEntry('photo', `Added ${plural(recs.length, 'photo')}`)];
  if (await safely(() => persist(job, recs))) {
    if (state.currentId === job.id && state.view === 'job') renderJob(job.id);
    toast(`${plural(recs.length, 'photo')} added`, 'ok');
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

function segmented(name, options, selected, label) {
  const keys = Object.keys(options);
  return `<div class="segmented" role="radiogroup" aria-label="${label}" style="--n:${keys.length};--i:${Math.max(0, keys.indexOf(selected))}">
    ${keys.map((k) => `<label class="seg-${k}"><input type="radio" name="${name}" value="${k}"${k === selected ? ' checked' : ''}><span>${options[k]}</span></label>`).join('')}
  </div>`;
}

function renderForm(id) {
  setView('form', 4);
  const existing = id ? state.jobs.find((j) => j.id === id) : null;
  state.currentId = existing?.id ?? null;
  if (id && !existing) {
    app.innerHTML = `${navbar({ left: backButton, always: true })}<div class="empty"><h2>Job not found</h2></div>`;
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
  const row = (icon, color, labelHtml, input, attrs = '') =>
    `<label class="row has-icon"${attrs}><span class="ri" style="--c:var(--${color})">${icon}</span><span class="rl">${labelHtml}</span>${input}</label>`;

  app.innerHTML = `
    ${navbar({
      always: true,
      left: `<button class="glass-btn circle" type="button" data-act="cancel-form" aria-label="Cancel">${I.x}</button>`,
      title: existing ? 'Edit Job' : 'New Job',
      right: `<button class="glass-btn circle prominent" type="submit" form="jobForm" aria-label="Save">${I.check}</button>`,
    })}
    <form id="jobForm" class="form" novalidate autocomplete="off">
      <div id="photoGrid"></div>

      <div class="group" id="titleGroup">
        <label class="row"><span class="vh">What's the job?</span>
          <input class="plain-title" name="title" maxlength="140" required placeholder="${esc(c.titlePh)}" value="${esc(j.title)}" enterkeyhint="next"></label>
        <label class="row"><span class="vh">What needs doing</span>
          <textarea name="details" rows="3" placeholder="${esc(c.detailsPh)}">${esc(j.details)}</textarea></label>
      </div>
      <p class="section-foot error" id="titleError" hidden>Give the job a short name.</p>

      <h2 class="section-head">Type</h2>
      <div class="type-picker" role="radiogroup" aria-label="Type of job">
        ${CAT_KEYS.map((k) => `<label class="type cat-${k}"><input type="radio" name="category" value="${k}"${j.category === k ? ' checked' : ''}><span class="type-ico">${catIcon(k)}</span><span class="type-name">${CATS[k].short}</span></label>`).join('')}
      </div>

      <h2 class="section-head">Priority</h2>
      ${segmented('priority', PRIORITIES, j.priority, 'Priority')}

      ${existing ? `<h2 class="section-head">Status</h2>${segmented('status', STATUS, j.status, 'Status')}` : ''}

      <h2 class="section-head">Details</h2>
      <div class="group">
        ${row(I.pin, 'blue', 'Where', `<input class="right" name="location" list="locations" placeholder="Kitchen" value="${esc(j.location)}" autocapitalize="words">`)}
        ${row(I.calendar, 'orange', `<span id="dueLabel">${c.due}</span>`, `<input type="date" name="due" class="date-pill" value="${esc(j.due)}">`)}
        ${row(I.pound, 'green', `<span id="amountLabel">${c.amount}</span>`, `<input class="right" name="amount" inputmode="decimal" placeholder="£0.00" value="${j.amount ?? ''}">`, ' id="amountRow"')}
        ${row(I.person, 'pink', `<span id="whoLabel">${c.who}</span>`, `<input class="right" name="who" placeholder="${esc(c.whoPh)}" value="${esc(j.who)}" autocapitalize="words">`)}
      </div>
      <p class="section-foot error" id="amountError" hidden>Use numbers only, like 120.50</p>
      <p class="section-foot">${existing ? `Logged ${fmtDateTime(new Date(existing.createdAt))}.` : "Today's date and time are logged automatically."}</p>

      <button class="btn primary block" type="submit">${existing ? 'Save Changes' : 'Add Job'}</button>
    </form>
    <datalist id="locations">${locations.map((l) => `<option value="${esc(l)}">`).join('')}</datalist>`;

  renderPhotoGrid();
  window.scrollTo(0, 0);
  onScroll();

  const form = $('#jobForm');
  const f = (name) => form.elements.namedItem(name);
  form.addEventListener('input', () => (draft.dirty = true));
  form.addEventListener('change', (e) => {
    draft.dirty = true;
    const seg = e.target.closest('.segmented');
    if (seg) seg.style.setProperty('--i', [...seg.querySelectorAll('input')].indexOf(e.target));
    if (e.target.name === 'category') {
      haptic(6);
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
  if (!draft.photos.length) {
    grid.innerHTML = `<button type="button" class="photo-hero" data-act="pick-photo">
      <span class="orb">${I.camera}</span><b>Add Photo</b><span>Take a photo or choose from your library</span></button>`;
    return;
  }
  const tiles = draft.photos.map((p, i) => {
    if (p.pending) return '<div class="ptile pending" aria-label="Processing photo"></div>';
    const img = p.saved ? `<img data-photo="${p.id}" alt="">` : `<img src="${p.url}" alt="">`;
    return `<div class="ptile">${img}<button type="button" class="ptile-x" data-act="remove-photo" data-i="${i}" aria-label="Remove photo">${I.x}</button></div>`;
  });
  tiles.push(`<button type="button" class="ptile add" data-act="pick-photo" aria-label="Add more photos">${I.plus}</button>`);
  grid.innerHTML = `<div class="photo-strip">${tiles.join('')}</div>`;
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
        toast(`Couldn't read ${f.name || 'that image'}`, 'error');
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
  $('#titleError').hidden = !!title;
  $('#titleGroup').classList.toggle('invalid', !title);
  if (!title) {
    form.elements.namedItem('title').focus();
    return;
  }
  const amountRaw = String(fd.get('amount') || '').replace(/[£,\s]/g, '');
  const amount = amountRaw === '' ? null : Number(amountRaw);
  const amountBad = amountRaw !== '' && !Number.isFinite(amount);
  $('#amountError').hidden = !amountBad;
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
  if (existing && added.length) job.log.push(logEntry('photo', `Added ${plural(added.length, 'photo')}`));
  job.photoIds = draft.photos.map((p) => p.id);

  if (!(await safely(() => persist(job, added, draft.removed)))) return;
  draft.photos.filter((p) => !p.saved && p.url).forEach((p) => urlCache.set(`${p.id}:thumb`, Promise.resolve(p.url)));
  forgetPhotos(draft.removed);
  draft = null;
  requestPersistentStorage();
  haptic();
  toast(existing ? 'Changes saved' : 'Job logged', 'ok');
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
  setView('settings', 44);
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
  const off = n ? '' : ' disabled';
  const linkRow = (act, icon, color, label, extra = '') =>
    `<button class="row has-icon" data-act="${act}"${extra}><span class="ri" style="--c:var(--${color})">${icon}</span><span class="rl">${label}</span>${I.chevron.replace('class="ico"', 'class="ico chev"')}</button>`;

  app.innerHTML = `
    ${navbar({ left: backButton, title: 'Settings' })}
    <header class="large-title"><h1>Settings</h1></header>

    <div class="group">
      <div class="row app-row">
        <img src="icons/icon-192.png" alt="">
        <div><b>House Jobs</b><span>${plural(n, 'job')} · ${plural(photoCount, 'photo')}${estimate?.usage != null ? ` · ${fmtBytes(estimate.usage)}` : ''}</span></div>
      </div>
    </div>

    <h2 class="section-head">Backup</h2>
    <div class="group">
      ${linkRow('export', I.download, 'blue', 'Back Up Jobs &amp; Photos', off)}
      ${linkRow('import', I.upload, 'green', 'Restore from Backup')}
      ${linkRow('csv', I.table, 'teal', 'Export Spreadsheet (CSV)', off)}
    </div>
    <p class="section-foot">${last ? `Last backup ${fmtDay(new Date(last))}, ${ago(new Date(last))}.` : 'No backup yet.'} Jobs and photos live only on this device. Keep a backup file in iCloud Drive or Google Drive in case you lose or reset your phone.</p>

    <h2 class="section-head">Storage</h2>
    <div class="group">
      <div class="row has-icon"><span class="ri" style="--c:var(--indigo)">${I.shield}</span><span class="rl">Protected from clean-up</span><span class="rv">${persisted ? 'On' : 'Not yet'}</span></div>
    </div>
    <p class="section-foot">Adding the app to your Home Screen stops the browser clearing its data when you haven't opened it for a while.</p>

    <h2 class="section-head">Add to Home Screen</h2>
    <div class="group">
      <div class="row has-icon"><span class="ri" style="--c:var(--gray)">${I.phone}</span>
        <span class="howto"><b>iPhone:</b> open in Safari, tap Share, then Add to Home Screen.<br><b>Android:</b> open in Chrome, tap ⋮, then Install app.</span></div>
    </div>

    <div class="group" style="margin-top:32px">
      <button class="row center destructive" data-act="wipe"${off}>Delete All Jobs</button>
    </div>

    <p class="version">House Jobs ${VERSION}</p>`;
  window.scrollTo(0, 0);
  onScroll();
}

// Show a sheet with a button: sharing/downloading needs a fresh tap on iOS.
function offerFile(blob, name, title, detail, onSaved) {
  sheet(
    `<div class="sheet-head">
      <button type="button" class="glass-btn circle" data-close aria-label="Close">${I.x}</button>
      <h2 tabindex="-1" autofocus>${esc(title)}</h2><span></span>
    </div>
    <span class="ri file-glyph" style="--c:var(--blue)">${I.doc}</span>
    <p class="lede">${esc(detail)}<br><small>${esc(name)} · ${fmtBytes(blob.size)}</small></p>
    <button type="submit" class="btn primary block">${I.download} Save File</button>`,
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
      'Backup Ready',
      `${plural(jobs.length, 'job')} and ${plural(photos.length, 'photo')}. Save it somewhere safe, like iCloud Drive or Google Drive.`,
      () => {
        prefs.set('lastBackup', new Date().toISOString());
        toast('Backup saved', 'ok');
        if (state.view === 'settings') renderSettings();
      },
    );
  } catch (e) {
    toast(`Backup failed: ${e.message}`, 'error');
  }
}

async function importBackup() {
  const [file] = await pickFiles('.json,application/json', false);
  if (!file) return;
  let data;
  try {
    data = JSON.parse(await file.text());
  } catch {
    return toast("That file isn't a backup", 'error');
  }
  if (data?.app !== 'house-jobs' || !Array.isArray(data.jobs)) return toast("That isn't a House Jobs backup", 'error');
  const jobs = data.jobs.filter((j) => j && typeof j.id === 'string' && typeof j.title === 'string' && j.createdAt);
  const known = new Set(state.jobs.map((j) => j.id));
  const fresh = jobs.filter((j) => !known.has(j.id)).length;
  const msg =
    `Restore ${plural(jobs.length, 'job')} from ${file.name}?` +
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
    toast(`Restored ${plural(jobs.length, 'job')}`, 'ok');
    requestPersistentStorage();
    if (state.view === 'settings') renderSettings();
  } catch (e) {
    toast(`Restore failed: ${e.message}`, 'error');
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
  offerFile(blob, `house-jobs-${todayStr()}.csv`, 'Spreadsheet Ready', `${plural(rows.length, 'job')}, no photos. Opens in Excel, Numbers or Google Sheets.`);
}

async function wipeAll() {
  const n = state.jobs.length;
  if (!confirm(`Delete all ${plural(n, 'job')} and their photos from this device?\n\nThis can't be undone.`)) return;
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
/* Floating sheet dialog                                               */
/* ------------------------------------------------------------------ */

function sheet(inner, onSubmit) {
  const d = document.createElement('dialog');
  d.className = 'sheet';
  d.innerHTML = `<form class="sheet-body"><div class="grabber"></div>${inner}</form>`;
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
    toast(`Couldn't save: ${e?.message || e}`, 'error');
    return false;
  }
}

app.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-act]');
  if (!el) return;
  const act = el.dataset.act;
  const job = state.jobs.find((j) => j.id === state.currentId);

  switch (act) {
    case 'cat':
      state.filter.cat = el.dataset.cat;
      saveFilter();
      haptic(5);
      updateHome();
      break;
    case 'status':
      state.filter.status = el.dataset.status;
      saveFilter();
      haptic(5);
      updateHome();
      break;
    case 'stat':
      state.filter.cat = el.dataset.cat;
      state.filter.status = el.dataset.status;
      saveFilter();
      haptic(5);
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
        if (job.status === 'done') hud(job.category === 'billing' ? 'Sorted' : 'Done');
        else toast(job.status === 'doing' ? 'Job started' : 'Job reopened', 'ok');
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
    app.innerHTML = `<div class="empty"><span class="app-glyph">${I.house}</span><h2>Can't open storage</h2>
      <p>${esc(e?.message || e)}. Private browsing mode can block saving. Try a normal tab.</p></div>`;
    return;
  }
  renderRoute();
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
}

init();
