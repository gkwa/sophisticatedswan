// Registry of tabs where Sophisticatedswan is active.
// Kept in chrome.storage.session so it survives the service worker going idle.
const STORAGE_KEY = "activeGroceryTabs"

export type RegisteredTab = { tabId: number; url: string }

type TabMap = Record<string, { url: string; registered: number }>

async function load(): Promise<TabMap> {
  const stored = await chrome.storage.session.get(STORAGE_KEY)
  return (stored[STORAGE_KEY] as TabMap | undefined) ?? {}
}

async function save(tabs: TabMap): Promise<void> {
  await chrome.storage.session.set({ [STORAGE_KEY]: tabs })
}

export async function registerTab(tabId: number, url: string): Promise<number> {
  const tabs = await load()
  tabs[tabId] = { url, registered: Date.now() }
  await save(tabs)
  return Object.keys(tabs).length
}

export async function unregisterTab(tabId: number): Promise<number> {
  const tabs = await load()
  if (!(tabId in tabs)) return Object.keys(tabs).length
  delete tabs[tabId]
  await save(tabs)
  return Object.keys(tabs).length
}

export async function isRegistered(tabId: number): Promise<boolean> {
  const tabs = await load()
  return tabId in tabs
}

export async function listTabsExcept(excludeTabId: number | undefined): Promise<RegisteredTab[]> {
  const tabs = await load()
  return Object.entries(tabs)
    .map(([id, info]) => ({ tabId: Number(id), url: info.url }))
    .filter((tab) => tab.tabId !== excludeTabId)
}
