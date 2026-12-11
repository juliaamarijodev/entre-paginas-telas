const NOMES_TIPO = { livro: 'Livro', filme: 'Filme', serie: 'Série' };

const listaLixeira = document.querySelector('#lista-lixeira');
const templateItem = document.querySelector('#template-item-lixeira');
const lixeiraVazia = document.querySelector('#lixeira-vazia');
const mensagem = document.querySelector('#mensagem');
const dialogo = document.querySelector('#dialogo-confirmacao');

let obras = []; // obras que estão na lixeira

// ---------- Utilitários ----------

function mostrarMensagem(tipo, texto) {
  mensagem.textContent = texto;
  mensagem.className = `mensagem mensagem--${tipo}`;
  mensagem.hidden = false;
  mensagem.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// Abre o diálogo de confirmação. Devolve true se a pessoa confirmou.
function confirmar() {
  dialogo.returnValue = '';

  return new Promise((resolver) => {
    dialogo.addEventListener('close', () => resolver(dialogo.returnValue === 'confirmar'), { once: true });
    dialogo.showModal();
  });
}

// '2026-11-22 14:30:00' vira '22/11/2026'
function formatarData(texto) {
  const [ano, mes, dia] = texto.split(' ')[0].split('-');
  return `${dia}/${mes}/${ano}`;
}

// ---------- Lista ----------

function desenhar() {
  listaLixeira.innerHTML = '';

  for (const obra of obras) {
    const item = templateItem.content.cloneNode(true);

    item.querySelector('li').dataset.id = obra.id_obra;
    item.querySelector('[data-campo="tipo"]').textContent = NOMES_TIPO[obra.tipo];
    item.querySelector('[data-campo="titulo"]').textContent = obra.titulo;

    // "Excluída em 22/11/2026 · 23 dias para exclusão definitiva"
    const prazo = item.querySelector('[data-campo="prazo"]');
    const dias = obra.dias_restantes;
    const destaque = document.createElement('strong');
    destaque.textContent = dias === 0 ? 'Menos de 1 dia' : `${dias} ${dias === 1 ? 'dia' : 'dias'}`;
    prazo.textContent = `Excluída em ${formatarData(obra.excluido_em)} · `;
    prazo.append(destaque, ' para exclusão definitiva');

    listaLixeira.appendChild(item);
  }

  lixeiraVazia.hidden = obras.length > 0;
}

async function carregarLixeira() {
  try {
    const resposta = await fetch('/api/lixeira');
    if (!resposta.ok) throw new Error('Erro ao buscar a lixeira');
    obras = await resposta.json();
    desenhar();
  } catch (erro) {
    console.error(erro);
    mostrarMensagem('erro', 'Não foi possível carregar a lixeira. Confira se o servidor está ligado.');
  }
}

// ---------- Restaurar e excluir ----------

listaLixeira.addEventListener('click', async (evento) => {
  const botao = evento.target.closest('button[data-acao]');
  if (!botao) return;

  const idObra = Number(botao.closest('li').dataset.id);
  const obra = obras.find((o) => o.id_obra === idObra);
  mensagem.hidden = true;

  if (botao.dataset.acao === 'restaurar') {
    try {
      const resposta = await fetch(`/api/lixeira/${idObra}/restaurar`, { method: 'PUT' });
      if (!resposta.ok) throw new Error('Erro ao restaurar');

      await carregarLixeira();
      mostrarMensagem('sucesso', `“${obra.titulo}” voltou para a sua biblioteca.`);
    } catch (erro) {
      console.error(erro);
      mostrarMensagem('erro', 'Não foi possível restaurar a obra. Tente novamente.');
    }
    return;
  }

  if (botao.dataset.acao === 'excluir') {
    const confirmou = await confirmar();
    if (!confirmou) return;

    try {
      const resposta = await fetch(`/api/lixeira/${idObra}`, { method: 'DELETE' });
      if (!resposta.ok) throw new Error('Erro ao excluir');

      await carregarLixeira();
      mostrarMensagem('sucesso', `“${obra.titulo}” foi excluída definitivamente.`);
    } catch (erro) {
      console.error(erro);
      mostrarMensagem('erro', 'Não foi possível excluir a obra. Tente novamente.');
    }
  }
});

carregarLixeira();