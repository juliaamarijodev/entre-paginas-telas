const lixeiraModel = require('../models/lixeira.model');
const AppError = require('../utils/AppError');
const { validarId } = require('../validators/comum');

// DELETE /api/obras/:id  (envia para a lixeira)
async function enviar(req, res) {
  const idObra = validarId(req.params.id);

  const encontrou = await lixeiraModel.enviar(idObra);
  if (!encontrou) throw new AppError(404, 'Obra não encontrada.');

  res.status(204).end();
}

// GET /api/lixeira
async function listar(req, res) {
  res.json(await lixeiraModel.listar());
}

// PUT /api/lixeira/:id/restaurar
async function restaurar(req, res) {
  const idObra = validarId(req.params.id);

  const encontrou = await lixeiraModel.restaurar(idObra);
  if (!encontrou) throw new AppError(404, 'Essa obra não está na lixeira.');

  res.status(204).end();
}

// DELETE /api/lixeira/:id
async function excluirDefinitivamente(req, res) {
  const idObra = validarId(req.params.id);

  const encontrou = await lixeiraModel.excluirDefinitivamente(idObra);
  if (!encontrou) throw new AppError(404, 'Essa obra não está na lixeira.');

  res.status(204).end();
}

module.exports = { enviar, listar, restaurar, excluirDefinitivamente };