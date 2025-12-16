import type { Exporter, BatchPayload, ExportResult } from "../types"

export class ClipboardExporter implements Exporter {
  name = "clipboard"

  async export(payload: BatchPayload): Promise<ExportResult> {
    try {
      const json = JSON.stringify(payload, null, 2)
      await navigator.clipboard.writeText(json)
      return {
        success: true,
        message: `Copied ${payload.count} products to clipboard`,
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error"
      return {
        success: false,
        message: `Clipboard failed: ${message}`,
      }
    }
  }
}
