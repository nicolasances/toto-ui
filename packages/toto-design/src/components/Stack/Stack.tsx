import type { CSSProperties, ReactNode } from 'react'
import { classNames } from '../../internal/classNames'
import { SpacingToken, spacingVar } from '../../internal/spacing'

/** Props of Stack. */
export interface StackProps {
    children?: ReactNode                                    // What to lay out.
    gap?: SpacingToken                                      // Space between children, a spacing token. Defaults to '4'.
    align?: 'start' | 'center' | 'end' | 'stretch'          // Alignment across the direction. Defaults to 'stretch'.
    justify?: 'start' | 'center' | 'end' | 'between'        // Distribution along the direction. Defaults to 'start'.
    className?: string                                      // Extra class names.
}

/** Props of Row. */
export interface RowProps extends StackProps {
    wrap?: boolean                                          // Whether children move to the next line when they do not fit. Defaults to false.
}

/**
 * Lays children out in a column, with a gap from the spacing scale.
 */
export function Stack({ children, gap = '4', align = 'stretch', justify = 'start', className }: StackProps) {

    return <div className={classNames('tds-stack', `tds-align-${align}`, `tds-justify-${justify}`, className)} style={{ gap: spacingVar(gap) } as CSSProperties}>{children}</div>
}

/**
 * Lays children out in a line, with a gap from the spacing scale.
 */
export function Row({ children, gap = '4', align = 'center', justify = 'start', wrap = false, className }: RowProps) {

    return <div className={classNames('tds-row', wrap && 'tds-row--wrap', `tds-align-${align}`, `tds-justify-${justify}`, className)} style={{ gap: spacingVar(gap) } as CSSProperties}>{children}</div>
}
