import { isRegistered, listTabsExcept, registerTab, unregisterTab } from "./tab-registry"

// Clean up when tabs are closed
chrome.tabs.onRemoved.addListener(async (tabId) => {
  if (await isRegistered(tabId)) {
    console.log(`[Sophisticatedswan] Tab ${tabId} closed, removing from registry`)
    await unregisterTab(tabId)
  }
})

// Clean up when tabs navigate away from grocery sites
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo) => {
  if (changeInfo.url && (await isRegistered(tabId))) {
    // Tab URL changed - content script will re-register if still a grocery site
    await unregisterTab(tabId)
  }
})

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const tabId = sender.tab?.id

  if (message.type === "registerTab") {
    if (!tabId) return false
    registerTab(tabId, sender.tab?.url || "").then((total) => {
      console.log(`[Sophisticatedswan] Registered tab ${tabId} (${total} total)`)
      sendResponse({ success: true, tabId })
    })
    return true
  }

  if (message.type === "unregisterTab") {
    if (!tabId) {
      sendResponse({ success: true })
      return false
    }
    unregisterTab(tabId).then((remaining) => {
      console.log(`[Sophisticatedswan] Unregistered tab ${tabId} (${remaining} remaining)`)
      sendResponse({ success: true })
    })
    return true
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

    unregisterTab(targetTabId)
      .then(() => chrome.tabs.remove(targetTabId))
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
    listTabsExcept(tabId).then((tabs) => {
      console.log(`[Sophisticatedswan] Returning ${tabs.length} registered tabs`)
      sendResponse({ tabs })
    })
    return true
  }

  if (message.type === "processAllTabs") {
    // Process all registered tabs except the current one
    listTabsExcept(tabId)
      .then((tabsToProcess) => {
        console.log(`[Sophisticatedswan] Processing ${tabsToProcess.length} tabs`)
        return processTabsSequentially(tabsToProcess)
      })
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
