/**
 * Conexão com o Supabase.
 *
 * Usamos a chave SECRETA (sb_secret_... ou a antiga service_role).
 * Ela ignora o RLS, por isso fica SOMENTE aqui no back-end, lida do .env
 * (local) ou das Environment Variables (Vercel). Nunca no front-end ou no GitHub.
 *
 * O cliente é criado na primeira vez que alguém precisa dele e depois reaproveitado.
 */
const { createClient } = require('@supabase/supabase-js');
const { AppError } = require('../middlewares/errors');

let client = null;

function getSupabase() {
  if (client) return client;

  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new AppError(
      500,
      'Servidor sem configuração do Supabase. Defina SUPABASE_URL e SUPABASE_SECRET_KEY.'
    );
  }

  client = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return client;
}

module.exports = { getSupabase };
