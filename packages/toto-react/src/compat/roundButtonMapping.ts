/** The types of the old RoundButton. */
export type RoundButtonType = 'primary' | 'filled' | 'secondary' | 'filledSecondary' | 'menu'

/** The sizes of the old RoundButton. */
export type RoundButtonSize = 'xs' | 's' | 'm' | 'car'

/** The variants of the toto-design Button. */
export type ButtonVariant = 'primary' | 'filled' | 'ghost'

/** The sizes of the toto-design Button. */
export type ButtonSize = 's' | 'm'

/** Old RoundButton type to Button variant, from the migration table in Button.json. */
const VARIANTS: Record<RoundButtonType, ButtonVariant> = { primary: 'primary', filled: 'filled', secondary: 'ghost', filledSecondary: 'filled', menu: 'ghost' }

/** Old RoundButton size to Button size. Car mode is no longer a size, so 'car' is a medium button. */
const SIZES: Record<RoundButtonSize, ButtonSize> = { xs: 's', s: 's', m: 'm', car: 'm' }

/**
 * Maps the type of an old RoundButton to the variant of a Button.
 *
 * @param {RoundButtonType} type - The old type.
 *
 * @returns {ButtonVariant} The Button variant.
 */
export function variantOf(type: RoundButtonType): ButtonVariant {

    return VARIANTS[type]
}

/**
 * Maps the size of an old RoundButton to the size of a Button.
 *
 * @param {RoundButtonSize | undefined} size - The old size. Without it, the button is medium.
 *
 * @returns {ButtonSize} The Button size.
 */
export function sizeOf(size: RoundButtonSize | undefined): ButtonSize {

    return size ? SIZES[size] : 'm'
}
