const pool = require('../config/db');

const { aplicarRegrasDeStatus } = require('../utils/status');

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

async function cadastrar(dados) {
  const conexao = await pool.getConnection();
  try {
    await conexao.beginTransaction();

    const [resultado] = await conexao.query(
      `INSERT INTO obras (titulo, tipo, autor_diretor_criador, ano_lancamento, descricao, capa_url)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        dados.titulo,
        dados.tipo,
        dados.autor_diretor_criador ?? null,
        dados.ano_lancamento ?? null,
        dados.descricao ?? null,
        dados.capa_url ?? null,
      ]
    );
    const idNovo = resultado.insertId;

    const status = dados.status || 'quero_consumir';
    const datas = aplicarRegrasDeStatus(status);
    // concluído sem data de início: o CHECK compara as duas datas, então a de início fica igual à de conclusão
    if (status === 'concluido' && !datas.data_inicio) {
      datas.data_inicio = datas.data_conclusao;
    }

    await conexao.query(
      `INSERT INTO acompanhamentos
         (id_obra, status, data_inicio, data_conclusao, progresso_total, unidade_progresso)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        idNovo,
        status,
        datas.data_inicio,
        datas.data_conclusao,
        dados.progresso_total ?? null,
        dados.unidade_progresso ?? null,
      ]
    );

    for (const idGenero of dados.generos ?? []) {
      await conexao.query(
        'INSERT INTO obra_genero (id_obra, id_genero) VALUES (?, ?)',
        [idNovo, idGenero]
      );
    }

    await conexao.commit();
    return idNovo;
  } catch (erro) {
    await conexao.rollback();
    throw erro;
  } finally {
    conexao.release();
  }
}

module.exports = { listar, cadastrar };