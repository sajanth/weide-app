import '@fontsource/fredoka/500.css';
import '@fontsource/fredoka/600.css';
import '@fontsource/fredoka/700.css';
import '@fontsource/nunito/500.css';
import '@fontsource/nunito/600.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import { Haptics, ImpactStyle } from '@capacitor/haptics';
import { PastureScene } from './scene.js';
import './style.css';
import { SPECIES, TIERS, STORES, LABELS, QUICK_RULES, CHECKED_ON, STS_URL } from './data.js';

// Simple line icons, drawn for this app.
const ICONS = {
  beef: '<path d="M5 8c-2 0-3-2-3-3 2 0 3 1 4 2M19 8c2 0 3-2 3-3-2 0-3 1-4 2M6 8h12v6a6 6 0 0 1-12 0z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9.5" cy="11" r="1" fill="currentColor"/><circle cx="14.5" cy="11" r="1" fill="currentColor"/><path d="M9 16h6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  milk: '<path d="M9 3h6M9.5 3v3L7 10v10a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V10l-2.5-4V3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 14h10" stroke="currentColor" stroke-width="1.8"/>',
  veal: '<path d="M7 9h10v5a5 5 0 0 1-10 0z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="M7 9 4 7M17 9l3-2" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><circle cx="10" cy="12" r="1" fill="currentColor"/><circle cx="14" cy="12" r="1" fill="currentColor"/>',
  pork: '<circle cx="12" cy="13" r="7" fill="none" stroke="currentColor" stroke-width="1.8"/><ellipse cx="12" cy="15" rx="3" ry="2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M6.5 8 5 4l4 2M17.5 8 19 4l-4 2" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/><circle cx="9.5" cy="11" r="1" fill="currentColor"/><circle cx="14.5" cy="11" r="1" fill="currentColor"/>',
  chicken: '<path d="M8 20c-3 0-4-3-4-6 0-4 3-6 5-6 0-3 2-5 4-5 2 0 3 2 3 3l3 1-3 1c0 2 2 4 2 7 0 3-3 5-6 5z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="13.5" cy="6" r="1" fill="currentColor"/>',
  eggs: '<path d="M12 3c3.5 0 6 6 6 10a6 6 0 0 1-12 0c0-4 2.5-10 6-10z" fill="none" stroke="currentColor" stroke-width="1.8"/>'
};

const state = { species: 'beef', store: 'all', q: '', tier: null, open: null };
const $ = (id) => document.getElementById(id);
const tierOf = (id) => TIERS.find((t) => t.id === id);
const spOf = (id) => SPECIES.find((s) => s.id === id);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const world = new PastureScene($('world'));

// Haptic ticks for tapping animals: a light tap on press, a crisper one on pop,
// a heavy thump every fifth tap in a row. Native on Android, navigator.vibrate on web.
world.onJoy = (kind) => {
  const style = kind === 'big' ? ImpactStyle.Heavy : kind === 'pop' ? ImpactStyle.Medium : ImpactStyle.Light;
  Haptics.impact({ style }).catch(() => {});
};

function layout() {
  const top = document.querySelector('.top').getBoundingClientRect().bottom;
  document.documentElement.style.setProperty('--top-h', `${top}px`);
  const sheetTop = $('sheet').getBoundingClientRect().top;
  // the 3D herd is centred in the band between the header and the sheet
  world.setBand(top / window.innerHeight, sheetTop / window.innerHeight);
}
window.addEventListener('resize', layout);

// ---------- species ----------
function renderSpecies() {
  $('species').innerHTML = SPECIES.map((s) => `
    <button class="sp" data-sp="${s.id}" aria-pressed="${s.id === state.species}">
      <span class="ico"><svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">${ICONS[s.id]}</svg></span>${s.name}
    </button>`).join('');
}
$('species').addEventListener('click', (e) => {
  const b = e.target.closest('[data-sp]');
  if (!b || b.dataset.sp === state.species) return;
  state.species = b.dataset.sp;
  state.tier = null;
  world.setSpecies(state.species);
  world.setTier(null);
  renderSpecies();
  render();
  pill();
  anchor = 0;
  scroller.scrollTo({ top: 0, behavior: 'smooth' });
  setMode('normal');
  b.scrollIntoView({ inline: 'center', behavior: 'smooth', block: 'nearest' });
});

// ---------- stores ----------
function renderStores() {
  $('stores').innerHTML = STORES.map((s) => `<button class="store" data-st="${s.id}" aria-pressed="${s.id === state.store}">${s.name}</button>`).join('');
}
$('stores').addEventListener('click', (e) => {
  const b = e.target.closest('[data-st]');
  if (!b) return;
  state.store = b.dataset.st;
  renderStores();
  render();
});
$('search').addEventListener('input', (e) => { state.q = e.target.value.trim().toLowerCase(); render(); });

// ---------- tiers ----------
function visible() {
  const sp = state.species;
  return LABELS.filter((l) => l.t[sp]
    && (state.store === 'all' || l.stores.includes(state.store))
    && (!state.q || [l.name, l.org, ...(l.aka || [])].join(' ').toLowerCase().includes(state.q)));
}

function chip(l) {
  const sp = state.species;
  const pts = l.pts && l.pts[sp] != null ? `<span class="pts" title="STS-Punkte bis zur Bestwertung">${l.pts[sp]} Pkt.</span>` : '';
  const flag = l.trap ? '<span class="flag trap">Falle</span>' : l.changing ? '<span class="flag changing">Im Wandel</span>' : l.unrated ? '<span class="flag unrated">Nicht bewertet</span>' : '';
  return `<button class="chip" data-label="${l.id}">${esc(l.name)}${pts}${flag}</button>`;
}

function render() {
  const sp = spOf(state.species);
  $('tip').innerHTML = `<b>${esc(sp.name)}.</b> ${esc(sp.tip)}`;
  const list = visible();
  let i = 0;
  $('tiers').innerHTML = TIERS.map((t) => {
    const items = list.filter((l) => l.t[state.species] === t.id)
      .sort((a, b) => (a.pts?.[state.species] ?? 99) - (b.pts?.[state.species] ?? 99));
    const chips = items.map((l) => chip(l).replace('class="chip"', `class="chip" style="animation-delay:${(i++) * 35}ms"`)).join('');
    return `
      <section class="zone ${state.tier === t.id ? 'on' : ''}" style="--c:var(--${t.id});--soft:var(--${t.id}-soft)">
        <button class="zone-head" data-tier="${t.id}" aria-pressed="${state.tier === t.id}">
          <span class="badge">${t.id}</span>
          <span class="zone-title"><b>${t.name}</b><small>STS: ${t.sts}, ${t.short}</small></span>
          <span class="zone-eye">${state.tier === t.id ? 'Wird gezeigt' : 'Zeigen'}</span>
        </button>
        <div class="chips">${chips || `<p class="empty">Kein Label für ${esc(sp.name)} in dieser Stufe${state.q || state.store !== 'all' ? ' (Suche oder Laden)' : ''}.</p>`}</div>
      </section>`;
  }).join('');
}

$('tiers').addEventListener('click', (e) => {
  const z = e.target.closest('[data-tier]');
  if (z) {
    state.tier = state.tier === z.dataset.tier ? null : z.dataset.tier;
    world.setTier(state.tier);
    render();
    pill();
    revealPasture(document.querySelector(`[data-tier="${z.dataset.tier}"]`));
    return;
  }
  const c = e.target.closest('[data-label]');
  if (c) openDetail(c.dataset.label);
});

// ---------- scene pill ----------
function pill(label) {
  const p = $('scenePill');
  const sp = spOf(state.species);
  const t = state.tier ? tierOf(state.tier) : null;
  p.textContent = label ? `${label.name}: ${t.name}` : t ? `Stufe ${t.id}: ${t.name}` : `${sp.scene}. Tippe ein Tier an ♥`;
  p.classList.remove('pop');
  void p.offsetWidth;
  p.classList.add('pop');
}

// ---------- detail ----------
function openDetail(id) {
  const l = LABELS.find((x) => x.id === id);
  const sp = state.species;
  const t = tierOf(l.t[sp]);
  state.open = id;
  state.tier = t.id;
  world.setTier(t.id);
  render();
  pill(l);
  const d = $('detail');
  d.style.setProperty('--c', `var(--${t.id})`);
  $('dBadge').textContent = t.id;
  $('dBadge').style.setProperty('--c', `var(--${t.id})`);
  $('dName').textContent = l.name;
  $('dOrg').textContent = `${l.org}. ${t.name} bei ${spOf(sp).name}.`;
  const pts = l.pts?.[sp];
  const meter = pts != null ? `
    <div class="meter">
      <div class="meter-bar" aria-hidden="true"><i style="width:${Math.max(8, 100 - pts * 2)}%"></i></div>
      <small>${pts} STS-Punkte bis zur Bestwertung. Weniger ist besser.</small>
    </div>` : '';
  const flag = l.trap ? '<div class="caveat"><b>Falle. </b>Klingt besser, als es ist.</div>' : l.changing ? `<div class="caveat"><b>Im Wandel. </b>${esc(l.changing)}.</div>` : l.unrated ? '<div class="caveat"><b>Nicht vom STS bewertet. </b>Diese Einstufung ist eine Schätzung.</div>' : '';
  const all = SPECIES.map((s) => `<div class="${s.id === sp ? 'cur' : ''}"><b>${l.t[s.id] || '–'}</b>${s.name}</div>`).join('');
  $('dBody').innerHTML = `
    ${meter}
    ${flag}
    <ul class="list">${l.rules.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
    <div class="caveat"><b>Achtung. </b>${esc(l.caveat)}</div>
    <div class="alltiers" aria-label="Stufe pro Tierart">${all}</div>
    <p class="where">Erhältlich: ${l.stores.map((s) => STORES.find((x) => x.id === s).name).join(', ')}</p>
    <p class="src">Einstufung gemäss <a href="${STS_URL}" target="_blank" rel="noopener">STS-Label-Kompass</a>, geprüft am ${CHECKED_ON}.</p>`;
  d.hidden = false;
  $('detailBackdrop').hidden = false;
  $('dClose').focus({ preventScroll: true });
}
function closeDetail() {
  revealPasture();
  $('detail').hidden = true;
  $('detailBackdrop').hidden = true;
  state.open = null;
  pill();
}
$('dClose').addEventListener('click', closeDetail);
$('detailBackdrop').addEventListener('click', closeDetail);

// ---------- sheet size: normal, tall (list takes over while scrolling), low (more pasture) ----------
const sheet = $('sheet');
const scroller = $('sheetScroll');
let mode = 'normal';
let anchor = 0;      // scroll position where we last collapsed; expand again only past it
let changedAt = 0;
let quietUntil = 0; // ignore scroll events caused by our own scrollIntoView
function setMode(m) {
  if (m === mode) return;
  mode = m;
  changedAt = performance.now();
  sheet.classList.toggle('tall', m === 'tall');
  sheet.classList.toggle('low', m === 'low');
  document.body.classList.toggle('tall', m === 'tall');
  $('handle').setAttribute('aria-label', m === 'normal' ? 'Mehr Weide zeigen' : 'Label-Liste normal anzeigen');
}
scroller.addEventListener('scroll', () => {
  const y = scroller.scrollTop;
  if (performance.now() - changedAt < 450 || performance.now() < quietUntil) { anchor = y; return; } // let resizes and our own scrolling settle
  if (mode !== 'tall' && y - anchor > 36) setMode('tall');
  else if (mode === 'tall' && y < 4) { setMode('normal'); anchor = 0; }
  if (y < 4) anchor = 0;
}, { passive: true });
$('handle').addEventListener('click', () => {
  anchor = scroller.scrollTop;
  setMode(mode === 'normal' ? 'low' : 'normal');
});
// When something changes the pasture, shrink the list back so the animation is visible.
function revealPasture(el) {
  if (mode === 'normal') return;
  anchor = scroller.scrollTop;
  setMode('normal');
  quietUntil = performance.now() + 1400;
  if (el) setTimeout(() => el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 460);
}
// keep the 3D herd centred in the visible band, also while the sheet animates
(function follow() { layout(); requestAnimationFrame(follow); })();

// ---------- static bits ----------
$('rules').innerHTML = QUICK_RULES.map((r) => `<div class="rule"><b>${esc(r.title)}</b>${esc(r.text)}</div>`).join('');
$('foot').innerHTML = `Die Stufen folgen dem <a href="${STS_URL}" target="_blank" rel="noopener">STS-Label-Kompass</a> des Schweizer Tierschutz STS: S = sehr gut, A = gut, B = ausreichend, C = unbefriedigend. Geprüft am ${CHECKED_ON}. Regeln und Labels ändern sich, im Zweifel die Packung prüfen.`;

renderSpecies();
renderStores();
world.setSpecies(state.species);
world.setTier(null);
render();
pill();
requestAnimationFrame(layout);
