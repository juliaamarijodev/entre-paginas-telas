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

async function carregarObras() {
  const resposta = await fetch('/api/obras');
  const obras = await resposta.json();               // ← linha que tinha sumido

  lista.innerHTML = '';                              // apaga os cards de exemplo

  for (const obra of obras) {
    const card = template.content.cloneNode(true);   // copia o modelo

    card.querySelector('[data-campo="tipo"]').textContent = NOMES_TIPO[obra.tipo];

    const link = card.querySelector('[data-campo="link"]');
    link.textContent = obra.titulo;
    link.href = `obra.html?id=${obra.id_obra}`;

    card.querySelector('[data-campo="autor"]').textContent =
      `${obra.autor_diretor_criador} · ${obra.ano_lancamento}`;

    const status = card.querySelector('[data-campo="status"]');
    status.textContent = NOMES_STATUS[obra.status];
    status.classList.add(`status--${obra.status}`);  // dá a cor certa

    const estrela = card.querySelector('[data-campo="favorito"]');
    const ehFavorita = obra.favorito === 1;
    estrela.setAttribute('aria-pressed', String(ehFavorita));
    estrela.setAttribute('aria-label', ehFavorita ? 'Remover dos favoritos' : 'Marcar como favorita');

    lista.appendChild(card);                         // coloca o card na página
  }       
  
  const total = obras.length;

// contador "X obras"
document.querySelector('#total-obras').textContent = total;

// mensagem de lista vazia: mostra se não tem obra, esconde se tem
const listaVazia = document.querySelector('#lista-vazia');
listaVazia.hidden = total > 0;
}                                                    // ← fecha a função (estava faltando)

carregarObras();