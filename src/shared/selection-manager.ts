export class SelectionManager {
  private selectedIndices = new Set<number>()

  isSelected(index: number): boolean {
    return this.selectedIndices.has(index)
  }

  toggle(index: number): void {
    if (this.selectedIndices.has(index)) {
      this.selectedIndices.delete(index)
    } else {
      this.selectedIndices.add(index)
    }
  }

  select(index: number): void {
    this.selectedIndices.add(index)
  }

  deselect(index: number): void {
    this.selectedIndices.delete(index)
  }

  selectRange(start: number, end: number): void {
    const [min, max] = start <= end ? [start, end] : [end, start]
    for (let i = min; i <= max; i++) {
      this.selectedIndices.add(i)
    }
  }

  selectAll(count: number): void {
    for (let i = 0; i < count; i++) {
      this.selectedIndices.add(i)
    }
  }

  deselectAll(): void {
    this.selectedIndices.clear()
  }

  invert(count: number): void {
    const newSelection = new Set<number>()
    for (let i = 0; i < count; i++) {
      if (!this.selectedIndices.has(i)) {
        newSelection.add(i)
      }
    }
    this.selectedIndices = newSelection
  }

  getSelected(): number[] {
    return Array.from(this.selectedIndices).sort((a, b) => a - b)
  }

  getCount(): number {
    return this.selectedIndices.size
  }

  reset(): void {
    this.selectedIndices.clear()
  }
}
