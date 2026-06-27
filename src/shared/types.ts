export interface SubStoreConfig {
  pathPattern: string
  label: string
}

export interface SiteConfig {
  hostnames: string[]
  selector: string
  label: string
  dismissibleMessages?: DismissibleMessage[]
  subStores?: SubStoreConfig[]
}

export interface DismissibleMessage {
  name: string
  selector: string
}

export interface ProductPayload {
  html: string
  productUrl: string | null
  index: number
  hash: string
}

export interface BatchPayload {
  products: ProductPayload[]
  parentPageUrl: string
  site: string
  count: number
  exportedAt: string
}

export type UrlExtractor = (card: Element) => string | null

export interface DisplayConfig {
  cursorColor: string
  selectedColor: string
  rangePreviewColor: string
}

export const DEFAULT_DISPLAY_CONFIG: DisplayConfig = {
  cursorColor: "rgba(0, 102, 204, 0.3)",
  selectedColor: "rgba(0, 180, 0, 0.3)",
  rangePreviewColor: "rgba(0, 180, 0, 0.15)",
}

export interface Exporter {
  name: string
  export(payload: BatchPayload): Promise<ExportResult>
}

export interface ExportResult {
  success: boolean
  message: string
}

export interface Settings {
  endpoint: string
  httpEnabled: boolean
  clipboardEnabled: boolean
}

export const DEFAULT_SETTINGS: Settings = {
  endpoint: "http://127.0.0.1:58850/products",
  httpEnabled: false,
  clipboardEnabled: true,
}
