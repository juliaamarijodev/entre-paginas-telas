const pool = require('../config/db');
const AppError = require('../utils/AppError');
const { aplicarRegrasDeStatus } = require('../utils/status');

// Atualiza status, datas e progresso. Devolve false se a obra não existir ou estiver na lixeira.
async function atualizar(idObra, dados) {
  const [linhas] = await pool.query(
    `SELECT a.status, a.data_inicio, a.data_conclusao
     FROM acompanhamentos a
     JOIN obras o ON o.id_obra = a.id_obra
     WHERE a.id_obra = ? AND o.excluido_em IS NULL`,
    [idObra]
  );
  if (linhas.length === 0) return false;
  const atual = linhas[0];

  // RN13: as datas se ajustam sozinhas conforme o status
  const datas = aplicarRegrasDeStatus(dados.status, {
    status: atual.status,
    data_inicio: dados.data_inicio ?? null,
    data_conclusao: atual.data_conclusao,
  });

  if (datas.data_inicio && datas.data_conclusao && datas.data_inicio > datas.data_conclusao) {
    throw new AppError(400, 'A data de início não pode ser depois da data de conclusão.');
  }

  await pool.query(
    `UPDATE acompanhamentos
     SET status = ?, data_inicio = ?, data_conclusao = ?,
         progresso_atual = ?, progresso_total = ?, unidade_progresso = ?
     WHERE id_obra = ?`,
    [
      dados.status,
      datas.data_inicio,
      datas.data_conclusao,
      dados.progresso_atual ?? null,
      dados.progresso_total ?? null,
      dados.unidade_progresso ?? null,
      idObra,
    ]
  );
  return true;
}

// Marca ou desmarca como favorita (independe da avaliação)
async function definirFavorito(idObra, favorito) {
  const [existe] = await pool.query(
    'SELECT id_obra FROM obras WHERE id_obra = ? AND excluido_em IS NULL',
    [idObra]
  );
  if (existe.length === 0) return false;

  await pool.query(
    'UPDATE acompanhamentos SET favorito = ? WHERE id_obra = ?',
    [favorito ? 1 : 0, idObra]
  );
  return true;
}

module.exports = { atualizar, definirFavorito };