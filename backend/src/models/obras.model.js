const prisma = require('../config/prisma');
const AppError = require('../utils/AppError');
const { aplicarRegrasDeStatus } = require('../utils/status');
const { dataHora, soData, paraData } = require('../utils/datas');

// Confere se todos os gêneros escolhidos existem
async function conferirGeneros(ids) {
  if (ids.length === 0) return;
  const existentes = await prisma.genero.count({ where: { id_genero: { in: ids } } });
  if (existentes !== ids.length) {
    throw new AppError(400, 'Algum dos gêneros escolhidos não existe.');
  }
}

// Busca uma obra (que não esteja na lixeira) com acompanhamento e gêneros.
// Devolve tudo junto, num objeto só, que é o formato que o front usa.
async function buscarPorId(idObra) {
  // include: traz as tabelas ligadas na mesma consulta
  const obra = await prisma.obra.findFirst({
    where: { id_obra: idObra, excluido_em: null },
    include: { acompanhamento: true, generos: true },
  });
  if (!obra) return null;

  const { acompanhamento } = obra;

  return {
    id_obra: obra.id_obra,
    titulo: obra.titulo,
    tipo: obra.tipo,
    autor_diretor_criador: obra.autor_diretor_criador,
    ano_lancamento: obra.ano_lancamento,
    descricao: obra.descricao,
    capa_url: obra.capa_url,
    data_cadastro: dataHora(obra.data_cadastro),
    status: acompanhamento.status,
    data_inicio: soData(acompanhamento.data_inicio),
    data_conclusao: soData(acompanhamento.data_conclusao),
    progresso_atual: acompanhamento.progresso_atual,
    progresso_total: acompanhamento.progresso_total,
    unidade_progresso: acompanhamento.unidade_progresso,
    favorito: acompanhamento.favorito ? 1 : 0,
    generos: obra.generos.map((g) => g.id_genero),
  };
}

// Cadastra a obra, os gêneros e o acompanhamento de uma vez só.
async function cadastrar(dados) {
  await conferirGeneros(dados.generos);

  // RN13: as datas dependem do status inicial
  const datas = aplicarRegrasDeStatus(dados.status, {});

  const obra = await prisma.obra.create({
    data: {
      titulo: dados.titulo,
      tipo: dados.tipo,
      autor_diretor_criador: dados.autor_diretor_criador,
      ano_lancamento: dados.ano_lancamento,
      descricao: dados.descricao,
      capa_url: dados.capa_url,
      generos: { create: dados.generos.map((id_genero) => ({ id_genero })) },
      acompanhamento: {
        create: {
          status: dados.status,
          data_inicio: paraData(datas.data_inicio),
          data_conclusao: paraData(datas.data_conclusao),
          progresso_total: dados.progresso_total,
          unidade_progresso: dados.unidade_progresso,
        },
      },
    },
  });

  return buscarPorId(obra.id_obra);
}

// Edita os dados da obra, os gêneros e o total do progresso.
// O status NÃO muda aqui (isso é na tela de detalhes). Devolve null se não achar.
async function atualizar(idObra, dados) {
  const atual = await prisma.obra.findFirst({
    where: { id_obra: idObra, excluido_em: null },
    include: { acompanhamento: true },
  });
  if (!atual) return null;

  const progressoAtual = atual.acompanhamento.progresso_atual;
  if (dados.progresso_total !== null && progressoAtual !== null && progressoAtual > dados.progresso_total) {
    throw new AppError(400, 'O total do progresso não pode ser menor que o progresso atual.');
  }

  await conferirGeneros(dados.generos);

  // Tudo ou nada: se uma operação falhar, nenhuma é salva
  await prisma.$transaction([
    prisma.obra.update({
      where: { id_obra: idObra },
      data: {
        titulo: dados.titulo,
        tipo: dados.tipo,
        autor_diretor_criador: dados.autor_diretor_criador,
        ano_lancamento: dados.ano_lancamento,
        descricao: dados.descricao,
        capa_url: dados.capa_url,
      },
    }),
    prisma.acompanhamento.update({
      where: { id_obra: idObra },
      data: {
        progresso_total: dados.progresso_total,
        unidade_progresso: dados.unidade_progresso,
      },
    }),
    // Refaz a lista de gêneros: apaga os antigos e grava os novos
    prisma.obraGenero.deleteMany({ where: { id_obra: idObra } }),
    prisma.obraGenero.createMany({
      data: dados.generos.map((id_genero) => ({ id_obra: idObra, id_genero })),
    }),
  ]);

  return buscarPorId(idObra);
}

module.exports = { buscarPorId, cadastrar, atualizar };