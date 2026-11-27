# my-music-cdn
# 🎵 ProceduralMusicCDN (`Main.js`)

A zero-dependency Web Audio API synthesizer and 24-hour dynamic radio engine delivered as a single CDN script. Generates **300 distinct, 60+ second tracks** across **5 genres** directly in the browser—no `.mp3` files, external audio hosting, or API keys required.

## ✨ Features
- **300 Unique Composed Tracks:** 60 tracks per genre (`Lofi`, `Chiptune`, `Synthwave`, `Cyberpunk`, `Ambient`), each at least 60 seconds long with its own tempo, musical scale, chord progression, drum groove, and multi-section arrangement (Intro, Verse, Chorus, Bridge, Outro).
- **Studio Web Audio Engine:** Built-in master dynamics compressor, tempo-synced stereo delay, procedural reverb, and multi-oscillator instruments (`epiano`, `rhodes`, `bell`, `sawlead`, `chip`, `pluck`, `warmpad`).
- **24-Hour Dynamic Radio Clock:** Simulates a 24-hour clock (`1 in-game minute = 3.5 real seconds`) that automatically shifts the station's vibe throughout the day:
  - **Morning (06:00 – 11:59):** Light vibe (`Lofi`, `Chiptune`)
  - **Afternoon (12:00 – 18:59):** Heavy vibe (`Synthwave`, `Cyberpunk`)
  - **Night (19:00 – 05:59):** Calm vibe (`Ambient`, `Lofi`)

---

## 🚀 Quick Start

Include the script in your HTML via **jsDelivr** (note: browsers require a user interaction such as a button click before starting Web Audio):
```html

<!-- Latest main branch -->
<script src="[https://cdn.jsdelivr.net/gh/Shyshypika/my-music-cdn@main/Main.js](https://cdn.jsdelivr.net/gh/Shyshypika/my-music-cdn@main/Main.js)"></script>

<!-- Or pin to a specific commit hash for instant updates -->
<!-- <script src="[https://cdn.jsdelivr.net/gh/Shyshypika/my-music-cdn@3fb3241/Main.js](https://cdn.jsdelivr.net/gh/Shyshypika/my-music-cdn@3fb3241/Main.js)"></script> -->

<button onclick="MyMusicCDN.play(1)">▶ Play Track #1</button>
<button onclick="MyMusicCDN.startRadio()">📻 Start 24h Radio</button>
<button onclick="MyMusicCDN.stopRadio()">⏹ Stop</button>
📖 API ReferenceOnce loaded, MyMusicCDN is available on the global window object.Playback ControlsMethodDescriptionMyMusicCDN.play(trackId)Plays a specific track by ID (1–300), or plays the currently selected track if no ID is passed. Returns the track object.MyMusicCDN.selectTrack(trackId, autoPlay)Selects a track by ID (1–300). Pass true as the second argument to start playing immediately.MyMusicCDN.next()Skips to and plays the next track (or picks a new mood-matched track if Radio Mode is active).MyMusicCDN.prev()Goes back to and plays the previous track.MyMusicCDN.stop()Stops current audio playback.MyMusicCDN.setVolume(level)Sets master output volume between 0.0 (mute) and 1.0 (max). Default is 0.5.Library & MetadataMethodDescriptionMyMusicCDN.getGenres()Returns an array of the 5 available genres: ['Lofi', 'Chiptune', 'Synthwave', 'Cyberpunk', 'Ambient'].MyMusicCDN.getTracks(genre)Returns all 300 track objects, or filters by a specific genre name (e.g., MyMusicCDN.getTracks('Synthwave') returns 60 tracks).MyMusicCDN.getCurrentTrack()Returns the currently selected or playing track object.MyMusicCDN.getNextTrack()Returns the next track object in the playlist without starting playback.24-Hour Radio ClockMethodDescriptionMyMusicCDN.startRadio()Starts the 24-hour clock loop and automatically plays tracks matching the current time-of-day vibe.MyMusicCDN.stopRadio()Stops both the radio clock loop and audio playback.MyMusicCDN.getClockStatus()Returns { hours, mins, formatted, period, vibe } (e.g., { hours: 8, mins: 0, formatted: "08:00", period: "Morning", vibe: "light" }).MyMusicCDN.setClockTime(hour, minute)Jumps the radio clock to a specific 24-hour time (e.g., setClockTime(14, 0) for 2:00 PM) and switches tracks if the vibe changes.Event CallbacksHook into track changes and clock ticks to keep your UI in sync:JavaScriptMyMusicCDN.onTrackChange = (track) => {
  console.log(`Now playing #${track.id}: ${track.title} (${track.genre} - ${track.bpm} BPM)`);
};

MyMusicCDN.onClockTick = (status) => {
  console.log(`Clock: ${status.formatted} | ${status.period} (${status.vibe})`);
};

```
 ## 💻 Full ExampleHTML

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>ProceduralMusicCDN Demo</title>
</head>
<body>
  <h2 id="clock">08:00 — Morning (light)</h2>
  <p id="nowPlaying">Stopped</p>

  <button id="radioBtn">Start Radio</button>
  <button id="nextBtn">Next Track</button>
  <button id="stopBtn">Stop</button>

  <script src="[https://cdn.jsdelivr.net/gh/Shyshypika/my-music-cdn@main/Main.js](https://cdn.jsdelivr.net/gh/Shyshypika/my-music-cdn@main/Main.js)"></script>
  <script>
    MyMusicCDN.onClockTick = (status) => {
      document.getElementById('clock').textContent =
        `${status.formatted} — ${status.period} (${status.vibe})`;
    };

    MyMusicCDN.onTrackChange = (track) => {
      document.getElementById('nowPlaying').textContent =
        `Playing #${track.id}: "${track.title}" [${track.genre}, ${track.bpm} BPM]`;
    };

    document.getElementById('radioBtn').onclick = () => MyMusicCDN.startRadio();
    document.getElementById('nextBtn').onclick = () => MyMusicCDN.next();
    document.getElementById('stopBtn').onclick = () => {
      MyMusicCDN.stopRadio();
      document.getElementById('nowPlaying').textContent = 'Stopped';
    };
  </script>
</body>
</html>
```
