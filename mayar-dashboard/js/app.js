/* App shell: routing, sidebar, header, toast, modal, log out */
{
const M = window.M, $ = M.$;
const ROUTES = ['dashboard', 'job-search', 'applications', 'analytics', 'interviews', 'messages', 'account', 'help-center'];
const search = $('search');
let pendingSec = null;

M.route = 'dashboard';

function show(route) {
  if (!ROUTES.includes(route)) route = 'dashboard';
  const changed = route !== M.route || !document.querySelector('.view.on');
  M.route = route;
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('on', v.id === 'v-' + route));
  const view = $('v-' + route);
  $('pageTitle').textContent = view.dataset.title;
  if (changed) { search.value = ''; search.placeholder = view.dataset.search || 'Search...'; }
  document.querySelectorAll('.side [data-route]').forEach(a => {
    const on = a.dataset.route === route;
    a.classList.toggle('active', on);
    if (on && a.classList.contains('drop')) a.parentElement.classList.add('open');
  });
  $('side').classList.remove('open');
  if (changed) M.emit('route', route);
  if (pendingSec) {
    const el = $(pendingSec); pendingSec = null;
    if (el) requestAnimationFrame(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  } else if (changed) window.scrollTo(0, 0);
}
M.go = (route, sec) => {
  pendingSec = sec || null;
  if (location.hash === '#' + route) show(route); else location.hash = route;
};

addEventListener('hashchange', () => show(location.hash.slice(1)));

/* Sidebar */
document.querySelectorAll('.side .drop').forEach(a => a.addEventListener('click', e => {
  const g = a.parentElement;
  if (M.route === a.dataset.route) { e.preventDefault(); g.classList.toggle('open'); }
}));
document.querySelectorAll('.side [data-sec]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  M.go(a.getAttribute('href').slice(1), a.dataset.sec);
}));
$('menu').addEventListener('click', () => $('side').classList.toggle('open'));

/* Header */
search.addEventListener('input', () => M.emit('search:' + M.route, search.value.trim().toLowerCase()));
search.addEventListener('keydown', e => {
  if (e.key === 'Enter' && ['dashboard', 'analytics', 'account'].includes(M.route) && search.value.trim()) {
    const q = search.value.trim(); M.go('job-search');
    requestAnimationFrame(() => { search.value = q; M.emit('search:job-search', q.toLowerCase()); });
  }
});
$('bell').addEventListener('click', e => { e.stopPropagation(); $('pop').classList.toggle('open'); $('bell').querySelector('.dot').style.display = 'none'; });
document.addEventListener('click', e => {
  if (!e.target.closest('.bell-wrap') || e.target.closest('.pop a')) $('pop').classList.remove('open');
  if (!e.target.closest('#side') && !e.target.closest('#menu')) $('side').classList.remove('open');
});

/* Theme: light / dark */
const root = document.documentElement;
function paintTheme() {
  const dark = root.dataset.theme === 'dark';
  $('themeBtn').setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
  $('darkToggle').checked = dark;
}
M.setTheme = (t, save = true) => {
  root.dataset.theme = t;
  if (save) M.store.set('theme', t);
  paintTheme();
  M.emit('theme', t);
};
$('themeBtn').addEventListener('click', () => {
  const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
  M.setTheme(next);
  M.toast(next === 'dark' ? 'Dark mode on' : 'Light mode on');
});
$('darkToggle').addEventListener('change', e => M.setTheme(e.target.checked ? 'dark' : 'light'));
// Follow the system setting until the person picks a theme themselves
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
  if (!M.store.get('theme', null)) M.setTheme(e.matches ? 'dark' : 'light', false);
});
paintTheme();

/* Toast */
let toastTimer;
M.toast = msg => {
  const t = $('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
};

/* Modal */
const overlay = $('overlay'), modal = $('modal');
M.modal = (html, mount) => {
  modal.innerHTML = html + '<button type="button" class="x" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
  overlay.hidden = false;
  requestAnimationFrame(() => overlay.classList.add('show'));
  if (mount) mount(modal);
  (modal.querySelector('[data-focus]') || modal.querySelector('button')).focus();
};
M.closeModal = () => { overlay.classList.remove('show'); setTimeout(() => { overlay.hidden = true; }, 200); };
overlay.addEventListener('click', e => { if (e.target === overlay || e.target.closest('[data-close]')) M.closeModal(); });
addEventListener('keydown', e => { if (e.key === 'Escape' && !overlay.hidden) M.closeModal(); });

/* Upgrade */
$('upgrade').addEventListener('click', () => M.modal(`
  <h2>Upgrade to Mayar Pro</h2>
  <p class="muted">Let Mayar do the whole job hunt for you.</p>
  <div class="plans">
    <div class="plan"><h4>Free</h4><div class="price">$0<small>/month</small></div>
      <ul><li>15 applications a day</li><li>Job matching</li><li>Basic analytics</li></ul>
      <button type="button" class="btn full" disabled>Current plan</button></div>
    <div class="plan pro-plan"><h4>Pro</h4><div class="price">$19<small>/month</small></div>
      <ul><li>Unlimited applications</li><li>Tailored CV and cover letter for every job</li><li>Unlimited mock interviews</li><li>Salary negotiation coach</li></ul>
      <button type="button" class="btn dark full" data-focus id="trialBtn">Start 7-day free trial</button></div>
  </div>
  <p class="note left">Sample pricing for the demo.</p>`, m => {
  m.querySelector('#trialBtn').addEventListener('click', () => { M.closeModal(); M.toast('Pro trial started. Enjoy unlimited applications'); });
}));

/* Log out */
$('logout').addEventListener('click', e => {
  e.preventDefault();
  M.modal(`<h2>Log out of Mayar?</h2><p class="muted">Mayar will keep applying to jobs that match your settings while you're away.</p>
    <div class="modal-btns"><button type="button" class="btn" data-close>Cancel</button><button type="button" class="btn dark" id="confirmOut" data-focus>Log out</button></div>`, m => {
    m.querySelector('#confirmOut').addEventListener('click', () => { M.closeModal(); $('signedOut').hidden = false; });
  });
});
$('loginBtn').addEventListener('click', () => { $('signedOut').hidden = true; M.toast('Welcome back'); });

M.start = () => show(location.hash.slice(1) || 'dashboard');
}
