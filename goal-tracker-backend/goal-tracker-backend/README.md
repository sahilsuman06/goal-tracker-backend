# 🎯 Goal Tracker — Backend Architecture

> Node.js · Express · PostgreSQL · Prisma · JWT

---

## 📦 Installation

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file and fill in values
cp .env.example .env

# 3. Generate Prisma client
npm run db:generate

# 4. Run database migrations
npm run db:migrate

# 5. (Optional) Seed development data
npm run db:seed

# 6. Start development server
npm run dev
```

---

## 📁 Folder Structure

```
goal-tracker-backend/
│
├── prisma/
│   ├── schema.prisma          # Database schema & enums
│   └── seed.js                # Dev seed data
│
├── src/
│   ├── server.js              # Entry point — boots Express + DB
│   ├── app.js                 # Express config — middleware, routes
│   │
│   ├── config/
│   │   ├── db.js              # Prisma singleton + connectDB()
│   │   ├── cors.js            # CORS allowed origins
│   │   └── jwt.js             # JWT secret/expiry constants
│   │
│   ├── middleware/
│   │   ├── authenticate.js    # Verifies JWT, sets req.user
│   │   ├── authorize.js       # RBAC — authorize(ROLES.ADMIN)
│   │   ├── errorHandler.js    # 404 catch + global error formatter
│   │   └── rateLimiter.js     # IP-based rate limiting
│   │
│   ├── routes/
│   │   └── v1/
│   │       ├── index.js       # Registers all v1 routes
│   │       ├── auth.routes.js
│   │       └── user.routes.js
│   │
│   ├── controllers/
│   │   ├── auth.controller.js # Thin — parse req, call service, send res
│   │   └── user.controller.js
│   │
│   ├── services/
│   │   ├── auth.service.js    # Auth business logic + DB via Prisma
│   │   └── user.service.js    # User business logic + DB via Prisma
│   │
│   └── utils/
│       ├── response.js        # sendSuccess / sendError / sendCreated ...
│       ├── AppError.js        # Custom operational error class
│       ├── asyncHandler.js    # Wraps async controllers (no try/catch needed)
│       └── jwtHelper.js       # signAccessToken / verifyAccessToken / etc.
│
├── .env.example
├── .gitignore
└── package.json
```

---

## 🔄 How The Layers Communicate

```
HTTP Request
     │
     ▼
[Express Router]  ← routes/v1/auth.routes.js
     │  Attaches middleware chain: authenticate → authorize → controller
     ▼
[Middleware]       ← authenticate.js verifies JWT, sets req.user
     │              authorize.js checks req.user.role
     ▼
[Controller]       ← auth.controller.js / user.controller.js
     │  Reads req.body / req.params, calls service, sends response
     ▼
[Service]          ← auth.service.js / user.service.js
     │  Business logic, validation, password hashing, token generation
     ▼
[Prisma ORM]       ← config/db.js (prisma singleton)
     │  Translates to SQL and queries PostgreSQL
     ▼
[PostgreSQL]
```

**Rule:** Each layer only talks to the layer directly below it.
Controllers never query the DB. Services never read `req`.

---

## 🔐 Authentication Flow

```
POST /api/v1/auth/login
  └─ authRateLimiter (10 req / 15 min per IP)
  └─ AuthController.login
       └─ AuthService.login({ email, password })
            └─ prisma.user.findUnique
            └─ bcrypt.compare(password, hash)
            └─ generateTokenPair({ id, role })
            └─ return { accessToken, refreshToken, user }

  ← 200 { accessToken, refreshToken, user }
```

**Subsequent protected requests:**
```
Authorization: Bearer <accessToken>
  └─ authenticate middleware
       └─ verifyAccessToken(token)
       └─ req.user = { id, role, iat, exp }
  └─ authorize(ROLES.ADMIN)  ← optional role check
  └─ controller runs
```

---

## 👥 Role System

| Role       | Can do                                       |
|------------|----------------------------------------------|
| `EMPLOYEE` | View/update own profile, manage own goals    |
| `MANAGER`  | All employee access + view team members      |
| `ADMIN`    | Full access — manage users, roles, all data  |

**Apply to a route:**
```js
// Only admins
router.delete("/:id", authenticate, authorize(ROLES.ADMIN), deleteUser);

// Managers and admins
router.get("/team", authenticate, authorize(ROLES.MANAGER, ROLES.ADMIN), getTeam);
```

---

## 🌐 API Versioning

All routes are namespaced under `/api/v1`. When you need breaking changes:

1. Create `src/routes/v2/` with new route files
2. Register it in `app.js`: `app.use("/api/v2", v2Router)`
3. v1 continues working unmodified

---

## 📋 Available Scripts

| Command               | Description                              |
|-----------------------|------------------------------------------|
| `npm run dev`         | Dev server with hot-reload (nodemon)     |
| `npm start`           | Production server                        |
| `npm run db:migrate`  | Run new Prisma migrations (dev)          |
| `npm run db:migrate:prod` | Deploy migrations (production)       |
| `npm run db:generate` | Re-generate Prisma client after schema change |
| `npm run db:studio`   | Open Prisma Studio (visual DB browser)   |
| `npm run db:seed`     | Seed dev database with test users        |
| `npm run db:reset`    | Drop + recreate DB + re-seed (dev only!) |

---

## 🔑 Environment Variables

| Variable                   | Description                        | Required |
|----------------------------|------------------------------------|----------|
| `PORT`                     | Server port (default 5000)         | No       |
| `NODE_ENV`                 | `development` / `production`       | Yes      |
| `DATABASE_URL`             | PostgreSQL connection string       | Yes      |
| `JWT_SECRET`               | Access token signing key           | Yes      |
| `JWT_EXPIRES_IN`           | Access token TTL (e.g. `7d`)       | No       |
| `JWT_REFRESH_SECRET`       | Refresh token signing key          | Yes      |
| `JWT_REFRESH_EXPIRES_IN`   | Refresh token TTL (e.g. `30d`)     | No       |
| `ALLOWED_ORIGINS`          | Comma-separated CORS origins       | No       |
| `RATE_LIMIT_WINDOW_MS`     | Rate limit window in ms            | No       |
| `RATE_LIMIT_MAX_REQUESTS`  | Max requests per window            | No       |

---

## ➕ Adding a New Feature (e.g. Goals)

1. **Schema** → Add `Goal` model to `prisma/schema.prisma`
2. **Migrate** → `npm run db:migrate`
3. **Service** → Create `src/services/goal.service.js`
4. **Controller** → Create `src/controllers/goal.controller.js`
5. **Routes** → Create `src/routes/v1/goal.routes.js`
6. **Register** → Add `router.use("/goals", goalRoutes)` in `routes/v1/index.js`

---

## 🏥 Health Check

```
GET /health
→ 200 { success: true, message: "...", environment, timestamp }

GET /api/v1/ping
→ 200 { success: true, message: "API v1 is alive 🏓" }
```
