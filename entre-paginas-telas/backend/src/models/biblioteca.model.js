const pool = require('../config/db');

// Consulta a biblioteca aplicando só os filtros que vieram preenchidos.
// Obras na lixeira nunca aparecem.
async function consultar(filtros) {
  const condicoes = ['o.excluido_em IS NULL'];
  const valores = [];

  if (filtros.busca) {
    // Escapa % e _ para que sejam tratados como letras comuns
    const termo = `%${filtros.busca.replace(/[\\%_]/g, '\\$&')}%`;
    condicoes.push('(o.titulo LIKE ? OR o.autor_diretor_criador LIKE ?)');
    valores.push(termo, termo);
  }
  if (filtros.tipo) {
    condicoes.push('o.tipo = ?');
    valores.push(filtros.tipo);
  }
  if (filtros.status) {
    condicoes.push('a.status = ?');
    valores.push(filtros.status);
  }
  if (filtros.genero) {
    condicoes.push(
      'EXISTS (SELECT 1 FROM obra_genero og WHERE og.id_obra = o.id_obra AND og.id_genero = ?)'
    );
    valores.push(filtros.genero);
  }
  if (filtros.favorito === 'true') {
    condicoes.push('a.favorito = 1');
  }
  if (filtros.avaliada === 'true') {
    condicoes.push('av.id_avaliacao IS NOT NULL');
  }

  // O texto do ORDER BY vem desta lista fixa, nunca direto do usuário
  const ORDENS = {
    recentes: 'o.data_cadastro DESC, o.id_obra DESC',
    antigas: 'o.data_cadastro ASC, o.id_obra ASC',
    titulo: 'o.titulo ASC',
  };
  const ordem = ORDENS[filtros.ordem] ?? ORDENS.recentes;

  const [linhas] = await pool.query(
    `SELECT o.id_obra, o.titulo, o.tipo, o.autor_diretor_criador, o.ano_lancamento,
            o.capa_url, a.status, a.favorito, av.nota
     FROM obras o
     JOIN acompanhamentos a ON a.id_obra = o.id_obra
     LEFT JOIN avaliacoes av ON av.id_acompanhamento = a.id_acompanhamento
     WHERE ${condicoes.join(' AND ')}
     ORDER BY ${ordem}`,
    valores
  );
  return linhas;
}

module.exports = { consultar };