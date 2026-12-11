const NOMES_TIPO = { livro: 'Livro', filme: 'Filme', serie: 'Série' };
const NOMES_STATUS = {
  quero_consumir: 'Quero consumir',
  em_andamento: 'Em andamento',
  concluido: 'Concluído',
  pausado: 'Pausado',
  abandonado: 'Abandonado',
};

const formFiltros = document.querySelector('#form-filtros');
const selectOrdem = document.querySelector('#ordem');
const selectGenero = document.querySelector('#filtro-genero');
const listaObras = document.querySelector('#lista-obras');
const templateCard = document.querySelector('#template-card-obra');
const totalObras = document.querySelector('#total-obras');
const listaVazia = document.querySelector('#lista-vazia');
const mensagem = document.querySelector('#mensagem');

// Os links do Início chegam assim: biblioteca.html?tipo=livro
const parametrosDaUrl = new URLSearchParams(window.location.search);
const somenteAvaliadas = parametrosDaUrl.get('avaliada') === 'true';

const TEXTO_VAZIO_PADRAO = listaVazia.textContent.trim();
let temporizadorBusca = null;
let numeroDaBusca = 0; // evita que uma resposta antiga sobrescreva uma nova

// ---------- Utilitários ----------

function mostrarErro(texto) {
  mensagem.textContent = texto;
  mensagem.className = 'mensagem mensagem--erro';
  mensagem.hidden = false;
}

// 9.5 vira "9,5"
function formatarNota(nota) {
  return nota.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function mostrarEstadoFavorito(botao, ehFavorita) {
  botao.setAttribute('aria-pressed', String(ehFavorita));
  botao.setAttribute('aria-label', ehFavorita ? 'Remover dos favoritos' : 'Marcar como favorita');
}

// Monta o texto da busca: ?tipo=livro&ordem=titulo (só o que estiver preenchido)
function montarConsulta() {
  const parametros = new URLSearchParams();

  for (const [campo, valor] of new FormData(formFiltros)) {
    if (String(valor).trim() !== '') parametros.set(campo, String(valor).trim());
  }
  parametros.set('ordem', selectOrdem.value);
  if (somenteAvaliadas) parametros.set('avaliada', 'true');

  return parametros.toString();
}

function haFiltrosAtivos() {
  return [...new FormData(formFiltros).values()].some((v) => String(v).trim() !== '') || somenteAvaliadas;
}

// ---------- Lista ----------

function desenhar(obras) {
  listaObras.innerHTML = '';

  for (const obra of obras) {
    const card = templateCard.content.cloneNode(true);

    card.querySelector('article').dataset.id = obra.id_obra;
    card.querySelector('[data-campo="tipo"]').textContent = NOMES_TIPO[obra.tipo];

    const link = card.querySelector('[data-campo="link"]');
    link.textContent = obra.titulo;
    link.href = `obra.html?id=${obra.id_obra}`;

    const autor = card.querySelector('[data-campo="autor"]');
    const partes = [obra.autor_diretor_criador, obra.ano_lancamento].filter(Boolean);
    autor.textContent = partes.join(' · ');
    autor.hidden = partes.length === 0;

    const status = card.querySelector('[data-campo="status"]');
    status.textContent = NOMES_STATUS[obra.status];
    status.classList.add(`status--${obra.status}`);

    const extra = card.querySelector('[data-campo="extra"]');
    extra.textContent = obra.nota !== null ? `Nota ${formatarNota(obra.nota)}` : '';
    extra.hidden = obra.nota === null;

    mostrarEstadoFavorito(card.querySelector('[data-campo="favorito"]'), obra.favorito === 1);

    listaObras.appendChild(card);
  }

  totalObras.textContent = obras.length;

  listaVazia.textContent = haFiltrosAtivos()
    ? 'Nenhuma obra encontrada com esses filtros.'
    : TEXTO_VAZIO_PADRAO;
  listaVazia.hidden = obras.length > 0;
}

async function carregarObras() {
  const minhaBusca = ++numeroDaBusca;

  try {
    const resposta = await fetch(`/api/obras?${montarConsulta()}`);
    if (!resposta.ok) throw new Error('Erro ao buscar obras');
    const obras = await resposta.json();

    if (minhaBusca !== numeroDaBusca) return; // chegou uma busca mais nova, ignora esta

    mensagem.hidden = true;
    desenhar(obras);
  } catch (erro) {
    console.error(erro);
    mostrarErro('Não foi possível carregar as obras. Confira se o servidor está ligado.');
  }
}

// ---------- Filtros ----------

// Coloca os gêneros no seletor e aplica os filtros que vieram na URL
async function prepararFiltros() {
  try {
    const resposta = await fetch('/api/generos');
    if (!resposta.ok) throw new Error('Erro ao buscar gêneros');

    for (const genero of await resposta.json()) {
      const opcao = document.createElement('option');
      opcao.value = genero.id_genero;
      opcao.textContent = genero.nome;
      selectGenero.appendChild(opcao);
    }
  } catch (erro) {
    console.error(erro);
    mostrarErro('Não foi possível carregar os gêneros do filtro.');
  }

  for (const campo of ['busca', 'tipo', 'genero', 'status']) {
    const valor = parametrosDaUrl.get(campo);
    if (valor) formFiltros.elements[campo].value = valor;
  }
  if (parametrosDaUrl.get('ordem')) selectOrdem.value = parametrosDaUrl.get('ordem');
}

// Enter na busca não deve recarregar a página
formFiltros.addEventListener('submit', (evento) => {
  evento.preventDefault();
  carregarObras();
});

// Busca: espera meio segundo depois da última tecla
formFiltros.addEventListener('input', (evento) => {
  if (evento.target.name !== 'busca') return;
  clearTimeout(temporizadorBusca);
  temporizadorBusca = setTimeout(carregarObras, 500);
});

// Seletores: atualiza na hora
formFiltros.addEventListener('change', (evento) => {
  if (evento.target.tagName === 'SELECT') carregarObras();
});

selectOrdem.addEventListener('change', carregarObras);

// ---------- Favorito no card ----------

listaObras.addEventListener('click', async (evento) => {
  const botao = evento.target.closest('.botao-favorito');
  if (!botao) return;

  const idObra = botao.closest('article').dataset.id;
  const novoValor = botao.getAttribute('aria-pressed') !== 'true';

  try {
    const resposta = await fetch(`/api/obras/${idObra}/favorito`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ favorito: novoValor }),
    });
    if (!resposta.ok) throw new Error('Erro ao atualizar favorito');

    mostrarEstadoFavorito(botao, novoValor);
  } catch (erro) {
    console.error(erro);
    mostrarErro('Não foi possível atualizar o favorito. Tente novamente.');
  }
});

// ---------- Início ----------

(async () => {
  await prepararFiltros();
  await carregarObras();
})();