import type { Exporter, BatchPayload, ExportResult } from "../types"

export class ConsoleExporter implements Exporter {
  name = "console"

  async export(payload: BatchPayload): Promise<ExportResult> {
    console.log(`[Sophisticatedswan] Exported ${payload.count} products:`, payload)
    return {
      success: true,
      message: `Logged ${payload.count} products to console`,
    }
  }
}
