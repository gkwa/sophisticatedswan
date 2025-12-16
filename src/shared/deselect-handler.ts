export class DeselectHandler {
  private active = false

  isActive(): boolean {
    return this.active
  }

  toggle(): void {
    this.active = !this.active
  }

  deactivate(): void {
    this.active = false
  }

  activate(): void {
    this.active = true
  }
}
