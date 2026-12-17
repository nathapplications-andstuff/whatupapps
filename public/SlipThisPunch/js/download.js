export const APP_DOWNLOAD_URL =
  'https://github.com/nathapplications-andstuff/slip-this-punch/releases/latest/download/SlipThisPunch.apk'
export const APP_DOWNLOAD_FILENAME = 'SlipThisPunch.apk'

export function applyAppDownloadLinks(root = document) {
  for (const a of root.querySelectorAll('[data-app-download]')) {
    a.setAttribute('href', APP_DOWNLOAD_URL)
    a.setAttribute('download', APP_DOWNLOAD_FILENAME)
  }
}

export function bindDownloadClickTracking(root, onClick) {
  if (typeof onClick !== 'function') return 0
  const nodes = root.querySelectorAll('[data-app-download]')
  for (const a of nodes) {
    a.addEventListener('click', () => { onClick() })
  }
  return nodes.length
}
