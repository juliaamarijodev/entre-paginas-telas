const prisma = require('../config/prisma');

const ORDENS = {
  recentes: [{ data_cadastro: 'desc' }, { id_obra: 'desc' }],
  antigas: [{ data_cadastro: 'asc' }, { id_obra: 'asc' }],
  titulo: [{ titulo: 'asc' }],
};

// Consulta a biblioteca aplicando só os filtros que vieram preenchidos.
// Obras na lixeira nunca aparecem.
async function consultar(filtros) {
  const where = { excluido_em: null };

  if (filtros.busca) {
    where.OR = [
      { titulo: { contains: filtros.busca } },
      { autor_diretor_criador: { contains: filtros.busca } },
    ];
  }
  if (filtros.tipo) where.tipo = filtros.tipo;
  if (filtros.genero) where.generos = { some: { id_genero: filtros.genero } };

  // Filtros que ficam no acompanhamento da obra
  const acompanhamento = {};
  if (filtros.status) acompanhamento.status = filtros.status;
  if (filtros.favorito === 'true') acompanhamento.favorito = true;
  if (filtros.avaliada === 'true') acompanhamento.avaliacao = { isNot: null };
  if (Object.keys(acompanhamento).length > 0) where.acompanhamento = acompanhamento;

  // include: traz junto o acompanhamento de cada obra e a avaliação dele
  const obras = await prisma.obra.findMany({
    where,
    include: { acompanhamento: { include: { avaliacao: true } } },
    orderBy: ORDENS[filtros.ordem] ?? ORDENS.recentes,
  });

  // Deixa no formato que o front já conhece
  return obras.map((obra) => ({
    id_obra: obra.id_obra,
    titulo: obra.titulo,
    tipo: obra.tipo,
    autor_diretor_criador: obra.autor_diretor_criador,
    ano_lancamento: obra.ano_lancamento,
    capa_url: obra.capa_url,
    status: obra.acompanhamento?.status,
    favorito: obra.acompanhamento?.favorito ? 1 : 0,
    nota: obra.acompanhamento?.avaliacao ? Number(obra.acompanhamento.avaliacao.nota) : null,
  }));
}

module.exports = { consultar };