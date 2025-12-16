import type { SiteConfig, UrlExtractor } from "./types"

export function discoverProducts(
  hostname: string,
  configs: Record<string, SiteConfig>,
): { products: Element[]; label: string } | null {
  const config = findConfigForHostname(hostname, configs)
  if (!config) return null

  const products = Array.from(document.querySelectorAll(config.selector))
  if (products.length === 0) return null

  const label = resolveLabel(config)

  console.log(`[Sophisticatedswan] Found ${products.length} products for ${label}`)
  return { products, label }
}

function findConfigForHostname(
  hostname: string,
  configs: Record<string, SiteConfig>,
): SiteConfig | null {
  for (const config of Object.values(configs)) {
    if (config.hostnames.includes(hostname)) {
      return config
    }
  }
  return null
}

function resolveLabel(config: SiteConfig): string {
  if (config.subStores && config.subStores.length > 0) {
    const currentPath = window.location.pathname
    for (const subStore of config.subStores) {
      if (currentPath.startsWith(subStore.pathPattern)) {
        return subStore.label
      }
    }
  }
  return config.label
}

export function extractProductData(
  product: Element,
  index: number,
  extractor: UrlExtractor,
): { html: string; productUrl: string | null; parentPageUrl: string; capturedAt: string } {
  return {
    html: product.outerHTML,
    productUrl: extractor(product),
    parentPageUrl: window.location.href,
    capturedAt: new Date().toISOString(),
  }
}
