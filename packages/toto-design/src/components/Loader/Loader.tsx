import { classNames } from '../../internal/classNames'

/** Props of Loader. */
export interface LoaderProps {
    form?: 'bar' | 'spinner'    // A bar that grows and shrinks under its label, or a ring. Defaults to 'bar'.
    size?: 's' | 'm'            // Of the spinner only: 's' (20px, inline) or 'm' (40px, a whole screen). Defaults to 'm'.
    label?: string              // What the loader says. Defaults to 'Loading…': pass it in the language of the app.
    hideLabel?: boolean         // Hides the label visually. Screen readers still read it. Defaults to false for the bar and to true for the spinner.
    className?: string          // Extra class names.
}

/**
 * Shows that something is loading, when it is not known how long it takes. Announced to screen readers as a status.
 */
export function Loader({ form = 'bar', size = 'm', label = 'Loading…', hideLabel, className }: LoaderProps) {

    const labelHidden = hideLabel ?? form === 'spinner'
    const classes = classNames('tds-loader', `tds-loader--${form}`, form === 'spinner' && `tds-loader--${size}`, className)

    return (
        <div className={classes} role="status">
            <span className={labelHidden ? 'tds-loader__label tds-loader__label--hidden' : 'tds-loader__label'}>{label}</span>
            <span className={form === 'bar' ? 'tds-loader__bar' : 'tds-loader__ring'} aria-hidden="true" />
        </div>
    )
}
