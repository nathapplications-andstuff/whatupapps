import { describe, expect, it } from 'vitest'
import {
  advanceCarousel,
  autoAdvanceProgress,
  CAROUSEL_AUTO_MS,
  createCarouselState,
  nextIndex,
  pauseCarousel,
  prevIndex,
  resumeCarousel,
  setCarouselIndex,
  shouldShowCarouselChrome,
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

describe('carousel chrome and auto-advance progress', () => {
  it('shows chrome only when there are 2+ slides', () => {
    expect(shouldShowCarouselChrome(0)).toBe(false)
    expect(shouldShowCarouselChrome(1)).toBe(false)
    expect(shouldShowCarouselChrome(2)).toBe(true)
    expect(shouldShowCarouselChrome(3)).toBe(true)
  })

  it('maps elapsed time into a 0..1 progress fraction', () => {
    expect(
      autoAdvanceProgress(0, CAROUSEL_AUTO_MS, { paused: false, length: 3 }),
    ).toBe(0)
    expect(
      autoAdvanceProgress(CAROUSEL_AUTO_MS / 2, CAROUSEL_AUTO_MS, {
        paused: false,
        length: 3,
      }),
    ).toBeCloseTo(0.5)
    expect(
      autoAdvanceProgress(CAROUSEL_AUTO_MS, CAROUSEL_AUTO_MS, {
        paused: false,
        length: 3,
      }),
    ).toBe(1)
    expect(
      autoAdvanceProgress(CAROUSEL_AUTO_MS * 2, CAROUSEL_AUTO_MS, {
        paused: false,
        length: 3,
      }),
    ).toBe(1)
  })

  it('keeps a frozen fraction while paused', () => {
    expect(
      autoAdvanceProgress(2000, CAROUSEL_AUTO_MS, {
        paused: true,
        length: 3,
      }),
    ).toBeCloseTo(2000 / CAROUSEL_AUTO_MS)
  })
})
