// Sunset Strikers — audio.js
// One job: every sound is synthesized with WebAudio — whistle, kick, crowd
// cheer — no audio files, no network, nothing to download.

let ctx = null;
let muted = false;
let cheerNodes = null;

function ensureContext() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch (err) {
    ctx = null;
  }
  return ctx;
}

// Call from any user gesture; browsers only unlock audio after one.
export function unlockAudio() {
  const audio = ensureContext();
  if (audio && audio.state === 'suspended') audio.resume().catch(() => {});
}

export function toggleMute() {
  muted = !muted;
  if (muted) stopCheer();
  return muted;
}

export function isMuted() {
  return muted;
}

function noiseBuffer(audio, seconds) {
  const buffer = audio.createBuffer(1, Math.floor(audio.sampleRate * seconds), audio.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

// A short thump for a pass or a shot; harder kicks thump harder.
export function playKick(power) {
  if (muted) return;
  const audio = ensureContext();
  if (!audio) return;
  try {
    const t = audio.currentTime;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150 + power * 60, t);
    osc.frequency.exponentialRampToValueAtTime(55, t + 0.12);
    gain.gain.setValueAtTime(0.35 + power * 0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.16);

    const noise = audio.createBufferSource();
    noise.buffer = noiseBuffer(audio, 0.08);
    const filter = audio.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const ng = audio.createGain();
    ng.gain.setValueAtTime(0.25, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    noise.connect(filter).connect(ng).connect(audio.destination);
    noise.start(t);
  } catch (err) { /* audio is decoration; never break the game */ }
}

// A referee whistle: two sharp blasts for kickoff, three for full time.
export function playWhistle(blasts) {
  if (muted) return;
  const audio = ensureContext();
  if (!audio) return;
  try {
    for (let b = 0; b < blasts; b++) {
      const t = audio.currentTime + b * 0.32;
      const osc = audio.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(2350, t);
      osc.frequency.linearRampToValueAtTime(2550, t + 0.09);
      osc.frequency.linearRampToValueAtTime(2350, t + 0.18);
      const gain = audio.createGain();
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.exponentialRampToValueAtTime(0.12, t + 0.02);
      gain.gain.setValueAtTime(0.12, t + 0.2);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
      osc.connect(gain).connect(audio.destination);
      osc.start(t);
      osc.stop(t + 0.28);
    }
  } catch (err) { /* ignore */ }
}

// A rising crowd roar that fades over a couple of seconds.
export function playCheer() {
  if (muted) return;
  const audio = ensureContext();
  if (!audio) return;
  try {
    stopCheer();
    const noise = audio.createBufferSource();
    noise.buffer = noiseBuffer(audio, 2.5);
    noise.loop = true;
    const filter = audio.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 700;
    filter.Q.value = 0.6;
    const gain = audio.createGain();
    const t = audio.currentTime;
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.32, t + 0.25);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 2.4);
    noise.connect(filter).connect(gain).connect(audio.destination);
    noise.start(t);
    noise.stop(t + 2.5);
    cheerNodes = { noise, gain };
    window.setTimeout(() => { cheerNodes = null; }, 2600);
  } catch (err) { /* ignore */ }
}

export function stopCheer() {
  if (!cheerNodes) return;
  try { cheerNodes.noise.stop(); } catch (err) { /* already stopped */ }
  cheerNodes = null;
}

// A tiny UI blip for menu presses.
export function playClick() {
  if (muted) return;
  const audio = ensureContext();
  if (!audio) return;
  try {
    const t = audio.currentTime;
    const osc = audio.createOscillator();
    osc.type = 'triangle';
    osc.frequency.value = 660;
    const gain = audio.createGain();
    gain.gain.setValueAtTime(0.12, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    osc.connect(gain).connect(audio.destination);
    osc.start(t);
    osc.stop(t + 0.08);
  } catch (err) { /* ignore */ }
}
