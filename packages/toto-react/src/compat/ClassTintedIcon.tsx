import { Icon } from 'toto-design'

/** Props of ClassTintedIcon. */
export interface ClassTintedIconProps {
    src: string                     // The URL of the SVG file.
    alt?: string                    // What the icon means. Without it, the icon is decorative and hidden from assistive technology.
    size?: string                   // Tailwind size classes, e.g. "w-3 h-3". Without it, the icon takes the size of its container, or the medium icon size.
    color?: string                  // Tailwind background color classes, e.g. "bg-cyan-800". Without it, the icon takes the current text color.
    backgroundSrc?: string          // The URL of an SVG drawn behind the icon, in the same color.
    backgroundOpacity?: number      // Opacity of the background SVG, from 0 to 1.
    onClick?: () => void            // Called when the icon is clicked.
}

/**
 * An Icon sized and tinted with the Tailwind class strings the old toto-react components took.
 *
 * The classes go on a wrapper that styles.css makes see-through while the Icon inside takes its color, so the app's own Tailwind
 * decides size and color as before. This is the shared body of the deprecated MaskedSvgIcon, RoundButton and TotoList.
 */
export function ClassTintedIcon({ src, alt, size, color, backgroundSrc, backgroundOpacity, onClick }: ClassTintedIconProps) {

    const classes = ['ttr-tinted-icon', size ?? 'ttr-tinted-icon--container-size', color && 'ttr-tinted-icon--tinted', color].filter(Boolean).join(' ')

    return (
        <span className={classes} onClick={onClick}>
            <Icon src={src} label={alt} backgroundSrc={backgroundSrc} backgroundOpacity={backgroundOpacity} />
        </span>
    )
}
