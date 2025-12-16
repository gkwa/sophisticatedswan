import type { DisplayConfig } from "./types"

const CSS_CLASSES = {
  CURSOR: "sophisticatedswan-cursor",
  SELECTED: "sophisticatedswan-selected",
  RANGE_PREVIEW: "sophisticatedswan-range-preview",
  RANGE_MODE_ACTIVE: "sophisticatedswan-range-mode",
  DESELECT_MODE_ACTIVE: "sophisticatedswan-deselect-mode",
}

function expandSelector(selector: string, className: string): string {
  return selector
    .split(",")
    .map((s) => `${s.trim()}.${className}`)
    .join(", ")
}

export function injectStyles(selector: string, config: DisplayConfig): void {
  const style = document.createElement("style")

  const cursorSelector = expandSelector(selector, CSS_CLASSES.CURSOR)
  const selectedSelector = expandSelector(selector, CSS_CLASSES.SELECTED)
  const rangePreviewSelector = expandSelector(selector, CSS_CLASSES.RANGE_PREVIEW)
  const cursorSelectedSelector = expandSelector(
    selector,
    `${CSS_CLASSES.CURSOR}.${CSS_CLASSES.SELECTED}`,
  )
  const rangeModeSelector = selector
    .split(",")
    .map((s) => `body.${CSS_CLASSES.RANGE_MODE_ACTIVE} ${s.trim()}.${CSS_CLASSES.CURSOR}`)
    .join(", ")

  style.textContent = `
    ${cursorSelector} {
      background-color: ${config.cursorColor} !important;
      position: relative !important;
      z-index: 10 !important;
    }
    ${selectedSelector} {
      background-color: ${config.selectedColor} !important;
    }
    ${rangePreviewSelector} {
      background-color: ${config.rangePreviewColor} !important;
    }
    ${cursorSelectedSelector} {
      background: linear-gradient(${config.cursorColor}, ${config.cursorColor}), linear-gradient(${config.selectedColor}, ${config.selectedColor}) !important;
      background-blend-mode: normal !important;
    }
    ${rangeModeSelector} {
      background-color: rgba(0, 204, 0, 0.3) !important;
    }
    body.${CSS_CLASSES.DESELECT_MODE_ACTIVE} {
      background-color: rgba(255, 0, 0, 0.02) !important;
    }
  `
  document.head.appendChild(style)
}

export function updateVisuals(
  products: Element[],
  cursorIndex: number | null,
  selectedIndices: Set<number>,
  rangePreview: [number, number] | null,
): void {
  products.forEach((product, index) => {
    product.classList.remove(CSS_CLASSES.CURSOR, CSS_CLASSES.SELECTED, CSS_CLASSES.RANGE_PREVIEW)

    if (selectedIndices.has(index)) {
      product.classList.add(CSS_CLASSES.SELECTED)
    }

    if (rangePreview) {
      const [start, end] = rangePreview
      const [min, max] = start <= end ? [start, end] : [end, start]
      if (index >= min && index <= max) {
        product.classList.add(CSS_CLASSES.RANGE_PREVIEW)
      }
    }

    if (cursorIndex === index) {
      product.classList.add(CSS_CLASSES.CURSOR)
      product.scrollIntoView({ behavior: "smooth", block: "center" })
    }
  })
}

export function setRangeModeVisual(active: boolean): void {
  if (active) {
    document.body.classList.add(CSS_CLASSES.RANGE_MODE_ACTIVE)
  } else {
    document.body.classList.remove(CSS_CLASSES.RANGE_MODE_ACTIVE)
  }
}

export function setDeselectModeVisual(active: boolean): void {
  if (active) {
    document.body.classList.add(CSS_CLASSES.DESELECT_MODE_ACTIVE)
  } else {
    document.body.classList.remove(CSS_CLASSES.DESELECT_MODE_ACTIVE)
  }
}
