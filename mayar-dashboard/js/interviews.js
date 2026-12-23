/* Interviews page: month calendar, upcoming list with prep, mock interviews, feedback */
{
const M = window.M, $ = M.$, today = M.today;
let monthOff = 0, selIv = null;
let checks = M.store.get('prep', {});

const ivDate = iv => M.dayAt(iv.off);
const sameDay = (a, b) => a.toDateString() === b.toDateString();
const key = iv => iv.company + iv.off;

/* ---------- Month calendar ---------- */
function renderMonth() {
  const first = new Date(today.getFullYear(), today.getMonth() + monthOff, 1);
  $('mMonth').textContent = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const startPad = (first.getDay() + 6) % 7, daysIn = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate();
  const cells = Math.ceil((startPad + daysIn) / 7) * 7;
  let h = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => `<span class="mh">${d}</span>`).join('');
  for (let c = 0; c < cells; c++) {
    const date = new Date(first.getFullYear(), first.getMonth(), c - startPad + 1);
    const out = date.getMonth() !== first.getMonth();
    const evs = M.interviews.filter(iv => sameDay(ivDate(iv), date));
    h += `<div class="mc${out ? ' out' : ''}${sameDay(date, today) ? ' today' : ''}">
      <span class="mn">${date.getDate()}</span>
      ${evs.map(iv => `<button type="button" class="ev${selIv === iv ? ' on' : ''}" data-k="${key(iv)}"><i style="background:${iv.color}"></i>${M.esc(iv.company)}<small>${iv.time}</small></button>`).join('')}
    </div>`;
  }
  $('month').innerHTML = h;
}

/* ---------- Upcoming list + detail ---------- */
function renderList() {
  const up = M.interviews.filter(iv => iv.off >= 0).sort((a, b) => a.off - b.off);
  $('ivCount').textContent = `${up.length} scheduled`;
  if (!selIv) selIv = up[0];
  $('ivList').innerHTML = up.map(iv => {
    const d = ivDate(iv);
    return `<button type="button" class="iv-row${selIv === iv ? ' on' : ''}" data-k="${key(iv)}">
      <div class="dblock"><b>${d.getDate()}</b><small>${d.toLocaleDateString('en-US', { month: 'short' })}</small></div>
      <div class="iv-main"><b>${M.esc(iv.company)}</b><small class="muted">${M.esc(iv.kind)} · ${iv.time}</small></div>
      <span class="chip">${iv.off === 0 ? 'Today' : iv.off === 1 ? 'Tomorrow' : 'In ' + iv.off + ' days'}</span>
    </button>`;
  }).join('');
  renderDetail();
}
function renderDetail() {
  const iv = selIv; if (!iv) { $('ivDetail').innerHTML = ''; return; }
  const items = M.prep[iv.kind] || [], done = checks[key(iv)] || [];
  const pct = items.length ? Math.round(done.length / items.length * 100) : 0;
  $('ivDetail').innerHTML = `
    <div class="ivd-head">${M.thumb(iv.company, iv.color, 'sq')}<div><h4>${M.esc(iv.role)}</h4><p class="muted">${M.esc(iv.company)} · ${M.esc(iv.kind)}</p></div></div>
    <div class="meta">
      <span>${M.icons.clock}${ivDate(iv).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}, ${iv.time} · ${iv.len} min</span>
      <span>${M.icons.video}${iv.mode}</span>
    </div>
    <div class="prep-head"><h5>Prep checklist from Mayar</h5><span class="muted">${pct}% ready</span></div>
    <div class="mini"><i style="width:${pct}%" class="Interview"></i></div>
    <div class="checks">${items.map((t, i) => `<label class="ck"><input type="checkbox" data-i="${i}" ${done.includes(i) ? 'checked' : ''}><span>${M.esc(t)}</span></label>`).join('')}</div>
    <div class="jd-btns"><button type="button" class="btn dark" id="practise">Practise this interview</button><button type="button" class="btn" id="addCal">Add to calendar</button></div>`;
  $('ivDetail').querySelectorAll('.ck input').forEach(cb => cb.addEventListener('change', () => {
    const set = new Set(checks[key(iv)] || []);
    cb.checked ? set.add(+cb.dataset.i) : set.delete(+cb.dataset.i);
    checks[key(iv)] = [...set]; M.store.set('prep', checks); renderDetail();
  }));
  $('practise').addEventListener('click', () => {
    $('mockRole').value = /Engineer|Developer/.test(iv.role) ? 'eng' : /Analyst/.test(iv.role) ? 'data' : 'design';
    $('sec-mock').scrollIntoView({ behavior: 'smooth' }); startMock();
  });
  $('addCal').addEventListener('click', () => M.toast(`${iv.company} interview added to your calendar`));
}
function select(k) {
  selIv = M.interviews.find(iv => key(iv) === k) || selIv;
  renderMonth(); renderList();
}

/* ---------- Mock interviews ---------- */
const QUESTIONS = {
  design: ['Walk me through a project you are proud of. What was your role?', 'Tell me about a time you disagreed with an engineer or PM. How did you resolve it?', 'How do you decide what to test with users, and when to just ship?'],
  eng: ['Explain how you would make a slow React page faster.', 'Tell me about a bug that took you a long time to find. What did you learn?', 'How do you keep a large codebase accessible to people using screen readers?'],
  data: ['How would you measure whether a new feature is a success?', 'Describe a time your analysis changed a decision.', 'An A/B test shows a 2% lift. What do you check before calling it a win?']
};
let mock = null;
function startMock() {
  mock = { role: $('mockRole').value, i: 0, scores: [] };
  renderMock();
}
function renderMock() {
  const body = $('mockBody');
  if (!mock) {
    body.innerHTML = `<div class="mock-empty">${M.icons.spark}<p>Mayar asks three real questions for the role and grades each answer on structure, specifics and impact.</p></div>`;
    return;
  }
  const qs = QUESTIONS[mock.role];
  if (mock.i >= qs.length) {
    const avg = (mock.scores.reduce((a, b) => a + b, 0) / mock.scores.length).toFixed(1);
    body.innerHTML = `<div class="mock-done"><div class="big-score">${avg}<small>/10</small></div><div><h4>Practice complete</h4><p class="muted">${avg >= 7 ? 'Strong answers. Keep using numbers to show impact.' : 'Good start. Use the Situation, Task, Action, Result shape and add one number to every answer.'}</p><button type="button" class="btn dark" id="again">Practise again</button></div></div>`;
    $('again').addEventListener('click', startMock);
    return;
  }
  body.innerHTML = `
    <div class="steps">${qs.map((_, i) => `<i class="${i < mock.i ? 'done' : i === mock.i ? 'on' : ''}"></i>`).join('')}</div>
    <p class="muted small">Question ${mock.i + 1} of ${qs.length}</p>
    <h4 class="question">${qs[mock.i]}</h4>
    <textarea id="answer" rows="5" placeholder="Type your answer as you would say it..."></textarea>
    <div class="jd-btns"><button type="button" class="btn dark" id="grade">Get feedback</button><button type="button" class="btn" id="skip">Skip</button></div>
    <div id="fb"></div>`;
  $('grade').addEventListener('click', grade);
  $('skip').addEventListener('click', () => { mock.scores.push(4); mock.i++; renderMock(); });
}
function grade() {
  const text = $('answer').value.trim();
  if (text.split(/\s+/).length < 8) { M.toast('Write a little more so Mayar can give useful feedback'); return; }
  const words = text.split(/\s+/).length;
  const hasNum = /\d/.test(text), hasI = /\b(I|my)\b/.test(text), hasResult = /(result|so that|which led|increased|reduced|improved|saved|grew)/i.test(text);
  const structure = Math.min(10, 4 + (words > 40 ? 3 : words > 20 ? 2 : 1) + (hasResult ? 3 : 0));
  const specifics = Math.min(10, 4 + (hasNum ? 4 : 0) + (hasI ? 2 : 0));
  const impact = Math.min(10, 3 + (hasResult ? 4 : 0) + (hasNum ? 3 : 0));
  const score = Math.round((structure + specifics + impact) / 3 * 10) / 10;
  mock.scores.push(score);
  const tips = [];
  if (!hasNum) tips.push('Add a number, such as a percentage, a time saved or the size of the team.');
  if (!hasResult) tips.push('End with the result: what changed because of what you did?');
  if (!hasI) tips.push('Say "I" more, so the interviewer knows what you did yourself.');
  if (!tips.length) tips.push('Great structure. Keep it under two minutes when you say it out loud.');
  $('fb').innerHTML = `<div class="feedback">
    <div class="fb-score">${score}<small>/10</small></div>
    <div class="fb-bars">${[['Structure', structure], ['Specifics', specifics], ['Impact', impact]].map(([n, v]) => `<div class="hb"><span>${n}</span><div class="track"><i style="width:${v * 10}%"></i></div><b>${v}</b></div>`).join('')}</div>
    <ul>${tips.map(t => `<li>${t}</li>`).join('')}</ul>
  </div>`;
  $('grade').textContent = 'Next question';
  $('grade').removeEventListener('click', grade);
  $('grade').addEventListener('click', () => { mock.i++; renderMock(); });
}

/* ---------- Feedback ---------- */
const FEEDBACK = [
  { company: 'Airbnb', color: '#ff5a5f', kind: 'Recruiter screen', off: -2, score: 8.4, bars: [9, 7, 9], tip: 'The recruiter liked your travel research story. Expect a portfolio round next.' },
  { company: 'Linear', color: '#5e6ad2', kind: 'Intro call', off: -6, score: 7.6, bars: [8, 7, 8], tip: 'Prepare a sharper answer to "why Linear?" for the team chat.' },
  { company: 'Revolut', color: '#191c1f', kind: 'Technical round', off: -12, score: 5.9, bars: [7, 5, 6], tip: 'System design ran long. Mayar added two practice problems to your plan.' }
];
function renderFeedback() {
  $('fbGrid').innerHTML = FEEDBACK.map(f => `
    <div class="card fb">
      <div class="ivd-head">${M.thumb(f.company, f.color, 'sq')}<div><h4>${f.company}</h4><p class="muted">${f.kind} · ${M.dayAt(f.off).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p></div><div class="fb-score sm">${f.score}</div></div>
      <div class="fb-bars">${['Communication', 'Technical', 'Culture fit'].map((n, i) => `<div class="hb"><span>${n}</span><div class="track"><i style="width:${f.bars[i] * 10}%"></i></div><b>${f.bars[i]}</b></div>`).join('')}</div>
      <p class="tip-line">${M.icons.spark}${f.tip}</p>
    </div>`).join('');
}

$('month').addEventListener('click', e => { const b = e.target.closest('.ev'); if (b) select(b.dataset.k); });
$('ivList').addEventListener('click', e => { const b = e.target.closest('.iv-row'); if (b) select(b.dataset.k); });
$('mPrev').addEventListener('click', () => { monthOff--; renderMonth(); });
$('mNext').addEventListener('click', () => { monthOff++; renderMonth(); });
$('mockStart').addEventListener('click', startMock);
M.on('search:interviews', q => {
  $('ivList').querySelectorAll('.iv-row').forEach(r => { r.style.display = !q || r.textContent.toLowerCase().includes(q) ? '' : 'none'; });
});
M.on('route', r => { if (r === 'interviews') { renderMonth(); renderList(); renderMock(); renderFeedback(); } });
}
