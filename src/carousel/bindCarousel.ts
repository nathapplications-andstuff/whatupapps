import {
  advanceCarousel,
  CAROUSEL_AUTO_MS,
  autoAdvanceProgress,
  createCarouselState,
  pauseCarousel,
  prevIndex,
  resumeCarousel,
  setCarouselIndex,
  type CarouselState,
} from './carouselLogic.ts'

function applyDom(root: HTMLElement, state: CarouselState): void {
  const slides = root.querySelectorAll<HTMLElement>('[data-slide-index]')
  slides.forEach((slide) => {
    const i = Number(slide.dataset.slideIndex)
    const active = i === state.index
    slide.classList.toggle('is-active', active)
    slide.setAttribute('aria-hidden', active ? 'false' : 'true')
  })

  root.querySelectorAll<HTMLElement>('[data-carousel-dot]').forEach((dot) => {
    const i = Number(dot.dataset.carouselDot)
    dot.classList.toggle('is-active', i === state.index)
    dot.setAttribute('aria-selected', i === state.index ? 'true' : 'false')
  })

  root.classList.toggle('is-paused', state.paused)
}

function setProgress(root: HTMLElement, fraction: number): void {
  const bar = root.querySelector<HTMLElement>('[data-carousel-progress]')
  if (!bar) return
  bar.style.transform = `scaleX(${fraction})`
}

/** Wire prev/next/dots + auto-advance + progress on a carousel root element. */
export function bindCarousel(root: HTMLElement): () => void {
  const length = Number(root.dataset.slideCount || 0)
  if (length <= 0) return () => undefined

  let state = createCarouselState(length)
  applyDom(root, state)

  let timer: ReturnType<typeof setInterval> | undefined
  let raf = 0
  let cycleStartedAt = performance.now()
  let pausedElapsed = 0

  const paintProgress = (now: number) => {
    const elapsed = state.paused
      ? pausedElapsed
      : now - cycleStartedAt
    const fraction = autoAdvanceProgress(elapsed, CAROUSEL_AUTO_MS, {
      paused: state.paused,
      length: state.length,
    })
    setProgress(root, fraction)
  }

  const loopProgress = (now: number) => {
    paintProgress(now)
    raf = requestAnimationFrame(loopProgress)
  }

  const resetCycle = () => {
    cycleStartedAt = performance.now()
    pausedElapsed = 0
    setProgress(root, 0)
  }

  const tick = () => {
    state = advanceCarousel(state)
    applyDom(root, state)
    resetCycle()
  }

  const start = () => {
    stop()
    if (state.length > 1 && !state.paused) {
      timer = setInterval(tick, CAROUSEL_AUTO_MS)
    }
  }

  const stop = () => {
    if (timer) clearInterval(timer)
    timer = undefined
  }

  const onPrev = () => {
    state = setCarouselIndex(state, prevIndex(state.index, state.length))
    state = { ...state, paused: false }
    applyDom(root, state)
    resetCycle()
    start()
  }

  const onNext = () => {
    state = advanceCarousel({ ...state, paused: false })
    applyDom(root, state)
    resetCycle()
    start()
  }

  const onDot = (event: Event) => {
    const target = event.target as HTMLElement | null
    const btn = target?.closest<HTMLElement>('[data-carousel-dot]')
    if (!btn) return
    state = setCarouselIndex(state, Number(btn.dataset.carouselDot))
    state = { ...state, paused: false }
    applyDom(root, state)
    resetCycle()
    start()
  }

  const onEnter = () => {
    if (!state.paused) {
      pausedElapsed = performance.now() - cycleStartedAt
    }
    state = pauseCarousel(state)
    applyDom(root, state)
    stop()
    paintProgress(performance.now())
  }

  const onLeave = (event: FocusEvent | MouseEvent) => {
    const related = (event as FocusEvent).relatedTarget as Node | null
    if (related && root.contains(related)) return
    state = resumeCarousel(state)
    applyDom(root, state)
    cycleStartedAt = performance.now() - pausedElapsed
    start()
  }

  root.querySelector('[data-carousel-prev]')?.addEventListener('click', onPrev)
  root.querySelector('[data-carousel-next]')?.addEventListener('click', onNext)
  root.addEventListener('click', onDot)
  root.addEventListener('mouseenter', onEnter)
  root.addEventListener('mouseleave', onLeave)
  root.addEventListener('focusin', onEnter)
  root.addEventListener('focusout', onLeave)

  resetCycle()
  start()
  raf = requestAnimationFrame(loopProgress)

  return () => {
    stop()
    cancelAnimationFrame(raf)
    root.querySelector('[data-carousel-prev]')?.removeEventListener('click', onPrev)
    root.querySelector('[data-carousel-next]')?.removeEventListener('click', onNext)
    root.removeEventListener('click', onDot)
    root.removeEventListener('mouseenter', onEnter)
    root.removeEventListener('mouseleave', onLeave)
    root.removeEventListener('focusin', onEnter)
    root.removeEventListener('focusout', onLeave)
  }
}
