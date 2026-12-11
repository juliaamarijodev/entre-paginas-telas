const pool = require('../config/db');

// Busca um registro, desde que a obra dele não esteja na lixeira
async function buscarPorId(idRegistro) {
  const [linhas] = await pool.query(
    `SELECT r.id_registro, r.tipo_registro, r.conteudo, r.referencia, r.data_registro
     FROM registros_diario r
     JOIN acompanhamentos a ON a.id_acompanhamento = r.id_acompanhamento
     JOIN obras o ON o.id_obra = a.id_obra
     WHERE r.id_registro = ? AND o.excluido_em IS NULL`,
    [idRegistro]
  );
  return linhas[0] ?? null;
}

// Registros de uma obra, do mais recente para o mais antigo (RN07)
async function listarPorObra(idObra) {
  const [linhas] = await pool.query(
    `SELECT r.id_registro, r.tipo_registro, r.conteudo, r.referencia, r.data_registro
     FROM registros_diario r
     JOIN acompanhamentos a ON a.id_acompanhamento = r.id_acompanhamento
     WHERE a.id_obra = ?
     ORDER BY r.data_registro DESC, r.id_registro DESC`,
    [idObra]
  );
  return linhas;
}

// Cria um registro na obra. Devolve null se a obra não existir ou estiver na lixeira.
async function criar(idObra, dados) {
  const [acompanhamento] = await pool.query(
    `SELECT a.id_acompanhamento
     FROM acompanhamentos a
     JOIN obras o ON o.id_obra = a.id_obra
     WHERE a.id_obra = ? AND o.excluido_em IS NULL`,
    [idObra]
  );
  if (acompanhamento.length === 0) return null;

  const [resultado] = await pool.query(
    `INSERT INTO registros_diario (id_acompanhamento, tipo_registro, conteudo, referencia)
     VALUES (?, ?, ?, ?)`,
    [acompanhamento[0].id_acompanhamento, dados.tipo_registro, dados.conteudo, dados.referencia]
  );
  return buscarPorId(resultado.insertId);
}

// Edita tipo, texto e referência. A data de criação NÃO muda. Devolve null se não achar.
async function atualizar(idRegistro, dados) {
  if (!(await buscarPorId(idRegistro))) return null;

  await pool.query(
    'UPDATE registros_diario SET tipo_registro = ?, conteudo = ?, referencia = ? WHERE id_registro = ?',
    [dados.tipo_registro, dados.conteudo, dados.referencia, idRegistro]
  );
  return buscarPorId(idRegistro);
}

// Exclui o registro. Devolve false se não achar.
async function excluir(idRegistro) {
  if (!(await buscarPorId(idRegistro))) return false;

  await pool.query('DELETE FROM registros_diario WHERE id_registro = ?', [idRegistro]);
  return true;
}

module.exports = { buscarPorId, listarPorObra, criar, atualizar, excluir };