-- CreateTable
CREATE TABLE `obras` (
    `id_obra` INTEGER NOT NULL AUTO_INCREMENT,
    `titulo` VARCHAR(150) NOT NULL,
    `tipo` ENUM('livro', 'filme', 'serie') NOT NULL,
    `autor_diretor_criador` VARCHAR(120) NULL,
    `ano_lancamento` SMALLINT NULL,
    `descricao` TEXT NULL,
    `capa_url` VARCHAR(500) NULL,
    `data_cadastro` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `excluido_em` DATETIME(3) NULL,

    INDEX `obras_titulo_idx`(`titulo`),
    INDEX `obras_tipo_idx`(`tipo`),
    INDEX `obras_excluido_em_idx`(`excluido_em`),
    PRIMARY KEY (`id_obra`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `generos` (
    `id_genero` INTEGER NOT NULL AUTO_INCREMENT,
    `nome` VARCHAR(60) NOT NULL,

    UNIQUE INDEX `generos_nome_key`(`nome`),
    PRIMARY KEY (`id_genero`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `obra_genero` (
    `id_obra` INTEGER NOT NULL,
    `id_genero` INTEGER NOT NULL,

    INDEX `obra_genero_id_genero_idx`(`id_genero`),
    PRIMARY KEY (`id_obra`, `id_genero`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `acompanhamentos` (
    `id_acompanhamento` INTEGER NOT NULL AUTO_INCREMENT,
    `id_obra` INTEGER NOT NULL,
    `status` ENUM('quero_consumir', 'em_andamento', 'concluido', 'pausado', 'abandonado') NOT NULL DEFAULT 'quero_consumir',
    `data_inicio` DATE NULL,
    `data_conclusao` DATE NULL,
    `progresso_atual` INTEGER NULL,
    `progresso_total` INTEGER NULL,
    `unidade_progresso` VARCHAR(20) NULL,
    `favorito` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `acompanhamentos_id_obra_key`(`id_obra`),
    INDEX `acompanhamentos_status_idx`(`status`),
    INDEX `acompanhamentos_favorito_idx`(`favorito`),
    PRIMARY KEY (`id_acompanhamento`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `registros_diario` (
    `id_registro` INTEGER NOT NULL AUTO_INCREMENT,
    `id_acompanhamento` INTEGER NOT NULL,
    `tipo_registro` ENUM('anotacao', 'reflexao', 'frase') NOT NULL,
    `conteudo` TEXT NOT NULL,
    `referencia` VARCHAR(150) NULL,
    `data_registro` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `registros_diario_id_acompanhamento_data_registro_idx`(`id_acompanhamento`, `data_registro`),
    PRIMARY KEY (`id_registro`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `avaliacoes` (
    `id_avaliacao` INTEGER NOT NULL AUTO_INCREMENT,
    `id_acompanhamento` INTEGER NOT NULL,
    `nota` DECIMAL(3, 1) NOT NULL,
    `resenha_final` TEXT NULL,
    `data_avaliacao` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `avaliacoes_id_acompanhamento_key`(`id_acompanhamento`),
    PRIMARY KEY (`id_avaliacao`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `obra_genero` ADD CONSTRAINT `obra_genero_id_obra_fkey` FOREIGN KEY (`id_obra`) REFERENCES `obras`(`id_obra`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `obra_genero` ADD CONSTRAINT `obra_genero_id_genero_fkey` FOREIGN KEY (`id_genero`) REFERENCES `generos`(`id_genero`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `acompanhamentos` ADD CONSTRAINT `acompanhamentos_id_obra_fkey` FOREIGN KEY (`id_obra`) REFERENCES `obras`(`id_obra`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `registros_diario` ADD CONSTRAINT `registros_diario_id_acompanhamento_fkey` FOREIGN KEY (`id_acompanhamento`) REFERENCES `acompanhamentos`(`id_acompanhamento`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `avaliacoes` ADD CONSTRAINT `avaliacoes_id_acompanhamento_fkey` FOREIGN KEY (`id_acompanhamento`) REFERENCES `acompanhamentos`(`id_acompanhamento`) ON DELETE CASCADE ON UPDATE CASCADE;
