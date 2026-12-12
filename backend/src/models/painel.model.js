const prisma = require('../config/prisma');

// Números do painel do Início. Obras na lixeira não entram na conta.
async function resumo() {
  const obraAtiva = { excluido_em: null };

  const [total, favoritas, avaliadas, porTipo, porStatus] = await Promise.all([
    prisma.obra.count({ where: obraAtiva }),
    prisma.acompanhamento.count({ where: { favorito: true, obra: obraAtiva } }),
    prisma.avaliacao.count({ where: { acompanhamento: { obra: obraAtiva } } }),
    prisma.obra.groupBy({ by: ['tipo'], where: obraAtiva, _count: { _all: true } }),
    prisma.acompanhamento.groupBy({ by: ['status'], where: { obra: obraAtiva }, _count: { _all: true } }),
  ]);

  // Começa tudo em zero para o front nunca receber um campo faltando
  const tipos = { livro: 0, filme: 0, serie: 0 };
  for (const grupo of porTipo) tipos[grupo.tipo] = grupo._count._all;

  const status = { quero_consumir: 0, em_andamento: 0, concluido: 0, pausado: 0, abandonado: 0 };
  for (const grupo of porStatus) status[grupo.status] = grupo._count._all;

  return { total, favoritas, avaliadas, tipos, status };
}

module.exports = { resumo };