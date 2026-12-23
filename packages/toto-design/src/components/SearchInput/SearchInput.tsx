import { forwardRef, useEffect, useRef, type InputHTMLAttributes } from 'react'
import { classNames } from '../../internal/classNames'
import { mergeRefs } from '../../internal/mergeRefs'
import { isSearchShortcut } from './searchShortcut'

/** Props of SearchInput. Every native input prop except type (value, onChange, defaultValue, name, onKeyDown, combobox attributes...) goes to the input. */
export interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size' | 'aria-label'> {
    'aria-label': string        // What the field searches, e.g. "Find a repository". There is no visible label.
    placeholder?: string        // The text shown while empty. Defaults to "Search".
    shortcut?: boolean          // Whether "/" focuses the field and the hint shows. Defaults to true.
    disabled?: boolean          // Whether the field can be used. While disabled, the shortcut does nothing. Defaults to false.
    className?: string          // Extra class names, on the outer element.
}

/**
 * A compact, filled search field: a magnifier, the text, and a "/" hint on the right.
 *
 * Pressing "/" anywhere on the page focuses the field, unless the user is typing somewhere, holds Ctrl, Cmd or Alt, or a modal is open.
 * The hint shows while the field is empty and not focused, and never on touch devices: that is all CSS, so it follows both controlled and uncontrolled use.
 * It only is an input: suggestions, results and clearing stay in the app.
 */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput({ placeholder = 'Search', shortcut = true, disabled = false, className, ...inputProps }, ref) {

    const inputRef = useRef<HTMLInputElement>(null)
    const shortcutActive = shortcut && !disabled

    useFocusOnSlash(inputRef, shortcutActive)

    return (
        <div className={classNames('tds-search-input', disabled && 'tds-search-input--disabled', className)}>
            <MagnifierIcon />
            <input ref={mergeRefs(inputRef, ref)} {...inputProps} type="search" className="tds-search-input__input" placeholder={placeholder} disabled={disabled} aria-keyshortcuts={shortcutActive ? '/' : undefined} />
            {shortcutActive && <kbd className="tds-search-input__hint" aria-hidden="true">/</kbd>}
        </div>
    )
})

/**
 * Focuses the field when "/" is pressed anywhere on the page, without typing the slash.
 *
 * @param {RefObject<HTMLInputElement | null>} inputRef - The field.
 * @param {boolean} active - Whether the shortcut is on.
 */
function useFocusOnSlash(inputRef: { current: HTMLInputElement | null }, active: boolean) {

    useEffect(() => {

        if (!active) return

        const onKeyDown = (event: KeyboardEvent) => {

            if (!isSearchShortcut(event, document)) return

            event.preventDefault()
            inputRef.current?.focus()
        }

        document.addEventListener('keydown', onKeyDown)

        return () => document.removeEventListener('keydown', onKeyDown)

    }, [active, inputRef])
}

/** The magnifier, drawn here so apps do not supply a file. It follows the text color. */
function MagnifierIcon() {

    return (
        <svg className="tds-search-input__icon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true" focusable="false">
            <circle cx="7" cy="7" r="4.75" />
            <path d="M10.5 10.5L14 14" />
        </svg>
    )
}
