import { ProductSelector } from "@shared/selector"
import { siteConfigs, urlExtractors } from "@shared/stores"
import { checkEndpointHealth, logHealthStatus } from "@shared/health-checker"
import { AutoDismissHandler } from "@shared/auto-dismiss-handler"

console.log("[Sophisticatedswan] Content script loaded - Press j/k to start")

// Auto-dismiss known messages for this site
const autoDismissHandler = new AutoDismissHandler()
const currentHostname = window.location.hostname
const siteConfig = Object.values(siteConfigs).find((config) =>
  config.hostnames.includes(currentHostname),
)

if (siteConfig) {
  // Try immediate dismiss in case message is already in DOM
  autoDismissHandler.dismiss(siteConfig)
  // Watch for messages that appear after initial load (lazy-loaded pages)
  autoDismissHandler.startWatching(siteConfig)
}

// Health check on load
checkEndpointHealth().then(logHealthStatus)

let selectorInstance: ProductSelector | null = null
let initialized = false
let lastUrl = window.location.href

function initialize(): boolean {
  if (initialized && selectorInstance?.isInitialized()) {
    return true
  }

  selectorInstance = new ProductSelector(window.location.hostname, siteConfigs, urlExtractors)

  if (selectorInstance.isInitialized()) {
    initialized = true
    return true
  }

  return false
}

function resetAndReinitialize(): void {
  console.log("[Sophisticatedswan] URL changed, resetting...")
  initialized = false
  selectorInstance = null
}

function checkUrlChange(): void {
  if (window.location.href !== lastUrl) {
    lastUrl = window.location.href
    resetAndReinitialize()
  }
}

function handleGlobalKeyPress(e: KeyboardEvent): void {
  const target = e.target as HTMLElement
  if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable) {
    return
  }

  // Don't intercept keyboard shortcuts with modifier keys (Cmd+R, Ctrl+R, etc.)
  if (e.metaKey || e.ctrlKey || e.altKey) {
    return
  }

  const commandKeys = [
    "h",
    "j",
    "k",
    "l",
    " ",
    "v",
    "d",
    "a",
    "u",
    "i",
    "e",
    "?",
    "Escape",
    "r",
    "q",
    "x",
  ]
  if (!commandKeys.includes(e.key)) {
    return
  }

  // Check for SPA navigation before handling keypress
  checkUrlChange()

  if (!initialized) {
    console.log("[Sophisticatedswan] Initializing on first keypress...")
    const success = initialize()

    if (!success) {
      console.log("[Sophisticatedswan] ⚠ No products found - ensure page is fully loaded")
      return
    }

    console.log("[Sophisticatedswan] ✓ Ready - navigation enabled")
  }
}

// Also check URL on popstate (back/forward navigation)
window.addEventListener("popstate", () => {
  checkUrlChange()
})

document.addEventListener("keydown", handleGlobalKeyPress, { capture: true })
;(window as any).sophisticatedswanInit = () => {
  console.log("[Sophisticatedswan] Manual initialization...")
  initialized = false
  selectorInstance = null
  initialize()
}
;(window as any).sophisticatedswanHealthCheck = () => {
  checkEndpointHealth().then(logHealthStatus)
}
;(window as any).sophisticatedswanAutoDismiss = () => {
  console.log("[Sophisticatedswan] Auto-dismissing known messages...")
  autoDismissHandler.reset()
  if (siteConfig) {
    autoDismissHandler.dismiss(siteConfig)
  }
}
