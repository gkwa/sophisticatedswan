export class CursorManager {
  private cursorIndex: number | null = null

  getCursor(): number | null {
    return this.cursorIndex
  }

  hasCursor(): boolean {
    return this.cursorIndex !== null
  }

  initializeCursor(): void {
    if (this.cursorIndex === null) {
      this.cursorIndex = 0
    }
  }

  moveTo(index: number, maxIndex: number): boolean {
    if (index < 0 || index > maxIndex) return false
    this.cursorIndex = index
    return true
  }

  moveNext(maxIndex: number): boolean {
    if (!this.hasCursor()) return false
    if (this.cursorIndex === maxIndex) return false

    this.cursorIndex!++
    return true
  }

  movePrevious(): boolean {
    if (!this.hasCursor()) return false
    if (this.cursorIndex === 0) return false

    this.cursorIndex!--
    return true
  }

  reset(): void {
    this.cursorIndex = null
  }
}
