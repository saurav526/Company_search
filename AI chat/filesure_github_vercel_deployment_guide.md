# FileSure: GitHub & Vercel Deployment Guide

Deploying **FileSure** with GitHub and Vercel connects your source repository directly to Vercel’s global CDN, turning every Git push into a reproducible build and live HTTPS URL.

---

## 1. Preparing the GitHub Repository

Before connecting to Vercel, make sure your local React project is cleanly structured and pushed to GitHub.

1. **Verify `package.json` scripts:** Ensure your build script runs cleanly locally without errors.
   ```json
   {
     "scripts": {
       "dev": "vite",
       "build": "vite build",
       "preview": "vite preview"
     }
   }
   ```
   Run `npm run build` locally first—if it fails on your machine, it will fail on Vercel.

2. **Add a proper `.gitignore`:** Never commit `node_modules/`, build outputs (`dist/` or `build/`), or local environment files (`.env`, `.env.local`).
   ```text
   node_modules/
   dist/
   build/
   .env
   .env.local
   ```

3. **Configure SPA routing (if using React Router):** Add a `vercel.json` file at the root of your frontend directory so direct visits or refreshes on routes like `/company/L85110KA1981PLC013115` don't return a `404 Not Found` error:
   ```json
   {
     "rewrites": [
       { "source": "/(.*)", "destination": "/index.html" }
     ]
   }
   ```

4. **Push to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "chore: prepare FileSure frontend for Vercel deployment"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<filesure-repo>.git
   git push -u origin main
   ```

---

## 2. Connecting GitHub to Vercel & Build Configuration

1. Log in to [Vercel](https://vercel.com) using your GitHub account.
2. Click **Add New → Project** and select your FileSure repository from the **Import Git Repository** list. (If it doesn't appear, click **Adjust GitHub App Permissions** to grant Vercel access to that specific repository.)
3. **Configure Project Settings:**
   * **Root Directory:** If FileSure is a monorepo with separate `frontend/` and `backend/` folders, click **Edit** next to Root Directory and select `frontend`. Leave it as `./` if the React app sits at the repository root.
   * **Framework Preset:** Vercel automatically detects **Vite** or **Create React App**.

| Setting | Vite (Recommended) | Create React App (CRA) |
| :--- | :--- | :--- |
| **Build Command** | `npm run build` | `npm run build` |
| **Output Directory** | `dist` | `build` |
| **Install Command** | `npm install` | `npm install` |
| **Env Variable Prefix** | `VITE_` | `REACT_APP_` |

---

## 3. Environment Variables & Production Deployment

Your React frontend needs to know the live URL of your FileSure backend API rather than `http://localhost:5000`.

1. In the Vercel import screen (or later under **Project Settings → Environment Variables**), add your API base URL:
   * **Key:** `VITE_API_BASE_URL` (or `REACT_APP_API_BASE_URL` for CRA)
   * **Value:** `https://your-filesure-api.onrender.com` (replace with your live backend URL, no trailing slash)
   * **Environments:** Select **Production**, **Preview**, and **Development** (or assign a staging API URL to Preview).
2. Reference it in your React fetch logic:
   ```javascript
   const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
   const response = await fetch(`${API_BASE_URL}/api/v1/companies/search?q=${encodeURIComponent(query)}`);
   ```
3. Click **Deploy**. Vercel clones the repository, installs dependencies, injects the environment variables into the static bundle at build time, runs `npm run build`, and distributes the output to its edge network.
4. Once complete, Vercel provides a live HTTPS URL (e.g., `https://filesure.vercel.app`). Open it and verify in DevTools (**Network** tab) that company searches hit your production backend and return `200 OK`.

> **Important:** Because frontend environment variables are baked into the JavaScript bundle during the build step, updating an environment variable in Vercel does **not** take effect until you trigger a new deployment (**Deployments → ⋯ → Redeploy**). Never put private backend secrets or database credentials in `VITE_*` / `REACT_APP_*` variables, as they are visible in the browser.

---

## 4. How Automatic Deployments Work

When you connect a repository, Vercel installs a **GitHub Webhook** on that repo. Every time GitHub receives a push or pull request event, it notifies Vercel automatically:

* **Production Deployments (`main` branch):** Pushing or merging a pull request into `main` automatically triggers a fresh build. If the build succeeds, Vercel atomically switches your production domain (`filesure.vercel.app`) to the new deployment with zero downtime. If the build fails, the previous working version stays live.
* **Preview Deployments (feature branches & PRs):** Pushing to any non-production branch (e.g., `feat/cin-validation`) creates an isolated **Preview Deployment** with its own unique URL (e.g., `filesure-git-feat-cin-validation.vercel.app`). Vercel posts this link directly as a comment on your GitHub Pull Request so you can test UI changes against live APIs before merging.
* **Instant Rollbacks:** Every deployment is immutable. If a new production push introduces a bug, you can go to **Deployments**, pick the previous working build, and click **Instant Rollback** to restore it immediately without running a new build.

---

## 5. Troubleshooting Common Deployment Errors

| Symptom / Error | Likely Cause | Fix |
| :--- | :--- | :--- |
| **`Module not found` on Vercel (works locally)** | Case-sensitivity mismatch. Windows/macOS filesystems are case-insensitive, while Vercel runs on Linux. Importing `./companySearch` when the file is `CompanySearch.jsx` fails on Linux. | Match import paths to exact file casing and run `git mv` if renaming files. |
| **`undefined/api/v1/...` in Network requests** | Missing environment variable, wrong prefix (`API_URL` instead of `VITE_API_URL`), or not redeployed after adding the variable. | Verify the exact prefix in Vercel **Settings → Environment Variables**, then trigger a **Redeploy**. |
| **`404 NOT_FOUND` on page refresh** | Client-side route (e.g., `/company/123`) requested directly from the server without an SPA fallback. | Add the `vercel.json` rewrite rule to redirect all routes to `/index.html`. |
| **CORS error in browser console** | Your backend API only allows `http://localhost:5173` and blocks requests from `https://filesure.vercel.app`. | Add your Vercel production URL (and preview domain pattern if needed) to your backend's `Access-Control-Allow-Origin` / CORS allowlist. |
| **Build fails on ESLint warnings or Node version** | CI treats warnings as errors (common in CRA with `CI=true`), or a package requires a newer Node version. | Fix the lint warnings, or set the Node.js version in **Project Settings → General → Node.js Version** (or `"engines": { "node": "20.x" }` in `package.json`). |
| **Stale build cache** | Cached dependencies or old build artifacts causing unexplained errors. | In Vercel **Deployments → Redeploy**, uncheck **Use existing Build Cache** to force a clean install and build. |