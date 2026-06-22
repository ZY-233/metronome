// src/audio.js

let audioContext = null;
let currentSound = "click";

let masterGain = null;
let limiter = null;

export async function initAudio() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();

    // 🎛 Master Gain
    masterGain = audioContext.createGain();
    masterGain.gain.value = 1.0;

    // 🎛 Limiter（防爆音）
    limiter = audioContext.createDynamicsCompressor();

    limiter.threshold.setValueAtTime(-6, audioContext.currentTime); // 开始压缩点
    limiter.knee.setValueAtTime(0, audioContext.currentTime);
    limiter.ratio.setValueAtTime(20, audioContext.currentTime);     // 强压缩
    limiter.attack.setValueAtTime(0.001, audioContext.currentTime);
    limiter.release.setValueAtTime(0.05, audioContext.currentTime);

    // 连接总线
    masterGain.connect(limiter);
    limiter.connect(audioContext.destination);
  }

  if (audioContext.state === "suspended") {
    await audioContext.resume();
  }
}

export function getAudioContext() {
  return audioContext;
}

export function setSound(type) {
  currentSound = type;
}

export function setMasterVolume(value) {
  if (masterGain) {
    masterGain.gain.value = value;
  }
}

// ==============================
// 🎛 专业节拍器引擎（带 Limiter）
// ==============================

export function playClick(time, beat, beatsPerMeasure, accent) {
  const ctx = getAudioContext();
  if (!ctx) return;

  let volume;
  let pitchBoost;
  let duration;

  switch (accent) {
    case 2:
      volume = 1.0;
      pitchBoost = 1.3;
      duration = 0.09;
      break;
    case 1:
      volume = 0.65;
      pitchBoost = 1.0;
      duration = 0.06;
      break;
    default:
      volume = 0.35;
      pitchBoost = 0.8;
      duration = 0.04;
  }

  switch (currentSound) {
    case "beep":
      playBeep(ctx, time, volume, pitchBoost, duration);
      break;
    case "wood":
      playWood(ctx, time, volume, duration);
      break;
    case "kick":
      playKick(ctx, time, volume);
      break;
    case "click":
    default:
      playClickSound(ctx, time, volume, pitchBoost, duration);
  }
}

// ==============================
// 高频 Click
// ==============================

function playClickSound(ctx, time, volume, pitchBoost, duration) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(1800 * pitchBoost, time);

  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

  osc.connect(gain);
  gain.connect(masterGain);

  osc.start(time);
  osc.stop(time + duration);
}

// ==============================
// Beep
// ==============================

function playBeep(ctx, time, volume, pitchBoost, duration) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "square";
  osc.frequency.setValueAtTime(1000 * pitchBoost, time);

  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

  osc.connect(gain);
  gain.connect(masterGain);

  osc.start(time);
  osc.stop(time + duration);
}

// ==============================
// Wood
// ==============================

function playWood(ctx, time, volume, duration) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * duration, ctx.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < data.length; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 1200;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(masterGain);

  noise.start(time);
}

// ==============================
// Kick
// ==============================

function playKick(ctx, time, volume) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "sine";

  osc.frequency.setValueAtTime(180, time);
  osc.frequency.exponentialRampToValueAtTime(50, time + 0.1);

  gain.gain.setValueAtTime(volume, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + 0.1);

  osc.connect(gain);
  gain.connect(masterGain);

  osc.start(time);
  osc.stop(time + 0.1);
}