export const CONTACT_EMAIL = 'natenate@slipthispunch.com'
export const CONTACT_MAILTO = `mailto:${CONTACT_EMAIL}`

export function applyContactLinks(root = document) {
  for (const a of root.querySelectorAll('[data-contact]')) {
    a.setAttribute('href', CONTACT_MAILTO)
    if (!String(a.textContent || '').trim()) a.textContent = CONTACT_EMAIL
  }
}
