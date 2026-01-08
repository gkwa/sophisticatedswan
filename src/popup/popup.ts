import { getSettings, saveSettings, DEFAULT_SETTINGS } from "@shared/settings"

const endpointInput = document.getElementById("endpoint") as HTMLInputElement
const httpEnabledCheckbox = document.getElementById("httpEnabled") as HTMLInputElement
const clipboardEnabledCheckbox = document.getElementById("clipboardEnabled") as HTMLInputElement
const saveButton = document.getElementById("save") as HTMLButtonElement
const statusDiv = document.getElementById("status") as HTMLDivElement

async function loadSettings(): Promise<void> {
  const settings = await getSettings()
  endpointInput.value = settings.endpoint
  httpEnabledCheckbox.checked = settings.httpEnabled
  clipboardEnabledCheckbox.checked = settings.clipboardEnabled
}

async function handleSave(): Promise<void> {
  const endpoint = endpointInput.value.trim() || DEFAULT_SETTINGS.endpoint
  const httpEnabled = httpEnabledCheckbox.checked
  const clipboardEnabled = clipboardEnabledCheckbox.checked

  // Warn if both are disabled
  if (!httpEnabled && !clipboardEnabled) {
    statusDiv.textContent = "Warning: No export methods enabled!"
    statusDiv.style.color = "#cc0000"
    setTimeout(() => {
      statusDiv.textContent = ""
      statusDiv.style.color = ""
    }, 3000)
  }

  await saveSettings({ endpoint, httpEnabled, clipboardEnabled })

  statusDiv.textContent = "Saved!"
  statusDiv.style.color = "#00cc00"
  setTimeout(() => {
    statusDiv.textContent = ""
    statusDiv.style.color = ""
  }, 2000)
}

saveButton.addEventListener("click", handleSave)
loadSettings()
