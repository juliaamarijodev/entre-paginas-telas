const AppError = require('../utils/AppError');

// Converte o :id da URL em número inteiro positivo, ou responde 400.
function validarId(valor, nome = 'id') {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, `O parâmetro "${nome}" deve ser um número inteiro positivo.`);
  }
  return id;
}

// Remove espaços das pontas; texto vazio vira null.
function textoOuNulo(valor) {
  if (valor === undefined || valor === null) return null;
  const texto = String(valor).trim();
  return texto === '' ? null : texto;
}

// Interpreta "true"/"1" e "false"/"0" vindos da query string.
function booleanoDaQuery(valor) {
  if (valor === undefined) return undefined;
  if (valor === 'true' || valor === '1') return true;
  if (valor === 'false' || valor === '0') return false;
  return null; // valor inválido
}

module.exports = { validarId, textoOuNulo, booleanoDaQuery };
