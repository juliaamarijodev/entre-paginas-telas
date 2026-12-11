require('dotenv').config();

const app = require('./src/app');
const prisma = require('./src/config/prisma');

const PORT = Number(process.env.PORT) || 3000;
const UM_DIA = 24 * 60 * 60 * 1000;
const DIAS_NA_LIXEIRA = 30;

// RN14: apaga as obras que estão há mais de 30 dias na lixeira.
async function limparLixeira() {
  try {
    const limite = new Date(Date.now() - DIAS_NA_LIXEIRA * UM_DIA);
    const resultado = await prisma.obra.deleteMany({
      where: { excluido_em: { lt: limite } },
    });
    if (resultado.count > 0) {
      console.log(`Lixeira: ${resultado.count} obra(s) excluída(s) definitivamente.`);
    }
  } catch (erro) {
    console.error('Falha ao limpar a lixeira:', erro.message);
  }
}

async function iniciar() {
  try {
    await prisma.$connect();
    console.log('Conectado ao banco de dados.');
  } catch (erro) {
    console.error('Não foi possível conectar ao banco. Confira se o MySQL do XAMPP está ligado e se a DATABASE_URL do .env está correta.');
    console.error(erro.message);
    process.exit(1);
  }

  await limparLixeira();
  setInterval(limparLixeira, UM_DIA);

  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}

// Fecha a conexão com o banco ao parar o servidor
for (const sinal of ['SIGINT', 'SIGTERM']) {
  process.on(sinal, async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

iniciar();