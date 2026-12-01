const express = require('express');
const path = require('path');

const { rotaNaoEncontrada, tratarErros } = require('./middlewares/erros');
// TODO: importar aqui os arquivos de rotas conforme forem criados, ex.:

 const generosRoutes = require('./routes/generos.routes');
 const obrasRoutes = require('./routes/obras.routes');

const app = express();

app.use(express.json());

// O Front-End (HTML/CSS/JS) fica na pasta public e é servido pelo próprio
// Express, então Front e API ficam no mesmo endereço e não há problema de CORS.
app.use(express.static(path.join(__dirname, '..', 'public')));

//TODO: registrar as rotas aqui, ex.:

app.use('/api/generos', generosRoutes);
app.use('/api/obras', obrasRoutes);
app.use('/api', rotaNaoEncontrada);
app.use(tratarErros);



module.exports = app;

