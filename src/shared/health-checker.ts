import { getSettings } from "./settings"
import { showNotification } from "./notification"

export interface HealthStatus {
  available: boolean
  endpoint: string
  httpEnabled: boolean
  message: string
}

export async function checkEndpointHealth(): Promise<HealthStatus> {
  const settings = await getSettings()

  if (!settings.httpEnabled) {
    return {
      available: false,
      endpoint: settings.endpoint,
      httpEnabled: false,
      message: "HTTP export disabled - using clipboard only",
    }
  }

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 3000)

    const response = await fetch(settings.endpoint, {
      method: "HEAD",
      signal: controller.signal,
    })

    clearTimeout(timeout)

    if (response.ok || response.status === 405) {
      return {
        available: true,
        endpoint: settings.endpoint,
        httpEnabled: true,
        message: `Endpoint available: ${settings.endpoint}`,
      }
    }

    return {
      available: false,
      endpoint: settings.endpoint,
      httpEnabled: true,
      message: `Endpoint returned ${response.status}`,
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error"
    return {
      available: false,
      endpoint: settings.endpoint,
      httpEnabled: true,
      message: `Endpoint unavailable: ${message}`,
    }
  }
}

export function logHealthStatus(status: HealthStatus): void {
  if (!status.httpEnabled) {
    console.log("[Sophisticatedswan] HTTP export disabled - using clipboard only")
    showNotification("HTTP export disabled - clipboard only", { type: "success", duration: 3000 })
    return
  }

  if (status.available) {
    console.log(`[Sophisticatedswan] ✓ Endpoint available: ${status.endpoint}`)
    showNotification(`✓ Endpoint available`, { type: "success", duration: 3000 })
  } else {
    console.log(`[Sophisticatedswan] ⚠ ${status.message}`)
    showNotification(`⚠ ${status.message}`, { type: "error", persist: true })
  }
}
