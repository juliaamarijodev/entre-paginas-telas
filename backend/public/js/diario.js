const NOMES_REGISTRO = { anotacao: 'Anotação', reflexao: 'Reflexão', frase: 'Frase favorita' };

const formFiltros = document.querySelector('#form-filtros');
const listaRegistros = document.querySelector('#lista-registros');
const templateRegistro = document.querySelector('#template-registro');
const diarioVazio = document.querySelector('#diario-vazio');

const TEXTO_VAZIO_PADRAO = diarioVazio.textContent.trim();
let numeroDaBusca = 0; // evita que uma resposta antiga sobrescreva uma nova

// Esta página não tem uma área de mensagem pronta, então criamos uma quando precisar
function mostrarErro(texto) {
  let mensagem = document.querySelector('#mensagem');
  if (!mensagem) {
    mensagem = document.createElement('div');
    mensagem.id = 'mensagem';
    mensagem.setAttribute('role', 'status');
    mensagem.setAttribute('aria-live', 'polite');
    document.querySelector('.texto-suave').after(mensagem);
  }
  mensagem.textContent = texto;
  mensagem.className = 'mensagem mensagem--erro';
  mensagem.hidden = false;
}

// '2026-11-18 21:40:00' vira '18/11/2026 · 21:40'
function formatarDataHora(texto) {
  const [data, hora] = texto.split(' ');
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano} · ${hora.slice(0, 5)}`;
}

function desenhar(registros) {
  listaRegistros.innerHTML = '';

  for (const registro of registros) {
    const item = templateRegistro.content.cloneNode(true);

    item.querySelector('li').classList.add(`registro--${registro.tipo_registro}`);

    const obra = item.querySelector('[data-campo="obra"]');
    obra.textContent = registro.titulo_obra;
    obra.href = `obra.html?id=${registro.id_obra}`;

    item.querySelector('[data-campo="tipo"]').textContent = NOMES_REGISTRO[registro.tipo_registro];

    const data = item.querySelector('[data-campo="data"]');
    data.textContent = formatarDataHora(registro.data_registro);
    data.dateTime = registro.data_registro.replace(' ', 'T');

    item.querySelector('[data-campo="conteudo"]').textContent =
      registro.tipo_registro === 'frase' ? `“${registro.conteudo}”` : registro.conteudo;

    const referencia = item.querySelector('[data-campo="referencia"]');
    referencia.textContent = registro.referencia ?? '';
    referencia.hidden = !registro.referencia;

    listaRegistros.appendChild(item);
  }

  const haFiltros = [...new FormData(formFiltros).values()].some((valor) => valor !== '');
  diarioVazio.textContent = haFiltros
    ? 'Nenhum registro encontrado com esses filtros.'
    : 'Seu diário ainda está em branco. Para escrever, abra a página de uma obra.';
  diarioVazio.hidden = registros.length > 0;
}

async function carregarDiario() {
  const minhaBusca = ++numeroDaBusca;

  // Só entra na busca o que estiver preenchido: ?tipo_registro=frase&tipo=livro
  const parametros = new URLSearchParams();
  for (const [campo, valor] of new FormData(formFiltros)) {
    if (valor !== '') parametros.set(campo, valor);
  }

  try {
    const resposta = await fetch(`/api/diario?${parametros}`);
    if (!resposta.ok) throw new Error('Erro ao buscar o diário');
    const registros = await resposta.json();

    if (minhaBusca !== numeroDaBusca) return; // chegou uma busca mais nova, ignora esta

    const mensagem = document.querySelector('#mensagem');
    if (mensagem) mensagem.hidden = true;
    desenhar(registros);
  } catch (erro) {
    console.error(erro);
    mostrarErro('Não foi possível carregar o diário. Confira se o servidor está ligado.');
  }
}

// Enter no formulário não deve recarregar a página
formFiltros.addEventListener('submit', (evento) => evento.preventDefault());
formFiltros.addEventListener('change', carregarDiario);

carregarDiario();