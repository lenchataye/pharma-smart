# PHARMA SMART — Smart Pharmacy Website
*Smarter Pharmacy. Faster Discovery. Better Management.*
Exhibition prototype for Harambee University · all data is **fictional demonstration data**.

## Run it (no install, no internet, no build step)
Double-click **`index.html`** (Chrome / Edge recommended). Optional local server:
```
cd pharma-smart
python -m http.server 8000     # open http://localhost:8000
```

## Where to put your files  →  `assets/`
| File | Used for |
|---|---|
| `assets/hero.mp4` | Full-screen background video of the Home hero **and** the "Watch our story" video |
| `assets/fetra.jpg` | Fetra Oumer's portrait |
| `assets/lencho.jpg` | Lencho Taye's portrait |
| `assets/pharmacy-shelf.png` | Already included — poster / fallback photo for the hero |

No hero.mp4 yet? The hero shows the shelf photo; the "Watch our story" window explains where to put the file.
No portraits yet? The cards show an upload slot (click the portrait to upload it from your computer).

## Website map (hash routes)
| Menu | Route |
|---|---|
| Home | `#/` |
| About → Our Story / Vision and Mission / Meet the Innovation Team | `#/about`, `#/about/story`, `#/about/vision`, `#/about/team` |
| Services | `#/services` |
| Find a Medicine | `#/find` |
| Online Store | `#/shop` |
| Safety Guide | `#/safety` |
| News (+ articles) | `#/news`, `#/news/<id>` |
| Contact | `#/contact` |
| Staff Login | button in the header (modal) — also `#/login` |
Staff app routes (`#/dashboard`, `#/inventory`, `#/sales`, …) are unchanged.

## Demo logins (password `demo123`)
admin@ · pharmacist@ · inventory@ · cashier@ **pharmasmart.demo**

## Editing the code
`app.js` = `source/js/*.js` joined in filename order; `style.css` = `source/css/*.css` joined in filename order.
Edit the modules in `source/`, then run `source/rebuild.sh` (Mac/Linux) or `source\rebuild.bat` (Windows).
Public website code: `source/js/31_public.js`, `32_public_pages.js`, `source/css/03_public.css`.

## Notices kept everywhere
All data is fictional · no real payment · not a certified dispensing system · no diagnosis or medical advice · no official ASTU endorsement or institutional partnership.
