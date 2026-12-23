# TaskFlow — Full-Stack To-Do App

A MERN task manager with JWT authentication stored in an HttpOnly cookie.

## Requirements

- Node.js 20+
- npm
- MongoDB Community Server or a MongoDB Atlas connection string

## Project structure

```text
taskflow-mern/
├── backend/
└── frontend/
```

## 1. Configure the backend

```bash
cd backend
cp .env.example .env
npm install
```

Edit `backend/.env`:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

Generate a strong secret on Linux/macOS:

```bash
openssl rand -base64 48
```

For MongoDB Atlas, replace `MONGODB_URI` with your Atlas connection string. Keep `.env` private; never commit it.

Start the backend:

```bash
npm run dev
```

Health check: `http://localhost:5000/api/health`

## 2. Configure the frontend

In another terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

The frontend sends requests with `withCredentials: true`. The backend sets the JWT as an HttpOnly cookie, so browser JavaScript cannot read the token. In production, serve the app over HTTPS and set `COOKIE_SAME_SITE=none` only when frontend and API are on different sites; `COOKIE_SECURE=true` is required with `SameSite=None`.

## API overview

| Method | Endpoint | Purpose | Auth |
|---|---|---|---|
| POST | `/api/auth/signup` | Create account | No |
| POST | `/api/auth/login` | Sign in | No |
| POST | `/api/auth/logout` | Clear session cookie | No |
| GET | `/api/auth/me` | Current user | Yes |
| GET | `/api/tasks` | List current user's tasks | Yes |
| POST | `/api/tasks` | Create task | Yes |
| PUT | `/api/tasks/:id` | Update task fields | Yes |
| PATCH | `/api/tasks/:id/complete` | Toggle completion | Yes |
| DELETE | `/api/tasks/:id` | Delete task | Yes |

Task data is scoped to the authenticated user. A user cannot read, update, or delete another user's task.

## Database initialization

MongoDB creates the `taskflow` database and collections automatically when the first user or task document is inserted. Mongoose creates the `users` and `tasks` collections from the schemas. No manual SQL migration is required.

## Security notes

- Passwords are hashed with bcryptjs.
- JWT is stored in an HttpOnly cookie, not localStorage.
- Protected routes verify the JWT on the server.
- CORS allows only `CLIENT_URL` and credentials.
- Task queries always include the authenticated user's ID.
- Request payloads are validated before database writes.
- `.env` is ignored by Git.

For production, add rate limiting, HTTPS, a managed secret store, monitoring, and a CSRF strategy appropriate to your deployment topology. Do not expose MongoDB publicly.

## Git setup

From the project root:

```bash
git init
git add .
git commit -m "Initial full-stack TaskFlow application"
```

The root `.gitignore` excludes dependencies, environment files, logs, and build output.
