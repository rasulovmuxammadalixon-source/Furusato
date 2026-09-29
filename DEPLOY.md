# FURUSATO — запуск и публикация

Проект состоит из двух частей, которые общаются по HTTP:

```
frontend/   Next.js сайт + админка   ->  Vercel
backend/    Express API + MongoDB    ->  Render / Railway (любой Node-хостинг или Docker)
```

Сайт (`frontend`) ходит в API (`backend`) по адресу из `NEXT_PUBLIC_API_URL`.
API разрешает запросы только с адреса из `FRONTEND_URL` (CORS).

---

## A. Быстрый запуск на своём компьютере

Нужны Node.js 20+ и MongoDB (проще всего в Docker).

```bash
# 1) база
docker run --name furusato-mongo -p 27017:27017 -d mongo:7

# 2) бэкенд
cd backend
cp .env.example .env          # для локали можно оставить значения по умолчанию
npm install
npm run seed                  # меню, галерея, админ (admin@furusato.example / из ADMIN_PASSWORD)
npm run dev                   # http://localhost:5000/api/health

# 3) фронтенд (в другом терминале)
cd frontend
cp .env.local.example .env.local
npm install
npm run dev                   # http://localhost:3000
```

Проверьте: `/menu` показывает блюда, `/reservation` создаёт бронь,
`/admin/login` пускает по email/паролю админа, бронь видна в `/admin/reservations`.

---

## B. Публикация в интернет

### 1. MongoDB Atlas (база)
1. Создайте кластер, затем пользователя БД (Database Access).
2. Network Access → добавьте `0.0.0.0/0` (у Render нет постоянного IP).
3. Скопируйте строку подключения и **впишите имя базы `furusato`**:
   `mongodb+srv://USER:PASS@CLUSTER.mongodb.net/furusato?retryWrites=true&w=majority`
   Используйте отдельную базу именно для этого проекта — не ту, где лежит другой сайт.

### 2. Заполнить базу (один раз, с вашего компьютера)
В `backend/.env` поставьте `MONGODB_URI` от Atlas, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (8+ символов), затем:
```bash
cd backend && npm install && npm run seed
```
Скрипт откажется работать, если в базе уже есть данные (защита от случайного стирания).
Только создать/обновить админа: `npm run seed -- --admin-only`.

### 3. Бэкенд на Render
Загрузите проект на GitHub (папки `backend` и `frontend` в одном репозитории или в двух).

Render → New → Web Service → ваш репозиторий:

| Поле | Значение |
|---|---|
| Root Directory | `backend` |
| Runtime | Node |
| Build Command | `npm ci && npm run build` |
| Start Command | `npm start` |
| Health Check Path | `/api/health` |

Environment (Render сам задаёт `PORT`):

| Переменная | Значение |
|---|---|
| `NODE_ENV` | `production` |
| `MONGODB_URI` | строка из шага 1 |
| `JWT_SECRET` | 32+ случайных символов: `openssl rand -hex 32` |
| `JWT_EXPIRES_IN` | `7d` (только срок: `15m`, `8h`, `7d`) |
| `FRONTEND_URL` | пока `http://localhost:3000`, поменяем в шаге 5 |
| `TRUST_PROXY` | `1` |
| `RESTAURANT_UTC_OFFSET_HOURS` | `5` |
| `DEFAULT_LANGUAGE` | `ru` |
| `TELEGRAM_BOT_TOKEN`, `TELEGRAM_ADMIN_CHAT_ID` | для уведомлений о бронях (по желанию) |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | для загрузки фото из админки (по желанию) |

После деплоя откройте `https://<ваш-сервис>.onrender.com/api/health` — должно быть `{"success":true,...}`,
а `/api/menu?lang=en` — список блюд. (На бесплатных тарифах сервис может «засыпать»,
первый запрос после паузы тогда будет медленным.)

### 4. Фронтенд на Vercel
Vercel → Add New Project → тот же репозиторий → **Root Directory: `frontend`** (Framework: Next.js).

| Переменная | Значение |
|---|---|
| `NEXT_PUBLIC_API_URL` | `https://<ваш-сервис>.onrender.com/api` (с `/api`, без `/` в конце) |
| `NEXT_PUBLIC_SITE_URL` | адрес сайта на Vercel (или ваш домен) |

Deploy. Vercel выдаст адрес вида `https://furusato-xxxx.vercel.app`.

### 5. Разрешить сайту обращаться к API (CORS) — не пропускайте
В Render поменяйте `FRONTEND_URL` на адрес сайта из шага 4, без `/` в конце
(несколько адресов — через запятую: `https://furusato.uz,https://www.furusato.uz`) и дождитесь редеплоя.
Если этого не сделать, сайт откроется, но меню/галерея не загрузятся.

### 6. Проверка
1. Сайт открывается, меню и галерея грузятся на всех трёх языках.
2. Бронь через форму → приходит сообщение в Telegram → бронь видна в `/admin/reservations`.
3. `/admin/login` с email/паролем из шага 2; правка блюда видна на `/menu`.
4. Загрузка фото в админке работает (нужен Cloudinary).

---

## C. Безопасность — сделайте до публикации

- В присланных архивах лежали рабочие секреты (строка подключения MongoDB с паролем и токен Telegram-бота).
  Считайте их скомпрометированными: **смените пароль пользователя в Atlas** и **перевыпустите токен бота**
  (`/revoke` в @BotFather). В этот пакет секреты не включены — только `.env.example`.
- В `backend/.env` в `JWT_EXPIRES_IN` был вставлен длинный секрет — из-за этого логин в админку бы не работал.
  Теперь сервер проверяет формат при старте. Сгенерируйте новый `JWT_SECRET`.
- Файлы `.env` и `.env.local` не коммитьте (они уже в `.gitignore`).
- Уведомления в Telegram теперь отправляет только бэкенд (переменные `TELEGRAM_*` — на Render).
  Старый серверный роут на фронте удалён, дублей больше нет.
