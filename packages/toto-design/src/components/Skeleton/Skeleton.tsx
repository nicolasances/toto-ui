import { classNames } from '../../internal/classNames'

/** Props of Skeleton. */
export interface SkeletonProps {
    shape?: 'line' | 'block' | 'circle'     // The corner radius: text lines, cards and images, or avatars and icons. Defaults to 'line'.
    className?: string                      // Width and height, e.g. 'h-4 w-1/2': a skeleton must mirror the content it stands in for.
}

/**
 * A placeholder for content that is loading, with the shimmer of Toto apps. Hidden from screen readers:
 * the container around the skeletons carries aria-busy="true" and an aria-label.
 */
export function Skeleton({ shape = 'line', className }: SkeletonProps) {

    return <span className={classNames('tds-skeleton', `tds-skeleton--${shape}`, className)} aria-hidden="true" />
}
