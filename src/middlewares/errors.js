/**
 * Tratamento centralizado de erros.
 * Toda resposta de erro tem o formato: { "erro": "mensagem", "detalhes": [...] }
 */
class AppError extends Error {
  constructor(status, message, detalhes) {
    super(message);
    this.status = status;
    this.detalhes = detalhes;
  }
}

// Nenhuma rota respondeu: 404.
function notFound(req, res) {
  res.status(404).json({ erro: `Rota não encontrada: ${req.method} ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
  // JSON mal formatado no corpo da requisição
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'O corpo da requisição não é um JSON válido.' });
  }
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ erro: 'O corpo da requisição é grande demais.' });
  }

  // Erros que nós mesmos lançamos (validação, não encontrado, configuração)
  if (err instanceof AppError) {
    const body = { erro: err.message };
    if (err.detalhes) body.detalhes = err.detalhes;
    return res.status(err.status).json(body);
  }

  // Qualquer outra coisa (ex.: falha no Supabase): registra no log e responde genérico.
  console.error('[erro inesperado]', err);
  return res.status(500).json({ erro: 'Erro interno no servidor. Tente novamente.' });
}

module.exports = { AppError, notFound, errorHandler };
