export const GUEST_CLIP_MESSAGE = 'Guest play cannot download the clip. Get the app to save and post.'

export function guestResultActions() {
  return {
    watch: true,
    again: true,
    save5s: false,
    saveFull: false,
    post: false,
    downloadClip: false,
    downloadAppToSave: true,
  }
}

export function canDownloadClip({ guest = true } = {}) {
  return guest !== true
}

export function clipExportOffered(actions) {
  return Boolean(actions.downloadClip || actions.save5s || actions.saveFull || actions.post)
}

export function downloadGuestClip() {
  throw new Error(GUEST_CLIP_MESSAGE)
}

export function applyGuestVideoRestrictions(video) {
  video.controls = false
  video.controlsList = 'nodownload noremoteplayback noplaybackrate'
  video.disablePictureInPicture = true
  if (typeof video.setAttribute === 'function') {
    video.setAttribute('controlsList', 'nodownload noremoteplayback noplaybackrate')
    video.setAttribute('disablepictureinpicture', '')
    video.setAttribute('playsinline', '')
    video.setAttribute('webkit-playsinline', '')
  }
  const block = (event) => {
    if (event && typeof event.preventDefault === 'function') event.preventDefault()
    return false
  }
  if (typeof video.addEventListener === 'function') {
    video.addEventListener('contextmenu', block)
    video.addEventListener('dragstart', block)
  }
  return video
}

export function isClipDownloadAttempt(href = '', downloadAttr = '') {
  const text = `${href} ${downloadAttr}`.toLowerCase()
  return /\.(mp4|webm|mov|m4v)(?:\?|\s|$)/.test(text) || text.includes('slip-this')
}
