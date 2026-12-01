/**
 * Rotas do recurso /api/tarefas.
 * No Express 5, erros lançados dentro de funções async vão direto para o errorHandler.
 */
const { Router } = require('express');
const { getSupabase } = require('../config/supabase');
const { AppError } = require('../middlewares/errors');
const {
  validarId,
  validarCriacao,
  validarAtualizacao,
} = require('../validators/tarefa.validator');

const router = Router();
const TABELA = 'tarefas';
const NAO_ENCONTRADA = 'Tarefa não encontrada.';

// GET /api/tarefas — lista todas, mais recentes primeiro
router.get('/', async (req, res) => {
  const { data, error } = await getSupabase()
    .from(TABELA)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  res.json(data);
});

// GET /api/tarefas/:id — uma tarefa específica
router.get('/:id', async (req, res) => {
  const id = validarId(req.params.id);
  const { data, error } = await getSupabase()
    .from(TABELA)
    .select('*')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new AppError(404, NAO_ENCONTRADA);
  res.json(data);
});

// POST /api/tarefas — cria uma tarefa
router.post('/', async (req, res) => {
  const dados = validarCriacao(req.body);
  const { data, error } = await getSupabase()
    .from(TABELA)
    .insert(dados)
    .select()
    .single();

  if (error) throw error;
  res.status(201).json(data);
});

// PUT /api/tarefas/:id — edita título/descrição e/ou marca/desmarca conclusão
router.put('/:id', async (req, res) => {
  const id = validarId(req.params.id);
  const dados = validarAtualizacao(req.body);
  const { data, error } = await getSupabase()
    .from(TABELA)
    .update(dados)
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new AppError(404, NAO_ENCONTRADA);
  res.json(data);
});

// DELETE /api/tarefas/:id — exclui uma tarefa
router.delete('/:id', async (req, res) => {
  const id = validarId(req.params.id);
  const { data, error } = await getSupabase()
    .from(TABELA)
    .delete()
    .eq('id', id)
    .select()
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new AppError(404, NAO_ENCONTRADA);
  res.json({ mensagem: 'Tarefa excluída com sucesso.', tarefa: data });
});

module.exports = router;
