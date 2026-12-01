/**
 * Ponto de entrada da API.
 *
 * - Na Vercel: a plataforma encontra este arquivo (src/app.js) sozinha,
 *   importa o `app` exportado no final e o executa como uma Vercel Function.
 *   Lá NÃO existe servidor ligado o tempo todo, por isso não chamamos listen().
 *
 * - No seu computador: `npm run dev` executa este arquivo diretamente.
 *   Nesse caso `require.main === module` é verdadeiro e o servidor sobe na porta 3000.
 */
require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');

const corsOptions = require('./config/cors');
const { getSupabase } = require('./config/supabase');
const tarefasRoutes = require('./routes/tarefas.routes');
const { notFound, errorHandler } = require('./middlewares/errors');

const app = express();

app.disable('x-powered-by');
app.use(cors(corsOptions));
app.use(express.json({ limit: '10kb' }));

// Página inicial: evita um 404 quando alguém abre a URL raiz da API.
app.get('/', (req, res) => {
  res.json({
    nome: 'Minhas Tarefas API',
    rotas: [
      'GET    /api/health',
      'GET    /api/tarefas',
      'GET    /api/tarefas/:id',
      'POST   /api/tarefas',
      'PUT    /api/tarefas/:id',
      'DELETE /api/tarefas/:id',
    ],
  });
});

// Rota de teste: confirma que a API está no ar E que consegue falar com o Supabase.
app.get('/api/health', async (req, res) => {
  try {
    const { error } = await getSupabase().from('tarefas').select('id').limit(1);
    if (error) throw error;
    res.json({ status: 'ok', banco: 'conectado', horario: new Date().toISOString() });
  } catch (err) {
    console.error('[health]', err.message);
    res.status(503).json({ status: 'erro', banco: 'sem conexão', erro: err.message });
  }
});

app.use('/api/tarefas', tarefasRoutes);

app.use(notFound);
app.use(errorHandler);

// Só sobe um servidor quando o arquivo é executado direto (ambiente local).
if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, () => {
    console.log(`API rodando em http://localhost:${port}`);
  });
}

module.exports = app;
