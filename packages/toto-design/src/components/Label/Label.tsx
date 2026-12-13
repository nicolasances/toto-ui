import type { ReactNode } from 'react'
import { classNames } from '../../internal/classNames'

/** Props of Label. */
export interface LabelProps {
    htmlFor: string             // The id of the input it labels. Clicking the label focuses the input, and screen readers announce it.
    children: ReactNode         // The text of the label.
    required?: boolean          // Shows a required marker. Mark the input itself required too: the marker is not read out.
    className?: string          // Extra class names.
}

/**
 * A label tied to an input. TextInput and TextArea render one from their label prop: use Label on its own only for a custom layout.
 */
export function Label({ htmlFor, children, required = false, className }: LabelProps) {

    return (
        <label className={classNames('tds-label', className)} htmlFor={htmlFor}>
            {children}
            {required && <span className="tds-label__required" aria-hidden="true">*</span>}
        </label>
    )
}
