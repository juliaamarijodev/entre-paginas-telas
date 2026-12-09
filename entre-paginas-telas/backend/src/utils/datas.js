const FUSO = 'America/Sao_Paulo';

// 'sv-SE' escreve a data no formato 2026-11-22 10:00:00
const formatadorDataHora = new Intl.DateTimeFormat('sv-SE', {
  timeZone: FUSO,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hourCycle: 'h23',
});

// Date -> '2026-11-22 10:00:00' (horário de Brasília). Aceita null.
function dataHora(data) {
  return data ? formatadorDataHora.format(data) : null;
}

// Coluna só com data (DATE) -> '2026-09-25'. Aceita null.
function soData(data) {
  return data ? data.toISOString().slice(0, 10) : null;
}

// '2026-09-25' -> Date, para gravar numa coluna DATE. Aceita null.
function paraData(texto) {
  return texto ? new Date(`${texto}T00:00:00.000Z`) : null;
}

module.exports = { dataHora, soData, paraData };