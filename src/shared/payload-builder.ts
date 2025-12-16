import type { ProductPayload, BatchPayload, UrlExtractor } from "./types"
import { hashPayload } from "./hash"

function toBase64(str: string): string {
  const bytes = new TextEncoder().encode(str)
  const binString = Array.from(bytes, (byte) => String.fromCodePoint(byte)).join("")
  return btoa(binString)
}

export async function buildProductPayload(
  product: Element,
  index: number,
  extractor: UrlExtractor,
): Promise<ProductPayload> {
  const html = product.outerHTML
  const productUrl = extractor(product)
  const hash = await hashPayload(productUrl, html)

  return {
    html: toBase64(html),
    productUrl,
    index,
    hash,
  }
}

export async function buildBatchPayload(
  products: Element[],
  selectedIndices: number[],
  extractor: UrlExtractor,
  siteLabel: string,
): Promise<BatchPayload> {
  const productPayloads = await Promise.all(
    selectedIndices.map((index) => buildProductPayload(products[index], index, extractor)),
  )

  return {
    products: productPayloads,
    parentPageUrl: window.location.href,
    site: siteLabel,
    count: productPayloads.length,
    exportedAt: new Date().toISOString(),
  }
}
