import { ParsedColor } from './colorParser.js'

/** A color in CIELAB (D65 white point). */
export interface Lab {
    lightness: number;      // L*, 0-100.
    a: number;              // a*, green to red.
    b: number;              // b*, blue to yellow.
}

const WHITE_POINT = { x: 0.95047, y: 1, z: 1.08883 }

/**
 * Converts an sRGB color to CIELAB. The alpha is ignored: transparency is compared separately.
 *
 * @param {ParsedColor} color - The color.
 *
 * @returns {Lab} The color in CIELAB.
 */
export function toLab(color: ParsedColor): Lab {

    const [red, green, blue] = [color.red, color.green, color.blue].map(channel => {
        const unit = channel / 255

        return unit <= 0.04045 ? unit / 12.92 : ((unit + 0.055) / 1.055) ** 2.4
    })

    const x = (0.4124564 * red + 0.3575761 * green + 0.1804375 * blue) / WHITE_POINT.x
    const y = (0.2126729 * red + 0.7151522 * green + 0.072175 * blue) / WHITE_POINT.y
    const z = (0.0193339 * red + 0.119192 * green + 0.9503041 * blue) / WHITE_POINT.z
    const [fx, fy, fz] = [x, y, z].map(component => component > 216 / 24389 ? Math.cbrt(component) : (24389 / 27 * component + 16) / 116)

    return { lightness: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) }
}

/**
 * Computes the CIEDE2000 color difference between two colors, following Sharma, Wu and Dalal (2005).
 * About 1 is the smallest difference the eye notices; below 3 the colors look the same at a glance.
 *
 * @param {Lab} first - The first color.
 * @param {Lab} second - The second color.
 *
 * @returns {number} The difference. 0 for equal colors.
 */
export function deltaE2000(first: Lab, second: Lab): number {

    const degrees = (radians: number): number => radians * 180 / Math.PI
    const radians = (angle: number): number => angle * Math.PI / 180
    const hueOf = (b: number, aPrime: number): number => b === 0 && aPrime === 0 ? 0 : (degrees(Math.atan2(b, aPrime)) + 360) % 360

    const averageChroma = (Math.hypot(first.a, first.b) + Math.hypot(second.a, second.b)) / 2
    const g = 0.5 * (1 - Math.sqrt(averageChroma ** 7 / (averageChroma ** 7 + 25 ** 7)))
    const aPrime1 = (1 + g) * first.a
    const aPrime2 = (1 + g) * second.a
    const chroma1 = Math.hypot(aPrime1, first.b)
    const chroma2 = Math.hypot(aPrime2, second.b)
    const hue1 = hueOf(first.b, aPrime1)
    const hue2 = hueOf(second.b, aPrime2)

    const deltaLightness = second.lightness - first.lightness
    const deltaChroma = chroma2 - chroma1
    const hueGap = hue2 - hue1
    const deltaHueAngle = chroma1 * chroma2 === 0 ? 0 : Math.abs(hueGap) <= 180 ? hueGap : hueGap > 180 ? hueGap - 360 : hueGap + 360
    const deltaHue = 2 * Math.sqrt(chroma1 * chroma2) * Math.sin(radians(deltaHueAngle / 2))

    const meanLightness = (first.lightness + second.lightness) / 2
    const meanChroma = (chroma1 + chroma2) / 2
    const meanHue = chroma1 * chroma2 === 0 ? hue1 + hue2 : Math.abs(hue1 - hue2) <= 180 ? (hue1 + hue2) / 2 : (hue1 + hue2 + (hue1 + hue2 < 360 ? 360 : -360)) / 2

    const t = 1 - 0.17 * Math.cos(radians(meanHue - 30)) + 0.24 * Math.cos(radians(2 * meanHue)) + 0.32 * Math.cos(radians(3 * meanHue + 6)) - 0.2 * Math.cos(radians(4 * meanHue - 63))
    const deltaTheta = 30 * Math.exp(-(((meanHue - 275) / 25) ** 2))
    const rotationChroma = 2 * Math.sqrt(meanChroma ** 7 / (meanChroma ** 7 + 25 ** 7))
    const lightnessWeight = 1 + 0.015 * (meanLightness - 50) ** 2 / Math.sqrt(20 + (meanLightness - 50) ** 2)
    const chromaWeight = 1 + 0.045 * meanChroma
    const hueWeight = 1 + 0.015 * meanChroma * t
    const rotation = -Math.sin(radians(2 * deltaTheta)) * rotationChroma

    return Math.sqrt((deltaLightness / lightnessWeight) ** 2 + (deltaChroma / chromaWeight) ** 2 + (deltaHue / hueWeight) ** 2 + rotation * (deltaChroma / chromaWeight) * (deltaHue / hueWeight))
}
