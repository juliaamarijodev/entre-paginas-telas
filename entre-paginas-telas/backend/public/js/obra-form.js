const form = document.querySelector('#form-obra');
const mensagem = document.querySelector('#mensagem');
const listaGeneros = document.querySelector('#lista-generos');

// Se a URL for obra-form.html?id=5, estamos editando a obra 5
const idEdicao = new URLSearchParams(window.location.search).get('id');

// Cada campo da API aponta para o aviso de erro dele na tela
const AVISOS = {
  titulo: '#erro-titulo',
  tipo: '#erro-tipo',
  ano_lancamento: '#erro-ano',
  capa_url: '#erro-capa',
};

function mostrarMensagem(tipo, texto) {
  mensagem.textContent = texto;
  mensagem.className = `mensagem mensagem--${tipo}`;
  mensagem.hidden = false;
}

function limparAvisos() {
  mensagem.hidden = true;
  for (const aviso of document.querySelectorAll('.erro-campo')) {
    aviso.textContent = '';
    aviso.hidden = true;
  }
}

// Mostra a mensagem geral e, quando der, o aviso embaixo de cada campo
function mostrarErros(resposta) {
  mostrarMensagem('erro', resposta.erro || 'Não foi possível salvar a obra.');
  for (const problema of resposta.detalhes ?? []) {
    const seletor = AVISOS[problema.campo];
    if (!seletor) continue;
    const aviso = document.querySelector(seletor);
    aviso.textContent = problema.mensagem;
    aviso.hidden = false;
  }
}

// Troca os gêneros de exemplo pelos que vêm do banco
async function carregarGeneros() {
  try {
    const resposta = await fetch('/api/generos');
    if (!resposta.ok) throw new Error('Erro ao buscar gêneros');
    const generos = await resposta.json();

    listaGeneros.innerHTML = '';
    for (const genero of generos) {
      const rotulo = document.createElement('label');
      const caixa = document.createElement('input');
      caixa.type = 'checkbox';
      caixa.name = 'generos';
      caixa.value = genero.id_genero;
      rotulo.append(caixa, ' ', genero.nome);
      listaGeneros.appendChild(rotulo);
    }
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('erro', 'Não foi possível carregar os gêneros.');
  }
}

// Edição: busca a obra e preenche o formulário
async function carregarObra() {
  try {
    const resposta = await fetch(`/api/obras/${idEdicao}`);
    if (resposta.status === 404) {
      form.hidden = true;
      mostrarMensagem('erro', 'Obra não encontrada.');
      return;
    }
    if (!resposta.ok) throw new Error('Erro ao buscar a obra');
    const obra = await resposta.json();

    form.elements.titulo.value = obra.titulo;
    form.elements.tipo.value = obra.tipo;
    form.elements.autor_diretor_criador.value = obra.autor_diretor_criador ?? '';
    form.elements.ano_lancamento.value = obra.ano_lancamento ?? '';
    form.elements.descricao.value = obra.descricao ?? '';
    form.elements.capa_url.value = obra.capa_url ?? '';
    form.elements.progresso_total.value = obra.progresso_total ?? '';
    form.elements.unidade_progresso.value = obra.unidade_progresso ?? '';

    for (const caixa of form.querySelectorAll('input[name="generos"]')) {
      caixa.checked = obra.generos.includes(Number(caixa.value));
    }
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('erro', 'Não foi possível carregar a obra. Tente novamente.');
  }
}

form.addEventListener('submit', async (evento) => {
  evento.preventDefault();   // impede o navegador de recarregar a página
  limparAvisos();

  const dados = new FormData(form);
  const corpo = {
    titulo: dados.get('titulo'),
    tipo: dados.get('tipo'),
    autor_diretor_criador: dados.get('autor_diretor_criador'),
    ano_lancamento: dados.get('ano_lancamento'),
    descricao: dados.get('descricao'),
    capa_url: dados.get('capa_url'),
    status: dados.get('status'),
    progresso_total: dados.get('progresso_total'),
    unidade_progresso: dados.get('unidade_progresso'),
    generos: dados.getAll('generos'),
  };

  // Editando: PUT em /api/obras/5. Cadastrando: POST em /api/obras
  const metodo = idEdicao ? 'PUT' : 'POST';
  const endereco = idEdicao ? `/api/obras/${idEdicao}` : '/api/obras';

  try {
    const resposta = await fetch(endereco, {
      method: metodo,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
    });
    const resultado = await resposta.json();

    if (!resposta.ok) {
      mostrarErros(resultado);
      return;
    }

    window.location.href = 'biblioteca.html';   // deu certo: volta para a lista
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('erro', 'Não foi possível salvar. Confira se o servidor está ligado.');
  }
});

// Ordem importa: os gêneros precisam existir na tela antes de marcar os da obra
async function iniciar() {
  await carregarGeneros();

  if (idEdicao) {
    document.querySelector('#titulo-formulario').textContent = 'Editar obra';
    document.title = 'Editar obra · Entre Páginas e Telas';
    // O status não se altera aqui: muda na tela de detalhes
    document.querySelector('#campo-status-inicial').hidden = true;
    await carregarObra();
  }
}

iniciar();