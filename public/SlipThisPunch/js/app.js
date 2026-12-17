import { applyAppDownloadLinks } from './download.js'
import { cmToMeters } from './lib/physics.js'
import { createTrialTiming, frameDurationMs, playbackSpeed, punchCueVisible } from './lib/timing.js'
import {
  applyClearTime,
  clampClearMs,
  clipPoints,
  reactionLabel,
  accelerationLabel,
  stepFrame,
} from './lib/score.js'
import {
  DEFAULT_HUE,
  GLOVE_COLORS,
  cropToOpaque,
  gloveSwatchCss,
  knockOutBackground,
  recolorPixels,
} from './lib/glove.js'
import {
  GUEST_CLIP_MESSAGE,
  applyGuestVideoRestrictions,
  canDownloadClip,
  clipExportOffered,
  downloadGuestClip,
  guestResultActions,
  isClipDownloadAttempt,
} from './lib/guest-clip.js'
import { runTrial } from './lib/trial.js'
import { createClipRecorder, trackFps } from './lib/camera.js'
import {
  createLiveFrameBuffer,
  releaseFrames,
  resultPlayback,
  steppingFrames,
  stepIndex,
  withOffsets,
} from './lib/frames.js'

const app = document.querySelector('#app')
const gloveCache = new Map()
let gloveSource
let liveStream
let clipUrl
let capturedFrames = []

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const nextFrame = () => new Promise((resolve) => requestAnimationFrame(() => resolve()))

function stopStream() {
  liveStream?.getTracks()?.forEach((track) => track.stop())
  liveStream = null
}

function revokeClip() {
  if (clipUrl) URL.revokeObjectURL(clipUrl)
  clipUrl = null
  releaseFrames(capturedFrames)
  capturedFrames = []
}

function loadImage(src) {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () => reject(new Error('Could not load glove'))
    image.src = src
  })
}

async function tintedGloveUrl(hue) {
  const key = String(hue)
  if (gloveCache.has(key)) return gloveCache.get(key)
  if (!gloveSource) gloveSource = await loadImage('../img/glove.png')
  const canvas = document.createElement('canvas')
  canvas.width = gloveSource.naturalWidth
  canvas.height = gloveSource.naturalHeight
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  ctx.drawImage(gloveSource, 0, 0)
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const pixels = []
  for (let i = 0; i < image.data.length; i += 4) {
    pixels.push(((image.data[i + 3] << 24) | (image.data[i] << 16) | (image.data[i + 1] << 8) | image.data[i + 2]) | 0)
  }
  const cropped = cropToOpaque(
    recolorPixels(knockOutBackground(pixels, canvas.width, canvas.height), hue),
    canvas.width,
    canvas.height,
  )
  canvas.width = cropped.width
  canvas.height = cropped.height
  const out = ctx.createImageData(cropped.width, cropped.height)
  for (let i = 0; i < cropped.pixels.length; i++) {
    const argb = cropped.pixels[i]
    const o = i * 4
    out.data[o] = (argb >> 16) & 0xff
    out.data[o + 1] = (argb >> 8) & 0xff
    out.data[o + 2] = argb & 0xff
    out.data[o + 3] = (argb >>> 24) & 0xff
  }
  ctx.putImageData(out, 0, 0)
  const url = canvas.toDataURL('image/png')
  gloveCache.set(key, url)
  return url
}

function gloveImg(hue, className = 'glove') {
  const img = document.createElement('img')
  img.alt = 'Punch'
  img.className = className
  tintedGloveUrl(hue).then((url) => { img.src = url }).catch(() => {})
  return img
}

function showError(message) {
  stopStream()
  revokeClip()
  app.replaceChildren()
  app.className = 'screen error'
  const button = document.createElement('button')
  button.type = 'button'
  button.className = 'retry'
  button.textContent = `${message}\nTap to retry`
  button.addEventListener('click', showSetup)
  app.append(button)
}

function showSetup() {
  stopStream()
  revokeClip()
  let distanceCm = 70
  let gloveHue = DEFAULT_HUE
  app.replaceChildren()
  app.className = 'screen setup'

  const top = document.createElement('div')
  top.className = 'stack center'
  const title = document.createElement('h1')
  title.textContent = 'SLIP THIS PUNCH'
  const home = document.createElement('a')
  home.href = '../'
  home.className = 'home'
  home.textContent = 'Home'
  const copy = document.createElement('p')
  copy.className = 'lead'
  copy.textContent = 'Prop the phone at your distance. The glove lands at a random time. Slip it.'
  const preview = gloveImg(gloveHue, 'preview-glove')
  top.append(home, title, copy, preview)

  const mid = document.createElement('div')
  const colorLabel = document.createElement('h2')
  colorLabel.textContent = 'Glove color'
  const swatches = document.createElement('div')
  swatches.className = 'swatches'
  GLOVE_COLORS.forEach((choice) => {
    const swatch = document.createElement('button')
    swatch.type = 'button'
    swatch.className = 'swatch'
    swatch.style.background = gloveSwatchCss(choice.hue)
    swatch.setAttribute('aria-label', choice.name)
    swatch.addEventListener('click', () => {
      gloveHue = choice.hue
      tintedGloveUrl(choice.hue).then((url) => { preview.src = url }).catch(() => {})
      for (const node of swatches.children) node.classList.toggle('selected', node === swatch)
    })
    if (choice.hue === gloveHue) swatch.classList.add('selected')
    swatches.append(swatch)
  })
  const distLabel = document.createElement('h2')
  const distValue = document.createElement('span')
  distValue.textContent = `Distance: ${distanceCm} cm`
  distLabel.append(distValue)
  const slider = document.createElement('input')
  slider.type = 'range'
  slider.min = '40'
  slider.max = '120'
  slider.value = String(distanceCm)
  slider.addEventListener('input', () => {
    distanceCm = Number(slider.value)
    distValue.textContent = `Distance: ${distanceCm} cm`
  })
  const hint = document.createElement('p')
  hint.className = 'muted'
  hint.textContent = 'This is how far the punch travels to you.'
  const guestNote = document.createElement('p')
  guestNote.className = 'muted'
  guestNote.textContent = GUEST_CLIP_MESSAGE
  mid.append(colorLabel, swatches, distLabel, slider, hint, guestNote)

  const start = document.createElement('button')
  start.type = 'button'
  start.className = 'btn'
  start.textContent = 'START'
  start.addEventListener('click', () => startTrial(distanceCm, gloveHue, start))

  app.append(top, mid, start)
}

async function startTrial(distanceCm, gloveHue, startButton) {
  startButton.disabled = true
  startButton.textContent = 'ALLOW CAMERA'
  try {
    liveStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
    })
  } catch {
    showError('Could not open camera')
    return
  }
  await runLiveTrial(distanceCm, gloveHue)
}

async function runLiveTrial(distanceCm, gloveHue) {
  app.replaceChildren()
  app.className = 'screen trial'

  const video = document.createElement('video')
  video.autoplay = true
  video.muted = true
  video.playsInline = true
  video.srcObject = liveStream
  applyGuestVideoRestrictions(video)

  const overlay = document.createElement('div')
  overlay.className = 'overlay'
  const hold = document.createElement('p')
  hold.className = 'hold'
  hold.textContent = 'Hold still'
  overlay.append(hold)
  const glove = gloveImg(gloveHue)
  glove.hidden = true
  overlay.append(glove)
  app.append(video, overlay)
  await video.play().catch(() => {})
  if (!video.videoWidth) {
    await Promise.race([
      new Promise((resolve) => video.addEventListener('loadeddata', resolve, { once: true })),
      sleep(1500),
    ])
  }

  const recorder = createClipRecorder(liveStream)
  const grabber = createLiveFrameBuffer({
    source: video,
    minIntervalMs: frameDurationMs(trackFps(liveStream)),
  })
  try {
    const clip = await runTrial({
      timing: createTrialTiming(),
      sleep,
      now: () => performance.now(),
      nextFrame,
      startRecording: async () => {
        const started = await recorder.start()
        if (started) grabber.start()
        return started
      },
      stopRecording: async () => {
        const frames = grabber.stop()
        const recorded = await recorder.stop()
        if (!recorded) {
          releaseFrames(frames)
          return null
        }
        return { ...recorded, frames }
      },
      onPhase: (phase) => {
        hold.hidden = phase !== 'ARMING'
        glove.hidden = phase !== 'PUNCH'
      },
    })
    stopStream()
    showResult({
      ...clip,
      distanceMeters: cmToMeters(distanceCm),
      gloveHue,
    })
  } catch (error) {
    releaseFrames(grabber.stop())
    showError(error.message || 'Recording failed')
  }
}

function showResult(clip) {
  const actions = guestResultActions()
  if (clipExportOffered(actions) || canDownloadClip({ guest: true })) {
    showError('Guest play cannot download the clip')
    return
  }
  revokeClip()
  capturedFrames = clip.frames || []
  clipUrl = URL.createObjectURL(clip.blob)
  const reviewFrames = steppingFrames(withOffsets(capturedFrames, clip.startedAt), clip.punchOffsetMs)
  app.replaceChildren()
  app.className = 'screen result'

  const review = document.createElement('canvas')
  review.className = 'review'
  const reviewCtx = review.getContext('2d')

  const video = document.createElement('video')
  video.className = 'watch-clip'
  video.src = clipUrl
  video.muted = true
  video.playsInline = true
  video.preload = 'auto'
  applyGuestVideoRestrictions(video)
  video.addEventListener('click', (event) => {
    const href = event.target?.href || ''
    const download = event.target?.download || ''
    if (isClipDownloadAttempt(href, download)) {
      event.preventDefault()
      downloadGuestClip()
    }
  })

  const glove = gloveImg(clip.gloveHue)
  glove.hidden = true

  const top = document.createElement('div')
  top.className = 'hud top'
  const title = document.createElement('p')
  title.className = 'brand'
  title.textContent = 'SLIP THIS PUNCH'
  const reaction = document.createElement('p')
  reaction.className = 'reaction'
  const scoreLine = document.createElement('p')
  scoreLine.className = 'red'
  const accelLine = document.createElement('p')
  accelLine.className = 'red'
  top.append(title, reaction, scoreLine, accelLine)

  const bottom = document.createElement('div')
  bottom.className = 'hud bottom'
  const mark = document.createElement('p')
  mark.textContent = 'Step to the frame where you are clear of the punch'
  const slider = document.createElement('input')
  slider.type = 'range'
  const frames = document.createElement('div')
  frames.className = 'frames'
  const prev = document.createElement('button')
  prev.type = 'button'
  prev.className = 'frame-btn'
  prev.setAttribute('aria-label', 'Previous frame')
  prev.textContent = '‹'
  const frameLabel = document.createElement('span')
  frameLabel.textContent = 'FRAME'
  const next = document.createElement('button')
  next.type = 'button'
  next.className = 'frame-btn'
  next.setAttribute('aria-label', 'Next frame')
  next.textContent = '›'
  frames.append(prev, frameLabel, next)

  const buttons = document.createElement('div')
  buttons.className = 'actions'
  const watch = document.createElement('button')
  watch.type = 'button'
  watch.className = 'btn gray'
  watch.textContent = 'WATCH'
  const again = document.createElement('button')
  again.type = 'button'
  again.className = 'btn gray'
  again.textContent = 'AGAIN'
  buttons.append(watch, again)
  const note = document.createElement('p')
  note.className = 'note'
  note.textContent = GUEST_CLIP_MESSAGE
  const appLink = document.createElement('a')
  appLink.className = 'btn'
  appLink.dataset.appDownload = ''
  appLink.textContent = 'Download the app to save your clip'
  bottom.append(mark, slider, frames, buttons, note, appLink)

  app.append(review, video, glove, top, bottom)
  applyAppDownloadLinks(app)

  let watching = false
  let frameIndex = 0
  let durationMs = reviewFrames.length ? reviewFrames[reviewFrames.length - 1].offsetMs : 0
  let clearMs = clip.punchOffsetMs
  const speed = playbackSpeed(clip.captureFps || 30)
  video.playbackRate = speed

  const scoredView = () => {
    const scored = applyClearTime(clip, clearMs, durationMs || Number.MAX_SAFE_INTEGER)
    reaction.textContent = reactionLabel(scored.reactionTimeMs)
    scoreLine.textContent = `SCORE ${clipPoints(scored.reactionTimeMs, scored.distanceMeters)}`
    accelLine.textContent = `FASTEST PUNCH ${accelerationLabel(scored.maxAcceleration)}`
  }

  const applySurface = () => {
    const playback = resultPlayback({ watching, frameCount: reviewFrames.length })
    review.hidden = playback.surface !== 'canvas'
    video.hidden = playback.surface !== 'video'
    frameLabel.textContent = playback.canStepFrames
      ? `FRAME ${frameIndex + 1}/${reviewFrames.length}`
      : 'FRAME'
  }

  const showCapturedFrame = (index) => {
    watching = false
    video.pause()
    frameIndex = stepIndex(index, reviewFrames.length, 0)
    const frame = reviewFrames[frameIndex]
    if (frame?.image) {
      const image = frame.image
      const width = image.width || image.videoWidth
      const height = image.height || image.videoHeight
      if (width && height) {
        if (review.width !== width) review.width = width
        if (review.height !== height) review.height = height
        reviewCtx.drawImage(image, 0, 0, width, height)
      }
      clearMs = frame.offsetMs
      glove.hidden = frame.offsetMs < clip.punchOffsetMs
    }
    applySurface()
    if (resultPlayback({ watching, frameCount: reviewFrames.length }).canStepFrames) {
      slider.min = '0'
      slider.max = String(Math.max(0, reviewFrames.length - 1))
      slider.step = '1'
      slider.value = String(frameIndex)
    }
    scoredView()
  }

  const seekClear = (ms) => {
    const max = Math.max(durationMs, clip.punchOffsetMs + 1)
    clearMs = clampClearMs(clip.punchOffsetMs, ms, max)
    watching = false
    video.pause()
    video.currentTime = clearMs / 1000
    slider.value = String(clearMs)
    applySurface()
    scoredView()
  }

  const watchClip = () => {
    watching = true
    applySurface()
    video.currentTime = 0
    video.playbackRate = speed
    video.play().catch(() => {})
  }

  if (resultPlayback({ watching: false, frameCount: reviewFrames.length }).canStepFrames) {
    showCapturedFrame(0)
  } else {
    slider.min = String(clip.punchOffsetMs)
    slider.max = String(Math.max(durationMs, clip.punchOffsetMs + 1))
    applySurface()
    scoredView()
  }

  video.addEventListener('loadedmetadata', () => {
    if (resultPlayback({ watching: false, frameCount: reviewFrames.length }).canStepFrames) return
    durationMs = Number.isFinite(video.duration) ? Math.round(video.duration * 1000) : 0
    slider.min = String(clip.punchOffsetMs)
    slider.max = String(Math.max(durationMs, clip.punchOffsetMs + 1))
    seekClear(clip.punchOffsetMs)
  })
  video.addEventListener('timeupdate', () => {
    if (!watching) return
    glove.hidden = !punchCueVisible(video.currentTime * 1_000_000, clip.punchOffsetMs * 1_000)
  })
  video.addEventListener('ended', () => {
    if (!watching) return
    if (resultPlayback({ watching: false, frameCount: reviewFrames.length }).canStepFrames) {
      showCapturedFrame(frameIndex)
    } else {
      watching = false
      applySurface()
    }
  })
  slider.addEventListener('input', () => {
    if (resultPlayback({ watching: false, frameCount: reviewFrames.length }).canStepFrames) {
      showCapturedFrame(Number(slider.value))
    } else {
      seekClear(Number(slider.value))
    }
  })
  prev.addEventListener('click', () => {
    if (resultPlayback({ watching: false, frameCount: reviewFrames.length }).canStepFrames) {
      showCapturedFrame(stepIndex(frameIndex, reviewFrames.length, -1))
    } else {
      seekClear(stepFrame(clearMs, clip.punchOffsetMs, Number(slider.max), clip.captureFps || 30, -1))
    }
  })
  next.addEventListener('click', () => {
    if (resultPlayback({ watching: false, frameCount: reviewFrames.length }).canStepFrames) {
      showCapturedFrame(stepIndex(frameIndex, reviewFrames.length, 1))
    } else {
      seekClear(stepFrame(clearMs, clip.punchOffsetMs, Number(slider.max), clip.captureFps || 30, 1))
    }
  })
  watch.addEventListener('click', watchClip)
  again.addEventListener('click', showSetup)
}

showSetup()
applyAppDownloadLinks()
