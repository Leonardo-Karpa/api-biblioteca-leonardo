const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const DATA_PATH = path.join(__dirname, '../data/livros.json');

function lerLivros() {
  return JSON.parse(fs.readFileSync(DATA_PATH, 'utf-8'));
}

function salvarLivros(livros) {
  fs.writeFileSync(DATA_PATH, JSON.stringify(livros, null, 2));
}

// GET /livros — lista todos
router.get('/', (req, res) => {
  try {
    const livros = lerLivros();
    res.json(livros);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao ler os livros.' });
  }
});

// GET /livros/:id — busca por ID
router.get('/:id', (req, res) => {
  try {
    const livros = lerLivros();
    const livro = livros.find(l => l.id === parseInt(req.params.id));
    if (!livro) return res.status(404).json({ erro: 'Livro não encontrado.' });
    res.json(livro);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao buscar o livro.' });
  }
});

// POST /livros — cria novo
router.post('/', (req, res) => {
  try {
    const { titulo, autor, ano } = req.body;
    if (!titulo || !autor || !ano) {
      return res.status(400).json({ erro: 'Os campos titulo, autor e ano são obrigatórios.' });
    }
    const livros = lerLivros();
    const novoId = livros.length > 0 ? Math.max(...livros.map(l => l.id)) + 1 : 1;
    const novoLivro = { id: novoId, titulo, autor, ano: parseInt(ano), disponivel: true };
    livros.push(novoLivro);
    salvarLivros(livros);
    res.status(201).json(novoLivro);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao criar o livro.' });
  }
});

// PUT /livros/:id — atualiza
router.put('/:id', (req, res) => {
  try {
    const livros = lerLivros();
    const index = livros.findIndex(l => l.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ erro: 'Livro não encontrado.' });
    const { titulo, autor, ano, disponivel } = req.body;
    livros[index] = {
      ...livros[index],
      titulo: titulo ?? livros[index].titulo,
      autor: autor ?? livros[index].autor,
      ano: ano !== undefined ? parseInt(ano) : livros[index].ano,
      disponivel: disponivel !== undefined ? disponivel : livros[index].disponivel
    };
    salvarLivros(livros);
    res.json(livros[index]);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao atualizar o livro.' });
  }
});

// DELETE /livros/:id — remove
router.delete('/:id', (req, res) => {
  try {
    const livros = lerLivros();
    const index = livros.findIndex(l => l.id === parseInt(req.params.id));
    if (index === -1) return res.status(404).json({ erro: 'Livro não encontrado.' });
    const removido = livros.splice(index, 1)[0];
    salvarLivros(livros);
    res.json({ mensagem: 'Livro removido com sucesso.', livro: removido });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao remover o livro.' });
  }
});

module.exports = router;
