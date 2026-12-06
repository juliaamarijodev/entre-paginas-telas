const pool = require('../config/db');

// Manda a obra para a lixeira. Devolve false se não existir ou se já estiver lá.
async function enviar(idObra) {
  const [resultado] = await pool.query(
    'UPDATE obras SET excluido_em = NOW() WHERE id_obra = ? AND excluido_em IS NULL',
    [idObra]
  );
  return resultado.affectedRows > 0;
}

// Obras na lixeira, as mais recentes primeiro, com os dias que faltam (RN14: 30 dias)
async function listar() {
  const [linhas] = await pool.query(
    `SELECT id_obra, titulo, tipo, excluido_em,
            GREATEST(0, 30 - TIMESTAMPDIFF(DAY, excluido_em, NOW())) AS dias_restantes
     FROM obras
     WHERE excluido_em IS NOT NULL
     ORDER BY excluido_em DESC, id_obra DESC`
  );
  return linhas;
}

// Tira a obra da lixeira. Devolve false se ela não estiver lá.
async function restaurar(idObra) {
  const [resultado] = await pool.query(
    'UPDATE obras SET excluido_em = NULL WHERE id_obra = ? AND excluido_em IS NOT NULL',
    [idObra]
  );
  return resultado.affectedRows > 0;
}

// Exclui de vez. O ON DELETE CASCADE apaga também acompanhamento, diário e avaliação.
// Só vale para obras que já estão na lixeira.
async function excluirDefinitivamente(idObra) {
  const [resultado] = await pool.query(
    'DELETE FROM obras WHERE id_obra = ? AND excluido_em IS NOT NULL',
    [idObra]
  );
  return resultado.affectedRows > 0;
}

module.exports = { enviar, listar, restaurar, excluirDefinitivamente };