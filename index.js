const express = require('express');
const path = require('path');

const livrosRoutes = require('./routes/livros');
const emprestimosRoutes = require('./routes/emprestimos');

const app = express();
const PORT = 3000;

// Middleware para interpretar JSON
app.use(express.json());

// Serve os arquivos estáticos da pasta public/
app.use(express.static(path.join(__dirname, 'public')));

// Rotas da API
app.use('/livros', livrosRoutes);
app.use('/emprestimos', emprestimosRoutes);

app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}`);
});