# Maffick ’26 — MANIT Bhopal (MERN + Redis)

A **Game of Thrones**–themed cultural fest platform for **Maffick ’26, MANIT Bhopal**, inspired by modern fest navigation (`Events`, `Map`, `Schedule`, `Artists`, `Gallery`, `Stay`, `Contact`) with scroll-spy tab synchronization, HD artwork, and a **separately deployable Admin Portal** (*The Small Council*).

---

## Architecture

```text
mock fest/
├── client/          # Public Fest Website (React + Vite, port 5173)
├── admin/           # Standalone Admin Portal "The Small Council" (React + Vite, port 5174)
├── server/          # Express + MongoDB (Mongoose) + Redis API (port 5000)
│   ├── src/
│   │   ├── config/      # db.js (with local dev fallback), redis.js, localStore.js
│   │   ├── controllers/ # publicController.js, adminController.js
│   │   ├── middleware/  # JWT auth, Redis cache-aside, Multer image upload
│   │   ├── models/      # SiteSection, House, Event, CampaignDay, Announcement, Registration, AdminUser
│   │   ├── routes/      # /api/public/* and /api/admin/*
│   │   └── seeds/       # seedData.js & seed.js
│   └── uploads/         # Dragon Battle BG, 8 House Banners, Throne & Crest assets
├── reference/       # Saved original HTML reference (maffick-26-reference.html)
└── docker-compose.yml   # Local MongoDB 7 + Redis 7 services
```

---

## Key Features

### Public Website (`client/`)
- **Retina-Style Scroll-Spy Navigation**: Sticky Citadel header with `The Realm`, `Events`, `Map`, `Schedule`, `Artists`, `Gallery`, `Stay`, and `Contact` tabs that highlight automatically as you scroll.
- **Game of Thrones Visual System**: `Cinzel`, `Pirata One`, and `EB Garamond` with `clamp()` fluid typographic scaling, obsidian-and-gold tokens, ember particle canvas, and Valyrian steel scroll-progress bar.
- **8 Great Houses & Filterable Events**: Interactive vertical banners for all 8 Houses (*House of the Fiery Heart*, *House Baratheon*, *The Night’s Watch*, *House Lannister*, *House Stark*, *House Greyjoy*, *House Targaryen*, *House of the Old Gods*) plus a category-filterable events directory.
- **Interactive Realm Map**: Stylized MANIT Bhopal campus topography with clickable venue pins (*Throne Arena*, *Open Air Theatre*, *Citadel Art Gallery*, *Storm Arena*, *Feast Street*, *Gate of Swords*, *Raven’s Keep*).
- **3D Royal Pass & Pledge Your Sword**: Interactive mouse-tilting delegate pass card and live registration form.

### Standalone Admin Portal (`admin/`)
- Deployable as a completely separate website (`VITE_API_URL`, `VITE_PUBLIC_URL`).
- **Titles & Sections Editor**: Update any section's eyebrow, title, subtitle, body copy, CTA, image URL, and toggle the Pro-Night headliner reveal.
- **Media Vault**: Upload HD images (`POST /api/admin/media/upload`) and copy URLs.
- **Events & Raven Dispatch**: Create/update/delete events, mark status (`upcoming` / `live` / `completed`), and publish live announcements.
- **Registrations**: View *Pledge Your Sword* submissions, update delegate status, and export CSV.
- **Redis Cache Sync**: Every admin write automatically purges `maffick:*` cache keys (plus manual **Purge Cache** button).

---

## Local Setup

### 1. Start MongoDB & Redis (Optional via Docker)
```bash
docker compose up -d
```
> Note: If local MongoDB/Redis are not running in development, the backend gracefully falls back to Redis bypass and a local JSON store (`server/local-db.json`) so you can run immediately.

### 2. Configure & Start Backend (`server/`)
Copy `server/.env.example` to `server/.env` and update values as needed:
```bash
cd server
npm install
npm run seed   # Seeds MongoDB with Maffick '26 data
npm run dev    # Starts API at http://localhost:5000
```

### 3. Start Public Website (`client/`)
```bash
cd client
npm install
npm run dev    # Starts Public Site at http://localhost:5173
```

### 4. Start Standalone Admin Portal (`admin/`)
```bash
cd admin
npm install
npm run dev    # Starts Admin Portal at http://localhost:5174
```

Default Small Council credentials (configured in `server/.env.example`):
- **Email**: `admin@maffick.manit.ac.in`
- **Password**: `WinterIsComing@26`

---

## Separate Deployment Guide
- **Backend (`server/`)**: Deploy to Render / Railway / EC2 with `MONGO_URI`, `REDIS_URL`, `JWT_SECRET`, and `CLIENT_URLS=https://your-fest-domain.com,https://admin.your-fest-domain.com`.
- **Public Site (`client/`)**: Deploy to Vercel / Netlify (`npm run build` → `dist/`).
- **Admin Portal (`admin/`)**: Deploy separately to Vercel / Netlify (`npm run build` → `dist/`) with `VITE_API_URL=https://api.your-fest-domain.com/api` and `VITE_PUBLIC_URL=https://your-fest-domain.com`.
