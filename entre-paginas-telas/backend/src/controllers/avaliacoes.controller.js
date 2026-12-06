const { z } = require('zod');
const avaliacoesModel = require('../models/avaliacoes.model');
const obrasModel = require('../models/obras.model');
const AppError = require('../utils/AppError');
const { validarId } = require('../validators/comum');
const { textoOpcional, validar } = require('../validators/campos');

const schemaAvaliacao = z.object({
  // Aceita "8,5" ou "8.5"; vazio vira erro
  nota: z.preprocess(
    (v) => (typeof v === 'string' && v.trim() !== '' ? Number(v.replace(',', '.')) : v),
    z
      .number({ message: 'Informe a nota, de 0 a 10.' })
      .min(0, 'A nota deve ser no mínimo 0.')
      .max(10, 'A nota deve ser no máximo 10.')
      // RN10: no máximo uma casa decimal
      .refine((n) => Math.abs(n * 10 - Math.round(n * 10)) < 1e-9, {
        message: 'Use no máximo uma casa decimal (exemplo: 8,5).',
      })
  ),
  resenha_final: textoOpcional(5000),
});

// GET /api/obras/:id/avaliacao
async function buscar(req, res) {
  const idObra = validarId(req.params.id);
  if (!(await obrasModel.buscarPorId(idObra))) throw new AppError(404, 'Obra não encontrada.');

  res.json(await avaliacoesModel.buscarPorObra(idObra)); // null se não tiver
}

// PUT /api/obras/:id/avaliacao
async function salvar(req, res) {
  const idObra = validarId(req.params.id);
  const dados = validar(schemaAvaliacao, req.body);

  const avaliacao = await avaliacoesModel.salvar(idObra, dados);
  if (!avaliacao) throw new AppError(404, 'Obra não encontrada.');

  res.json(avaliacao);
}

// DELETE /api/obras/:id/avaliacao
async function excluir(req, res) {
  const idObra = validarId(req.params.id);

  const encontrou = await avaliacoesModel.excluir(idObra);
  if (!encontrou) throw new AppError(404, 'Avaliação não encontrada.');

  res.status(204).end();
}

module.exports = { buscar, salvar, excluir };