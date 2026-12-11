// Tratamento central de erros: toda resposta de erro sai no formato
// { "erro": "mensagem", "detalhes": [...] } (RNF06).
const AppError = require('../utils/AppError');

function rotaNaoEncontrada(req, res) {
  res.status(404).json({ erro: 'Rota não encontrada.' });
}

// eslint-disable-next-line no-unused-vars
function tratarErros(err, req, res, next) {
  if (err instanceof AppError) {
    const corpo = { erro: err.message };
    if (err.detalhes) corpo.detalhes = err.detalhes;
    return res.status(err.status).json(corpo);
  }

  // JSON mal formatado no corpo da requisição
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'O corpo da requisição não é um JSON válido.' });
  }

  // Erros vindos do banco
  switch (err.errno) {
    case 1452: // chave estrangeira inexistente
      return res.status(400).json({
        erro: 'Referência inválida: algum item informado (gênero, obra etc.) não existe.',
      });
    case 1451: // tentando apagar algo que ainda está em uso
      return res.status(409).json({ erro: 'Este registro está em uso e não pode ser excluído.' });
    case 1062: // UNIQUE
      return res.status(409).json({ erro: 'Já existe um registro com esses dados.' });
    case 4025: // CHECK no MariaDB
    case 3819: // CHECK no MySQL
      return res.status(400).json({
        erro: 'Os dados não respeitam uma regra do sistema.',
        detalhes: [err.sqlMessage],
      });
    case 1644: // SIGNAL disparado por trigger
      return res.status(400).json({ erro: err.sqlMessage });
    default:
      break;
  }

  console.error(err);
  return res.status(500).json({ erro: 'Erro interno no servidor.' });
}

module.exports = { rotaNaoEncontrada, tratarErros };
