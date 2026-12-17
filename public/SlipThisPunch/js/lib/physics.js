export function maxSlippableAcceleration(distanceMeters, clearanceSeconds) {
  if (distanceMeters <= 0) throw new Error('distance must be positive')
  if (clearanceSeconds <= 0) return Number.POSITIVE_INFINITY
  return (2.0 * distanceMeters) / (clearanceSeconds * clearanceSeconds)
}

export function cmToMeters(cm) {
  return cm / 100.0
}

export function deltaNanosToMs(startNanos, endNanos) {
  const delta = endNanos - startNanos
  if (delta <= 0) return 0
  return Math.floor(delta / 1_000_000)
}
