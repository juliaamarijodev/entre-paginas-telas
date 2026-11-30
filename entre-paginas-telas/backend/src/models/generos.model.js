const pool = require('../config/db');

async function listar() {
  const [linhas] = await pool.query('SELECT id_genero, nome FROM generos ORDER BY nome');  // o SELECT dos gêneros, em ordem alfabética
  return linhas;
}

module.exports = { listar };