const { z } = require('zod');
const bibliotecaModel = require('../models/biblioteca.model');
const { validar } = require('../validators/campos');

const schemaFiltros = z.object({
  busca: z.string().trim().max(100, 'A busca pode ter no máximo 100 caracteres.').optional(),
  tipo: z.enum(['livro', 'filme', 'serie'], { message: 'Tipo inválido.' }).optional(),
  status: z
    .enum(['quero_consumir', 'em_andamento', 'concluido', 'pausado', 'abandonado'], {
      message: 'Status inválido.',
    })
    .optional(),
  genero: z.coerce
    .number({ message: 'Gênero inválido.' })
    .int('Gênero inválido.')
    .positive('Gênero inválido.')
    .optional(),
  favorito: z.enum(['true'], { message: 'Use favorito=true.' }).optional(),
  avaliada: z.enum(['true'], { message: 'Use avaliada=true.' }).optional(),
  ordem: z.enum(['recentes', 'antigas', 'titulo'], { message: 'Ordem inválida.' }).optional(),
});

// GET /api/obras?busca=&tipo=&genero=&status=&favorito=&avaliada=&ordem=
async function listar(req, res) {
  // Campos vazios (como "Todos" no formulário) são ignorados
  const preenchidos = Object.fromEntries(
    Object.entries(req.query).filter(([, valor]) => valor !== '')
  );
  const filtros = validar(schemaFiltros, preenchidos);

  res.json(await bibliotecaModel.consultar(filtros));
}

module.exports = { listar };