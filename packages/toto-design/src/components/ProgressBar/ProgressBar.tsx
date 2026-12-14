import { classNames } from '../../internal/classNames'

/** Props of ProgressBar. */
export interface ProgressBarProps {
    value: number               // The current value. Clamped between 0 and max.
    max: number                 // The value at which the bar is full. With max <= 0 the bar is empty.
    size?: 's' | 'm'            // Thin or regular. Defaults to 'm'.
    showValue?: boolean         // Shows 'value/max' before the bar. Defaults to false.
    label?: string              // The accessible name, e.g. 'Lessons completed'. Pass it in the language of the app.
    className?: string          // Extra class names.
}

/**
 * Shows how far something is, as one value out of a maximum. Plain HTML and CSS: it works in server components.
 */
export function ProgressBar({ value, max, size = 'm', showValue = false, label, className }: ProgressBarProps) {

    const current = clamp(value, max)
    const percent = max > 0 ? (current / max) * 100 : 0

    return (
        <div className={classNames('tds-progress', `tds-progress--${size}`, className)}>
            {showValue && <span className="tds-progress__value"><span className="tds-progress__current">{current}</span><span className="tds-progress__max">/{Math.max(max, 0)}</span></span>}
            <div className="tds-progress__track" role="progressbar" aria-valuenow={current} aria-valuemin={0} aria-valuemax={Math.max(max, 0)} aria-label={label}>
                <div className="tds-progress__fill" style={{ width: `${percent}%` }} />
            </div>
        </div>
    )
}

/**
 * Keeps a value between 0 and the maximum. A maximum of 0 or less gives 0, and so does a value that is not a number.
 */
function clamp(value: number, max: number): number {

    if (!(max > 0) || !(value > 0)) return 0

    return Math.min(value, max)
}
