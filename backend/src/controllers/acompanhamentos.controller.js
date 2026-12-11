const { z } = require('zod');
const acompanhamentosModel = require('../models/acompanhamentos.model');
const obrasModel = require('../models/obras.model');
const AppError = require('../utils/AppError');
const { STATUS } = require('../utils/status');
const { validarId } = require('../validators/comum');
const { inteiroOpcional, validar } = require('../validators/campos');

// Vazio vira null
const vazioParaNulo = (v) => (typeof v === 'string' ? v.trim() || null : v ?? null);

const dataOpcional = z.preprocess(
  vazioParaNulo,
  z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de início inválida.')
    .refine((texto) => new Date(`${texto}T00:00:00Z`).toISOString().slice(0, 10) === texto, {
      message: 'Data de início inválida.',
    })
    .nullable()
);

const schemaAcompanhamento = z
  .object({
    status: z.enum(STATUS, { message: 'Escolha um status válido.' }),
    data_inicio: dataOpcional,
    progresso_atual: inteiroOpcional(0, 100000, 'O progresso atual'),
    progresso_total: inteiroOpcional(0, 100000, 'O progresso total'),
    unidade_progresso: z.preprocess(
      vazioParaNulo,
      z.enum(['pagina', 'episodio', 'minuto'], { message: 'Escolha uma unidade válida.' }).nullable()
    ),
  })
  .refine(
    (d) => d.progresso_atual === null || d.progresso_total === null || d.progresso_atual <= d.progresso_total,
    { message: 'O progresso atual não pode ser maior que o total.', path: ['progresso_atual'] }
  );

const schemaFavorito = z.object({
  favorito: z.boolean({ message: 'Informe "favorito" como true ou false.' }),
});

// PUT /api/obras/:id/acompanhamento
async function atualizar(req, res) {
  const idObra = validarId(req.params.id);
  const dados = validar(schemaAcompanhamento, req.body);

  const encontrou = await acompanhamentosModel.atualizar(idObra, dados);
  if (!encontrou) throw new AppError(404, 'Obra não encontrada.');

  // Devolve a obra completa, já com as datas calculadas
  res.json(await obrasModel.buscarPorId(idObra));
}

// PUT /api/obras/:id/favorito
async function definirFavorito(req, res) {
  const idObra = validarId(req.params.id);
  const { favorito } = validar(schemaFavorito, req.body);

  const encontrou = await acompanhamentosModel.definirFavorito(idObra, favorito);
  if (!encontrou) throw new AppError(404, 'Obra não encontrada.');

  res.json({ id_obra: idObra, favorito: favorito ? 1 : 0 });
}

module.exports = { atualizar, definirFavorito };