# Snap & Count — AI Calorie Counter

Take a photo of your food and get an instant calorie and macro estimate, inspired by
[Cal AI](https://www.calai.app/), [SnapCalorie](https://www.snapcalorie.com/) and CalFit-style apps.

Snap a meal, review the AI's breakdown (editable before you save it), and track your day against
calorie and macro goals computed from your age, sex, height, weight, activity level and goal.

## How it works

- **`frontend/`** — a React + Vite single-page app. Onboarding computes your daily calorie/macro
  targets (Mifflin-St Jeor BMR + activity multiplier), then a Cal AI-style dashboard tracks today's
  intake against those targets. All food logs and photos are stored locally in the browser
  (IndexedDB) — there's no account system and no server-side database.
- **`backend/`** — a small Express API with a single `POST /api/analyze` endpoint. It receives a
  food photo, sends it to Claude's vision API with a structured-output prompt, and returns
  calories/protein/carbs/fat for the meal and each item it detected. This keeps your Anthropic API
  key server-side instead of exposing it in the browser.

## Setup

You'll need an API key from [console.anthropic.com](https://console.anthropic.com/) to enable food
photo analysis.

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env
# edit .env and set ANTHROPIC_API_KEY=sk-ant-...
npm run dev
```

The API listens on `http://localhost:8787` by default (configurable via `PORT` in `.env`).

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
cp .env.example .env   # only needed if you change the backend's host/port
npm run dev
```

Open `http://localhost:5173`. On first launch you'll complete a short onboarding flow (goal, sex,
age/height/weight, activity level) that sets your daily calorie and macro targets.

### 3. Log a meal

Tap the camera button, take a photo (or upload one), and the app sends it to your backend for
analysis. Review and edit the AI's estimate, then save it to today's log.

> Camera access requires HTTPS or `localhost` — this works out of the box in local dev, but if you
> deploy the frontend, serve it over HTTPS.

## Deploying (so you can use it on your phone)

Camera access requires a secure (HTTPS) origin that your phone can reach, so local dev alone won't
work from your phone — you need to host it. The frontend is a static site and the backend is a tiny
Node API, so a free tier on Vercel + Render covers this comfortably.

### 1. Deploy the backend (Render)

1. Push this repo to GitHub (already done if you're reading this from the repo).
2. On [render.com](https://render.com), click **New > Web Service**, connect this repo, and pick the
   `backend` directory as the root (Render will detect `backend/render.yaml` and prefill the build/start
   commands — otherwise set Build Command to `npm install` and Start Command to `npm start`).
3. Add environment variables:
   - `ANTHROPIC_API_KEY` — your key from [console.anthropic.com](https://console.anthropic.com/)
   - `CORS_ORIGIN` — the frontend URL you'll get in step 2 below (you can leave this blank for now and
     fill it in after step 2, then redeploy)
4. Deploy. Note the public URL Render gives you (e.g. `https://calorie-counter-backend.onrender.com`).

> Free-tier Render services spin down after inactivity and take ~30-60s to wake on the next request —
> fine for personal use, just expect a pause on the first photo after idling.

### 2. Deploy the frontend (Vercel)

1. On [vercel.com](https://vercel.com), click **New Project**, import this repo, and set the root
   directory to `frontend` (Vercel auto-detects the Vite framework preset).
2. Add an environment variable: `VITE_API_BASE_URL` = the Render backend URL from step 1.
3. Deploy. Vercel gives you a URL like `https://your-app.vercel.app`.
4. Go back to Render and set `CORS_ORIGIN` to that Vercel URL, then redeploy the backend so it accepts
   requests from your deployed frontend.

### 3. Open it on your phone

Visit your Vercel URL on your phone's browser, then **Add to Home Screen** (Safari: Share > Add to
Home Screen; Chrome: menu > Add to Home Screen) — the app has a manifest and icons set up so it opens
full-screen like a native app.

## Project structure

```
backend/
  server.js              Express app entry point
  routes/analyze.js       POST /api/analyze — multipart photo upload
  services/anthropicVision.js   Claude vision call + structured output schema

frontend/
  src/pages/               Onboarding, Dashboard, Capture, ConfirmFood, MealDetail, History, Settings
  src/components/          CalorieRing, MacroBar, MealCard, NavBar, NutritionForm
  src/lib/                 nutrition.js (BMR/TDEE), db.js (IndexedDB log storage), storage.js (profile), date.js
  src/context/             ProfileContext (onboarding state + goals)
  src/api/analyze.js       calls the backend's /api/analyze endpoint
```

## Notes

- Calorie/macro estimates are AI-generated approximations, not medical or dietary advice — accuracy
  depends on photo quality and how visible portions and hidden ingredients (oils, sauces) are.
- All data lives in your browser's IndexedDB/localStorage. Clearing site data or switching browsers
  clears your history. There's no sync between devices.
- To go live, deploy the backend somewhere that can hold `ANTHROPIC_API_KEY` as a secret, deploy the
  frontend as a static site, and set `VITE_API_BASE_URL` to your backend's public URL.
