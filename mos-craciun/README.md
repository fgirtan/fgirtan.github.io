# 🎅 Pe urmele lui Moș Crăciun

Tracker de Moș Crăciun în stilul NORAD: glob real (hărți Natural Earth), sanie cu reni, rută pe 245 de opriri, totul în română. Merge și offline după prima deschidere (PWA).

## Publicare pe GitHub Pages
1. Creează un repo nou pe GitHub (ex. `mos-craciun`).
2. Urcă **tot conținutul** acestui folder în rădăcina repo-ului (Add file → Upload files).
3. Settings → Pages → Source: **Deploy from a branch** → `main` / `/ (root)` → Save.
4. După 1–2 minute: `https://UTILIZATOR.github.io/mos-craciun/`

## Cum funcționează ruta
- Moșul pleacă de la Polul Nord pe 24 decembrie la **11:00 (ora României)**.
- Ajunge în fiecare oraș în jurul miezului nopții **locale**, de la Kiribati (UTC+14) spre vest.
- **La 00:00 ora României este în București**, apoi trece prin Brașov, Sibiu, Cluj-Napoca, Timișoara, Craiova.
- Se întoarce la Polul Nord pe 25 decembrie la 14:25 (ora României).

## Pe proiector
- `F` sau ⛶ = ecran complet. Butoanele dispar singure după 4 secunde fără mișcarea mouse-ului.
- Ecranul nu se stinge cât timp pagina e deschisă (unde browserul permite).
- `+` / `-` = zoom pe glob, `Z` = zăpadă.

## Testare înainte de Ajun
- `S` sau **▶ Simulare** = rulează toată noaptea accelerat (apasă din nou pentru viteze mai mari); `L` = înapoi la ora reală.
- Un moment anume: `?t=2026-12-24T22:00:00Z` (22:00 UTC = 00:00 în România).

## Opțiuni din adresă
- `?acasa=Cluj-Napoca` – alt oraș „acasă” (orice oraș din listă, ex. Iași, Timișoara, Brașov).
- `?zapada=0` – fără zăpadă · `?zoom=1.5` – glob mai mare.

Ruta se editează în `route.js`. Dacă modifici fișiere după publicare, schimbă `CACHE` din `sw.js` (ex. `mos-craciun-v2`) ca să se actualizeze și pe dispozitivele care au instalat aplicația.

Imagini Pământ: NASA (din pachetul npm `three-globe`).
