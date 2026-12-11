const { z } = require('zod');
const obrasModel = require('../models/obras.model');
const AppError = require('../utils/AppError');
const { STATUS } = require('../utils/status');
const { validarId } = require('../validators/comum');
const { textoOpcional, inteiroOpcional, validar } = require('../validators/campos');

// Vazio vira null
const vazioParaNulo = (v) => (typeof v === 'string' ? v.trim() || null : v ?? null);

function ehLinkHttp(texto) {
  try {
    const url = new URL(texto);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
}

const schemaObra = z.object({
  titulo: z
    .string({ message: 'Informe o título da obra.' })
    .trim()
    .min(1, 'Informe o título da obra.')
    .max(150, 'O título pode ter no máximo 150 caracteres.'),

  tipo: z.enum(['livro', 'filme', 'serie'], { message: 'Escolha o tipo da obra.' }),

  autor_diretor_criador: textoOpcional(120),

  ano_lancamento: inteiroOpcional(1, 2100, 'O ano'),

  descricao: textoOpcional(5000),

  capa_url: z.preprocess(
    vazioParaNulo,
    z
      .string()
      .max(500, 'O link pode ter no máximo 500 caracteres.')
      .refine(ehLinkHttp, { message: 'Informe um link válido, começando com http:// ou https://.' })
      .nullable()
  ),

  // Só vale no cadastro. Na edição, o status muda pela tela de detalhes.
  status: z.preprocess(
    (v) => (v === '' || v == null ? undefined : v),
    z.enum(STATUS, { message: 'Escolha um status válido.' }).default('quero_consumir')
  ),

  // Aceita lista, um valor só ou nada; tira repetidos
  generos: z.preprocess(
    (v) => (Array.isArray(v) ? v : v == null || v === '' ? [] : [v]),
    z
      .array(z.coerce.number({ message: 'Gênero inválido.' }).int('Gênero inválido.').positive('Gênero inválido.'))
      .transform((ids) => [...new Set(ids)])
  ),

  progresso_total: inteiroOpcional(0, 100000, 'O total do progresso'),

  unidade_progresso: z.preprocess(
    vazioParaNulo,
    z.enum(['pagina', 'episodio', 'minuto'], { message: 'Escolha uma unidade válida.' }).nullable()
  ),
});

// GET /api/obras/:id
async function buscar(req, res) {
  const idObra = validarId(req.params.id);

  const obra = await obrasModel.buscarPorId(idObra);
  if (!obra) throw new AppError(404, 'Obra não encontrada.');

  res.json(obra);
}

// POST /api/obras
async function cadastrar(req, res) {
  const dados = validar(schemaObra, req.body);

  const obra = await obrasModel.cadastrar(dados);
  res.status(201).json(obra);
}

// PUT /api/obras/:id
async function atualizar(req, res) {
  const idObra = validarId(req.params.id);
  const dados = validar(schemaObra, req.body);

  const obra = await obrasModel.atualizar(idObra, dados);
  if (!obra) throw new AppError(404, 'Obra não encontrada.');

  res.json(obra);
}

module.exports = { buscar, cadastrar, atualizar };