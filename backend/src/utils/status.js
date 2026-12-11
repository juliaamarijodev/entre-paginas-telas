// Regras de status e datas do acompanhamento (RN03 e RN13).
// Fica separado porque será reutilizado pelo módulo de acompanhamento.

const STATUS = ['quero_consumir', 'em_andamento', 'concluido', 'pausado', 'abandonado'];

// Data de hoje no fuso do servidor, no formato do banco (AAAA-MM-DD).
function hoje() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/**
 * Calcula as datas depois de uma mudança de status.
 * - Em andamento: preenche a data de início com hoje, se ainda não houver.
 * - Concluído: preenche a data de conclusão com hoje ao entrar nesse status.
 * - Qualquer outro status: apaga a data de conclusão.
 *
 * @param {string} novoStatus
 * @param {{status?: string, data_inicio?: string|null, data_conclusao?: string|null}} atual
 * @returns {{data_inicio: string|null, data_conclusao: string|null}}
 */
function aplicarRegrasDeStatus(novoStatus, atual = {}) {
  let dataInicio = atual.data_inicio || null;
  let dataConclusao = atual.data_conclusao || null;

  if (novoStatus === 'em_andamento' && !dataInicio) {
    dataInicio = hoje();
  }

  if (novoStatus === 'concluido') {
    if (atual.status !== 'concluido' || !dataConclusao) {
      dataConclusao = hoje();
    }
  } else {
    dataConclusao = null;
  }

  return { data_inicio: dataInicio, data_conclusao: dataConclusao };
}

module.exports = { STATUS, hoje, aplicarRegrasDeStatus };
