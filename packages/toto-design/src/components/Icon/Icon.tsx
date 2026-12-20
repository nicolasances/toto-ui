import type { CSSProperties } from 'react'
import { classNames } from '../../internal/classNames'
import { TextColorToken, textColorVar } from '../../internal/colors'

/** Props of Icon. */
export interface IconProps {
    src: string                     // The URL of the SVG file. Its shape is used as a mask, so its own colors do not matter.
    size?: 's' | 'm' | 'l' | 'xl' | '2xl' | '3xl'   // Size from the icon size tokens: 's' is 16px, 'm' is 24px. Without it, the icon takes the size set by its container (a Button sets it), or 'm'.
    color?: TextColorToken          // A semantic text color. Without it, the icon takes the current text color, so inside a Button it follows the button.
    label?: string                  // What the icon means. Without it, the icon is decorative and hidden from assistive technology.
    backgroundSrc?: string          // The URL of an SVG drawn behind the icon, in the same color.
    backgroundOpacity?: number      // Opacity of the background SVG, from 0 to 1. Defaults to 0.2.
    className?: string              // Extra class names.
}

/**
 * Renders an SVG icon tinted with a token color. The SVG is drawn as a CSS mask, so any SVG takes any color without being edited.
 */
export function Icon({ src, size, color, label, backgroundSrc, backgroundOpacity = 0.2, className }: IconProps) {

    const style = (color ? { '--tds-icon-color': textColorVar(color) } : undefined) as CSSProperties | undefined
    const a11y = label ? { role: 'img', 'aria-label': label } : { 'aria-hidden': true }

    return (
        <span className={classNames('tds-icon', size && `tds-icon--${size}`, className)} style={style} {...a11y}>
            {backgroundSrc && <span className="tds-icon__background" style={{ ...maskOf(backgroundSrc), opacity: backgroundOpacity }} />}
            <span className="tds-icon__glyph" style={maskOf(src)} />
        </span>
    )
}

/**
 * Gives the inline style that uses an SVG as the mask of a layer.
 *
 * @param {string} src - The URL of the SVG.
 *
 * @returns {CSSProperties} The mask image, with the WebKit prefix for Safari.
 */
function maskOf(src: string): CSSProperties {

    return { maskImage: `url("${src}")`, WebkitMaskImage: `url("${src}")` }
}
