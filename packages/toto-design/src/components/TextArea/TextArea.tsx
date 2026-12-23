import { forwardRef, useCallback, useEffect, useLayoutEffect, useRef, type ReactNode, type Ref, type TextareaHTMLAttributes } from 'react'
import { classNames } from '../../internal/classNames'
import { Field, useFieldWiring } from '../Field/Field'
import { textAreaHeight } from './textAreaHeight'

/** useLayoutEffect in the browser (no flash of the wrong height), useEffect on the server (where it does nothing, without a warning). */
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** Props of TextArea. Every native textarea prop (value, onChange, name, placeholder, disabled...) is passed to the textarea. */
export interface TextAreaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'rows'> {
    rows?: number                       // The minimum number of rows, and the height before the page is interactive. Defaults to 1.
    maxRows?: number                    // The maximum number of rows when it grows. Beyond that it scrolls. Defaults to 6.
    autoGrow?: boolean                  // Whether it grows with its content. When false, it is always rows rows high and scrolls. Defaults to true.
    variant?: 'box' | 'underline'       // A rounded border, or a bottom border only. Defaults to 'box'.
    label?: string                      // The label above the textarea, tied to it.
    helperText?: string                 // A hint under the textarea, when there is no error.
    error?: string                      // The error under the textarea. When set, the textarea is invalid.
    leadingIcon?: ReactNode             // Shown before the textarea, usually an Icon.
    trailing?: ReactNode                // Shown after the textarea, e.g. a send Button.
    tone?: 'default' | 'on-dark'       // What the field sits on. 'on-dark' makes the label, text, placeholder, messages and error readable on a dark background. Defaults to 'default'.
    className?: string                  // Extra class names, on the field around the textarea.
}

/**
 * A multi-line text input with its label, helper text and error, that grows with its content between rows and maxRows.
 * Text is 16px, so iOS Safari does not zoom on focus. A client component: growing needs JavaScript.
 */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea({ rows = 1, maxRows = 6, autoGrow = true, variant = 'box', label, helperText, error, leadingIcon, trailing, tone, className, id, required, disabled, onInput, ...textareaProps }, ref) {

    const wiring = useFieldWiring({ id, helperText, error })
    const element = useRef<HTMLTextAreaElement | null>(null)

    const resize = useCallback(() => {

        const textarea = element.current

        if (!textarea || !autoGrow) return

        textarea.style.height = 'auto'

        const { height, scrolls } = textAreaHeight({ contentHeight: textarea.scrollHeight, lineHeight: parseFloat(getComputedStyle(textarea).lineHeight), rows, maxRows })

        textarea.style.height = `${height}px`
        textarea.style.overflowY = scrolls ? 'auto' : 'hidden'
    }, [autoGrow, rows, maxRows])

    useBrowserLayoutEffect(resize, [resize, textareaProps.value])

    return (
        <Field wiring={wiring} label={label} required={required} variant={variant} disabled={disabled} leadingIcon={leadingIcon} trailing={trailing} tone={tone} className={className}>
            <textarea ref={mergeRefs(element, ref)} id={wiring.inputId} rows={rows} className={classNames('tds-field__input', 'tds-field__textarea', autoGrow && 'tds-field__textarea--grow')} required={required} disabled={disabled} onInput={event => { resize(); onInput?.(event) }} {...wiring.inputAria} {...textareaProps} />
        </Field>
    )
})

/**
 * Gives one ref callback that sets both the component's own ref and the ref the caller forwarded.
 *
 * @param {{ current: T | null }} own - The component's ref, used to measure the textarea.
 * @param {Ref<T>} forwarded - The caller's ref, a callback or an object, or nothing.
 *
 * @returns {(node: T | null) => void} The ref callback to put on the element.
 */
function mergeRefs<T>(own: { current: T | null }, forwarded: Ref<T>): (node: T | null) => void {

    return node => {

        own.current = node

        if (typeof forwarded === 'function') forwarded(node)
        else if (forwarded) forwarded.current = node
    }
}
