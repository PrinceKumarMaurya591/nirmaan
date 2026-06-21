# 🚀 Render Deploy Guide — Nirmaan

> इस फ़ाइल में Render पर इस एप्लिकेशन को deploy करने के **step-by-step** instructions दिए गए हैं।  
> Follow करें और几分钟 में deploy हो जाएगा।

---

## 📋 Prerequisites

- [ ] **GitHub** account (अगर नहीं है तो [github.com](https://github.com) पर बना लें)
- [ ] **Render** account (अगर नहीं है तो [render.com](https://render.com) पर signup करें — GitHub से login कर सकते हैं)
- [ ] **PostgreSQL** database (Render पर ही free database मिल जाता है)

---

## 🧱 Step 1: Project को GitHub पर Push करें

```bash
# 1. GitHub पर एक नया repository बनाएं (खाली, बिना README के)

# 2. Local project को push करें
git init
git add .
git commit -m "Initial commit for Render deploy"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

> `YOUR_USERNAME` और `YOUR_REPO_NAME` अपने GitHub details से replace करें।

---

## 🗄️ Step 2: PostgreSQL Database बनाएं (Render पर)

1. [Render Dashboard](https://dashboard.render.com) पर जाएं
2. **New +** → **PostgreSQL** चुनें
3. Details भरें:
   - **Name**: `nirmaan-db`
   - **Database**: `nirmaan` (या अपनी choice)
   - **User**: default रहने दें
   - **Region**: अपने nearest region में select करें (e.g., `Singapore`)
   - **Plan**: **Free** चुनें ($0/month)
4. **Create Database** पर click करें
5. Database create होने के बाद, **Connections** section से ये values copy करें:
   - `Hostname` → `SQL_HOST`
   - `Port` → `5432`
   - `Database` → `SQL_DB_NAME`
   - `Username` → `SQL_USER`
   - `Password` → `SQL_PASSWORD`
   - **Internal Connection String** → काम आएगी

---

## 🌐 Step 3: Web Service बनाएं (Render पर)

1. [Render Dashboard](https://dashboard.render.com) पर जाएं
2. **New +** → **Web Service** चुनें
3. GitHub से अपना repository connect करें .
4. Settings भरें:

| Setting | Value |
|---------|-------|
| **Name** | `nirmaan` |
| **Runtime** | `Node` |
| **Region** | `Singapore` (या nearest) |
| **Branch** | `main` |
| **Root Directory** | **⚠️ आपके case में:** `nirmaan (1)` डालें (क्योंकि GitHub repo में files `nirmaan (1)` folder ke ander hain) |
| **Build Command** | `npm install && npm run build` |
| **Start Command** | `npm start` |
| **Plan** | **Free** ($0/month) |

5. **Advanced** section खोलें → **Add Environment Variables** में ये सब डालें:

| Key | Value |
|-----|-------|
| `NODE_ENV` | `production` |
| `SQL_HOST` | *(PostgreSQL का Hostname)* |
| `SQL_USER` | *(PostgreSQL का Username)* |
| `SQL_PASSWORD` | *(PostgreSQL का Password)* |
| `SQL_DB_NAME` | *(PostgreSQL का Database name)* |
| `GEMINI_API_KEY` | *(Optional — currently code में use नहीं हो रहा, बिना इसके भी app चलेगा)* |
| `APP_URL` | `https://nirmaan.onrender.com` (deploy होने के बाद update करें) |

6. **Create Web Service** पर click करें

> ⏱ Deploy होने में **2-5 minutes** लग सकते हैं। Render automatically build और deploy कर देगा।

---

## 🔧 Step 4: Database Migrations (Local से Run करें)

Render **Free plan** में Shell feature नहीं है, इसलिए migrations **अपनी local machine से** चलानी होंगी।

Render PostgreSQL से local connect करने के लिए **External Hostname** और **SSL** चाहिए:

```bash
# Render PostgreSQL credentials set karein (External Connection)
export SQL_HOST="dpg-xxxx.singapore-postgres.render.com"    # पूरा External Hostname
export SQL_USER="your_db_user"
export SQL_PASSWORD="your_db_password"
export SQL_DB_NAME="your_db_name"
export SQL_ADMIN_USER="your_db_user"
export SQL_ADMIN_PASSWORD="your_db_password"

# Migration run karein
npx drizzle-kit push --config=src/db/drizzle.config.ts
```

> ⚠️ **SSL Error** आए तो `src/db/drizzle.config.ts` में `ssl: false` को बदलकर `ssl: { rejectUnauthorized: false }` करें और फिर से run करें।

---

## 🔄 Step 5: Future Deploys (अपडेट करना)

जब भी code में change करें और deploy करना हो:

```bash
# 1. Changes commit करें
git add .
git commit -m "Describe your changes"

# 2. GitHub पर push करें
git push origin main
```

**Render automatically** नया deploy start कर देगा। ⏱

---

## ✅ Quick Checklist (हर बार deploy से पहले)

- [ ] Code commit और push हो गया?
- [ ] `npm run build` local पर चल रहा है? (optional but recommended)
- [ ] Environment variables सब set हैं?
- [ ] Database credentials सही हैं?

---

## 🐛 Common Issues

| Problem | Solution |
|---------|----------|
| **Build fail — `package.json not found`** | GitHub repo check करें — अगर files किसी sub-folder (जैसे `nirmaan (1)`) में हैं तो Render Settings में **Root Directory** में वो folder name डालें |
| **Build fail — `esbuild` error** | Render Node version 18+ use करता है, check करें |
| **DB connection refused** | Render PostgreSQL और Web Service **same region** में होना चाहिए |
| **Blank page after deploy** | `APP_URL` env var सही set करें या फिलहाल हटा दें |
| **Cannot find module** | `npm install` सही से run हुआ? Build logs check करें |
| **Port issues** | Render `PORT` env var automatically set करता है, server.ts में `PORT` को `process.env.PORT ?? 3000` use करना चाहिए — अभी hardcoded `3000` है, Render internally handle कर लेगा |

---

> **📌 Tip:** Render के **Deploy logs** में जाकर देखें कि deploy सफल हुआ या नहीं। किसी भी error का solution ऊपर दिया हुआ है।
