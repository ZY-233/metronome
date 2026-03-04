// src/main.js

import { initAudio, getAudioContext, playClick } from "./audio.js";
import { createScheduler } from "./scheduler.js";
import { startVisualLoop } from "./ui.js";
import { setSound } from "./audio.js";
import {
  startPracticeSession,
  stopPracticeSession,
  getPracticeSummary,
  getTodayPracticeSeconds
} from "./practiceTracker.js";
import { renderCalendar } from "./calendar.js";
import { getAchievements } from "./achievement.js";


let notesInQueue = [];

let scheduler = null;
let visualController = null;

const startBtn = document.getElementById("start");
const stopBtn = document.getElementById("stop");
const bpmInput = document.getElementById("bpm");
const timeSigSelect = document.getElementById("timeSignature");
const swingInput = document.getElementById("swing");
const soundSelect = document.getElementById("sound");


startBtn.disabled = false;
stopBtn.disabled = true;

//监听音色选择
soundSelect.addEventListener("change", () => {
  setSound(soundSelect.value);
});

startBtn.addEventListener("click", async () => {
  await initAudio();

  const tempo = parseInt(bpmInput.value);
  const beatsPerMeasure = parseInt(timeSigSelect.value);
  const swingAmount = parseFloat(swingInput.value);

  // 如果已经存在，先停止
  if (scheduler) {
    scheduler.stop();
  }

  if (visualController) {
    visualController.stop();
  }

  notesInQueue.length = 0;

  scheduler = createScheduler({
    tempo,
    beatsPerMeasure,
    swingAmount,
    playClick,
    getAudioContext,
    notesInQueue
  });

  scheduler.start();

  startPracticeSession();

  visualController = startVisualLoop(
    notesInQueue,
    getAudioContext,
    scheduler   // ✅ 正确
  );

  startBtn.disabled = true;
  stopBtn.disabled = false;
});

stopBtn.addEventListener("click", () => {
  if (scheduler) {
    scheduler.stop();
  }

  if (visualController) {
    visualController.stop();
    visualController = null;
  }

  notesInQueue.length = 0;

  stopPracticeSession();
  updatePracticeUI();
  updateAdvancedUI();

  startBtn.disabled = false;
  stopBtn.disabled = true;
});


// 🎵 实时 BPM 更新（不中断）
bpmInput.addEventListener("input", () => {
  const newTempo = parseInt(bpmInput.value);

  if (scheduler) {
    scheduler.update({ tempo: newTempo });
  }
});


// 🎵 实时 Swing 更新
swingInput.addEventListener("input", () => {
  const newSwing = parseFloat(swingInput.value);

  if (scheduler) {
    scheduler.update({ swingAmount: newSwing });
  }
});


// 🎵 拍号更新（小节对齐 + UI 重建）
timeSigSelect.addEventListener("change", () => {
  const newBeats = parseInt(timeSigSelect.value);

  if (scheduler) {
    scheduler.update({ beatsPerMeasure: newBeats });
  }

  // 重建视觉灯（不中断音频）
  if (visualController) {
    visualController.stop();
  }

  visualController = startVisualLoop(
    notesInQueue,
    getAudioContext,
    scheduler   // ✅ 正确
  );
});

// 🎵 页面加载时显示练习统计
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}分 ${secs}秒`;
}

function updatePracticeUI() {
  const summary = getPracticeSummary();
  const todaySeconds = getTodayPracticeSeconds();

  const todayEl = document.getElementById("todayPractice");
  const totalEl = document.getElementById("totalPractice");

  if (todayEl) {
    todayEl.textContent =
      "今日练习时间：" + formatTime(todaySeconds);
  }

  if (totalEl) {
    totalEl.textContent =
      "累计练习天数：" + summary.totalDays + " 天";
  }
}


function updateAdvancedUI() {
  renderCalendar("practiceCalendar");

  const achievementEl =
    document.getElementById("achievements");

  if (!achievementEl) return;

  const achievements = getAchievements();

  achievementEl.innerHTML =
    achievements.length === 0
      ? "暂无成就"
      : achievements.join("<br>");
}

updatePracticeUI();
updateAdvancedUI();