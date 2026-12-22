# Organization-Flow

Aplicação de organização em quadros: cada usuário cria **cards** (listas) e, dentro deles, **tarefas** que podem ser marcadas como concluídas. Os cards podem ser reordenados arrastando.

- **Frontend:** React 19 (Create React App), React Router, Axios, dnd-kit, Framer Motion
- **Backend:** Node.js + Express 5, Mongoose, JWT, bcryptjs
- **Banco:** MongoDB Atlas

## Pré-requisitos

- Node.js 18 ou superior
- Acesso a um cluster do MongoDB Atlas

## Configuração

1. Copie `backend/.env.example` para `backend/.env`.
2. Preencha `DB_USER`, `DB_PASSWORD` e `JWT_SECRET` (um texto longo e aleatório).

O arquivo `.env` não vai para o git. Se faltar alguma variável, o backend avisa e não inicia.

## Como rodar

São dois terminais: um para o backend e outro para o frontend.

### Backend (porta 5000)

```bash
cd backend
npm install
npm run dev
```

### Frontend (porta 3000), na raiz do projeto

```bash
npm install
npm start
```

Acesse http://localhost:3000, crie uma conta e faça login.

## Estrutura

```
backend/
  server.js            conexão com o MongoDB e rotas
  routes/auth.js       POST /api/auth/register e /api/auth/login
  routes/cards.js      cards e tarefas do usuário logado (/api/cards)
  middleware/auth.js   valida o token enviado no cabeçalho x-auth-token
  models/              User e Card
src/
  App.js               rotas (/login, /register, /board protegida)
  pages/               telas de login, cadastro e quadro
  components/          componentes visuais
  services/api.js      cliente HTTP (envia o token, desloga em caso de 401)
```
