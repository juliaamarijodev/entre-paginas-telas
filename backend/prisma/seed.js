const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// O Prisma guarda datas em UTC. Aqui informamos o horário de Brasília (-03:00)
// e ele faz a conversão. Exemplo: br('2026-09-03 21:00:00')
const br = (texto) => new Date(`${texto.replace(' ', 'T')}-03:00`);

// Datas sem hora (data_inicio, data_conclusao)
const dia = (texto) => (texto ? new Date(texto) : null);

async function main() {
  // Limpa tudo (as obras primeiro, porque os gêneros dependem delas)
  await prisma.obra.deleteMany();
  await prisma.genero.deleteMany();

  await prisma.genero.createMany({
    data: [
      { id_genero: 1, nome: 'Romance' },
      { id_genero: 2, nome: 'Ficção científica' },
      { id_genero: 3, nome: 'Fantasia' },
      { id_genero: 4, nome: 'Drama' },
      { id_genero: 5, nome: 'Suspense' },
      { id_genero: 6, nome: 'Ação' },
      { id_genero: 7, nome: 'Clássico' },
      { id_genero: 8, nome: 'Policial' },
    ],
  });

  // Cada obra já nasce com seus gêneros, acompanhamento, diário e avaliação
  const obras = [
    {
      id_obra: 1,
      titulo: 'Dom Casmurro',
      tipo: 'livro',
      autor_diretor_criador: 'Machado de Assis',
      ano_lancamento: 1899,
      descricao: 'Bentinho relembra sua história com Capitu.',
      data_cadastro: br('2026-09-02 19:10:00'),
      generos: [1, 7],
      acompanhamento: {
        status: 'concluido',
        data_inicio: dia('2026-09-03'),
        data_conclusao: dia('2026-09-25'),
        progresso_atual: 256,
        progresso_total: 256,
        unidade_progresso: 'pagina',
        favorito: true,
        registros: [
          { tipo_registro: 'anotacao', conteudo: 'Comecei. O narrador avisa logo que vai contar a história do jeito dele.', referencia: 'Cap. I', data_registro: br('2026-09-03 21:00:00') },
          { tipo_registro: 'frase', conteudo: 'Olhos de ressaca.', referencia: 'Cap. XXXII', data_registro: br('2026-09-10 22:30:00') },
          { tipo_registro: 'reflexao', conteudo: 'Fiquei pensando em quanto dá para confiar num narrador que é parte interessada.', referencia: null, data_registro: br('2026-09-25 23:10:00') },
        ],
        avaliacao: { nota: 9.5, resenha_final: 'Releria. A ambiguidade é o ponto, e funciona até hoje.', data_avaliacao: br('2026-09-25 23:30:00') },
      },
    },
    {
      id_obra: 2,
      titulo: 'Duna',
      tipo: 'livro',
      autor_diretor_criador: 'Frank Herbert',
      ano_lancamento: 1965,
      descricao: 'Paul Atreides e a disputa pelo planeta Arrakis.',
      data_cadastro: br('2026-10-15 21:00:00'),
      generos: [2],
      acompanhamento: {
        status: 'em_andamento',
        data_inicio: dia('2026-10-16'),
        progresso_atual: 312,
        progresso_total: 680,
        unidade_progresso: 'pagina',
        registros: [
          { tipo_registro: 'anotacao', conteudo: 'O glossário no fim do livro está salvando minha vida.', referencia: 'p. 120', data_registro: br('2026-10-20 22:00:00') },
          { tipo_registro: 'reflexao', conteudo: 'Interessante como a água vira moeda e religião ao mesmo tempo.', referencia: null, data_registro: br('2026-11-18 21:40:00') },
        ],
      },
    },
    {
      id_obra: 3,
      titulo: 'O Senhor dos Anéis: A Sociedade do Anel',
      tipo: 'filme',
      autor_diretor_criador: 'Peter Jackson',
      ano_lancamento: 2001,
      descricao: 'Frodo parte para destruir o Um Anel.',
      data_cadastro: br('2026-09-20 14:30:00'),
      generos: [3],
      acompanhamento: {
        status: 'concluido',
        data_inicio: dia('2026-09-21'),
        data_conclusao: dia('2026-09-21'),
        registros: [
          { tipo_registro: 'reflexao', conteudo: 'A cena do conselho em Valfenda funciona muito melhor do que eu lembrava.', referencia: '1h40min', data_registro: br('2026-09-21 23:55:00') },
        ],
        avaliacao: { nota: 9.0, resenha_final: null, data_avaliacao: br('2026-09-22 00:10:00') },
      },
    },
    {
      id_obra: 4,
      titulo: 'Breaking Bad',
      tipo: 'serie',
      autor_diretor_criador: 'Vince Gilligan',
      ano_lancamento: 2008,
      descricao: 'Um professor de química entra para o tráfico.',
      data_cadastro: br('2026-10-01 22:15:00'),
      generos: [4, 8],
      acompanhamento: {
        status: 'em_andamento',
        data_inicio: dia('2026-10-02'),
        progresso_atual: 23,
        progresso_total: 62,
        unidade_progresso: 'episodio',
        registros: [
          { tipo_registro: 'anotacao', conteudo: 'Fim da 2ª temporada. Ritmo bem mais lento que a 1ª, mas o final compensa.', referencia: 'T2E13', data_registro: br('2026-11-05 00:30:00') },
        ],
      },
    },
    {
      id_obra: 5,
      titulo: 'Torto Arado',
      tipo: 'livro',
      autor_diretor_criador: 'Itamar Vieira Junior',
      ano_lancamento: 2019,
      descricao: 'Duas irmãs no sertão baiano.',
      data_cadastro: br('2026-11-10 08:45:00'),
      generos: [4],
      acompanhamento: { status: 'quero_consumir' },
    },
    {
      id_obra: 6,
      titulo: 'Cidade de Deus',
      tipo: 'filme',
      autor_diretor_criador: 'Fernando Meirelles',
      ano_lancamento: 2002,
      descricao: 'O crescimento do crime organizado numa comunidade do Rio.',
      data_cadastro: br('2026-08-28 20:00:00'),
      generos: [4, 8],
      acompanhamento: {
        status: 'concluido',
        data_inicio: dia('2026-08-29'),
        data_conclusao: dia('2026-08-29'),
        favorito: true, // favorita, mas sem avaliação
      },
    },
    {
      id_obra: 7,
      titulo: 'Dark',
      tipo: 'serie',
      autor_diretor_criador: 'Baran bo Odar e Jantje Friese',
      ano_lancamento: 2017,
      descricao: 'Desaparecimentos e viagem no tempo em Winden.',
      data_cadastro: br('2026-07-12 23:00:00'),
      generos: [2, 5],
      acompanhamento: {
        status: 'pausado',
        data_inicio: dia('2026-07-13'),
        progresso_atual: 12,
        progresso_total: 26,
        unidade_progresso: 'episodio',
        registros: [
          { tipo_registro: 'anotacao', conteudo: 'Pausei para montar uma árvore genealógica, estou perdido nas linhas do tempo.', referencia: 'T1E10', data_registro: br('2026-07-30 22:00:00') },
        ],
      },
    },
    {
      id_obra: 8,
      titulo: 'Ulisses',
      tipo: 'livro',
      autor_diretor_criador: 'James Joyce',
      ano_lancamento: 1922,
      descricao: 'Um dia na vida de Leopold Bloom em Dublin.',
      data_cadastro: br('2026-06-05 10:00:00'),
      generos: [7],
      acompanhamento: {
        status: 'abandonado',
        data_inicio: dia('2026-06-06'),
        progresso_atual: 140,
        progresso_total: 730,
        unidade_progresso: 'pagina',
        registros: [
          { tipo_registro: 'frase', conteudo: 'Stately, plump Buck Mulligan came from the stairhead.', referencia: 'Episódio 1, primeira linha', data_registro: br('2026-06-06 11:00:00') },
          { tipo_registro: 'reflexao', conteudo: 'Vou parar por enquanto. Quero voltar com um guia de leitura do lado.', referencia: 'Episódio 3', data_registro: br('2026-06-20 20:00:00') },
        ],
      },
    },
    {
      id_obra: 9,
      titulo: 'Velozes e Furiosos 9',
      tipo: 'filme',
      autor_diretor_criador: 'Justin Lin',
      ano_lancamento: 2021,
      descricao: null,
      data_cadastro: br('2026-11-01 18:00:00'),
      excluido_em: br('2026-11-22 10:00:00'), // na lixeira
      generos: [6],
      acompanhamento: {
        status: 'concluido',
        data_inicio: dia('2026-11-02'),
        data_conclusao: dia('2026-11-02'),
        avaliacao: { nota: 4.5, resenha_final: 'Divertido, mas exagerado até para a franquia.', data_avaliacao: br('2026-11-02 23:00:00') },
      },
    },
  ];

  for (const { generos, acompanhamento, ...obra } of obras) {
    const { registros, avaliacao, ...dadosAcompanhamento } = acompanhamento;

    await prisma.obra.create({
      data: {
        ...obra,
        generos: { create: generos.map((id_genero) => ({ id_genero })) },
        acompanhamento: {
          create: {
            ...dadosAcompanhamento,
            ...(registros && { registros: { create: registros } }),
            ...(avaliacao && { avaliacao: { create: avaliacao } }),
          },
        },
      },
    });
  }

  console.log('Seed concluído: 9 obras, 8 gêneros, 10 registros e 3 avaliações.');
}

main()
  .catch((erro) => {
    console.error(erro);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());