// ============================================================
// APP LOGIC — Operation Greek God Tracker
// All data persisted to localStorage under key 'ogg_data_v1'
// ============================================================

const STORAGE_KEY = 'ogg_data_v1';
const DAY_NAMES = ["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];

// ---------- STATE ----------
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { console.warn('Could not load state', e); }
  return {
    sessions: {},      // key: "YYYY-MM-DD" -> { day, completed, exercises: {name: loggedValue} }
    dailyLogs: {},      // key: "YYYY-MM-DD" -> { weight, sleep, energy }
    mealsLogged: {},    // key: "YYYY-MM-DD" -> { breakfast: true, lunch: true, ... }
    cheatMeals: {},      // key: "YYYY-Www" -> { date, note }
    prs: {},            // key: lift name -> { value, date }
    checkpoints: [],    // [{date, weight, bf}]
  };
}
let STATE = loadState();
function saveState() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(STATE));
}

// ---------- DATE HELPERS ----------
function todayKey(d = new Date()) {
  return d.toISOString().slice(0,10);
}
function isoWeekKey(d = new Date()) {
  const date = new Date(d.getTime());
  date.setHours(0,0,0,0);
  date.setDate(date.getDate() + 3 - ((date.getDay()+6)%7));
  const week1 = new Date(date.getFullYear(),0,4);
  const weekNo = 1 + Math.round(((date-week1)/86400000 - 3 + ((week1.getDay()+6)%7))/7);
  return `${date.getFullYear()}-W${weekNo}`;
}
function daysBetween(a,b){
  return Math.round((new Date(b) - new Date(a)) / 86400000);
}
function programWeekNumber() {
  const diff = daysBetween(PROGRAM_START, todayKey());
  return Math.max(1, Math.floor(diff/7) + 1);
}
function isDeloadWeek(weekNum) {
  return weekNum % DELOAD_WEEK_INTERVAL === 0;
}

// currently selected day (for Today panel + Week detail) — defaults to actual today
let selectedDate = new Date();

// ---------- INIT ----------
document.addEventListener('DOMContentLoaded', () => {
  initTabs();
  renderTopbar();
  renderToday();
  renderWeekStrip();
  renderNutrition();
  renderProgress();
  renderLogbook();
  bindGlobalControls();
});

// ---------- TABS ----------
function initTabs() {
  document.querySelectorAll('.tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById('panel-' + btn.dataset.tab).classList.add('active');
      if (btn.dataset.tab === 'progress') { drawCharts(); }
    });
  });
}

// ---------- TOPBAR ----------
function renderTopbar() {
  // streak: consecutive days (back from today) with a completed session or daily log
  let streak = 0;
  let d = new Date();
  while (true) {
    const key = todayKey(d);
    const s = STATE.sessions[key];
    const l = STATE.dailyLogs[key];
    if ((s && s.completed) || l) { streak++; d.setDate(d.getDate()-1); }
    else break;
    if (streak > 400) break;
  }
  document.getElementById('streakNum').textContent = streak;

  const wk = programWeekNumber();
  document.getElementById('weekNum').textContent = wk;

  const daysLeft = daysBetween(todayKey(), RACE_DATE);
  document.getElementById('daysToRace').textContent = daysLeft > 0 ? daysLeft : '—';

  document.getElementById('phaseLabel').textContent = isDeloadWeek(wk)
    ? 'PHASE 1 — DELOAD WEEK'
    : 'PHASE 1 — RECOMPOSITION';
}

// ---------- TODAY PANEL ----------
function renderToday() {
  const dayName = DAY_NAMES[selectedDate.getDay()];
  const plan = WEEKLY_PLAN[dayName];
  const key = todayKey(selectedDate);

  document.getElementById('todayDateLabel').textContent =
    dayName.toUpperCase() + (todayKey(selectedDate) === todayKey() ? ' · TODAY' : ' · ' + selectedDate.toDateString());
  document.getElementById('todayFocus').textContent = plan.focus;
  document.getElementById('sessionDuration').textContent = plan.duration;
  document.getElementById('coachNote').textContent = plan.coachNote;

  const session = STATE.sessions[key] || { day: dayName, completed: false, exercises: {} };

  const body = document.getElementById('exerciseBody');
  body.innerHTML = '';
  plan.exercises.forEach(ex => {
    const logged = session.exercises[ex.name] || '';
    const done = !!logged;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><button class="ex-check ${done ? 'done' : ''}" data-ex="${escAttr(ex.name)}">${done ? '✓' : ''}</button></td>
      <td class="ex-name">${ex.name}</td>
      <td class="ex-target">${ex.target}</td>
      <td class="ex-logged"><input type="text" placeholder="e.g. 60kg" value="${escAttr(logged)}" data-ex-input="${escAttr(ex.name)}"></td>
      <td class="ex-rest">${ex.rest}</td>
    `;
    body.appendChild(tr);
  });

  // bind checkboxes
  body.querySelectorAll('.ex-check').forEach(btn => {
    btn.addEventListener('click', () => {
      const key2 = todayKey(selectedDate);
      const s = STATE.sessions[key2] || { day: dayName, completed: false, exercises: {} };
      const exName = btn.dataset.ex;
      if (s.exercises[exName]) { delete s.exercises[exName]; }
      else { s.exercises[exName] = 'done'; }
      STATE.sessions[key2] = s;
      saveState();
      renderToday();
      renderTopbar();
    });
  });
  body.querySelectorAll('[data-ex-input]').forEach(inp => {
    inp.addEventListener('change', () => {
      const key2 = todayKey(selectedDate);
      const s = STATE.sessions[key2] || { day: dayName, completed: false, exercises: {} };
      s.exercises[inp.dataset.exInput] = inp.value;
      STATE.sessions[key2] = s;
      saveState();
      maybeUpdatePR(inp.dataset.exInput, inp.value);
      document.getElementById('saveHint').textContent = 'Saved ✓';
      setTimeout(()=>{ const h=document.getElementById('saveHint'); if(h) h.textContent=''; }, 1500);
    });
  });

  document.getElementById('completeSessionBtn').onclick = () => {
    const key2 = todayKey(selectedDate);
    const s = STATE.sessions[key2] || { day: dayName, completed: false, exercises: {} };
    s.completed = true;
    s.day = dayName;
    STATE.sessions[key2] = s;
    saveState();
    renderToday(); renderTopbar(); renderWeekStrip(); renderLogbook();
    document.getElementById('saveHint').textContent = 'Session marked complete ✓';
  };

  // quick log fields pre-fill if exists
  const dl = STATE.dailyLogs[key];
  document.getElementById('quickWeight').value = dl ? (dl.weight || '') : '';
  document.getElementById('quickSleep').value = dl ? (dl.sleep || '') : '';
  document.querySelectorAll('#energyRow button').forEach(b => {
    b.classList.toggle('sel', dl && String(dl.energy) === b.dataset.val);
  });
}

function maybeUpdatePR(exName, value) {
  if (!COMMON_LIFTS.includes(exName)) return;
  const num = parseFloat(value);
  if (isNaN(num)) return;
  const existing = STATE.prs[exName];
  if (!existing || num > existing.value) {
    STATE.prs[exName] = { value: num, date: todayKey(selectedDate) };
    saveState();
  }
}

// ---------- QUICK LOG / ENERGY ----------
function bindGlobalControls() {
  document.getElementById('changeDayBtn').addEventListener('click', () => {
    document.querySelector('[data-tab="week"]').click();
  });

  document.querySelectorAll('#energyRow button').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('#energyRow button').forEach(b => b.classList.remove('sel'));
      btn.classList.add('sel');
    });
  });

  document.getElementById('saveQuickLog').addEventListener('click', () => {
    const key = todayKey(selectedDate);
    const weight = parseFloat(document.getElementById('quickWeight').value) || undefined;
    const sleep = parseFloat(document.getElementById('quickSleep').value) || undefined;
    const energyBtn = document.querySelector('#energyRow button.sel');
    const energy = energyBtn ? parseInt(energyBtn.dataset.val) : undefined;
    STATE.dailyLogs[key] = { weight, sleep, energy, day: DAY_NAMES[selectedDate.getDay()] };
    saveState();
    renderTopbar(); renderProgress(); renderLogbook(); renderWeekStrip();
    document.getElementById('saveHint').textContent = 'Daily log saved ✓';
    setTimeout(()=>{ const h=document.getElementById('saveHint'); if(h) h.textContent=''; }, 1500);
  });

  // logbook controls
  document.getElementById('exportBtn').addEventListener('click', exportData);
  document.getElementById('importFile').addEventListener('change', importData);
  document.getElementById('resetBtn').addEventListener('click', () => {
    if (confirm('This will permanently delete all logged data on this device. Are you sure?')) {
      localStorage.removeItem(STORAGE_KEY);
      STATE = loadState();
      renderTopbar(); renderToday(); renderWeekStrip(); renderNutrition(); renderProgress(); renderLogbook();
    }
  });

  // cheat meal
  document.getElementById('logCheatBtn').addEventListener('click', () => {
    const wk = isoWeekKey();
    STATE.cheatMeals[wk] = { date: todayKey() };
    saveState();
    renderNutrition();
  });

  // checkpoint
  document.getElementById('addCheckpoint').addEventListener('click', () => {
    const date = document.getElementById('checkDate').value || todayKey();
    const weight = parseFloat(document.getElementById('checkWeight').value);
    const bf = parseFloat(document.getElementById('checkBF').value);
    if (!weight || !bf) { alert('Enter both weight and body fat %'); return; }
    STATE.checkpoints.push({ date, weight, bf });
    STATE.checkpoints.sort((a,b) => a.date.localeCompare(b.date));
    saveState();
    document.getElementById('checkWeight').value = '';
    document.getElementById('checkBF').value = '';
    renderProgress();
  });
}

// ---------- WEEK STRIP ----------
function renderWeekStrip() {
  const strip = document.getElementById('weekStrip');
  strip.innerHTML = '';
  const wk = programWeekNumber();
  document.getElementById('deloadBanner').style.display = isDeloadWeek(wk) ? 'block' : 'none';

  // build current week's 7 dates (Mon-Sun) based on today
  const now = new Date();
  const dow = now.getDay(); // 0=Sun
  const monOffset = dow === 0 ? -6 : 1 - dow;
  const monday = new Date(now); monday.setDate(now.getDate() + monOffset);

  for (let i=0;i<7;i++) {
    const d = new Date(monday); d.setDate(monday.getDate()+i);
    const dayName = DAY_NAMES[d.getDay()];
    const plan = WEEKLY_PLAN[dayName];
    const key = todayKey(d);
    const session = STATE.sessions[key];
    const isSelected = todayKey(d) === todayKey(selectedDate);
    const block = document.createElement('div');
    block.className = 'week-block' + (session && session.completed ? ' logged' : '') + (isSelected ? ' selected' : '');
    block.innerHTML = `<div class="wb-day">${dayName.slice(0,3)}</div><div class="wb-label">${plan.focus.split('—')[0].trim()}</div>`;
    block.addEventListener('click', () => {
      selectedDate = d;
      renderToday();
      renderDayDetail(d);
      document.querySelectorAll('.week-block').forEach(b=>b.classList.remove('selected'));
      block.classList.add('selected');
    });
    strip.appendChild(block);
  }

  renderDayDetail(selectedDate);
}

function renderDayDetail(d) {
  const dayName = DAY_NAMES[d.getDay()];
  const plan = WEEKLY_PLAN[dayName];
  const detail = document.getElementById('dayDetail');
  const key = todayKey(d);
  const session = STATE.sessions[key];
  let rows = plan.exercises.map(ex => {
    const logged = session && session.exercises[ex.name] ? session.exercises[ex.name] : '—';
    return `<tr><td class="ex-name">${ex.name}</td><td class="ex-target">${ex.target}</td><td class="ex-rest">${ex.rest}</td><td class="ex-target">${logged}</td></tr>`;
  }).join('');
  detail.innerHTML = `
    <h3>${dayName} — ${plan.focus}</h3>
    <p class="day-detail-empty">${plan.coachNote}</p>
    <table class="exercise-table" style="margin-top:14px;">
      <thead><tr><th>Exercise</th><th>Target</th><th>Rest</th><th>Logged</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
  `;
}

// ---------- NUTRITION ----------
function renderNutrition() {
  const key = todayKey();
  const logged = STATE.mealsLogged[key] || {};

  let totals = { p:0, c:0, f:0, kcal:0 };
  const grid = document.getElementById('mealGrid');
  grid.innerHTML = '';

  MEALS.forEach(meal => {
    const isDone = !!logged[meal.id];
    if (isDone) {
      totals.p += meal.totals.p; totals.c += meal.totals.c; totals.f += meal.totals.f; totals.kcal += meal.totals.kcal;
    }
    const card = document.createElement('div');
    card.className = 'meal-card';
    const itemsHtml = meal.items.map(it => `<li><span>${it.name} <span style="color:var(--paper-dim)">(${it.qty})</span></span><span class="item-macro">${it.macro}</span></li>`).join('');
    card.innerHTML = `
      <h4>${meal.name}</h4>
      <span class="meal-time">${meal.time}</span>
      <ul class="meal-items">${itemsHtml}</ul>
      <div class="meal-total"><span>TOTAL</span><span>${meal.totals.p}P · ${meal.totals.c}C · ${meal.totals.f}F · ${meal.totals.kcal}kcal</span></div>
      <button class="btn btn--secondary meal-log-btn ${isDone ? 'done' : ''}" data-meal="${meal.id}">${isDone ? 'Logged ✓' : 'Mark as Eaten'}</button>
    `;
    grid.appendChild(card);
  });

  grid.querySelectorAll('[data-meal]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key2 = todayKey();
      const l = STATE.mealsLogged[key2] || {};
      l[btn.dataset.meal] = !l[btn.dataset.meal];
      STATE.mealsLogged[key2] = l;
      saveState();
      renderNutrition();
    });
  });

  document.getElementById('calNum').textContent = Math.round(totals.kcal);
  document.getElementById('proNum').textContent = Math.round(totals.p);
  document.getElementById('carbNum').textContent = Math.round(totals.c);
  document.getElementById('fatNum').textContent = Math.round(totals.f);
  document.getElementById('calBar').style.width = Math.min(100, totals.kcal/DAILY_TARGETS.kcal*100) + '%';
  document.getElementById('proBar').style.width = Math.min(100, totals.p/DAILY_TARGETS.protein*100) + '%';
  document.getElementById('carbBar').style.width = Math.min(100, totals.c/DAILY_TARGETS.carbs*100) + '%';
  document.getElementById('fatBar').style.width = Math.min(100, totals.f/DAILY_TARGETS.fat*100) + '%';

  // cheat meal status
  const wk = isoWeekKey();
  const cheat = STATE.cheatMeals[wk];
  document.getElementById('cheatStatus').textContent = cheat
    ? `Cheat meal logged this week on ${cheat.date}. Enjoy it — no guilt, no compensating.`
    : 'No cheat meal logged this week.';
  document.getElementById('logCheatBtn').textContent = cheat ? 'Update Cheat Meal Date' : "Log This Week's Cheat Meal";
}

// ---------- PROGRESS ----------
function renderProgress() {
  // PR table
  const prBody = document.getElementById('prBody');
  prBody.innerHTML = '';
  const prEntries = Object.entries(STATE.prs);
  if (prEntries.length === 0) {
    prBody.innerHTML = '<tr><td colspan="3" style="font-family:var(--body);color:var(--paper-dim);">No PRs logged yet — log a weight on Back Squat, Bench, Deadlift, OHP, or Row to start tracking.</td></tr>';
  } else {
    prEntries.forEach(([lift, data]) => {
      prBody.innerHTML += `<tr><td>${lift}</td><td>${data.value}</td><td>${data.date}</td></tr>`;
    });
  }

  // checkpoints
  const cpBody = document.getElementById('checkpointBody');
  cpBody.innerHTML = '';
  if (STATE.checkpoints.length === 0) {
    cpBody.innerHTML = '<tr><td colspan="4" style="font-family:var(--body);color:var(--paper-dim);">No checkpoints yet. Add your DEXA/InBody result to start tracking body composition over time.</td></tr>';
  } else {
    STATE.checkpoints.forEach(cp => {
      const fatMass = (cp.weight * cp.bf / 100).toFixed(1);
      cpBody.innerHTML += `<tr><td>${cp.date}</td><td>${cp.weight}kg</td><td>${cp.bf}%</td><td>${fatMass}kg</td></tr>`;
    });
  }

  drawCharts();
}

function drawCharts() {
  const entries = Object.entries(STATE.dailyLogs).sort((a,b) => a[0].localeCompare(b[0]));
  drawLineChart('weightChart', entries.map(([d,v]) => ({date:d, val:v.weight})).filter(e=>e.val), '#FF5A1F');
  drawLineChart('sleepChart', entries.map(([d,v]) => ({date:d, val:v.sleep})).filter(e=>e.val), '#7C8F5E');
}

function drawLineChart(canvasId, points, color) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  const w = rect.width || 500;
  const h = 180;
  canvas.width = w * dpr; canvas.height = h * dpr;
  canvas.style.width = w+'px'; canvas.style.height = h+'px';
  const ctx = canvas.getContext('2d');
  ctx.scale(dpr,dpr);
  ctx.clearRect(0,0,w,h);

  if (points.length < 2) {
    ctx.fillStyle = '#5C6266';
    ctx.font = '12px JetBrains Mono, monospace';
    ctx.fillText('Not enough data yet — log at least 2 days', 10, h/2);
    return;
  }

  const vals = points.map(p=>p.val);
  const min = Math.min(...vals) - 1;
  const max = Math.max(...vals) + 1;
  const padL = 34, padR = 10, padT = 12, padB = 20;
  const plotW = w - padL - padR;
  const plotH = h - padT - padB;

  // grid
  ctx.strokeStyle = '#282E31';
  ctx.lineWidth = 1;
  for (let i=0;i<=3;i++) {
    const y = padT + plotH*i/3;
    ctx.beginPath(); ctx.moveTo(padL,y); ctx.lineTo(w-padR,y); ctx.stroke();
  }

  // y labels
  ctx.fillStyle = '#A8A79E';
  ctx.font = '10px JetBrains Mono, monospace';
  for (let i=0;i<=3;i++) {
    const val = max - (max-min)*i/3;
    const y = padT + plotH*i/3;
    ctx.fillText(val.toFixed(1), 2, y+3);
  }

  // line
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  points.forEach((p,i) => {
    const x = padL + plotW * i/(points.length-1);
    const y = padT + plotH * (1 - (p.val - min)/(max-min));
    if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
  });
  ctx.stroke();

  // dots
  ctx.fillStyle = color;
  points.forEach((p,i) => {
    const x = padL + plotW * i/(points.length-1);
    const y = padT + plotH * (1 - (p.val - min)/(max-min));
    ctx.beginPath(); ctx.arc(x,y,3,0,Math.PI*2); ctx.fill();
  });
}

// ---------- LOG BOOK ----------
function renderLogbook() {
  const list = document.getElementById('logbookList');
  const entries = [];

  Object.entries(STATE.sessions).forEach(([date, s]) => {
    if (s.completed) {
      const exCount = Object.keys(s.exercises).length;
      entries.push({ date, type:'session', title: `${s.day} — ${WEEKLY_PLAN[s.day] ? WEEKLY_PLAN[s.day].focus : ''}`, body: `${exCount} exercise(s) logged` });
    }
  });
  Object.entries(STATE.dailyLogs).forEach(([date, l]) => {
    const parts = [];
    if (l.weight) parts.push(`Weight: ${l.weight}kg`);
    if (l.sleep) parts.push(`Sleep: ${l.sleep}hrs`);
    if (l.energy) parts.push(`Energy: ${l.energy}/5`);
    if (parts.length) entries.push({ date, type:'daily', title: 'Daily Check-in', body: parts.join(' · ') });
  });

  entries.sort((a,b) => b.date.localeCompare(a.date));

  if (entries.length === 0) {
    list.innerHTML = '<div class="logbook-empty">No entries yet. Complete a session or save a daily log to start your history.</div>';
    return;
  }

  list.innerHTML = entries.map(e => `
    <div class="log-entry">
      <div class="log-entry-head"><span>${e.date}</span><span>${e.type === 'session' ? 'TRAINING' : 'DAILY LOG'}</span></div>
      <div class="log-entry-title">${e.title}</div>
      <div class="log-entry-body">${e.body}</div>
    </div>
  `).join('');
}

// ---------- IMPORT / EXPORT ----------
function exportData() {
  const blob = new Blob([JSON.stringify(STATE, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `ogg-tracker-backup-${todayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const parsed = JSON.parse(ev.target.result);
      STATE = parsed;
      saveState();
      renderTopbar(); renderToday(); renderWeekStrip(); renderNutrition(); renderProgress(); renderLogbook();
      alert('Data imported successfully.');
    } catch (err) {
      alert('Could not read that file — make sure it\'s a valid export from this tracker.');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

// ---------- UTIL ----------
function escAttr(str) {
  return String(str).replace(/"/g, '&quot;');
}
