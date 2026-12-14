import type { ReactNode } from 'react'
import { Button } from 'toto-design'
import { ClassTintedIcon } from './ClassTintedIcon'
import { deprecationWarnings } from './DeprecationWarnings'
import { RoundButtonSize, RoundButtonType, sizeOf, variantOf } from './roundButtonMapping'

/** Props of RoundButton. */
export interface RoundButtonProps {
    icon?: ReactNode                // An icon element, shown when there is no svgIconPath.
    svgIconPath?: {
        src: string                 // The URL of the SVG file.
        alt: string                 // What the button does: it becomes the aria-label.
        color?: string              // Tailwind background color classes for the icon.
        backgroundSrc?: string      // The URL of an SVG drawn behind the icon.
        backgroundOpacity?: number  // Opacity of the background SVG.
    }
    onClick: () => void             // Called when the button is clicked.
    size?: RoundButtonSize          // Size. 'xs' and 's' are small, 'm' and 'car' are medium.
    disabled?: boolean              // Whether the button can be used.
    iconOnly?: boolean              // Accepted and ignored: the button is always round.
    loading?: boolean               // Shows a ring around the button and blocks clicks.
    type?: RoundButtonType          // Look of the button. Defaults to 'primary'.
}

/**
 * A round icon button, now a toto-design Button.
 *
 * @deprecated Use Button from toto-design (see the migration table in Button.json). Removed in toto-react 2.0.0.
 */
export default function RoundButton({ icon, svgIconPath, onClick, size, disabled, loading, type = 'primary' }: RoundButtonProps) {

    deprecationWarnings.warn('RoundButton', 'Button')

    const buttonIcon = svgIconPath ? <ClassTintedIcon src={svgIconPath.src} color={svgIconPath.color} backgroundSrc={svgIconPath.backgroundSrc} backgroundOpacity={svgIconPath.backgroundOpacity} /> : icon

    // The old button could have no label at all. Without one, toto-design's Button warns in development, which is the hint to add it.
    return <Button icon={buttonIcon} aria-label={svgIconPath?.alt as string} variant={variantOf(type)} size={sizeOf(size)} onClick={onClick} disabled={disabled} loading={loading} />
}
