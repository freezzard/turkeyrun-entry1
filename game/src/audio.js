// Gobble Dash — sound: every effect and the barnyard music loop are synthesized
// with WebAudio oscillators and filtered noise; the game ships no audio files.
(function (GD) {
  let ctx = null;
  let master = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  function ensureContext() {
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      const ready = ctx;
      return ready;
    }
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtor) {
      const unavailable = null;
      return unavailable;
    }
    ctx = new AudioCtor();
    master = ctx.createGain();
    master.gain.value = muted ? 0 : 0.5;
    master.connect(ctx.destination);
    const started = ctx;
    return started;
  }

  function tone(freqFrom, freqTo, seconds, type, volume, delay) {
    const audio = ensureContext();
    if (!audio) {
      const skipped = false;
      return skipped;
    }
    const start = audio.currentTime + (delay || 0);
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqFrom, start);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqTo), start + seconds);
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + seconds);
    osc.connect(gain);
    gain.connect(master);
    osc.start(start);
    osc.stop(start + seconds + 0.02);
    const played = true;
    return played;
  }

  function noiseBurst(seconds, volume, cutoff, delay) {
    const audio = ensureContext();
    if (!audio) {
      const skipped = false;
      return skipped;
    }
    const start = audio.currentTime + (delay || 0);
    const length = Math.max(1, Math.floor(audio.sampleRate * seconds));
    const buffer = audio.createBuffer(1, length, audio.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }
    const source = audio.createBufferSource();
    source.buffer = buffer;
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    const gain = audio.createGain();
    gain.gain.value = volume;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(start);
    const played = true;
    return played;
  }

  const BASS_LINE = [110, 0, 110, 0, 131.85, 0, 110, 0, 98, 0, 98, 0, 146.83, 0, 123.47, 0];
  const PLUCK_NOTES = [440, 523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25];

  function scheduleStep() {
    const stepIndex = musicStep % 16;
    const bass = BASS_LINE[stepIndex];
    if (bass > 0) {
      tone(bass, bass, 0.16, 'triangle', 0.16, 0);
    }
    if (stepIndex % 2 === 0) {
      const pluckIndex = Math.floor(musicStep / 2) % PLUCK_NOTES.length;
      const pluck = PLUCK_NOTES[pluckIndex];
      if (musicStep % 4 === 0 || stepIndex % 8 === 6) {
        tone(pluck, pluck * 0.995, 0.11, 'square', 0.045, 0);
      }
    }
    musicStep += 1;
  }

  GD.Audio = {
    unlock() {
      ensureContext();
    },
    toggleMute() {
      muted = !muted;
      if (master) {
        master.gain.value = muted ? 0 : 0.5;
      }
      const nowMuted = muted;
      return nowMuted;
    },
    isMuted() {
      const value = muted;
      return value;
    },
    gobble() {
      tone(620, 340, 0.09, 'sawtooth', 0.12, 0);
      tone(540, 300, 0.09, 'sawtooth', 0.12, 0.1);
      tone(660, 380, 0.12, 'sawtooth', 0.1, 0.2);
    },
    squawk() {
      tone(880, 190, 0.28, 'square', 0.16, 0);
      noiseBurst(0.18, 0.1, 2400, 0);
    },
    ding(golden) {
      const base = golden ? 1560 : 1180;
      tone(base, base, 0.14, 'sine', 0.14, 0);
      tone(base * 1.5, base * 1.5, 0.2, 'sine', 0.08, 0.05);
    },
    jump() {
      tone(280, 640, 0.16, 'sine', 0.12, 0);
    },
    thud() {
      noiseBurst(0.16, 0.22, 420, 0);
      tone(120, 55, 0.18, 'sine', 0.2, 0);
    },
    splash() {
      noiseBurst(0.3, 0.14, 900, 0);
    },
    sizzle() {
      noiseBurst(0.34, 0.07, 5200, 0);
    },
    spotted() {
      tone(990, 990, 0.08, 'square', 0.1, 0);
      tone(990, 990, 0.08, 'square', 0.1, 0.13);
    },
    winJingle() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        tone(freq, freq, 0.22, 'triangle', 0.14, i * 0.13);
      });
    },
    loseJingle() {
      const notes = [392, 349.23, 311.13, 261.63];
      notes.forEach((freq, i) => {
        tone(freq, freq * 0.98, 0.3, 'triangle', 0.13, i * 0.19);
      });
    },
    startMusic() {
      ensureContext();
      if (musicTimer) {
        const already = true;
        return already;
      }
      musicStep = 0;
      musicTimer = window.setInterval(scheduleStep, 113);
      const started = true;
      return started;
    },
    stopMusic() {
      if (musicTimer) {
        window.clearInterval(musicTimer);
        musicTimer = null;
      }
    },
  };
})(window.GD = window.GD || {});
