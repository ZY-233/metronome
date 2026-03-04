// src/achievement.js

const STORAGE_KEY = "practiceStats";

function loadStats() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : {};
}

function getSortedDates(stats) {
  return Object.keys(stats).sort();
}

function calculateStreak(stats) {
  const dates = getSortedDates(stats);
  if (dates.length === 0) return 0;

  let streak = 1;

  for (let i = dates.length - 1; i > 0; i--) {
    const today = new Date(dates[i]);
    const prev = new Date(dates[i - 1]);

    const diff =
      (today - prev) / (1000 * 60 * 60 * 24);

    if (diff === 1) {
      streak++;
    } else {
      break;
    }
  }

  return streak;
}

export function getAchievements() {
  const stats = loadStats();
  const totalDays = Object.keys(stats).length;
  const totalSeconds = Object.values(stats).reduce(
    (a, b) => a + b,
    0
  );

  const streak = calculateStreak(stats);

  const achievements = [];

  if (totalDays >= 1) achievements.push("🥇 第一天练习");
  if (streak >= 3) achievements.push("🔥 连续3天");
  if (streak >= 7) achievements.push("🔥 连续7天");
  if (totalSeconds >= 3600) achievements.push("⏳ 累计1小时");
  if (totalSeconds >= 5 * 3600)
    achievements.push("⏳ 累计5小时");

  return achievements;
}