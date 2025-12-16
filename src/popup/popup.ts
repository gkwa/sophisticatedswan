import { getSettings, saveSettings, DEFAULT_SETTINGS } from "@shared/settings"

const endpointInput = document.getElementById("endpoint") as HTMLInputElement
const enabledCheckbox = document.getElementById("enabled") as HTMLInputElement
const saveButton = document.getElementById("save") as HTMLButtonElement
const statusDiv = document.getElementById("status") as HTMLDivElement

async function loadSettings(): Promise<void> {
  const settings = await getSettings()
  endpointInput.value = settings.endpoint
  enabledCheckbox.checked = settings.httpEnabled
}

async function handleSave(): Promise<void> {
  const endpoint = endpointInput.value.trim() || DEFAULT_SETTINGS.endpoint
  const httpEnabled = enabledCheckbox.checked

  await saveSettings({ endpoint, httpEnabled })

  statusDiv.textContent = "Saved!"
  setTimeout(() => {
    statusDiv.textContent = ""
  }, 2000)
}

saveButton.addEventListener("click", handleSave)
loadSettings()
