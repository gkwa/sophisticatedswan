import type { Settings } from "./types"
import { DEFAULT_SETTINGS } from "./types"

export { DEFAULT_SETTINGS }

export async function getSettings(): Promise<Settings> {
  return new Promise((resolve) => {
    chrome.storage.sync.get(DEFAULT_SETTINGS, (result) => {
      resolve(result as Settings)
    })
  })
}

export async function saveSettings(settings: Settings): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.sync.set(settings, resolve)
  })
}
