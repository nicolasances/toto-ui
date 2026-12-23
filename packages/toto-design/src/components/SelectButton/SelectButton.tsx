import type { ReactNode } from 'react'
import { classNames } from '../../internal/classNames'

/** Props of SelectButton. */
export interface SelectButtonProps {
    label: string                                   // The text of the button.
    selected?: boolean                              // Whether it is selected. Drives the look and aria-pressed. Defaults to false.
    onClick?: () => void                            // Called on click, also when already selected. Not called while disabled.
    icon?: ReactNode                                // An icon shown before the label, usually an Icon.
    disabled?: boolean                              // Whether the button can be used.
    'aria-label'?: string                           // Only when the label alone does not say what the button does.
    className?: string                              // Extra class names.
}

/**
 * A small outlined button for picking one option that then stays selected, such as a repository in a row of recent ones.
 *
 * It is controlled: the app owns the selection and passes `selected`. Hover, pressed, focus and disabled states are pure CSS, so SelectButton has no state and works in server components.
 */
export function SelectButton({ label, selected = false, onClick, icon, disabled = false, className, ...rest }: SelectButtonProps) {

    return (
        <button type="button" className={classNames('tds-select-button', selected && 'tds-select-button--selected', className)} onClick={onClick} disabled={disabled} aria-pressed={selected} aria-label={rest['aria-label']}>
            {icon && <span className="tds-select-button__icon">{icon}</span>}
            <span className="tds-select-button__label">{label}</span>
        </button>
    )
}
