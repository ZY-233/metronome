// src/practiceTracker.js

const STORAGE_KEY = "practiceStats";

let startTimestamp = null;

function getTodayKey() {
  const today = new Date();
  return today.toISOString().split("T")[0];
}

function loadStats() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : {};
}

function saveStats(stats) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
}

export function startPracticeSession() {
  startTimestamp = Date.now();
}

export function stopPracticeSession() {
  if (!startTimestamp) return;

  const durationSeconds = Math.floor(
    (Date.now() - startTimestamp) / 1000
  );

  const stats = loadStats();
  const todayKey = getTodayKey();

  stats[todayKey] = (stats[todayKey] || 0) + durationSeconds;

  saveStats(stats);

  startTimestamp = null;
}

export function getPracticeSummary() {
  const stats = loadStats();

  const totalDays = Object.keys(stats).length;

  const totalSeconds = Object.values(stats).reduce(
    (sum, val) => sum + val,
    0
  );

  return {
    totalDays,
    totalSeconds
  };
}

export function getTodayPracticeSeconds() {
  const stats = loadStats();
  const todayKey = getTodayKey();
  return stats[todayKey] || 0;
}