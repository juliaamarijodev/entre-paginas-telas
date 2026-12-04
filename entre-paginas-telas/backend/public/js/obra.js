const NOMES_TIPO = { livro: 'Livro', filme: 'Filme', serie: 'Série' };

// O id vem da URL: obra.html?id=5
const id = new URLSearchParams(window.location.search).get('id');

const mensagem = document.querySelector('#mensagem');

let todosGeneros = [];   // lista completa de gêneros (id + nome)
let obraAtual = null;    // dados da obra que está na tela

function mostrarMensagem(tipo, texto) {
  mensagem.textContent = texto;
  mensagem.className = `mensagem mensagem--${tipo}`;
  mensagem.hidden = false;
  mensagem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Mostra o erro e esconde o resto da página
function mostrarErro(texto) {
  mostrarMensagem('erro', texto);
  document.querySelector('.obra-cabecalho').hidden = true;
  document.querySelector('.detalhes-colunas').hidden = true;
}

function mostrarFavorito(ehFavorita) {
  document.querySelector('#botao-favorito').setAttribute('aria-pressed', String(ehFavorita));
  document.querySelector('#texto-favorito').textContent = ehFavorita ? 'Favorita' : 'Marcar como favorita';
}

function preencher(obra) {
  obraAtual = obra;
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

  mostrarFavorito(obra.favorito === 1);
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

    todosGeneros = await respostaGeneros.json();
    preencher(await respostaObra.json());
  } catch (erro) {
    console.error(erro);
    mostrarErro('Não foi possível carregar a obra. Tente novamente.');
  }
}

// ---------- Ações ----------

// Clique em "Favorita": marca ou desmarca
document.querySelector('#botao-favorito').addEventListener('click', async () => {
  const novoValor = obraAtual.favorito !== 1;

  try {
    const resposta = await fetch(`/api/obras/${id}/favorito`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ favorito: novoValor }),
    });
    if (!resposta.ok) throw new Error('Erro ao atualizar favorito');

    obraAtual.favorito = novoValor ? 1 : 0;
    mostrarFavorito(novoValor);
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('erro', 'Não foi possível atualizar o favorito. Tente novamente.');
  }
});

// Botão "Salvar acompanhamento": status, data de início e progresso
document.querySelector('#form-acompanhamento').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mensagem.hidden = true;

  const dados = new FormData(evento.target);
  const corpo = {
    status: dados.get('status'),
    data_inicio: dados.get('data_inicio'),
    progresso_atual: dados.get('progresso_atual'),
    progresso_total: dados.get('progresso_total'),
    unidade_progresso: dados.get('unidade_progresso'),
  };

  try {
    const resposta = await fetch(`/api/obras/${id}/acompanhamento`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
    });
    const resultado = await resposta.json();

    if (!resposta.ok) {
      mostrarMensagem('erro', resultado.erro || 'Não foi possível salvar o acompanhamento.');
      return;
    }

    preencher(resultado);   // a API devolve a obra atualizada, com as datas calculadas
    mostrarMensagem('sucesso', 'Acompanhamento salvo.');
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('erro', 'Não foi possível salvar. Confira se o servidor está ligado.');
  }
});

carregarObra();