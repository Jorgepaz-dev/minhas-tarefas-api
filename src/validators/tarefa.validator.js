/**
 * Validação dos dados que chegam do cliente.
 * Os limites são os mesmos do banco (supabase/schema.sql): o banco é a última barreira,
 * mas validando aqui devolvemos mensagens claras com status 400.
 */
const { AppError } = require('../middlewares/errors');

const TITULO_MAX = 120;
const DESCRICAO_MAX = 1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function validarId(id) {
  if (!UUID.test(id)) {
    throw new AppError(400, 'O id informado não é um UUID válido.');
  }
  return id;
}

function exigirObjeto(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    throw new AppError(400, 'Envie um objeto JSON no corpo da requisição.');
  }
}

function checarTitulo(valor, erros) {
  if (typeof valor !== 'string' || valor.trim() === '') {
    erros.push('titulo é obrigatório e deve ser um texto.');
    return undefined;
  }
  const titulo = valor.trim();
  if (titulo.length > TITULO_MAX) {
    erros.push(`titulo deve ter no máximo ${TITULO_MAX} caracteres.`);
  }
  return titulo;
}

function checarDescricao(valor, erros) {
  if (valor === null || valor === undefined) return null;
  if (typeof valor !== 'string') {
    erros.push('descricao deve ser um texto.');
    return undefined;
  }
  const descricao = valor.trim();
  if (descricao.length > DESCRICAO_MAX) {
    erros.push(`descricao deve ter no máximo ${DESCRICAO_MAX} caracteres.`);
  }
  return descricao === '' ? null : descricao; // vazio vira null no banco
}

/** POST: titulo obrigatório, descricao opcional. */
function validarCriacao(body) {
  exigirObjeto(body);
  const erros = [];
  const dados = {
    titulo: checarTitulo(body.titulo, erros),
    descricao: checarDescricao(body.descricao, erros),
  };
  if (erros.length) throw new AppError(400, 'Dados inválidos.', erros);
  return dados;
}

/** PUT: atualização parcial — envie só o que quer mudar. */
function validarAtualizacao(body) {
  exigirObjeto(body);
  const erros = [];
  const dados = {};

  if ('titulo' in body) dados.titulo = checarTitulo(body.titulo, erros);
  if ('descricao' in body) dados.descricao = checarDescricao(body.descricao, erros);
  if ('concluida' in body) {
    if (typeof body.concluida !== 'boolean') {
      erros.push('concluida deve ser true ou false.');
    } else {
      dados.concluida = body.concluida;
    }
  }

  if (!('titulo' in body) && !('descricao' in body) && !('concluida' in body)) {
    erros.push('Envie ao menos um campo: titulo, descricao ou concluida.');
  }
  if (erros.length) throw new AppError(400, 'Dados inválidos.', erros);
  return dados;
}

module.exports = { validarId, validarCriacao, validarAtualizacao };
