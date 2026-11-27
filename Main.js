/**
 * ProceduralMusicCDN (Main.js)
 * 60 Distinct Composed Tracks | 5 Genres | 60+ Seconds Each | Next & Prev Support
 */
(function (global) {
  const GENRES = {
    Lofi: {
      bpmRange: [68, 92],
      scales: [
        [0, 3, 5, 7, 10],       // Minor Pentatonic
        [0, 2, 3, 5, 7, 9, 10], // Dorian
        [0, 2, 4, 7, 9]         // Major Pentatonic
      ],
      leadWaves: ['sine', 'triangle'],
      bassWave: 'triangle',
      padWave: 'sine',
      duration: 64
    },
    Synthwave: {
      bpmRange: [104, 132],
      scales: [
        [0, 2, 3, 5, 7, 8, 10], // Natural Minor
        [0, 2, 4, 5, 7, 9, 11], // Major
        [0, 3, 5, 7, 10]        // Minor Pentatonic
      ],
      leadWaves: ['sawtooth', 'square'],
      bassWave: 'sawtooth',
      padWave: 'sawtooth',
      duration: 66
    },
    Ambient: {
      bpmRange: [52, 76],
      scales: [
        [0, 2, 4, 7, 9],        // Major Pentatonic
        [0, 2, 4, 6, 7, 9, 11], // Lydian (dreamy)
        [0, 2, 3, 7, 8]         // Hirajoshi
      ],
      leadWaves: ['sine', 'triangle'],
      bassWave: 'sine',
      padWave: 'triangle',
      duration: 74
    },
    Chiptune: {
      bpmRange: [125, 162],
      scales: [
        [0, 2, 4, 5, 7, 9, 11], // Major
        [0, 2, 3, 5, 7, 8, 10], // Minor
        [0, 2, 4, 7, 9]         // Pentatonic
      ],
      leadWaves: ['square', 'triangle'],
      bassWave: 'triangle',
      padWave: 'square',
      duration: 62
    },
    Cyberpunk: {
      bpmRange: [115, 145],
      scales: [
        [0, 1, 3, 5, 7, 8, 10], // Phrygian (dark)
        [0, 1, 4, 5, 7, 8, 11], // Phrygian Dominant
        [0, 3, 5, 6, 7, 10]     // Blues Scale
      ],
      leadWaves: ['sawtooth', 'square'],
      bassWave: 'sawtooth',
      padWave: 'square',
      duration: 68
    }
  };

  // Distinct drum grooves (16-step patterns)
  const DRUM_GROOVES = [
    { kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14] },             // Classic 4/4
    { kick: [0, 6, 10], snare: [4, 12], hat: [0, 2, 4, 6, 8, 10, 12, 14] },   // Syncopated Break
    { kick: [0, 3, 8, 11], snare: [4, 12], hat: [2, 3, 6, 10, 11, 14] },      // Driving Pulse
    { kick: [0, 7, 10], snare: [8], hat: [0, 2, 4, 6, 8, 10, 12, 13, 14, 15] }// Half-Time Groove
  ];

  // 5 Adjectives x 12 Nouns = 60 guaranteed unique song titles
  const ADJECTIVES = ['Neon', 'Midnight', 'Velvet', 'Solar', 'Crystal'];
  const NOUNS = [
    'Horizon', 'Pulse', 'Rain', 'Mirage', 'Circuit', 'Breeze',
    'Shadow', 'Memory', 'Signal', 'Oasis', 'Dream', 'Vortex'
  ];

  // Deterministic PRNG helper
  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  // Build 60 completely distinct songs with their own tempo, hook, chords, and groove
  const TRACKS = [];
  let idCounter = 1;

  Object.keys(GENRES).forEach((genreName, gIdx) => {
    const cfg = GENRES[genreName];
    for (let i = 0; i < 12; i++) {
      const seed = (idCounter * 7919) + (gIdx * 104729) + (i * 15485863);
      const rng = seededRandom(seed);

      // 1. Unique BPM per track
      const bpm = Math.floor(cfg.bpmRange[0] + rng() * (cfg.bpmRange[1] - cfg.bpmRange[0]));

      // 2. Unique Scale & Root Key
      const scale = cfg.scales[Math.floor(rng() * cfg.scales.length)];
      const rootMidi = 45 + Math.floor(rng() * 14); // A2 to B3

      // 3. Unique 4-Chord Progression
      const chordProgression = [
        0,
        Math.floor(rng() * scale.length),
        Math.floor(rng() * scale.length),
        Math.floor(rng() * scale.length)
      ];

      // 4. Unique 16-step Catchy Melody Hook (A-Section & B-Section)
      const hookA = [];
      const hookB = [];
      for (let step = 0; step < 16; step++) {
        const playChance = step % 2 === 0 ? 0.65 : 0.35;
        hookA.push(rng() < playChance ? Math.floor(rng() * scale.length) : null);
        hookB.push(rng() < playChance ? Math.floor(rng() * scale.length) : null);
      }
      // Always anchor step 0 so the hook feels intentional
      hookA[0] = 0;
      hookB[0] = scale.length > 2 ? 2 : 0;

      // 5. Unique Groove, Waveforms, Arpeggio Style & Filter
      const groove = DRUM_GROOVES[(i + gIdx) % DRUM_GROOVES.length];
      const leadWave = cfg.leadWaves[Math.floor(rng() * cfg.leadWaves.length)];
      const hasArp = rng() > 0.45;
      const staccato = rng() > 0.5;
      const filterCutoff = genreName === 'Lofi'
        ? 750 + Math.floor(rng() * 600)
        : 1600 + Math.floor(rng() * 2400);

      TRACKS.push({
        id: idCounter,
        title: `${ADJECTIVES[gIdx]} ${NOUNS[i]}`,
        genre: genreName,
        bpm,
        duration: cfg.duration + Math.floor(rng() * 25), // 62s to 98s
        rootMidi,
        scale,
        chordProgression,
        hookA,
        hookB,
        groove,
        leadWave,
        bassWave: cfg.bassWave,
        padWave: cfg.padWave,
        hasArp,
        staccato,
        filterCutoff
      });

      idCounter++;
    }
  });

  class MusicEngine {
    constructor() {
      this.ctx = null;
      this.isPlaying = false;
      this.currentTrack = TRACKS[0];
      this.timer = null;
      this.step = 0;
      this.startTime = 0;
      this.volume = 0.4;
      this.masterGain = null;
      this.noiseBuffer = null;
      this.onTrackChange = null;
      this.onEnded = null;
    }

    _initAudio() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume;
        this.masterGain.connect(this.ctx.destination);

        // Create real white noise buffer for crisp snares and hi-hats
        const bufferSize = this.ctx.sampleRate * 0.5;
        this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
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
      gain.gain.exponentialRampToValueAtTime(vol, startTime + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      osc.start(startTime);
      osc.stop(startTime + duration + 0.05);
    }

    _playNoise(startTime, duration, filterFreq, filterType, vol) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = this.ctx.createBiquadFilter();
      filter.type = filterType;
      filter.frequency.setValueAtTime(filterFreq, startTime);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(vol, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      src.start(startTime);
      src.stop(startTime + duration + 0.02);
    }

    _playDrum(type, time, genre) {
      if (type === 'kick') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        const punch = genre === 'Cyberpunk' || genre === 'Synthwave' ? 165 : 130;
        osc.frequency.setValueAtTime(punch, time);
        osc.frequency.exponentialRampToValueAtTime(38, time + 0.16);
        gain.gain.setValueAtTime(0.55, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(time);
        osc.stop(time + 0.24);
      } else if (type === 'snare') {
        this._playNoise(time, 0.16, 1200, 'highpass', 0.22);
      } else if (type === 'hat') {
        this._playNoise(time, 0.05, 6500, 'highpass', 0.09);
      }
    }

    getTracks(genre = null) {
      if (!genre) return TRACKS;
      return TRACKS.filter(t => t.genre.toLowerCase() === genre.toLowerCase());
    }

    getGenres() {
      return Object.keys(GENRES);
    }

    getCurrentTrack() {
      return this.currentTrack;
    }

    getNextTrack() {
      const idx = TRACKS.findIndex(t => t.id === this.currentTrack.id);
      return TRACKS[(idx + 1) % TRACKS.length];
    }

    selectTrack(trackId) {
      const found = TRACKS.find(t => t.id === trackId);
      if (found) this.currentTrack = found;
      return this.currentTrack;
    }

    setVolume(val) {
      this.volume = Math.max(0, Math.min(1, val));
      if (this.masterGain) this.masterGain.gain.value = this.volume;
    }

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

      const sixteenthTime = (60 / track.bpm) / 4;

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
        const section = Math.floor(barNumber / 4) % 2; // Alternates Verse (A) & Chorus (B) every 4 bars
        const chordDegree = track.chordProgression[barNumber % 4];
        const chordInterval = track.scale[chordDegree % track.scale.length];

        // 1. Drums (Song-specific groove, drops out in bar 0 intro for dynamic build)
        if (track.genre !== 'Ambient' && barNumber > 0) {
          if (track.groove.kick.includes(barStep)) this._playDrum('kick', now, track.genre);
          if (track.groove.snare.includes(barStep)) this._playDrum('snare', now, track.genre);
          if (track.groove.hat.includes(barStep)) this._playDrum('hat', now, track.genre);
        }

        // 2. Bassline (Follows the song's unique chord progression)
        if (barStep === 0 || barStep === 8 || (track.genre === 'Synthwave' && barStep % 2 === 0)) {
          const bassMidi = track.rootMidi - 12 + chordInterval;
          const bassLen = track.genre === 'Synthwave' ? sixteenthTime * 1.5 : sixteenthTime * 5;
          this._playTone(this._midiToFreq(bassMidi), track.bassWave, now, bassLen, 0.28, 550);
        }

        // 3. Background Harmony Pad (Plays on beat 1 of each bar)
        if (barStep === 0) {
          const thirdInterval = track.scale[(chordDegree + 2) % track.scale.length];
          const padMidi = track.rootMidi + thirdInterval;
          this._playTone(this._midiToFreq(padMidi), track.padWave, now, sixteenthTime * 14, 0.08, 900);
        }

        // 4. Optional Arpeggiator Layer (Gives half the songs a distinct rhythmic shimmer)
        if (track.hasArp && barStep % 2 === 0 && barNumber >= 2) {
          const arpDegree = (chordDegree + (barStep / 2)) % track.scale.length;
          const arpMidi = track.rootMidi + 12 + track.scale[arpDegree];
          this._playTone(this._midiToFreq(arpMidi), 'triangle', now, sixteenthTime * 1.1, 0.07, track.filterCutoff);
        }

        // 5. Catchy Composed Hook (Uses Hook A for Verse, Hook B + higher octave for Chorus)
        const activeHook = section === 0 ? track.hookA : track.hookB;
        const noteScaleIdx = activeHook[barStep];

        if (noteScaleIdx !== null) {
          const octaveBoost = section === 1 ? 12 : 0;
          const melodyMidi = track.rootMidi + track.scale[noteScaleIdx] + octaveBoost;
          const noteDur = track.genre === 'Ambient'
            ? sixteenthTime * 10
            : (track.staccato ? sixteenthTime * 1.3 : sixteenthTime * 3.2);

          this._playTone(
            this._midiToFreq(melodyMidi),
            track.leadWave,
            now,
            noteDur,
            0.17,
            track.filterCutoff
          );
        }

        this.step++;
      };

      scheduleStep();
      this.timer = setInterval(scheduleStep, sixteenthTime * 1000);
      return track;
    }

    next() {
      return this.play(this.getNextTrack().id);
    }

    prev() {
      const idx = TRACKS.findIndex(t => t.id === this.currentTrack.id);
      const prevIdx = (idx - 1 + TRACKS.length) % TRACKS.length;
      return this.play(TRACKS[prevIdx].id);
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
