import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

const root = process.cwd()

describe('removed HTML apps stay unpublished', () => {
  it('does not ship Les Agrognomes, Électron, or La Note voyageuse files', () => {
    for (const appPath of ['Agrognomes', 'Electron', 'LaNoteVoyageuse', 'Music']) {
      expect(existsSync(join(root, 'public', appPath))).toBe(false)
      expect(existsSync(join(root, 'public', appPath, 'index.html'))).toBe(false)
    }
    for (const slug of ['agrognomes', 'electron', 'la-note-voyageuse', 'music']) {
      expect(existsSync(join(root, 'apps', `${slug}.json`))).toBe(false)
      expect(existsSync(join(root, 'public', 'media', slug))).toBe(false)
    }
  })
})
