/**
 * ProceduralMusicCDN (package.js)
 * 60 Generative Tracks | 5 Genres | 60+ Seconds Each | Zero External Assets
 */
(function (global) {
  const GENRES = {
    Lofi: { bpm: 78, scale: [0, 3, 5, 7, 10], wave: 'sine', bassWave: 'triangle', duration: 64 },
    Synthwave: { bpm: 118, scale: [0, 2, 3, 7, 8, 10], wave: 'sawtooth', bassWave: 'sawtooth', duration: 65 },
    Ambient: { bpm: 60, scale: [0, 2, 4, 7, 9], wave: 'sine', bassWave: 'sine', duration: 72 },
    Chiptune: { bpm: 140, scale: [0, 2, 4, 5, 7, 9, 11], wave: 'square', bassWave: 'triangle', duration: 62 },
    Cyberpunk: { bpm: 128, scale: [0, 1, 4, 5, 7, 8, 11], wave: 'sawtooth', bassWave: 'square', duration: 66 }
  };

  const ADJECTIVES = ['Neon', 'Midnight', 'Velvet', 'Solar', 'Liquid', 'Crystal', 'Echo', 'Static', 'Drift', 'Cyber', 'Lunar', 'Golden'];
  const NOUNS = ['Horizon', 'Pulse', 'Rain', 'Mirage', 'Circuit', 'Breeze', 'Shadow', 'Memory', 'Signal', 'Oasis', 'Dream', 'Vortex'];

  // Generate 60 deterministic songs (12 per genre)
  const TRACKS = [];
  let idCounter = 1;
  Object.keys(GENRES).forEach((genreName, gIdx) => {
    for (let i = 0; i < 12; i++) {
      const rootMidi = 48 + ((gIdx * 3 + i * 5) % 12); // Vary musical key
      TRACKS.push({
        id: idCounter++,
        title: `${ADJECTIVES[(i + gIdx) % ADJECTIVES.length]} ${NOUNS[(i * 2 + gIdx) % NOUNS.length]}`,
        genre: genreName,
        duration: GENRES[genreName].duration + (i % 15), // 62s to 86s
        seed: idCounter * 137,
        rootMidi
      });
    }
  });

  class MusicEngine {
    constructor() {
      this.ctx = null;
      this.isPlaying = false;
      this.currentTrack = null;
      this.timer = null;
      this.step = 0;
      this.startTime = 0;
      this.volume = 0.4;
      this.masterGain = null;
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

    // Deterministic pseudo-random generator per song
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
        // Hi-hat / snare noise approximation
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

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, val));
      if (this.masterGain) this.masterGain.gain.value = this.volume;
    }

    play(trackId) {
      this.stop();
      const track = TRACKS.find(t => t.id === trackId) || TRACKS[0];
      this._initAudio();

      this.currentTrack = track;
      this.isPlaying = true;
      this.step = 0;
      this.startTime = this.ctx.currentTime;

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

        // 1. Rhythm Section (Skip heavy drums for Ambient)
        if (track.genre !== 'Ambient') {
          if (barStep % 4 === 0) this._playDrum('kick', now);
          if (barStep % 4 === 2) this._playDrum('hat', now);
        }

        // 2. Bassline (Changes every 4 bars)
        if (barStep % 4 === 0) {
          const chordShift = config.scale[(barNumber >> 2) % config.scale.length];
          const bassFreq = this._midiToFreq(track.rootMidi - 12 + chordShift);
          this._playTone(bassFreq, config.bassWave, now, sixteenthTime * 3.8, 0.28, 600);
        }

        // 3. Procedural Melody
        if (r > 0.35 || barStep === 0) {
          const noteIdx = Math.floor(this._rand(track.seed + (this.step % 32)) * config.scale.length);
          const octave = r > 0.75 ? 12 : 0;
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

  // Expose globally for CDN <script> usage
  global.MyMusicCDN = new MusicEngine();
})(typeof window !== 'undefined' ? window : this);
