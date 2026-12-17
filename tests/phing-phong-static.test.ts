import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it, expect } from 'vitest'

const root = process.cwd()
const siteRoot = join(root, 'public', 'PhingPhong')

describe('PhingPhong static publish', () => {
  it('ships index.html under public/PhingPhong for Pages path /PhingPhong/', () => {
    const indexPath = join(siteRoot, 'index.html')
    expect(existsSync(indexPath)).toBe(true)
    const html = readFileSync(indexPath, 'utf8')
    expect(html).toContain('<title>PhingPhong</title>')
    expect(html).toContain('peerjs@1.5.2')
    expect(html).toContain('Host Game')
    expect(html).toContain('game-rules.js')
  })

  it('ships game-rules.js, howto, and i18n message files', () => {
    expect(existsSync(join(siteRoot, 'game-rules.js'))).toBe(true)
    expect(existsSync(join(siteRoot, 'howto.html'))).toBe(true)
    for (const lang of ['en', 'fr', 'es']) {
      const path = join(siteRoot, 'messages', `${lang}.json`)
      expect(existsSync(path)).toBe(true)
      const messages = JSON.parse(readFileSync(path, 'utf8')) as Record<string, string>
      expect(messages.title).toBe('PhingPhong')
      expect(messages.host).toBeTruthy()
    }
    const rules = readFileSync(join(siteRoot, 'game-rules.js'), 'utf8')
    expect(rules).toContain('buildShareUrls')
    expect(rules).toContain('evaluateReturn')
    expect(rules).toContain('MY_SERVE')
  })

  it('catalog play URL points at /PhingPhong with featured carousel', () => {
    const listing = JSON.parse(
      readFileSync(join(root, 'apps', 'phing-phong.json'), 'utf8'),
    ) as {
      title: string
      featured: boolean
      carouselOrder: number
      urls: { play: string }
    }
    expect(listing.title).toBe('PhingPhong')
    expect(listing.featured).toBe(true)
    expect(listing.carouselOrder).toBe(4)
    expect(listing.urls.play).toMatch(/PhingPhong/)
  })
})
