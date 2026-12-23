/* Messages page: chat with Mayar (scripted demo replies) and recruiter threads */
{
const M = window.M, $ = M.$;
const now = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

const THREADS = [
  { id: 'mayar', name: 'Mayar', sub: 'Your AI job agent', color: '#1f1f20', ai: true, unread: 0, msgs: [
    { me: false, t: '9:02 AM', html: 'Good morning! Overnight I found <b>3 new matches</b> and sent <b>12 applications</b>. Your Figma portfolio review is today at 2:00 PM.' },
    { me: false, t: '9:02 AM', html: 'What would you like to do next?' }
  ] },
  { id: 'stripe', name: 'Priya at Stripe', sub: 'Frontend Engineer', color: '#635bff', unread: 1, msgs: [
    { me: false, t: 'Yesterday', html: 'Hi Alex, the team loved meeting you. We would like to make you an offer for the Frontend Engineer role!' },
    { me: false, t: 'Yesterday', html: 'Are you free tomorrow at 11:00 AM to go through the details?' }
  ] },
  { id: 'figma', name: 'Marcus at Figma', sub: 'Product Designer', color: '#1e1e1e', unread: 1, msgs: [
    { me: false, t: 'Mon', html: 'Looking forward to the portfolio review. Please bring two case studies. You will have about 20 minutes each.' }
  ] },
  { id: 'shopify', name: 'Lena at Shopify', sub: 'Backend Developer', color: '#5e8e3e', unread: 0, msgs: [
    { me: false, t: 'Sun', html: 'Thanks for applying! Your technical round is booked. Here is a short guide on what to expect.' },
    { me: true, t: 'Sun', html: 'Thank you, Lena. See you then!' }
  ] }
];
const CHIPS = ['Find remote design jobs', 'Apply to my top matches', 'Prep me for my next interview', 'How did my week go?', 'Help me negotiate the Stripe offer'];
let cur = 'mayar', busy = false;

function badge() {
  const n = THREADS.reduce((t, th) => t + th.unread, 0);
  $('msgBadge').textContent = n; $('msgBadge').style.display = n ? '' : 'none';
}
const avatar = th => th.ai ? '<div class="av ai">M</div>' : `<div class="av" style="background:${th.color}">${th.name[0]}</div>`;

function renderThreads(q = '') {
  $('threads').innerHTML = `<h4>Conversations</h4>` + THREADS.filter(th => !q || (th.name + th.sub + th.msgs.map(m => m.html).join(' ')).toLowerCase().includes(q)).map(th => {
    const last = th.msgs[th.msgs.length - 1];
    const preview = last.html.replace(/<[^>]+>/g, '');
    return `<button type="button" class="th${th.id === cur ? ' on' : ''}" data-id="${th.id}">
      ${avatar(th)}
      <div class="th-main"><div class="th-top"><b>${M.esc(th.name)}</b><small class="muted">${last.t}</small></div><p class="muted">${M.esc(preview)}</p></div>
      ${th.unread ? `<span class="badge">${th.unread}</span>` : ''}
    </button>`;
  }).join('');
}

function renderConvo() {
  const th = THREADS.find(t => t.id === cur);
  th.unread = 0; badge();
  $('convoHead').innerHTML = `${avatar(th)}<div><b>${M.esc(th.name)}</b><p class="muted">${th.ai ? '<i class="online"></i>Online · works 24/7' : M.esc(th.sub)}</p></div>`;
  $('msgs').innerHTML = th.msgs.map(bubble).join('');
  $('chips').innerHTML = th.ai ? CHIPS.map(c => `<button type="button" class="chip-btn">${c}</button>`).join('') : '';
  $('msgInput').placeholder = th.ai ? 'Ask Mayar anything about your job search...' : `Reply to ${th.name.split(' ')[0]}...`;
  scrollDown();
}
const bubble = m => `<div class="msg${m.me ? ' me' : ''}"><div class="bub">${m.html}</div><small>${m.t}</small></div>`;
const scrollDown = () => { const el = $('msgs'); el.scrollTop = el.scrollHeight; };

function send(text) {
  if (!text || busy) return;
  const th = THREADS.find(t => t.id === cur);
  th.msgs.push({ me: true, t: now(), html: M.esc(text) });
  $('msgs').insertAdjacentHTML('beforeend', bubble(th.msgs[th.msgs.length - 1]));
  renderThreads(); scrollDown();
  busy = true;
  $('msgs').insertAdjacentHTML('beforeend', '<div class="msg typing" id="typing"><div class="bub"><i></i><i></i><i></i></div></div>');
  scrollDown();
  setTimeout(() => {
    $('typing')?.remove();
    const reply = th.ai ? answer(text) : 'Thanks, Alex! I will get back to you shortly.';
    th.msgs.push({ me: false, t: now(), html: reply });
    if (cur === th.id) { $('msgs').insertAdjacentHTML('beforeend', bubble(th.msgs[th.msgs.length - 1])); scrollDown(); }
    renderThreads(); busy = false;
  }, 700 + Math.random() * 700);
}

function jobLine(j) { return `<a class="mini-job" href="#job-search">${M.thumb(j.company, j.color, 'sq sm')}<span><b>${M.esc(j.title)}</b><small>${M.esc(j.company)} · ${j.mode} · ${j.match}% match</small></span></a>`; }

function answer(text) {
  const t = text.toLowerCase();
  if (/negotiat|salary|offer/.test(t)) {
    return `The Stripe offer sits at <b>$145,000</b>. Similar roles in your matches pay up to <b>$160,000</b>, so asking for <b>$155,000</b> is reasonable.<br><br>Try: <i>"I'm excited about the role. Based on my experience with design systems and the market range, I was hoping for something closer to $155k. Is there flexibility?"</i>`;
  }
  if (/apply/.test(t)) {
    const todo = M.jobs.filter(j => !M.hasApplied(j.id)).sort((a, b) => b.match - a.match).slice(0, 3);
    if (!todo.length) return 'You have already applied to every match I found. I will tell you when new ones appear.';
    todo.forEach(M.applyTo);
    return `Done. I applied to your top ${todo.length} matches with a tailored CV for each:${todo.map(jobLine).join('')}You can track them on the <a href="#applications">Applications</a> page.`;
  }
  if (/prep|interview|practi/.test(t)) {
    const iv = M.interviews.filter(i => i.off >= 0).sort((a, b) => a.off - b.off)[0];
    const items = M.prep[iv.kind] || [];
    return `Your next interview is the <b>${M.esc(iv.company)} ${M.esc(iv.kind.toLowerCase())}</b> ${iv.off === 0 ? 'today' : iv.off === 1 ? 'tomorrow' : 'in ' + iv.off + ' days'} at ${iv.time}. Here's your checklist:<ul>${items.map(i => `<li>${M.esc(i)}</li>`).join('')}</ul>Want to rehearse? Open <a href="#interviews">Interviews</a> and start a mock session.`;
  }
  if (/week|progress|stats|how did|how am/.test(t)) {
    const c = s => M.apps.filter(a => a.status === s).length;
    return `Here's your week:<ul><li><b>302</b> applications sent, up 8.6%</li><li><b>${c('Interview')}</b> active interview processes</li><li><b>${c('Offer')}</b> offer waiting for you</li><li>Best reply rate: <b>Tuesday mornings</b></li></ul>Full breakdown on <a href="#analytics">Analytics</a>.`;
  }
  if (/cv|resume|cover/.test(t)) {
    return 'For every application I rewrite your summary to match the job, move your most relevant projects to the top and write a short cover letter in your chosen tone. You can change the tone in <a href="#account">Settings</a>.';
  }
  if (/find|search|job|role|remote|design|engineer|data/.test(t)) {
    let list = M.jobs.slice();
    if (/remote/.test(t)) list = list.filter(j => j.mode === 'Remote');
    if (/design/.test(t)) list = list.filter(j => /design/i.test(j.title));
    else if (/engineer|developer|frontend|backend/.test(t)) list = list.filter(j => /engineer|developer/i.test(j.title));
    else if (/data|analyst/.test(t)) list = list.filter(j => /data|analyst/i.test(j.title));
    list = list.sort((a, b) => b.match - a.match).slice(0, 3);
    if (!list.length) return 'I could not find a match for that yet. I will keep looking and ping you when something comes up.';
    return `Here are your best matches right now:${list.map(jobLine).join('')}Say <b>"apply to my top matches"</b> and I'll handle the applications.`;
  }
  if (/^(hi|hey|hello|good)/.test(t)) return 'Hi Alex! I am keeping an eye on new jobs for you. Ask me to find roles, apply, prep for an interview or review your week.';
  if (/thank/.test(t)) return 'Anytime. Good luck today!';
  return 'I can find jobs, apply for you, prep you for interviews, review your progress or help with salary talks. Try one of the suggestions below.';
}

$('threads').addEventListener('click', e => { const b = e.target.closest('.th'); if (!b) return; cur = b.dataset.id; renderThreads(); renderConvo(); });
$('chips').addEventListener('click', e => { const b = e.target.closest('.chip-btn'); if (b) send(b.textContent); });
$('composer').addEventListener('submit', e => { e.preventDefault(); const v = $('msgInput').value.trim(); $('msgInput').value = ''; send(v); });
M.on('search:messages', q => renderThreads(q));
M.on('route', r => { if (r === 'messages') { renderThreads(); renderConvo(); } });
badge();
}
