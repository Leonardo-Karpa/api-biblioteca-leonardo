const API = '';

function toast(mensagem, tipo = 'sucesso') {
  const el = document.getElementById('toast');
  el.textContent = mensagem;
  el.className = `show ${tipo}`;
  clearTimeout(el._timer);
  el._timer = setTimeout(() => { el.className = ''; }, 3000);
}

function trocarAba(nome, btn) {
  document.querySelectorAll('.secao').forEach(s => s.classList.remove('ativa'));
  document.querySelectorAll('nav button').forEach(b => b.classList.remove('ativo'));
  document.getElementById(nome).classList.add('ativa');
  btn.classList.add('ativo');
  if (nome === 'livros') carregarLivros();
  if (nome === 'emprestimos') { carregarEmprestimos(); carregarLivrosNoSelect(); }
}

// ── LIVROS ──────────────────────────────────

async function carregarLivros() {
  try {
    const res = await fetch(`${API}/livros`);
    const livros = await res.json();
    const tbody = document.getElementById('tabela-livros');
    if (livros.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="vazio">Nenhum livro cadastrado.</td></tr>';
      return;
    }
    tbody.innerHTML = livros.map(l => `
      <tr>
        <td>${l.id}</td>
        <td>${l.titulo}</td>
        <td>${l.autor}</td>
        <td>${l.ano}</td>
        <td><span class="badge ${l.disponivel ? 'badge-sim' : 'badge-nao'}">${l.disponivel ? 'Sim' : 'Não'}</span></td>
        <td class="acoes">
          <button class="btn btn-edit" onclick="editarLivro(${l.id})">Editar</button>
          <button class="btn btn-danger" onclick="deletarLivro(${l.id})">Remover</button>
        </td>
      </tr>
    `).join('');
  } catch (err) {
    toast('Erro ao carregar livros.', 'erro');
  }
}

async function salvarLivro() {
  const id     = document.getElementById('livro-id').value;
  const titulo = document.getElementById('livro-titulo').value.trim();
  const autor  = document.getElementById('livro-autor').value.trim();
  const ano    = document.getElementById('livro-ano').value;

  if (!titulo || !autor || !ano) {
    toast('Preencha todos os campos obrigatórios.', 'erro');
    return;
  }

  const url    = id ? `${API}/livros/${id}` : `${API}/livros`;
  const method = id ? 'PUT' : 'POST';

  try {
    const res   = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ titulo, autor, ano })
    });
    const dados = await res.json();
    if (!res.ok) { toast(dados.erro || 'Erro ao salvar.', 'erro'); return; }
    toast(id ? 'Livro atualizado!' : 'Livro cadastrado!');
    cancelarEdicaoLivro();
    carregarLivros();
  } catch (err) {
    toast('Erro de conexão.', 'erro');
  }
}

async function editarLivro(id) {
  try {
    const res   = await fetch(`${API}/livros/${id}`);
    const livro = await res.json();
    document.getElementById('livro-id').value     = livro.id;
    document.getElementById('livro-titulo').value = livro.titulo;
    document.getElementById('livro-autor').value  = livro.autor;
    document.getElementById('livro-ano').value    = livro.ano;
    document.getElementById('form-livro-titulo').textContent = `Editando livro #${livro.id}`;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  } catch (err) {
    toast('Erro ao carregar livro.', 'erro');
  }
}

function cancelarEdicaoLivro() {
  document.getElementById('livro-id').value     = '';
  document.getElementById('livro-titulo').value = '';
  document.getElementById('livro-autor').value  = '';
  document.getElementById('livro-ano').value    = '';
  document.getElementById('form-livro-titulo').textContent = 'Cadastrar novo livro';
}

async function deletarLivro(id) {
  if (!confirm(`Deseja remover o livro #${id}?`)) return;
  try {
    const res   = await fetch(`${API}/livros/${id}`, { method: 'DELETE' });
    const dados = await res.json();
    if (!res.ok) { toast(dados.erro || 'Erro ao remover.', 'erro'); return; }
    toast('Livro removido!');
    carregarLivros();
  } catch (err) {
    toast('Erro de conexão.', 'erro');
  }
}

// ── EMPRÉSTIMOS ─────────────────────────────

async function carregarLivrosNoSelect() {
  try {
    const res    = await fetch(`${API}/livros`);
    const livros = await res.json();
    const select = document.getElementById('emp-livroId');
    const disponiveis = livros.filter(l => l.disponivel);
    select.innerHTML = '<option value="">Selecione um livro *</option>' +
      disponiveis.map(l => `<option value="${l.id}">${l.titulo} — ${l.autor}</option>`).join('');
  } catch (err) {
    console.error('Erro ao carregar livros no select.');
  }
}

async function carregarEmprestimos() {
  try {
    const [resEmp, resLiv] = await Promise.all([
      fetch(`${API}/emprestimos`),
      fetch(`${API}/livros`)
    ]);
    const emprestimos = await resEmp.json();
    const livros      = await resLiv.json();
    const tbody = document.getElementById('tabela-emprestimos');
    if (emprestimos.length === 0) {
      tbody.innerHTML = '<tr><td colspan="6" class="vazio">Nenhum empréstimo registrado.</td></tr>';
      return;
    }
    tbody.innerHTML = emprestimos.map(e => {
      const livro = livros.find(l => l.id === e.livroId);
      return `
        <tr>
          <td>${e.id}</td>
          <td>${livro ? livro.titulo : `ID ${e.livroId}`}</td>
          <td>${e.aluno}</td>
          <td>${e.dataEmprestimo}</td>
          <td><span class="badge ${e.devolvido ? 'badge-sim' : 'badge-nao'}">${e.devolvido ? 'Sim' : 'Não'}</span></td>
          <td class="acoes">
            ${!e.devolvido ? `<button class="btn btn-success" onclick="marcarDevolvido(${e.id})">Devolver</button>` : ''}
            <button class="btn btn-danger" onclick="deletarEmprestimo(${e.id})">Remover</button>
          </td>
        </tr>
      `;
    }).join('');
  } catch (err) {
    toast('Erro ao carregar empréstimos.', 'erro');
  }
}

async function criarEmprestimo() {
  const livroId = document.getElementById('emp-livroId').value;
  const aluno   = document.getElementById('emp-aluno').value.trim();
  const dataEmprestimo = document.getElementById('emp-data').value;

  if (!livroId || !aluno || !dataEmprestimo) {
    toast('Preencha todos os campos obrigatórios.', 'erro');
    return;
  }

  try {
    const res = await fetch(`${API}/emprestimos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ livroId: parseInt(livroId), aluno, dataEmprestimo })
    });
    const dados = await res.json();
    if (!res.ok) { toast(dados.erro || 'Erro ao registrar.', 'erro'); return; }
    toast('Empréstimo registrado!');
    document.getElementById('emp-livroId').value = '';
    document.getElementById('emp-aluno').value   = '';
    document.getElementById('emp-data').value    = '';
    carregarEmprestimos();
    carregarLivrosNoSelect();
  } catch (err) {
    toast('Erro de conexão.', 'erro');
  }
}

async function marcarDevolvido(id) {
  try {
    const res = await fetch(`${API}/emprestimos/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ devolvido: true })
    });
    const dados = await res.json();
    if (!res.ok) { toast(dados.erro || 'Erro ao atualizar.', 'erro'); return; }
    toast('Devolução registrada!');
    carregarEmprestimos();
    carregarLivrosNoSelect();
  } catch (err) {
    toast('Erro de conexão.', 'erro');
  }
}

async function deletarEmprestimo(id) {
  if (!confirm(`Deseja remover o empréstimo #${id}?`)) return;
  try {
    const res   = await fetch(`${API}/emprestimos/${id}`, { method: 'DELETE' });
    const dados = await res.json();
    if (!res.ok) { toast(dados.erro || 'Erro ao remover.', 'erro'); return; }
    toast('Empréstimo removido!');
    carregarEmprestimos();
  } catch (err) {
    toast('Erro de conexão.', 'erro');
  }
}

// ── Inicialização ────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  const hoje = new Date().toISOString().split('T')[0];
  document.getElementById('emp-data').value = hoje;
  carregarLivros();
});
