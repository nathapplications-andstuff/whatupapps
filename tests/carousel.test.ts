import { describe, expect, it } from 'vitest'
import {
  advanceCarousel,
  createCarouselState,
  nextIndex,
  pauseCarousel,
  prevIndex,
  resumeCarousel,
  setCarouselIndex,
  wrapIndex,
} from '../src/carousel/carouselLogic.ts'

describe('carousel index logic', () => {
  it('wraps forward and backward', () => {
    expect(wrapIndex(0, 3)).toBe(0)
    expect(wrapIndex(3, 3)).toBe(0)
    expect(wrapIndex(-1, 3)).toBe(2)
    expect(nextIndex(2, 3)).toBe(0)
    expect(prevIndex(0, 3)).toBe(2)
  })

  it('handles empty carousels safely', () => {
    expect(wrapIndex(5, 0)).toBe(0)
    expect(nextIndex(0, 0)).toBe(0)
  })

  it('advances only when not paused and length > 1', () => {
    let state = createCarouselState(3)
    state = advanceCarousel(state)
    expect(state.index).toBe(1)

    state = pauseCarousel(state)
    state = advanceCarousel(state)
    expect(state.index).toBe(1)

    state = resumeCarousel(state)
    state = advanceCarousel(state)
    expect(state.index).toBe(2)
  })

  it('sets index with wrapping', () => {
    const state = createCarouselState(4)
    expect(setCarouselIndex(state, 5).index).toBe(1)
  })
})
