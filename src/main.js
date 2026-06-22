import { initAudio, getAudioContext, playClick, setSound, setMasterVolume } from "./audio.js";
import { createScheduler } from "./scheduler.js";
import { startVisualLoop } from "./ui.js";
import {
  startPracticeSession,
  stopPracticeSession,
  getPracticeSummary,
  getTodayPracticeSeconds,
  recordSessionMeta,
  addAchievement,
} from "./practiceTracker.js";
import { renderCalendar } from "./calendar.js";
import {
  getAchievements,
  checkNewAchievements,
  renderAchievements,
  syncAchievements,
} from "./achievement.js";
import { loadPresets, savePresets, saveCurrentPreset, deletePreset } from "./presets.js";
import { showToast } from "./toast.js";

let notesInQueue = [];
let scheduler = null;
let visualController = null;

const startBtn = document.getElementById("start");
const stopBtn = document.getElementById("stop");
const bpmInput = document.getElementById("bpm");
const timeSigSelect = document.getElementById("timeSignature");
const swingInput = document.getElementById("swing");
const soundSelect = document.getElementById("sound");

let maxBpm = 0;

startBtn.disabled = false;
stopBtn.disabled = true;

function getCurrentConfig() {
  return {
    bpm: parseInt(bpmInput.value),
    sound: soundSelect.value,
    timeSignature: timeSigSelect.value,
    swing: parseFloat(swingInput.value),
  };
}

function applyConfig(config) {
  bpmInput.value = config.bpm;
  soundSelect.value = config.sound;
  timeSigSelect.value = config.timeSignature;
  swingInput.value = config.swing;
  setSound(config.sound);
}

function loadPreset(index) {
  const presets = loadPresets();
  const preset = presets[index];
  if (!preset) return;

  applyConfig(preset);

  if (scheduler) {
    scheduler.stop();
    scheduler.update({
      tempo: preset.bpm,
      beatsPerMeasure: parseInt(preset.timeSignature),
      swingAmount: preset.swing,
    });
  }

  if (visualController) {
    visualController.stop();
  }

  startBtn.click();
}

function renderPresets() {
  const container = document.getElementById("presets");
  if (!container) return;

  const presets = loadPresets();
  container.innerHTML = "";

  presets.forEach((p, i) => {
    const btn = document.createElement("button");
    btn.className = "preset-btn";
    btn.textContent = `${p.name}`;
    btn.title = `BPM ${p.bpm} | ${p.timeSignature}/${p.timeSignature} | ${p.sound} | Swing ${p.swing}`;

    btn.addEventListener("click", () => loadPreset(i));

    btn.addEventListener("contextmenu", (e) => {
      e.preventDefault();
      deletePreset(i);
      renderPresets();
    });

    container.appendChild(btn);
  });
}

const savePresetBtn = document.getElementById("savePreset");
savePresetBtn.addEventListener("click", () => {
  saveCurrentPreset(getCurrentConfig());
  renderPresets();
});

soundSelect.addEventListener("change", () => {
  setSound(soundSelect.value);
});

const volumeInput = document.getElementById("volume");
volumeInput.addEventListener("input", () => {
  setMasterVolume(parseInt(volumeInput.value) / 100);
});

function doStart() {
  initAudio().then(() => {
    const config = getCurrentConfig();
    maxBpm = config.bpm;

    if (scheduler) {
      scheduler.stop();
    }
    if (visualController) {
      visualController.stop();
    }

    notesInQueue.length = 0;

    scheduler = createScheduler({
      tempo: config.bpm,
      beatsPerMeasure: parseInt(config.timeSignature),
      swingAmount: config.swing,
      playClick,
      getAudioContext,
      notesInQueue,
    });

    scheduler.start();
    startPracticeSession();

    visualController = startVisualLoop(notesInQueue, getAudioContext, scheduler);

    startBtn.disabled = true;
    stopBtn.disabled = false;
  });
}

function doStop() {
  if (scheduler) {
    scheduler.stop();
  }
  if (visualController) {
    visualController.stop();
    visualController = null;
  }

  notesInQueue.length = 0;
  const durationSeconds = stopPracticeSession();

  if (durationSeconds > 0) {
    recordSessionMeta(durationSeconds, {
      sound: soundSelect.value,
      maxBpm,
    });

    const newAchievements = checkNewAchievements();
    newAchievements.forEach((ach) => {
      addAchievement(ach.id);
      showToast(`${ach.icon} 解锁成就：${ach.name}`);
    });
  }

  updatePracticeUI();
  updateAdvancedUI();

  startBtn.disabled = false;
  stopBtn.disabled = true;
}

startBtn.addEventListener("click", doStart);

stopBtn.addEventListener("click", doStop);

bpmInput.addEventListener("input", () => {
  const newTempo = parseInt(bpmInput.value);
  if (newTempo > maxBpm) maxBpm = newTempo;
  if (scheduler) {
    scheduler.update({ tempo: newTempo });
  }
});

swingInput.addEventListener("input", () => {
  const newSwing = parseFloat(swingInput.value);
  if (scheduler) {
    scheduler.update({ swingAmount: newSwing });
  }
});

timeSigSelect.addEventListener("change", () => {
  const newBeats = parseInt(timeSigSelect.value);
  if (scheduler) {
    scheduler.update({ beatsPerMeasure: newBeats });
  }
  if (visualController) {
    visualController.stop();
  }
  visualController = startVisualLoop(notesInQueue, getAudioContext, scheduler);
});

document.addEventListener("keydown", (e) => {
  const tag = document.activeElement?.tagName?.toLowerCase();
  if (tag === "input" || tag === "select" || tag === "textarea") return;

  switch (e.key) {
    case " ": {
      e.preventDefault();
      if (!startBtn.disabled) {
        doStart();
      } else {
        doStop();
      }
      break;
    }
    case "ArrowUp": {
      e.preventDefault();
      const step = e.shiftKey ? 10 : 1;
      const v = Math.min(240, parseInt(bpmInput.value) + step);
      bpmInput.value = v;
      if (v > maxBpm) maxBpm = v;
      if (scheduler) scheduler.update({ tempo: v });
      break;
    }
    case "ArrowDown": {
      e.preventDefault();
      const step = e.shiftKey ? 10 : 1;
      const v = Math.max(40, parseInt(bpmInput.value) - step);
      bpmInput.value = v;
      if (scheduler) scheduler.update({ tempo: v });
      break;
    }
    case "1":
    case "2":
    case "3":
    case "4":
    case "5":
    case "6":
    case "7":
    case "8":
    case "9": {
      const idx = parseInt(e.key) - 1;
      const presets = loadPresets();
      if (idx < presets.length) loadPreset(idx);
      break;
    }
  }
});

function formatTime(seconds) {
  seconds = Math.floor(seconds);
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  if (mins >= 60) {
    const hours = Math.floor(mins / 60);
    return `${hours}小时 ${mins % 60}分 ${secs}秒`;
  }
  return `${mins}分 ${secs}秒`;
}

function updatePracticeUI() {
  const summary = getPracticeSummary();
  const todaySeconds = getTodayPracticeSeconds();

  const todayEl = document.getElementById("todayPractice");
  const totalEl = document.getElementById("totalPractice");
  const timeEl = document.getElementById("totalTime");

  if (todayEl) {
    todayEl.textContent = "今日练习时间：" + formatTime(todaySeconds);
  }
  if (totalEl) {
    totalEl.textContent = "累计练习天数：" + summary.totalDays + " 天";
  }
  if (timeEl) {
    timeEl.textContent = "累计练习时长：" + formatTime(summary.totalSeconds);
  }
}

function updateAdvancedUI() {
  renderCalendar("practiceCalendar");
  renderAchievements("achievements");
}

syncAchievements();
renderPresets();
updatePracticeUI();
updateAdvancedUI();
