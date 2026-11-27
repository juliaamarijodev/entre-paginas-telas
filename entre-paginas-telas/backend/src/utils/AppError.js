// Erro "esperado" da aplicação: já carrega o status HTTP e a mensagem
// que será mostrada ao usuário (RNF06).
class AppError extends Error {
  constructor(status, mensagem, detalhes) {
    super(mensagem);
    this.status = status;
    this.detalhes = detalhes;
  }
}

module.exports = AppError;
