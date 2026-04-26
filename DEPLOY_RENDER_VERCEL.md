# Deploy Guide: Render + Vercel

This project is ready to deploy with:

- Backend: Render
- Database: MongoDB Atlas
- Frontend: Vercel

This guide is written for a first-time deployer.

## 1. Understand the project structure

Your project has 3 parts:

- `frontend`: React website
- `backend`: Express API
- `ai_service`: Python emotion-analysis service

Important:

- The website can work even if the Python service is not deployed.
- If the Python service is missing, the backend automatically uses the JavaScript fallback already present in the project.
- Since you want to show the full architecture, this guide now includes deploying the Python AI service too.

## 2. Put the code on GitHub

Render and Vercel normally deploy from GitHub.

If your code is not on GitHub yet:

1. Create a new repository on GitHub.
2. Upload this project.
3. Make sure the folders `frontend` and `backend` are included.

## 3. Prepare MongoDB Atlas

You said you want MongoDB Atlas, so do this first.

### Create a database

1. Log in to MongoDB Atlas.
2. Create a cluster if you do not already have one.
3. Open `Database`.
4. Create a database named something like `smart_mental_health`.

### Create a database user

1. Open `Database Access`.
2. Click `Add New Database User`.
3. Create a username and password.
4. Save those details safely.

### Allow network access

1. Open `Network Access`.
2. Click `Add IP Address`.
3. For easiest deployment, choose `Allow Access from Anywhere`.
4. Atlas will use `0.0.0.0/0`.

This is common for student projects, but later you can tighten it.

### Get your connection string

1. Open the cluster.
2. Click `Connect`.
3. Choose `Drivers`.
4. Copy the MongoDB connection string.
5. Replace `<username>`, `<password>`, and database name.

It will look similar to:

```env
MONGO_URI=mongodb+srv://yourUser:yourPassword@cluster-url/smart_mental_health?retryWrites=true&w=majority&appName=mental-health-cluster
```

## 4. Deploy the Python AI service on Render

We will deploy the Python service first, because the backend needs its public URL.

### What was changed for deployment

The Python server was updated so it can:

- listen on `0.0.0.0`
- use Render's `PORT` environment variable automatically

This is required because Render web services must listen on a public host and port.

### Create the AI service in Render

1. Log in to Render.
2. Click `New +`.
3. Choose `Web Service`.
4. Connect your GitHub account.
5. Select this repository.

### Fill the Render settings for `ai_service`

Use these values:

- `Name`: for example `smart-mental-health-ai`
- `Root Directory`: `ai_service`
- `Environment`: `Python`
- `Build Command`: `pip install -r requirements.txt`
- `Start Command`: `python server.py`

This Python service uses the standard library only, so `requirements.txt` can stay empty.

### Test the AI service

After deployment finishes, open:

```text
https://your-ai-service.onrender.com/health
```

You should get a JSON response showing that the Python AI service is running.

## 5. Deploy the backend on Render

### Create the Render service

1. Log in to Render.
2. Click `New +`.
3. Choose `Web Service`.
4. Connect your GitHub account.
5. Select this repository.

### Fill the Render settings

Use these values:

- `Name`: any name you like, for example `smart-mental-health-api`
- `Root Directory`: `backend`
- `Environment`: `Node`
- `Build Command`: `npm install`
- `Start Command`: `npm start`

Render will automatically assign `PORT`, so do not hardcode it.

### Add backend environment variables

In Render, open the environment variables section and add:

```env
MONGO_URI=your_mongodb_atlas_connection_string
CLIENT_URL=https://your-frontend-project.vercel.app
ALLOW_VERCEL_PREVIEWS=true
PYTHON_AI_URL=https://your-ai-service.onrender.com
GEMINI_API_KEY=your_real_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
```

Optional variables:

```env
CLIENT_URLS=https://your-frontend-project.vercel.app,https://your-custom-domain.com
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.1:8b
```

Notes:

- `CLIENT_URL` is the main Vercel frontend URL.
- `ALLOW_VERCEL_PREVIEWS=true` helps preview deployments from Vercel work without extra CORS issues.
- `PYTHON_AI_URL` must be the live Render URL of your Python service.
- `GEMINI_API_KEY` is optional technically, but if you want Gemini replies, you must add your own real key.

### Deploy and test the backend

After deployment finishes:

1. Open your Render backend URL.
2. You should see a small JSON response.
3. Then open:

```text
https://your-render-backend-url.onrender.com/api/health
```

You should get a health response showing backend status.

## 6. Get your Gemini API key

I cannot give you a Gemini key directly, because API keys are private credentials and must be created in your own Google account.

### Create your Gemini key

1. Open Google AI Studio.
2. Sign in with your Google account.
3. Open the API keys page.
4. Create a new API key.
5. Copy the key carefully.

Official Google docs say you create Gemini API keys in Google AI Studio, and they recommend setting the key as an environment variable such as `GEMINI_API_KEY`.

### Where to put the key

Add this in your Render backend environment variables:

```env
GEMINI_API_KEY=your_real_key_here
GEMINI_MODEL=gemini-2.5-flash
```

Do not put the Gemini key in:

- frontend code
- Vercel frontend environment variables
- GitHub files
- `.env.example`

The key should stay only in the backend environment variables on Render.

## 7. Deploy the frontend on Vercel

### Create the Vercel project

1. Log in to Vercel.
2. Click `Add New...`
3. Choose `Project`.
4. Import the same GitHub repository.

### Fill the Vercel settings

Use these values:

- `Framework Preset`: `Vite`
- `Root Directory`: `frontend`
- `Build Command`: `npm run build`
- `Output Directory`: `dist`

### Add the frontend environment variable

In Vercel, add:

```env
VITE_API_URL=https://your-render-backend-url.onrender.com
```

This is very important.

The frontend sends requests to:

```text
${VITE_API_URL}/api/chat/analyze
```

So this must point to your Render backend URL.

### Why `vercel.json` was added

This project uses React Router. If someone refreshes a page like `/chat` or `/dashboard`, Vercel can show `404` unless we rewrite all routes to `index.html`.

That is why this file was added:

- `frontend/vercel.json`

It makes routing work correctly in production.

## 8. Connect all 3 services together

After all services are deployed:

1. Copy your Vercel frontend URL.
2. Put it into Render as `CLIENT_URL`.
3. Redeploy the backend.

Then:

1. Copy your Render backend URL.
2. Put it into Vercel as `VITE_API_URL`.
3. Redeploy the frontend.

And before that:

1. Copy your Python AI Render URL.
2. Put it into backend Render env vars as `PYTHON_AI_URL`.
3. Redeploy the backend.

This setup is normal because the services need to know how to reach each other.

## 9. Best deployment order

If you are confused about the order, use this:

1. Deploy `ai_service` on Render first
2. Copy the Python AI service URL
3. Deploy backend on Render with `PYTHON_AI_URL` and `MONGO_URI`
4. Copy the backend Render URL
5. Deploy frontend on Vercel with `VITE_API_URL`
6. Copy the Vercel frontend URL
7. Update backend `CLIENT_URL`
8. Add `GEMINI_API_KEY` to backend
9. Redeploy backend

## 10. How to check if everything is working

Open the deployed frontend and test:

1. Home page loads
2. Navigation works
3. Chat page opens
4. Send a message like `I feel stressed about exams`
5. Dashboard loads
6. Sessions page loads
7. Wellness page loads

If MongoDB Atlas is connected properly:

- session history should save
- dashboard history should appear
- sessions should be listed

If the Python AI service is connected properly:

- the chat response should show `analysisSource: python-ai-service` when available

If Gemini is connected properly:

- the chat response should show `replySource: gemini`

## 11. If chat fails, check these common mistakes

### Problem: frontend loads but API calls fail

Usually this means:

- `VITE_API_URL` is wrong in Vercel
- `CLIENT_URL` is wrong in Render
- `PYTHON_AI_URL` is wrong in Render
- backend is sleeping or still deploying

### Problem: CORS error

Usually this means:

- Render `CLIENT_URL` does not exactly match your Vercel URL
- you forgot to redeploy after changing env vars

### Problem: database is empty

Usually this means:

- `MONGO_URI` is wrong
- Atlas user/password is wrong
- Atlas network access does not allow external connections

### Problem: Python service is not running or backend is not using it

Usually this means:

- `PYTHON_AI_URL` is missing or wrong
- the Python Render service is not deployed yet
- the Python service is sleeping on Render free tier

Check:

```text
https://your-ai-service.onrender.com/health
```

If that URL works, the backend should be able to call it.

### Problem: Gemini is not replying

Usually this means:

- `GEMINI_API_KEY` is missing
- the API key is invalid
- the quota is exhausted

Your backend already has fallback behavior:

1. tries the Python service
2. if that fails, falls back to JavaScript emotion analysis
3. tries Gemini for reply generation if configured
4. if Gemini fails, falls back again

So your website can still be demonstrated even if Gemini temporarily fails.

## 12. What changed in the code for deployment

The following deployment-friendly changes were added:

- Backend CORS now supports exact frontend URLs more safely.
- Backend can optionally allow Vercel preview deployments.
- Backend root `/` now returns a simple JSON response, which is helpful when checking Render.
- Frontend now has `vercel.json` so React routes like `/chat` and `/dashboard` work after refresh.
- Python AI service now binds correctly for Render deployment using `0.0.0.0` and `PORT`.
- `ai_service/requirements.txt` was added so Render can run a normal Python build command.

## 13. Recommended demo configuration

For your summer project demo, I recommend:

- Deploy Python AI service on Render
- Deploy backend on Render
- Deploy frontend on Vercel
- Use MongoDB Atlas
- Add your own Gemini API key in backend Render environment variables

This gives you the best chance of showing the full project architecture online.
