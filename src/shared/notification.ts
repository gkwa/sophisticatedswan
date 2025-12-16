export interface NotificationOptions {
  duration?: number
  type?: "success" | "error"
  persist?: boolean
}

export function showNotification(message: string, options: NotificationOptions = {}): void {
  const { duration = 2000, type = "success", persist = false } = options

  const notification = document.createElement("div")
  notification.className = "sophisticatedswan-notification"
  notification.textContent = message

  const styles = document.createElement("style")
  styles.textContent = `
    .sophisticatedswan-notification {
      position: fixed;
      bottom: 20px;
      right: 20px;
      padding: 12px 16px;
      border-radius: 4px;
      font-size: 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      z-index: 999999;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
      animation: sophisticatedswan-slide-in 0.3s ease-out;
      cursor: pointer;
    }

    .sophisticatedswan-notification.success {
      background-color: #00cc00;
      color: white;
    }

    .sophisticatedswan-notification.error {
      background-color: #cc0000;
      color: white;
    }

    @keyframes sophisticatedswan-slide-in {
      from {
        transform: translateX(400px);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }

    @keyframes sophisticatedswan-slide-out {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(400px);
        opacity: 0;
      }
    }

    .sophisticatedswan-notification.removing {
      animation: sophisticatedswan-slide-out 0.3s ease-in forwards;
    }
  `

  if (!document.querySelector("style[data-sophisticatedswan-notification]")) {
    styles.setAttribute("data-sophisticatedswan-notification", "")
    document.head.appendChild(styles)
  }

  notification.classList.add(type)
  document.body.appendChild(notification)

  // Click to dismiss
  notification.addEventListener("click", () => {
    notification.classList.add("removing")
    setTimeout(() => notification.remove(), 300)
  })

  // Auto-dismiss unless persist is true
  if (!persist) {
    setTimeout(() => {
      notification.classList.add("removing")
      setTimeout(() => notification.remove(), 300)
    }, duration)
  }
}
