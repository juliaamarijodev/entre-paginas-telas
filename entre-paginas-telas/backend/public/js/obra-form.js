const form = document.querySelector('#form-obra');
const mensagem = document.querySelector('#mensagem');
const listaGeneros = document.querySelector('#lista-generos');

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

  try {
    const resposta = await fetch('/api/obras', {
      method: 'POST',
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

carregarGeneros();