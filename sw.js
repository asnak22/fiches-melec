// Mode sans Internet : garde une copie du site dans le téléphone.
// Tu changes une fiche ? Rien à toucher ici : la nouvelle version arrive à l'ouverture suivante.
// Tu ajoutes un fichier ? Écris son nom dans FICHIERS.
const CACHE = "melec-1", POLICES = "melec-polices-1";
const FICHIERS = ["./", "style.css", "fiches.js", "figures.js", "app.js", "hors-ligne.js", "manifest.webmanifest", "icone-180.png", "icone-192.png", "icone-512.png"];
const CSS_POLICES = "https://fonts.googleapis.com/css2?family=Barlow:wght@400;500;600;700&family=Barlow+Semi+Condensed:wght@600;700&display=swap";

// On remplace la copie seulement si tous les fichiers sont arrivés, pour ne jamais mélanger deux versions.
// Chaque fichier est lu en entier dès qu'il arrive : sinon les téléchargements se bloquent entre eux.
const lire = async u => {
 const r = await fetch(u, { cache: "no-cache" });
 if (!r.ok || r.redirected) throw new Error("fichier manquant : " + u);
 return new Response(await r.blob(), { headers: { "content-type": r.headers.get("content-type") || "" } });
};
const charger = async () => {
 const r = await Promise.all(FICHIERS.map(lire)), c = await caches.open(CACHE);
 await Promise.all(r.map((x, i) => c.put(FICHIERS[i], x)));
};
// Sans les polices, le site marche quand même avec celles du téléphone.
const polices = async () => {
 const c = await caches.open(POLICES);
 let css = await c.match(CSS_POLICES, { ignoreVary: true });
 if (!css) { css = await fetch(CSS_POLICES); if (!css.ok) return; await c.put(CSS_POLICES, css.clone()); }
 const urls = (await css.text()).split("/*").filter(b => /^ latin/.test(b)).flatMap(b => b.match(/https:[^)]+/g) || []);
 await Promise.all([...new Set(urls)].map(async u => { if (!await c.match(u, { ignoreVary: true })) { const r = await fetch(u); if (r.ok) await c.put(u, r); } }));
};

addEventListener("install", e => { skipWaiting(); e.waitUntil(charger().then(() => polices().catch(() => {}))); });
addEventListener("activate", e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n.startsWith("melec-") && n !== CACHE && n !== POLICES).map(n => caches.delete(n)))).then(() => clients.claim())));
addEventListener("message", e => { if (e.data === "maj") e.waitUntil(Promise.allSettled([charger(), polices()])); });
addEventListener("fetch", e => {
 const q = e.request, u = new URL(q.url);
 if (q.method !== "GET") return;
 if (u.origin === location.origin) e.respondWith(caches.open(CACHE).then(c => c.match(q.mode === "navigate" ? "./" : q, { ignoreSearch: true })).then(r => r || fetch(q)));
 else if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) e.respondWith(caches.open(POLICES).then(c => c.match(q.url, { ignoreVary: true })).then(r => r || fetch(q)));
});
