/** What the shortcut needs to know about a key press. A KeyboardEvent fits. */
export interface ShortcutKeyEvent {
    key: string
    ctrlKey: boolean
    metaKey: boolean
    altKey: boolean
    isComposing?: boolean
    target: object | null
}

/** What the shortcut needs to know about the page: the one lookup that finds an open modal. A Document fits. */
export interface ShortcutPage {
    querySelector(selector: string): unknown
}

const TYPING_TAGS = ['INPUT', 'TEXTAREA', 'SELECT']
const MODAL_SELECTOR = '[aria-modal="true"], dialog:modal'
const MODAL_SELECTOR_WITHOUT_PSEUDO = '[aria-modal="true"]'

/**
 * Tells whether a key press is the "/" that moves focus to a SearchInput.
 *
 * It is not when the user is typing in an input, textarea, select or contenteditable element, when Ctrl, Cmd or Alt is held,
 * while a text is being composed, or while a modal is open (an element with aria-modal="true", or an open modal dialog).
 *
 * @param {ShortcutKeyEvent} event - The key press.
 * @param {ShortcutPage} page - The page the key was pressed on.
 *
 * @returns {boolean} True when the field should take focus.
 */
export function isSearchShortcut(event: ShortcutKeyEvent, page: ShortcutPage): boolean {

    if (event.key !== '/') return false
    if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return false
    if (isTypingTarget(event.target)) return false

    return !hasOpenModal(page)
}

/** Whether the key press lands where the user is typing. */
function isTypingTarget(target: object | null): boolean {

    const { tagName, isContentEditable } = (target ?? {}) as { tagName?: string, isContentEditable?: boolean }

    return Boolean(isContentEditable) || TYPING_TAGS.includes(tagName?.toUpperCase() ?? '')
}

/** Whether a modal is open. Browsers without the :modal pseudo-class only get the aria-modal check. */
function hasOpenModal(page: ShortcutPage): boolean {

    try {
        return Boolean(page.querySelector(MODAL_SELECTOR))
    }
    catch {
        return Boolean(page.querySelector(MODAL_SELECTOR_WITHOUT_PSEUDO))
    }
}
