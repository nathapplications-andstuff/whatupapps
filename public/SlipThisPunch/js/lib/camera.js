const MIME_TYPES = [
  'video/webm;codecs=vp9',
  'video/webm;codecs=vp8',
  'video/webm',
  'video/mp4',
]

export function pickMimeType(isTypeSupported) {
  if (typeof isTypeSupported !== 'function') return ''
  return MIME_TYPES.find((type) => isTypeSupported(type)) || ''
}

export function trackFps(stream, fallback = 30) {
  const fps = stream?.getVideoTracks?.()[0]?.getSettings?.().frameRate
  return Number.isFinite(fps) && fps > 0 ? Math.round(fps) : fallback
}

export function createClipRecorder(stream, { MediaRecorderImpl = globalThis.MediaRecorder, now = () => performance.now() } = {}) {
  if (typeof MediaRecorderImpl !== 'function') {
    throw new Error('Recording is not supported in this browser')
  }
  const mimeType = pickMimeType(MediaRecorderImpl.isTypeSupported?.bind(MediaRecorderImpl))
  let recorder
  let chunks
  let startedAt = 0
  return {
    async start() {
      chunks = []
      startedAt = 0
      recorder = mimeType
        ? new MediaRecorderImpl(stream, { mimeType })
        : new MediaRecorderImpl(stream)
      recorder.ondataavailable = (event) => {
        if (event.data && event.data.size) chunks.push(event.data)
      }
      await new Promise((resolve, reject) => {
        let settled = false
        const finish = (fn, value) => {
          if (settled) return
          settled = true
          clearTimeout(timer)
          fn(value)
        }
        const timer = setTimeout(() => {
          if (!startedAt) startedAt = now()
          finish(resolve)
        }, 1500)
        recorder.onerror = () => finish(reject, new Error('Could not start recording'))
        recorder.onstart = () => {
          startedAt = now()
          finish(resolve)
        }
        try {
          recorder.start(100)
        } catch (error) {
          finish(reject, error)
        }
      })
      return true
    },
    async stop() {
      if (!recorder) return null
      const blob = await new Promise((resolve) => {
        recorder.onstop = () => {
          resolve(new Blob(chunks, { type: recorder.mimeType || mimeType || 'video/webm' }))
        }
        recorder.stop()
      })
      return {
        blob,
        startedAt,
        captureFps: trackFps(stream),
      }
    },
  }
}
