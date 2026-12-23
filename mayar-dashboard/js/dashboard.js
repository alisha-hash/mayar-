/* Dashboard page */
{
const M = window.M, $ = M.$, today = M.today;

const DATA = {
  day: {
    stats: [42, 312, 6, 1], deltas: [5.1, 2.3, -1.4, 0.4],
    chart: { title: 'Applications Sent Today', labels: ['8am', '10am', '12pm', '2pm', '4pm', '6pm'], values: [6, 9, 4, 11, 7, 3], max: 12 },
    rate: 61, rateDelta: 0.3
  },
  week: {
    stats: [302, 2104, 34, 8], deltas: [8.6, 3.2, -2.1, 1.2],
    chart: { title: 'Applications Sent This Week', labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], values: [48, 62, 71, 55, 44, 22], max: 80 },
    rate: 63, rateDelta: 0.6
  },
  month: {
    stats: [1284, 8642, 146, 38], deltas: [12.4, 6.1, -2.9, 0.9],
    chart: { title: 'Applications Sent', labels: lastMonths(6), values: [6900, 6200, 8800, 5700, 8400, 3600], max: 10000 },
    rate: 65, rateDelta: 0.9
  },
  year: {
    stats: [14520, 98310, 1622, 403], deltas: [24.8, 18.2, 4.5, 3.1],
    chart: { title: 'Applications Sent by Year', labels: [5, 4, 3, 2, 1, 0].map(k => String(today.getFullYear() - k)), values: [2100, 3900, 6400, 8200, 11800, 14520], max: 15000 },
    rate: 68, rateDelta: 2.4
  }
};
function lastMonths(n) {
  return Array.from({ length: n }, (_, i) => new Date(today.getFullYear(), today.getMonth() - (n - 1 - i), 1).toLocaleDateString('en-US', { month: 'short' }));
}
const STAT_NAMES = ['Applications Sent', 'Jobs Matched', 'Interviews', 'Offers Received'];
const PREV = { day: 'from yesterday', week: 'from last week', month: 'from last month', year: 'from last year' };

let range = 'month', selected = new Date(today), order = null, query = '';

function d(dt, o) { return dt.toLocaleDateString('en-GB', o); }
function renderDateRange() {
  const y = today.getFullYear(), m = today.getMonth(), o = { day: 'numeric', month: 'short', year: 'numeric' };
  let text;
  if (range === 'day') text = d(today, o);
  else if (range === 'week') {
    const s = M.dayAt(-((today.getDay() + 6) % 7)), e = new Date(s); e.setDate(s.getDate() + 6);
    text = `${d(s, o)} - ${d(e, o)}`;
  } else if (range === 'month') text = `${d(new Date(y, m, 1), o)} - ${d(new Date(y, m + 1, 0), o)}`;
  else text = `1 Jan ${y} - 31 Dec ${y}`;
  $('dateRange').textContent = text;
}

function renderStats() {
  const r = DATA[range];
  $('stats').innerHTML = STAT_NAMES.map((name, i) => {
    const dv = r.deltas[i], up = dv >= 0;
    return `<div class="stat${i === 0 ? ' dark' : ''}"><h5>${name}</h5><div class="num">0</div>
      <p class="delta ${up ? 'up' : 'down'}">${up ? M.icons.up : M.icons.down}<b>${Math.abs(dv)}%</b> ${PREV[range]}</p></div>`;
  }).join('');
  $('stats').querySelectorAll('.num').forEach((el, i) => M.countUp(el, r.stats[i]));
}

const shortNum = n => n >= 1000 ? (n / 1000) + 'K' : String(n);
function renderChart() {
  const c = DATA[range].chart;
  $('chartTitle').textContent = c.title;
  $('yaxis').innerHTML = [0, 1, 2, 3, 4, 5].map(i => `<span>${shortNum(c.max / 5 * i)}</span>`).join('');
  const peak = c.values.indexOf(Math.max(...c.values));
  $('bars').innerHTML = c.values.map((v, i) => `
    <div class="bar${i === peak ? ' peak' : ''}" style="--h:0px">
      <div class="tip">${M.fmt(v)} applications</div>
      <div class="col"></div>
      <span>${c.labels[i]}</span>
    </div>`).join('');
  requestAnimationFrame(() => requestAnimationFrame(() => {
    $('bars').querySelectorAll('.bar').forEach((b, i) => {
      const h = `calc((100% - 30px) * ${c.values[i] / c.max})`;
      b.querySelector('.col').style.height = h;
      b.style.setProperty('--h', h);
    });
  }));
}

const ivAt = off => M.interviews.find(iv => iv.off === off);
const offsetOf = dt => Math.round((dt - today) / 864e5);
function renderCalendar() {
  $('calMonth').textContent = selected.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const days = [-2, -1, 0, 1, 2].map(k => { const x = new Date(selected); x.setDate(selected.getDate() + k); return x; });
  $('week').innerHTML = days.map((x, i) => `
    <button type="button" class="day${i === 2 ? ' sel' : ''}" data-k="${i - 2}">
      <small>${x.toLocaleDateString('en-US', { weekday: 'short' })}</small><b>${x.getDate()}</b>${ivAt(offsetOf(x)) ? '<i></i>' : ''}
    </button>`).join('');
  const iv = ivAt(offsetOf(selected));
  $('calNote').innerHTML = iv ? `<a href="#interviews">${M.esc(iv.company)} · ${M.esc(iv.kind)}, ${iv.time}</a>` : (offsetOf(selected) === 0 ? 'No interviews today' : 'No interviews scheduled');
}
function shiftDay(k) { selected.setDate(selected.getDate() + k); renderCalendar(); }

function renderRing() {
  const r = DATA[range];
  $('ringFill').style.strokeDashoffset = 2 * Math.PI * 24 * (1 - r.rate / 100);
  $('ringVal').textContent = r.rate + '%';
  $('rateDelta').innerHTML = `${M.icons.up}<b>${r.rateDelta}%</b> ${PREV[range]}`;
}

function renderTable() {
  const base = order || M.apps.slice(0, 7);
  const list = base.filter(j => !query || `${j.title} ${j.company} ${j.id} ${j.status}`.toLowerCase().includes(query));
  $('rows').innerHTML = list.map(j => `
    <tr>
      <td><div class="job">${M.thumb(j.company, j.color)}${M.esc(j.title)}</div></td>
      <td>${M.esc(j.company)}</td>
      <td>#${M.esc(j.id.slice(1))}</td>
      <td>${M.money(j.salary)}</td>
      <td><span class="pill ${j.status}">${j.status}</span></td>
    </tr>`).join('');
  $('empty').style.display = list.length ? 'none' : 'block';
}

function renderRange() { renderDateRange(); renderStats(); renderChart(); renderRing(); }

$('tabs').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $('tabs').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  range = b.dataset.r; renderRange();
});
$('prev').addEventListener('click', () => shiftDay(-1));
$('next').addEventListener('click', () => shiftDay(1));
$('week').addEventListener('click', e => { const b = e.target.closest('.day'); if (b) shiftDay(+b.dataset.k); });
$('refresh').addEventListener('click', () => {
  $('refresh').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-360deg)' }], { duration: 600 });
  order = M.apps.slice(0, 7).sort(() => Math.random() - .5); renderTable();
  M.toast('Mayar synced your latest applications');
});
M.on('search:dashboard', q => { query = q; renderTable(); });
M.on('apps', () => { order = null; renderTable(); });
M.on('route', r => { if (r === 'dashboard') { query = ''; renderRange(); renderTable(); } });

renderCalendar();
}
