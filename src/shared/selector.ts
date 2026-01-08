import type { SiteConfig, UrlExtractor, DisplayConfig } from "./types"
import { DEFAULT_DISPLAY_CONFIG } from "./types"
import { discoverProducts } from "./product-discovery"
import { CursorManager } from "./cursor-manager"
import { SelectionManager } from "./selection-manager"
import { RangeSelector } from "./range-selector"
import { DeselectHandler } from "./deselect-handler"
import { NavigationHandler } from "./navigation-handler"
import { ExportManager } from "./export-manager"
import { buildBatchPayload } from "./payload-builder"
import { showNotification } from "./notification"
import {
  injectStyles,
  updateVisuals,
  setRangeModeVisual,
  setDeselectModeVisual,
} from "./visual-feedback"

export class ProductSelector {
  private products: Element[] = []
  private cursorManager = new CursorManager()
  private selectionManager = new SelectionManager()
  private rangeSelector = new RangeSelector()
  private deselectHandler = new DeselectHandler()
  private navigationHandler: NavigationHandler | null = null
  private exportManager = new ExportManager()
  private extractor: UrlExtractor | null = null
  private config: DisplayConfig | null = null
  private initialized = false
  private hostname: string
  private siteConfigs: Record<string, SiteConfig>
  private selector: string = ""
  private siteLabel: string = ""

  constructor(
    hostname: string,
    siteConfigs: Record<string, SiteConfig>,
    extractors: Record<string, UrlExtractor>,
    config: DisplayConfig = DEFAULT_DISPLAY_CONFIG,
  ) {
    this.hostname = hostname
    this.siteConfigs = siteConfigs

    const discovery = discoverProducts(hostname, siteConfigs)
    if (!discovery) return

    if (discovery.products.length === 0) return

    const siteKey = this.findSiteKey(hostname, siteConfigs)
    if (!siteKey) return

    if (!extractors[siteKey]) return

    this.products = discovery.products
    this.extractor = extractors[siteKey]
    this.config = config
    this.siteLabel = discovery.label

    this.navigationHandler = new NavigationHandler(
      this.cursorManager,
      this.selectionManager,
      this.deselectHandler,
    )

    const siteConfig = Object.values(siteConfigs).find((c) => c.hostnames.includes(hostname))!
    this.selector = siteConfig.selector
    injectStyles(siteConfig.selector, this.config)
    this.attachKeyboardHandlers()
    this.exposeAPI()
    this.initialized = true
  }

  isInitialized(): boolean {
    return this.initialized
  }

  private findSiteKey(hostname: string, configs: Record<string, SiteConfig>): string | null {
    for (const [key, config] of Object.entries(configs)) {
      if (config.hostnames.includes(hostname)) return key
    }
    return null
  }

  private refreshProducts(): boolean {
    if (!this.selector) return false

    const newProducts = Array.from(document.querySelectorAll(this.selector))
    if (newProducts.length <= this.products.length) return false

    const added = newProducts.length - this.products.length
    this.products = newProducts
    console.log(
      `[Sophisticatedswan] Refreshed: found ${added} new products (total: ${newProducts.length})`,
    )
    return true
  }

  private attachKeyboardHandlers(): void {
    document.addEventListener("keydown", (e) => this.handleKeyPress(e))
  }

  private handleKeyPress(e: KeyboardEvent): void {
    if (!this.initialized) return
    if (this.shouldIgnoreEvent(e)) return

    const handled = this.tryHandleKey(e.key)
    if (handled) {
      e.preventDefault()
      e.stopPropagation()
    }
  }

  private shouldIgnoreEvent(e: KeyboardEvent): boolean {
    const target = e.target as HTMLElement
    if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) {
      return true
    }

    // Don't intercept keyboard shortcuts with modifier keys (Cmd+R, Ctrl+R, etc.)
    if (e.metaKey || e.ctrlKey || e.altKey) {
      return true
    }

    return false
  }

  private tryHandleKey(key: string): boolean {
    // Handle export mode
    if (this.exportManager.isExportMode()) {
      if (key === "e") {
        this.handleExport()
        return true
      }
      if (key === "Escape") {
        this.exportManager.cancelExportMode()
        console.log("[Sophisticatedswan] Export cancelled")
        return true
      }
      return false
    }

    if (!this.navigationHandler) return false

    if (["h", "j", "k", "l"].includes(key)) {
      return this.handleNavigation(key)
    }

    switch (key) {
      case " ":
        return this.handleSpace()
      case "v":
        return this.handleRangeMode()
      case "d":
        return this.handleDeselectMode()
      case "a":
        return this.handleSelectAll()
      case "u":
        return this.handleDeselectAll()
      case "i":
        return this.handleInvert()
      case "e":
        return this.handleExportMode()
      case "q":
        this.handleQuickExport()
        return true
      case "x":
        this.handleQuickExportAndClose()
        return true
      case "z":
        this.handleProcessAllTabs()
        return true
      case "Escape":
        return this.handleEscape()
      case "?":
        return this.handleHelp()
      case "r":
        return this.handleRefresh()
      default:
        return false
    }
  }

  private handleNavigation(key: string): boolean {
    if (!this.navigationHandler) return false

    const isNext = key === "j" || key === "l"
    const atEnd = this.cursorManager.getCursor() === this.products.length - 1

    if (isNext && atEnd) {
      this.refreshProducts()
    }

    this.navigationHandler.handleNavigation(key, this.products.length, () => this.updateState())
    return true
  }

  private handleSpace(): boolean {
    if (!this.cursorManager.hasCursor()) return false

    const cursor = this.cursorManager.getCursor()!

    if (this.deselectHandler.isActive()) {
      this.selectionManager.deselect(cursor)
    } else {
      this.selectionManager.toggle(cursor)
    }

    const atEnd = cursor === this.products.length - 1
    if (atEnd) {
      this.refreshProducts()
    }
    this.cursorManager.moveNext(this.products.length - 1)

    this.updateState()
    return true
  }

  private handleRangeMode(): boolean {
    if (!this.cursorManager.hasCursor()) return false

    if (this.rangeSelector.isActive()) {
      const cursor = this.cursorManager.getCursor()!
      const anchor = this.rangeSelector.getAnchor()!
      this.selectionManager.selectRange(anchor, cursor)
      this.rangeSelector.exit()
      this.deselectHandler.deactivate()
    } else {
      this.rangeSelector.enter(this.cursorManager.getCursor()!)
      this.deselectHandler.deactivate()
    }

    setRangeModeVisual(this.rangeSelector.isActive())
    this.updateState()
    return true
  }

  private handleDeselectMode(): boolean {
    if (!this.cursorManager.hasCursor()) return false

    this.deselectHandler.toggle()
    this.rangeSelector.exit()
    setRangeModeVisual(false)
    setDeselectModeVisual(this.deselectHandler.isActive())
    this.updateState()
    return true
  }

  private handleSelectAll(): boolean {
    this.refreshProducts()
    this.selectionManager.selectAll(this.products.length)
    this.updateState()
    return true
  }

  private handleDeselectAll(): boolean {
    this.selectionManager.deselectAll()
    this.updateState()
    return true
  }

  private handleInvert(): boolean {
    this.refreshProducts()
    this.selectionManager.invert(this.products.length)
    this.updateState()
    return true
  }

  private handleExportMode(): boolean {
    this.exportManager.enterExportMode()
    return true
  }

  private async handleQuickExport(): Promise<void> {
    // Select all products first
    this.refreshProducts()
    this.selectionManager.selectAll(this.products.length)
    this.updateState()

    // Then immediately export
    await this.handleExport()
  }

  private async handleQuickExportAndClose(): Promise<void> {
    const success = await this.performQuickExportAndClose()
    if (!success) {
      console.log("[Sophisticatedswan] Export failed, keeping tab open")
    }
  }

  // Public method for external callers (background script)
  async performQuickExportAndClose(): Promise<boolean> {
    // Select all products first
    this.refreshProducts()
    this.selectionManager.selectAll(this.products.length)
    this.updateState()

    // Export and check result
    const success = await this.handleExportWithResult()

    if (success) {
      console.log("[Sophisticatedswan] Export successful, closing tab...")
      // Small delay to let user see the success notification
      setTimeout(() => {
        this.closeCurrentTab()
      }, 500)
      return true
    }

    return false
  }

  private async handleProcessAllTabs(): Promise<void> {
    console.log("[Sophisticatedswan] Processing all registered tabs...")

    // First get the count of other tabs to process
    const tabsResponse = await chrome.runtime.sendMessage({ type: "getRegisteredTabs" })
    const otherTabCount = tabsResponse?.tabs?.length ?? 0

    // Total = other tabs + this tab
    const totalTabs = otherTabCount + 1

    showNotification(`Processing ${totalTabs} tabs...`, { type: "success", duration: 2000 })

    let successCount = 0
    let failCount = 0

    // Process other tabs first (if any)
    if (otherTabCount > 0) {
      const response = await chrome.runtime.sendMessage({ type: "processAllTabs" })

      if (response?.success) {
        const results = response.results as Array<{ tabId: number; success: boolean }>
        successCount = results.filter((r) => r.success).length
        failCount = results.filter((r) => !r.success).length
      } else {
        failCount = otherTabCount
      }
    }

    // Now process the current tab (where z was pressed)
    console.log("[Sophisticatedswan] Processing current tab...")
    const currentTabSuccess = await this.performQuickExportAndClose()

    if (currentTabSuccess) {
      successCount++
    } else {
      failCount++
      // Show final results since we're not closing
      if (failCount === 0) {
        showNotification(`✓ Processed ${successCount} tabs`, { type: "success", duration: 3000 })
      } else {
        showNotification(`Processed ${successCount} tabs, ${failCount} failed`, {
          type: "error",
          duration: 3000,
        })
      }
    }
    // If currentTabSuccess is true, the tab will close and we don't need to show notification
  }

  private async handleExport(): Promise<void> {
    await this.handleExportWithResult()
  }

  private async handleExportWithResult(): Promise<boolean> {
    if (!this.extractor) return false

    const selectedIndices = this.selectionManager.getSelected()
    const payload = await buildBatchPayload(
      this.products,
      selectedIndices,
      this.extractor,
      this.siteLabel,
    )

    return await this.exportManager.executeExport(payload)
  }

  private closeCurrentTab(): void {
    chrome.runtime.sendMessage({ type: "closeTab" })
  }

  private handleEscape(): boolean {
    const wasActive = this.rangeSelector.isActive() || this.deselectHandler.isActive()
    if (!wasActive) return false

    this.rangeSelector.exit()
    this.deselectHandler.deactivate()
    setRangeModeVisual(false)
    setDeselectModeVisual(false)
    this.updateState()
    return true
  }

  private handleRefresh(): boolean {
    const found = this.refreshProducts()
    if (!found) {
      console.log("[Sophisticatedswan] No new products found")
    }
    this.updateState()
    return true
  }

  private handleHelp(): boolean {
    console.log(this.getHelpText())
    return true
  }

  private updateState(): void {
    const rangePreview = this.rangeSelector.isActive()
      ? this.rangeSelector.getRange(this.cursorManager.getCursor()!)
      : null

    updateVisuals(
      this.products,
      this.cursorManager.getCursor(),
      new Set(this.selectionManager.getSelected()),
      rangePreview,
    )
  }

  private exposeAPI(): void {
    if (!this.extractor) return
    const extractor = this.extractor
    const siteLabel = this.siteLabel

    ;(window as any).getSelectedProducts = async () => {
      const selectedIndices = this.selectionManager.getSelected()
      return buildBatchPayload(this.products, selectedIndices, extractor, siteLabel)
    }
    ;(window as any).getSelectedCount = () => this.selectionManager.getCount()
    ;(window as any).getSelectedIndices = () => this.selectionManager.getSelected()
    ;(window as any).exportJSON = async () => {
      const selectedIndices = this.selectionManager.getSelected()
      const payload = await buildBatchPayload(this.products, selectedIndices, extractor, siteLabel)
      return JSON.stringify(payload, null, 2)
    }
    ;(window as any).reset = () => {
      this.selectionManager.reset()
      this.cursorManager.reset()
      this.rangeSelector.exit()
      this.deselectHandler.deactivate()
      setRangeModeVisual(false)
      setDeselectModeVisual(false)
      this.updateState()
    }
  }

  private getHelpText(): string {
    return `
Sophisticatedswan Keyboard Reference

Navigation:
  h, k          Previous product
  j, l          Next product

Selection:
  Space         Toggle select and advance to next
  v             Toggle range selection mode
  d             Toggle deselect mode
  a             Select all
  u             Deselect all
  i             Invert selection

Export:
  e, e          Export selected products (double-tap)
  q             Quick export (select all + export)
  x             Quick export and close tab (select all + export + close)
  z             Process all tabs (export + close all grocery tabs)

Other:
  r             Refresh product list (lazy-loaded items)
  Escape        Cancel current mode
  ?             Show help

Console Commands:
  getSelectedProducts()  Get batch payload of selected products
  getSelectedCount()     Get count of selected products
  getSelectedIndices()   Get array of selected indices
  exportJSON()           Export selection as JSON string
  reset()                Clear selection and cursor state
    `
  }
}
