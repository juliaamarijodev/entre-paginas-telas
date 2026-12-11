const generosModel = require('../models/generos.model');  // caminho até o model

async function listar(req, res) {
  const generos = await generosModel.listar();        // chame a função do model
  res.json(generos);
}

module.exports = { listar };