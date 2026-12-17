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
