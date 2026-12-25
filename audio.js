/* Meu 2026 Wrapped — Trilha sonora sintetizada e SFX via Web Audio API (zero arquivos externos) */
(function () {
  "use strict";

  const MUTE_KEY = "wrapped2026_muted";
  let ctx = null;
  let masterGain = null;
  let musicTimer = null;
  let stepCount = 0;
  let muted = loadMuted();

  // Escala pentatônica alegre/nostálgica (C major / A minor lo-fi)
  const BASS_SEQ = [130.81, 146.83, 164.81, 110.0]; // C3, D3, E3, A2
  const ARP_SEQ = [
    261.63, 329.63, 392.0, 493.88,
    293.66, 392.0, 440.0, 523.25,
    329.63, 392.0, 493.88, 659.25,
    220.0, 329.63, 392.0, 523.25
  ];

  function loadMuted() {
    try {
      return localStorage.getItem(MUTE_KEY) === "1";
    } catch (_) {
      return false;
    }
  }

  function saveMuted() {
    try {
      localStorage.setItem(MUTE_KEY, muted ? "1" : "0");
    } catch (_) {
      // ignore
    }
  }

  function ensureContext() {
    if (ctx) {
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return ctx;
    }
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    try {
      ctx = new AudioCtx();
      masterGain = ctx.createGain();
      masterGain.gain.value = muted ? 0 : 1;
      masterGain.connect(ctx.destination);
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {});
      }
      return ctx;
    } catch (_) {
      return null;
    }
  }

  function playTone(freq, durationSec, type, gainPeak, startOffsetSec, freqEnd) {
    if (muted) return;
    const ac = ensureContext();
    if (!ac || !masterGain) return;
    const now = ac.currentTime + (startOffsetSec || 0);
    const osc = ac.createOscillator();
    const g = ac.createGain();

    osc.type = type || "sine";
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + durationSec);
    }

    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(g);
    g.connect(masterGain);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  function playTap() {
    if (muted) return;
    playTone(520, 0.055, "triangle", 0.045, 0, 700);
  }

  function playCardWhoosh() {
    if (muted) return;
    playTone(392.0, 0.16, "sine", 0.04, 0, 523.25);
    playTone(659.25, 0.22, "triangle", 0.03, 0.06, 783.99);
  }

  function scheduleBeat() {
    if (muted || !musicTimer) return;
    const ac = ensureContext();
    if (!ac || ac.state !== "running") return;

    const note = ARP_SEQ[stepCount % ARP_SEQ.length];
    playTone(note, 0.24, "triangle", 0.03, 0);

    // Nota aguda sutil para dar brilho
    if (stepCount % 4 === 2) {
      playTone(note * 2, 0.18, "sine", 0.014, 0.04);
    }

    // Pad / baixo quente a cada 4 tempos
    if (stepCount % 4 === 0) {
      const bass = BASS_SEQ[Math.floor(stepCount / 4) % BASS_SEQ.length];
      playTone(bass, 0.85, "sine", 0.042, 0);
    }

    stepCount++;
  }

  function startMusic() {
    if (muted) return;
    ensureContext();
    if (musicTimer) return;
    scheduleBeat();
    musicTimer = setInterval(scheduleBeat, 240);
  }

  function stopMusic() {
    if (musicTimer) {
      clearInterval(musicTimer);
      musicTimer = null;
    }
  }

  function setMuted(nextMuted) {
    muted = Boolean(nextMuted);
    saveMuted();
    if (masterGain && ctx) {
      masterGain.gain.setValueAtTime(muted ? 0 : 1, ctx.currentTime);
    }
    if (muted) {
      stopMusic();
    }
    return muted;
  }

  function toggleMute() {
    return setMuted(!muted);
  }

  window.WrappedAudio = {
    isMuted: () => muted,
    setMuted,
    toggleMute,
    playTap,
    playCardWhoosh,
    startMusic,
    stopMusic
  };
})();
