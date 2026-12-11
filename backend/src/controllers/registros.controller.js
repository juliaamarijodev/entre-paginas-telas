const { z } = require('zod');
const registrosModel = require('../models/registros.model');
const obrasModel = require('../models/obras.model');
const AppError = require('../utils/AppError');
const { validarId } = require('../validators/comum');
const { textoOpcional, validar } = require('../validators/campos');

const schemaRegistro = z
  .object({
    tipo_registro: z.enum(['anotacao', 'reflexao', 'frase'], {
      message: 'Escolha o tipo de registro: anotação, reflexão ou frase.',
    }),
    conteudo: z
      .string({ message: 'Escreva o texto do registro.' })
      .trim()
      .min(1, 'Escreva o texto do registro.')
      .max(5000, 'O texto pode ter no máximo 5000 caracteres.'),
    referencia: textoOpcional(150),
  })
  // RN12: frase exige referência; anotação e reflexão não
  .refine((d) => d.tipo_registro !== 'frase' || d.referencia, {
    message: 'Informe a referência da frase (página, capítulo, episódio ou momento).',
    path: ['referencia'],
  });

// GET /api/obras/:id/registros
async function listarPorObra(req, res) {
  const idObra = validarId(req.params.id);
  if (!(await obrasModel.buscarPorId(idObra))) throw new AppError(404, 'Obra não encontrada.');

  res.json(await registrosModel.listarPorObra(idObra));
}

// POST /api/obras/:id/registros
async function criar(req, res) {
  const idObra = validarId(req.params.id);
  const dados = validar(schemaRegistro, req.body);

  const registro = await registrosModel.criar(idObra, dados);
  if (!registro) throw new AppError(404, 'Obra não encontrada.');

  res.status(201).json(registro);
}

// PUT /api/registros/:id
async function atualizar(req, res) {
  const idRegistro = validarId(req.params.id);
  const dados = validar(schemaRegistro, req.body);

  const registro = await registrosModel.atualizar(idRegistro, dados);
  if (!registro) throw new AppError(404, 'Registro não encontrado.');

  res.json(registro);
}

// DELETE /api/registros/:id
async function excluir(req, res) {
  const idRegistro = validarId(req.params.id);

  const encontrou = await registrosModel.excluir(idRegistro);
  if (!encontrou) throw new AppError(404, 'Registro não encontrado.');

  res.status(204).end();
}

module.exports = { listarPorObra, criar, atualizar, excluir };