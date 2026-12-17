export const DEFAULT_MAX_WIDTH = 480
export const DEFAULT_MAX_FRAMES = 160

export function scaledFrameSize(width, height, maxWidth = DEFAULT_MAX_WIDTH) {
  if (width <= 0 || height <= 0) return { width: 0, height: 0 }
  if (width <= maxWidth) return { width, height }
  const scale = maxWidth / width
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

export function frameOffsetMs(capturedAt, startedAt) {
  return Math.max(0, Math.floor(capturedAt - startedAt))
}

export function withOffsets(frames, startedAt) {
  return (frames || []).map((frame) => ({
    ...frame,
    offsetMs: frame.offsetMs ?? frameOffsetMs(frame.capturedAt, startedAt),
  }))
}

export function steppingFrames(frames, punchOffsetMs) {
  const list = frames || []
  const fromPunch = list.filter((frame) => frame.offsetMs >= punchOffsetMs)
  return fromPunch.length ? fromPunch : list
}

export function stepIndex(index, count, delta) {
  if (count <= 0) return 0
  return Math.min(count - 1, Math.max(0, index + delta))
}

export function resultPlayback({ watching, frameCount }) {
  const canStepFrames = frameCount > 1
  if (watching) {
    return { surface: 'video', canStepFrames }
  }
  return {
    surface: canStepFrames ? 'canvas' : 'video',
    canStepFrames,
  }
}

export function snapshotVideoFrame(source, maxWidth = DEFAULT_MAX_WIDTH, {
  OffscreenCanvasImpl = typeof OffscreenCanvas === 'function' ? OffscreenCanvas : undefined,
  documentImpl = globalThis.document,
} = {}) {
  const width = source?.videoWidth || source?.width || 0
  const height = source?.videoHeight || source?.height || 0
  const size = scaledFrameSize(width, height, maxWidth)
  if (!size.width) return null
  try {
    if (typeof OffscreenCanvasImpl === 'function') {
      const canvas = new OffscreenCanvasImpl(size.width, size.height)
      const ctx = canvas.getContext('2d')
      ctx.drawImage(source, 0, 0, size.width, size.height)
      if (typeof canvas.transferToImageBitmap === 'function') {
        return canvas.transferToImageBitmap()
      }
      return canvas
    }
    if (!documentImpl?.createElement) return null
    const canvas = documentImpl.createElement('canvas')
    canvas.width = size.width
    canvas.height = size.height
    canvas.getContext('2d').drawImage(source, 0, 0, size.width, size.height)
    return canvas
  } catch {
    return null
  }
}

export function releaseFrames(frames) {
  for (const frame of frames || []) {
    const image = frame?.image
    if (image && typeof image.close === 'function') image.close()
  }
}

export function createLiveFrameBuffer({
  source,
  now = () => performance.now(),
  requestFrame = (cb) => requestAnimationFrame(cb),
  cancelFrame = (id) => cancelAnimationFrame(id),
  snapshot,
  maxWidth = DEFAULT_MAX_WIDTH,
  maxFrames = DEFAULT_MAX_FRAMES,
  minIntervalMs = 33,
} = {}) {
  let frames = []
  let running = false
  let handle = 0
  let lastCaptureAt = Number.NEGATIVE_INFINITY
  const takeSnapshot = snapshot || ((src) => snapshotVideoFrame(src, maxWidth))

  function tick() {
    if (!running) return
    const t = now()
    if (t - lastCaptureAt >= minIntervalMs) {
      const image = takeSnapshot(source)
      if (image) {
        if (frames.length >= maxFrames) {
          const dropped = frames.shift()
          dropped?.image?.close?.()
        }
        frames.push({ capturedAt: t, image })
        lastCaptureAt = t
      }
    }
    handle = requestFrame(tick)
  }

  return {
    start() {
      releaseFrames(frames)
      frames = []
      running = true
      lastCaptureAt = Number.NEGATIVE_INFINITY
      handle = requestFrame(tick)
    },
    stop() {
      running = false
      if (handle) cancelFrame(handle)
      handle = 0
      const captured = frames
      frames = []
      return captured
    },
  }
}
