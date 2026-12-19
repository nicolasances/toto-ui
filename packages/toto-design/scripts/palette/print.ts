import { RampGenerator } from './RampGenerator.js'

const generator = new RampGenerator()

const ramps = {
    cyan: generator.generate({ anchor: { step: '500', hex: '#00acc1' } }),
    gray: generator.generate({ hue: 215, chroma: 0.012 }),
    lime: generator.generate({ hue: 125, chroma: 0.2 }),
    red: generator.generate({ hue: 27, chroma: 0.21 }),
    amber: generator.generate({ hue: 75, chroma: 0.17 }),
    green: generator.generate({ hue: 150, chroma: 0.17 })
}

console.log(JSON.stringify(ramps, null, 2))
