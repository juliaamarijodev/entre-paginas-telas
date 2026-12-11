require('dotenv').config();

const app = require('./src/app');
const pool = require('./src/config/db');

const PORT = Number(process.env.PORT) || 3000;
const UM_DIA = 24 * 60 * 60 * 1000;

// RN14: apaga obras que estão há mais de 30 dias na lixeira.
// Funciona mesmo que o event_scheduler do banco esteja desligado.
async function limparLixeira() {
  try {
    const [resultado] = await pool.query(
      'DELETE FROM obras WHERE excluido_em IS NOT NULL AND excluido_em < NOW() - INTERVAL 30 DAY'
    );
    const removidas = resultado.affectedRows;
    if (removidas > 0) console.log(`Lixeira: ${removidas} obra(s) excluída(s) definitivamente.`);
  } catch (err) {
    console.error('Falha ao limpar a lixeira:', err.message);
  }
}

async function iniciar() {
  try {
    await pool.query('SELECT 1');
    console.log('Conectado ao banco de dados.');
  } catch (err) {
    console.error('Não foi possível conectar ao banco. Confira se o MySQL do XAMPP está ligado e se o .env está correto.');
    console.error(err.message);
    process.exit(1);
  }

  await limparLixeira();
  setInterval(limparLixeira, UM_DIA);

  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

iniciar();


