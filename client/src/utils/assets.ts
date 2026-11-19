export function badgeSrc(iconUrl: string | null): string | null {
  if (!iconUrl || !/^badges\/[\w .-]+\.png$/.test(iconUrl)) return null
  return `/${encodeURI(iconUrl)}`
}

export function identitySrc(identity: string): string {
  return `/badges/${encodeURIComponent(identity)}.png`
}