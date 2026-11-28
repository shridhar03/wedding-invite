# Animated Wedding Invitation

A frontend-only, 3D-animated wedding invitation website. No build step: plain HTML, CSS and JavaScript.

## What it does

1. **Envelope intro**: a floating 3D envelope with a wax seal. Tapping it flips the flap open, slides the letter out and zooms into the invite.
2. **Hero**: marigold toran, rotating mandala, a floral arch with an illustrated bride and groom (`assets/couple.svg`) that tilts with the mouse or phone gyroscope.
3. **Invitation card**, **Save the Date** calendar that flips in 3D, a **live countdown** with flipping digits.
4. **Event cards** (Haldi, Mehendi, Wedding, Reception) that rise in 3D on scroll and tilt under your finger or cursor.
5. **Venue** with an embedded Google Map and a directions button, **RSVP on WhatsApp**, and falling rose and marigold petals throughout.
6. **Music toggle**: plays `assets/music.mp3` if you add one, otherwise a soft generated melody.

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
