import { deprecationWarnings } from './DeprecationWarnings'
import { ClassTintedIcon, ClassTintedIconProps } from './ClassTintedIcon'

/** Props of MaskedSvgIcon. */
export type MaskedSvgIconProps = ClassTintedIconProps & { alt: string }   // Here the alternative text is required, as before.

/**
 * Displays an SVG icon with a Tailwind size and color, as before.
 *
 * @deprecated Use Icon from toto-design. It takes a semantic color token instead of a Tailwind class. Removed in toto-react 2.0.0.
 */
export function MaskedSvgIcon(props: MaskedSvgIconProps) {

    deprecationWarnings.warn('MaskedSvgIcon', 'Icon')

    return <ClassTintedIcon {...props} />
}
