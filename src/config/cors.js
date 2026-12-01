/**
 * Quem pode chamar a API a partir de um navegador.
 *
 * ALLOWED_ORIGINS (variável de ambiente) recebe uma lista separada por vírgula,
 * por exemplo: https://minhas-tarefas-web.vercel.app
 *
 * Também liberamos localhost / 127.0.0.1 para você testar o front no seu computador.
 * Requisições sem "Origin" (Postman, Thunder Client, curl, o próprio navegador
 * abrindo a URL) não são afetadas pelo CORS e sempre passam.
 */
const LOCALHOST = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

function listaDeOrigens() {
  return (process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((origem) => origem.trim().replace(/\/+$/, '')) // remove barra final
    .filter(Boolean);
}

const corsOptions = {
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (LOCALHOST.test(origin) || listaDeOrigens().includes(origin)) {
      return callback(null, true);
    }
    // Origem não autorizada: a resposta sai sem cabeçalhos CORS e o navegador bloqueia.
    return callback(null, false);
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
};

module.exports = corsOptions;
