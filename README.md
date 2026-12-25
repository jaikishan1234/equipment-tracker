# Equipment Tracker

Equipment Tracker is a full-stack equipment inventory application. Authenticated users can register and log in, then maintain a shared equipment list (name, type, and status). Changes made in one dashboard are broadcast to the other connected dashboards in real time, without a page reload.

## Features

- Registration, login, logout, and session restore via `/auth/me`, with protected and public routes.
- Passwords hashed with bcrypt; register and login endpoints are rate limited (20 requests per 15 minutes).
- Equipment CRUD: list (newest first), create, read by ID (API), update, and delete with confirmation.
- Equipment fields: `name` (2–100 chars), `type` (2–50 chars), and `status` — one of `available`, `in_use`, `maintenance`, `out_of_service` (defaults to `available`).
- Dashboard summary counts for total equipment and each status, plus loading and error/retry states.
- Real-time synchronization: after a successful create, update, or delete, the server broadcasts the change to all connected authenticated clients, and each dashboard updates its list and summary counts. A connection-status indicator shows live/reconnecting/unavailable state.
- Health check endpoint (`GET /api/health`).

Registration does not start a session: after registering, users are redirected to the login page and must log in. Equipment is a single shared inventory — records are not owned by or filtered per user, so any authenticated user can view, edit, and delete all equipment.

## Technology stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 8, React Router DOM 7, Tailwind CSS 4, Axios, Socket.IO Client, Lucide icons, React Hot Toast |
| Backend | Node.js 22, Express 5, Mongoose 9, Socket.IO 4, JSON Web Tokens (`jsonwebtoken`), bcrypt, `cookie-parser`, CORS, Helmet, Morgan, `express-rate-limit`, `express-validator`, `dotenv` |
| Database | MongoDB 8.0 |
| Infrastructure | Docker, Docker Compose, Nginx (serves the built frontend in Docker) |

## Architecture

The React SPA talks directly to the Express server from the browser — over REST (Axios with credentials/cookies) and Socket.IO over WebSocket. There is no API reverse proxy: in Docker, Nginx only serves the static frontend, and the browser connects to `http://localhost:5000` directly. The server is a single HTTP server hosting both Express and Socket.IO; it verifies the JWT cookie on REST requests and on the Socket.IO handshake, then uses Mongoose to access MongoDB.

```text
Browser (React SPA)
  Docker: http://localhost:3000    Manual: http://localhost:5173 (Vite)
     |  REST + cookies, Socket.IO (direct to server, no proxy)
     v
Express + Socket.IO server (:5000)
     |  Mongoose
     v
MongoDB (:27017 — Compose service name `mongodb` in Docker, host URI in manual setup)
```

In Docker Compose, the server container reaches MongoDB at `mongodb://mongodb:27017/equipment-tracker`; the database port is not published to the host. In manual setup, the server uses `MONGODB_URI` from `server/.env` (the example points at `127.0.0.1:27017`).

## Project structure

```text
equipment-tracker/
|-- compose.yaml              # mongodb, server, client services and mongodb_data volume
|-- .env.example              # root: JWT_SECRET placeholder for Docker Compose
|-- client/
|   |-- Dockerfile            # Node build stage + Nginx runtime stage
|   |-- nginx.conf            # SPA fallback (try_files -> index.html)
|   `-- src/                  # pages, routes, context, api/, features/ (auth, equipment)
`-- server/
    |-- Dockerfile
    `-- src/
        |-- config/           # env.js (required variables), db.js (Mongoose)
        |-- controllers/      # auth.controller.js, equipment.controller.js
        |-- middleware/       # auth (protect), validation, errors
        |-- models/           # user.model.js, equipment.model.js
        |-- routes/           # auth.routes.js, equipment.routes.js
        |-- sockets/          # socket.js (authenticated Socket.IO server)
        `-- validators/       # express-validator rules
```

## Prerequisites

- **Docker setup (recommended):** Docker Engine or Docker Desktop with Docker Compose v2. No host Node.js or MongoDB installation is needed.
- **Manual setup:** Node.js 22 and npm, plus a reachable MongoDB instance (for example, a local MongoDB listening on `127.0.0.1:27017`, as assumed by `server/.env.example`).

## Running with Docker Compose (recommended)

From the project root:

```bash
cp .env.example .env
# Edit .env and replace the placeholder with a long, random JWT_SECRET value.
docker compose up --build
```

Then open <http://localhost:3000>. The API health check is at <http://localhost:5000/api/health>.

Notes:

- Compose fails at interpolation if `JWT_SECRET` is not set in the root `.env`; other server variables and the client build arguments are set in `compose.yaml`.
- The server waits for MongoDB to pass its health check before starting. The client is published at `3000:80` and the server at `5000:5000`; MongoDB is only reachable inside the Compose network.
- The client `VITE_API_URL`/`VITE_SOCKET_URL` values (`http://localhost:5000/...`) are Docker build arguments baked into the static bundle at build time. If you change them, rebuild with `docker compose up --build`. This setup assumes the browser runs on the same machine as Docker.
- If startup fails, inspect the logs with `docker compose logs -f`.

## Manual local development

Start a reachable MongoDB first (the server exits if it cannot connect). Then run the server and client in separate terminals, from the project root:

Server (terminal 1) — runs on <http://localhost:5000>:

```bash
cd server
cp .env.example .env
# Edit .env: set a real JWT_SECRET. The example already uses
# MONGODB_URI=mongodb://127.0.0.1:27017/equipment-tracker and CLIENT_URL=http://localhost:5173.
npm install
npm run dev
```

Client (terminal 2) — Vite dev server on <http://localhost:5173>:

```bash
cd client
cp .env.example .env
npm install
npm run dev
```

`npm run dev` uses nodemon for the server and Vite for the client. To run the server without auto-reload, use `npm start` in `server/` instead.

## Environment variables

Real `.env` files are git-ignored and must not be committed. There are three files, depending on how you run the app:

| Variable | Used by | Required | Description |
| --- | --- | --- | --- |
| `JWT_SECRET` | Server (root `.env` for Docker; `server/.env` for manual) | Yes | Signs and verifies JWTs. Compose interpolation fails if it is missing from the root `.env`. |
| `MONGODB_URI` | Server | Yes | MongoDB connection string. Manual example: `mongodb://127.0.0.1:27017/equipment-tracker`. Compose sets `mongodb://mongodb:27017/equipment-tracker`. |
| `CLIENT_URL` | Server | Yes | The single allowed browser origin for CORS and Socket.IO. Must match the client origin exactly: `http://localhost:3000` in Docker, `http://localhost:5173` for manual Vite. |
| `PORT` | Server | No | Server port. Defaults to `5000`. |
| `NODE_ENV` | Server | No | Defaults to `development`. The session cookie is marked `Secure` only when `NODE_ENV=production` (see below). |
| `VITE_API_URL` | Client | Yes, in practice | Axios base URL, e.g. `http://localhost:5000/api`. Set in `client/.env` for manual runs; passed as a build argument by Compose. |
| `VITE_SOCKET_URL` | Client | Yes, in practice | Socket.IO server URL, e.g. `http://localhost:5000`. Set in `client/.env` for manual runs; passed as a build argument by Compose. |

`VITE_*` variables are embedded in the frontend bundle when Vite starts/builds, so restart the dev server (manual) or rebuild the client image (Docker) after changing them.

### Local HTTP configuration

Both documented setups use plain HTTP on `localhost`, with the browser connecting cross-origin from the client port (3000 or 5173) to the server on port 5000. Login sets an `httpOnly` cookie named `token` with `SameSite=Lax` and a 24-hour max age; its `Secure` flag is only set when `NODE_ENV=production`. Compose and `server/.env.example` therefore use `NODE_ENV=development`, so the cookie is sent over local HTTP. `CLIENT_URL` must be the exact client origin (scheme, host, and port), or credentialed CORS and Socket.IO requests from the browser origin will be rejected.

### JWT logout limitation

JWTs are stateless and are not stored or denylisted server-side. Logout clears the `token` cookie in the browser and disconnects live sockets authenticated with that exact token, but it does not revoke the token itself: a copy of the token obtained elsewhere would remain acceptable until it expires (1 day after login). There is no refresh-token or revocation mechanism. Tabs in the same browser share the same cookie/token, so logging out in one such tab also disconnects that session's sockets in the other tabs; refresh another tab to see the login page.

## API endpoints

Base URL: `http://localhost:5000/api`. Successful responses use `{ success, message, data }`; validation failures return HTTP 400 with `{ success, message, errors: [{ field, message }] }`. Except for health, registration, login, and logout, endpoints require the `token` cookie set at login.

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| GET | `/api/health` | No | Health check; returns `{ success: true, message: "Equipment Tracker API is running" }`. |
| POST | `/api/auth/register` | No | Register with `{ name, email, password }`. Returns the created user without the password (HTTP 201), or HTTP 409 if the email is already registered. Does not set a session cookie. |
| POST | `/api/auth/login` | No | Log in with `{ email, password }`. Sets the `token` cookie and returns the user. |
| POST | `/api/auth/logout` | No | Clears the `token` cookie and disconnects sockets using that token. |
| GET | `/api/auth/me` | Yes | Returns the currently authenticated user. |
| GET | `/api/equipment` | Yes | Lists all equipment, newest first. |
| GET | `/api/equipment/:id` | Yes | Returns one equipment item by MongoDB ID. |
| POST | `/api/equipment` | Yes | Creates equipment from `{ name, type, status? }` (`status` defaults to `available`). HTTP 201. |
| PATCH | `/api/equipment/:id` | Yes | Partially updates equipment; at least one of `name`, `type`, `status` must be provided. |
| DELETE | `/api/equipment/:id` | Yes | Deletes equipment by ID and returns the deleted item. |

## Socket.IO events

Socket.IO connections are authenticated during the handshake using the `token` cookie (valid JWT for an existing user, from the allowed `CLIENT_URL` origin); unauthenticated connections are rejected, and each socket is disconnected when its token expires. The client emits no custom events — mutations go through REST, and after a successful database write the server broadcasts to all connected authenticated clients (including the originating tab).

| Direction | Event | Payload | Client handling |
| --- | --- | --- | --- |
| Server → client | `equipment:created` | Full created equipment object (`_id`, `name`, `type`, `status`, `createdAt`, `updatedAt`) | Inserts the item (or replaces it if the ID already exists). |
| Server → client | `equipment:updated` | Full updated equipment object | Replaces the item with the same `_id`. |
| Server → client | `equipment:deleted` | Equipment ID as a string | Removes the item with that ID. |

The dashboard also listens to built-in Socket.IO events to drive its status indicator: `connect` (shows “Live updates active” and refetches the equipment list), `disconnect` and `connect_error` (reconnecting or unavailable, depending on whether reconnection is active), `reconnect_attempt` (reconnecting), and `reconnect_failed` (unavailable).

## Testing real-time synchronization (two tabs)

Using Docker (for manual setup, substitute `http://localhost:5173` for `http://localhost:3000`):

1. Open <http://localhost:3000>, register an account, then log in. In Tab A, confirm the dashboard shows “Live updates active”.
2. Open the same URL in Tab B (same browser). Because tabs share the session cookie, Tab B restores the session and shows the dashboard — wait until it also shows “Live updates active”. If Tab B was opened before logging in, refresh it.
3. In Tab A, add a new equipment item. Without refreshing Tab B, the item and updated summary counts appear there.
4. Edit that item (for example, change its status) in Tab B. Tab A updates in place, without a reload.
5. Delete the item in Tab A and confirm the deletion. It disappears from Tab B without a reload.

## Stopping Docker and database persistence

```bash
docker compose down
```

This stops and removes the containers and network but keeps the named `mongodb_data` volume, which is mounted at `/data/db` in the MongoDB container. Users and equipment therefore persist across `docker compose down`/`up` cycles and image rebuilds; restart with `docker compose up` (add `--build` after code or build-argument changes).

To delete all application data, remove the volume explicitly:

```bash
docker compose down -v
```

This permanently deletes the `mongodb_data` volume and all users and equipment. Run it only when you intend to reset the database.
