const STORAGE_KEY = "practiceStats";
const META_KEY = "metronomeMeta";

function loadStats() {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? JSON.parse(raw) : {};
}

function loadMeta() {
  const raw = localStorage.getItem(META_KEY);
  return raw ? JSON.parse(raw) : {};
}

function saveMeta(meta) {
  localStorage.setItem(META_KEY, JSON.stringify(meta));
}

function totalSeconds(stats) {
  return Object.values(stats).reduce((a, b) => a + b, 0);
}

function getSortedDates(stats) {
  return Object.keys(stats).sort();
}

function calculateStreak(stats) {
  const dates = getSortedDates(stats);
  if (dates.length === 0) return 0;

  const today = new Date();
  const todayKey = today.toISOString().split("T")[0];
  const lastDate = dates[dates.length - 1];
  const lastDiff = Math.floor(
    (new Date(todayKey) - new Date(lastDate)) / 86400000
  );

  if (lastDiff > 1) return 0;

  let streak = 1;
  for (let i = dates.length - 1; i > 0; i--) {
    const curr = new Date(dates[i]);
    const prev = new Date(dates[i - 1]);
    const diff = (curr - prev) / 86400000;
    if (diff === 1) streak++;
    else break;
  }
  return streak;
}

const ACHIEVEMENTS = [
  {
    id: "first_day",
    name: "初来乍到",
    icon: "🏁",
    desc: "首次练习",
    check: (stats) => Object.keys(stats).length >= 1,
    progress: (stats) => (Object.keys(stats).length >= 1 ? 1 : 0),
  },
  {
    id: "streak_3",
    name: "连续3天",
    icon: "🔥",
    desc: "连续练习3天",
    check: (stats) => calculateStreak(stats) >= 3,
    progress: (stats) => Math.min(calculateStreak(stats), 3) / 3,
  },
  {
    id: "streak_7",
    name: "连续7天",
    icon: "🔥",
    desc: "连续练习7天",
    check: (stats) => calculateStreak(stats) >= 7,
    progress: (stats) => Math.min(calculateStreak(stats), 7) / 7,
  },
  {
    id: "streak_30",
    name: "连续30天",
    icon: "🔥",
    desc: "连续练习30天",
    check: (stats) => calculateStreak(stats) >= 30,
    progress: (stats) => Math.min(calculateStreak(stats), 30) / 30,
  },
  {
    id: "streak_100",
    name: "连续100天",
    icon: "🔥",
    desc: "连续练习100天",
    check: (stats) => calculateStreak(stats) >= 100,
    progress: (stats) => Math.min(calculateStreak(stats), 100) / 100,
  },
  {
    id: "total_1h",
    name: "累计1小时",
    icon: "⏳",
    desc: "累计练习1小时",
    check: (stats) => totalSeconds(stats) >= 3600,
    progress: (stats) => Math.min(totalSeconds(stats), 3600) / 3600,
  },
  {
    id: "total_10h",
    name: "累计10小时",
    icon: "⏳",
    desc: "累计练习10小时",
    check: (stats) => totalSeconds(stats) >= 36000,
    progress: (stats) => Math.min(totalSeconds(stats), 36000) / 36000,
  },
  {
    id: "total_50h",
    name: "累计50小时",
    icon: "⏳",
    desc: "累计练习50小时",
    check: (stats) => totalSeconds(stats) >= 180000,
    progress: (stats) => Math.min(totalSeconds(stats), 180000) / 180000,
  },
  {
    id: "days_7",
    name: "坚持7天",
    icon: "📅",
    desc: "累计练习7天",
    check: (stats) => Object.keys(stats).length >= 7,
    progress: (stats) => Math.min(Object.keys(stats).length, 7) / 7,
  },
  {
    id: "days_30",
    name: "坚持30天",
    icon: "📅",
    desc: "累计练习30天",
    check: (stats) => Object.keys(stats).length >= 30,
    progress: (stats) => Math.min(Object.keys(stats).length, 30) / 30,
  },
  {
    id: "days_100",
    name: "坚持100天",
    icon: "📅",
    desc: "累计练习100天",
    check: (stats) => Object.keys(stats).length >= 100,
    progress: (stats) => Math.min(Object.keys(stats).length, 100) / 100,
  },
  {
    id: "days_365",
    name: "坚持365天",
    icon: "📅",
    desc: "累计练习365天",
    check: (stats) => Object.keys(stats).length >= 365,
    progress: (stats) => Math.min(Object.keys(stats).length, 365) / 365,
  },
  {
    id: "speed_180",
    name: "疾风",
    icon: "⚡",
    desc: "BPM≥180 练习超10分钟",
    check: (stats, meta) => (meta?.bpmRecords?.["180"] || 0) >= 600,
    progress: (stats, meta) =>
      Math.min(meta?.bpmRecords?.["180"] || 0, 600) / 600,
  },
  {
    id: "speed_220",
    name: "闪电",
    icon: "⚡",
    desc: "BPM≥220 练习超10分钟",
    check: (stats, meta) => (meta?.bpmRecords?.["220"] || 0) >= 600,
    progress: (stats, meta) =>
      Math.min(meta?.bpmRecords?.["220"] || 0, 600) / 600,
  },
  {
    id: "sound_master",
    name: "音色大师",
    icon: "🎨",
    desc: "使用过全部四种音色",
    check: (stats, meta) => {
      const usage = meta?.soundUsage || {};
      return Object.values(usage).filter(Boolean).length >= 4;
    },
    progress: (stats, meta) => {
      const usage = meta?.soundUsage || {};
      return Object.values(usage).filter(Boolean).length / 4;
    },
  },
];

export function getAchievements() {
  const stats = loadStats();
  const meta = loadMeta();
  const unlockedIds = meta.achievements || [];

  return ACHIEVEMENTS.map((ach) => {
    const unlocked = unlockedIds.includes(ach.id) || ach.check(stats, meta);
    const prog = unlocked ? 1 : ach.progress(stats, meta);
    return { ...ach, unlocked, progress: prog };
  });
}

export function checkNewAchievements() {
  const stats = loadStats();
  const meta = loadMeta();
  const unlockedIds = meta.achievements || [];
  const newly = [];

  for (const ach of ACHIEVEMENTS) {
    if (!unlockedIds.includes(ach.id) && ach.check(stats, meta)) {
      newly.push(ach);
    }
  }

  return newly;
}

export function syncAchievements() {
  const stats = loadStats();
  const meta = loadMeta();
  const unlockedIds = meta.achievements || [];
  let changed = false;

  for (const ach of ACHIEVEMENTS) {
    if (!unlockedIds.includes(ach.id) && ach.check(stats, meta)) {
      unlockedIds.push(ach.id);
      changed = true;
    }
  }

  if (changed) {
    meta.achievements = unlockedIds;
    saveMeta(meta);
  }
}

export function renderAchievements(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return;

  const meta = loadMeta();
  const unlockedIds = meta.achievements || [];
  const recentIds = unlockedIds.slice(-2).reverse();

  if (recentIds.length === 0) {
    container.innerHTML = `<span style="color:var(--subtext);font-size:13px;">暂无成就，开始练习吧</span>`;
    return;
  }

  const stats = loadStats();
  const items = recentIds
    .map((id) => {
      const def = ACHIEVEMENTS.find((a) => a.id === id);
      if (!def) return null;
      const unlocked = def.check(stats, meta);
      return { ...def, unlocked };
    })
    .filter(Boolean);

  if (items.length === 0) {
    container.innerHTML = `<span style="color:var(--subtext);font-size:13px;">暂无成就，开始练习吧</span>`;
    return;
  }

  container.innerHTML = items
    .map(
      (a) =>
        `<div class="ach-item">` +
        `<span>${a.icon}</span> ` +
        `<span>${a.name}</span>` +
        `<span class="ach-desc">${a.desc}</span>` +
        `</div>`
    )
    .join("");
}

export const achievementDefs = ACHIEVEMENTS;
