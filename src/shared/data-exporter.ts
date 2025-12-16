import type { ProductPayload, UrlExtractor } from "./types"
import { buildProductPayload } from "./payload-builder"

export class DataExporter {
  constructor(
    private products: Element[],
    private selectedIndices: Set<number>,
    private extractor: UrlExtractor,
  ) {}

  async getSelectedProducts(): Promise<ProductPayload[]> {
    const indices = Array.from(this.selectedIndices).sort((a, b) => a - b)
    return Promise.all(
      indices.map((index) => buildProductPayload(this.products[index], index, this.extractor)),
    )
  }

  getSelectedCount(): number {
    return this.selectedIndices.size
  }

  getSelectedIndices(): number[] {
    return Array.from(this.selectedIndices).sort((a, b) => a - b)
  }

  async exportJSON(): Promise<string> {
    const products = await this.getSelectedProducts()
    return JSON.stringify(products, null, 2)
  }
}
