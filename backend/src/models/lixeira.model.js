const prisma = require('../config/prisma');
const { dataHora } = require('../utils/datas');

const DIAS_NA_LIXEIRA = 30; // RN14
const MS_POR_DIA = 24 * 60 * 60 * 1000;

// Manda a obra para a lixeira. Devolve false se não existir ou se já estiver lá.
async function enviar(idObra) {
  const resultado = await prisma.obra.updateMany({
    where: { id_obra: idObra, excluido_em: null },
    data: { excluido_em: new Date() },
  });
  return resultado.count > 0;
}

// Obras na lixeira, as mais recentes primeiro, com os dias que faltam
async function listar() {
  const obras = await prisma.obra.findMany({
    where: { excluido_em: { not: null } },
    select: { id_obra: true, titulo: true, tipo: true, excluido_em: true },
    orderBy: [{ excluido_em: 'desc' }, { id_obra: 'desc' }],
  });

  return obras.map((obra) => {
    const diasNaLixeira = Math.floor((Date.now() - obra.excluido_em.getTime()) / MS_POR_DIA);

    return {
      id_obra: obra.id_obra,
      titulo: obra.titulo,
      tipo: obra.tipo,
      excluido_em: dataHora(obra.excluido_em),
      dias_restantes: Math.max(0, DIAS_NA_LIXEIRA - diasNaLixeira),
    };
  });
}

// Tira a obra da lixeira. Devolve false se ela não estiver lá.
async function restaurar(idObra) {
  const resultado = await prisma.obra.updateMany({
    where: { id_obra: idObra, excluido_em: { not: null } },
    data: { excluido_em: null },
  });
  return resultado.count > 0;
}

// Exclui de vez. As tabelas ligadas (gêneros da obra, acompanhamento, diário e
// avaliação) são apagadas em cascata pelo banco.
// Só vale para obras que já estão na lixeira.
async function excluirDefinitivamente(idObra) {
  const resultado = await prisma.obra.deleteMany({
    where: { id_obra: idObra, excluido_em: { not: null } },
  });
  return resultado.count > 0;
}

module.exports = { enviar, listar, restaurar, excluirDefinitivamente };