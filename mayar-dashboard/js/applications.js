/* Applications page: kanban board */
{
const M = window.M, $ = M.$;
const COLS = [
  { id: 'Applied', hint: 'Waiting to hear back' },
  { id: 'Interview', hint: 'In conversation' },
  { id: 'Offer', hint: 'Decision time' },
  { id: 'Rejected', hint: 'Mayar learns from these' }
];
let q = '', dragId = null;

const ago = d => d === 0 ? 'Today' : d === -1 ? 'Yesterday' : (-d) + ' days ago';

function renderSummary() {
  const total = M.apps.length;
  const count = s => M.apps.filter(a => a.status === s).length;
  const replied = total - count('Applied');
  $('appSummary').innerHTML = `
    <div class="stat dark"><h5>Total applications</h5><div class="num">${total}</div><p class="delta up">${M.icons.up}<b>${Math.round(replied / total * 100)}%</b> got a reply</p></div>
    ${COLS.map(c => {
      const n = count(c.id);
      return `<div class="stat"><h5>${c.id}</h5><div class="num">${n}</div><div class="mini"><i style="width:${total ? n / total * 100 : 0}%" class="${c.id}"></i></div></div>`;
    }).join('')}`;
}

function renderBoard() {
  const list = M.apps.filter(a => !q || `${a.title} ${a.company} ${a.id}`.toLowerCase().includes(q));
  $('board').innerHTML = COLS.map(c => {
    const items = list.filter(a => a.status === c.id);
    return `<div class="col-k" data-status="${c.id}">
      <div class="col-head"><h4>${c.id}</h4><span class="count">${items.length}</span></div>
      <p class="muted small">${c.hint}</p>
      <div class="col-body">
        ${items.map(a => `
          <article class="kcard" draggable="true" data-id="${a.id}">
            <div class="krow">${M.thumb(a.company, a.color, 'sq sm')}<div><h5>${M.esc(a.title)}</h5><p class="muted">${M.esc(a.company)}</p></div></div>
            <div class="krow between"><b>${M.money(a.salary)}</b><small class="muted">${ago(a.day)}</small></div>
            <select class="kmove" aria-label="Status for ${M.esc(a.title)} at ${M.esc(a.company)}">${COLS.map(o => `<option${o.id === a.status ? ' selected' : ''}>${o.id}</option>`).join('')}</select>
          </article>`).join('') || '<div class="drop-hint">Drop here</div>'}
      </div>
    </div>`;
  }).join('');
}

function move(id, status) {
  const a = M.apps.find(x => x.id === id);
  if (!a || a.status === status) return;
  a.status = status;
  M.saveApps();
  render();
  const msg = { Interview: 'Moved to interviews. Mayar will prep you', Offer: 'Congratulations on the offer!', Rejected: 'Marked as rejected. Mayar will tune your matches', Applied: 'Moved back to applied' }[status];
  M.toast(msg);
}

function render() { renderSummary(); renderBoard(); }

const board = $('board');
board.addEventListener('dragstart', e => {
  const c = e.target.closest('.kcard'); if (!c) return;
  dragId = c.dataset.id; c.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', dragId);
});
board.addEventListener('dragend', e => { e.target.closest('.kcard')?.classList.remove('dragging'); board.querySelectorAll('.col-k').forEach(c => c.classList.remove('over')); });
board.addEventListener('dragover', e => {
  const col = e.target.closest('.col-k'); if (!col || !dragId) return;
  e.preventDefault();
  board.querySelectorAll('.col-k').forEach(c => c.classList.toggle('over', c === col));
});
board.addEventListener('drop', e => {
  const col = e.target.closest('.col-k'); if (!col || !dragId) return;
  e.preventDefault(); move(dragId, col.dataset.status); dragId = null;
});
board.addEventListener('change', e => {
  if (e.target.matches('.kmove')) move(e.target.closest('.kcard').dataset.id, e.target.value);
});

M.on('search:applications', v => { q = v; renderBoard(); });
M.on('apps', () => { if (M.route === 'applications') render(); });
M.on('route', r => { if (r === 'applications') { q = ''; render(); } });
}
