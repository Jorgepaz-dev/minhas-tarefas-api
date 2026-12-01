# Minhas Tarefas — API

API REST do sistema **Minhas Tarefas**, feita para uma atividade acadêmica de Desenvolvimento Full Stack. Ela recebe as requisições do front-end, valida os dados e lê/grava as tarefas no **Supabase (PostgreSQL)**.

- **API publicada:** `https://SUA-API.vercel.app` ← troque pela sua URL
- **Front-end:** `https://SEU-FRONT.vercel.app` ← troque pela sua URL
- **Repositório do front-end:** `https://github.com/SEU-USUARIO/minhas-tarefas-web`

## Tecnologias

- Node.js 20 ou superior
- Express 5
- @supabase/supabase-js
- cors e dotenv
- Vercel (Express em modo serverless, sem configuração extra)

## Arquitetura

```
Navegador (HTML/CSS/JS) ──fetch/JSON──▶ API Express (Vercel) ──supabase-js──▶ Supabase (PostgreSQL)
```

- O front-end **nunca** acessa o banco direto. Ele só conversa com a API.
- A API usa a **chave secreta** do Supabase, guardada em variável de ambiente.
- A tabela tem **RLS ativado sem políticas**. Por isso, a chave pública não consegue ler nem gravar nada. Só o back-end tem acesso.
- Na Vercel, o Express roda como uma **Vercel Function**. A plataforma detecta `src/app.js` e usa o `app` exportado. O `app.listen()` só é executado quando você roda o arquivo no seu computador.

## Estrutura

```
minhas-tarefas-api/
├── src/
│   ├── app.js                       # cria o app Express (entrada da Vercel e do modo local)
│   ├── config/
│   │   ├── cors.js                  # quem pode chamar a API
│   │   └── supabase.js              # conexão com o Supabase
│   ├── middlewares/
│   │   └── errors.js                # erros padronizados (404, 400, 500)
│   ├── routes/
│   │   └── tarefas.routes.js        # rotas CRUD
│   └── validators/
│       └── tarefa.validator.js      # validação dos dados recebidos
├── supabase/
│   └── schema.sql                   # SQL para criar a tabela
├── .env.example                     # modelo das variáveis de ambiente
├── .gitignore
├── package.json
└── README.md
```

## Rotas

| Método | Rota | Função | Sucesso |
|---|---|---|---|
| GET | `/api/health` | Testa a API e a conexão com o banco | 200 |
| GET | `/api/tarefas` | Lista todas as tarefas (mais novas primeiro) | 200 |
| GET | `/api/tarefas/:id` | Consulta uma tarefa | 200 |
| POST | `/api/tarefas` | Cadastra uma tarefa | 201 |
| PUT | `/api/tarefas/:id` | Edita título/descrição e/ou altera `concluida` | 200 |
| DELETE | `/api/tarefas/:id` | Exclui uma tarefa | 200 |

**Erros:** retornam `{ "erro": "mensagem", "detalhes": [...] }` com os seguintes status:
- `400`: dados inválidos, id inválido ou JSON malformado
- `404`: tarefa ou rota não encontrada
- `500`: erro no servidor
- `503`: o health check não conseguiu acessar o banco

### Exemplos

**POST `/api/tarefas`**

```json
{ "titulo": "Estudar Express", "descricao": "Capítulo de rotas" }
```

Resposta `201`:

```json
{
  "id": "3f1c…",
  "titulo": "Estudar Express",
  "descricao": "Capítulo de rotas",
  "concluida": false,
  "created_at": "2026-…"
}
```

**PUT `/api/tarefas/:id`.** Envie só o que quer mudar:

```json
{ "concluida": true }
```

```json
{ "titulo": "Novo título", "descricao": "Nova descrição" }
```

## Como executar localmente

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Crie o arquivo `.env` a partir do modelo:
   ```bash
   cp .env.example .env
   ```
   No Windows (PowerShell), use `copy .env.example .env`.
3. Preencha o `.env`. Veja a seção abaixo.
4. Inicie a API:
   ```bash
   npm run dev
   ```
5. Abra `http://localhost:3000/api/health`. O resultado esperado é `{"status":"ok","banco":"conectado",...}`.

## Variáveis de ambiente

| Variável | Onde encontrar | Exemplo |
|---|---|---|
| `SUPABASE_URL` | Supabase → botão **Connect** ou **Project Settings → Data API** | `https://abcd.supabase.co` |
| `SUPABASE_SECRET_KEY` | Supabase → **Project Settings → API Keys → Secret key**. Em projetos antigos: `service_role` | `sb_secret_...` |
| `ALLOWED_ORIGINS` | URL do seu front na Vercel. Separe várias com vírgula e não coloque barra no final | `https://minhas-tarefas-web.vercel.app` |
| `PORT` | Opcional, só para uso local | `3000` |

> ⚠️ A chave secreta nunca deve ir para o GitHub nem para o front-end. O `.env` já está no `.gitignore`.
> `localhost` e `127.0.0.1` são liberados no CORS automaticamente, para facilitar os testes.

## Deploy na Vercel

1. Envie este repositório para o GitHub.
2. Na Vercel, clique em **Add New → Project** e importe o repositório. O *Framework Preset* deve aparecer como **Express**.
3. Em **Environment Variables**, cadastre `SUPABASE_URL`, `SUPABASE_SECRET_KEY` e `ALLOWED_ORIGINS`.
4. Clique em **Deploy** e teste `https://SUA-API.vercel.app/api/health`.
