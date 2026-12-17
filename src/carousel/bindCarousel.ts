import {
  advanceCarousel,
  createCarouselState,
  pauseCarousel,
  prevIndex,
  resumeCarousel,
  setCarouselIndex,
  type CarouselState,
} from './carouselLogic.ts'

const AUTO_MS = 6500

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
  })
}

/** Wire prev/next/dots + auto-advance on a carousel root element. */
export function bindCarousel(root: HTMLElement): () => void {
  const length = Number(root.dataset.slideCount || 0)
  if (length <= 0) return () => undefined

  let state = createCarouselState(length)
  applyDom(root, state)

  let timer: ReturnType<typeof setInterval> | undefined

  const tick = () => {
    state = advanceCarousel(state)
    applyDom(root, state)
  }

  const start = () => {
    stop()
    if (state.length > 1 && !state.paused) {
      timer = setInterval(tick, AUTO_MS)
    }
  }

  const stop = () => {
    if (timer) clearInterval(timer)
    timer = undefined
  }

  const onPrev = () => {
    state = setCarouselIndex(state, prevIndex(state.index, state.length))
    applyDom(root, state)
    start()
  }

  const onNext = () => {
    state = advanceCarousel({ ...state, paused: false })
    applyDom(root, state)
    start()
  }

  const onDot = (event: Event) => {
    const target = event.target as HTMLElement | null
    const btn = target?.closest<HTMLElement>('[data-carousel-dot]')
    if (!btn) return
    state = setCarouselIndex(state, Number(btn.dataset.carouselDot))
    applyDom(root, state)
    start()
  }

  const onEnter = () => {
    state = pauseCarousel(state)
    stop()
  }

  const onLeave = () => {
    state = resumeCarousel(state)
    start()
  }

  root.querySelector('[data-carousel-prev]')?.addEventListener('click', onPrev)
  root.querySelector('[data-carousel-next]')?.addEventListener('click', onNext)
  root.addEventListener('click', onDot)
  root.addEventListener('mouseenter', onEnter)
  root.addEventListener('mouseleave', onLeave)
  root.addEventListener('focusin', onEnter)
  root.addEventListener('focusout', onLeave)

  start()

  return () => {
    stop()
    root.querySelector('[data-carousel-prev]')?.removeEventListener('click', onPrev)
    root.querySelector('[data-carousel-next]')?.removeEventListener('click', onNext)
    root.removeEventListener('click', onDot)
    root.removeEventListener('mouseenter', onEnter)
    root.removeEventListener('mouseleave', onLeave)
    root.removeEventListener('focusin', onEnter)
    root.removeEventListener('focusout', onLeave)
  }
}
