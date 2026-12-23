/* Settings and Help Center pages, then start the app */
{
const M = window.M, $ = M.$;

/* ---------- Settings ---------- */
const form = $('settingsForm');
const fields = [...form.querySelectorAll('input, select')].filter(e => e.id && e.id !== 'darkToggle');
const defaults = Object.fromEntries(fields.map(e => [e.id, e.type === 'checkbox' ? e.checked : e.value]));

function apply(vals) {
  fields.forEach(e => { if (e.id in vals) e.type === 'checkbox' ? (e.checked = vals[e.id]) : (e.value = vals[e.id]); });
  sync();
}
function sync() {
  $('threshVal').textContent = $('sThresh').value + '%';
  $('dailyVal').textContent = $('sDaily').value;
  $('profName').textContent = $('sName').value || 'Your name';
  $('profRole').textContent = [$('sTitle').value, $('sLoc').value].filter(Boolean).join(' · ');
  const initials = ($('sName').value || 'AJ').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  document.querySelectorAll('.avatar').forEach(a => { a.textContent = initials; });
  ['sThresh', 'sDaily'].forEach(id => { const el = $(id); el.style.setProperty('--p', (el.value - el.min) / (el.max - el.min) * 100 + '%'); });
}
form.addEventListener('input', sync);
form.addEventListener('submit', e => {
  e.preventDefault();
  M.store.set('settings', Object.fromEntries(fields.map(el => [el.id, el.type === 'checkbox' ? el.checked : el.value])));
  M.toast('Settings saved. Mayar will use them from now on');
});
$('sReset').addEventListener('click', () => { apply(defaults); M.toast('Settings reset to defaults'); });
M.on('search:account', q => {
  form.querySelectorAll('.card').forEach(c => { c.style.display = !q || c.textContent.toLowerCase().includes(q) ? '' : 'none'; });
});
apply(M.store.get('settings', {}));

/* ---------- Help Center ---------- */
const CATS = [
  ['Getting started', 'Set up your profile and first search', M.icons.star],
  ['Auto-apply', 'How Mayar chooses and sends applications', M.icons.spark],
  ['Interviews', 'Scheduling, prep and mock practice', M.icons.video],
  ['Account and billing', 'Plans, invoices and your data', M.icons.bag]
];
const FAQ = [
  ['Getting started', 'How does Mayar find jobs for me?', 'Mayar reads thousands of job boards and company career pages every hour, then scores each role against your profile, skills, salary target and preferences. Only roles above your match threshold reach your Job Search page.'],
  ['Auto-apply', 'Will Mayar apply to jobs without asking me?', 'Only if Auto-apply is on in Settings. You choose the minimum match score and a daily limit. Turn it off at any time and Mayar will wait for you to press "Let Mayar apply".'],
  ['Auto-apply', 'Does Mayar write a different cover letter for each job?', 'Yes. Each cover letter is written for the specific role and company, in the tone you pick in Settings. Your CV summary and highlights are also tailored.'],
  ['Interviews', 'How do mock interviews work?', 'Pick a role on the Interviews page and Mayar asks three real questions. It scores your answers on structure, specifics and impact, and tells you what to improve.'],
  ['Interviews', 'Can Mayar add interviews to my calendar?', 'Yes. Open any upcoming interview and choose "Add to calendar". Reminders go out one day and one hour before, if you turn them on.'],
  ['Account and billing', 'Is my data safe?', 'Your CV and details are only shared with employers you apply to. You can export or delete everything from Settings.'],
  ['Account and billing', 'What do I get with Pro?', 'Unlimited applications, a tailored CV for every job, unlimited mock interviews and a salary negotiation coach.'],
  ['Getting started', 'Why am I seeing fewer matches than before?', 'Raising your minimum salary or match threshold narrows the results. Mayar also learns from rejections and stops showing roles that are unlikely to reply.']
];
let cat = null, hq = '';
function renderHelp() {
  $('helpCats').innerHTML = CATS.map(([n, d, ic]) => `<button type="button" class="card hcat${cat === n ? ' on' : ''}" data-c="${n}">${ic}<b>${n}</b><span class="muted">${d}</span></button>`).join('');
  const list = FAQ.filter(([c, q, a]) => (!cat || c === cat) && (!hq || (q + a).toLowerCase().includes(hq)));
  $('faq').innerHTML = list.map(([c, q, a]) => `<details><summary>${q}<svg class="chev" viewBox="0 0 24 24"><path d="m6 9 6 6 6-6"/></svg></summary><p>${a}</p></details>`).join('');
  $('faqEmpty').style.display = list.length ? 'none' : 'block';
}
$('helpCats').addEventListener('click', e => { const b = e.target.closest('.hcat'); if (!b) return; cat = cat === b.dataset.c ? null : b.dataset.c; renderHelp(); });
$('helpSearch').addEventListener('input', e => { hq = e.target.value.trim().toLowerCase(); renderHelp(); });
M.on('search:help-center', q => { hq = q; $('helpSearch').value = q; renderHelp(); });
$('ticketBtn').addEventListener('click', () => M.modal(`
  <h2>Open a support ticket</h2>
  <form id="ticket" class="fields one">
    <label>Topic<select id="tTopic">${CATS.map(c => `<option>${c[0]}</option>`).join('')}</select></label>
    <label>What happened?<textarea id="tBody" rows="4" data-focus placeholder="Tell us as much as you can"></textarea></label>
    <div class="modal-btns"><button type="button" class="btn" data-close>Cancel</button><button type="submit" class="btn dark">Send ticket</button></div>
  </form>`, m => {
  m.querySelector('#ticket').addEventListener('submit', e => {
    e.preventDefault();
    if (!m.querySelector('#tBody').value.trim()) { M.toast('Add a short description first'); return; }
    M.closeModal(); M.toast('Ticket created. In this demo nothing is actually sent');
  });
}));
M.on('route', r => { if (r === 'help-center') { cat = null; hq = ''; $('helpSearch').value = ''; renderHelp(); } });

M.start();
}
