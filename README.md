# Birthday Surprise for Maryam 🎀 (v3)

A dependency-free website with no build step:

secret code → cake, candles and a song → a typed wish → a long scrolling celebration
(letter, flip cards, gift boxes, optional photos, birthday fortune, fireworks).


## New in v3: things she can touch

- **Balloon playground:** a bunch of colourful balloons covers a hidden "Surprise!" message. She swipes with her finger (or mouse) and the balloons bump around and float away like real ones. Tapping a balloon pops it, with a pop sound, confetti and a birthday wish. When the message is uncovered, confetti falls. There is a "Clear the balloons for me" link for anyone who cannot swipe.
- **Scratch-off gift card:** she scratches rose-gold foil with her finger to reveal a message or "gift". There is a "Reveal it for me" link as a backup.
- **Candles (as before):** light them, hear the song, then blow them out with the button, by tapping each flame, or by blowing into the phone's microphone.
- A richer pink, lilac and peach colour theme.

Edit the `balloons` and `scratch` blocks in `config.js` to change the hidden message, the pop wishes and the gift text. Delete a whole block to remove that feature.

## Files

| File | Purpose |
| --- | --- |
| `config.js` | **The only file you need to edit**: name, code, letter, cards, gifts, fortunes, photos |
| `index.html` | The structure of every screen |
| `style.css` | Design, colours, animations, mobile layout |
| `script.js` | Behaviour, sound, confetti, cake |
| `photos/` | Put your photos here (optional) |
| `music/` | Put your own mp3 here (optional) |
| `netlify.toml` | Optional Netlify settings (hides the site from search engines) |

## Try it on your computer

Double-click `index.html`. The secret code is **1219**.

## Add your own song

1. Copy an mp3 into the `music` folder (for example `music/song.mp3`).
2. In `config.js` set `music: "music/song.mp3",`.

It starts when she lights the candles and keeps playing softly through the whole surprise. Leave `music` empty to use the built-in music-box "Happy Birthday". The song is not included, so use a file you are allowed to use.

## Make it yours (all in `config.js`)

- `name`, `from`, `secretCode`, `hint`, `candles`
- `message` (big line) and `letter` (paragraphs)
- `reasons` (flip cards), `gifts` (3 boxes), `fortunes` (random cards)
- `photos`: copy pictures into `photos/` and list them. Leave `[]` to hide that section.

Tip: the default letter is warm but generic. Rewrite a few lines with real memories
and inside jokes. That is what she will love most.

## What she will experience

1. **Gate**: four code boxes and a bow that unties when the code is right.
2. **Cake**: tap *Light the candles*; they light one by one and a music-box
   "Happy Birthday" plays with the lyrics on screen. She can blow them out with
   the button, by tapping each flame, or by blowing into her phone's microphone
   (optional; the audio never leaves her phone).
3. **Wish**: she types a wish; it floats up to the stars. It is never saved or sent.
   It reappears at the end ("Your wish: …").
4. **Celebration**: the lights come on with confetti, balloons and her name written out,
   then a letter, flip cards, gifts, photos, a fortune card and fireworks.

The speaker button (top right) mutes all sound. Everything is generated in the browser, so there are no audio files.

## Publish free on Netlify

1. Unzip so you have a folder containing `index.html`.
2. Go to **https://app.netlify.com/drop**, sign in (free), and drag the **whole folder** onto the page.
3. In **Site configuration → Change site name** choose something friendly.
4. Open the link on your phone first, then send it.

To update later: **Deploys**, then drag the updated folder onto the deploy area.

## Good to know

- **The code is not real security.** It is checked in the browser, so anyone who views the page source can find it. It is a fun gate, not a lock.
- Fonts (Fraunces and Great Vibes) load from Google Fonts. Offline, the page falls back to your device's serif and script fonts.
- The microphone option needs the site to be served over https (Netlify does this).
- Confetti, balloons, floating hearts and long animations switch off for people with "reduce motion" turned on.
