// src/ui.js

export function startVisualLoop(
  notesInQueue,
  getAudioContext,
  scheduler
) {
  const container = document.getElementById("lights");
  if (!container) return;

  let lights = [];
  let animationId = null;
  let lastBeat = null;

  // 🟢 创建灯
  function createLights() {
    container.innerHTML = "";
    lights = [];

    const pattern = scheduler.getAccentPattern();
    const beatsPerMeasure = pattern.length;

    for (let i = 0; i < beatsPerMeasure; i++) {
      const light = document.createElement("div");
      light.classList.add("beat-light");

      // 点击切换 Accent
      light.addEventListener("click", () => {
        scheduler.toggleAccent(i);
        refreshAllColors();
      });

      container.appendChild(light);
      lights.push(light);
    }

    refreshAllColors();
  }

  // 🎨 根据 Accent 设置颜色
  function updateLightColor(index) {
    const pattern = scheduler.getAccentPattern();
    const accent = pattern[index];

    const light = lights[index];
    if (!light) return;

    if (accent === 2) {
      light.style.backgroundColor = "red";      // 强
    } else if (accent === 1) {
      light.style.backgroundColor = "orange";   // 次强
    } else {
      light.style.backgroundColor = "#333";     // 弱
    }
  }

  function refreshAllColors() {
    for (let i = 0; i < lights.length; i++) {
      updateLightColor(i);
    }
  }

  createLights();

  // 🔁 动画循环
  function draw() {
    const ctx = getAudioContext();
    if (!ctx) {
      animationId = requestAnimationFrame(draw);
      return;
    }

    const currentTime = ctx.currentTime;

    while (
      notesInQueue.length &&
      notesInQueue[0].time < currentTime
    ) {
      const note = notesInQueue.shift();

      // 恢复上一拍
      if (lastBeat !== null && lights[lastBeat]) {
        lights[lastBeat].style.transform = "scale(1)";
      }

      const currentLight = lights[note.beat];
      if (currentLight) {
        currentLight.style.transform = "scale(1.25)";
      }

      lastBeat = note.beat;
    }

    animationId = requestAnimationFrame(draw);
  }

  animationId = requestAnimationFrame(draw);

  function stop() {
    if (animationId) {
      cancelAnimationFrame(animationId);
      animationId = null;
    }

    lights.forEach((light) => {
      light.style.transform = "scale(1)";
    });
  }

  return { stop };
}