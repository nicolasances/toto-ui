import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react'
import { Field, useFieldWiring } from '../Field/Field'

/** Props of TextInput. Every native input prop (value, onChange, name, placeholder, disabled...) is passed to the input. */
export interface TextInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'size'> {
    type?: 'text' | 'email' | 'password' | 'number' | 'search' | 'url' | 'tel'    // The input type. Defaults to 'text'.
    variant?: 'box' | 'underline' | 'subtle'    // A rounded border, a bottom border only, or a compact filled box with 12px text for values that are usually right. Defaults to 'box'.
    label?: string                      // The label above the input, tied to it.
    helperText?: string                 // A hint under the input, when there is no error.
    error?: string                      // The error under the input. When set, the input is invalid.
    leadingIcon?: ReactNode             // Shown before the input, usually an Icon.
    trailing?: ReactNode                // Shown after the input, e.g. a Button.
    tone?: 'default' | 'on-dark'       // What the field sits on. 'on-dark' makes the label, text, placeholder, messages and error readable on a dark background. Defaults to 'default'.
    className?: string                  // Extra class names, on the field around the input.
}

/**
 * A single-line text input with its label, helper text and error. Text is 16px, so iOS Safari does not zoom on focus, except in the subtle variant (12px).
 */
export const TextInput = forwardRef<HTMLInputElement, TextInputProps>(function TextInput({ type = 'text', variant = 'box', label, helperText, error, leadingIcon, trailing, tone, className, id, required, disabled, ...inputProps }, ref) {

    const wiring = useFieldWiring({ id, helperText, error })

    return (
        <Field wiring={wiring} label={label} required={required} variant={variant} disabled={disabled} leadingIcon={leadingIcon} trailing={trailing} tone={tone} className={className}>
            <input ref={ref} type={type} id={wiring.inputId} className="tds-field__input" required={required} disabled={disabled} {...wiring.inputAria} {...inputProps} />
        </Field>
    )
})
