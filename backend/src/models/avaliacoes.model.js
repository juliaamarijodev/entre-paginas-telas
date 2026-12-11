const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { dataHora } = require('../utils/datas');

// A nota vem do banco como Decimal; a data, como objeto Date.
// Aqui deixamos no formato que o front espera: número e texto.
function formatar(avaliacao) {
  return {
    id_avaliacao: avaliacao.id_avaliacao,
    nota: Number(avaliacao.nota),
    resenha_final: avaliacao.resenha_final,
    data_avaliacao: dataHora(avaliacao.data_avaliacao),
  };
}

// Avaliação de uma obra (ou null se não tiver)
async function buscarPorObra(idObra) {
  const avaliacao = await prisma.avaliacao.findFirst({
    where: { acompanhamento: { id_obra: idObra, obra: { excluido_em: null } } },
  });
  return avaliacao ? formatar(avaliacao) : null;
}

// Cria a avaliação ou, se já existir, atualiza (só 1 por obra).
// Devolve null se a obra não existir ou estiver na lixeira.
async function salvar(idObra, dados) {
  const acompanhamento = await prisma.acompanhamento.findFirst({
    where: { id_obra: idObra, obra: { excluido_em: null } },
    select: { id_acompanhamento: true, status: true },
  });
  if (!acompanhamento) return null;

  // RN09: só avalia obra concluída
  if (acompanhamento.status !== 'concluido') {
    throw new AppError(400, 'Só é possível avaliar obras com status Concluído.');
  }

  const avaliacao = await prisma.avaliacao.upsert({
    where: { id_acompanhamento: acompanhamento.id_acompanhamento },
    update: { nota: dados.nota, resenha_final: dados.resenha_final },
    create: {
      id_acompanhamento: acompanhamento.id_acompanhamento,
      nota: dados.nota,
      resenha_final: dados.resenha_final,
    },
  });

  return formatar(avaliacao);
}

// Exclui a avaliação. Devolve false se não existia.
async function excluir(idObra) {
  const resultado = await prisma.avaliacao.deleteMany({
    where: { acompanhamento: { id_obra: idObra, obra: { excluido_em: null } } },
  });
  return resultado.count > 0;
}

module.exports = { buscarPorObra, salvar, excluir };