const NOMES_TIPO = { livro: 'Livro', filme: 'Filme', serie: 'Série' };
const NOMES_REGISTRO = { anotacao: 'Anotação', reflexao: 'Reflexão', frase: 'Frase favorita' };

// O id vem da URL: obra.html?id=5
const id = new URLSearchParams(window.location.search).get('id');

const mensagem = document.querySelector('#mensagem');
const dialogo = document.querySelector('#dialogo-confirmacao');

const listaRegistros = document.querySelector('#lista-registros');
const templateRegistro = document.querySelector('#template-registro');
const registrosVazio = document.querySelector('#registros-vazio');
const formRegistro = document.querySelector('#form-registro');
const campoReferencia = document.querySelector('#campo-referencia');

const avaliacaoExibicao = document.querySelector('#avaliacao-exibicao');
const avaliacaoIndisponivel = document.querySelector('#avaliacao-indisponivel');
const formAvaliacao = document.querySelector('#form-avaliacao');
const botaoEditarAvaliacao = document.querySelector('#botao-editar-avaliacao');
const avisoNota = document.querySelector('#erro-nota');

// Cada campo da API aponta para o aviso de erro dele na tela
const AVISOS_REGISTRO = {
  conteudo: '#erro-conteudo',
  referencia: '#erro-referencia',
};

let todosGeneros = [];       // lista completa de gêneros (id + nome)
let obraAtual = null;        // dados da obra que está na tela
let registros = [];          // registros do diário da obra
let registroEmEdicao = null; // registro que está sendo editado (ou null)
let avaliacao;               // undefined = ainda não carregou; null = obra sem avaliação
let editandoAvaliacao = false;

// ---------- Utilitários ----------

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

// Abre o diálogo de confirmação. Devolve true se a pessoa confirmou.
function confirmar(titulo, texto) {
  document.querySelector('#dialogo-titulo').textContent = titulo;
  document.querySelector('#dialogo-texto').textContent = texto;
  dialogo.returnValue = '';

  return new Promise((resolver) => {
    dialogo.addEventListener('close', () => resolver(dialogo.returnValue === 'confirmar'), { once: true });
    dialogo.showModal();
  });
}

// '2026-09-25 23:10:00' vira '25/09/2026 · 23:10' (sem converter fuso)
function formatarDataHora(texto) {
  const [data, hora] = texto.split(' ');
  const [ano, mes, dia] = data.split('-');
  return `${dia}/${mes}/${ano} · ${hora.slice(0, 5)}`;
}

function mostrarFavorito(ehFavorita) {
  document.querySelector('#botao-favorito').setAttribute('aria-pressed', String(ehFavorita));
  document.querySelector('#texto-favorito').textContent = ehFavorita ? 'Favorita' : 'Marcar como favorita';
}

// ---------- Dados da obra ----------

function preencher(obra) {
  obraAtual = obra;
  document.title = `${obra.titulo} · Entre Páginas e Telas`;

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

  // O status pode ter mudado, então a avaliação precisa ser redesenhada
  desenharAvaliacao();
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
    await carregarRegistros();
    await carregarAvaliacao();
  } catch (erro) {
    console.error(erro);
    mostrarErro('Não foi possível carregar a obra. Tente novamente.');
  }
}

// ---------- Avaliação ----------

// 9.5 vira "9,5" e 8 vira "8,0"
function formatarNota(nota) {
  return nota.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
}

function limparAvisoNota() {
  avisoNota.textContent = '';
  avisoNota.hidden = true;
}

// Decide o que aparece na seção: o aviso, a avaliação ou o formulário
function desenharAvaliacao() {
  if (avaliacao === undefined) return; // ainda não carregou

  const concluida = obraAtual.status === 'concluido';
  if (!concluida) editandoAvaliacao = false;

  // Avaliação salva
  avaliacaoExibicao.hidden = avaliacao === null || editandoAvaliacao;
  if (avaliacao !== null) {
    document.querySelector('#avaliacao-nota').textContent = formatarNota(avaliacao.nota);

    const resenha = document.querySelector('#avaliacao-resenha');
    resenha.textContent = avaliacao.resenha_final ?? '';
    resenha.hidden = !avaliacao.resenha_final;
  }

  // Só dá para editar enquanto a obra estiver concluída
  botaoEditarAvaliacao.hidden = !concluida;

  // Formulário: obra concluída e sem avaliação, ou clicou em Editar
  formAvaliacao.hidden = !(concluida && (editandoAvaliacao || avaliacao === null));

  // Aviso: obra não concluída e sem avaliação
  avaliacaoIndisponivel.hidden = concluida || avaliacao !== null;
}

async function carregarAvaliacao() {
  try {
    const resposta = await fetch(`/api/obras/${id}/avaliacao`);
    if (!resposta.ok) throw new Error('Erro ao buscar avaliação');
    avaliacao = await resposta.json(); // null se a obra não tiver avaliação
    desenharAvaliacao();
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('erro', 'Não foi possível carregar a avaliação. Tente novamente.');
  }
}

botaoEditarAvaliacao.addEventListener('click', () => {
  editandoAvaliacao = true;
  formAvaliacao.elements.nota.value = avaliacao.nota;
  formAvaliacao.elements.resenha_final.value = avaliacao.resenha_final ?? '';
  limparAvisoNota();
  desenharAvaliacao();
  formAvaliacao.elements.nota.focus();
});

document.querySelector('#botao-cancelar-avaliacao').addEventListener('click', () => {
  editandoAvaliacao = false;
  formAvaliacao.reset();
  limparAvisoNota();
  desenharAvaliacao();
});

// Salvar avaliação (cria ou edita)
formAvaliacao.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mensagem.hidden = true;
  limparAvisoNota();

  const dados = new FormData(formAvaliacao);
  const corpo = {
    nota: dados.get('nota'),
    resenha_final: dados.get('resenha_final'),
  };

  try {
    const resposta = await fetch(`/api/obras/${id}/avaliacao`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
    });
    const resultado = await resposta.json();

    if (!resposta.ok) {
      mostrarMensagem('erro', resultado.erro || 'Não foi possível salvar a avaliação.');
      const problema = (resultado.detalhes ?? []).find((p) => p.campo === 'nota');
      if (problema) {
        avisoNota.textContent = problema.mensagem;
        avisoNota.hidden = false;
      }
      return;
    }

    avaliacao = resultado;
    editandoAvaliacao = false;
    formAvaliacao.reset();
    desenharAvaliacao();
    mostrarMensagem('sucesso', 'Avaliação salva.');
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('erro', 'Não foi possível salvar. Confira se o servidor está ligado.');
  }
});

document.querySelector('#botao-excluir-avaliacao').addEventListener('click', async () => {
  const confirmou = await confirmar(
    'Excluir avaliação?',
    'A nota e a resenha serão apagadas. A obra continua na biblioteca e a favorita não muda.'
  );
  if (!confirmou) return;

  try {
    const resposta = await fetch(`/api/obras/${id}/avaliacao`, { method: 'DELETE' });
    if (!resposta.ok) throw new Error('Erro ao excluir avaliação');

    avaliacao = null;
    editandoAvaliacao = false;
    formAvaliacao.reset();
    desenharAvaliacao();
    mostrarMensagem('sucesso', 'Avaliação excluída.');
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('erro', 'Não foi possível excluir a avaliação. Tente novamente.');
  }
});

// ---------- Diário ----------

function desenharRegistros() {
  listaRegistros.innerHTML = '';

  for (const registro of registros) {
    const item = templateRegistro.content.cloneNode(true);

    const li = item.querySelector('li');
    li.dataset.id = registro.id_registro;
    li.classList.add(`registro--${registro.tipo_registro}`);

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

  registrosVazio.hidden = registros.length > 0;
}

async function carregarRegistros() {
  try {
    const resposta = await fetch(`/api/obras/${id}/registros`);
    if (!resposta.ok) throw new Error('Erro ao buscar registros');
    registros = await resposta.json();
    desenharRegistros();
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('erro', 'Não foi possível carregar o diário. Tente novamente.');
  }
}

// Botão "Cancelar edição": criado aqui, ao lado do botão de salvar
const botaoSalvarRegistro = formRegistro.querySelector('button[type="submit"]');
const botaoCancelarEdicao = document.createElement('button');
botaoCancelarEdicao.type = 'button';
botaoCancelarEdicao.className = 'botao';
botaoCancelarEdicao.textContent = 'Cancelar edição';
botaoCancelarEdicao.hidden = true;
botaoSalvarRegistro.after(botaoCancelarEdicao);

// A referência é obrigatória só para frases (RN12)
function atualizarObrigatoriedadeReferencia() {
  const ehFrase = formRegistro.elements.tipo_registro.value === 'frase';
  campoReferencia.classList.toggle('campo--obrigatorio', ehFrase);
}

function limparAvisosRegistro() {
  for (const seletor of Object.values(AVISOS_REGISTRO)) {
    const aviso = document.querySelector(seletor);
    aviso.textContent = '';
    aviso.hidden = true;
  }
}

function mostrarErrosRegistro(resposta) {
  mostrarMensagem('erro', resposta.erro || 'Não foi possível salvar o registro.');
  for (const problema of resposta.detalhes ?? []) {
    const seletor = AVISOS_REGISTRO[problema.campo];
    if (!seletor) continue;
    const aviso = document.querySelector(seletor);
    aviso.textContent = problema.mensagem;
    aviso.hidden = false;
  }
}

function sairDoModoEdicao() {
  registroEmEdicao = null;
  formRegistro.reset();
  botaoSalvarRegistro.textContent = 'Adicionar ao diário';
  botaoCancelarEdicao.hidden = true;
  limparAvisosRegistro();
  atualizarObrigatoriedadeReferencia();
}

function iniciarEdicao(registro) {
  registroEmEdicao = registro;
  formRegistro.elements.tipo_registro.value = registro.tipo_registro;
  formRegistro.elements.conteudo.value = registro.conteudo;
  formRegistro.elements.referencia.value = registro.referencia ?? '';
  botaoSalvarRegistro.textContent = 'Salvar alterações';
  botaoCancelarEdicao.hidden = false;
  atualizarObrigatoriedadeReferencia();

  formRegistro.scrollIntoView({ behavior: 'smooth', block: 'center' });
  formRegistro.elements.conteudo.focus();
}

formRegistro.addEventListener('change', (evento) => {
  if (evento.target.name === 'tipo_registro') atualizarObrigatoriedadeReferencia();
});

botaoCancelarEdicao.addEventListener('click', sairDoModoEdicao);

// Adicionar ou salvar alterações
formRegistro.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mensagem.hidden = true;
  limparAvisosRegistro();

  const dados = new FormData(formRegistro);
  const corpo = {
    tipo_registro: dados.get('tipo_registro'),
    conteudo: dados.get('conteudo'),
    referencia: dados.get('referencia'),
  };

  const editando = registroEmEdicao !== null;
  const endereco = editando
    ? `/api/registros/${registroEmEdicao.id_registro}`
    : `/api/obras/${id}/registros`;

  try {
    const resposta = await fetch(endereco, {
      method: editando ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(corpo),
    });
    const resultado = await resposta.json();

    if (!resposta.ok) {
      mostrarErrosRegistro(resultado);
      return;
    }

    sairDoModoEdicao();
    await carregarRegistros();
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('erro', 'Não foi possível salvar. Confira se o servidor está ligado.');
  }
});

// Cliques em "Editar" e "Excluir" de cada registro
listaRegistros.addEventListener('click', async (evento) => {
  const botao = evento.target.closest('button[data-acao]');
  if (!botao) return;

  const idRegistro = Number(botao.closest('li').dataset.id);
  const registro = registros.find((r) => r.id_registro === idRegistro);

  if (botao.dataset.acao === 'editar') {
    iniciarEdicao(registro);
    return;
  }

  if (botao.dataset.acao === 'excluir') {
    const confirmou = await confirmar('Excluir registro?', 'Este registro será apagado para sempre.');
    if (!confirmou) return;

    try {
      const resposta = await fetch(`/api/registros/${idRegistro}`, { method: 'DELETE' });
      if (!resposta.ok) throw new Error('Erro ao excluir registro');

      if (registroEmEdicao?.id_registro === idRegistro) sairDoModoEdicao();
      await carregarRegistros();
    } catch (erro) {
      console.error(erro);
      mostrarMensagem('erro', 'Não foi possível excluir o registro. Tente novamente.');
    }
  }
});

// ---------- Favorito e acompanhamento ----------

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



// ---------- Lixeira ----------

document.querySelector('#botao-lixeira').addEventListener('click', async () => {
  const confirmou = await confirmar(
    'Enviar para a lixeira?',
    'Você poderá restaurar esta obra por até 30 dias.'
  );
  if (!confirmou) return;

  try {
    const resposta = await fetch(`/api/obras/${id}`, { method: 'DELETE' });
    if (!resposta.ok) throw new Error('Erro ao enviar para a lixeira');

    window.location.href = 'biblioteca.html';
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('erro', 'Não foi possível enviar a obra para a lixeira. Tente novamente.');
  }
});

carregarObra();