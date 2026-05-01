const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const EMPRESTIMOS_PATH = path.join(__dirname, '../data/emprestimos.json');
const LIVROS_PATH = path.join(__dirname, '../data/livros.json');

function lerEmprestimos() {
  return JSON.parse(fs.readFileSync(EMPRESTIMOS_PATH, 'utf-8'));
}

function salvarEmprestimos(emprestimos) {
  fs.writeFileSync(EMPRESTIMOS_PATH, JSON.stringify(emprestimos, null, 2));
}

function lerLivros() {
  return JSON.parse(fs.readFileSync(LIVROS_PATH, 'utf-8'));
}

function salvarLivros(livros) {
  fs.writeFileSync(LIVROS_PATH, JSON.stringify(livros, null, 2));
}

// GET /emprestimos — lista todos
router.get('/', (req, res) => {
  try {
    const emprestimos = lerEmprestimos();
    res.json(emprestimos);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao ler os empréstimos.' });
  }
});

// GET /emprestimos/:id — busca por ID
router.get('/:id', (req, res) => {
  try {
    const emprestimos = lerEmprestimos();
    const emprestimo = emprestimos.find(e => e.id === parseInt(req.params.id));
    if (!emprestimo) return res.status(404).json({ erro: 'Empréstimo não encontrado.' });
    res.json(emprestimo);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao buscar o empréstimo.' });
  }
});

// POST /emprestimos — registra novo
router.post('/', (req, res) => {
  try {
    const { livroId, aluno, dataEmprestimo } = req.body;
    if (!livroId || !aluno || !dataEmprestimo) {
      return res.status(400).json({ erro: 'Os campos livroId, aluno e dataEmprestimo são obrigatórios.' });
    }
    const livros = lerLivros();
    const livroIndex = livros.findIndex(l => l.id === parseInt(livroId));
    if (livroIndex === -1) return res.status(404).json({ erro: 'Livro não encontrado.' });
    if (!livros[livroIndex].disponivel) {
      return res.status(400).json({ erro: 'Este livro não está disponível para empréstimo.' });
    }
    const emprestimos = lerEmprestimos();
    const novoId = emprestimos.length > 0 ? Math.max(...emprestimos.map(e => e.id)) + 1 : 1;
    const novoEmprestimo = {
      id: novoId,
      livroId: parseInt(livroId),
      aluno,
      dataEmprestimo,
      devolvido: false
    };
    livros[livroIndex].disponivel = false;
    salvarLivros(livros);
    emprestimos.push(novoEmprestimo);
    salvarEmprestimos(emprestimos);
    res.status(201).json(novoEmprestimo);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao registrar o empréstimo.' });
  }
});

// PUT /emprestimos/:id — atualiza (ex: devolver)
router.put('/:id', (req, res) => {
  try {
    const emprestimos = lerEmprestimos();
    const index = emprestimos.findIndex(e => e.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ erro: 'Empréstimo não encontrado.' });
    const { devolvido } = req.body;
    if (devolvido === true && !emprestimos[index].devolvido) {
      const livros = lerLivros();
      const livroIndex = livros.findIndex(l => l.id === emprestimos[index].livroId);
      if (livroIndex !== -1) {
        livros[livroIndex].disponivel = true;
        salvarLivros(livros);
      }
    }
    emprestimos[index] = { ...emprestimos[index], devolvido: devolvido ?? emprestimos[index].devolvido };
    salvarEmprestimos(emprestimos);
    res.json(emprestimos[index]);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao atualizar o empréstimo.' });
  }
});

// DELETE /emprestimos/:id — remove
router.delete('/:id', (req, res) => {
  try {
    const emprestimos = lerEmprestimos();
    const index = emprestimos.findIndex(e => e.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ erro: 'Empréstimo não encontrado.' });
    const removido = emprestimos.splice(index, 1)[0];
    salvarEmprestimos(emprestimos);
    res.json({ mensagem: 'Empréstimo removido com sucesso.', emprestimo: removido });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao remover o empréstimo.' });
  }
});

module.exports = router;
