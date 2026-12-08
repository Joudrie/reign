# Demo videos and trailers

How the app's trailers are made. The owner liked this approach. Reuse it for any new animation or promo.

## The method

1. **Record the real, live app.** Don't mock screens. `trailer-stage.html` is a 1080×1920 stage:
   - a dark crimson background with a drifting glow, gold dust and a slowly turning crown;
   - the app running in an `<iframe>` inside a phone frame, scaled ×1.72;
   - animated captions that blur-fade between beats, and a punch-in on the phone at each new shot;
   - tap ripples, plus opening and closing title cards.
2. **Drive the app with Playwright** (`trailer.mjs`). The script calls the app's own functions inside the frame:
   `show()`, `openX()`, `go()`, the zoom buttons and `.click()` on real controls.
   - Smooth scrolling uses an injected eased `__glide`.
   - To animate a chart (Fates bars growing, percentages counting up), inject CSS and JS into the app frame.
     Don't change the app itself.
3. **Lead with the charts.** The point of the app is the Compare timeline (reigns side by side, the year
   line across countries, zooming out over centuries) and the Fates statistics. Open on those and keep the
   chart on screen. Cards, heraldry and the quiz come after, as quick beats.
4. **Pre-load portraits before the shot.** The app only loads a portrait once it is on screen. Warm every
   montage card with the phone in place but at opacity 0, hidden behind the title card. A phone parked
   off-screen never loads its images.
5. **Encode at 60 fps with motion interpolation.**
   - Playwright records at a fixed 25 fps. Never convert that to 30 fps: it duplicates every fifth frame and judders.
   - Interpolate instead, then trim the warm-up time from the start with `-ss`:
     `ffmpeg -ss <start> -i raw.webm -vf "minterpolate=fps=60:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -movflags +faststart out.mp4`
   - Expect about 40 s of rendering per second of video on a 4-core container. Run it in the background.
6. **Check the result before sending.** Pull frames with ffmpeg, put them on a contact sheet, and look at it.

## Re-recording

```bash
node docs/demo/trailer.mjs          # writes raw-trailer.webm next to the script; prints when the INTRO starts
# then the ffmpeg command above, with -ss set to the INTRO time minus about 0.2 s
```

It needs Playwright with Chromium (`/opt/node-tools`, `/opt/pw-browsers/chromium` in the cloud container).
The browser must be able to reach joudrie.github.io, Google Fonts and Wikimedia.
