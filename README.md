# For Harshita

One site. Three doors. From her best friend.

1. Home — **Birthday**, **Marriage**, or **Letters**
2. Birthday — cake, balloons, memories, letter
3. Marriage — HA wax seal, silk bow, vows, the day
4. Letters — open when you’re happy, sad, or you’ve fought with Ansh

## Run locally

```bash
cd /Users/nikki/Documents/harshita
python3 -m http.server 8080
```

Open **http://localhost:8080**

## Personalize

- Birthday: `birthday/config.js`
- Marriage: `marriage/config.js`
- Letters: `letters/config.js`

Put a different track in each of:

- `letters/songs/happy.mp3`
- `letters/songs/sad.mp3`
- `letters/songs/fight.mp3`

Until those files exist, each letter plays its own little tune so they still sound different.
Put photos in `photos/` and point `memories[].src` to e.g. `"../photos/1.jpg"`.
