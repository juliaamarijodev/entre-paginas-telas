-- =====================================================================
-- Entre Páginas e Telas — Dados de teste
-- Rode depois de 01_schema.sql
-- Cobre os 3 tipos de mídia, os 5 status, obra favoritada sem avaliação,
-- os 3 tipos de registro do diário e uma obra na lixeira.
-- =====================================================================

USE entre_paginas_telas;

-- ---------------------------------------------------------------------
-- Gêneros
-- ---------------------------------------------------------------------
INSERT INTO generos (id_genero, nome) VALUES
  (1, 'Romance'),
  (2, 'Ficção científica'),
  (3, 'Fantasia'),
  (4, 'Drama'),
  (5, 'Suspense'),
  (6, 'Ação'),
  (7, 'Clássico'),
  (8, 'Policial');

-- ---------------------------------------------------------------------
-- Obras
-- ---------------------------------------------------------------------
INSERT INTO obras (id_obra, titulo, tipo, autor_diretor_criador, ano_lancamento,
                   descricao, data_cadastro, excluido_em) VALUES
  (1, 'Dom Casmurro', 'livro', 'Machado de Assis', 1899,
      'Bentinho relembra sua história com Capitu.', '2026-09-02 19:10:00', NULL),
  (2, 'Duna', 'livro', 'Frank Herbert', 1965,
      'Paul Atreides e a disputa pelo planeta Arrakis.', '2026-10-15 21:00:00', NULL),
  (3, 'O Senhor dos Anéis: A Sociedade do Anel', 'filme', 'Peter Jackson', 2001,
      'Frodo parte para destruir o Um Anel.', '2026-09-20 14:30:00', NULL),
  (4, 'Breaking Bad', 'serie', 'Vince Gilligan', 2008,
      'Um professor de química entra para o tráfico.', '2026-10-01 22:15:00', NULL),
  (5, 'Torto Arado', 'livro', 'Itamar Vieira Junior', 2019,
      'Duas irmãs no sertão baiano.', '2026-11-10 08:45:00', NULL),
  (6, 'Cidade de Deus', 'filme', 'Fernando Meirelles', 2002,
      'O crescimento do crime organizado numa comunidade do Rio.', '2026-08-28 20:00:00', NULL),
  (7, 'Dark', 'serie', 'Baran bo Odar e Jantje Friese', 2017,
      'Desaparecimentos e viagem no tempo em Winden.', '2026-07-12 23:00:00', NULL),
  (8, 'Ulisses', 'livro', 'James Joyce', 1922,
      'Um dia na vida de Leopold Bloom em Dublin.', '2026-06-05 10:00:00', NULL),
  (9, 'Velozes e Furiosos 9', 'filme', 'Justin Lin', 2021,
      NULL, '2026-11-01 18:00:00', '2026-11-22 10:00:00');  -- na lixeira

-- ---------------------------------------------------------------------
-- Gêneros de cada obra
-- ---------------------------------------------------------------------
INSERT INTO obra_genero (id_obra, id_genero) VALUES
  (1, 1), (1, 7),
  (2, 2),
  (3, 3),
  (4, 4), (4, 8),
  (5, 4),
  (6, 4), (6, 8),
  (7, 2), (7, 5),
  (8, 7),
  (9, 6);

-- ---------------------------------------------------------------------
-- Acompanhamentos (um por obra)
-- ---------------------------------------------------------------------
INSERT INTO acompanhamentos (id_acompanhamento, id_obra, status, data_inicio,
                             data_conclusao, progresso_atual, progresso_total,
                             unidade_progresso, favorito) VALUES
  (1, 1, 'concluido',      '2026-09-03', '2026-09-25', 256, 256, 'pagina',   TRUE),
  (2, 2, 'em_andamento',   '2026-10-16', NULL,         312, 680, 'pagina',   FALSE),
  (3, 3, 'concluido',      '2026-09-21', '2026-09-21', NULL, NULL, NULL,     FALSE),
  (4, 4, 'em_andamento',   '2026-10-02', NULL,          23,  62, 'episodio', FALSE),
  (5, 5, 'quero_consumir', NULL,         NULL,         NULL, NULL, NULL,     FALSE),
  (6, 6, 'concluido',      '2026-08-29', '2026-08-29', NULL, NULL, NULL,     TRUE),  -- favorito sem avaliação
  (7, 7, 'pausado',        '2026-07-13', NULL,          12,  26, 'episodio', FALSE),
  (8, 8, 'abandonado',     '2026-06-06', NULL,         140, 730, 'pagina',   FALSE),
  (9, 9, 'concluido',      '2026-11-02', '2026-11-02', NULL, NULL, NULL,     FALSE);

-- ---------------------------------------------------------------------
-- Registros do diário
-- Frases só de obras em domínio público (Dom Casmurro e Ulisses)
-- ---------------------------------------------------------------------
INSERT INTO registros_diario (id_acompanhamento, tipo_registro, conteudo,
                              referencia, data_registro) VALUES
  (1, 'anotacao', 'Comecei. O narrador avisa logo que vai contar a história do jeito dele.',
      'Cap. I', '2026-09-03 21:00:00'),
  (1, 'frase', 'Olhos de ressaca.',
      'Cap. XXXII', '2026-09-10 22:30:00'),
  (1, 'reflexao', 'Fiquei pensando em quanto dá para confiar num narrador que é parte interessada.',
      NULL, '2026-09-25 23:10:00'),
  (2, 'anotacao', 'O glossário no fim do livro está salvando minha vida.',
      'p. 120', '2026-10-20 22:00:00'),
  (2, 'reflexao', 'Interessante como a água vira moeda e religião ao mesmo tempo.',
      NULL, '2026-11-18 21:40:00'),
  (3, 'reflexao', 'A cena do conselho em Valfenda funciona muito melhor do que eu lembrava.',
      '1h40min', '2026-09-21 23:55:00'),
  (4, 'anotacao', 'Fim da 2ª temporada. Ritmo bem mais lento que a 1ª, mas o final compensa.',
      'T2E13', '2026-11-05 00:30:00'),
  (7, 'anotacao', 'Pausei para montar uma árvore genealógica, estou perdido nas linhas do tempo.',
      'T1E10', '2026-07-30 22:00:00'),
  (8, 'frase', 'Stately, plump Buck Mulligan came from the stairhead.',
      'Episódio 1, primeira linha', '2026-06-06 11:00:00'),
  (8, 'reflexao', 'Vou parar por enquanto. Quero voltar com um guia de leitura do lado.',
      'Episódio 3', '2026-06-20 20:00:00');

-- ---------------------------------------------------------------------
-- Avaliações (só obras concluídas)
-- ---------------------------------------------------------------------
INSERT INTO avaliacoes (id_acompanhamento, nota, resenha_final, data_avaliacao) VALUES
  (1, 9.5, 'Releria. A ambiguidade é o ponto, e funciona até hoje.', '2026-09-25 23:30:00'),
  (3, 9.0, NULL, '2026-09-22 00:10:00'),
  (9, 4.5, 'Divertido, mas exagerado até para a franquia.', '2026-11-02 23:00:00');
