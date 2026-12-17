import './style.css'
import {
  findAppBySlug,
  loadCatalog,
} from './catalog/loadCatalog.ts'
import { bindCarousel } from './carousel/bindCarousel.ts'
import { navigate, parseRoute } from './router.ts'
import { renderAppDetail, renderNotFound } from './render/detail.ts'
import { renderHome } from './render/home.ts'
import { renderShell } from './render/shell.ts'

const apps = loadCatalog()
const root = document.querySelector<HTMLDivElement>('#app')

if (!root) {
  throw new Error('Missing #app mount point')
}

let unbindCarousel: (() => void) | undefined

function mount(): void {
  unbindCarousel?.()
  unbindCarousel = undefined

  const route = parseRoute(window.location.pathname)
  let content: string

  if (route.name === 'home') {
    content = renderHome(apps)
  } else if (route.name === 'app') {
    const app = findAppBySlug(apps, route.slug)
    content = app ? renderAppDetail(app) : renderNotFound()
  } else {
    content = renderNotFound()
  }

  root!.innerHTML = renderShell(content)

  const carousel = root!.querySelector<HTMLElement>('[data-carousel]')
  if (carousel) {
    unbindCarousel = bindCarousel(carousel)
  }

  document.title =
    route.name === 'app'
      ? `${findAppBySlug(apps, route.slug)?.title ?? 'Not found'} · WhatUpApps`
      : 'WhatUpApps'
}

root.addEventListener('click', (event) => {
  const target = event.target as HTMLElement | null
  const link = target?.closest<HTMLAnchorElement>('a[data-nav]')
  if (!link) return
  const path = link.getAttribute('data-nav')
  if (!path) return
  event.preventDefault()
  navigate(path)
})

window.addEventListener('popstate', mount)
mount()
