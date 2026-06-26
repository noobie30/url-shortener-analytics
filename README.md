# Snip — URL Shortener with Analytics

Shorten long URLs into short codes, redirect visitors instantly, and track every
click — count, day-by-day timeline, and top referrers. A full-stack project with a
Django REST API and a React dashboard.

> **Why this project:** it looks simple but exercises the fundamentals interviewers
> care about — REST design, relational modeling, **indexing for a read-heavy redirect
> path**, aggregation queries for analytics, and basic rate limiting.

---

## ✨ Features

- **Shorten any URL** → collision-free base62 short code.
- **Instant redirect** at `/<code>/` (HTTP 302) that records each click.
- **Click analytics** — total clicks, clicks-per-day line chart, top referrers.
- **Dashboard** of all links with live click counts.
- **Rate limiting** on the public shorten endpoint (20/min).
- **Copy-to-clipboard** short links, responsive Tailwind UI.

---

## 🧱 Tech stack

| Layer    | Tech |
|----------|------|
| Backend  | Python · Django 6 · Django REST Framework |
| Database | SQLite (default) · Postgres-ready via `DATABASE_URL` |
| Frontend | React · Vite · Tailwind CSS · React Router · Recharts · Axios |

---

## 🗺️ Architecture

```
┌──────────────┐   POST /api/shorten/    ┌────────────────────┐
│ React (Vite) │ ──────────────────────► │  Django REST API   │
│  :5173       │ ◄────────────────────── │  :8000             │
│  dashboard   │   GET /api/links/...     │                    │
└──────────────┘                          │  ShortLink         │
        ▲                                 │  ClickEvent        │
        │ visitor clicks short link       └─────────┬──────────┘
        │ GET /<code>/  (302 redirect)              │ records click
        └───────────────────────────────────────────┘
```

- `ShortLink` — original URL + unique, indexed `short_code`.
- `ClickEvent` — one row per redirect (timestamp, referrer, user-agent, IP).
- The redirect lives at the Django root (`/<code>/`), separate from the JSON API.

---

## 🚀 Getting started

### 1. Backend (Django API → http://localhost:8000)

```bash
cd backend
python3 -m venv venv
source venv/bin/activate          # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env              # defaults already work for local dev
python manage.py migrate
python manage.py runserver
```

### 2. Frontend (React app → http://localhost:5173)

```bash
cd frontend
npm install
cp .env.example .env              # VITE_API_URL=http://localhost:8000
npm run dev
```

Open **http://localhost:5173**, shorten a URL, click it, then open its analytics.

---

## 📡 API reference

Base URL: `http://localhost:8000`

| Method | Path | Body | Description |
|--------|------|------|-------------|
| `POST` | `/api/shorten/` | `{ "original_url": "...", "title?": "..." }` | Create a short link (rate limited). |
| `GET`  | `/api/links/` | — | List all links with `click_count`. |
| `GET`  | `/api/links/<code>/stats/` | — | Analytics for one link. |
| `GET`  | `/<code>/` | — | 302 redirect to the original URL; records a click. |

### Examples

```bash
# Shorten
curl -X POST localhost:8000/api/shorten/ \
  -H 'Content-Type: application/json' \
  -d '{"original_url":"https://example.com","title":"Example"}'
# → {"short_code":"9lgo09","short_url":"http://localhost:8000/9lgo09", ...}

# Follow the link (records a click)
curl -i localhost:8000/9lgo09/        # → 302 Location: https://example.com

# Analytics
curl localhost:8000/api/links/9lgo09/stats/
# → {"total_clicks":1,"clicks_by_day":[...],"top_referrers":[...]}
```

---

## ⚙️ Configuration (`backend/.env`)

| Variable | Default | Purpose |
|----------|---------|---------|
| `SECRET_KEY` | dev value | Django secret key. |
| `DEBUG` | `True` | Debug mode. |
| `ALLOWED_HOSTS` | `*` | Comma-separated allowed hosts. |
| `CORS_ORIGINS` | `http://localhost:5173,...` | Origins allowed to call the API. |
| `SHORT_URL_BASE` | `http://localhost:8000` | Base used to build the full short URL. |
| `DATABASE_URL` | _(unset → SQLite)_ | Set to `postgres://…` to use Postgres. |

---

## 🧪 Tests

```bash
cd backend && source venv/bin/activate
python manage.py test
```

Covers code generation/uniqueness, redirect + click recording, and the stats endpoint.

---

## 📁 Project structure

```
url-shortener-analytics/
├── backend/
│   ├── config/            # settings, root urls, wsgi
│   ├── shortener/         # models, serializers, views, urls, tests
│   ├── manage.py
│   └── requirements.txt
└── frontend/
    └── src/
        ├── api/client.js  # axios wrappers
        └── pages/         # Home, Dashboard, Analytics
```

---

## 🎯 What this demonstrates

REST API design · relational modeling · **indexing the hot redirect lookup** ·
ORM aggregation (`TruncDate`, `Count`) for analytics · DRF throttling/rate limiting ·
a React SPA consuming a JSON API with charts.

## 🔮 Possible next steps

Custom/vanity codes · link expiry · QR codes · per-link auth/ownership ·
geo + device breakdown · move to Postgres for production.
