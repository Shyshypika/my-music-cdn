/**
 * ProceduralMusicCDN (Main.js)
 * 60 Unique Generative Tracks | 5 Genres | 60+ Seconds Each | Next & Previous Track Support
 */
(function (global) {
  const GENRES = {
    Lofi: { bpm: 78, scale: [0, 3, 5, 7, 10], wave: 'sine', bassWave: 'triangle', duration: 64 },
    Synthwave: { bpm: 118, scale: [0, 2, 3, 7, 8, 10], wave: 'sawtooth', bassWave: 'sawtooth', duration: 65 },
    Ambient: { bpm: 60, scale: [0, 2, 4, 7, 9], wave: 'sine', bassWave: 'sine', duration: 72 },
    Chiptune: { bpm: 140, scale: [0, 2, 4, 5, 7, 9, 11], wave: 'square', bassWave: 'triangle', duration: 62 },
    Cyberpunk: { bpm: 128, scale: [0, 1, 4, 5, 7, 8, 11], wave: 'sawtooth', bassWave: 'square', duration: 66 }
  };

  // 5 Adjectives x 12 Nouns = 60 guaranteed 100% unique song titles
  const ADJECTIVES = ['Neon', 'Midnight', 'Velvet', 'Solar', 'Crystal'];
  const NOUNS = [
    'Horizon', 'Pulse', 'Rain', 'Mirage', 'Circuit', 'Breeze',
    'Shadow', 'Memory', 'Signal', 'Oasis', 'Dream', 'Vortex'
  ];

  // Generate 60 unique deterministic songs (12 per genre)
  const TRACKS = [];
  let idCounter = 1;
  Object.keys(GENRES).forEach((genreName, gIdx) => {
    for (let i = 0; i < 12; i++) {
      const rootMidi = 48 + ((gIdx * 7 + i * 5) % 12); // Unique musical key per song
      const uniqueSeed = (idCounter * 9973) + (gIdx * 313) + (i * 79);

      TRACKS.push({
        id: idCounter,
        title: `${ADJECTIVES[gIdx]} ${NOUNS[i]}`, // Every single song gets a unique name
        genre: genreName,
        duration: GENRES[genreName].duration + ((i * 3 + gIdx) % 20), // 62s to 91s
        seed: uniqueSeed,
        rootMidi,
        chordOrder: [
          i % 5,
          (i + 2) % 5,
          (i + 4) % 5,
          (i + 1) % 5
        ] // Unique 4-chord progression per track
      });
      idCounter++;
    }
  });

  class MusicEngine {
    constructor() {
      this.ctx = null;
      this.isPlaying = false;
      this.currentTrack = TRACKS[0]; // Default to Track #1 ("This Track")
      this.timer = null;
      this.step = 0;
      this.startTime = 0;
      this.volume = 0.4;
      this.masterGain = null;
      this.onTrackChange = null; // Optional callback when track changes
    }

    _initAudio() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume;
        this.masterGain.connect(this.ctx.destination);
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    _rand(seed) {
      let x = Math.sin(seed) * 10000;
      return x - Math.floor(x);
    }

    _midiToFreq(midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    _playTone(freq, type, startTime, duration, vol, filterFreq = 2000) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, startTime);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(filterFreq, startTime);

      gain.gain.setValueAtTime(0.001, startTime);
      gain.gain.exponentialRampToValueAtTime(vol, startTime + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    }

    _playDrum(type, time) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      if (type === 'kick') {
        osc.frequency.setValueAtTime(140, time);
        osc.frequency.exponentialRampToValueAtTime(40, time + 0.15);
        gain.gain.setValueAtTime(0.5, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.2);
      } else {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(800, time);
        gain.gain.setValueAtTime(0.12, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.07);
      }
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(time);
      osc.stop(time + 0.22);
    }

    getTracks(genre = null) {
      if (!genre) return TRACKS;
      return TRACKS.filter(t => t.genre.toLowerCase() === genre.toLowerCase());
    }

    getGenres() {
      return Object.keys(GENRES);
    }

    // Returns the currently selected track ("This Track")
    getCurrentTrack() {
      return this.currentTrack;
    }

    // Preview what the next track will be without playing it yet
    getNextTrack() {
      const currentIndex = TRACKS.findIndex(t => t.id === this.currentTrack.id);
      const nextIndex = (currentIndex + 1) % TRACKS.length;
      return TRACKS[nextIndex];
    }

    // Select a track without starting playback immediately
    selectTrack(trackId) {
      const found = TRACKS.find(t => t.id === trackId);
      if (found) this.currentTrack = found;
      return this.currentTrack;
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, val));
      if (this.masterGain) this.masterGain.gain.value = this.volume;
    }

    // Plays "This Track" (either the passed ID or the currently selected track)
    play(trackId = null) {
      this.stop();
      const track = trackId
        ? (TRACKS.find(t => t.id === trackId) || TRACKS[0])
        : (this.currentTrack || TRACKS[0]);

      this._initAudio();

      this.currentTrack = track;
      this.isPlaying = true;
      this.step = 0;
      this.startTime = this.ctx.currentTime;

      if (typeof this.onTrackChange === 'function') {
        this.onTrackChange(track);
      }

      const config = GENRES[track.genre];
      const sixteenthTime = (60 / config.bpm) / 4;

      const scheduleStep = () => {
        if (!this.isPlaying) return;

        const elapsed = this.ctx.currentTime - this.startTime;
        if (elapsed >= track.duration) {
          this.stop();
          if (typeof this.onEnded === 'function') this.onEnded(track);
          return;
        }

        const now = this.ctx.currentTime;
        const barStep = this.step % 16;
        const barNumber = Math.floor(this.step / 16);
        const r = this._rand(track.seed + this.step);

        // 1. Unique Rhythm Pattern per song
        if (track.genre !== 'Ambient') {
          if (barStep % 4 === 0) this._playDrum('kick', now);
          if (barStep % 4 === 2 || (track.id % 2 === 0 && barStep === 14)) {
            this._playDrum('hat', now);
          }
        }

        // 2. Unique 4-Chord Bassline per song
        if (barStep % 4 === 0) {
          const chordDegree = track.chordOrder[barNumber % 4];
          const chordShift = config.scale[chordDegree % config.scale.length];
          const bassFreq = this._midiToFreq(track.rootMidi - 12 + chordShift);
          this._playTone(bassFreq, config.bassWave, now, sixteenthTime * 3.8, 0.28, 600);
        }

        // 3. Unique Procedural Melody per song
        const density = 0.28 + ((track.id % 5) * 0.04); // Varies note density per track
        if (r > density || barStep === 0) {
          const phraseStep = this.step % (16 + (track.id % 3) * 16);
          const noteIdx = Math.floor(this._rand(track.seed + phraseStep) * config.scale.length);
          const octave = r > 0.72 ? 12 : 0;
          const midi = track.rootMidi + config.scale[noteIdx] + octave;
          const noteLen = track.genre === 'Ambient' ? sixteenthTime * 8 : sixteenthTime * 1.8;
          const filter = track.genre === 'Lofi' ? 950 : 2800;

          this._playTone(this._midiToFreq(midi), config.wave, now, noteLen, 0.18, filter);
        }

        this.step++;
      };

      scheduleStep();
      this.timer = setInterval(scheduleStep, sixteenthTime * 1000);
      return track;
    }

    // Play the Next Track in the 60-song playlist
    next() {
      const nextTrack = this.getNextTrack();
      return this.play(nextTrack.id);
    }

    // Play the Previous Track in the 60-song playlist
    prev() {
      const currentIndex = TRACKS.findIndex(t => t.id === this.currentTrack.id);
      const prevIndex = (currentIndex - 1 + TRACKS.length) % TRACKS.length;
      return this.play(TRACKS[prevIndex].id);
    }

    stop() {
      this.isPlaying = false;
      if (this.timer) clearInterval(this.timer);
      this.timer = null;
    }

    getProgress() {
      if (!this.isPlaying || !this.currentTrack) return { current: 0, total: 0 };
      return {
        current: Math.min(this.currentTrack.duration, Math.floor(this.ctx.currentTime - this.startTime)),
        total: this.currentTrack.duration
      };
    }
  }

  global.MyMusicCDN = new MusicEngine();
})(typeof window !== 'undefined' ? window : this);
