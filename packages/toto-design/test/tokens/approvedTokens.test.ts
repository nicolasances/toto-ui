import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { TokenFiles } from '../../scripts/tokens/TokenFiles.js'
import { TokenSetBuilder } from '../../scripts/tokens/TokenSetBuilder.js'
import { TokenSet } from '../../scripts/tokens/model.js'

/** The approved tokens in tokens/*.json, built the way the build builds them. */
function buildApprovedTokens(): TokenSet {

    const sources = new TokenFiles(fileURLToPath(new URL('../..', import.meta.url))).read()

    return new TokenSetBuilder().build(sources.primitives, sources.semantic)
}

function semanticReference(set: TokenSet, name: string): string | undefined {

    return set.semantic.find(token => token.name === name)?.reference
}

function primitiveValue(set: TokenSet, name: string): string | undefined {

    return set.primitives.find(token => token.name === name)?.value
}

function semanticValue(set: TokenSet, name: string): string | undefined {

    return set.semantic.find(token => token.name === name)?.value
}

describe('approved tokens (tokens/*.json)', () => {

    it('are no longer the sample set', () => {
        const sources = new TokenFiles(fileURLToPath(new URL('../..', import.meta.url))).read() as { primitives: { $description: string }, semantic: { $description: string } }

        assert.doesNotMatch(sources.primitives.$description, /SAMPLE/)
        assert.doesNotMatch(sources.semantic.$description, /SAMPLE/)
    })

    it('provide every semantic token that the ds-site test page uses', () => {
        const set = buildApprovedTokens()

        for (const name of ['color.text.primary', 'color.text.secondary', 'color.border.default', 'color.surface.raised', 'fontSize.lg', 'spacing.4']) {
            assert.ok(semanticValue(set, name), `missing ${name}`)
        }
    })

    it('provide the tokens of Icon and Button', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'size.icon-s'), '16px')
        assert.equal(semanticValue(set, 'size.icon-m'), '24px')
        assert.equal(semanticValue(set, 'size.border-thick'), '2px')
        assert.equal(semanticValue(set, 'size.border-thin'), '1px')
        assert.equal(semanticReference(set, 'color.text.brand'), 'color.cyan.950')
        assert.equal(semanticReference(set, 'color.border.focus'), 'color.cyan.950')
        assert.equal(semanticValue(set, 'color.border.focus-on-accent'), '#ffffff')
        assert.equal(semanticReference(set, 'color.text.disabled'), 'color.cyan.600')
    })

    it('provide the band surface and the faint border of Card style 2, both on black-a10', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticReference(set, 'color.surface.band'), 'color.black-a10')
        assert.equal(semanticReference(set, 'color.border.faint'), 'color.black-a10')
    })

    it('keep the tome type scale, with 12px as the base size', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'fontSize.base'), '12px')
    })

    it('give the two text levels as opacity roles on black', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'color.text.primary'), '#000000')
        assert.equal(semanticReference(set, 'color.text.secondary'), 'color.black-a80')
    })

    it('keep text, error and focus colors legible on the page background (WCAG AA)', () => {
        const set = buildApprovedTokens()
        const page = '#00acc1'
        const blend = (value: string): string => {
            const m = value.match(/rgba?\(([\d.\s,\/]+)\)/)
            if (!m) return value
            const [r, g, b, a = 1] = m[1].split(/[\s,\/]+/).filter(Boolean).map(Number)
            const bg = [0, 2, 4].map(i => parseInt(page.slice(1 + i, 3 + i), 16))
            return '#' + [r, g, b].map((c, i) => Math.round(a * c + (1 - a) * bg[i]).toString(16).padStart(2, '0')).join('')
        }
        const lum = (hex: string): number => {
            const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
            return 0.2126 * r + 0.7152 * g + 0.0722 * b
        }
        const ratio = (name: string): number => {
            const value = semanticValue(set, name)
            assert.ok(value, `missing ${name}`)
            const [hi, lo] = [lum(blend(value)), lum(page)].sort((a, b) => b - a)
            return (hi + 0.05) / (lo + 0.05)
        }

        for (const name of ['color.text.primary', 'color.text.secondary', 'color.text.brand', 'color.text.danger']) {
            assert.ok(ratio(name) >= 4.5, `${name} is ${ratio(name).toFixed(2)}:1`)
        }
        // text.disabled (cyan-600) is left out on purpose: WCAG 1.4.3 exempts inactive components from the contrast minimum.
        assert.ok(ratio('color.feedback.danger.border') >= 3, `color.feedback.danger.border is ${ratio('color.feedback.danger.border').toFixed(2)}:1`)
        assert.ok(ratio('color.border.focus') >= 3, `color.border.focus is ${ratio('color.border.focus').toFixed(2)}:1`)
    })

    it('give the white text of a SearchInput at least 4.5:1 on its field fill, and keep the focus border visible on it (#66)', () => {
        const set = buildApprovedTokens()
        const lum = (hex: string): number => {
            const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
            return 0.2126 * r + 0.7152 * g + 0.0722 * b
        }
        const contrast = (a: string, b: string): number => {
            const [hi, lo] = [lum(semanticValue(set, a)!), lum(semanticValue(set, b)!)].sort((x, y) => y - x)
            return (hi + 0.05) / (lo + 0.05)
        }

        assert.equal(semanticReference(set, 'color.surface.field'), 'color.cyan.700')
        assert.ok(contrast('color.text.on-accent', 'color.surface.field') >= 4.5, `white on surface.field is ${contrast('color.text.on-accent', 'color.surface.field').toFixed(2)}:1`)
        assert.ok(contrast('color.border.highlight', 'color.surface.field') >= 3, `border.highlight on surface.field is ${contrast('color.border.highlight', 'color.surface.field').toFixed(2)}:1`)
    })

    it('keep the focus ring on the dark sidebar visible (WCAG 1.4.11)', () => {
        const set = buildApprovedTokens()
        const lum = (hex: string): number => {
            const [r, g, b] = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(c => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
            return 0.2126 * r + 0.7152 * g + 0.0722 * b
        }
        const [hi, lo] = [lum(semanticValue(set, 'color.border.focus-on-accent')!), lum(semanticValue(set, 'color.surface.sidebar')!)].sort((a, b) => b - a)

        assert.ok((hi + 0.05) / (lo + 0.05) >= 3)
    })

    it('give the sidebar the lighter, opaque tome blend and dim its inactive text', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticReference(set, 'color.surface.sidebar'), 'color.cyan-sidebar')
        assert.equal(semanticReference(set, 'color.text.on-sidebar-dim'), 'color.white-a70')
        assert.equal(primitiveValue(set, 'color.white-a70'), 'rgb(255 255 255 / 0.7)')
    })

    it('carry the tome header and footer heights', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'size.header-height'), '56px')
        assert.equal(semanticValue(set, 'size.footer-height'), '82px')
    })

    it('use Comfortaa as the base font', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'fontFamily.base'), 'Comfortaa, sans-serif')
    })
})

describe('approved layout tokens (F04)', () => {

    it('provide the xl and 2xl breakpoints', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'breakpoint.xl'), '1280px')
        assert.equal(semanticValue(set, 'breakpoint.2xl'), '1536px')
    })

    it('provide the content widths of tome: 80vw at xl and 60vw at 2xl', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'contentWidth.xl'), '80vw')
        assert.equal(semanticValue(set, 'contentWidth.2xl'), '60vw')
    })

    it('provide the sidebar width and the bottom fade height', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'size.sidebar-width'), '290px')
        assert.ok(semanticValue(set, 'size.bottom-fade-height'))
    })
})

describe('approved motion tokens (F08)', () => {

    it('provide the durations that components use', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'motion.fast'), '100ms')
        assert.equal(semanticValue(set, 'motion.medium'), '300ms')
        assert.equal(semanticValue(set, 'motion.spin'), '1s')
        assert.equal(semanticValue(set, 'motion.pulse'), '800ms')
        assert.equal(semanticValue(set, 'motion.shimmer'), '1.5s')
        assert.equal(semanticValue(set, 'motion.loader'), '3s')
    })
})

describe('approved overlay tokens (F09)', () => {

    it('provide a backdrop that dims the page behind an overlay', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticValue(set, 'color.surface.overlay'), 'rgb(0 0 0 / 0.6)')
    })
})

describe('approved color palette (#40)', () => {

    const STEPS = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900', '950']

    it('has a full 50-950 ramp for cyan, gray, lime, red, amber and green', () => {
        const set = buildApprovedTokens()

        for (const ramp of ['cyan', 'gray', 'lime', 'red', 'amber', 'green']) {
            assert.deepEqual(set.primitives.filter(token => token.name.startsWith(`color.${ramp}.`)).map(token => token.path[2]), STEPS, `ramp ${ramp}`)
        }
    })

    it('has no blue ramp', () => {
        const set = buildApprovedTokens()

        assert.equal(set.primitives.filter(token => token.name.startsWith('color.blue')).length, 0)
    })

    it('puts the brand color exactly on cyan 500, and makes color.brand an alias of it', () => {
        const set = buildApprovedTokens()

        assert.equal(primitiveValue(set, 'color.cyan.500'), '#00acc1')
        assert.equal(primitiveValue(set, 'color.brand'), '#00acc1')
        assert.equal(set.primitives.find(token => token.name === 'color.brand')?.reference, 'color.cyan.500')
        assert.equal(semanticReference(set, 'color.surface.page'), 'color.brand')
    })

    it('has black and white alpha scales of 5, 10, 20, 40, 60 and 80%, plus white at 70% for the sidebar, and no other alpha primitive', () => {
        const set = buildApprovedTokens()
        const alphas = set.primitives.filter(token => token.name.startsWith('color.') && /-a\d+$/.test(token.name)).map(token => token.name).sort()
        const expected = [...['black', 'white'].flatMap(base => ['5', '10', '20', '40', '60', '80'].map(a => `color.${base}-a${a}`)), 'color.white-a70'].sort()

        assert.deepEqual(alphas, expected)
        assert.equal(primitiveValue(set, 'color.black-a40'), 'rgb(0 0 0 / 0.4)')
        assert.equal(primitiveValue(set, 'color.white-a80'), 'rgb(255 255 255 / 0.8)')
    })

    it('has no semantic token that is semi-transparent colored', () => {
        const set = buildApprovedTokens()
        const colored = set.semantic.filter(token => token.name.startsWith('color.') && /\/\s*0?\.\d+\)/.test(token.value) && !/rgb\((0 0 0|255 255 255) /.test(token.value))

        assert.deepEqual(colored.map(token => token.name), [])
    })

    it('gives success a different hue than highlight', () => {
        const set = buildApprovedTokens()

        assert.equal(semanticReference(set, 'color.feedback.success.border')?.startsWith('color.green.'), true)
        assert.equal(semanticReference(set, 'color.surface.highlight'), 'color.lime.200')
    })

    it('keeps every semantic color a reference to a primitive that exists', () => {
        const set = buildApprovedTokens()

        for (const token of set.semantic.filter(t => t.name.startsWith('color.'))) assert.ok(token.reference, `${token.name} is not a reference`)
    })
})

describe('semantic color tokens named by role (#41)', () => {

    const roleGroups = ['text', 'surface', 'border', 'feedback', 'state']

    it('has only the role groups under color', () => {
        const set = buildApprovedTokens()
        const groups = new Set(set.semantic.filter(token => token.path[0] === 'color').map(token => token.path[1]))

        assert.deepEqual([...groups].sort(), [...roleGroups].sort())
    })

    it('has no token named by its appearance', () => {
        const set = buildApprovedTokens()
        const appearance = ['light', 'shade', 'glass', 'translucent', 'medium', 'dark', 'subtle', 'inverse', 'inverse-muted', 'muted', 'default-text']
        const offenders = set.semantic.filter(token => token.path[0] === 'color' && token.path[1] !== 'border' && appearance.includes(token.path[2])).map(token => token.name)

        assert.deepEqual(offenders, [])
    })

    it('gives each role one token: no two tokens of a group share a primitive', () => {
        const set = buildApprovedTokens()
        const seen = new Map<string, string>()
        const duplicates: string[] = []

        for (const token of set.semantic.filter(token => token.path[0] === 'color' && token.path[1] !== 'feedback')) {
            const key = `${token.path[1]}:${token.reference}`
            if (seen.has(key)) duplicates.push(`${token.name} = ${seen.get(key)}`)
            else seen.set(key, token.name)
        }

        // surface.highlight and text.highlight are different groups, so they may share lime.200.
        assert.deepEqual(duplicates, [])
    })

    it('gives every feedback kind a fg, bg and border', () => {
        const set = buildApprovedTokens()

        for (const kind of ['danger', 'success', 'warning', 'info']) {
            for (const part of ['fg', 'bg', 'border']) assert.ok(semanticValue(set, `color.feedback.${kind}.${part}`), `missing color.feedback.${kind}.${part}`)
        }
    })

    it('gives hover and pressed states as overlays on the black or white alpha scale', () => {
        const set = buildApprovedTokens()

        for (const name of ['color.state.hover', 'color.state.pressed', 'color.state.hover-inverse']) {
            assert.match(semanticReference(set, name)!, /^color\.(black|white)-a\d+$/, name)
        }
    })

    it('keeps the number of color tokens within reach of a reader', () => {
        const set = buildApprovedTokens()

        assert.ok(set.semantic.filter(token => token.path[0] === 'color').length <= 42)
    })
})

describe('color token migration (tokens/migration.json)', () => {

    // Tokens added after the migration (#41): there was no old token to map from.
    const ADDED_AFTER_MIGRATION = ['color.text.on-sidebar-dim', 'color.surface.band', 'color.border.faint', 'color.surface.field']

    const migration = JSON.parse(readFileSync(fileURLToPath(new URL('../../tokens/migration.json', import.meta.url)), 'utf8')) as { color: { from: string, to: string }[] }

    it('only points to tokens that exist', () => {
        const set = buildApprovedTokens()
        const missing = migration.color.filter(rule => !semanticValue(set, rule.to)).map(rule => `${rule.from} -> ${rule.to}`)

        assert.deepEqual(missing, [])
    })

    it('names each old token once', () => {
        const names = migration.color.map(rule => rule.from)

        assert.equal(new Set(names).size, names.length)
    })

    it('leaves no token of the new set unreachable', () => {
        const set = buildApprovedTokens()
        const targets = new Set(migration.color.map(rule => rule.to))
        const unreachable = set.semantic.filter(token => token.path[0] === 'color' && token.path[1] !== 'feedback' && token.path[1] !== 'state').map(token => token.name).filter(name => !targets.has(name) && !ADDED_AFTER_MIGRATION.includes(name))

        assert.deepEqual(unreachable, [])
    })
})
