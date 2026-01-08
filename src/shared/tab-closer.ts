export async function closeCurrentTab(): Promise<boolean> {
  try {
    // Get the current tab ID from the background script
    const response = await chrome.runtime.sendMessage({
      type: "closeTab",
      tabId: await getCurrentTabId(),
    })
    return response?.success ?? false
  } catch (error) {
    console.error("[Sophisticatedswan] Failed to close tab:", error)
    return false
  }
}

async function getCurrentTabId(): Promise<number> {
  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({ type: "getTabId" }, (response) => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError)
      } else {
        resolve(response?.tabId)
      }
    })
  })
}
