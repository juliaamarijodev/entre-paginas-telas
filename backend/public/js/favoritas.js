const NOMES_TIPO = { livro: 'Livro', filme: 'Filme', serie: 'Série' };
const NOMES_STATUS = {
  quero_consumir: 'Quero consumir',
  em_andamento: 'Em andamento',
  concluido: 'Concluído',
  pausado: 'Pausado',
  abandonado: 'Abandonado',
};

const formFiltros = document.querySelector('#form-filtros');
const listaObras = document.querySelector('#lista-obras');
const templateCard = document.querySelector('#template-card-obra');
const listaVazia = document.querySelector('#lista-vazia');
const mensagem = document.querySelector('#mensagem');

const TEXTO_VAZIO_PADRAO = listaVazia.textContent.trim();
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

    listaObras.appendChild(card);
  }

  listaVazia.textContent = formFiltros.elements.tipo.value
    ? 'Nenhuma favorita desse tipo.'
    : TEXTO_VAZIO_PADRAO;
  listaVazia.hidden = obras.length > 0;
}

async function carregarFavoritas() {
  const minhaBusca = ++numeroDaBusca;

  const parametros = new URLSearchParams({ favorito: 'true', ordem: formFiltros.elements.ordem.value });
  if (formFiltros.elements.tipo.value) parametros.set('tipo', formFiltros.elements.tipo.value);

  try {
    const resposta = await fetch(`/api/obras?${parametros}`);
    if (!resposta.ok) throw new Error('Erro ao buscar favoritas');
    const obras = await resposta.json();

    if (minhaBusca !== numeroDaBusca) return; // chegou uma busca mais nova, ignora esta

    mensagem.hidden = true;
    desenhar(obras);
  } catch (erro) {
    console.error(erro);
    mostrarErro('Não foi possível carregar as favoritas. Confira se o servidor está ligado.');
  }
}

// ---------- Filtros ----------

formFiltros.addEventListener('submit', (evento) => evento.preventDefault());
formFiltros.addEventListener('change', carregarFavoritas);

// ---------- Desfavoritar ----------

// Clicar na estrela tira a obra das favoritas e ela some da lista
listaObras.addEventListener('click', async (evento) => {
  const botao = evento.target.closest('.botao-favorito');
  if (!botao) return;

  const idObra = botao.closest('article').dataset.id;

  try {
    const resposta = await fetch(`/api/obras/${idObra}/favorito`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ favorito: false }),
    });
    if (!resposta.ok) throw new Error('Erro ao atualizar favorito');

    await carregarFavoritas();
  } catch (erro) {
    console.error(erro);
    mostrarErro('Não foi possível remover dos favoritos. Tente novamente.');
  }
});

carregarFavoritas();