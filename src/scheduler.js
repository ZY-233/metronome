// src/scheduler.js

export function createScheduler(config) {
  let tempo = config.tempo;
  let beatsPerMeasure = config.beatsPerMeasure;
  let swingAmount = config.swingAmount;

  let pendingBeatsPerMeasure = null;

  const { playClick, getAudioContext, notesInQueue } = config;

  let currentBeat = 0;
  let nextNoteTime = 0;
  let timerID = null;

  const lookahead = 25;
  const scheduleAheadTime = 0.1;

  // 🎛 Accent Pattern
  // 0 = 弱
  // 1 = 次强
  // 2 = 强
  let accentPattern = createAccentPattern(beatsPerMeasure);

  function createAccentPattern(beats) {
    const pattern = new Array(beats).fill(0);
    pattern[0] = 2;
    return pattern;
  }

  function applyBeatsPerMeasure(newBeats) {
    beatsPerMeasure = newBeats;
    accentPattern = createAccentPattern(newBeats);
    currentBeat = 0;
  }

  function update(newConfig) {
    if (newConfig.tempo !== undefined) {
      tempo = newConfig.tempo;
    }

    if (newConfig.swingAmount !== undefined) {
      swingAmount = newConfig.swingAmount;
    }

    if (newConfig.beatsPerMeasure !== undefined) {
      pendingBeatsPerMeasure = newConfig.beatsPerMeasure;

      // ⚡ 立刻更新 pattern 给 UI 用
      accentPattern = createAccentPattern(pendingBeatsPerMeasure);
    }
  }

  function nextNote() {
    const secondsPerBeat = 60.0 / tempo;

    let beatDuration = secondsPerBeat;

    if (currentBeat % 2 === 1) {
      beatDuration += secondsPerBeat * swingAmount;
    }

    nextNoteTime += beatDuration;

    currentBeat++;

    if (currentBeat >= beatsPerMeasure) {
      currentBeat = 0;

      // 🎛 小节边界真正应用拍号
      if (pendingBeatsPerMeasure !== null) {
        applyBeatsPerMeasure(pendingBeatsPerMeasure);
        pendingBeatsPerMeasure = null;
      }
    }
  }

  function scheduler() {
    const ctx = getAudioContext();
    if (!ctx) return;

    while (nextNoteTime < ctx.currentTime + scheduleAheadTime) {
      const accent = accentPattern[currentBeat];

      notesInQueue.push({
        time: nextNoteTime,
        beat: currentBeat,
        accent
      });

      playClick(
        nextNoteTime,
        currentBeat,
        beatsPerMeasure,
        accent
      );

      nextNote();
    }
  }

  function start() {
    const ctx = getAudioContext();
    if (!ctx) return;

    currentBeat = 0;
    nextNoteTime = ctx.currentTime;

    timerID = setInterval(scheduler, lookahead);
  }

  function stop() {
    clearInterval(timerID);
    timerID = null;
  }

  function toggleAccent(beatIndex) {
    accentPattern[beatIndex] =
      (accentPattern[beatIndex] + 1) % 3;
  }

  function getAccentPattern() {
    return accentPattern;
  }

  function getBeatsPerMeasure() {
    return pendingBeatsPerMeasure ?? beatsPerMeasure;
  }

  return {
    start,
    stop,
    update,
    toggleAccent,
    getAccentPattern,
    getBeatsPerMeasure
  };
}