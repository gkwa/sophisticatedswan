import { CursorManager } from "./cursor-manager"
import { SelectionManager } from "./selection-manager"
import { DeselectHandler } from "./deselect-handler"

export class NavigationHandler {
  constructor(
    private cursorManager: CursorManager,
    private selectionManager: SelectionManager,
    private deselectHandler: DeselectHandler,
  ) {}

  handleNavigation(key: string, productCount: number, onStateChange: () => void): boolean {
    if (!["h", "j", "k", "l"].includes(key)) return false

    if (!this.cursorManager.hasCursor()) {
      this.cursorManager.initializeCursor()
      onStateChange()
      return true
    }

    const moved = this.moveInDirection(key, productCount)
    if (!moved) {
      onStateChange()
      return true
    }

    if (this.deselectHandler.isActive()) {
      const cursor = this.cursorManager.getCursor()!
      this.selectionManager.deselect(cursor)
    }

    onStateChange()
    return true
  }

  private moveInDirection(key: string, maxIndex: number): boolean {
    const isNext = key === "j" || key === "l"
    const isPrev = key === "h" || key === "k"

    if (isNext) return this.cursorManager.moveNext(maxIndex - 1)
    if (isPrev) return this.cursorManager.movePrevious()
    return false
  }
}
