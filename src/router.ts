export type Route =
  | { name: 'home' }
  | { name: 'app'; slug: string }
  | { name: 'not-found' }

export function parseRoute(pathname: string): Route {
  const path = pathname.replace(/\/+$/, '') || '/'

  if (path === '/' || path === '') {
    return { name: 'home' }
  }

  const appMatch = path.match(/^\/apps\/([^/]+)$/)
  if (appMatch) {
    return { name: 'app', slug: decodeURIComponent(appMatch[1]) }
  }

  return { name: 'not-found' }
}

export function appPath(slug: string): string {
  return `/apps/${encodeURIComponent(slug)}`
}

export function navigate(path: string): void {
  if (window.location.pathname === path) return
  window.history.pushState({}, '', path)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
