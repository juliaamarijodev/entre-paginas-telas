// Textos que aparecem na tela para cada valor do banco
const NOMES_TIPO = { livro: 'Livro', filme: 'Filme', serie: 'Série' };
const NOMES_STATUS = {
  quero_consumir: 'Quero consumir',
  em_andamento: 'Em andamento',
  concluido: 'Concluído',
  pausado: 'Pausado',
  abandonado: 'Abandonado',
};

const lista = document.querySelector('#lista-obras');
const template = document.querySelector('#template-card-obra');
const listaVazia = document.querySelector('#lista-vazia');
const mensagem = document.querySelector('#mensagem');

async function carregarObras() {
  try {
    const resposta = await fetch('/api/obras');
    if (!resposta.ok) throw new Error('Erro ao buscar obras');
    const obras = await resposta.json();

    lista.innerHTML = '';

    for (const obra of obras) {
      const card = template.content.cloneNode(true);

      card.querySelector('[data-campo="tipo"]').textContent = NOMES_TIPO[obra.tipo];

      const link = card.querySelector('[data-campo="link"]');
      link.textContent = obra.titulo;
      link.href = `obra.html?id=${obra.id_obra}`;

      // Mostra só o que existe: autor e/ou ano
      const partes = [obra.autor_diretor_criador, obra.ano_lancamento].filter(Boolean);
      const autor = card.querySelector('[data-campo="autor"]');
      autor.textContent = partes.join(' · ');
      autor.hidden = partes.length === 0;

      const status = card.querySelector('[data-campo="status"]');
      status.textContent = NOMES_STATUS[obra.status];
      status.classList.add(`status--${obra.status}`);

      const estrela = card.querySelector('[data-campo="favorito"]');
      const ehFavorita = obra.favorito === 1;
      estrela.setAttribute('aria-pressed', String(ehFavorita));
      estrela.setAttribute('aria-label', ehFavorita ? 'Remover dos favoritos' : 'Marcar como favorita');

      lista.appendChild(card);
    }

    document.querySelector('#total-obras').textContent = obras.length;
    listaVazia.hidden = obras.length > 0;
    mensagem.hidden = true;
  } catch (erro) {
    console.error(erro);
    lista.innerHTML = '';
    mensagem.textContent = 'Não foi possível carregar a biblioteca. Tente novamente.';
    mensagem.classList.add('mensagem--erro');
    mensagem.hidden = false;
  }
}

carregarObras();