import { useId, type ReactNode } from 'react'
import { classNames } from '../../internal/classNames'
import { Label } from '../Label/Label'

/** What an input says about itself: its label, a helper text, or an error. */
export interface FieldMessages {
    id?: string                 // The id of the input. Generated when not given.
    helperText?: string         // A hint shown under the input, when there is no error.
    error?: string              // The error shown under the input. When set, the input is invalid.
}

/** The ids and attributes that tie an input to its label and message. */
export interface FieldWiring {
    inputId: string                                                 // The id of the input, which the label points to.
    message?: { id: string, text: string, isError: boolean }        // The message under the input, if any: the error, else the helper text.
    inputAria: { 'aria-invalid'?: true, 'aria-describedby'?: string }   // To spread on the input.
}

/**
 * Works out how an input is tied to its label and message. The error wins over the helper text, and only an error makes the input invalid.
 *
 * @param {FieldMessages} messages - The id, helper text and error given to the input.
 *
 * @returns {FieldWiring} The input id, the message and the aria attributes of the input.
 */
export function useFieldWiring({ id, helperText, error }: FieldMessages): FieldWiring {

    const generatedId = useId()
    const inputId = id ?? generatedId
    const text = error ?? helperText
    const message = text ? { id: `${inputId}-message`, text, isError: Boolean(error) } : undefined

    return { inputId, message, inputAria: { ...(error && { 'aria-invalid': true as const }), ...(message && { 'aria-describedby': message.id }) } }
}

/** Props of Field. */
interface FieldProps {
    wiring: FieldWiring             // How the input is tied to its label and message.
    label?: string                  // The label above the input.
    required?: boolean              // Shows the required marker on the label.
    variant: 'box' | 'underline' | 'subtle'    // The look of the control: a rounded border, a bottom border only, or a compact filled box.
    disabled?: boolean              // Fades the control.
    leadingIcon?: ReactNode         // Shown before the input.
    trailing?: ReactNode            // Shown after the input, e.g. a Button.
    tone?: 'default' | 'on-dark'    // What the field sits on. 'on-dark' makes every part readable on a dark background.
    className?: string              // Extra class names, on the field.
    children: ReactNode             // The native input or textarea.
}

/**
 * The frame shared by TextInput and TextArea: label above, control with its border, icons and actions, message below.
 */
export function Field({ wiring, label, required, variant, disabled, leadingIcon, trailing, tone = 'default', className, children }: FieldProps) {

    const { inputId, message } = wiring

    return (
        <div className={classNames('tds-field', tone === 'on-dark' && 'tds-field--on-dark', className)}>
            {label && <Label htmlFor={inputId} required={required} tone={tone}>{label}</Label>}
            <div className={classNames('tds-field__control', `tds-field__control--${variant}`, message?.isError && 'tds-field__control--invalid', disabled && 'tds-field__control--disabled')}>
                {leadingIcon && <span className="tds-field__leading">{leadingIcon}</span>}
                {children}
                {trailing && <span className="tds-field__trailing">{trailing}</span>}
            </div>
            {message && <p id={message.id} className={classNames('tds-field__message', message.isError && 'tds-field__message--error')}>{message.text}</p>}
        </div>
    )
}
