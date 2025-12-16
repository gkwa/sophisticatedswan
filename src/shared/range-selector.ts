export class RangeSelector {
  private rangeMode = false
  private anchor: number | null = null

  isActive(): boolean {
    return this.rangeMode
  }

  getAnchor(): number | null {
    return this.anchor
  }

  enter(cursorIndex: number): void {
    this.rangeMode = true
    this.anchor = cursorIndex
  }

  exit(): void {
    this.rangeMode = false
    this.anchor = null
  }

  getRange(currentIndex: number): [number, number] | null {
    if (!this.rangeMode || this.anchor === null) return null
    return [this.anchor, currentIndex]
  }
}
