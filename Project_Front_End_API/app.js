const grid = document.getElementById('grid');
const errorBox = document.getElementById('error');
const q = document.getElementById('q');
const statusSel = document.getElementById('status');
const applyBtn = document.getElementById('apply');
const prevBtn = document.getElementById('prev');
const nextBtn = document.getElementById('next');
const pageInfo = document.getElementById('pageInfo');

let state = {
  page: 1,
  pages: 1,
  q: '',
  status: ''
};

function showError(msg) {
  errorBox.textContent = msg;
  errorBox.classList.remove('hide');
}

function clearError() {
  errorBox.textContent = '';
  errorBox.classList.add('hide');
}

function renderSkeleton(count = 6) {
  grid.innerHTML = '';
  for (let i = 0; i < count; i++) {
    const card = document.createElement('article');
    card.className = 'card';

    const ph1 = document.createElement('div');
    ph1.className = 'thumb';
    ph1.style.background = '#1c213a';

    const body = document.createElement('div');
    body.className = 'body';

    const l1 = document.createElement('div'); l1.className = 'meta'; l1.style.background = '#2a314d'; l1.style.height = '14px';
    const l2 = document.createElement('div'); l2.className = 'meta'; l2.style.background = '#2a314d'; l2.style.height = '14px'; l2.style.width = '60%';

    body.appendChild(l1);
    body.appendChild(l2);

    card.appendChild(ph1);
    card.appendChild(body);
    grid.appendChild(card);
  }
}

function createCard(char) {
  const card = document.createElement('article');
  card.className = 'card';

  const thumb = document.createElement('div');
  thumb.className = 'thumb';

  const img = document.createElement('img');
  img.src = char.image;
  img.alt = `Imagem de ${char.name}`;

  thumb.appendChild(img);

  const body = document.createElement('div');
  body.className = 'body';

  const name = document.createElement('div');
  name.className = 'name';
  name.textContent = char.name;

  const meta = document.createElement('div');
  meta.className = 'meta';
  meta.textContent = `${char.species} • ${char.gender} • ${char.status}`;

  body.appendChild(name);
  body.appendChild(meta);

  card.appendChild(thumb);
  card.appendChild(body);

  return card;
}

async function fetchCharacters({ page = 1, q = '', status = '' } = {}) {
  const params = new URLSearchParams();
  params.set('page', String(page));
  if (q) params.set('name', q);
  if (status) params.set('status', status);

  const url = `https://rickandmortyapi.com/api/character/?${params.toString()}`;

  clearError();
  renderSkeleton();

  try {
    const res = await fetch(url);

    if (!res.ok) {
      if (res.status === 404) {
        grid.innerHTML = '';
        showError('Nenhum personagem encontrado.');
        state.page = 1;
        state.pages = 1;
        updatePagination();
        return;
      }
      throw new Error(`Erro HTTP ${res.status}`);
    }

    const data = await res.json();
    const { info, results } = data;

    grid.innerHTML = '';
    results.forEach(c => grid.appendChild(createCard(c)));

    state.pages = info.pages;
    state.page = page;
    updatePagination();

  } catch (err) {
    grid.innerHTML = '';
    showError(err.message);
  }
}

function updatePagination() {
  pageInfo.textContent = `Página ${state.page} de ${state.pages}`;
  prevBtn.disabled = state.page <= 1;
  nextBtn.disabled = state.page >= state.pages;
}

function applyFilters() {
  state.q = q.value.trim();
  state.status = statusSel.value;
  fetchCharacters({ page: 1, q: state.q, status: state.status });
}

q.addEventListener('input', () => applyFilters());
statusSel.addEventListener('change', () => applyFilters());
applyBtn.addEventListener('click', () => applyFilters());

prevBtn.addEventListener('click', () => {
  if (state.page > 1) fetchCharacters({ page: state.page - 1, q: state.q, status: state.status });
});
nextBtn.addEventListener('click', () => {
  if (state.page < state.pages) fetchCharacters({ page: state.page + 1, q: state.q, status: state.status });
});

// Inicialização
fetchCharacters({ page: 1 });
