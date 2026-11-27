/**
 * ProceduralMusicCDN (Main.js)
 * 300 Unique Tracks (60 per Genre x 5 Genres) | 60+ Seconds Each | 24-Hour Dynamic Radio Clock
 */
(function (global) {
  const GENRES = {
    Lofi: {
      mood: 'light',
      bpmRange: [65, 90],
      scales: [
        [0, 2, 4, 7, 9],        // Major Pentatonic (warm/light)
        [0, 2, 3, 5, 7, 9, 10], // Dorian
        [0, 3, 5, 7, 10]        // Minor Pentatonic
      ],
      instruments: ['epiano', 'bell', 'warmpad'],
      duration: 65
    },
    Chiptune: {
      mood: 'light',
      bpmRange: [122, 165],
      scales: [
        [0, 2, 4, 5, 7, 9, 11], // Bright Major
        [0, 2, 4, 7, 9],        // Pentatonic
        [0, 2, 4, 6, 7, 9, 11]  // Lydian
      ],
      instruments: ['chip', 'bell', 'pluck'],
      duration: 62
    },
    Synthwave: {
      mood: 'heavy',
      bpmRange: [108, 136],
      scales: [
        [0, 2, 3, 5, 7, 8, 10], // Natural Minor
        [0, 3, 5, 7, 10],       // Minor Pentatonic
        [0, 2, 3, 5, 7, 8, 11]  // Harmonic Minor
      ],
      instruments: ['sawlead', 'pluck', 'epiano'],
      duration: 68
    },
    Cyberpunk: {
      mood: 'heavy',
      bpmRange: [120, 150],
      scales: [
        [0, 1, 3, 5, 7, 8, 10], // Phrygian (dark & heavy)
        [0, 1, 4, 5, 7, 8, 11], // Phrygian Dominant
        [0, 3, 5, 6, 7, 10]     // Blues Scale
      ],
      instruments: ['sawlead', 'chip', 'pluck'],
      duration: 70
    },
    Ambient: {
      mood: 'calm',
      bpmRange: [50, 72],
      scales: [
        [0, 2, 4, 6, 7, 9, 11], // Lydian (floating/calm)
        [0, 2, 4, 7, 9],        // Major Pentatonic
        [0, 2, 3, 7, 8]         // Hirajoshi
      ],
      instruments: ['warmpad', 'bell', 'epiano'],
      duration: 75
    }
  };

  // 8 Completely Different Drum Grooves
  const GROOVES = [
    { name: 'FourOnFloor', kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14] },
    { name: 'HalfTime',    kick: [0, 10], snare: [8], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
    { name: 'Breakbeat',   kick: [0, 6, 10], snare: [4, 12, 15], hat: [0, 2, 4, 6, 8, 10, 12, 14] },
    { name: 'Waltz34',     kick: [0, 6, 12], snare: [3, 9, 15], hat: [0, 3, 6, 9, 12, 15] },
    { name: 'HeavyIndustrial', kick: [0, 2, 4, 8, 10, 12], snare: [4, 12], hat: [1, 3, 5, 7, 9, 11, 13, 15] },
    { name: 'Syncopated',  kick: [0, 3, 7, 10], snare: [4, 12], hat: [2, 5, 8, 11, 14] },
    { name: 'MinimalPulse',kick: [0, 8], snare: [12], hat: [4, 12] },
    { name: 'Drumless',    kick: [], snare: [], hat: [] }
  ];

  // 15 Adjectives x 20 Nouns = 300 Unique Song Titles
  const ADJECTIVES = [
    'Neon', 'Midnight', 'Velvet', 'Solar', 'Crystal',
    'Golden', 'Silent', 'Electric', 'Crimson', 'Silver',
    'Azure', 'Misty', 'Hyper', 'Lunar', 'Cosmic'
  ];
  const NOUNS = [
    'Horizon', 'Pulse', 'Rain', 'Mirage', 'Circuit',
    'Breeze', 'Shadow', 'Memory', 'Signal', 'Oasis',
    'Dream', 'Vortex', 'Echo', 'Drift', 'Wave',
    'Dawn', 'Dusk', 'Starlight', 'Current', 'Voyage'
  ];

  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  // Generate 300 Distinct Tracks (60 per Genre)
  const TRACKS = [];
  let idCounter = 1;

  Object.keys(GENRES).forEach((genreName, gIdx) => {
    const cfg = GENRES[genreName];
    for (let i = 0; i < 60; i++) {
      const seed = (idCounter * 1299709) + (gIdx * 3571) + (i * 1013);
      const rng = seededRandom(seed);

      const titleIndex = (gIdx * 60) + i;
      const adj = ADJECTIVES[titleIndex % ADJECTIVES.length];
      const noun = NOUNS[Math.floor(titleIndex / ADJECTIVES.length) % NOUNS.length];

      const bpm = Math.floor(cfg.bpmRange[0] + rng() * (cfg.bpmRange[1] - cfg.bpmRange[0]));
      const scale = cfg.scales[Math.floor(rng() * cfg.scales.length)];
      const rootMidi = 43 + Math.floor(rng() * 17); // Wide key range (G2 to B3)
      const instrument = cfg.instruments[i % cfg.instruments.length];

      // Pick appropriate groove (Ambient stays calm/drumless or minimal)
      let groove;
      if (genreName === 'Ambient') {
        groove = i % 3 === 0 ? GROOVES[6] : GROOVES[7];
      } else if (cfg.mood === 'heavy') {
        groove = GROOVES[[0, 2, 4, 5][i % 4]];
      } else {
        groove = GROOVES[[0, 1, 2, 3, 5][i % 5]];
      }

      // Unique 4-chord progression
      const chords = [
        0,
        1 + Math.floor(rng() * (scale.length - 1)),
        Math.floor(rng() * scale.length),
        1 + Math.floor(rng() * (scale.length - 1))
      ];

      // Distinct 16-step A-section and B-section melodies
      const hookA = [];
      const hookB = [];
      const rhythmDensity = 0.25 + (rng() * 0.45); // Some tracks sparse, some busy

      for (let s = 0; s < 16; s++) {
        hookA.push(rng() < rhythmDensity ? Math.floor(rng() * scale.length) : null);
        hookB.push(rng() < rhythmDensity ? Math.floor(rng() * scale.length) : null);
      }
      hookA[0] = 0;
      hookB[0] = Math.min(2, scale.length - 1);

      TRACKS.push({
        id: idCounter,
        title: `${adj} ${noun}`,
        genre: genreName,
        mood: cfg.mood, // 'light', 'heavy', or 'calm'
        bpm,
        duration: cfg.duration + Math.floor(rng() * 25), // 62s to 99s
        rootMidi,
        scale,
        instrument,
        groove,
        chords,
        hookA,
        hookB,
        bassPattern: i % 3, // 0: sustained, 1: octave bounce, 2: rolling 8ths
        arpEnabled: rng() > 0.5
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

      // Radio Clock State (Starts at 08:00 AM by default)
      // 1 in-game minute = 3.5 real seconds (210 real seconds = 1 in-game hour)
      this.radioMode = false;
      this.clockMinutes = 8 * 60; // 08:00 AM
      this.secondsPerGameMinute = 3.5;
      this.clockTimer = null;

      this.onTrackChange = null;
      this.onClockTick = null;
    }

    _initAudio() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume;
        this.masterGain.connect(this.ctx.destination);

        const bufferSize = this.ctx.sampleRate * 0.5;
        this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    }

    _midiToFreq(midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    // Distinct Instrument Synthesizer
    _playInstrument(instrument, freq, startTime, duration, vol) {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      if (instrument === 'epiano') {
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.frequency.setValueAtTime(freq * 2, startTime); // Harmonic overtone
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1400, startTime);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(vol, startTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 1.4);
      } else if (instrument === 'bell') {
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.frequency.setValueAtTime(freq * 2.41, startTime); // Metallic bell ratio
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3500, startTime);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(vol * 0.9, startTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 1.6);
      } else if (instrument === 'sawlead') {
        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.frequency.setValueAtTime(freq * 1.006, startTime); // Detuned fat synth
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(2600, startTime);
        filter.frequency.exponentialRampToValueAtTime(700, startTime + duration);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(vol * 0.75, startTime + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
      } else if (instrument === 'chip') {
        osc1.type = 'square';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.frequency.setValueAtTime(freq * 0.5, startTime);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(4000, startTime);
        gain.gain.setValueAtTime(vol * 0.65, startTime);
        gain.gain.setValueAtTime(0.001, startTime + duration * 0.85);
      } else if (instrument === 'pluck') {
        osc1.type = 'sawtooth';
        osc2.type = 'square';
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.frequency.setValueAtTime(freq, startTime);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3200, startTime);
        filter.frequency.exponentialRampToValueAtTime(300, startTime + 0.18);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(vol * 0.85, startTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.25);
      } else {
        // warmpad
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.frequency.setValueAtTime(freq * 0.998, startTime);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(900, startTime);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(vol * 0.8, startTime + 0.25);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 1.8);
      }

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.masterGain);

      const stopTime = startTime + Math.max(duration * 1.8, 0.3);
      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(stopTime);
      osc2.stop(stopTime);
    }

    _playNoise(startTime, duration, filterFreq, vol) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'highpass';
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

    _playDrum(type, time, isHeavy) {
      if (type === 'kick') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.frequency.setValueAtTime(isHeavy ? 175 : 125, time);
        osc.frequency.exponentialRampToValueAtTime(36, time + 0.16);
        gain.gain.setValueAtTime(isHeavy ? 0.65 : 0.45, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.22);
        osc.connect(gain);
        gain.connect(this.masterGain);
        osc.start(time);
        osc.stop(time + 0.24);
      } else if (type === 'snare') {
        this._playNoise(time, 0.16, 1100, isHeavy ? 0.28 : 0.18);
      } else if (type === 'hat') {
        this._playNoise(time, 0.045, 6500, 0.08);
      }
    }

    // --- LIBRARY METHODS ---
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

    // --- 24-HOUR RADIO CLOCK SYSTEM ---
    getClockStatus() {
      const hours = Math.floor(this.clockMinutes / 60) % 24;
      const mins = Math.floor(this.clockMinutes % 60);
      const formatted = `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;

      let period = 'Night';
      let vibe = 'calm';
      if (hours >= 6 && hours < 12) {
        period = 'Morning';
        vibe = 'light';
      } else if (hours >= 12 && hours < 19) {
        period = 'Afternoon';
        vibe = 'heavy';
      }

      return { hours, mins, formatted, period, vibe };
    }

    setClockTime(hour, minute = 0) {
      this.clockMinutes = ((hour % 24) * 60) + (minute % 60);
      const status = this.getClockStatus();
      if (typeof this.onClockTick === 'function') this.onClockTick(status);

      // If radio is playing and the vibe changed (e.g. Morning -> Afternoon), switch track immediately
      if (this.radioMode && this.isPlaying && this.currentTrack.mood !== status.vibe) {
        this.playRadioTrack();
      }
      return status;
    }

    startRadio() {
      this.radioMode = true;
      this._startClockLoop();
      return this.playRadioTrack();
    }

    stopRadio() {
      this.radioMode = false;
      if (this.clockTimer) clearInterval(this.clockTimer);
      this.clockTimer = null;
      this.stop();
    }

    _startClockLoop() {
      if (this.clockTimer) clearInterval(this.clockTimer);
      // Advances 1 in-game minute every 3.5 real seconds
      this.clockTimer = setInterval(() => {
        const prevVibe = this.getClockStatus().vibe;
        this.clockMinutes = (this.clockMinutes + 1) % (24 * 60);
        const status = this.getClockStatus();

        if (typeof this.onClockTick === 'function') this.onClockTick(status);

        // Automatically transition to a new vibe when Morning/Afternoon/Night changes
        if (this.radioMode && this.isPlaying && prevVibe !== status.vibe) {
          this.playRadioTrack();
        }
      }, this.secondsPerGameMinute * 1000);
    }

    playRadioTrack() {
      const { vibe } = this.getClockStatus();
      const matchingTracks = TRACKS.filter(t => t.mood === vibe && t.id !== this.currentTrack.id);
      const chosen = matchingTracks[Math.floor(Math.random() * matchingTracks.length)] || TRACKS[0];
      return this.play(chosen.id, true);
    }

    // --- PLAYBACK ENGINE ---
    play(trackId = null, keepRadioMode = false) {
      if (!keepRadioMode) this.radioMode = false;
      this.stop();

      const track = trackId
        ? (TRACKS.find(t => t.id === trackId) || TRACKS[0])
        : (this.currentTrack || TRACKS[0]);

      this._initAudio();
      this.currentTrack = track;
      this.isPlaying = true;
      this.step = 0;
      this.startTime = this.ctx.currentTime;

      if (typeof this.onTrackChange === 'function') this.onTrackChange(track);

      const sixteenthTime = (60 / track.bpm) / 4;
      const isHeavy = track.mood === 'heavy';

      const scheduleStep = () => {
        if (!this.isPlaying) return;

        const elapsed = this.ctx.currentTime - this.startTime;
        if (elapsed >= track.duration) {
          if (this.radioMode) {
            this.playRadioTrack(); // Radio automatically queues next time-appropriate song
          } else {
            this.stop();
          }
          return;
        }

        const now = this.ctx.currentTime;
        const barStep = this.step % 16;
        const barNumber = Math.floor(this.step / 16);
        const section = Math.floor(barNumber / 4) % 2;
        const chordDegree = track.chords[barNumber % 4];
        const chordInterval = track.scale[chordDegree % track.scale.length];

        // 1. Drums (8 distinct grooves)
        if (barNumber > 0) {
          if (track.groove.kick.includes(barStep)) this._playDrum('kick', now, isHeavy);
          if (track.groove.snare.includes(barStep)) this._playDrum('snare', now, isHeavy);
          if (track.groove.hat.includes(barStep)) this._playDrum('hat', now, isHeavy);
        }

        // 2. Bassline (3 distinct bass styles)
        const bassMidi = track.rootMidi - 12 + chordInterval;
        if (track.bassPattern === 0 && barStep === 0) {
          this._playInstrument('warmpad', this._midiToFreq(bassMidi), now, sixteenthTime * 12, 0.3);
        } else if (track.bassPattern === 1 && (barStep === 0 || barStep === 6 || barStep === 8)) {
          const octave = barStep === 6 ? 12 : 0;
          this._playInstrument('pluck', this._midiToFreq(bassMidi + octave), now, sixteenthTime * 2, 0.28);
        } else if (track.bassPattern === 2 && barStep % 2 === 0) {
          this._playInstrument('sawlead', this._midiToFreq(bassMidi), now, sixteenthTime * 1.2, 0.22);
        }

        // 3. Arpeggiator
        if (track.arpEnabled && barStep % 2 === 0 && barNumber >= 2) {
          const arpIdx = (chordDegree + (barStep / 2)) % track.scale.length;
          const arpMidi = track.rootMidi + 12 + track.scale[arpIdx];
          this._playInstrument('pluck', this._midiToFreq(arpMidi), now, sixteenthTime, 0.08);
        }

        // 4. Main Lead Melody (Uses song's unique instrument voice)
        const activeHook = section === 0 ? track.hookA : track.hookB;
        const noteIdx = activeHook[barStep];
        if (noteIdx !== null) {
          const octaveBoost = section === 1 ? 12 : 0;
          const leadMidi = track.rootMidi + track.scale[noteIdx] + octaveBoost;
          this._playInstrument(track.instrument, this._midiToFreq(leadMidi), now, sixteenthTime * 2.5, 0.2);
        }

        this.step++;
      };

      scheduleStep();
      this.timer = setInterval(scheduleStep, sixteenthTime * 1000);
      return track;
    }

    next() {
      if (this.radioMode) return this.playRadioTrack();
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
  }

  global.MyMusicCDN = new MusicEngine();
})(typeof window !== 'undefined' ? window : this);
