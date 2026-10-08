# FURUSATO Backend

Production-ready REST API backend for **FURUSATO**, a premium Japanese restaurant.
Built as a standalone API — a separate developer builds the Next.js frontend,
which talks to this service via `NEXT_PUBLIC_API_URL`.

Stack: **Node.js, TypeScript, Express, MongoDB (Mongoose)**.
Supports **3 languages**: Russian (`ru`), English (`en`), Japanese (`ja`).

---

## 1. Requirements

- Node.js 20+
- MongoDB 6+ (local, Docker, or Atlas)
- npm

---

## 2. Installation

```bash
npm install
```

---

## 3. Environment variables

```bash
cp .env.example .env
```

| Variable | Description |
|---|---|
| `PORT` | Port the API listens on (default `5000`) |
| `MONGODB_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random secret for signing JWTs |
| `JWT_EXPIRES_IN` | Token lifetime like `15m`, `8h`, `7d` (validated on startup - it is **not** a secret) |
| `FRONTEND_URL` | Exact origin(s) allowed by CORS, comma-separated, no trailing slash, e.g. `https://furusato.uz,https://www.furusato.uz` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Used only by the seed script to create the first admin user |
| `TELEGRAM_BOT_TOKEN` / `TELEGRAM_ADMIN_CHAT_ID` | For new-reservation notifications |
| `CLOUDINARY_CLOUD_NAME` / `CLOUDINARY_API_KEY` / `CLOUDINARY_API_SECRET` | Image hosting |
| `DEFAULT_LANGUAGE` | Fallback language when none is requested (`ru`); must be `ru`, `en` or `ja` |
| `TRUST_PROXY` | Reverse-proxy hops in front of the API (default `1`; `0` if exposed directly). Required for correct per-IP rate limiting behind Vercel/Render/Nginx |
| `RESTAURANT_UTC_OFFSET_HOURS` | Restaurant's UTC offset (default `5` = Tashkent), used to reject reservations in the past |

Never commit `.env`. In production the API refuses to start if `JWT_SECRET` is shorter than 32 characters or still starts with `change`.

---

## 4. MongoDB setup

**Option A — Docker (fastest):**

```bash
docker run --name furusato-mongo -p 27017:27017 -d mongo:7
```

```env
MONGODB_URI="mongodb://localhost:27017/furusato"
```

**Option B — MongoDB Atlas (cloud):**

Create a free cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas), then:

```env
MONGODB_URI="mongodb+srv://<user>:<password>@<cluster>.mongodb.net/furusato?retryWrites=true&w=majority"
```

No migrations needed — Mongoose creates collections and indexes automatically
on first write / app start.

---

## 5. Seed the database

```bash
npm run seed                   # first-time setup on an EMPTY database
npm run seed -- --admin-only   # only create / update the admin user (safe on live data)
npm run seed -- --force        # wipe menu, gallery and restaurant info, then re-seed
```

The seed data lives in `scripts/seed-data.json` and mirrors the FURUSATO
frontend 1:1 - 6 categories, 22 dishes (prices, ratings, photos, RU/EN/JA
texts, 6 flagged `isSignature`), 7 gallery photos and the restaurant record.
It also creates the admin user from `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

**Safety:** without `--force` the script refuses to run if the target database
already contains menu / gallery / restaurant data, and it prints the database
name it connected to. Always use a database name that belongs to this project.

---

## 6. Development

```bash
npm run dev
```

Runs on `http://localhost:5000` (or your `PORT`) with hot reload via `tsx watch`.

---

## 7. Production build

```bash
npm run build   # compiles src/ -> dist/ (uses tsconfig.build.json)
npm start       # node dist/server.js
```

**Docker:**

```bash
docker compose up -d --build   # API + MongoDB, reads .env
```

---

## 8. Language selection

Every public GET endpoint returns localized text. Language is resolved as:

1. `?lang=ru|en|ja` query param
2. `Accept-Language` header
3. `DEFAULT_LANGUAGE` env var

Example: `GET /api/menu?lang=ja`

Under the hood, translatable fields are stored per-document as `nameRu` /
`nameEn` / `nameJa` (and `descriptionRu/En/Ja`) — the API collapses them into
a single `name` / `description` key in the requested language before
responding, falling back RU → EN → JA if a translation is missing.

---

## 9. API documentation

Base URL: `/api`

### Public

| Method | Path | Description |
|---|---|---|
| GET | `/health` | Health check |
| GET | `/menu` | All available menu items |
| GET | `/menu/categories` | All categories |
| GET | `/menu/categories/:slug` | Category + its items |
| GET | `/restaurant` | Restaurant info |
| GET | `/gallery` | Published gallery items |
| POST | `/reservations` | Create a reservation (rate-limited) |
| GET | `/reviews?page=&limit=` | Approved reviews + `summary { average, count, distribution }` |
| POST | `/reviews` | Submit a review `{ name, rating 1-5, comment 10-600 }` → stored as `PENDING` (rate-limited: 5/hour/IP) |
| POST | `/auth/login` | Admin login (rate-limited) |

### Admin (JWT, role `ADMIN`, header `Authorization: Bearer <token>`)

| Method | Path |
|---|---|
| GET | `/admin/reviews?status=&rating=&page=&limit=` — list + `summary.counts` per status |
| PATCH | `/admin/reviews/:id` — body `{ "status": "APPROVED"\|"HIDDEN"\|"PENDING", "reply": "..." }` |
| DELETE | `/admin/reviews/:id` |
| GET | `/admin/reservations?status=&date=&page=&limit=` |
| PATCH | `/admin/reservations/:id` — body `{ "status": "CONFIRMED" }` (`PENDING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`) |
| DELETE | `/admin/reservations/:id` |
| GET | `/admin/menu?categoryId=` — all dishes incl. unavailable, raw (all translations) |
| GET | `/admin/menu/categories` — all categories, raw |
| GET | `/admin/gallery` — all gallery items incl. unpublished, raw |
| GET / PATCH | `/admin/restaurant` — read / partially update restaurant info |
| POST | `/admin/upload` — `multipart/form-data`, field `image` (JPEG/PNG/WebP/AVIF, ≤ 5 MB) → `{ url, publicId }` |
| POST | `/admin/menu` |
| PATCH | `/admin/menu/:id` |
| DELETE | `/admin/menu/:id` |
| POST | `/admin/menu/categories` |
| PATCH | `/admin/menu/categories/:id` |
| DELETE | `/admin/menu/categories/:id` |
| POST | `/admin/gallery` |
| PATCH | `/admin/gallery/:id` |
| DELETE | `/admin/gallery/:id` |

All `:id` params are MongoDB ObjectIds (24 hex characters).

All responses follow:

```json
{ "success": true, "data": {} }
```

or

```json
{ "success": false, "message": "...", "error": "VALIDATION_ERROR" }
```

Paginated admin lists also include:

```json
"pagination": { "page": 1, "limit": 20, "total": 100, "totalPages": 5 }
```

### Menu item / category / gallery admin bodies

Multilingual fields are sent explicitly, e.g. for `POST /admin/menu`:

```json
{
  "nameRu": "Ролл Калифорния",
  "nameEn": "California Roll",
  "nameJa": "カリフォルニアロール",
  "descriptionRu": "...",
  "descriptionEn": "...",
  "descriptionJa": "...",
  "price": 78000,
  "categoryId": "6512f1e2a1b2c3d4e5f6a7b8",
  "image": "https://...",
  "rating": 4.8,
  "isSignature": false,
  "isAvailable": true,
  "sortOrder": 1
}
```

`rating` is `0`-`5` (`0` = not rated, hidden on the site). `isSignature: true` puts the dish in the homepage "signature" block. Send `image: ""` to remove a photo.

Gallery bodies: `titleRu/En/Ja`, `image` (URL), `size` (`large` | `small` | `vertical` | `wide`, the masonry aspect ratio), `sortOrder`, `isPublished`.

---

### Reservation rules

`POST /reservations` accepts `date` (`YYYY-MM-DD`) and `time` (`HH:mm`, restaurant local time). Returns `400 PAST_RESERVATION` if the slot is in the past and `400 TOO_FAR_AHEAD` if it is more than 180 days out.

### Image upload flow

1. Admin panel sends the file to `POST /admin/upload` (Bearer token, multipart field `image`).
2. Use the returned `url` as `image` in `POST/PATCH /admin/menu` or `/admin/gallery`.
3. Returns `503 STORAGE_NOT_CONFIGURED` if the Cloudinary env vars are empty.

---

## 10. Authentication

`POST /api/auth/login`

```json
{ "email": "admin@furusato.example", "password": "..." }
```

Returns:

```json
{
  "success": true,
  "data": {
    "accessToken": "...",
    "user": { "id": "...", "email": "...", "role": "ADMIN" }
  }
}
```

Send the token on protected routes as `Authorization: Bearer <accessToken>`.
Passwords are hashed with bcrypt and never stored or logged in plain text.

---

## 11. Telegram setup

1. Create a bot with [@BotFather](https://t.me/BotFather), copy the token into `TELEGRAM_BOT_TOKEN`.
2. Get the admin chat/group ID (e.g. via `@userinfobot` or the bot's own `getUpdates`), put it in `TELEGRAM_ADMIN_CHAT_ID`.
3. Open your bot in Telegram and press **Start** once (a bot cannot message you first). For a group: add the bot to it; the chat id starts with `-100`.
4. Run `npm run telegram:test` — it sends one test message so you can confirm it works before going live.
5. Every new reservation and every new review sends a notification; a Telegram failure never blocks the request — it's logged and swallowed.
6. On Vercel set `TELEGRAM_BOT_TOKEN` and `TELEGRAM_ADMIN_CHAT_ID` in the project's Environment Variables (the local `.env` is not deployed) and redeploy.

---

## 12. Cloudinary setup

1. Create a free account at [cloudinary.com](https://cloudinary.com).
2. Copy the Cloud Name, API Key, and API Secret from the dashboard into `.env`.
3. Images are stored only as Cloudinary URLs in MongoDB — never as binary data.
4. The admin panel uploads through `POST /admin/upload`, which streams the file to Cloudinary and returns its URL.

---

## 13. Frontend integration

In the Next.js project:

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

```ts
const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/menu?lang=en`);
const { data } = await res.json();
```

`FRONTEND_URL` on the backend must exactly match the frontend's origin (comma-separate several). CORS is an allow-list; there is no `origin: "*"`.

---

## 14. Testing

```bash
npm test
```

Covers: health check, auth login (invalid credentials), reservation validation and creation, and that admin routes reject requests with no/invalid tokens. Tests that touch menu/reservation data need a real MongoDB reachable via `MONGODB_URI` — point it at a disposable test database (e.g. `furusato_test`).

---

## 15. Project structure

```
src/
├── server.ts               # process entrypoint, graceful shutdown
├── app.ts                  # Express app: middleware + routes
├── config/                 # env, database (Mongoose connect), logger
├── models/                 # Mongoose schemas/models + shared toJSON transform
├── controllers/             # request/response glue
├── routes/                   # route definitions + validation wiring
├── services/                  # business logic + Mongoose queries
├── middleware/                 # auth, error handling, rate limiting, validation, language
├── schemas/                     # Zod input schemas
├── utils/                        # jwt, password hashing, response helpers, i18n
└── types/                         # shared types (Role, ReservationStatus, Language), Express Request augmentation

scripts/
└── seed.ts

tests/
```

---

## 16. Data model notes

- IDs are MongoDB ObjectIds, returned to the client as `id` (string) — `_id` and Mongoose's `__v` are stripped from every JSON response via a shared `toJSON` transform.
- `MenuItem.categoryId` is a reference to `MenuCategory`; `GET /menu` populates it and returns it as a nested `category` object.
- Deleting a category with existing menu items is blocked (`409 CATEGORY_NOT_EMPTY`) — delete or reassign its items first.
- `RestaurantInfo` is a singleton collection — the seed script keeps exactly one document.
