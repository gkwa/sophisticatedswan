chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === "getTabId") {
    sendResponse({ tabId: sender.tab?.id })
    return false
  }

  if (message.type === "closeTab") {
    const tabId = message.tabId ?? sender.tab?.id
    if (!tabId) {
      sendResponse({ success: false, error: "No tab ID" })
      return false
    }

    chrome.tabs
      .remove(tabId)
      .then(() => {
        sendResponse({ success: true })
      })
      .catch((error) => {
        console.error("[Sophisticatedswan] Failed to close tab:", error)
        sendResponse({ success: false, error: error.message })
      })
    return true // Keep channel open for async response
  }

  return false
})
