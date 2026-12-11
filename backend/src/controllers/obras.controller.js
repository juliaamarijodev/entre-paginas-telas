const { z } = require('zod');
const obrasModel = require('../models/obras.model');
const AppError = require('../utils/AppError');
const { STATUS } = require('../utils/status');
const { validarId } = require('../validators/comum');

// ---------- Peças reutilizáveis ----------

// Texto opcional: tira espaços das pontas; vazio vira null
const textoOpcional = (maximo) =>
  z.preprocess(
    (v) => (typeof v === 'string' ? v.trim() || null : v ?? null),
    z.string().max(maximo, `Use no máximo ${maximo} caracteres.`).nullable()
  );

// Número inteiro opcional: vazio vira null
const inteiroOpcional = (minimo, maximo, nome) =>
  z.preprocess(
    (v) => (v === '' || v == null ? null : Number(v)),
    z.number({ message: `${nome} deve ser um número.` })
      .int(`${nome} deve ser um número inteiro.`)
      .min(minimo, `${nome} deve ser no mínimo ${minimo}.`)
      .max(maximo, `${nome} deve ser no máximo ${maximo}.`)
      .nullable()
  );

// ---------- Ficha da obra (o que o formulário pode enviar) ----------

const schemaObra = z.object({
  titulo: z
    .string({ message: 'Informe o título da obra.' })
    .trim()
    .min(1, 'Informe o título da obra.')
    .max(150, 'O título pode ter no máximo 150 caracteres.'),
  tipo: z.enum(['livro', 'filme', 'serie'], { message: 'Escolha o tipo da obra: livro, filme ou série.' }),
  autor_diretor_criador: textoOpcional(120),
  ano_lancamento: inteiroOpcional(1, 2100, 'O ano'),
  descricao: textoOpcional(5000),
  capa_url: textoOpcional(500),
  status: z.enum(STATUS, { message: 'Status inválido.' }).optional(),
  progresso_total: inteiroOpcional(0, 100000, 'O total'),
  unidade_progresso: z.preprocess(
    (v) => (v === '' ? null : v),
    z.enum(['pagina', 'episodio', 'minuto'], { message: 'Unidade de progresso inválida.' }).nullable().optional()
  ),
  generos: z.array(z.coerce.number().int()).default([]),
});

// Confere o corpo da requisição; se estiver errado, lança erro 400
function validarObra(corpo) {
  const resultado = schemaObra.safeParse(corpo ?? {});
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

// ---------- Funções da rota ----------

async function listar(req, res) {
  const obras = await obrasModel.listar();
  res.json(obras);
}

async function buscar(req, res) {
  const id = validarId(req.params.id);
  const obra = await obrasModel.buscarPorId(id);
  if (!obra) throw new AppError(404, 'Obra não encontrada.');
  res.json(obra);
}

async function cadastrar(req, res) {
  const dados = validarObra(req.body);
  const idNovo = await obrasModel.cadastrar(dados);
  res.status(201).json({ id_obra: idNovo });
}

async function atualizar(req, res) {
  const id = validarId(req.params.id);
  const dados = validarObra(req.body);
  const encontrou = await obrasModel.atualizar(id, dados);
  if (!encontrou) throw new AppError(404, 'Obra não encontrada.');
  res.json({ id_obra: id });
}

module.exports = { listar, buscar, cadastrar, atualizar };