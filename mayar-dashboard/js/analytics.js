/* Analytics page: line chart, funnel, donut, flow, heatmap, radar, skill bars, salary ranges */
{
const M = window.M, $ = M.$, NS = M.svgNS;
let days = 30, drawn = false;

const RANGES = {
  30: { n: 30, step: 1, unit: 'day', apps: 1284, replies: 316, ivs: 146, offers: 38, kd: [12.4, 4.2, -2.9, 0.9] },
  90: { n: 13, step: 7, unit: 'week', apps: 3710, replies: 871, ivs: 402, offers: 97, kd: [18.1, 6.0, 3.2, 2.4] },
  365: { n: 12, step: 30, unit: 'month', apps: 14520, replies: 3330, ivs: 1622, offers: 403, kd: [24.8, 8.7, 4.5, 3.1] }
};

function series(seed, n, base, wobble, trend) {
  const r = M.rand(seed);
  return Array.from({ length: n }, (_, i) => Math.max(1, Math.round(base * (1 + trend * i / n) * (1 + (r() - .5) * wobble))));
}
function data() {
  const R = RANGES[days];
  const per = R.apps / R.n;
  return {
    R,
    apps: series(days, R.n, per, .55, .3),
    replies: series(days + 7, R.n, per * R.replies / R.apps, .7, .45),
    prev: series(days + 99, R.n, per * .88, .5, .1)
  };
}

/* ---------- KPIs with sparklines ---------- */
function kpis(D) {
  const R = D.R;
  const items = [
    ['Applications sent', R.apps, '', R.kd[0], D.apps],
    ['Reply rate', Math.round(R.replies / R.apps * 100), '%', R.kd[1], D.replies],
    ['Interviews', R.ivs, '', R.kd[2], D.replies.map(v => v * .45)],
    ['Offers', R.offers, '', R.kd[3], D.replies.map(v => v * .12)]
  ];
  $('aKpis').innerHTML = items.map(([name, val, suf, dv], i) => `
    <div class="stat${i === 0 ? ' dark' : ''}"><h5>${name}</h5><div class="num">0</div>
      <p class="delta ${dv >= 0 ? 'up' : 'down'}">${dv >= 0 ? M.icons.up : M.icons.down}<b>${Math.abs(dv)}%</b> vs previous</p>
      <svg class="spark" preserveAspectRatio="none"></svg></div>`).join('');
  $('aKpis').querySelectorAll('.stat').forEach((el, i) => {
    M.countUp(el.querySelector('.num'), items[i][1], items[i][2]);
    spark(el.querySelector('.spark'), items[i][4]);
  });
}
function spark(svg, vals) {
  const W = svg.clientWidth || 200, H = 30, max = Math.max(...vals), min = Math.min(...vals);
  const pts = vals.map((v, i) => [i / (vals.length - 1) * W, H - 3 - (v - min) / (max - min || 1) * (H - 6)]);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.innerHTML = `<path d="${smooth(pts)}" />`;
}

/* Catmull-Rom style smoothing to a cubic path */
function smooth(p) {
  let d = `M${p[0][0]},${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[i - 1] || p[i], p1 = p[i], p2 = p[i + 1], p3 = p[i + 2] || p2;
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0]},${c1[1]} ${c2[0]},${c2[1]} ${p2[0]},${p2[1]}`;
  }
  return d;
}
function niceMax(v) { const p = 10 ** Math.floor(Math.log10(v)), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 5 ? 5 : 10) * p; }

/* ---------- Line chart ---------- */
let D;
function line(animate) {
  const svg = $('lineSvg'), wrap = $('lineWrap'), tip = $('lineTip');
  const W = wrap.clientWidth, H = 330, pad = { l: 40, r: 10, t: 14, b: 28 };
  const n = D.apps.length, max = niceMax(Math.max(...D.apps, ...D.prev) * 1.05);
  const x = i => pad.l + i / (n - 1) * (W - pad.l - pad.r);
  const y = v => pad.t + (1 - v / max) * (H - pad.t - pad.b);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
  const labelAt = i => {
    const d = M.dayAt(-(n - 1 - i) * D.R.step);
    return D.R.unit === 'month' ? d.toLocaleDateString('en-US', { month: 'short' }) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };
  const every = Math.ceil(n / Math.max(3, Math.floor(W / 90)));
  let g = '';
  for (let t = 0; t <= 4; t++) {
    const v = max / 4 * t;
    g += `<line class="grid" x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}"/><text class="ax" x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end">${v >= 1000 ? v / 1000 + 'K' : v}</text>`;
  }
  for (let i = 0; i < n; i += every) g += `<text class="ax" x="${x(i)}" y="${H - 8}" text-anchor="middle">${labelAt(i)}</text>`;
  const P = arr => arr.map((v, i) => [x(i), y(v)]);
  const ap = P(D.apps);
  g += `<path class="area" d="${smooth(ap)} L${x(n - 1)},${y(0)} L${x(0)},${y(0)} Z"/>`;
  g += `<path class="l-prev" d="${smooth(P(D.prev))}"/>`;
  g += `<path class="l-rep draw" d="${smooth(P(D.replies))}"/>`;
  g += `<path class="l-app draw" d="${smooth(ap)}"/>`;
  g += `<line class="cross" id="cross" y1="${pad.t}" y2="${H - pad.b}"/><circle class="hdot" id="hdot" r="5"/><circle class="hdot g" id="hdot2" r="4"/>`;
  svg.innerHTML = g;
  if (animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    svg.querySelectorAll('.draw').forEach(p => {
      const L = p.getTotalLength();
      p.style.strokeDasharray = L; p.style.strokeDashoffset = L;
      p.getBoundingClientRect();
      p.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(.3,.7,.2,1)'; p.style.strokeDashoffset = 0;
    });
    const area = svg.querySelector('.area'); area.style.opacity = 0; requestAnimationFrame(() => { area.style.transition = 'opacity 1s .4s'; area.style.opacity = 1; });
  }
  svg.onpointermove = e => {
    const r = svg.getBoundingClientRect(), i = Math.max(0, Math.min(n - 1, Math.round((e.clientX - r.left - pad.l) / (W - pad.l - pad.r) * (n - 1))));
    const cx = x(i);
    $('cross').setAttribute('x1', cx); $('cross').setAttribute('x2', cx); $('cross').style.opacity = 1;
    const h1 = $('hdot'), h2 = $('hdot2');
    h1.setAttribute('cx', cx); h1.setAttribute('cy', y(D.apps[i])); h1.style.opacity = 1;
    h2.setAttribute('cx', cx); h2.setAttribute('cy', y(D.replies[i])); h2.style.opacity = 1;
    tip.innerHTML = `<b>${labelAt(i)}</b><span>${M.fmt(D.apps[i])} applications</span><span>${M.fmt(D.replies[i])} replies</span><span class="muted">${M.fmt(D.prev[i])} previous period</span>`;
    tip.style.opacity = 1;
    tip.style.left = Math.min(W - 160, Math.max(0, cx + 12)) + 'px';
    tip.style.top = Math.max(0, y(D.apps[i]) - 70) + 'px';
  };
  svg.onpointerleave = () => { ['cross', 'hdot', 'hdot2'].forEach(id => { $(id).style.opacity = 0; }); tip.style.opacity = 0; };
}

/* ---------- Funnel ---------- */
function funnel() {
  const R = D.R;
  const st = [['Applied', R.apps], ['Viewed by recruiter', Math.round(R.apps * .66)], ['Replied', R.replies], ['Interview', R.ivs], ['Offer', R.offers]];
  $('funnel').innerHTML = st.map(([name, v], i) => `
    <div class="fstep">
      <div class="flabel"><span>${name}</span><b>${M.fmt(v)}</b></div>
      <div class="fbar"><i style="--w:${Math.max(6, v / st[0][1] * 100)}%;--d:${i * 90}ms"></i></div>
      ${i ? `<small class="muted">${Math.round(v / st[i - 1][1] * 100)}% of previous step</small>` : '<small class="muted">Every application Mayar sent</small>'}
    </div>`).join('');
  requestAnimationFrame(() => $('funnel').classList.add('go'));
}

/* ---------- Donut ---------- */
const SOURCES = [['LinkedIn', .38], ['Company sites', .24], ['Indeed', .17], ['Wellfound', .12], ['Referrals', .09]];
const SHADES = ['var(--s1)', 'var(--s2)', 'var(--s3)', 'var(--s4)', 'var(--s5)'];
function donut() {
  const total = D.R.apps, cx = 100, cy = 100, r0 = 58, r1 = 92;
  let a = -Math.PI / 2, s = '';
  SOURCES.forEach(([name, share], i) => {
    const a2 = a + share * Math.PI * 2 - .02;
    const P = (r, t) => `${cx + r * Math.cos(t)},${cy + r * Math.sin(t)}`;
    const L = a2 - a > Math.PI ? 1 : 0;
    s += `<path data-i="${i}" style="fill:${SHADES[i]}" d="M${P(r1, a)} A${r1},${r1} 0 ${L} 1 ${P(r1, a2)} L${P(r0, a2)} A${r0},${r0} 0 ${L} 0 ${P(r0, a)} Z"/>`;
    a = a2 + .02;
  });
  s += `<text x="100" y="96" text-anchor="middle" class="dn-num" id="dnNum">${M.fmt(total)}</text><text x="100" y="116" text-anchor="middle" class="dn-lab" id="dnLab">applications</text>`;
  $('donut').innerHTML = s;
  $('donutList').innerHTML = SOURCES.map(([name, share], i) => `
    <button type="button" class="dl-row" data-i="${i}"><i style="background:${SHADES[i]}"></i><span>${name}</span><b>${Math.round(share * 100)}%</b></button>`).join('');
  const hi = i => {
    $('donut').querySelectorAll('path').forEach(p => p.classList.toggle('dim', i != null && +p.dataset.i !== i));
    $('donutList').querySelectorAll('.dl-row').forEach(b => b.classList.toggle('on', +b.dataset.i === i));
    $('dnNum').textContent = i == null ? M.fmt(total) : M.fmt(total * SOURCES[i][1]);
    $('dnLab').textContent = i == null ? 'applications' : SOURCES[i][0];
  };
  const pick = e => { const t = e.target.closest('[data-i]'); hi(t ? +t.dataset.i : null); };
  $('donut').onpointerover = pick; $('donutList').onpointerover = pick; $('donutList').onfocusin = pick;
  $('donut').onpointerleave = () => hi(null); $('donutList').onpointerleave = () => hi(null);
}

/* ---------- Flow (Sankey-style) ---------- */
const OUT = [['Interview', 'var(--s1)'], ['Rejected', 'var(--s3)'], ['No reply', 'var(--s4)']];
const OUTSHARE = [[.16, .28, .56], [.21, .30, .49], [.09, .31, .60], [.13, .25, .62], [.34, .30, .36]];
function flow() {
  const wrap = $('flowWrap'), svg = $('flow');
  const W = wrap.clientWidth, H = 290, NW = 10, gap = 10, labelW = Math.min(118, W * .3);
  const total = D.R.apps;
  const L = SOURCES.map(([n, s]) => ({ n, v: total * s }));
  const R = OUT.map(([n], j) => ({ n, v: L.reduce((t, l, i) => t + l.v * OUTSHARE[i][j], 0) }));
  const usable = H - gap * (L.length - 1), k = usable / total;
  const usableR = H - gap * (R.length - 1);
  let y = 0; L.forEach(l => { l.y = y; l.h = l.v * k; l.o = 0; y += l.h + gap; });
  y = 0; R.forEach(r => { r.y = y; r.h = r.v * (usableR / total); r.o = 0; y += r.h + gap; });
  const xL = labelW, xR = W - labelW;
  let s = '';
  L.forEach((l, i) => R.forEach((r, j) => {
    const v = l.v * OUTSHARE[i][j], hl = v * k, hr = v * (usableR / total);
    const y0 = l.y + l.o, y1 = r.y + r.o; l.o += hl; r.o += hr;
    const mx = (xL + NW + xR) / 2;
    s += `<path class="lnk" data-l="${i}" data-r="${j}" style="fill:${OUT[j][1]}" d="M${xL + NW},${y0} C${mx},${y0} ${mx},${y1} ${xR},${y1} L${xR},${y1 + hr} C${mx},${y1 + hr} ${mx},${y0 + hl} ${xL + NW},${y0 + hl} Z"><title>${l.n} → ${r.n}: ${M.fmt(v)}</title></path>`;
  }));
  L.forEach((l, i) => { s += `<rect class="node" data-l="${i}" x="${xL}" y="${l.y}" width="${NW}" height="${l.h}" rx="3"/><text class="fl" x="${xL - 8}" y="${l.y + l.h / 2 + 4}" text-anchor="end">${l.n} <tspan class="fv">${M.fmt(l.v)}</tspan></text>`; });
  R.forEach((r, j) => { s += `<rect class="node" data-r="${j}" x="${xR}" y="${r.y}" width="${NW}" height="${r.h}" rx="3" style="fill:${OUT[j][1]}"/><text class="fl" x="${xR + NW + 8}" y="${r.y + r.h / 2 + 4}">${r.n} <tspan class="fv">${M.fmt(r.v)}</tspan></text>`; });
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.style.height = H + 'px';
  svg.innerHTML = s;
  svg.onpointerover = e => {
    const t = e.target.closest('[data-l],[data-r]');
    svg.classList.toggle('dim', !!t);
    svg.querySelectorAll('.lnk').forEach(p => p.classList.toggle('on', !!t && ((t.dataset.l != null && p.dataset.l === t.dataset.l && (t.dataset.r == null || p.dataset.r === t.dataset.r)) || (t.dataset.l == null && p.dataset.r === t.dataset.r))));
  };
  svg.onpointerleave = () => svg.classList.remove('dim');
}

/* ---------- Heatmap ---------- */
function heat() {
  const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], HOURS = ['6am', '9am', '12pm', '3pm', '6pm', '9pm'];
  const r = M.rand(42);
  const val = (d, h) => {
    const weekday = d < 5 ? 1 : .45, morning = [.55, 1, .8, .7, .45, .3][h];
    return Math.round((8 + 30 * weekday * morning) * (.8 + r() * .4));
  };
  const grid = DAYS.map((_, d) => HOURS.map((_, h) => val(d, h)));
  const max = Math.max(...grid.flat());
  $('heat').innerHTML = `<span></span>${HOURS.map(h => `<span class="hx">${h}</span>`).join('')}` +
    DAYS.map((d, i) => `<span class="hy">${d}</span>` + grid[i].map((v, h) => {
      const a = v / max;
      return `<span class="cell${a > .55 ? ' lt' : ''}" style="background:color-mix(in srgb,var(--dark) ${Math.round((.08 + a * .92) * 100)}%,transparent)" title="${d} ${HOURS[h]}: ${v}% reply rate">${v}%</span>`;
    }).join('')).join('');
}

/* ---------- Horizontal bars ---------- */
function hbars(el, rows, suffix = '%') {
  const max = Math.max(...rows.map(r => r[1]));
  el.innerHTML = rows.map(([n, v], i) => `
    <div class="hb"><span>${n}</span><div class="track"><i style="--w:${v / max * 100}%;--d:${i * 60}ms"${i === 0 ? ' class="top"' : ''}></i></div><b>${v}${suffix}</b></div>`).join('');
  requestAnimationFrame(() => el.classList.add('go'));
}

/* ---------- Radar ---------- */
const AXES = ['Design', 'Frontend', 'Research', 'Communication', 'Leadership', 'Data'];
const YOU = [.92, .74, .68, .85, .55, .48], DEMAND = [.85, .82, .6, .7, .66, .62];
function radar() {
  const cx = 160, cy = 150, R = 105, n = AXES.length;
  const pt = (i, v) => { const a = -Math.PI / 2 + i / n * Math.PI * 2; return [cx + R * v * Math.cos(a), cy + R * v * Math.sin(a)]; };
  let s = '';
  [.25, .5, .75, 1].forEach(l => { s += `<polygon class="rg" points="${AXES.map((_, i) => pt(i, l).join(',')).join(' ')}"/>`; });
  AXES.forEach((a, i) => {
    const [x, y] = pt(i, 1), [lx, ly] = pt(i, 1.2);
    s += `<line class="rg" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/><text class="ax" x="${lx}" y="${ly + 4}" text-anchor="${Math.abs(lx - cx) < 5 ? 'middle' : lx > cx ? 'start' : 'end'}">${a}</text>`;
  });
  s += `<polygon class="r-dem" points="${DEMAND.map((v, i) => pt(i, v).join(',')).join(' ')}"/>`;
  s += `<polygon class="r-you" points="${YOU.map((v, i) => pt(i, v).join(',')).join(' ')}"/>`;
  YOU.forEach((v, i) => { const [x, y] = pt(i, v); s += `<circle class="r-dot" cx="${x}" cy="${y}" r="4"><title>${AXES[i]}: you ${Math.round(v * 100)}, demand ${Math.round(DEMAND[i] * 100)}</title></circle>`; });
  $('radar').innerHTML = s;
}

/* ---------- Salary ranges ---------- */
function ranges() {
  const roles = M.jobs.slice().sort((a, b) => b.max - a.max).slice(0, 7);
  const lo = 60000, hi = 190000, pos = v => (v - lo) / (hi - lo) * 100, target = 120000;
  $('ranges').innerHTML = `<div class="rg-axis">${[60, 90, 120, 150, 180].map(v => `<span style="left:${pos(v * 1000)}%">$${v}k</span>`).join('')}</div>` +
    roles.map(j => `
      <div class="rg-row">
        <span class="rg-name">${M.esc(j.title)} <small class="muted">${M.esc(j.company)}</small></span>
        <div class="rg-track"><i class="tgt" style="left:${pos(target)}%"></i><i class="band${j.min >= target ? ' above' : ''}" style="left:${pos(j.min)}%;width:${pos(j.max) - pos(j.min)}%"></i></div>
        <b>$${j.min / 1000}k – $${j.max / 1000}k</b>
      </div>`).join('');
}

function drawAll(animate) {
  D = data();
  kpis(D); line(animate); funnel(); donut(); flow();
  hbars($('roleRates'), [['Design Engineer', 41], ['Product Designer', 34], ['UX Researcher', 29], ['Frontend Engineer', 26], ['Product Manager', 18], ['Data Analyst', 14]]);
  hbars($('skillBars'), [['Figma', 88], ['React', 76], ['Design systems', 71], ['User research', 58], ['TypeScript', 52], ['Prototyping', 49], ['SQL', 33]]);
  heat(); radar(); ranges();
  drawn = true;
}

$('aRange').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  $('aRange').querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b));
  days = +b.dataset.r;
  $('funnel').classList.remove('go');
  D = data(); kpis(D); line(true); funnel(); donut(); flow();
});

let lastW = 0;
const ro = new ResizeObserver(() => {
  if (M.route !== 'analytics' || !drawn) return;
  const w = $('lineWrap').clientWidth; if (w === lastW) return; lastW = w;
  line(false); flow();
  $('aKpis').querySelectorAll('.stat').forEach((el, i) => spark(el.querySelector('.spark'), [D.apps, D.replies, D.replies, D.replies][i]));
});
ro.observe($('v-analytics'));
M.on('route', r => { if (r === 'analytics') requestAnimationFrame(() => { lastW = $('lineWrap').clientWidth; drawAll(true); }); });
}
