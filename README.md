# Secure Campus

A campus security & management system — report incidents, broadcast alerts, track
lost & found, log visitors, and coordinate guard patrols, all behind role-based
access.

- **Backend:** Express 5 · Prisma 6 · MongoDB · TypeScript · JWT (RS256, httpOnly cookie) · argon2
- **Frontend:** React 19 · Vite 7 · TypeScript · Tailwind CSS v4 · shadcn-style UI · React Router 7 · Sonner
- **UI:** Warm stone + emerald theme with full light/dark mode, Inter + JetBrains Mono.

---

## Features

| Area | Description | Access |
|------|-------------|--------|
| **Dashboard** | Live counts (members, open incidents, visitors) + campus directory | Admin |
| **Report Incident** | Log a safety incident | All roles |
| **Lost & Found** | Report a missing item | All roles |
| **Broadcast Alert** | Notify a group (Students / Faculty / Guards) | Admin |
| **Visitor Log** | View the visitor check-in log | Admin |
| **Visitor check-in** | Record a visit | **Public — no login** |
| **Patrol Roster** | Assign guards to areas | Admin |
| **Register / approve users** | Self-serve sign-up; admin onboards & approves | Public + Admin |
| **Profile** | Personal details + reported activity | All roles |

Roles: `ADMIN`, `STUDENT`, `FACULTY`, `GUARD`. Routes are guarded on both the client
(redirects) and the server (`protect` middleware + JWT).

### Access model

- **Students self-register** from the login page (`/register`). New accounts are
  created as `STUDENT` with `approved: false` and **cannot sign in until an admin
  approves them** (pending approvals surface on the dashboard).
- **Admins** onboard members from *Register User* — those accounts can be any role
  and are **approved automatically**.
- **Visitors** (guests) record a visit at `/visitor-checkin` **without an account**.
  The visitor *log* itself remains admin-only.

---

## Prerequisites

- **Node.js** 20+
- **pnpm** 9+
- **MongoDB** 6+ — either a local install **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

> Prisma uses MongoDB transactions, which require a **replica set**. Atlas clusters
> are replica sets out of the box; for a local install you enable a single-node
> replica set (see setup below).

---

## Getting started

### 1. Install dependencies

```bash
pnpm install          # root (server) — also runs `prisma generate`
pnpm run client:install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Then fill in `.env`:

- `DATABASE_URL` — your MongoDB connection string.
  - **Local:** `mongodb://127.0.0.1:27017/secure-campus?replicaSet=rs0`
  - **Atlas:** `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/secure-campus?retryWrites=true&w=majority`
    (URL-encode any special characters in the password)
- `JWT_PRIVATE_KEY` / `JWT_PUBLIC_KEY` — a base64-encoded RS256 PEM keypair. Generate one with:

  ```bash
  node -e "const{generateKeyPairSync}=require('crypto');const{publicKey,privateKey}=generateKeyPairSync('rsa',{modulusLength:2048,publicKeyEncoding:{type:'spki',format:'pem'},privateKeyEncoding:{type:'pkcs8',format:'pem'}});console.log('JWT_PRIVATE_KEY='+Buffer.from(privateKey).toString('base64'));console.log('JWT_PUBLIC_KEY='+Buffer.from(publicKey).toString('base64'));"
  ```

### 3. Make sure MongoDB is a replica set

**Option A — MongoDB Atlas (recommended, easiest):**

1. Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).
2. **Database Access** → add a database user (username + password).
3. **Network Access** → add your IP (or `0.0.0.0/0` for dev).
4. **Connect → Drivers** → copy the `mongodb+srv://…` string into `DATABASE_URL`.

Atlas clusters are already replica sets, so there's nothing else to configure.

**Option B — Local MongoDB:** enable a single-node replica set once. Add to your
`mongod.cfg` and restart the MongoDB service:

```yaml
replication:
  replSetName: rs0
```

Then initiate it once (via `mongosh`):

```js
rs.initiate({ _id: 'rs0', members: [{ _id: 0, host: '127.0.0.1:27017' }] })
```

### 4. Sync the schema & seed data

```bash
pnpm exec prisma db push   # create collections + indexes
pnpm run seed              # seed users + sample data (idempotent)
```

### 5. Run

```bash
pnpm run dev
```

- API → http://localhost:3000
- Client → http://localhost:5173 (proxies `/api` to the server)

---

## Default credentials (from `pnpm run seed`)

| Role | Email | Password |
|------|-------|----------|
| **Admin** | `admin@campus.edu` | `Admin@12345` |
| Guard | `guard.ravi@campus.edu` | `Password@123` |
| Guard | `guard.meera@campus.edu` | `Password@123` |
| Faculty | `faculty.anita@campus.edu` | `Password@123` |
| Student | `student.arjun@campus.edu` | `Password@123` |

> These are development-only credentials. Generate fresh JWT keys and change
> passwords before deploying anywhere real.

---

## Scripts

| Script | What it does |
|--------|--------------|
| `pnpm run dev` | Run server + client together (concurrently) |
| `pnpm run server:dev` | API only, with watch |
| `pnpm run client:dev` | Client only (Vite) |
| `pnpm run seed` | Seed the database |
| `pnpm run build` | Build server (`tsc`) + client (`vite build`) |
| `pnpm start` | Run the production build |

---

## API reference

All `/api/*` routes except register/login/logout require a valid `jwt` cookie.

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| `POST` | `/api/auth/register` | Public* | Self-register (pending STUDENT); admins create approved users with a role |
| `POST` | `/api/auth/login` | Public | Log in (sets httpOnly `jwt` cookie); blocked until approved |
| `POST` | `/api/auth/logout` | Public | Clear the session cookie |
| `GET`  | `/api/auth/me` | Auth | Current user + their activity |
| `GET`  | `/api/users` | Admin | List users (directory) |
| `PATCH`| `/api/users/:id/approve` | Admin | Approve a pending account |
| `GET`  | `/api/incident/open-incidents` | Auth | Open incidents |
| `POST` | `/api/incident/report` | Auth | Report an incident |
| `POST` | `/api/lost-item/report` | Auth | Report a lost item |
| `POST` | `/api/alert/new-alert` | Auth | Broadcast an alert to a role |
| `GET`  | `/api/guard` | Auth | List guards |
| `POST` | `/api/guard/assign-post` | Auth | Assign a guard to a patrol |
| `GET`  | `/api/visitor` | Admin | List visitors |
| `POST` | `/api/visitor/new-visitor` | Public | Log a visit (guests) |

\* `register` reads the optional `jwt` cookie: an authenticated admin gets to set
the role and the account is auto-approved; everyone else creates a pending student.

---

## Project structure

```
secure-campus/
├── config/            # env-driven app config (validated at startup)
├── controllers/       # route handlers (Prisma)
├── exceptions/        # typed HTTP exceptions
├── lib/
│   ├── prisma/        # Prisma client singleton
│   └── utils/         # hashing (argon2), JWT (RS256)
├── middlewares/       # auth (protect) + error handler
├── routes/api/        # Express routers
├── prisma/            # schema.prisma + seed.ts
├── index.ts           # server entry
└── client/            # React + Vite + Tailwind frontend
    └── src/
        ├── components/  # ui/ (shadcn-style), layout, guards, theme
        ├── config/      # nav config
        ├── context/     # auth context
        ├── lib/         # api helper, cn util
        └── pages/       # one component per route
```
