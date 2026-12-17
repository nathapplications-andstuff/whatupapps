export function createTrialTiming({
  preRollMs = 1_500,
  extraDelayMinMs = 1_200,
  extraDelayMaxMs = 4_200,
  postPunchMs = 1_800,
  random = Math.random,
} = {}) {
  if (preRollMs <= 0) throw new Error('preRollMs must be positive')
  if (extraDelayMinMs <= 0) throw new Error('extraDelayMinMs must be positive')
  if (extraDelayMaxMs < extraDelayMinMs) throw new Error('extraDelayMaxMs must be >= extraDelayMinMs')
  if (postPunchMs <= 0) throw new Error('postPunchMs must be positive')

  return {
    preRollMs,
    extraDelayMinMs,
    extraDelayMaxMs,
    postPunchMs,
    extraDelayMs() {
      const span = extraDelayMaxMs - extraDelayMinMs + 1
      return extraDelayMinMs + Math.floor(random() * span)
    },
    punchAfterStartMs(extraDelayMs) {
      const extra = extraDelayMs == null ? this.extraDelayMs() : extraDelayMs
      return preRollMs + extra
    },
  }
}

export function frameDurationMs(captureFps) {
  const fps = Math.max(1, captureFps)
  return Math.max(1, Math.round(1000.0 / fps))
}

export function punchCueVisible(presentationTimeUs, punchOffsetUs) {
  return presentationTimeUs >= punchOffsetUs
}

export function playbackSpeed(captureFps) {
  if (captureFps >= 240) return 0.125
  if (captureFps >= 120) return 0.25
  if (captureFps >= 60) return 0.5
  return 0.25
}
