import type { ReactNode } from 'react'
import { classNames } from '../../internal/classNames'

/** Props shared by every Button. */
interface ButtonBaseProps {
    onClick?: () => void                            // Called when the button is clicked. Not called while disabled or loading.
    variant?: 'primary' | 'filled' | 'ghost' | 'secondary'        // Emphasis: lime outline, lime fill (also for a selected state), or no border. Defaults to 'primary'.
    size?: 's' | 'm'                                // Size of the icon and the label. Defaults to 'm'.
    disabled?: boolean                              // Whether the button can be used.
    loading?: boolean                               // Shows a ring around the button and blocks clicks. The button keeps its size.
    type?: 'button' | 'submit' | 'reset'            // The HTML button type. Defaults to 'button', so it never submits a form by accident.
    'aria-pressed'?: boolean                        // For a toggle: whether it is on. Pair it with variant 'filled' when on.
    className?: string                              // Extra class names.
}

/** A round button with only an icon. It has no visible text, so its accessible label is required. */
export interface IconButtonProps extends ButtonBaseProps {
    icon: ReactNode                                 // The icon, usually an Icon.
    label?: undefined                               // No label: the button is round.
    'aria-label': string                            // What the button does, read out by screen readers.
}

/** A pill button with a label and, optionally, an icon before it. */
export interface LabelButtonProps extends ButtonBaseProps {
    label: string                                   // The text of the button.
    icon?: ReactNode                                // An icon shown before the label, usually an Icon.
    'aria-label'?: string                           // Only when the label alone does not say what the button does.
}

/** Props of Button: round with an icon only, or a pill with a label. */
export type ButtonProps = IconButtonProps | LabelButtonProps

/**
 * The one button of Toto apps: round when it only has an icon, a pill when it has a label.
 *
 * Pressed, loading, disabled and focus states are pure CSS, so Button has no state and works in server components.
 */
export function Button(props: ButtonProps) {

    const { onClick, variant = 'primary', size = 'm', disabled = false, loading = false, type = 'button', className, icon, label } = props
    const shape = label ? 'pill' : 'round'

    if (shape === 'round' && !props['aria-label']) warnMissingLabel()

    return (
        <button type={type} className={classNames('tds-button', `tds-button--${variant}`, `tds-button--${size}`, `tds-button--${shape}`, loading && 'tds-button--loading', className)} onClick={onClick} disabled={disabled || loading} aria-busy={loading || undefined} aria-label={props['aria-label']} aria-pressed={props['aria-pressed']}>
            {icon && <span className="tds-button__icon">{icon}</span>}
            {label && <span className="tds-button__label">{label}</span>}
        </button>
    )
}

/**
 * Warns, outside production, that an icon-only button has no accessible label. The props type already requires one: this catches callers that bypass it.
 */
function warnMissingLabel(): void {

    if (typeof process !== 'undefined' && process.env.NODE_ENV === 'production') return

    console.warn('toto-design Button: an icon-only button needs an aria-label, or screen readers cannot say what it does.')
}
