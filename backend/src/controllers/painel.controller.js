const painelModel = require('../models/painel.model');

// GET /api/painel
async function resumo(req, res) {
  res.json(await painelModel.resumo());
}

module.exports = { resumo };