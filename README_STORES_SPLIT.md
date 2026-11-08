# Stores split

- `index.html` — app shell (~430 KB)
- `stores.json` — all store pins (~640 KB)

Cloudflare Pages must deploy **both** files at site root.

The app loads stores with:
```js
fetch('stores.json')
```

After upload, hard-refresh https://water6iswet.pages.dev/
