const prisma = require('../config/prisma');
const { dataHora } = require('../utils/datas');

// Só estes campos vão para o front
const CAMPOS = {
  id_registro: true,
  tipo_registro: true,
  conteudo: true,
  referencia: true,
  data_registro: true,
};

// A data vem do Prisma como objeto Date; o front espera texto
function formatar(registro) {
  return { ...registro, data_registro: dataHora(registro.data_registro) };
}

// Busca um registro, desde que a obra dele não esteja na lixeira
async function buscarPorId(idRegistro) {
  const registro = await prisma.registroDiario.findFirst({
    where: { id_registro: idRegistro, acompanhamento: { obra: { excluido_em: null } } },
    select: CAMPOS,
  });
  return registro ? formatar(registro) : null;
}

// Registros de uma obra, do mais recente para o mais antigo (RN07)
async function listarPorObra(idObra) {
  const acompanhamento = await prisma.acompanhamento.findFirst({
    where: { id_obra: idObra },
    select: { id_acompanhamento: true },
  });
  if (!acompanhamento) return [];

  const registros = await prisma.registroDiario.findMany({
    where: { id_acompanhamento: acompanhamento.id_acompanhamento },
    select: CAMPOS,
    orderBy: [{ data_registro: 'desc' }, { id_registro: 'desc' }],
  });

  return registros.map((registro) => formatar(registro));
}

// Cria um registro na obra. Devolve null se a obra não existir ou estiver na lixeira.
async function criar(idObra, dados) {
  const acompanhamento = await prisma.acompanhamento.findFirst({
    where: { id_obra: idObra, obra: { excluido_em: null } },
    select: { id_acompanhamento: true },
  });
  if (!acompanhamento) return null;

  const registro = await prisma.registroDiario.create({
    data: {
      id_acompanhamento: acompanhamento.id_acompanhamento,
      tipo_registro: dados.tipo_registro,
      conteudo: dados.conteudo,
      referencia: dados.referencia,
    },
    select: CAMPOS,
  });
  return formatar(registro);
}

// Edita tipo, texto e referência. A data de criação NÃO muda. Devolve null se não achar.
async function atualizar(idRegistro, dados) {
  if (!(await buscarPorId(idRegistro))) return null;

  const registro = await prisma.registroDiario.update({
    where: { id_registro: idRegistro },
    data: {
      tipo_registro: dados.tipo_registro,
      conteudo: dados.conteudo,
      referencia: dados.referencia,
    },
    select: CAMPOS,
  });
  return formatar(registro);
}

// Exclui o registro. Devolve false se não achar.
async function excluir(idRegistro) {
  const resultado = await prisma.registroDiario.deleteMany({
    where: { id_registro: idRegistro, acompanhamento: { obra: { excluido_em: null } } },
  });
  return resultado.count > 0;
}

module.exports = { buscarPorId, listarPorObra, criar, atualizar, excluir };