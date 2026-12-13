import { Icon } from 'toto-design'

/** A background SVG is drawn behind the icon in the same color, faded. */
export default function IconWithBackground() {

    return <Icon src="/icons/check.svg" backgroundSrc="/icons/circle.svg" backgroundOpacity={0.3} color="highlight" label="Completed" />
}
