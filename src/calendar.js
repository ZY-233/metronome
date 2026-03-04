// src/calendar.js

const STORAGE_KEY = "practiceStats";

function loadStats() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : {};
}

function getDateKey(date) {
  return date.toISOString().split("T")[0];
}

// 🎨 根据练习时间决定颜色
function getColor(seconds) {
  if (seconds === 0) return "#eee";
  if (seconds < 600) return "#c6e48b";
  if (seconds < 1800) return "#7bc96f";
  if (seconds < 3600) return "#239a3b";
  return "#196127";
}

export function renderCalendar(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  container.innerHTML = "";

  const stats = loadStats();
  const today = new Date();

  const daysToShow = 60; // 最近60天

  for (let i = daysToShow - 1; i >= 0; i--) {
    const date = new Date();
    date.setDate(today.getDate() - i);

    const key = getDateKey(date);
    const seconds = stats[key] || 0;

    const cell = document.createElement("div");
    cell.style.width = "14px";
    cell.style.height = "14px";
    cell.style.margin = "2px";
    cell.style.display = "inline-block";
    cell.style.backgroundColor = getColor(seconds);
    cell.title = `${key} - ${Math.floor(seconds / 60)} 分钟`;

    container.appendChild(cell);
  }
}