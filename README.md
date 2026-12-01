# StudyAI Frontend

React 19 + TypeScript + Vite + Tailwind CSS + Three.js frontend for the StudyAI platform.

## Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

Vite runs on `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:5000` when `VITE_API_BASE_URL` is unset.

## Vercel Deployment

Set the following environment variables in Vercel:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_BASE_URL` (URL of the deployed `study_ai_backend` service)
