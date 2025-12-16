import type { Exporter, BatchPayload, ExportResult } from "../types"
import { getSettings } from "../settings"

export class HttpExporter implements Exporter {
  name = "http"

  async export(payload: BatchPayload): Promise<ExportResult> {
    const settings = await getSettings()

    if (!settings.httpEnabled) {
      return {
        success: false,
        message: "HTTP export is disabled in settings",
      }
    }

    try {
      const response = await fetch(settings.endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      return {
        success: true,
        message: `Posted ${payload.count} products to ${settings.endpoint}`,
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unknown error"
      return {
        success: false,
        message: `HTTP POST failed: ${message}`,
      }
    }
  }
}
