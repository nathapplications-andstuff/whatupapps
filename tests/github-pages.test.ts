import { readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it, expect } from 'vitest'

const root = process.cwd()

describe('GitHub Pages hosting', () => {
  it('ships CNAME for whatupapps.com', () => {
    const cnamePath = join(root, 'public', 'CNAME')
    expect(existsSync(cnamePath)).toBe(true)
    const cname = readFileSync(cnamePath, 'utf8').trim()
    expect(cname).toBe('whatupapps.com')
  })

  it('build script copies SPA fallback for client routes', () => {
    const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8')) as {
      scripts: { build: string }
    }
    expect(pkg.scripts.build).toContain('copy-spa-fallback.mjs')
  })

  it('has a Pages deploy workflow on push to main/master', () => {
    const workflow = readFileSync(
      join(root, '.github', 'workflows', 'deploy-pages.yml'),
      'utf8',
    )
    expect(workflow).toMatch(/branches:\s*\[master,\s*main\]/)
    expect(workflow).toContain('npm ci')
    expect(workflow).toContain('npm run build')
    expect(workflow).toContain('actions/deploy-pages')
    expect(workflow).toContain('path: dist')
  })

  it('uses a relative Vite base for project Pages and custom domain', () => {
    const vite = readFileSync(join(root, 'vite.config.ts'), 'utf8')
    expect(vite).toMatch(/base:\s*['"]\.\/['"]/)
  })
})
