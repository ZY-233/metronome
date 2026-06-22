const STORAGE_KEY = "practiceStats";
const META_KEY = "metronomeMeta";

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

export function loadMeta() {
  const raw = localStorage.getItem(META_KEY);
  return raw ? JSON.parse(raw) : {};
}

function saveMeta(meta) {
  localStorage.setItem(META_KEY, JSON.stringify(meta));
}

export function startPracticeSession() {
  startTimestamp = Date.now();
}

export function stopPracticeSession() {
  if (!startTimestamp) return 0;

  const durationSeconds = Math.floor(
    (Date.now() - startTimestamp) / 1000
  );

  const stats = loadStats();
  const todayKey = getTodayKey();

  stats[todayKey] = (stats[todayKey] || 0) + durationSeconds;

  saveStats(stats);

  startTimestamp = null;
  return durationSeconds;
}

export function recordSessionMeta(durationSeconds, settings) {
  const meta = loadMeta();

  if (!meta.soundUsage) meta.soundUsage = {};
  meta.soundUsage[settings.sound] = true;

  if (!meta.bpmRecords) meta.bpmRecords = {};
  if (settings.maxBpm >= 180) {
    meta.bpmRecords["180"] =
      (meta.bpmRecords["180"] || 0) + durationSeconds;
  }
  if (settings.maxBpm >= 220) {
    meta.bpmRecords["220"] =
      (meta.bpmRecords["220"] || 0) + durationSeconds;
  }

  if (!meta.achievements) meta.achievements = [];

  saveMeta(meta);
}

export function addAchievement(id) {
  const meta = loadMeta();
  if (!meta.achievements) meta.achievements = [];
  if (!meta.achievements.includes(id)) {
    meta.achievements.push(id);
    saveMeta(meta);
    return true;
  }
  return false;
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
    totalSeconds,
  };
}

export function getTodayPracticeSeconds() {
  const stats = loadStats();
  const todayKey = getTodayKey();
  return stats[todayKey] || 0;
}
