import { maxSlippableAcceleration } from './physics.js'

export const SAVE_BONUS = 40
export const SPEED_SCALE = 200_000.0
export const SPEED_FLOOR_MS = 80.0
export const DISTANCE_POINTS_PER_METER = 80.0
export const VOLUME_PER_SAVE = 15
export const VOLUME_CAP = 50
export const STREAK_PER_DAY = 25

function roundToInt(n) {
  return Math.round(n)
}

export function clipPoints(reactionMs, distanceMeters) {
  const speed = reactionMs == null
    ? SPEED_SCALE / (400.0 + SPEED_FLOOR_MS)
    : SPEED_SCALE / (Math.max(0, reactionMs) + SPEED_FLOOR_MS)
  const distance = roundToInt(Math.max(0, distanceMeters) * DISTANCE_POINTS_PER_METER)
  return SAVE_BONUS + roundToInt(speed) + distance
}

export function volumeBonus(saveCount) {
  return VOLUME_PER_SAVE * Math.min(VOLUME_CAP, Math.max(0, saveCount))
}

export function streakBonus(streakDays) {
  return STREAK_PER_DAY * Math.max(0, streakDays)
}

export function nextStreak(previousStreak, lastSaveDay, today) {
  if (lastSaveDay === today) return Math.max(1, previousStreak)
  if (lastSaveDay === dayBefore(today)) return Math.max(0, previousStreak) + 1
  return 1
}

export function total(clipPointsSum, saveCount, streakDays) {
  return clipPointsSum + volumeBonus(saveCount) + streakBonus(streakDays)
}

export function reactionMs(punchOffsetMs, clearOffsetMs) {
  return Math.max(0, clearOffsetMs - punchOffsetMs)
}

export function clampClearMs(punchOffsetMs, clearOffsetMs, durationMs) {
  const start = Math.max(0, punchOffsetMs)
  const end = Math.max(durationMs, start)
  return Math.min(end, Math.max(start, clearOffsetMs))
}

export function applyClearTime(clip, clearOffsetMs, durationMs = Number.MAX_SAFE_INTEGER) {
  const clear = clampClearMs(clip.punchOffsetMs, clearOffsetMs, durationMs)
  const reaction = reactionMs(clip.punchOffsetMs, clear)
  const acceleration = reaction <= 0
    ? null
    : finiteOrNull(maxSlippableAcceleration(clip.distanceMeters, reaction / 1000.0))
  return {
    ...clip,
    reactionTimeMs: reaction,
    clearanceTimeMs: reaction,
    maxAcceleration: acceleration,
  }
}

export function stepFrame(clearOffsetMs, punchOffsetMs, durationMs, captureFps, frames) {
  const next = clearOffsetMs + frames * frameStepMs(captureFps)
  return clampClearMs(punchOffsetMs, next, durationMs)
}

export function reactionLabel(ms) {
  if (ms == null) return '—'
  return `${ms} ms`
}

export function accelerationLabel(metersPerSecondSquared) {
  if (metersPerSecondSquared == null || !Number.isFinite(metersPerSecondSquared)) return '—'
  return `${metersPerSecondSquared.toFixed(1)} m/s²`
}

export function shareCaption(reactionTimeMs, acceleration, distanceMeters = 0.7) {
  const score = clipPoints(reactionTimeMs, distanceMeters)
  return `Slip This Punch — score ${score}, reaction ${reactionLabel(reactionTimeMs)}, fastest punch ${accelerationLabel(acceleration)}`
}

function frameStepMs(captureFps) {
  const fps = Math.max(1, captureFps)
  return Math.max(1, Math.round(1000.0 / fps))
}

function dayBefore(isoDay) {
  const [year, month, day] = isoDay.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  date.setUTCDate(date.getUTCDate() - 1)
  return date.toISOString().slice(0, 10)
}

function finiteOrNull(value) {
  return Number.isFinite(value) ? value : null
}
