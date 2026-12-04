const NOMES_TIPO = { livro: 'Livro', filme: 'Filme', serie: 'Série' };

// O id vem da URL: obra.html?id=5
const id = new URLSearchParams(window.location.search).get('id');

const mensagem = document.querySelector('#mensagem');

// Mostra o erro e esconde o resto da página
function mostrarErro(texto) {
  mensagem.textContent = texto;
  mensagem.className = 'mensagem mensagem--erro';
  mensagem.hidden = false;
  document.querySelector('.obra-cabecalho').hidden = true;
  document.querySelector('.detalhes-colunas').hidden = true;
}

function preencher(obra, todosGeneros) {
  document.title = `${obra.titulo} · Entre Páginas e Telas`;

  // Cabeçalho da obra
  document.querySelector('#obra-tipo').textContent = NOMES_TIPO[obra.tipo];
  document.querySelector('#obra-titulo').textContent = obra.titulo;

  const partes = [obra.autor_diretor_criador, obra.ano_lancamento].filter(Boolean);
  const meta = document.querySelector('#obra-meta');
  meta.textContent = partes.join(' · ');
  meta.hidden = partes.length === 0;

  // A obra guarda só os números dos gêneros; aqui trocamos pelos nomes
  const listaGeneros = document.querySelector('#obra-generos');
  listaGeneros.innerHTML = '';
  for (const genero of todosGeneros) {
    if (!obra.generos.includes(genero.id_genero)) continue;
    const item = document.createElement('li');
    item.textContent = genero.nome;
    listaGeneros.appendChild(item);
  }
  listaGeneros.hidden = listaGeneros.children.length === 0;

  const descricao = document.querySelector('#obra-descricao');
  descricao.textContent = obra.descricao ?? '';
  descricao.hidden = !obra.descricao;

  const capa = document.querySelector('#obra-capa');
  if (obra.capa_url) {
    capa.src = obra.capa_url;
    capa.alt = `Capa de ${obra.titulo}`;
    capa.hidden = false;
  }

  // Favorito
  const ehFavorita = obra.favorito === 1;
  document.querySelector('#botao-favorito').setAttribute('aria-pressed', String(ehFavorita));
  document.querySelector('#texto-favorito').textContent = ehFavorita ? 'Favorita' : 'Marcar como favorita';

  document.querySelector('#link-editar').href = `obra-form.html?id=${obra.id_obra}`;

  // Acompanhamento
  document.querySelector('#status').value = obra.status;
  document.querySelector('#data-inicio').value = obra.data_inicio ?? '';
  document.querySelector('#data-conclusao').value = obra.data_conclusao ?? '';
  document.querySelector('#progresso-atual').value = obra.progresso_atual ?? '';
  document.querySelector('#progresso-total').value = obra.progresso_total ?? '';
  document.querySelector('#unidade-progresso').value = obra.unidade_progresso ?? '';

  const barra = document.querySelector('#barra-progresso');
  if (obra.progresso_total > 0) {
    barra.max = obra.progresso_total;
    barra.value = obra.progresso_atual ?? 0;
    barra.hidden = false;
  } else {
    barra.hidden = true;
  }

  // Avaliação e diário ainda não estão ligados à API: tiramos os exemplos
  document.querySelector('#avaliacao-exibicao').hidden = true;
  document.querySelector('#avaliacao-indisponivel').hidden = obra.status === 'concluido';
  document.querySelector('#lista-registros').innerHTML = '';
  document.querySelector('#registros-vazio').hidden = false;
}

async function carregarObra() {
  if (!id) {
    mostrarErro('Nenhuma obra foi escolhida. Volte para a biblioteca.');
    return;
  }

  try {
    // As duas buscas acontecem ao mesmo tempo
    const [respostaObra, respostaGeneros] = await Promise.all([
      fetch(`/api/obras/${id}`),
      fetch('/api/generos'),
    ]);

    if (respostaObra.status === 404 || respostaObra.status === 400) {
      mostrarErro('Obra não encontrada.');
      return;
    }
    if (!respostaObra.ok || !respostaGeneros.ok) throw new Error('Erro ao buscar dados');

    const obra = await respostaObra.json();
    const generos = await respostaGeneros.json();
    preencher(obra, generos);
  } catch (erro) {
    console.error(erro);
    mostrarErro('Não foi possível carregar a obra. Tente novamente.');
  }
}

carregarObra();