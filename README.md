WatchHentai API

REST API untuk mengambil dan menyajikan data dari [watchhentai.net](https://watchhentai.net/) menggunakan **Node.js**, **Express.js**, **Axios**, dan **Cheerio**.

> Tidak menggunakan headless browser. Semua data diambil melalui HTTP request biasa + HTML parsing.

---

## Stack

| Library | Fungsi |
|---------|--------|
| Express.js | HTTP server & routing |
| Axios | HTTP client dengan retry |
| Cheerio | HTML parsing (server-side jQuery) |
| CORS | Cross-Origin Resource Sharing |
| dotenv | Konfigurasi via `.env` |

---

## Setup

```bash
# 1. Clone / masuk ke direktori
cd when-api

# 2. Install dependencies
npm install

# 3. Salin file env
cp .env.example .env

# 4. Jalankan server
npm start

# Atau mode watch (Node 18+)
npm run dev
```

Server berjalan di `http://localhost:3000` secara default.

---

## Konfigurasi `.env`

```env
PORT=3000
BASE_URL=https://www.hentaicity.com
CORS_ORIGIN=*
REQUEST_TIMEOUT=15000
MAX_RETRIES=2
```

| Key | Default | Keterangan |
|-----|---------|------------|
| `PORT` | `3000` | Port server |
| `BASE_URL` | `https://www.hentaicity.com` | Target base URL |
| `CORS_ORIGIN` | `*` | CORS origin. Gunakan `*` atau domain spesifik |
| `REQUEST_TIMEOUT` | `15000` | Timeout request dalam milidetik |
| `MAX_RETRIES` | `2` | Jumlah retry pada error jaringan |

---

## Endpoints

### `GET /api/home`

Ambil daftar video terpopuler dari halaman utama.

**Response:**
```json
{
  "success": true,
  "data": {
    "title": "...",
    "categories": [
      { "name": "3D", "slug": "3d", "url": "..." }
    ],
    "videos": [
      {
        "title": "...",
        "thumbnail": "https://cdn1.images.hentaicity.com/...",
        "url": "https://www.hentaicity.com/video/...",
        "duration": "22:06",
        "isHD": true,
        "rating": "62%",
        "views": "773021"
      }
    ]
  }
}
```

---

### `GET /api/search?q=keyword`

Cari video berdasarkan keyword.

**Parameter:**
| Name | Wajib | Keterangan |
|------|-------|------------|
| `q` | ✅ | Keyword pencarian (min 2 karakter) |

**Contoh:**
```
GET /api/search?q=miho
```

**Response:**
```json
{
  "success": true,
  "query": "miho",
  "data": {
    "total": 5,
    "results": [
      {
        "title": "...",
        "thumbnail": "...",
        "url": "...",
        "duration": "24:00",
        "isHD": true,
        "rating": "75%",
        "views": "120000"
      }
    ]
  }
}
```

**Error — query kosong:**
```json
{
  "success": false,
  "error": {
    "code": "INVALID_PARAM",
    "message": "Query parameter \"q\" is required and cannot be empty"
  }
}
```

---

### `GET /api/video?url=<video_url>`

Ambil detail lengkap satu video.

**Parameter:**
| Name | Wajib | Keterangan |
|------|-------|------------|
| `url` | ✅ | URL lengkap halaman video (harus dari domain hentaicity.com) |

**Contoh:**
```
GET /api/video?url=https://www.hentaicity.com/video/some-title-XXXXXXX.html
```

**Response:**
```json
{
  "success": true,
  "data": {
    "title": "Rule of Cunnyseur 1 - ...",
    "thumbnail": "https://cdn1.images.hentaicity.com/.../1080p.jpg",
    "description": "Watch Rule of Cunnyseur...",
    "genres": ["big tits", "rough sex", "teen", "panties"],
    "duration": "22:06",
    "rating": "62%",
    "views": "773109",
    "uploader": "harem",
    "uploaderUrl": "https://www.hentaicity.com/profile/harem/",
    "uploadDate": "2025-07-17",
    "canonicalUrl": "https://www.hentaicity.com/video/...",
    "player": {
      "hls": "https://hls.hentaicity.com/...master.m3u8?...",
      "mp4": "https://www.hentaicity.com/flv/.../mobile.mp4",
      "poster": "https://cdn1.images.hentaicity.com/.../1080p.jpg"
    },
    "related": [
      { "title": "...", "thumbnail": "...", "url": "..." }
    ]
  }
}
```

---

### `GET /api/categories`

Ambil semua kategori/genre yang tersedia.

**Response:**
```json
{
  "success": true,
  "data": {
    "categories": [
      {
        "name": "3D",
        "slug": "3d",
        "url": "https://www.hentaicity.com/videos/straight/3d-popular.html",
        "thumbnail": "https://www.hentaicity.com/images/categories/3d_videos_popular.jpg",
        "videoCount": 887
      }
    ]
  }
}
```

---

### `GET /api/categories/:slug`

Ambil video berdasarkan slug kategori.

**URL Parameter:**
| Name | Keterangan |
|------|------------|
| `slug` | Slug kategori, contoh: `hentai`, `3d`, `bigtits` |

**Query Parameter (opsional):**
| Name | Default | Nilai |
|------|---------|-------|
| `sort` | `popular` | `popular`, `recent`, `view`, `rate`, `length` |

**Contoh:**
```
GET /api/categories/hentai
GET /api/categories/bigtits?sort=recent
```

**Response:**
```json
{
  "success": true,
  "slug": "hentai",
  "sort": "popular",
  "data": {
    "pageTitle": "Hentai Porn Videos",
    "total": null,
    "videos": [
      {
        "title": "...",
        "thumbnail": "...",
        "url": "...",
        "duration": "24:39",
        "isHD": true,
        "rating": "61%",
        "views": "1668102"
      }
    ]
  }
}
```

---

## Format Error

Semua error menggunakan format yang konsisten:

```json
{
  "success": false,
  "error": {
    "code": "NOT_FOUND",
    "message": "Data tidak ditemukan"
  }
}
```

| HTTP Status | Code | Keterangan |
|-------------|------|------------|
| 400 | `INVALID_PARAM` | Parameter tidak valid atau kosong |
| 404 | `NOT_FOUND` | Data tidak ditemukan |
| 429 | `RATE_LIMITED` | Target website membatasi request |
| 500 | `INTERNAL_ERROR` | Error tidak terduga di server |
| 502 | `FETCH_FAILED` / `UPSTREAM_ERROR` | Gagal mengakses target website |

---

## Struktur Proyek

```
hentaicity-api/
├── src/
│   ├── app.js                     # Entry point Express
│   ├── config.js                  # Konfigurasi dari .env
│   ├── middleware/
│   │   ├── errorHandler.js        # Global error handler
│   │   └── validateUrl.js         # URL validation & SSRF protection
│   ├── routes/
│   │   ├── home.js
│   │   ├── search.js
│   │   ├── video.js
│   │   └── categories.js
│   └── scraper/
│       ├── index.js               # Scraper facade
│       ├── httpClient.js          # Axios client + retry logic
│       └── parsers.js             # Cheerio HTML parsers
├── .env
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Catatan

- **HLS player**: URL HLS (`.m3u8`) mengandung token waktu pendek. URL valid selama sekitar 2 jam.
- **Click redirect URLs**: URL video dari listing (`/click/...`) adalah redirect, tapi bisa dipakai langsung sebagai input ke `/api/video?url=` karena Axios mengikuti redirect.
- **Rate limiting**: Target website tidak agresif, tapi `MAX_RETRIES` dan `REQUEST_TIMEOUT` dapat disesuaikan di `.env`.
