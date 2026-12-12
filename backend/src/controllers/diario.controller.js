const { z } = require('zod');
const diarioModel = require('../models/diario.model');
const { validar } = require('../validators/campos');

const schemaFiltros = z.object({
  tipo_registro: z.enum(['anotacao', 'reflexao', 'frase'], { message: 'Tipo de registro inválido.' }).optional(),
  tipo: z.enum(['livro', 'filme', 'serie'], { message: 'Tipo de obra inválido.' }).optional(),
  limite: z.coerce
    .number({ message: 'O limite deve ser um número.' })
    .int('O limite deve ser um número inteiro.')
    .min(1, 'O limite deve ser no mínimo 1.')
    .max(200, 'O limite deve ser no máximo 200.')
    .optional(),
});

// GET /api/diario?tipo_registro=&tipo=&limite=
async function listar(req, res) {
  // Campos vazios (como "Todos" no formulário) são ignorados
  const preenchidos = Object.fromEntries(
    Object.entries(req.query).filter(([, valor]) => valor !== '')
  );
  const filtros = validar(schemaFiltros, preenchidos);

  res.json(await diarioModel.listar(filtros));
}

module.exports = { listar };