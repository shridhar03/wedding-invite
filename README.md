# Animated Wedding Invitation

A frontend-only, 3D-animated wedding invitation website. No build step: plain HTML, CSS and JavaScript.

## What it does

1. **Blow on the glitter**: the invite opens under a layer of sparkling red glitter. Guests tap, then blow on the phone's microphone (or swipe with a finger) to clear it.
2. **Curtains open** on a dark stage: a spotlight, falling gold dust and the couple waltzing on a glowing platform, with names, date and venue.
3. **Red satin and a lace envelope**: the letter rises out of the envelope as you scroll.
4. **Save the date**: a desk calendar flips month by month to the wedding day, with "Add to my calendar".
5. **The evening** timeline, **Where** (venue, directions, map, parking and stay), **Dress code** fabric swatches and palette, notes (gifts, adults only, unplugged vows).
6. **RSVP form** that sends the reply to your WhatsApp, plus a floating "Reply to the invitation" button and a music toggle.

The couple illustration is `assets/dance.svg`.

## Edit your details

Everything (names, parents, date, events, venue, WhatsApp number, hashtag, music) lives in **`config.js`**. Edit that one file.

## Run locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then open http://localhost:8000
```

## Publish for free with GitHub Pages

Repository **Settings → Pages → Deploy from a branch**, pick `main` and `/ (root)`. The invite will be live at `https://<your-username>.github.io/wedding-invite/`.
