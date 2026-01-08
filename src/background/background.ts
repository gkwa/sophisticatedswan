// Registry of tabs where Sophisticatedswan is active
const activeGroceryTabs = new Map<number, { url: string; registered: number }>()

// Clean up when tabs are closed
chrome.tabs.onRemoved.addListener((tabId) => {
  if (activeGroceryTabs.has(tabId)) {
    console.log(`[Sophisticatedswan] Tab ${tabId} closed, removing from registry`)
    activeGroceryTabs.delete(tabId)
  }
})

// Clean up when tabs navigate away from grocery sites
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.url && activeGroceryTabs.has(tabId)) {
    // Tab URL changed - content script will re-register if still a grocery site
    activeGroceryTabs.delete(tabId)
  }
})

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const tabId = sender.tab?.id

  if (message.type === "registerTab") {
    if (tabId) {
      activeGroceryTabs.set(tabId, {
        url: sender.tab?.url || "",
        registered: Date.now(),
      })
      console.log(`[Sophisticatedswan] Registered tab ${tabId} (${activeGroceryTabs.size} total)`)
      sendResponse({ success: true, tabId })
    }
    return false
  }

  if (message.type === "unregisterTab") {
    if (tabId) {
      activeGroceryTabs.delete(tabId)
      console.log(
        `[Sophisticatedswan] Unregistered tab ${tabId} (${activeGroceryTabs.size} remaining)`,
      )
    }
    sendResponse({ success: true })
    return false
  }

  if (message.type === "getTabId") {
    sendResponse({ tabId })
    return false
  }

  if (message.type === "closeTab") {
    const targetTabId = message.tabId ?? tabId
    if (!targetTabId) {
      sendResponse({ success: false, error: "No tab ID" })
      return false
    }

    activeGroceryTabs.delete(targetTabId)
    chrome.tabs
      .remove(targetTabId)
      .then(() => {
        sendResponse({ success: true })
      })
      .catch((error) => {
        console.error("[Sophisticatedswan] Failed to close tab:", error)
        sendResponse({ success: false, error: error.message })
      })
    return true
  }

  if (message.type === "getRegisteredTabs") {
    // Return all registered tabs except the requesting tab
    const tabs = Array.from(activeGroceryTabs.entries())
      .filter(([id]) => id !== tabId)
      .map(([id, info]) => ({ tabId: id, url: info.url }))

    console.log(`[Sophisticatedswan] Returning ${tabs.length} registered tabs`)
    sendResponse({ tabs })
    return false
  }

  if (message.type === "processAllTabs") {
    // Get all registered tabs except the current one
    const tabsToProcess = Array.from(activeGroceryTabs.entries())
      .filter(([id]) => id !== tabId)
      .map(([id, info]) => ({ tabId: id, url: info.url }))

    console.log(`[Sophisticatedswan] Processing ${tabsToProcess.length} tabs`)

    processTabsSequentially(tabsToProcess)
      .then((results) => {
        sendResponse({ success: true, results })
      })
      .catch((error) => {
        sendResponse({ success: false, error: error.message })
      })
    return true
  }

  if (message.type === "triggerExportOnTab") {
    const targetTabId = message.tabId
    if (!targetTabId) {
      sendResponse({ success: false, error: "No target tab ID" })
      return false
    }

    // Activate the tab first
    chrome.tabs
      .update(targetTabId, { active: true })
      .then(() => {
        // Send message to content script to perform export
        return chrome.tabs.sendMessage(targetTabId, { type: "performQuickExportAndClose" })
      })
      .then((response) => {
        sendResponse(response)
      })
      .catch((error) => {
        console.error(`[Sophisticatedswan] Failed to trigger export on tab ${targetTabId}:`, error)
        sendResponse({ success: false, error: error.message })
      })
    return true
  }

  return false
})

async function processTabsSequentially(
  tabs: Array<{ tabId: number; url: string }>,
): Promise<Array<{ tabId: number; success: boolean; error?: string }>> {
  const results: Array<{ tabId: number; success: boolean; error?: string }> = []

  for (const tab of tabs) {
    try {
      console.log(`[Sophisticatedswan] Processing tab ${tab.tabId}: ${tab.url}`)

      // Activate the tab
      await chrome.tabs.update(tab.tabId, { active: true })

      // Small delay to let the tab become active
      await sleep(300)

      // Send message to content script to perform export and close
      const response = await chrome.tabs.sendMessage(tab.tabId, {
        type: "performQuickExportAndClose",
      })

      results.push({
        tabId: tab.tabId,
        success: response?.success ?? false,
        error: response?.error,
      })

      // Wait a bit between tabs to avoid overwhelming
      if (response?.success) {
        await sleep(500)
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Unknown error"
      console.error(`[Sophisticatedswan] Error processing tab ${tab.tabId}:`, errorMessage)
      results.push({ tabId: tab.tabId, success: false, error: errorMessage })
    }
  }

  return results
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}
