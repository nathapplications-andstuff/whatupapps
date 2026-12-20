import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { describe, it, expect, beforeAll } from 'vitest'

const root = process.cwd()
const sharedScript = join(root, 'public', 'shared', 'store-back.js')

const hostedEntries: { path: string; scriptSrc: string }[] = [
  { path: join('public', 'BouncyRail', 'index.html'), scriptSrc: '../shared/store-back.js' },
  { path: join('public', 'WoodenParkScan', 'index.html'), scriptSrc: '../shared/store-back.js' },
  { path: join('public', 'PhingPhong', 'index.html'), scriptSrc: '../shared/store-back.js' },
  { path: join('public', 'Snake3D', 'index.html'), scriptSrc: '../shared/store-back.js' },
  { path: join('public', 'Agrognomes', 'index.html'), scriptSrc: '../shared/store-back.js' },
  { path: join('public', 'Electron', 'index.html'), scriptSrc: '../shared/store-back.js' },
  { path: join('public', 'LaNoteVoyageuse', 'index.html'), scriptSrc: '../shared/store-back.js' },
  { path: join('public', 'SlipThisPunch', 'index.html'), scriptSrc: '../shared/store-back.js' },
  {
    path: join('public', 'SlipThisPunch', 'app', 'index.html'),
    scriptSrc: '../../shared/store-back.js',
  },
]

type StoreBackApi = {
  storeHomeHref: (loc?: { hostname?: string; pathname?: string }) => string
  STORE_CANONICAL: string
}

describe('WhatUpApps store Back control', () => {
  let api: StoreBackApi

  beforeAll(async () => {
    expect(existsSync(sharedScript)).toBe(true)
    // Node load of the IIFE; hooks attach to globalThis.
    await import(pathToFileURL(sharedScript).href)
    api = (globalThis as unknown as { WhatUpAppsStoreBack: StoreBackApi }).WhatUpAppsStoreBack
    expect(api).toBeTruthy()
  })

  it('ships shared store-back.js under public/shared/', () => {
    const src = readFileSync(sharedScript, 'utf8')
    expect(src).toContain('whatupapps-store-back')
    expect(src).toContain('https://whatupapps.com/')
    expect(src).toContain('← Store')
  })

  it('includes the shared script on every hosted app entry HTML', () => {
    for (const entry of hostedEntries) {
      const html = readFileSync(join(root, entry.path), 'utf8')
      expect(html, entry.path).toContain(`src="${entry.scriptSrc}"`)
      expect(html, entry.path).toMatch(/store-back\.js/)
    }
  })

  it('resolves store home for custom domain, github.io, and localhost', () => {
    expect(api.storeHomeHref({ hostname: 'whatupapps.com', pathname: '/Snake3D/' })).toBe('/')
    expect(api.storeHomeHref({ hostname: 'www.whatupapps.com', pathname: '/BouncyRail/' })).toBe(
      '/',
    )
    expect(
      api.storeHomeHref({
        hostname: 'nathapplications-andstuff.github.io',
        pathname: '/whatupapps/PhingPhong/',
      }),
    ).toBe('/whatupapps/')
    expect(api.storeHomeHref({ hostname: 'localhost', pathname: '/WoodenParkScan/' })).toBe('/')
    expect(api.storeHomeHref({ hostname: 'example.com', pathname: '/x/' })).toBe(
      api.STORE_CANONICAL,
    )
  })
})
