# FURUSATO — frontend

Next.js 14 (App Router) + Tailwind + Framer Motion. It is a pure client of the
FURUSATO backend (`../backend`): menu, gallery, reservations and the admin
panel all read and write through the REST API. There is no mock data and no
browser-only storage any more.

## Run locally

Start the backend first (see `../backend/README.md`), then:

```bash
cp .env.local.example .env.local     # NEXT_PUBLIC_API_URL=http://localhost:5000/api
npm install
npm run dev                          # http://localhost:3000
```

## Environment variables

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Backend base URL **including `/api`**, no trailing slash. Required. |
| `NEXT_PUBLIC_SITE_URL` | Public URL of the site, used for Open Graph metadata. |

Both are public (they ship in the JS bundle). Secrets — JWT, Telegram bot
token, Cloudinary keys — belong to the backend only. After changing a
`NEXT_PUBLIC_*` value you must rebuild (`npm run build`), because Next.js inlines
it at build time.

## How the pieces connect

| Frontend | Backend call |
|---|---|
| `/menu` page, homepage "signature" block | `GET /menu?lang=` (dishes flagged `isSignature` feed the homepage) |
| `/gallery` page, homepage preview | `GET /gallery?lang=` |
| Reservation form | `POST /reservations` (backend validates, saves, sends the Telegram message) |
| `/admin/login` | `POST /auth/login` → JWT kept in `sessionStorage` |
| `/admin/reservations` | `GET/PATCH/DELETE /admin/reservations` |
| Homepage "Guest Reviews" block + write-a-review form | `GET /reviews`, `POST /reviews` (new reviews are `PENDING` until approved) |
| `/admin/reviews` | `GET/PATCH/DELETE /admin/reviews` (approve / hide / reply / delete) |
| `/admin/menu`, `/admin/gallery` | `GET/POST/PATCH/DELETE /admin/menu`, `/admin/gallery` |
| Photo upload in the admin | `POST /admin/upload` (Cloudinary) |

The language switcher sends `?lang=en|ru|ja`; the backend returns text in that
language. Every response is `{ success, data }`; `lib/http.js` unwraps it and
raises `ApiError` with a machine-readable `code` (e.g. `PAST_RESERVATION`),
which the reservation form maps to translated messages.

Code map:

```
lib/http.js        fetch wrapper + ApiError
lib/api.js         public API (menu, gallery, reservations) + reshaping for the UI
lib/adminApi.js    login, JWT handling, admin CRUD, image upload
lib/imageUpload.js client-side resize before upload (backend limit: 5 MB)
lib/data.js        static content: restaurant contacts, hero/section photos, time slots
```

Static on purpose: address, phone, opening hours, map and the section photos on
the landing page still live in `lib/data.js` / `lib/i18n/content.js`. Only the
menu, gallery and reservations are dynamic.

## Admin panel

`/admin` signs in with the **email and password** of the admin user created by
`npm run seed` on the backend. Menu items are edited in all three languages
(RU/EN/JA); a language left empty reuses the first one you filled in. A dish
flagged "Signature" appears in the homepage block (first 6 are shown). Photos
are uploaded to Cloudinary through the backend, or you can paste an image URL.

## Images

`next.config.js` allows remote images from any `https` host, so photos added in
the admin work wherever they are hosted. Once everything is on Cloudinary you
can tighten `remotePatterns` to `res.cloudinary.com` and `images.unsplash.com`.

## Deploy

See `../DEPLOY.md`.
