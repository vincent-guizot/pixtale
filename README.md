# PixTale 📸

PixTale adalah platform media sosial visual modern yang terbagi ke dalam arsitektur terpisah: backend REST API (`applications/api`) dan frontend Next.js (`applications/ui`).

---

## 🏛️ Struktur Proyek

```text
pixtale/
├── applications/
│   ├── api/            # Backend REST API (Node.js + Express + Sequelize + PostgreSQL)
│   └── ui/             # Frontend Web Client (Next.js 16 + React 19 + Framer Motion + Tailwind CSS)
├── documentations/
│   ├── assets/         # Aset desain (design-system.jpg)
│   └── README.md       # Indeks dokumentasi
└── docker-compose.yml  # Stack lokal (PostgreSQL :1000, API :3520, UI :5020)
```

---

## 🚀 Tech Stack

### Backend (`applications/api`)
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database & ORM**: PostgreSQL (lokal port `1000` atau Neon), Sequelize ORM, Sequelize CLI
- **Autentikasi**: JWT (JSON Web Tokens), Bcryptjs
- **File Upload**: Multer (`jpeg`, `png`, `webp`, `gif`)
- **Dokumentasi**: Swagger / OpenAPI (`/api-docs`, `/api/docs`, `/api/docs.json`)
- **Testing**: Node.js Native Test Runner (`node --test`)

### Frontend (`applications/ui`)
- **Framework**: Next.js 16 (App Router) + React 19
- **Animasi**: Framer Motion
- **Styling**: Tailwind CSS v4, PostCSS
- **Komponen**: Radix UI Primitives, Lucide Icons
- **State & Data**: Zustand, TanStack React Query, Axios
- **Form & Validasi**: React Hook Form + Zod
- **Testing**: Vitest + React Testing Library + JSDOM

---

## 🛠️ Panduan Memulai

### 1. Docker Compose (1 perintah)
```bash
docker compose up --build
```
- PostgreSQL: `localhost:1000`
- API: `http://localhost:3520`
- UI: `http://localhost:5020`

### 2. Development Lokal — Backend API
```bash
cd applications/api
npm ci
npm run db:create
npm run migrate
npm run seed
npm run dev
```

### 3. Development Lokal — Frontend UI
```bash
cd applications/ui
npm ci
npm run dev
```

---

## 🧪 Menjalankan Automated Tests

```bash
# Backend API
cd applications/api && npm test

# Frontend UI
cd applications/ui && npm test
```
