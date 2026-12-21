import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()

const apps = [
  {
    path: 'Electron',
    slug: 'electron',
    title: 'Électron · Cyberdéfense',
    marker: 'ÉLECTRON',
    carouselOrder: 7,
    play: /Electron/,
  },
  {
    path: 'LaNoteVoyageuse',
    slug: 'la-note-voyageuse',
    title: 'La Note voyageuse',
    marker: 'LA NOTE VOYAGEUSE',
    carouselOrder: 8,
    play: /LaNoteVoyageuse/,
  },
] as const

describe('Electron and La Note voyageuse static publish', () => {
  it('does not ship Les Agrognomes static files or catalog entry', () => {
    expect(existsSync(join(root, 'public', 'Agrognomes'))).toBe(false)
    expect(existsSync(join(root, 'public', 'Agrognomes', 'index.html'))).toBe(false)
    expect(existsSync(join(root, 'apps', 'agrognomes.json'))).toBe(false)
    expect(existsSync(join(root, 'public', 'media', 'agrognomes'))).toBe(false)
  })

  for (const app of apps) {
    it(`ships public/${app.path}/index.html with the real title and Store Back`, () => {
      const indexPath = join(root, 'public', app.path, 'index.html')
      expect(existsSync(indexPath)).toBe(true)
      const html = readFileSync(indexPath, 'utf8')
      expect(html).toContain(`<title>${app.title}</title>`)
      expect(html).toContain(app.marker)
      expect(html).toContain('src="../shared/store-back.js"')
      expect(html).toContain('fonts.googleapis.com')
    })

    it(`lists ${app.title} as a featured live catalog app`, () => {
      const listing = JSON.parse(
        readFileSync(join(root, 'apps', `${app.slug}.json`), 'utf8'),
      ) as {
        title: string
        status: string
        featured: boolean
        carouselOrder: number
        urls: { play: string }
        media: { capsule: string; hero: string; logo?: string; screenshots: string[] }
      }
      expect(listing.title).toBe(app.title)
      expect(listing.status).toBe('live')
      expect(listing.featured).toBe(true)
      expect(listing.carouselOrder).toBe(app.carouselOrder)
      expect(listing.urls.play).toMatch(app.play)
      expect(listing.media.capsule).toBe(`/media/${app.slug}/capsule.png`)
      expect(listing.media.hero).toBe(`/media/${app.slug}/hero.png`)
      expect(listing.media.logo).toBe(`/media/${app.slug}/logo.svg`)
      expect(listing.media.screenshots).toEqual([
        `/media/${app.slug}/shot-1.png`,
        `/media/${app.slug}/shot-2.png`,
      ])
    })
  }

  it('does not publish a /Music/ path for La Note voyageuse', () => {
    expect(existsSync(join(root, 'public', 'Music'))).toBe(false)
    expect(existsSync(join(root, 'apps', 'music.json'))).toBe(false)
  })
})
