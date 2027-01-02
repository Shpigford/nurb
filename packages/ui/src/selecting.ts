const FIELD = "input, textarea, [contenteditable='true']"

// WebKit answers "auto" without its prefix, also inside something that can't be selected.
function isChrome(on: Element): boolean {
  const style = getComputedStyle(on)
  return (style.webkitUserSelect || style.userSelect) === "none"
}

/** Words that can be selected, right under the pointer: not a control, and not the ground around them. */
function readable(target: EventTarget | null): boolean {
  const on = target instanceof Text ? target.parentElement : target
  if (!(on instanceof Element)) return false
  if (isChrome(on)) return false
  return [...on.childNodes].some((node) => node.nodeType === Node.TEXT_NODE && !!node.textContent?.trim())
}

/** Is the pointer on words that are selected? Then the web view's own menu has Copy, and one of ours stays away. */
export function onSelection(target: EventTarget | null): boolean {
  const selection = getSelection()
  return !!selection?.toString() && readable(target) && selection.getRangeAt(0).intersectsNode(target as Node)
}

function letGo() {
  if (!document.activeElement?.matches(FIELD)) getSelection()?.removeAllRanges()
}

/**
 * Call once at startup. A selection begins only on words (what can be selected is in tokens.css), so a drag that
 * starts on the ground never turns half the window blue, and neither does Select All.
 */
export function startSelecting() {
  document.addEventListener("selectstart", (event) => {
    const on = event.target instanceof Element ? event.target : (event.target as Node | null)?.parentElement
    if (on?.closest(FIELD) || readable(event.target)) return
    event.preventDefault()
    // Select All begins on the body. A press on the ground lets go of what was selected, as it does everywhere.
    if (on !== document.body && on !== document.documentElement) letGo()
  })
  // The same for a press on a control or the 3D view, where no selection ever starts.
  document.addEventListener("pointerdown", (event) => {
    if (event.button === 0 && event.target instanceof Element && isChrome(event.target)) letGo()
  }, true)
}
