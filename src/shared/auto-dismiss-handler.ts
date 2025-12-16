import type { SiteConfig } from "./types"

export class AutoDismissHandler {
  private dismissedMessages = new Map<string, boolean>()
  private observer: MutationObserver | null = null
  private observing = false

  dismiss(config: SiteConfig): void {
    const messages = config.dismissibleMessages ?? []

    messages.forEach((message) => {
      const closeBtn = document.querySelector(message.selector) as HTMLElement
      if (closeBtn) {
        closeBtn.click()
        this.dismissedMessages.set(message.name, true)
        console.log(`[Sophisticatedswan] Auto-dismissed: ${message.name}`)
      }
    })
  }

  startWatching(config: SiteConfig): void {
    if (this.observing) return

    const messages = config.dismissibleMessages ?? []
    if (messages.length === 0) return

    this.observer = new MutationObserver(() => {
      this.dismiss(config)
    })

    this.observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: false,
    })

    this.observing = true
    console.log(`[Sophisticatedswan] Watching for dismissible messages`)
  }

  stopWatching(): void {
    if (this.observer) {
      this.observer.disconnect()
      this.observer = null
      this.observing = false
    }
  }

  wasDismissed(name: string): boolean {
    return this.dismissedMessages.get(name) ?? false
  }

  reset(): void {
    this.dismissedMessages.clear()
  }
}
