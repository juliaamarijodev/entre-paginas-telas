const pool = require('../config/db');
const AppError = require('../utils/AppError');

// Avaliação de uma obra (ou null se não tiver)
async function buscarPorObra(idObra) {
  const [linhas] = await pool.query(
    `SELECT av.id_avaliacao, av.nota, av.resenha_final, av.data_avaliacao
     FROM avaliacoes av
     JOIN acompanhamentos a ON a.id_acompanhamento = av.id_acompanhamento
     JOIN obras o ON o.id_obra = a.id_obra
     WHERE a.id_obra = ? AND o.excluido_em IS NULL`,
    [idObra]
  );
  return linhas[0] ?? null;
}

// Cria a avaliação ou, se já existir, atualiza (só 1 por obra).
// Devolve null se a obra não existir ou estiver na lixeira.
async function salvar(idObra, dados) {
  const [acompanhamentos] = await pool.query(
    `SELECT a.id_acompanhamento, a.status
     FROM acompanhamentos a
     JOIN obras o ON o.id_obra = a.id_obra
     WHERE a.id_obra = ? AND o.excluido_em IS NULL`,
    [idObra]
  );
  if (acompanhamentos.length === 0) return null;

  const { id_acompanhamento, status } = acompanhamentos[0];

  // RN09: só avalia obra concluída
  if (status !== 'concluido') {
    throw new AppError(400, 'Só é possível avaliar obras com status Concluído.');
  }

  await pool.query(
    `INSERT INTO avaliacoes (id_acompanhamento, nota, resenha_final)
     VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE nota = VALUES(nota), resenha_final = VALUES(resenha_final)`,
    [id_acompanhamento, dados.nota, dados.resenha_final]
  );

  return buscarPorObra(idObra);
}

// Exclui a avaliação. Devolve false se não existia.
async function excluir(idObra) {
  const [resultado] = await pool.query(
    `DELETE av FROM avaliacoes av
     JOIN acompanhamentos a ON a.id_acompanhamento = av.id_acompanhamento
     JOIN obras o ON o.id_obra = a.id_obra
     WHERE a.id_obra = ? AND o.excluido_em IS NULL`,
    [idObra]
  );
  return resultado.affectedRows > 0;
}

module.exports = { buscarPorObra, salvar, excluir };