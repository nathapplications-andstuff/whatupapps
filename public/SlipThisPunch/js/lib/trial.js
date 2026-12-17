export async function runTrial({
  timing,
  sleep,
  now,
  nextFrame = async () => {},
  startRecording,
  stopRecording,
  onPhase,
}) {
  onPhase('ARMING')
  const extra = timing.extraDelayMs()
  const started = await startRecording()
  if (!started) throw new Error('Could not start recording')
  await sleep(timing.preRollMs)
  await sleep(extra)
  onPhase('PUNCH')
  await nextFrame()
  const punchAt = now()
  await sleep(timing.postPunchMs)
  onPhase('FINISHING')
  const clip = await stopRecording()
  if (!clip) throw new Error('Recording failed')
  const punchOffsetMs = Math.max(0, Math.floor(punchAt - clip.startedAt))
  return { ...clip, punchOffsetMs, extraDelayMs: extra }
}
