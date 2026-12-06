const { z } = require('zod');
const AppError = require('../utils/AppError');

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

module.exports = { textoOpcional, inteiroOpcional, validar };