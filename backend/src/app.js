const express = require('express');
const path = require('path');

const obrasRoutes = require('./routes/obras.routes');
const registrosRoutes = require('./routes/registros.routes');
const generosRoutes = require('./routes/generos.routes');
const lixeiraRoutes = require('./routes/lixeira.routes');
const painelRoutes = require('./routes/painel.routes');
const diarioRoutes = require('./routes/diario.routes');
const { rotaNaoEncontrada, tratarErros } = require('./middlewares/erros');

const app = express();

app.use(express.json());

// O Front-End (HTML/CSS/JS) fica na pasta public e é servido pelo próprio Express
app.use(express.static(path.join(__dirname, '..', 'public')));

app.use('/api/obras', obrasRoutes);
app.use('/api/registros', registrosRoutes);
app.use('/api/generos', generosRoutes);
app.use('/api/lixeira', lixeiraRoutes);
app.use('/api/painel', painelRoutes);
app.use('/api/diario', diarioRoutes);

app.use('/api', rotaNaoEncontrada);
app.use(tratarErros);

module.exports = app;