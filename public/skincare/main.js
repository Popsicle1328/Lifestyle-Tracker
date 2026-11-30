import {
  activeNightKey, calendarMonth, completedStreak, countCompletedForMonth,
  dateKey, isCompleted, lastSevenCount, parseNight
} from './logic.js';
import { loadSkincare, setDone, clearNight, exportBackup, importBackup } from './storage.js';

const moon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M20.5 15.3A9 9 0 0 1 8.7 3.5a9 9 0 1 0 11.8 11.8Z"/><path d="M18.5 3.5v5M16 6h5"/></svg>';
const check = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12 4.5 4.5L19 7"/></svg>';
const closeIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M6 6 18 18M18 6 6 18"/></svg>';
const left = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 18-6-6 6-6"/></svg>';
const right = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 18 6-6-6-6"/></svg>';
const state = {
  records: {},
  activeNight: activeNightKey(),
  selected: activeNightKey(),
  year: parseNight(activeNightKey()).getFullYear(),
  month: parseNight(activeNightKey()).getMonth(),
  open: false,
  busy: false,
  loading: false
};
let previousFocus;
let previousOverflow = '';
let message = '';
let messageIsError = false;
const standalone = document.body.dataset.dmsStandalone === 'true';
const root = () => document.getElementById('daymark-skincare-root');
const isDone = day => isCompleted(day, state.records);
const nightLabel = (night, options = {weekday:'short',day:'numeric',month:'short'}) => parseNight(night).toLocaleDateString(undefined, options);
const currentMonthLabel = () => new Date(state.year, state.month, 1, 12).toLocaleDateString(undefined, {month:'long', year:'numeric'});

function refreshClock() {
  state.activeNight = activeNightKey();
  if (state.selected > state.activeNight) state.selected = state.activeNight;
}

function dayCells() {
  const cells = calendarMonth(state.year, state.month);
  return `<div class="dms-calendar" role="group" aria-label="${currentMonthLabel()} skincare calendar">
    ${['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map(d => `<div class="dms-weekday">${d}</div>`).join('')}
    ${cells.map(({night, day, inMonth}) => {
      const done = isDone(night);
      const selected = state.selected === night;
      const label = done ? 'Skincare done' : 'No completion recorded';
      return `<button type="button" data-action="select" data-night="${night}" class="dms-day ${done?'dms-day--done':''} ${inMonth?'':'dms-day--outside'} ${selected?'dms-day--selected':''} ${night===state.activeNight?'dms-day--tonight':''}" aria-pressed="${selected}" title="${nightLabel(night,{day:'numeric',month:'long',year:'numeric'})}: ${label}" aria-label="${nightLabel(night,{day:'numeric',month:'long',year:'numeric'})}: ${label}"><span>${day}</span>${done?`<span class="dms-day-tick">${check}</span>`:''}</button>`;
    }).join('')}
  </div>`;
}

function summaryCard(label, value, description) {
  return `<div class="dms-stat"><div class="dms-stat-label">${label}</div><strong>${value}</strong><div class="dms-stat-sub">${description}</div></div>`;
}

function render() {
  if (!state.open || !root()) return;
  refreshClock();
  const tonightDone = isDone(state.activeNight);
  const selectedDone = isDone(state.selected);
  const selectedCanEdit = state.selected <= state.activeNight;
  const monthDone = countCompletedForMonth(state.year, state.month, state.records);
  const lastSeven = lastSevenCount(state.records, state.activeNight);
  const streak = completedStreak(state.records, state.activeNight);
  const total = Object.values(state.records).filter(row=>row?.status === 'done').length;
  root().innerHTML = `<div class="dms-backdrop" data-action="close"></div>
    <div class="dms-panel" role="dialog" aria-modal="true" aria-labelledby="dms-title" tabindex="-1">
      <main class="dms-content">
        <header class="dms-topbar"><div class="dms-brand">${moon}<span>DAYMARK <em>/</em> SKINCARE</span></div><button class="dms-close" type="button" data-action="close" aria-label="${standalone?'Back to Daymark':'Close skincare'}">${standalone?'Back':closeIcon}</button></header>
        <section class="dms-hero">
          <div class="dms-hero-text"><div class="dms-eyebrow"><span class="dms-small-line"></span> NIGHTLY ROUTINE</div><h1 id="dms-title">Skincare<span>.</span></h1><p>A small nightly ritual, beautifully simple. One tap to record a completed routine.</p><div class="dms-hero-pill">${moon} Before you sleep</div></div>
          <div class="dms-hero-symbol" aria-hidden="true"><div class="dms-orbit dms-orbit-one"></div><div class="dms-orbit dms-orbit-two"></div><div class="dms-moon">${moon}</div><span class="dms-sparkle dms-sparkle-one">&#10022;</span><span class="dms-sparkle dms-sparkle-two">&#10022;</span></div>
        </section>
        <div class="dms-layout">
          <div class="dms-maincol">
            <section class="dms-card dms-checkin"><div class="dms-heading-line"><div><div class="dms-overline">BEFORE BED</div><h2>${nightLabel(state.activeNight,{weekday:'long',day:'numeric',month:'long'})}</h2></div><span class="dms-status ${tonightDone?'dms-status--done':''}">${tonightDone?'Completed':'Not marked'}</span></div>
              <p class="dms-card-caption">Did you complete your skincare routine tonight?</p>
              <div class="dms-actions"><button type="button" data-action="tonight-done" class="dms-action-main ${tonightDone?'dms-action-main--done':''}" ${state.busy?'disabled':''}>${check}<span>${tonightDone?'Skincare done':'Mark skincare done'}</span></button>${tonightDone?'<button type="button" data-action="tonight-clear" class="dms-action-secondary">Undo</button>':''}</div>
              <p class="dms-footnote">Logging before 4:00 AM counts toward the previous night.</p>
            </section>
            <section class="dms-card"><div class="dms-calendar-top"><div><div class="dms-overline">YOUR NIGHT HISTORY</div><h2>Calendar</h2></div><div class="dms-month-nav"><button type="button" data-action="previous" aria-label="Previous month">${left}</button><span>${currentMonthLabel()}</span><button type="button" data-action="next" aria-label="Next month">${right}</button></div></div>
              ${dayCells()}
              <div class="dms-legend"><span><i class="dms-legend-box dms-legend-box--gray"></i> Not marked</span><span><i class="dms-legend-box dms-legend-box--done"></i> Skincare done</span></div>
              <div class="dms-selected"><div class="dms-overline">SELECTED NIGHT</div><div class="dms-selected-head"><strong>${nightLabel(state.selected,{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</strong><span class="dms-status ${selectedDone?'dms-status--done':''}">${selectedDone?'Completed':'Not marked'}</span></div>
                ${selectedCanEdit?`<div class="dms-selected-actions">${selectedDone?`<button type="button" data-action="selected-clear" class="dms-action-secondary" ${state.busy?'disabled':''}>Clear mark</button>`:`<button type="button" data-action="selected-done" class="dms-small-button" ${state.busy?'disabled':''}>${check} Mark done</button>`}</div>`:'<p class="dms-footnote">Future dates cannot be logged yet.</p>'}
              </div>
            </section>
          </div>
          <aside class="dms-sidecol">
            <section class="dms-card"><div class="dms-overline">THE LITTLE WINS</div><h2>Your rhythm</h2><div class="dms-stats-grid">
            ${summaryCard('THIS MONTH',monthDone,'nights completed in the displayed month')}
            ${summaryCard('LAST 7 NIGHTS',`${lastSeven}/7`,'nights with a completion mark')}
            ${summaryCard('CURRENT STREAK',streak,'consecutive completed nights')}
            ${summaryCard('ALL TIME',total,'completed nights logged')}
            </div><p class="dms-side-note">No missed-night scores. Gray simply means no completion was recorded.</p></section>
            <section class="dms-card"><div class="dms-overline">KEEP YOUR HISTORY</div><h2>Backup & restore</h2><p class="dms-side-note">Your skincare calendar is stored offline on this device, separately from Daymark's other trackers.</p><div class="dms-backup-actions"><button type="button" data-action="export">Export skincare data</button><button type="button" data-action="import">Restore a backup</button><input id="dms-import-input" type="file" accept="application/json,.json" hidden /></div></section>
            <div class="dms-aside-caption">Make space for the little rituals ${moon}</div>
          </aside>
        </div>
        <div id="dms-toast" role="status" aria-live="polite" class="dms-toast ${messageIsError?'dms-toast--error':''}">${message}</div>
      </main>
    </div>`;
  root().querySelector('.dms-panel')?.focus({preventScroll:true});
}

function notify(text, isError = false) {
  message = text; messageIsError = isError;
  const toast = root()?.querySelector('#dms-toast');
  if (toast) { toast.textContent = text; toast.classList.toggle('dms-toast--error', isError); }
}

async function reload() {
  const rows = await loadSkincare();
  state.records = Object.fromEntries(rows.map(row => [row.night, row]));
  render();
}

async function updateNight(night, markDone) {
  if (night > activeNightKey()) {notify('Future dates cannot be marked.', true);return;}
  if (state.busy) return;
  state.busy = true;
  try {
    if (markDone) await setDone(night);
    else await clearNight(night);
    await reload();
    notify(markDone?'Skincare marked for '+nightLabel(night)+'.':'Completion mark cleared.');
  } catch(err) { notify(err?.message || 'Could not save this night.', true); }
  finally { state.busy = false; }
}

function openPanel() {
  if (state.open) return;
  state.open = true;
  message = '';
  previousFocus = document.activeElement;
  previousOverflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  state.activeNight = activeNightKey();
  state.selected = state.activeNight;
  const d = parseNight(state.activeNight);
  state.year = d.getFullYear(); state.month = d.getMonth();
  root().hidden = false;
  render();
  reload().catch(err=>notify(err?.message||'Cannot read your skincare calendar.', true));
}

function closePanel() {
  if (standalone) { window.location.assign('../'); return; }
  state.open = false;
  root().hidden = true; root().innerHTML = '';
  document.body.style.overflow = previousOverflow;
  if (previousFocus?.isConnected) previousFocus.focus();
}

function moveMonth(delta) {
  const d = new Date(state.year, state.month + delta, 1, 12);
  state.year = d.getFullYear(); state.month = d.getMonth();
  render();
}

async function onClick(event) {
  const control = event.target.closest('[data-action]');
  if (!control) return;
  event.preventDefault();
  const action = control.dataset.action;
  if (action==='close') return closePanel();
  if (action==='previous') return moveMonth(-1);
  if (action==='next') return moveMonth(1);
  if (action==='select') {state.selected = control.dataset.night; render(); return;}
  if (action==='tonight-done') return updateNight(activeNightKey(), true);
  if (action==='tonight-clear') return updateNight(activeNightKey(), false);
  if (action==='selected-done') return updateNight(state.selected, true);
  if (action==='selected-clear') return updateNight(state.selected, false);
  if (action==='export') {
    try {
      const data = await exportBackup();
      const url = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)], {type:'application/json'}));
      const a = document.createElement('a'); a.href=url; a.download=`daymark-skincare-${dateKey(new Date())}.json`;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),1000);
      notify('Backup exported.');
    } catch(err) {notify(err?.message || 'Could not export skincare data.', true);}
    return;
  }
  if (action==='import') root().querySelector('#dms-import-input')?.click();
}

async function onInput(event) {
  if (event.target.id !== 'dms-import-input') return;
  const file = event.target.files?.[0];
  if (!file) return;
  if (file.size > 5000000) {notify('Backup is too large.',true);return;}
  try {
    const value = JSON.parse(await file.text());
    if (!window.confirm('Replace skincare history with this backup? Sleep, workouts and nutrition will not change.')) return;
    await importBackup(value);
    await reload();
    notify('Skincare history restored.');
  } catch(err) {notify(err?.message || 'Could not restore this file.', true);}
  finally {event.target.value = '';}
}

function initialize() {
  if (root()) return;
  const modal = document.createElement('div');
  modal.id='daymark-skincare-root'; modal.className='dms-root'; modal.hidden=true;
  modal.addEventListener('click',onClick);
  modal.addEventListener('change',onInput);
  document.body.appendChild(modal);

  const launch = document.createElement('button');
  launch.type='button'; launch.id='daymark-skincare-open';
  launch.className='dms-launch'; launch.setAttribute('aria-label','Open skincare calendar');
  launch.innerHTML=moon+'<span>Skincare</span>';
  launch.addEventListener('click',openPanel);
  document.body.appendChild(launch);

  document.addEventListener('keydown',ev=>{
    if (!state.open) return;
    if (ev.key==='Escape') {ev.preventDefault(); closePanel();return;}
    if (ev.key !== 'Tab') return;
    const controls = [...root().querySelectorAll('button:not([disabled]),input:not([disabled])')].filter(x=>x.offsetParent!==null);
    if (!controls.length) return;
    if (ev.shiftKey && document.activeElement===controls[0]) {ev.preventDefault();controls.at(-1).focus();}
    else if (!ev.shiftKey && document.activeElement===controls.at(-1)) {ev.preventDefault();controls[0].focus();}
  });
  document.addEventListener('visibilitychange',()=>{
    if (state.open && document.visibilityState==='visible') reload().catch(err=>notify(err?.message || 'Failed to reload.',true));
  });
  window.DaymarkSkincare = Object.freeze({open:openPanel, close:closePanel});
  if (standalone) openPanel();
}

if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',initialize,{once:true});
else initialize();
