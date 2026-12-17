/** Default auto-advance interval for the featured carousel (ms). */
export const CAROUSEL_AUTO_MS = 6500

/** Clamp an index into a circular carousel range. */
export function wrapIndex(index: number, length: number): number {
  if (length <= 0) return 0
  const mod = index % length
  return mod < 0 ? mod + length : mod
}

export function nextIndex(current: number, length: number): number {
  return wrapIndex(current + 1, length)
}

export function prevIndex(current: number, length: number): number {
  return wrapIndex(current - 1, length)
}

export interface CarouselState {
  index: number
  length: number
  paused: boolean
}

export function createCarouselState(length: number): CarouselState {
  return { index: 0, length: Math.max(0, length), paused: false }
}

export function advanceCarousel(state: CarouselState): CarouselState {
  if (state.paused || state.length <= 1) return state
  return { ...state, index: nextIndex(state.index, state.length) }
}

export function setCarouselIndex(
  state: CarouselState,
  index: number,
): CarouselState {
  return { ...state, index: wrapIndex(index, state.length) }
}

export function pauseCarousel(state: CarouselState): CarouselState {
  return { ...state, paused: true }
}

export function resumeCarousel(state: CarouselState): CarouselState {
  return { ...state, paused: false }
}

/**
 * Whether Steam-style chrome (arrows/dots/progress) should render.
 * Show for any real featured slide — never invent placeholder apps to pad the carousel.
 */
export function shouldShowCarouselChrome(length: number): boolean {
  return length >= 1
}

/**
 * Progress of the current auto-advance cycle, 0..1.
 * Frozen when paused or when auto-advance is inactive (length <= 1).
 */
export function autoAdvanceProgress(
  elapsedMs: number,
  durationMs: number,
  options: { paused: boolean; length: number },
): number {
  if (options.paused || options.length <= 1 || durationMs <= 0) {
    return Math.min(1, Math.max(0, elapsedMs / Math.max(durationMs, 1)))
  }
  return Math.min(1, Math.max(0, elapsedMs / durationMs))
}
