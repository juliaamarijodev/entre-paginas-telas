const pool = require('../config/db');

async function listar() {
const [linhas] = await pool.query(`SELECT
    o.id_obra, o.titulo, o.tipo, o.autor_diretor_criador,
    o.ano_lancamento, o.data_cadastro,
    a.status, a.favorito, a.progresso_atual, a.progresso_total, a.unidade_progresso
    FROM obras o
    JOIN acompanhamentos a ON o.id_obra = a.id_obra
    WHERE o.excluido_em IS NULL
    ORDER BY o.data_cadastro DESC`);  // o SELECT das obras, com JOIN na tabela de acompanhamentos, em ordem decrescente de data de cadastro
    return linhas;
    }
module.exports = {listar};