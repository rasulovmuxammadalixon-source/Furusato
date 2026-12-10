# FURUSATO — Yapon restorani veb-sayti

<p align="center">
  **Zamonaviy yapon restorani uchun to‘liq Full-Stack veb-platforma**
</p>

<p align="center">
  <a href="https://furusato-53ey.vercel.app/menu">Live Demo</a> ·
  <a href="https://github.com/rasulovmuxammadalixon-source/Furusato">GitHub Repository</a>
</p>

---

## Loyiha haqida

**FURUSATO** — yapon restorani uchun yaratilgan zamonaviy veb-platforma. Loyiha mijozlarga restoran menyusini ko‘rish, taomlar haqida ma’lumot olish, stol band qilish va sharh qoldirish imkoniyatini beradi.

Platformada restoran ma’lumotlari, menyu, galereya, bron qilish va sharhlarni boshqarish uchun alohida admin panel mavjud.

## Asosiy imkoniyatlar

- **Menyu:** taomlarni kategoriyalar bo‘yicha ko‘rish, narxlar va tavsiflar.
- **Ko‘p tillilik:** o‘zbekcha emas, rus, ingliz va yapon tillaridagi kontent.
- **Bron qilish:** onlayn stol band qilish formasi.
- **Telegram xabarnomalari:** yangi bronlar haqida administratorga xabar yuborish.
- **Sharhlar:** mijozlar fikr qoldirishi va baho berishi.
- **Sharhlarni moderatsiya qilish:** administrator sharhlarni tasdiqlashi yoki yashirishi mumkin.
- **Galereya:** restoran suratlarini ko‘rish.
- **Admin panel:** menyu, kategoriyalar, bronlar, sharhlar va galereyani boshqarish.
- **Rasm yuklash:** Cloudinary orqali rasmlarni yuklash.
- **Responsive Design:** turli ekran o‘lchamlariga mos interfeys.

## Texnologiyalar

### Frontend
- Next.js 14
- React 18
- JavaScript
- Tailwind CSS
- Framer Motion
- Lucide React

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs
- Zod Validation
- Express Rate Limit
- Helmet

### Integratsiyalar
- Telegram Bot API
- Cloudinary
- Vercel

## Loyiha tuzilishi

```text
Furusato/
│
├── frontend/
│   ├── app/
│   │   ├── admin/
│   │   ├── menu/
│   │   ├── gallery/
│   │   ├── reservation/
│   │   └── contact/
│   │
│   ├── components/
│   ├── lib/
│   └── public/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── utils/
│   │
│   ├── scripts/
│   └── tests/
│
└── DEPLOY.md
```

## Loyihani lokal ishga tushirish

### Talablar
- Node.js 20+
- npm
- MongoDB

### 1. Repository'ni yuklab olish

```bash
git clone https://github.com/rasulovmuxammadalixon-source/Furusato.git
cd Furusato
```

### 2. Backend sozlamalari

```bash
cd backend
npm install
```

`.env.example` faylidan `.env` yarating va kerakli environment variables qiymatlarini kiriting.

MongoDB ulanish manzili va JWT_SECRET sozlangan bo‘lishi kerak.

Ma’lumotlar bazasini boshlang‘ich ma’lumotlar bilan to‘ldirish:

```bash
npm run seed
```

Backend'ni ishga tushirish:

```bash
npm run dev
```

Backend odatda `http://localhost:5000` manzilida ishlaydi.

### 3. Frontend sozlamalari

Yangi terminal oynasida:

```bash
cd frontend
npm install
```

`.env.local.example` faylidan `.env.local` yarating.

API manzilini sozlang:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Frontend'ni ishga tushirish:

```bash
npm run dev
```

Sayt: `http://localhost:3000`

Admin panel: `http://localhost:3000/admin/login`

## Muhim eslatma

Haqiqiy parollar, JWT secret, MongoDB ulanish ma’lumotlari, Telegram tokenlari va Cloudinary maxfiy kalitlarini GitHub'ga joylashtirmang.

Barcha maxfiy ma’lumotlar faqat backend environment variables ichida saqlanishi kerak.

## Muallif

**Muhammadalixon Rasulov**

Frontend / Full-Stack Developer

- GitHub: [rasulovmuxammadalixon-source](https://github.com/rasulovmuxammadalixon-source)
- Repository: [FURUSATO](https://github.com/rasulovmuxammadalixon-source/Furusato)
- Live Demo: [furusato-53ey.vercel.app](https://furusato-53ey.vercel.app/menu)

---

<p align="center">
  **FURUSATO — Japanese Restaurant Web Platform**
</p>
