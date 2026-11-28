/** Resolve a product image URL; local generated images get the deployment base path. */
export function productImageSrc(url: string): string {
  if (url.startsWith('/')) return `${process.env.NEXT_PUBLIC_BASE_PATH || ''}${url}`
  return url
}

/** Local SVGs are served by our own route and must bypass the image optimizer. */
export function isLocalSvg(url: string): boolean {
  return url.startsWith('/product-images/') || url.endsWith('.svg')
}
