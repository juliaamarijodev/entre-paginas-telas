// Tratamento central de erros: toda resposta de erro sai no formato
// { "erro": "mensagem", "detalhes": [...] } (RNF06).
const { Prisma } = require('@prisma/client');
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

  // Erros conhecidos do banco, vindos do Prisma
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    switch (err.code) {
      case 'P2002': // valor repetido (UNIQUE)
        return res.status(409).json({ erro: 'Já existe um registro com esses dados.' });
      case 'P2003': // chave estrangeira: o item ligado não existe ou ainda está em uso
        return res.status(400).json({
          erro: 'Referência inválida: algum item informado (gênero, obra etc.) não existe ou está em uso.',
        });
      case 'P2025': // registro não encontrado
        return res.status(404).json({ erro: 'Registro não encontrado.' });
      default:
        break;
    }
  }

  // Banco desligado ou inacessível
  if (err instanceof Prisma.PrismaClientInitializationError) {
    console.error(err);
    return res.status(503).json({ erro: 'Não foi possível conectar ao banco de dados.' });
  }

  console.error(err);
  return res.status(500).json({ erro: 'Erro interno no servidor.' });
}

module.exports = { rotaNaoEncontrada, tratarErros };