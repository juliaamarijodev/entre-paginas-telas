const { z } = require('zod');
const acompanhamentosModel = require('../models/acompanhamentos.model');
const obrasModel = require('../models/obras.model');
const AppError = require('../utils/AppError');
const { STATUS } = require('../utils/status');
const { validarId } = require('../validators/comum');

// Número inteiro opcional: vazio vira null (igual ao do controller de obras)
const inteiroOpcional = (minimo, maximo, nome) =>
  z.preprocess(
    (v) => (v === '' || v == null ? null : Number(v)),
    z.number({ message: `${nome} deve ser um número.` })
      .int(`${nome} deve ser um número inteiro.`)
      .min(minimo, `${nome} deve ser no mínimo ${minimo}.`)
      .max(maximo, `${nome} deve ser no máximo ${maximo}.`)
      .nullable()
  );

const schemaAcompanhamento = z
  .object({
    status: z.enum(STATUS, { message: 'Status inválido.' }),
    data_inicio: z.preprocess(
      (v) => (v === '' ? null : v),
      z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Data de início inválida.').nullable().optional()
    ),
    progresso_atual: inteiroOpcional(0, 100000, 'O progresso atual'),
    progresso_total: inteiroOpcional(0, 100000, 'O total'),
    unidade_progresso: z.preprocess(
      (v) => (v === '' ? null : v),
      z.enum(['pagina', 'episodio', 'minuto'], { message: 'Unidade de progresso inválida.' }).nullable().optional()
    ),
  })
  .refine(
    (d) => d.progresso_atual == null || d.progresso_total == null || d.progresso_atual <= d.progresso_total,
    { message: 'O progresso atual não pode ser maior que o total.', path: ['progresso_atual'] }
  );

const schemaFavorito = z.object({
  favorito: z.boolean({ message: 'Informe se a obra é favorita (true ou false).' }),
});

// Confere o corpo da requisição; se estiver errado, lança erro 400
function validar(schema, corpo) {
  const resultado = schema.safeParse(corpo ?? {});
  if (!resultado.success) {
    const problemas = resultado.error.issues;
    throw new AppError(
      400,
      problemas[0].message,
      problemas.map((p) => ({ campo: p.path.join('.'), mensagem: p.message }))
    );
  }
  return resultado.data;
}

async function atualizar(req, res) {
  const id = validarId(req.params.id);
  const dados = validar(schemaAcompanhamento, req.body);

  const encontrou = await acompanhamentosModel.atualizar(id, dados);
  if (!encontrou) throw new AppError(404, 'Obra não encontrada.');

  // Devolve a obra já atualizada (com as datas calculadas) para a tela redesenhar
  res.json(await obrasModel.buscarPorId(id));
}

async function definirFavorito(req, res) {
  const id = validarId(req.params.id);
  const dados = validar(schemaFavorito, req.body);

  const encontrou = await acompanhamentosModel.definirFavorito(id, dados.favorito);
  if (!encontrou) throw new AppError(404, 'Obra não encontrada.');

  res.json({ favorito: dados.favorito });
}

module.exports = { atualizar, definirFavorito };