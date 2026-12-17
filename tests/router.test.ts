import { describe, expect, it } from 'vitest'
import { appPath, parseRoute } from '../src/router.ts'

describe('router', () => {
  it('parses home and app detail routes', () => {
    expect(parseRoute('/')).toEqual({ name: 'home' })
    expect(parseRoute('/apps/bouncy-rail')).toEqual({
      name: 'app',
      slug: 'bouncy-rail',
    })
    expect(parseRoute('/apps/hello%20world')).toEqual({
      name: 'app',
      slug: 'hello world',
    })
  })

  it('returns not-found for unknown paths', () => {
    expect(parseRoute('/nope')).toEqual({ name: 'not-found' })
    expect(parseRoute('/apps/a/b')).toEqual({ name: 'not-found' })
  })

  it('builds app paths', () => {
    expect(appPath('bouncy-rail')).toBe('/apps/bouncy-rail')
  })
})
