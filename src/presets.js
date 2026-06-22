const PRESETS_KEY = "metronomePresets";

const defaultPresets = [
  { name: "慢练", bpm: 60, sound: "wood", timeSignature: "4", swing: 0 },
  { name: "中速", bpm: 100, sound: "click", timeSignature: "4", swing: 0 },
  { name: "快速", bpm: 160, sound: "beep", timeSignature: "4", swing: 0 },
  { name: "三拍", bpm: 80, sound: "click", timeSignature: "3", swing: 0 },
  { name: "摇摆", bpm: 120, sound: "wood", timeSignature: "4", swing: 0.2 },
];

export function loadPresets() {
  const raw = localStorage.getItem(PRESETS_KEY);
  if (raw) return JSON.parse(raw);
  return defaultPresets.map((p) => ({ ...p }));
}

export function savePresets(presets) {
  localStorage.setItem(PRESETS_KEY, JSON.stringify(presets));
}

export function saveCurrentPreset(config) {
  const presets = loadPresets();
  const ts = config.timeSignature;
  presets.push({
    ...config,
    name: `${config.bpm}BPM ${ts}/${ts}`,
  });
  savePresets(presets);
  return presets;
}

export function deletePreset(index) {
  const presets = loadPresets();
  presets.splice(index, 1);
  savePresets(presets);
  return presets;
}
