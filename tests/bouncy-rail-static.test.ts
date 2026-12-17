import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it, expect } from 'vitest'

const root = process.cwd()
const siteRoot = join(root, 'public', 'BouncyRail')

describe('Bouncy Rail static publish', () => {
  it('ships index.html under public/BouncyRail for Pages path /BouncyRail/', () => {
    const indexPath = join(siteRoot, 'index.html')
    expect(existsSync(indexPath)).toBe(true)
    const html = readFileSync(indexPath, 'utf8')
    expect(html).toContain('<title>Bouncy Rail</title>')
    expect(html).toContain('href="nav.css"')
    expect(html).toContain('src="home.js"')
    expect(html).toContain('href="flex/flex-rail-studio.html"')
  })

  it('keeps relative asset links (no absolute site-root prefixes)', () => {
    const html = readFileSync(join(siteRoot, 'index.html'), 'utf8')
    expect(html).not.toMatch(/href=["']\/(?!\/)/)
    expect(html).not.toMatch(/src=["']\/(?!\/)/)
  })

  it('includes core client scripts next to index.html', () => {
    for (const file of [
      'nav.js',
      'nav.css',
      'qr.js',
      'qrcode-lib.js',
      'home.js',
      'rails.js',
      'prices.js',
      'rider.js',
      'gif.js',
      'auth.js',
      'share.js',
      'orders.js',
    ]) {
      expect(existsSync(join(siteRoot, file))).toBe(true)
    }
  })

  it('ships a QR button in the shared site nav for mobile open', () => {
    const nav = readFileSync(join(siteRoot, 'nav.js'), 'utf8')
    const css = readFileSync(join(siteRoot, 'nav.css'), 'utf8')
    const qr = readFileSync(join(siteRoot, 'qr.js'), 'utf8')
    expect(nav).toContain('className = "site-qr"')
    expect(nav).toContain('qrcode-lib.js')
    expect(css).toContain('.site-qr-dialog')
    expect(qr).toContain('https://whatupapps.com/BouncyRail/')
  })

  it('catalog play URL still points at /BouncyRail', () => {
    const listing = JSON.parse(
      readFileSync(join(root, 'apps', 'bouncy-rail.json'), 'utf8'),
    ) as { urls: { play: string } }
    expect(listing.urls.play).toMatch(/BouncyRail/)
  })

  it('exposes brand favicon/logo assets on the published site', () => {
    expect(existsSync(join(siteRoot, 'favicon.svg'))).toBe(true)
    expect(existsSync(join(siteRoot, 'logo.png'))).toBe(true)
    const html = readFileSync(join(siteRoot, 'index.html'), 'utf8')
    expect(html).toContain('href="favicon.svg"')
  })
})
