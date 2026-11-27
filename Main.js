 /**
 * ProceduralMusicCDN (Main.js) - Studio Production Edition (v4.0)
 * 300 Unique Tracks | 5 Genres | Full Song Structure (Intro/Verse/Chorus/Bridge/Outro) | Master Reverb, Delay & Compressor
 */
(function (global) {
  const GENRES = {
    Lofi: {
      mood: 'light',
      bpmRange: [68, 88],
      swing: 0.035, // Laid-back human swing
      scales: [
        [0, 2, 4, 7, 9, 11],     // Major 7th / Pentatonic (warm jazz feel)
        [0, 2, 3, 5, 7, 9, 10],  // Dorian
        [0, 3, 5, 7, 10]         // Minor Pentatonic
      ],
      instruments: ['epiano', 'rhodes', 'bell'],
      duration: 68
    },
    Chiptune: {
      mood: 'light',
      bpmRange: [124, 158],
      swing: 0.0,
      scales: [
        [0, 2, 4, 5, 7, 9, 11],  // Bright Major
        [0, 2, 4, 7, 9],         // Pentatonic
        [0, 2, 4, 6, 7, 9, 11]   // Lydian
      ],
      instruments: ['chip', 'bell', 'pluck'],
      duration: 64
    },
    Synthwave: {
      mood: 'heavy',
      bpmRange: [106, 132],
      swing: 0.0,
      scales: [
        [0, 2, 3, 5, 7, 8, 10],  // Natural Minor
        [0, 3, 5, 7, 10],        // Minor Pentatonic
        [0, 2, 3, 5, 7, 8, 11]   // Harmonic Minor
      ],
      instruments: ['sawlead', 'pluck', 'rhodes'],
      duration: 72
    },
    Cyberpunk: {
      mood: 'heavy',
      bpmRange: [118, 144],
      swing: 0.01,
      scales: [
        [0, 1, 3, 5, 7, 8, 10],  // Phrygian (dark & cinematic)
        [0, 1, 4, 5, 7, 8, 11],  // Phrygian Dominant
        [0, 3, 5, 6, 7, 10]      // Blues Scale
      ],
      instruments: ['sawlead', 'pluck', 'chip'],
      duration: 74
    },
    Ambient: {
      mood: 'calm',
      bpmRange: [54, 72],
      swing: 0.0,
      scales: [
        [0, 2, 4, 6, 7, 9, 11],  // Lydian (dreamy)
        [0, 2, 4, 7, 9],         // Major Pentatonic
        [0, 2, 3, 7, 8]          // Hirajoshi
      ],
      instruments: ['warmpad', 'bell', 'epiano'],
      duration: 80
    }
  };

  const GROOVES = [
    { name: 'FourOnFloor',     kick: [0, 4, 8, 12],       snare: [4, 12],     hat: [2, 6, 10, 14], openHat: [14] },
    { name: 'HalfTime',        kick: [0, 10],             snare: [8],         hat: [0, 2, 4, 6, 8, 10, 12, 14], openHat: [6] },
    { name: 'Breakbeat',       kick: [0, 6, 10],          snare: [4, 12, 15], hat: [0, 2, 4, 6, 8, 10, 12, 14], openHat: [10] },
    { name: 'Waltz34',         kick: [0, 6, 12],          snare: [3, 9, 15],  hat: [0, 3, 6, 9, 12, 15], openHat: [] },
    { name: 'HeavyIndustrial', kick: [0, 2, 4, 8, 10, 12],snare: [4, 12],     hat: [1, 3, 5, 7, 9, 11, 13, 15], openHat: [7, 15] },
    { name: 'Syncopated',      kick: [0, 3, 7, 10],       snare: [4, 12],     hat: [2, 5, 8, 11, 14], openHat: [14] },
    { name: 'MinimalPulse',    kick: [0, 8],              snare: [12],        hat: [4, 12], openHat: [] },
    { name: 'Drumless',        kick: [],                  snare: [],          hat: [], openHat: [] }
  ];

  const ADJECTIVES = ['Neon', 'Midnight', 'Velvet', 'Solar', 'Crystal', 'Golden', 'Silent', 'Electric', 'Crimson', 'Silver', 'Azure', 'Misty', 'Hyper', 'Lunar', 'Cosmic'];
  const NOUNS = ['Horizon', 'Pulse', 'Rain', 'Mirage', 'Circuit', 'Breeze', 'Shadow', 'Memory', 'Signal', 'Oasis', 'Dream', 'Vortex', 'Echo', 'Drift', 'Wave', 'Dawn', 'Dusk', 'Starlight', 'Current', 'Voyage'];

  function seededRandom(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  // Generate 300 Distinct Studio Tracks (60 per Genre)
  const TRACKS = [];
  let idCounter = 1;

  Object.keys(GENRES).forEach((genreName, gIdx) => {
    const cfg = GENRES[genreName];
    for (let i = 0; i < 60; i++) {
      const rng = seededRandom((idCounter * 1299709) + (gIdx * 3571) + (i * 1013));
      const titleIndex = (gIdx * 60) + i;
      const adj = ADJECTIVES[titleIndex % ADJECTIVES.length];
      const noun = NOUNS[Math.floor(titleIndex / ADJECTIVES.length) % NOUNS.length];
      const bpm = Math.floor(cfg.bpmRange[0] + rng() * (cfg.bpmRange[1] - cfg.bpmRange[0]));
      const scale = cfg.scales[Math.floor(rng() * cfg.scales.length)];
      const rootMidi = 45 + Math.floor(rng() * 14);
      const instrument = cfg.instruments[i % cfg.instruments.length];

      let groove = genreName === 'Ambient'
        ? (i % 3 === 0 ? GROOVES[6] : GROOVES[7])
        : (cfg.mood === 'heavy' ? GROOVES[[0, 2, 4, 5][i % 4]] : GROOVES[[0, 1, 2, 3, 5][i % 5]]);

      // Musical 4-chord progression (I - VI - IV - V style intervals)
      const chords = [
        0,
        Math.min(scale.length - 1, 3 + Math.floor(rng() * 2)),
        Math.min(scale.length - 1, 2 + Math.floor(rng() * 2)),
        Math.min(scale.length - 1, 4)
      ];

      // Melodic Call-and-Response Phrases (Verse Hook + Chorus Hook + Bridge Motif)
      const hookA = [];
      const hookB = [];
      const bridgeHook = [];
      const density = 0.32 + (rng() * 0.35);

      let lastNote = 0;
      for (let s = 0; s < 16; s++) {
        // Step-wise melodic motion sounds much more human than huge random jumps
        if (rng() < density || s === 0 || s === 8) {
          const stepMove = Math.floor(rng() * 3) - 1; // -1, 0, or +1 scale step
          lastNote = Math.max(0, Math.min(scale.length - 1, lastNote + stepMove));
          hookA.push(lastNote);
        } else {
          hookA.push(null);
        }

        if (rng() < density + 0.1 || s === 0 || s === 4 || s === 12) {
          const chorusMove = Math.floor(rng() * 5) - 2;
          lastNote = Math.max(0, Math.min(scale.length - 1, lastNote + chorusMove));
          hookB.push(lastNote);
        } else {
          hookB.push(null);
        }

        bridgeHook.push(s % 4 === 0 ? Math.floor(rng() * scale.length) : null);
      }
      hookA[0] = 0;
      hookB[0] = Math.min(2, scale.length - 1);

      TRACKS.push({
        id: idCounter,
        title: `${adj} ${noun}`,
        genre: genreName,
        mood: cfg.mood,
        swing: cfg.swing,
        bpm,
        duration: cfg.duration + Math.floor(rng() * 24),
        rootMidi,
        scale,
        instrument,
        groove,
        chords,
        hookA,
        hookB,
        bridgeHook,
        bassPattern: i % 3,
        arpEnabled: rng() > 0.45
      });
      idCounter++;
    }
  });

  class MusicEngine {
    constructor() {
      this.version = '4.0';
      this.ctx = null;
      this.isPlaying = false;
      this.currentTrack = TRACKS[0];
      this.timer = null;
      this.step = 0;
      this.startTime = 0;
      this.volume = 0.5;
      this.masterGain = null;
      this.compressor = null;
      this.delayNode = null;
      this.delayGain = null;
      this.reverbNode = null;
      this.reverbGain = null;
      this.noiseBuffer = null;

      this.radioMode = false;
      this.clockMinutes = 8 * 60;
      this.secondsPerGameMinute = 3.5;
      this.clockTimer = null;
      this.onTrackChange = null;
      this.onClockTick = null;
    }

    _initAudio() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioCtx();

        // 1. Studio Master Compressor (glues mix together cleanly)
        this.compressor = this.ctx.createDynamicsCompressor();
        this.compressor.threshold.value = -16;
        this.compressor.knee.value = 18;
        this.compressor.ratio.value = 4;
        this.compressor.attack.value = 0.005;
        this.compressor.release.value = 0.15;

        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.volume;

        this.compressor.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        // 2. Stereo Ping-Pong Style Feedback Delay
        this.delayNode = this.ctx.createDelay(1.0);
        this.delayNode.delayTime.value = 0.32;
        const delayFeedback = this.ctx.createGain();
        delayFeedback.gain.value = 0.28;
        const delayFilter = this.ctx.createBiquadFilter();
        delayFilter.type = 'lowpass';
        delayFilter.frequency.value = 1800;

        this.delayGain = this.ctx.createGain();
        this.delayGain.gain.value = 0.25;

        this.delayNode.connect(delayFilter);
        delayFilter.connect(delayFeedback);
        delayFeedback.connect(this.delayNode);
        delayFilter.connect(this.delayGain);
        this.delayGain.connect(this.compressor);

        // 3. Procedural Lush Reverb Impulse Response
        const reverbLen = this.ctx.sampleRate * 1.8;
        const impulse = this.ctx.createBuffer(2, reverbLen, this.ctx.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const chData = impulse.getChannelData(ch);
          for (let i = 0; i < reverbLen; i++) {
            chData[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / reverbLen, 2.4);
          }
        }
        this.reverbNode = this.ctx.createConvolver();
        this.reverbNode.buffer = impulse;
        this.reverbGain = this.ctx.createGain();
        this.reverbGain.gain.value = 0.28;
        this.reverbNode.connect(this.reverbGain);
        this.reverbGain.connect(this.compressor);

        // 4. White Noise Buffer for Acoustic Snares, Hats & Vinyl Texture
        const bufferSize = this.ctx.sampleRate * 0.6;
        this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    }

    _midiToFreq(midi) {
      return 440 * Math.pow(2, (midi - 69) / 12);
    }

    // Multi-Oscillator Expressive Instrument Engine with Reverb & Delay Sends
    _playInstrument(instrument, freq, startTime, duration, vol, sendFX = true) {
      const osc1 = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      const filter = this.ctx.createBiquadFilter();

      if (instrument === 'epiano' || instrument === 'rhodes') {
        osc1.type = 'sine';
        osc2.type = instrument === 'rhodes' ? 'sine' : 'triangle';
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.frequency.setValueAtTime(freq * (instrument === 'rhodes' ? 3.0 : 2.0), startTime);

        // Subtle pitch warmth drift
        osc1.frequency.linearRampToValueAtTime(freq * 1.0015, startTime + duration);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1800, startTime);
        filter.frequency.exponentialRampToValueAtTime(750, startTime + duration * 1.3);

        const osc2Gain = this.ctx.createGain();
        osc2Gain.gain.value = 0.22; // Soft bell-like overtone
        osc2.connect(osc2Gain);
        osc2Gain.connect(filter);
        osc1.connect(filter);

        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(vol, startTime + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 1.5);
      } else if (instrument === 'bell') {
        osc1.type = 'sine';
        osc2.type = 'sine';
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.frequency.setValueAtTime(freq * 2.41, startTime);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3800, startTime);
        osc1.connect(filter);
        osc2.connect(filter);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(vol * 0.85, startTime + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 1.7);
      } else if (instrument === 'sawlead') {
        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';
        osc1.frequency.setValueAtTime(freq * 0.996, startTime);
        osc2.frequency.setValueAtTime(freq * 1.006, startTime); // Rich chorus detune
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3200, startTime);
        filter.frequency.exponentialRampToValueAtTime(850, startTime + duration);
        osc1.connect(filter);
        osc2.connect(filter);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(vol * 0.65, startTime + 0.035);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 1.1);
      } else if (instrument === 'chip') {
        osc1.type = 'square';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.frequency.setValueAtTime(freq * 0.5, startTime);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(4200, startTime);
        osc1.connect(filter);
        osc2.connect(filter);
        gain.gain.setValueAtTime(vol * 0.55, startTime);
        gain.gain.setValueAtTime(0.001, startTime + duration * 0.85);
      } else if (instrument === 'pluck') {
        osc1.type = 'sawtooth';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(freq, startTime);
        osc2.frequency.setValueAtTime(freq * 1.003, startTime);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(3600, startTime);
        filter.frequency.exponentialRampToValueAtTime(280, startTime + 0.22);
        osc1.connect(filter);
        osc2.connect(filter);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.exponentialRampToValueAtTime(vol * 0.8, startTime + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.3);
      } else {
        // warmpad
        osc1.type = 'sine';
        osc2.type = 'triangle';
        osc1.frequency.setValueAtTime(freq * 0.997, startTime);
        osc2.frequency.setValueAtTime(freq * 1.003, startTime);
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(950, startTime);
        osc1.connect(filter);
        osc2.connect(filter);
        gain.gain.setValueAtTime(0.001, startTime);
        gain.gain.linearRampToValueAtTime(vol * 0.75, startTime + 0.3);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * 1.9);
      }

      filter.connect(gain);
      gain.connect(this.compressor);

      // Route to studio Reverb & Delay sends for depth
      if (sendFX) {
        gain.connect(this.reverbNode);
        if (instrument !== 'warmpad') {
          gain.connect(this.delayNode);
        }
      }

      const stopTime = startTime + Math.max(duration * 1.9, 0.35);
      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(stopTime);
      osc2.stop(stopTime);
    }

    // Plays full multi-note chords (Triads & 7ths) like a real keyboard/pad player
    _playChord(rootMidi, scale, chordDegree, instrument, startTime, duration, vol) {
      const intervals = [
        scale[chordDegree % scale.length],
        scale[(chordDegree + 2) % scale.length],
        scale[(chordDegree + 4) % scale.length]
      ];
      intervals.forEach((interval, idx) => {
        const octave = idx === 2 ? 12 : 0;
        // Slight strum offset (15ms per note) so chords sound played by human hands
        const strumTime = startTime + (idx * 0.015);
        this._playInstrument(instrument, this._midiToFreq(rootMidi + interval + octave), strumTime, duration, vol, true);
      });
    }

    _playNoise(startTime, duration, filterFreq, filterType, vol, toReverb = false) {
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
      gain.connect(this.compressor);
      if (toReverb) gain.connect(this.reverbNode);
      src.start(startTime);
      src.stop(startTime + duration + 0.02);
    }

    _playDrum(type, time, isHeavy, velocity = 1.0) {
      if (type === 'kick') {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.frequency.setValueAtTime(isHeavy ? 170 : 125, time);
        osc.frequency.exponentialRampToValueAtTime(36, time + 0.16);
        gain.gain.setValueAtTime((isHeavy ? 0.72 : 0.5) * velocity, time);
        gain.gain.exponentialRampToValueAtTime(0.001, time + 0.24);
        osc.connect(gain);
        gain.connect(this.compressor);
        osc.start(time);
        osc.stop(time + 0.25);
      } else if (type === 'snare') {
        // Layered acoustic snare body + crisp snare wire snap
        const bodyOsc = this.ctx.createOscillator();
        const bodyGain = this.ctx.createGain();
        bodyOsc.type = 'triangle';
        bodyOsc.frequency.setValueAtTime(195, time);
        bodyOsc.frequency.exponentialRampToValueAtTime(95, time + 0.09);
        bodyGain.gain.setValueAtTime(0.25 * velocity, time);
        bodyGain.gain.exponentialRampToValueAtTime(0.001, time + 0.11);
        bodyOsc.connect(bodyGain);
        bodyGain.connect(this.compressor);
        bodyOsc.start(time);
        bodyOsc.stop(time + 0.12);

        this._playNoise(time, 0.17, 1150, 'highpass', (isHeavy ? 0.3 : 0.2) * velocity, true);
      } else if (type === 'hat') {
        this._playNoise(time, 0.04, 7000, 'highpass', 0.085 * velocity, false);
      } else if (type === 'openHat') {
        this._playNoise(time, 0.22, 6200, 'highpass', 0.1 * velocity, true);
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

    selectTrack(trackId, autoPlay = false) {
      const found = TRACKS.find(t => t.id === Number(trackId));
      if (!found) return this.currentTrack;
      this.currentTrack = found;
      if (autoPlay || this.isPlaying) {
        return this.play(found.id);
      }
      if (typeof this.onTrackChange === 'function') this.onTrackChange(found);
      return found;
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
      let period = 'Night', vibe = 'calm';
      if (hours >= 6 && hours < 12) { period = 'Morning'; vibe = 'light'; }
      else if (hours >= 12 && hours < 19) { period = 'Afternoon'; vibe = 'heavy'; }
      return { hours, mins, formatted, period, vibe };
    }

    setClockTime(hour, minute = 0) {
      this.clockMinutes = ((hour % 24) * 60) + (minute % 60);
      const status = this.getClockStatus();
      if (typeof this.onClockTick === 'function') this.onClockTick(status);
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
      this.clockTimer = setInterval(() => {
        const prevVibe = this.getClockStatus().vibe;
        this.clockMinutes = (this.clockMinutes + 1) % (24 * 60);
        const status = this.getClockStatus();
        if (typeof this.onClockTick === 'function') this.onClockTick(status);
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

    // --- ARRANGEMENT & PLAYBACK ENGINE ---
    _getSongSection(barNumber, totalBars) {
      if (barNumber < 2) return 'intro';
      if (barNumber >= totalBars - 2) return 'outro';
      const cycleBar = (barNumber - 2) % 16;
      if (cycleBar < 6) return 'verse';
      if (cycleBar < 12) return 'chorus';
      return 'bridge';
    }

    play(trackId = null, keepRadioMode = false) {
      if (!keepRadioMode) this.radioMode = false;
      this.stop();

      let track = this.currentTrack;
      if (trackId !== null && trackId !== undefined) {
        const found = TRACKS.find(t => t.id === Number(trackId));
        if (found) track = found;
      }
      if (!track) track = TRACKS[0];

      this._initAudio();
      this.currentTrack = track;
      this.isPlaying = true;
      this.step = 0;
      this.startTime = this.ctx.currentTime;

      // Adjust delay time musically to match the song's BPM (dotted 8th note echo)
      const beatSeconds = 60 / track.bpm;
      this.delayNode.delayTime.setValueAtTime(Math.min(0.85, beatSeconds * 0.75), this.ctx.currentTime);

      if (typeof this.onTrackChange === 'function') this.onTrackChange(track);

      const sixteenthTime = beatSeconds / 4;
      const totalBars = Math.floor(track.duration / (beatSeconds * 4));
      const isHeavy = track.mood === 'heavy';

      const scheduleStep = () => {
        if (!this.isPlaying) return;

        const elapsed = this.ctx.currentTime - this.startTime;
        if (elapsed >= track.duration) {
          if (this.radioMode) this.playRadioTrack();
          else this.stop();
          return;
        }

        // Apply subtle human swing on off-beat 16th notes
        const swingOffset = (this.step % 2 === 1) ? track.swing * sixteenthTime : 0;
        const now = this.ctx.currentTime + swingOffset;

        const barStep = this.step % 16;
        const barNumber = Math.floor(this.step / 16);
        const section = this._getSongSection(barNumber, totalBars);
        const chordDegree = track.chords[barNumber % 4];
        const chordInterval = track.scale[chordDegree % track.scale.length];

        // Human velocity accent on beats 1 and 3
        const velocity = (barStep % 4 === 0) ? 1.0 : (barStep % 2 === 0 ? 0.82 : 0.68);

        // 1. Drums (Full beat in Verse/Chorus, stripped back in Intro/Bridge/Outro)
        if (section === 'verse' || section === 'chorus') {
          if (track.groove.kick.includes(barStep)) this._playDrum('kick', now, isHeavy, velocity);
          if (track.groove.snare.includes(barStep)) this._playDrum('snare', now, isHeavy, velocity);
          if (track.groove.hat.includes(barStep)) this._playDrum('hat', now, isHeavy, velocity);
          if (section === 'chorus' && track.groove.openHat.includes(barStep)) {
            this._playDrum('openHat', now, isHeavy, 0.9);
          }
        } else if (section === 'bridge' && track.groove.hat.includes(barStep)) {
          this._playDrum('hat', now, false, 0.55); // Soft hats only in bridge
        }

        // 2. Rich Polyphonic Chords (Played on beat 1 of every bar)
        if (barStep === 0) {
          const chordVol = section === 'chorus' ? 0.095 : 0.07;
          this._playChord(track.rootMidi, track.scale, chordDegree, 'warmpad', now, sixteenthTime * 14, chordVol);
        }

        // 3. Bassline (Drops out in Intro/Outro for real song dynamics)
        if (section !== 'intro' && section !== 'outro') {
          const bassMidi = track.rootMidi - 12 + chordInterval;
          if (track.bassPattern === 0 && barStep === 0) {
            this._playInstrument('warmpad', this._midiToFreq(bassMidi), now, sixteenthTime * 13, 0.32, false);
          } else if (track.bassPattern === 1 && (barStep === 0 || barStep === 6 || barStep === 8)) {
            const octave = barStep === 6 ? 12 : 0;
            this._playInstrument('pluck', this._midiToFreq(bassMidi + octave), now, sixteenthTime * 2.2, 0.28, false);
          } else if (track.bassPattern === 2 && barStep % 2 === 0) {
            this._playInstrument('sawlead', this._midiToFreq(bassMidi), now, sixteenthTime * 1.2, 0.22, false);
          }
        }

        // 4. Shimmering Arpeggio (Plays during Chorus and Bridge)
        if (track.arpEnabled && (section === 'chorus' || section === 'bridge') && barStep % 2 === 0) {
          const arpIdx = (chordDegree + (barStep / 2)) % track.scale.length;
          const arpMidi = track.rootMidi + 12 + track.scale[arpIdx];
          this._playInstrument('bell', this._midiToFreq(arpMidi), now, sixteenthTime * 1.4, 0.075 * velocity, true);
        }

        // 5. Main Lead Melody (Changes melody & octave across Intro, Verse, Chorus, Bridge, Outro)
        if (section !== 'intro') {
          const activeHook = section === 'chorus' ? track.hookB : (section === 'bridge' ? track.bridgeHook : track.hookA);
          const noteIdx = activeHook[barStep];
          if (noteIdx !== null) {
            const octaveBoost = section === 'chorus' ? 12 : 0;
            const leadMidi = track.rootMidi + track.scale[noteIdx] + octaveBoost;
            const leadVol = (section === 'outro' ? 0.12 : 0.2) * velocity;
            this._playInstrument(track.instrument, this._midiToFreq(leadMidi), now, sixteenthTime * 2.8, leadVol, true);
          }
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
