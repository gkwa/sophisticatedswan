import type { Exporter, BatchPayload, ExportResult } from "./types"
import { ClipboardExporter } from "./exporters/clipboard-exporter"
import { HttpExporter } from "./exporters/http-exporter"
import { ConsoleExporter } from "./exporters/console-exporter"
import { showNotification } from "./notification"
import { getSettings } from "./settings"

export class ExportManager {
  private exportMode = false
  private exportModeTimeout: number | null = null
  private exporters: Exporter[] = []

  constructor() {
    this.exporters = [new ClipboardExporter(), new HttpExporter(), new ConsoleExporter()]
  }

  isExportMode(): boolean {
    return this.exportMode
  }

  enterExportMode(): void {
    this.exportMode = true
    console.log("[Sophisticatedswan] Export mode - press 'e' again to confirm, Escape to cancel")

    // Auto-cancel after 2 seconds
    this.exportModeTimeout = window.setTimeout(() => {
      this.cancelExportMode()
      console.log("[Sophisticatedswan] Export mode timed out")
    }, 2000)
  }

  cancelExportMode(): void {
    this.exportMode = false
    if (this.exportModeTimeout) {
      clearTimeout(this.exportModeTimeout)
      this.exportModeTimeout = null
    }
  }

  async executeExport(payload: BatchPayload): Promise<boolean> {
    this.cancelExportMode()

    if (payload.count === 0) {
      showNotification("No products selected", { type: "error", duration: 2000 })
      return false
    }

    const settings = await getSettings()
    const results: ExportResult[] = []

    // Check that at least one export method is enabled
    if (!settings.clipboardEnabled && !settings.httpEnabled) {
      showNotification("No export methods enabled - check settings", {
        type: "error",
        duration: 3000,
      })
      return false
    }

    // Export to clipboard if enabled
    if (settings.clipboardEnabled) {
      const clipboardExporter = this.exporters.find((e) => e.name === "clipboard")!
      results.push(await clipboardExporter.export(payload))
    }

    // Export to HTTP if enabled
    if (settings.httpEnabled) {
      const httpExporter = this.exporters.find((e) => e.name === "http")!
      results.push(await httpExporter.export(payload))
    }

    // Log to console (always)
    const consoleExporter = this.exporters.find((e) => e.name === "console")!
    await consoleExporter.export(payload)

    // Show notification for primary result
    // Prefer HTTP result if enabled, otherwise clipboard
    const primaryResult = settings.httpEnabled
      ? results.find((r) => r.message.includes("POST")) || results[0]
      : results[0]

    showNotification(primaryResult.message, {
      type: primaryResult.success ? "success" : "error",
      duration: 3000,
    })

    // Return overall success - all attempted exports must succeed
    return results.every((r) => r.success)
  }
}
