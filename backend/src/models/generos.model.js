const prisma = require('../config/prisma');

// Todos os gêneros em ordem alfabética
async function listar() {
  return prisma.genero.findMany({ orderBy: { nome: 'asc' } });
}

module.exports = { listar };