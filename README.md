# Task Manager

A React and Express task manager that stores tasks in MongoDB through Mongoose.

## Local development

1. Copy `backend/.env.example` to `backend/.env` and set `MONGO_URI` to a
   MongoDB database you control. Include an explicit database name in the URI
   path; without one, MongoDB uses its default `test` database. Never commit
   `.env` files.
2. In `backend`, run `npm ci`, then `npm start`. The API waits for MongoDB
   before listening on port 5000.
3. In `frontend`, run `npm ci`, then `npm run dev`. Vite serves the UI on port
   5173 and proxies `/api` requests to the local backend.
4. Open `http://localhost:5173`.

The backend exposes `GET /api/health` and task operations under
`/api/tasks`. The accepted title length is 1 to 200 characters after trimming.

## Production configuration

- Set `MONGO_URI` and `CORS_ORIGINS` in the backend host. `CORS_ORIGINS` is a
  comma-separated list of exact frontend origins, such as a Vercel deployment
  URL.
- Set the Vercel build environment variable `VITE_API_URL` to the backend URL
  ending in `/api/tasks`, then redeploy the frontend.
- Keep secrets in the hosting providers' environment-variable settings, not in
  source control or frontend `VITE_*` variables.

The current session ID is a client-generated partition key, not authentication.
Do not use it to protect private or sensitive user data; add real
authentication and authorization before treating tasks as private accounts.

## Validation

From `frontend`, run `npm run lint` and `npm run build`. From `backend`, run
`npm audit --omit=dev` and `node --check server.js`.
