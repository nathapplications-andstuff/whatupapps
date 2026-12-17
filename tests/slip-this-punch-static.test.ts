import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it, expect } from 'vitest'

const root = process.cwd()
const siteRoot = join(root, 'public', 'SlipThisPunch')

describe('Slip This Punch static publish', () => {
  it('ships landing page under public/SlipThisPunch for Pages path /SlipThisPunch/', () => {
    const indexPath = join(siteRoot, 'index.html')
    expect(existsSync(indexPath)).toBe(true)
    const html = readFileSync(indexPath, 'utf8')
    expect(html).toContain('<title>Slip This Punch</title>')
    expect(html).toContain('href="app/"')
    expect(html).toContain('src="js/landing.js"')
    expect(html).not.toMatch(/href=["']\/app/)
  })

  it('ships guest play under SlipThisPunch/app/ with relative assets', () => {
    const appPath = join(siteRoot, 'app', 'index.html')
    expect(existsSync(appPath)).toBe(true)
    const html = readFileSync(appPath, 'utf8')
    expect(html).toContain('src="../js/app.js')
    expect(html).toContain('href="../img/glove.png"')
    expect(html).not.toMatch(/href=["']\/img\//)
  })

  it('includes glove art and client modules', () => {
    for (const file of [
      'img/glove.png',
      'js/app.js',
      'js/landing.js',
      'js/download.js',
      'js/lib/glove.js',
      'js/lib/score.js',
      'manifest.webmanifest',
    ]) {
      expect(existsSync(join(siteRoot, file))).toBe(true)
    }
  })

  it('keeps guest home link relative to the SlipThisPunch landing', () => {
    const appJs = readFileSync(join(siteRoot, 'js', 'app.js'), 'utf8')
    expect(appJs).toContain("home.href = '../'")
    expect(appJs).toContain("loadImage('../img/glove.png')")
  })

  it('catalog play URL points at slipthispunch.com (not store subpath)', () => {
    const listing = JSON.parse(
      readFileSync(join(root, 'apps', 'slip-this-punch.json'), 'utf8'),
    ) as { urls: { play: string }; featured: boolean; carouselOrder: number }
    expect(listing.urls.play).toBe('https://slipthispunch.com/')
    expect(listing.urls.play).not.toMatch(/whatupapps\.com\/SlipThisPunch/)
    expect(listing.featured).toBe(true)
    expect(listing.carouselOrder).toBe(2)
  })
})
