# Birthday surprise for Harshita

Simple **OurMoments-style** flow (like the reference video):

1. Tap to begin (soft flowers)
2. Pull & release bow → heart
3. Unwrap surprise
4. Loading → birthday cake → make a wish
5. Pop balloons
6. Memory lane (swipe polaroids)
7. Envelope → letter → finale

## Run locally

```bash
cd /Users/nikki/Documents/harshita
python3 -m http.server 8080
```

Open **http://localhost:8080** on your phone.

## Personalize

Edit **`config.js`**: names, `reasons`, `memories` (your photo paths), `letter`, and `backgroundMusic` (`song.mpeg`).

Put photos in **`photos/`** and set `memories[].src` to e.g. `"photos/1.jpg"`.
# happybirthday
