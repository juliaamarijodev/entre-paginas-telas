-- =====================================================================
-- Entre Páginas e Telas — Criação do banco de dados
-- SGBD: MariaDB 10.4 (XAMPP) — compatível com MySQL 8.0.16 ou superior
--       (versões anteriores não validam os CHECK)
-- Versão individual (sem tabela de usuários)
-- =====================================================================

DROP DATABASE IF EXISTS entre_paginas_telas;
CREATE DATABASE entre_paginas_telas
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE entre_paginas_telas;

-- ---------------------------------------------------------------------
-- 1. obras — livros, filmes e séries
--    excluido_em NULL  = obra na biblioteca
--    excluido_em preenchido = obra na lixeira (RN14 / RF24–RF26)
-- ---------------------------------------------------------------------
CREATE TABLE obras (
  id_obra               INT UNSIGNED NOT NULL AUTO_INCREMENT,
  titulo                VARCHAR(150) NOT NULL,
  tipo                  ENUM('livro', 'filme', 'serie') NOT NULL,
  autor_diretor_criador VARCHAR(120) NULL,
  ano_lancamento        SMALLINT UNSIGNED NULL,  -- YEAR só aceita 1901–2155
  descricao             TEXT NULL,
  capa_url              VARCHAR(500) NULL,
  data_cadastro         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  excluido_em           DATETIME NULL DEFAULT NULL,

  PRIMARY KEY (id_obra),
  CONSTRAINT chk_obras_titulo CHECK (TRIM(titulo) <> ''),
  CONSTRAINT chk_obras_ano CHECK (ano_lancamento IS NULL OR ano_lancamento <= 2100),

  INDEX idx_obras_titulo (titulo),
  INDEX idx_obras_autor (autor_diretor_criador),
  INDEX idx_obras_tipo (tipo),
  INDEX idx_obras_excluido (excluido_em)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 2. generos
-- ---------------------------------------------------------------------
CREATE TABLE generos (
  id_genero INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nome      VARCHAR(60)  NOT NULL,

  PRIMARY KEY (id_genero),
  CONSTRAINT uq_generos_nome UNIQUE (nome)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 3. obra_genero — resolve o N:N entre obras e gêneros
-- ---------------------------------------------------------------------
CREATE TABLE obra_genero (
  id_obra   INT UNSIGNED NOT NULL,
  id_genero INT UNSIGNED NOT NULL,

  PRIMARY KEY (id_obra, id_genero),
  CONSTRAINT fk_obra_genero_obra FOREIGN KEY (id_obra)
    REFERENCES obras (id_obra) ON DELETE CASCADE,
  CONSTRAINT fk_obra_genero_genero FOREIGN KEY (id_genero)
    REFERENCES generos (id_genero) ON DELETE RESTRICT,

  INDEX idx_obra_genero_genero (id_genero)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 4. acompanhamentos — status, datas, progresso e favorito (1:1 com obras)
-- ---------------------------------------------------------------------
CREATE TABLE acompanhamentos (
  id_acompanhamento INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_obra           INT UNSIGNED NOT NULL,
  status            ENUM('quero_consumir', 'em_andamento', 'concluido',
                         'pausado', 'abandonado')
                    NOT NULL DEFAULT 'quero_consumir',
  data_inicio       DATE NULL,
  data_conclusao    DATE NULL,
  progresso_atual   INT UNSIGNED NULL,
  progresso_total   INT UNSIGNED NULL,
  unidade_progresso VARCHAR(20) NULL,  -- valores ainda a definir (página, episódio, minuto)
  favorito          BOOLEAN NOT NULL DEFAULT FALSE,

  PRIMARY KEY (id_acompanhamento),
  CONSTRAINT uq_acompanhamentos_obra UNIQUE (id_obra),
  CONSTRAINT fk_acompanhamentos_obra FOREIGN KEY (id_obra)
    REFERENCES obras (id_obra) ON DELETE CASCADE,

  -- RN13: data de conclusão existe se, e somente se, o status é Concluído
  CONSTRAINT chk_acomp_conclusao CHECK (
    (status = 'concluido' AND data_conclusao IS NOT NULL)
    OR (status <> 'concluido' AND data_conclusao IS NULL)
  ),
  CONSTRAINT chk_acomp_datas CHECK (
    data_inicio IS NULL OR data_conclusao IS NULL OR data_conclusao >= data_inicio
  ),
  CONSTRAINT chk_acomp_progresso CHECK (
    progresso_atual IS NULL OR progresso_total IS NULL
    OR progresso_atual <= progresso_total
  ),

  INDEX idx_acomp_status (status),
  INDEX idx_acomp_favorito (favorito)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 5. registros_diario — anotações, reflexões e frases favoritas
-- ---------------------------------------------------------------------
CREATE TABLE registros_diario (
  id_registro       INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_acompanhamento INT UNSIGNED NOT NULL,
  tipo_registro     ENUM('anotacao', 'reflexao', 'frase') NOT NULL,
  conteudo          TEXT NOT NULL,
  referencia        VARCHAR(150) NULL,
  data_registro     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id_registro),
  CONSTRAINT fk_registros_acomp FOREIGN KEY (id_acompanhamento)
    REFERENCES acompanhamentos (id_acompanhamento) ON DELETE CASCADE,

  -- RN12: frase exige referência; anotação e reflexão não
  CONSTRAINT chk_registros_referencia CHECK (
    tipo_registro <> 'frase'
    OR (referencia IS NOT NULL AND TRIM(referencia) <> '')
  ),
  CONSTRAINT chk_registros_conteudo CHECK (TRIM(conteudo) <> ''),

  INDEX idx_registros_acomp_data (id_acompanhamento, data_registro),
  INDEX idx_registros_data (data_registro)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- 6. avaliacoes — no máximo uma por acompanhamento
-- ---------------------------------------------------------------------
CREATE TABLE avaliacoes (
  id_avaliacao      INT UNSIGNED NOT NULL AUTO_INCREMENT,
  id_acompanhamento INT UNSIGNED NOT NULL,
  nota              DECIMAL(3,1) NOT NULL,
  resenha_final     TEXT NULL,
  data_avaliacao    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id_avaliacao),
  CONSTRAINT uq_avaliacoes_acomp UNIQUE (id_acompanhamento),
  CONSTRAINT fk_avaliacoes_acomp FOREIGN KEY (id_acompanhamento)
    REFERENCES acompanhamentos (id_acompanhamento) ON DELETE CASCADE,

  -- RN10: nota de 0 a 10, com uma casa decimal
  CONSTRAINT chk_avaliacoes_nota CHECK (nota BETWEEN 0 AND 10)
) ENGINE = InnoDB;

-- ---------------------------------------------------------------------
-- RN09: avaliação só para obras com status Concluído.
-- A regra envolve duas tabelas, então não cabe num CHECK; usamos triggers.
-- O Back-End também deve validar isso antes de inserir (RNF05).
-- ---------------------------------------------------------------------
DELIMITER $$

CREATE TRIGGER trg_avaliacoes_bi
BEFORE INSERT ON avaliacoes
FOR EACH ROW
BEGIN
  IF (SELECT status FROM acompanhamentos
      WHERE id_acompanhamento = NEW.id_acompanhamento) <> 'concluido' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Só é possível avaliar obras com status Concluído.';
  END IF;
END$$

CREATE TRIGGER trg_avaliacoes_bu
BEFORE UPDATE ON avaliacoes
FOR EACH ROW
BEGIN
  IF (SELECT status FROM acompanhamentos
      WHERE id_acompanhamento = NEW.id_acompanhamento) <> 'concluido' THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'Só é possível avaliar obras com status Concluído.';
  END IF;
END$$

DELIMITER ;

-- ---------------------------------------------------------------------
-- RN14: exclusão definitiva automática após 30 dias na lixeira.
-- O ON DELETE CASCADE apaga gêneros vinculados, acompanhamento,
-- registros do diário e avaliação junto com a obra.
-- Requer o agendador de eventos ligado:  SET GLOBAL event_scheduler = ON;
-- (se não tiver permissão para isso, rode o DELETE abaixo pelo Back-End,
--  por exemplo uma vez por dia ao iniciar o servidor)
-- ---------------------------------------------------------------------
CREATE EVENT IF NOT EXISTS evt_limpar_lixeira
ON SCHEDULE EVERY 1 DAY
STARTS CURRENT_TIMESTAMP
DO
  DELETE FROM obras
  WHERE excluido_em IS NOT NULL
    AND excluido_em < NOW() - INTERVAL 30 DAY;
