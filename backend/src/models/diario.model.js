const prisma = require('../config/prisma');
const { dataHora } = require('../utils/datas');

// Linha do tempo: registros de todas as obras, do mais recente para o mais antigo (RN07).
async function listar(filtros) {
  const where = {
    acompanhamento: {
      obra: {
        excluido_em: null,
        ...(filtros.tipo && { tipo: filtros.tipo }),
      },
    },
  };
  if (filtros.tipo_registro) where.tipo_registro = filtros.tipo_registro;

  // include: traz o acompanhamento e, dentro dele, o título da obra
  const registros = await prisma.registroDiario.findMany({
    where,
    include: {
      acompanhamento: { include: { obra: { select: { id_obra: true, titulo: true } } } },
    },
    orderBy: [{ data_registro: 'desc' }, { id_registro: 'desc' }],
    take: filtros.limite, // sem limite quando vier vazio
  });

  return registros.map((registro) => ({
    id_registro: registro.id_registro,
    id_obra: registro.acompanhamento.obra.id_obra,
    titulo_obra: registro.acompanhamento.obra.titulo,
    tipo_registro: registro.tipo_registro,
    conteudo: registro.conteudo,
    referencia: registro.referencia,
    data_registro: dataHora(registro.data_registro),
  }));
}

module.exports = { listar };