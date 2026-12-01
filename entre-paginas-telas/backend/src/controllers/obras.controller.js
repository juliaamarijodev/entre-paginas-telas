const obrasModel = require('../models/obras.model');  // caminho até o model

async function listar(req, res) {
  const obras = await obrasModel.listar();        // chame a função do model
  res.json(obras);
}

module.exports = { listar };