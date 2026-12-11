const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { aplicarRegrasDeStatus } = require('../utils/status');
const { soData, paraData } = require('../utils/datas');

// Atualiza status, datas e progresso da obra.
// Devolve false se a obra não existir ou estiver na lixeira.
async function atualizar(idObra, dados) {
  const atual = await prisma.acompanhamento.findFirst({
    where: { id_obra: idObra, obra: { excluido_em: null } },
  });
  if (!atual) return false;

  // RN13: as datas dependem do status
  const datas = aplicarRegrasDeStatus(dados.status, {
    status: atual.status,
    data_inicio: dados.data_inicio,
    data_conclusao: soData(atual.data_conclusao),
  });

  if (datas.data_inicio && datas.data_conclusao && datas.data_inicio > datas.data_conclusao) {
    throw new AppError(400, 'A data de início não pode ser depois da data de conclusão.');
  }

  await prisma.acompanhamento.update({
    where: { id_acompanhamento: atual.id_acompanhamento },
    data: {
      status: dados.status,
      data_inicio: paraData(datas.data_inicio),
      data_conclusao: paraData(datas.data_conclusao),
      progresso_atual: dados.progresso_atual,
      progresso_total: dados.progresso_total,
      unidade_progresso: dados.unidade_progresso,
    },
  });
  return true;
}

// Marca ou desmarca como favorita (independente da avaliação).
// Devolve false se a obra não existir ou estiver na lixeira.
async function definirFavorito(idObra, favorito) {
  const resultado = await prisma.acompanhamento.updateMany({
    where: { id_obra: idObra, obra: { excluido_em: null } },
    data: { favorito },
  });
  return resultado.count > 0;
}

module.exports = { atualizar, definirFavorito };