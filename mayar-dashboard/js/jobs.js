/* Job Search page */
{
const M = window.M, $ = M.$;
let q = '', selId = null;
let saved = new Set(M.store.get('saved', ['J103']));

const k = n => '$' + Math.round(n / 1000) + 'k';
const posted = d => d === 0 ? 'Today' : d === 1 ? 'Yesterday' : d + 'd ago';
const bookmark = on => `<svg viewBox="0 0 24 24" ${on ? 'style="fill:currentColor"' : ''}><path d="M6 3h12v18l-6-4-6 4z"/></svg>`;
const ring = (pct, size = 44) => {
  const r = size / 2 - 4, c = 2 * Math.PI * r;
  return `<div class="mring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 ${size} ${size}" style="width:${size}px;height:${size}px"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="track"/><circle cx="${size / 2}" cy="${size / 2}" r="${r}" class="fill" style="stroke-dasharray:${c};stroke-dashoffset:${c * (1 - pct / 100)}"/></svg><span>${pct}%</span></div>`;
};

function filtered() {
  const mode = $('fMode').value, type = $('fType').value, min = +$('fSalary').value, sort = $('fSort').value;
  const list = M.jobs.filter(j =>
    (!q || `${j.title} ${j.company} ${j.location} ${j.skills.join(' ')}`.toLowerCase().includes(q)) &&
    (!mode || j.mode === mode) && (!type || j.type === type) && j.max >= min);
  const by = { match: (a, b) => b.match - a.match, new: (a, b) => a.posted - b.posted, pay: (a, b) => b.max - a.max }[sort];
  return list.sort(by);
}

function renderList() {
  const list = filtered();
  if (!list.some(j => j.id === selId)) selId = list[0]?.id || null;
  $('jobCount').innerHTML = `Mayar found <b>${list.length} ${list.length === 1 ? 'job' : 'jobs'}</b> that fit your profile${q ? ` for "${M.esc(q)}"` : ''}`;
  $('jobList').innerHTML = list.length ? list.map(j => `
    <article class="card jcard${j.id === selId ? ' sel' : ''}" data-id="${j.id}" tabindex="0">
      ${M.thumb(j.company, j.color, 'sq')}
      <div class="jmain">
        <h4>${M.esc(j.title)}</h4>
        <p class="muted">${M.esc(j.company)} · ${M.esc(j.location)}</p>
        <div class="tags"><span>${j.mode}</span><span>${j.type}</span><span>${k(j.min)} – ${k(j.max)}</span>${M.hasApplied(j.id) ? '<span class="ok">Applied</span>' : ''}</div>
      </div>
      <div class="jside">
        ${ring(j.match)}
        <small class="muted">${posted(j.posted)}</small>
      </div>
    </article>`).join('') : '<div class="card empty-card">No jobs match these filters. Try widening the salary or work mode.</div>';
  renderDetail();
}

function renderDetail() {
  const j = M.jobById(selId);
  if (!j) { $('jobDetail').innerHTML = '<p class="muted">Pick a job to see the details.</p>'; return; }
  const applied = M.hasApplied(j.id), isSaved = saved.has(j.id);
  $('jobDetail').innerHTML = `
    <div class="jd-head">
      ${M.thumb(j.company, j.color, 'sq lg')}
      <div><h3>${M.esc(j.title)}</h3><p class="muted">${M.esc(j.company)}</p></div>
      ${ring(j.match, 56)}
    </div>
    <div class="meta">
      <span>${M.icons.pin}${M.esc(j.location)}</span>
      <span>${M.icons.bag}${j.type} · ${j.mode}</span>
      <span>${M.icons.clock}Posted ${posted(j.posted).toLowerCase()}</span>
      <span><b>${M.money(j.min)} – ${M.money(j.max).slice(2)}</b></span>
    </div>
    <div class="why">
      <h5>${M.icons.spark}Why Mayar picked this</h5>
      <ul>${j.why.map(w => `<li>${M.esc(w)}</li>`).join('')}</ul>
    </div>
    <h5>Skills they want</h5>
    <div class="tags big">${j.skills.map(s => `<span>${M.esc(s)}</span>`).join('')}</div>
    <h5>About the role</h5>
    <p class="desc">${M.esc(j.desc)}</p>
    <div class="jd-btns">
      <button type="button" class="btn dark" id="applyBtn" ${applied ? 'disabled' : ''}>${applied ? M.icons.check + 'Applied' : 'Let Mayar apply'}</button>
      <button type="button" class="btn icon" id="saveBtn" aria-pressed="${isSaved}" aria-label="${isSaved ? 'Remove from saved' : 'Save job'}">${bookmark(isSaved)}</button>
    </div>
    <p class="note left">${applied ? 'Track it on the Applications page.' : 'Mayar will tailor your CV and write a cover letter for this role.'}</p>`;
  $('applyBtn').addEventListener('click', () => apply(j));
  $('saveBtn').addEventListener('click', () => {
    saved.has(j.id) ? saved.delete(j.id) : saved.add(j.id);
    M.store.set('saved', [...saved]); renderDetail();
    M.toast(saved.has(j.id) ? 'Saved for later' : 'Removed from saved');
  });
}

function apply(j) {
  const btn = $('applyBtn');
  btn.disabled = true; btn.innerHTML = '<span class="spin"></span>Tailoring your CV...';
  setTimeout(() => {
    M.applyTo(j);
    M.toast(`Mayar applied to ${j.title} at ${j.company}`);
    renderList();
  }, 1100);
}

$('jobList').addEventListener('click', e => {
  const c = e.target.closest('.jcard'); if (!c) return;
  selId = c.dataset.id;
  $('jobList').querySelectorAll('.jcard').forEach(x => x.classList.toggle('sel', x === c));
  renderDetail();
  if (innerWidth < 1000) $('jobDetail').scrollIntoView({ behavior: 'smooth', block: 'start' });
});
$('jobList').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.closest('.jcard')) e.target.click(); });
['fMode', 'fType', 'fSalary', 'fSort'].forEach(id => $(id).addEventListener('change', renderList));
$('autoApply').addEventListener('click', () => {
  const todo = M.jobs.filter(j => j.match >= 90 && !M.hasApplied(j.id));
  if (!todo.length) { M.toast('You have already applied to every 90%+ match'); return; }
  todo.forEach(M.applyTo);
  M.toast(`Mayar applied to ${todo.length} top ${todo.length === 1 ? 'match' : 'matches'}`);
  renderList();
});
M.on('search:job-search', v => { q = v; renderList(); });
M.on('apps', () => { if (M.route === 'job-search') renderList(); });
M.on('route', r => { if (r === 'job-search') { q = ''; renderList(); } });
}
