const NOMES_REGISTRO = { anotacao: 'Anotação', reflexao: 'Reflexão', frase: 'Frase favorita' };

const listaRecentes = document.querySelector('#lista-recentes');
const templateRegistro = document.querySelector('#template-registro');
const recentesVazio = document.querySelector('#recentes-vazio');

// Esta página não tem uma área de mensagem pronta, então criamos uma quando precisar
function mostrarErro(texto) {
  let mensagem = document.querySelector('#mensagem');
  if (!mensagem) {
    mensagem = document.createElement('div');
    mensagem.id = 'mensagem';
    mensagem.setAttribute('role', 'status');
    mensagem.setAttribute('aria-live', 'polite');
    document.querySelector('.topo-pagina').after(mensagem);
  }
  mensagem.textContent = texto;
  mensagem.className = 'mensagem mensagem--erro';
  mensagem.hidden = false;
}

// '2026-11-18 21:40:00' vira '18/11/2026'
function formatarData(texto) {
  const [ano, mes, dia] = texto.split(' ')[0].split('-');
  return `${dia}/${mes}/${ano}`;
}

// Coloca um número no indicador que tem aquele id
function mostrarNumero(id, valor) {
  const elemento = document.querySelector(`#${id}`);
  if (elemento) elemento.textContent = valor;
}

// ---------- Números ----------

function desenharPainel(painel) {
  mostrarNumero('total-obras', painel.total);
  mostrarNumero('total-favoritas', painel.favoritas);
  mostrarNumero('total-avaliadas', painel.avaliadas);

  mostrarNumero('total-livros', painel.tipos.livro);
  mostrarNumero('total-filmes', painel.tipos.filme);
  mostrarNumero('total-series', painel.tipos.serie);

  // total-quero_consumir, total-em_andamento, total-concluido...
  for (const [status, quantidade] of Object.entries(painel.status)) {
    mostrarNumero(`total-${status}`, quantidade);
  }
}

// ---------- Registros recentes ----------

function desenharRecentes(registros) {
  listaRecentes.innerHTML = '';

  for (const registro of registros) {
    const item = templateRegistro.content.cloneNode(true);

    item.querySelector('li').classList.add(`registro--${registro.tipo_registro}`);

    const obra = item.querySelector('[data-campo="obra"]');
    obra.textContent = registro.titulo_obra;
    obra.href = `obra.html?id=${registro.id_obra}`;

    item.querySelector('[data-campo="tipo"]').textContent = NOMES_REGISTRO[registro.tipo_registro];

    const data = item.querySelector('[data-campo="data"]');
    data.textContent = formatarData(registro.data_registro);
    data.dateTime = registro.data_registro.replace(' ', 'T');

    item.querySelector('[data-campo="conteudo"]').textContent =
      registro.tipo_registro === 'frase' ? `“${registro.conteudo}”` : registro.conteudo;

    const referencia = item.querySelector('[data-campo="referencia"]');
    referencia.textContent = registro.referencia ?? '';
    referencia.hidden = !registro.referencia;

    listaRecentes.appendChild(item);
  }

  recentesVazio.hidden = registros.length > 0;
}

// ---------- Início ----------

async function carregar() {
  try {
    // As duas buscas acontecem ao mesmo tempo
    const [respostaPainel, respostaRecentes] = await Promise.all([
      fetch('/api/painel'),
      fetch('/api/diario?limite=5'),
    ]);
    if (!respostaPainel.ok || !respostaRecentes.ok) throw new Error('Erro ao buscar dados');

    desenharPainel(await respostaPainel.json());
    desenharRecentes(await respostaRecentes.json());
  } catch (erro) {
    console.error(erro);
    mostrarErro('Não foi possível carregar o painel. Confira se o servidor está ligado.');
  }
}

carregar();