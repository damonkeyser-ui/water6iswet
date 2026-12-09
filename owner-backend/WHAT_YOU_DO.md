# What you need to do (backend is ready)

Everything is built. You only need to **host the backend** and **paste your URL** once.

## 1. Get the backend code

From this repo folder `owner-backend/` **or** download the zip from chat.

## 2. Deploy (pick one)

### Option A — Railway (simple)
1. https://railway.app → New Project → Deploy from GitHub
2. Root directory: `owner-backend`
3. Start command: `node src/server.js`
4. Variables:
   - `ADMIN_KEY` = long random secret
   - `PORT` = `8787` (or whatever Railway assigns — use their `PORT` if set)
5. Copy the public URL, e.g. `https://xxx.up.railway.app`

### Option B — Your own computer / VPS
```bash
cd owner-backend
cp .env.example .env
# edit ADMIN_KEY in .env
node src/server.js
```

## 3. Point the map at the backend

Edit **one file** on GitHub: `owner-config.js`

```js
window.W6_OWNER_API = 'https://YOUR-BACKEND-URL';
```

No trailing slash. Save. Hard-refresh the map.

## 4. Use it

| Who | URL |
|-----|-----|
| Owners | `https://YOUR-BACKEND-URL/owner/` |
| You (admin) | `https://YOUR-BACKEND-URL/owner/admin.html` |

1. Owner registers and claims a store id  
2. You approve in admin (use `ADMIN_KEY`)  
3. Pin taps on the public map show up in their dashboard  

## Check it works

```bash
curl https://YOUR-BACKEND-URL/api/health
```

Should return `{"ok":true,...}`.
