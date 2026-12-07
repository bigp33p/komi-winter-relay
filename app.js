const STORAGE_KEY = 'komi_winter_relay_v1';

const INITIAL_DATA = [
  { id: 'syktyvkar', name: 'г. Сыктывкар', status: 'done', rounds: 3, totalRounds: 3, score: 86, link: 'https://vk.com/pervye_komi' },
  { id: 'usinsk', name: 'г. Усинск', status: 'active', rounds: 2, totalRounds: 3, score: 58, link: 'https://vk.com/pervye_usinsk' },
  { id: 'ukhta', name: 'г. Ухта', status: 'done', rounds: 3, totalRounds: 3, score: 84, link: 'https://vk.com/pervye_ukhta' },
  { id: 'vorkuta', name: 'г. Воркута', status: 'done', rounds: 3, totalRounds: 3, score: 81, link: 'https://vk.com/pervye_vorkuta' },
  { id: 'pechora', name: 'МР «Печора»', status: 'active', rounds: 2, totalRounds: 3, score: 54, link: '' },
  { id: 'inta', name: 'г. Инта', status: 'done', rounds: 3, totalRounds: 3, score: 78, link: 'https://vk.com/pervye_inta' },
  { id: 'sosnogorsk', name: 'МР «Сосногорск»', status: 'done', rounds: 3, totalRounds: 3, score: 76, link: 'https://vk.com/pervye_sosnogorsk' },
  { id: 'syktyvdinsky', name: 'Сыктывдинский р-н', status: 'wait', rounds: 2, totalRounds: 3, score: 51, link: '' },
  { id: 'knyazhpogost', name: 'Княжпогостский р-н', status: 'wait', rounds: 2, totalRounds: 3, score: 49, link: '' },
  { id: 'vuktyl', name: 'г. Вуктыл', status: 'active', rounds: 2, totalRounds: 3, score: 55, link: '' }
];

const STATUS_META = {
  done: { label: 'Выполнено', cls: 'status-done' },
  active: { label: 'В работе', cls: 'status-active' },
  wait: { label: 'Ожидает хода', cls: 'status-wait' }
};

let rows = loadData();
let activeFilter = 'all';
let searchQuery = '';

const tbody = document.getElementById('rating-tbody');
const dialog = document.getElementById('score-dialog');
const scoreForm = document.getElementById('score-form');
const citySelect = document.getElementById('dialog-city');
const statusSelect = document.getElementById('dialog-status');
const linkInput = document.getElementById('dialog-link');

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore storage errors
  }
  return structuredClone(INITIAL_DATA);
}

function saveData() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(rows));
  } catch {
    // ignore storage errors
  }
}

function renderStats() {
  const doneCount = rows.filter(r => r.status === 'done').length;
  const activeCount = rows.filter(r => r.status === 'active').length;
  const total = rows.length;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;

  document.getElementById('stat-done').textContent = String(doneCount);
  document.getElementById('stat-active').textContent = String(activeCount);
  document.getElementById('stat-total').textContent = String(total);
  document.getElementById('progress-percent').textContent = `${pct}%`;
  document.getElementById('progress-fill').style.width = `${pct}%`;
  document.getElementById('progress-bar-wrap').setAttribute('aria-valuenow', String(pct));

  const currentActive = rows.find(r => r.status === 'active');
  document.getElementById('current-holder').textContent = currentActive ? currentActive.name : 'Все завершили!';
}

function renderTable() {
  const filtered = rows
    .filter(r => activeFilter === 'all' || r.status === activeFilter)
    .filter(r => r.name.toLowerCase().includes(searchQuery.trim().toLowerCase()))
    .sort((a, b) => b.score - a.score);

  tbody.innerHTML = '';

  if (filtered.length === 0) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 6;
    td.textContent = 'Муниципалитеты по фильтру не найдены.';
    td.style.color = '#5a6070';
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  for (const item of filtered) {
    const tr = document.createElement('tr');

    const th = document.createElement('th');
    th.scope = 'row';
    th.textContent = item.name;

    const tdStatus = document.createElement('td');
    const badge = document.createElement('span');
    const meta = STATUS_META[item.status] || STATUS_META.wait;
    badge.className = `status-badge ${meta.cls}`;
    badge.textContent = meta.label;
    tdStatus.appendChild(badge);

    const tdRounds = document.createElement('td');
    tdRounds.textContent = `${item.rounds} / ${item.totalRounds}`;

    const tdLink = document.createElement('td');
    if (item.link) {
      const a = document.createElement('a');
      a.href = item.link;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      a.className = 'report-link';
      a.textContent = 'Пост ВК ↗';
      tdLink.appendChild(a);
    } else {
      tdLink.textContent = '—';
      tdLink.style.color = '#8a90a0';
    }

    const tdScore = document.createElement('td');
    const scoreSpan = document.createElement('span');
    scoreSpan.className = 'score-val';
    scoreSpan.textContent = String(item.score);
    tdScore.appendChild(scoreSpan);

    const tdAction = document.createElement('td');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn-ghost btn-sm';
    btn.textContent = 'Оценить';
    btn.addEventListener('click', () => openScoreDialog(item.id));
    tdAction.appendChild(btn);

    tr.append(th, tdStatus, tdRounds, tdLink, tdScore, tdAction);
    tbody.appendChild(tr);
  }
}

function populateCitySelect() {
  citySelect.innerHTML = '';
  for (const item of rows) {
    const opt = document.createElement('option');
    opt.value = item.id;
    opt.textContent = item.name;
    citySelect.appendChild(opt);
  }
}

function openScoreDialog(cityId) {
  populateCitySelect();
  const target = rows.find(r => r.id === cityId) || rows[0];
  citySelect.value = target.id;
  statusSelect.value = target.status;
  linkInput.value = target.link || '';
  dialog.showModal();
}

// Filters & Search
document.querySelectorAll('.pill').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.pill').forEach(p => p.classList.remove('is-selected'));
    btn.classList.add('is-selected');
    activeFilter = btn.dataset.filter;
    renderTable();
  });
});

document.getElementById('search-input').addEventListener('input', (e) => {
  searchQuery = e.target.value;
  renderTable();
});

document.getElementById('open-add-btn').addEventListener('click', () => openScoreDialog(rows[1]?.id));

document.getElementById('dialog-cancel-btn').addEventListener('click', () => {
  dialog.close('cancel');
});

document.getElementById('reset-demo-btn').addEventListener('click', () => {
  rows = structuredClone(INITIAL_DATA);
  saveData();
  renderStats();
  renderTable();
});

// Dialog close cleanup (modern-web-guidance: dialog)
dialog.addEventListener('close', () => {
  dialog.returnValue = '';
});

// Fallback for closedby="any" where not supported natively
if (!('closedBy' in HTMLDialogElement.prototype)) {
  const outside = (e, dlg) => {
    const r = dlg.getBoundingClientRect();
    return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
  };
  let pressedOutside = false;
  dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e, dialog); });
  dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e, dialog)) dialog.close('cancel'); });
}

scoreForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const id = citySelect.value;
  const target = rows.find(r => r.id === id);
  if (!target) return;

  const creative = Number(document.getElementById('crit-creative').value) || 0;
  const brand = Number(document.getElementById('crit-brand').value) || 0;
  const reach = Number(document.getElementById('crit-reach').value) || 0;
  const roundPoints = Math.min(30, Math.max(0, creative + brand + reach));

  target.status = statusSelect.value;
  if (target.status === 'done' && target.rounds < target.totalRounds) {
    target.rounds = target.totalRounds;
  }
  target.score = 50 + roundPoints;
  target.link = linkInput.value.trim();

  saveData();
  renderStats();
  renderTable();
  dialog.close('saved');
});

renderStats();
renderTable();
