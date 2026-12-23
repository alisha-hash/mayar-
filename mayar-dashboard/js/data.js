/* Shared sample data and helpers for every page. All figures are made up for the demo. */
window.M = window.M || {};
{
const M = window.M;

M.today = new Date();
M.today.setHours(0, 0, 0, 0);
M.dayAt = off => { const d = new Date(M.today); d.setDate(d.getDate() + off); return d; };
M.fmt = n => Math.round(n).toLocaleString('en-US');
M.money = n => '$ ' + M.fmt(n);
M.esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
M.$ = id => document.getElementById(id);
M.svgNS = 'http://www.w3.org/2000/svg';
M.store = {
  get(k, d) { try { const v = localStorage.getItem('mayar.' + k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('mayar.' + k, JSON.stringify(v)); } catch { /* storage unavailable */ } }
};

M.icons = {
  up: '<svg viewBox="0 0 24 24"><path d="m3 17 6-6 4 4 8-8M15 7h6v6"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="m3 7 6 6 4-4 8 8M15 17h6v-6"/></svg>',
  pin: '<svg viewBox="0 0 24 24"><path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/></svg>',
  clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  bag: '<svg viewBox="0 0 24 24"><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
  star: '<svg viewBox="0 0 24 24"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/></svg>',
  check: '<svg viewBox="0 0 24 24"><path d="m5 12 5 5 9-10"/></svg>',
  video: '<svg viewBox="0 0 24 24"><rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3"/></svg>',
  spark: '<svg viewBox="0 0 24 24"><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/></svg>',
  send: '<svg viewBox="0 0 24 24"><path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/></svg>'
};

/* Jobs Mayar has found for the user */
M.jobs = [
  { id: 'J101', title: 'Senior Product Designer', company: 'Figma', color: '#1e1e1e', location: 'San Francisco, CA', mode: 'Hybrid', type: 'Full-time', min: 140000, max: 175000, match: 96, posted: 1,
    skills: ['Figma', 'Design systems', 'Prototyping', 'User research'],
    why: ['Your portfolio shows 4 years of design-system work', 'Salary is above your $120k target', 'Hiring manager viewed your profile last week'],
    desc: 'Shape the editor experience used by millions of designers. You will own end-to-end flows, partner closely with engineering and contribute to our internal design system.' },
  { id: 'J102', title: 'Frontend Engineer', company: 'Stripe', color: '#635bff', location: 'Remote (US)', mode: 'Remote', type: 'Full-time', min: 135000, max: 160000, match: 91, posted: 2,
    skills: ['React', 'TypeScript', 'Accessibility', 'CSS'],
    why: ['React and TypeScript match your last two roles', 'Fully remote, as you prefer', 'Team uses the same stack as your side projects'],
    desc: 'Build the dashboards businesses use to run their payments. Strong focus on performance, accessibility and clear interfaces.' },
  { id: 'J103', title: 'UX Researcher', company: 'Airbnb', color: '#ff5a5f', location: 'Seattle, WA', mode: 'Hybrid', type: 'Full-time', min: 110000, max: 130000, match: 88, posted: 3,
    skills: ['Interviews', 'Usability testing', 'Survey design', 'Synthesis'],
    why: ['You ran 30+ usability studies at your last job', 'Role mentions travel products, which you listed as an interest'],
    desc: 'Lead research that informs how guests discover and book stays, from early concepts to live experiments.' },
  { id: 'J104', title: 'Data Analyst', company: 'Spotify', color: '#1db954', location: 'New York, NY', mode: 'On-site', type: 'Full-time', min: 90000, max: 105000, match: 79, posted: 1,
    skills: ['SQL', 'Python', 'Dashboards', 'A/B testing'],
    why: ['SQL and dashboarding are in your top skills', 'Entry point into the music team you follow'],
    desc: 'Turn listening data into insights that guide product decisions for the podcast team.' },
  { id: 'J105', title: 'Product Manager, Growth', company: 'Notion', color: '#55534e', location: 'Remote (Global)', mode: 'Remote', type: 'Full-time', min: 150000, max: 180000, match: 84, posted: 5,
    skills: ['Experimentation', 'Roadmapping', 'Analytics', 'Onboarding'],
    why: ['Growth experiments are a highlight on your CV', 'Remote-first company'],
    desc: 'Own the activation funnel and run experiments that help new teams get value on day one.' },
  { id: 'J106', title: 'Backend Developer', company: 'Shopify', color: '#5e8e3e', location: 'Toronto, ON', mode: 'Remote', type: 'Contract', min: 120000, max: 145000, match: 82, posted: 4,
    skills: ['Ruby', 'APIs', 'PostgreSQL', 'GraphQL'],
    why: ['API design experience lines up with the role', 'Contract length suits your availability'],
    desc: 'Design and ship APIs that power checkout for millions of merchants.' },
  { id: 'J107', title: 'Brand Designer', company: 'Duolingo', color: '#58cc02', location: 'Pittsburgh, PA', mode: 'On-site', type: 'Full-time', min: 95000, max: 118000, match: 77, posted: 6,
    skills: ['Illustration', 'Motion', 'Brand systems', 'Campaigns'],
    why: ['Illustration samples in your portfolio fit their style'],
    desc: 'Create playful campaigns and keep a much-loved brand fresh across every channel.' },
  { id: 'J108', title: 'Design Engineer', company: 'Vercel', color: '#000000', location: 'Remote (Global)', mode: 'Remote', type: 'Full-time', min: 145000, max: 170000, match: 93, posted: 0,
    skills: ['React', 'Animation', 'Design systems', 'Next.js'],
    why: ['Rare mix of design and code that matches your profile', 'Posted today: early applicants get 3x more replies'],
    desc: 'Sit between design and engineering to craft polished, fast interfaces and the components behind them.' },
  { id: 'J109', title: 'Customer Success Lead', company: 'Slack', color: '#4a154b', location: 'Denver, CO', mode: 'Hybrid', type: 'Full-time', min: 85000, max: 100000, match: 71, posted: 8,
    skills: ['Account management', 'Onboarding', 'Communication'],
    why: ['Client-facing experience from your agency years'],
    desc: 'Guide enterprise customers through rollout and grow adoption across their teams.' },
  { id: 'J110', title: 'Content Designer', company: 'Canva', color: '#00c4cc', location: 'Remote (APAC)', mode: 'Remote', type: 'Part-time', min: 70000, max: 85000, match: 74, posted: 2,
    skills: ['UX writing', 'Content strategy', 'Localization'],
    why: ['Writing samples flagged as strong by Mayar', 'Part-time option you asked for'],
    desc: 'Write the words that help people design anything, in more than 100 languages.' }
];
M.jobById = id => M.jobs.find(j => j.id === id);

/* Applications Mayar has sent (status: Applied, Interview, Offer, Rejected) */
const seedApps = [
  { id: 'A4518203', title: 'Product Designer', company: 'Figma', color: '#1e1e1e', salary: 128000, status: 'Interview', day: -1 },
  { id: 'A4518177', title: 'Frontend Engineer', company: 'Stripe', color: '#635bff', salary: 145000, status: 'Offer', day: -2 },
  { id: 'A4517962', title: 'Data Analyst', company: 'Spotify', color: '#1db954', salary: 96500, status: 'Applied', day: -2 },
  { id: 'A4517840', title: 'UX Researcher', company: 'Airbnb', color: '#ff5a5f', salary: 112000, status: 'Applied', day: -3 },
  { id: 'A4517611', title: 'Marketing Manager', company: 'Notion', color: '#55534e', salary: 104000, status: 'Rejected', day: -4 },
  { id: 'A4517420', title: 'Backend Developer', company: 'Shopify', color: '#5e8e3e', salary: 138000, status: 'Interview', day: -5 },
  { id: 'A4517203', title: 'Customer Success Lead', company: 'Slack', color: '#4a154b', salary: 88000, status: 'Applied', day: -6 },
  { id: 'A4516988', title: 'Product Analyst', company: 'Dropbox', color: '#0061fe', salary: 99000, status: 'Applied', day: -7 },
  { id: 'A4516731', title: 'iOS Engineer', company: 'Revolut', color: '#191c1f', salary: 132000, status: 'Rejected', day: -8 },
  { id: 'A4516502', title: 'Design Lead', company: 'Linear', color: '#5e6ad2', salary: 165000, status: 'Interview', day: -9 },
  { id: 'A4516230', title: 'Growth Marketer', company: 'Miro', color: '#ffd02f', salary: 92000, status: 'Applied', day: -11 }
];
M.apps = M.store.get('apps', null) || seedApps.map(a => ({ ...a }));
M.saveApps = () => { M.store.set('apps', M.apps); M.emit('apps'); };
M.applyTo = job => {
  if (M.apps.some(a => a.jobId === job.id)) return false;
  M.apps.unshift({ id: 'A' + (4518300 + Math.floor(Math.random() * 600)), jobId: job.id, title: job.title, company: job.company, color: job.color, salary: Math.round((job.min + job.max) / 2), status: 'Applied', day: 0 });
  M.saveApps();
  return true;
};
M.hasApplied = id => M.apps.some(a => a.jobId === id);

/* Interviews, placed relative to today */
M.interviews = [
  { off: -2, time: '4:00 PM', company: 'Airbnb', color: '#ff5a5f', role: 'UX Researcher', kind: 'Recruiter screen', mode: 'Phone', len: 30 },
  { off: 0, time: '2:00 PM', company: 'Figma', color: '#1e1e1e', role: 'Product Designer', kind: 'Portfolio review', mode: 'Video call', len: 60 },
  { off: 1, time: '11:00 AM', company: 'Stripe', color: '#635bff', role: 'Frontend Engineer', kind: 'Offer call', mode: 'Video call', len: 30 },
  { off: 3, time: '10:30 AM', company: 'Shopify', color: '#5e8e3e', role: 'Backend Developer', kind: 'Technical round', mode: 'Video call', len: 90 },
  { off: 6, time: '1:00 PM', company: 'Spotify', color: '#1db954', role: 'Data Analyst', kind: 'Case study', mode: 'On-site', len: 120 },
  { off: 9, time: '3:30 PM', company: 'Linear', color: '#5e6ad2', role: 'Design Lead', kind: 'Team chat', mode: 'Video call', len: 45 },
  { off: 14, time: '9:00 AM', company: 'Vercel', color: '#000000', role: 'Design Engineer', kind: 'Intro call', mode: 'Phone', len: 30 }
];
M.prep = {
  'Portfolio review': ['Pick 2 case studies with clear outcomes', 'Prepare a 5-minute story for each', 'Have numbers ready: impact, scale, timelines', 'Questions about the design team structure'],
  'Offer call': ['Know your walk-away number', 'List questions on equity and benefits', 'Ask about start date flexibility'],
  'Technical round': ['Review REST vs GraphQL trade-offs', 'Practice one system design problem', 'Re-read their engineering blog'],
  'Case study': ['Refresh A/B testing statistics', 'Practise structuring a vague question', 'Bring a notebook for the whiteboard'],
  'Recruiter screen': ['30-second intro', 'Salary expectations', 'Why this company'],
  'Team chat': ['Questions about team rituals', 'How design and engineering collaborate'],
  'Intro call': ['Why Vercel', 'Your favourite thing you built recently']
};

/* Tiny event bus so pages stay in sync */
const subs = {};
M.on = (ev, fn) => (subs[ev] = subs[ev] || []).push(fn);
M.emit = (ev, data) => (subs[ev] || []).forEach(fn => fn(data));

/* Seeded random for stable chart data */
M.rand = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };

M.countUp = (el, to, suffix = '') => {
  const start = performance.now(), dur = 700;
  const step = t => {
    const p = Math.min(1, (t - start) / dur), e = 1 - (1 - p) ** 3;
    el.textContent = M.fmt(to * e) + suffix;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
};
M.thumb = (company, color, cls = '') => `<div class="thumb ${cls}" style="background:${color}">${M.esc(company.slice(0, 2))}</div>`;
}
