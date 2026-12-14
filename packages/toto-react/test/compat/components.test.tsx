import assert from 'node:assert/strict'
import { renderToStaticMarkup } from 'react-dom/server'
import { before, describe, it } from 'mocha'
import { MaskedSvgIcon } from '../../src/compat/MaskedSvgIcon'
import RoundButton from '../../src/compat/RoundButton'
import { TotoList } from '../../src/compat/TotoList'
import ToggleableMenuItem from '../../src/compat/ToggleableMenuItem'
import SideMenu from '../../src/compat/SideMenu'

describe('compatibility exports', () => {

    before(() => { process.env.NODE_ENV = 'production' })     // keeps the deprecation warnings out of the test output

    describe('MaskedSvgIcon', () => {

        it('renders a toto-design Icon with the alt as its label', () => {
            const html = renderToStaticMarkup(<MaskedSvgIcon src="/a.svg" alt="Home" />)

            assert.match(html, /role="img" aria-label="Home"/)
        })

        it('passes the size and color classes to the wrapper', () => {
            const html = renderToStaticMarkup(<MaskedSvgIcon src="/a.svg" alt="Home" size="w-3 h-3" color="bg-black/50" />)

            assert.match(html, /<span class="ttr-tinted-icon w-3 h-3 ttr-tinted-icon--tinted bg-black\/50">/)
        })

        it('takes the size of its container when it has no size class', () => {
            const html = renderToStaticMarkup(<MaskedSvgIcon src="/a.svg" alt="Home" />)

            assert.match(html, /ttr-tinted-icon--container-size/)
        })

        it('draws the background svg at the given opacity', () => {
            const html = renderToStaticMarkup(<MaskedSvgIcon src="/a.svg" alt="Home" backgroundSrc="/b.svg" backgroundOpacity={0.5} />)

            assert.match(html, /tds-icon__background[^>]*opacity:0.5/)
        })
    })

    describe('RoundButton', () => {

        const variants: Array<[Parameters<typeof RoundButton>[0]['type'], string]> = [['primary', 'primary'], ['filled', 'filled'], ['secondary', 'ghost'], ['filledSecondary', 'filled'], ['menu', 'ghost']]

        for (const [type, variant] of variants) {
            it(`renders type ${type} as a ${variant} Button`, () => {
                const html = renderToStaticMarkup(<RoundButton type={type} svgIconPath={{ src: '/a.svg', alt: 'Go' }} onClick={() => { }} />)

                assert.match(html, new RegExp(`tds-button--${variant}`))
            })
        }

        const sizes: Array<[Parameters<typeof RoundButton>[0]['size'], string]> = [['xs', 's'], ['s', 's'], ['m', 'm'], ['car', 'm']]

        for (const [size, mapped] of sizes) {
            it(`renders size ${size} as a ${mapped} Button`, () => {
                const html = renderToStaticMarkup(<RoundButton size={size} svgIconPath={{ src: '/a.svg', alt: 'Go' }} onClick={() => { }} />)

                assert.match(html, new RegExp(`tds-button--${mapped}`))
            })
        }

        it('turns svgIconPath into an icon and the alt into the aria-label', () => {
            const html = renderToStaticMarkup(<RoundButton svgIconPath={{ src: '/a.svg', alt: 'Send', color: 'bg-lime-200' }} onClick={() => { }} />)

            assert.match(html, /<button[^>]*aria-label="Send"/)
            assert.match(html, /ttr-tinted-icon[^"]*bg-lime-200/)
        })

        it('passes an icon element through', () => {
            const html = renderToStaticMarkup(<RoundButton icon={<b>X</b>} onClick={() => { }} />)

            assert.match(html, /<b>X<\/b>/)
        })

        it('disables the button when disabled', () => {
            const html = renderToStaticMarkup(<RoundButton disabled svgIconPath={{ src: '/a.svg', alt: 'Go' }} onClick={() => { }} />)

            assert.match(html, /<button[^>]*disabled=""/)
        })

        it('marks the button busy when loading', () => {
            const html = renderToStaticMarkup(<RoundButton loading svgIconPath={{ src: '/a.svg', alt: 'Go' }} onClick={() => { }} />)

            assert.match(html, /tds-button--loading/)
            assert.match(html, /aria-busy="true"/)
        })
    })

    describe('TotoList', () => {

        const items = [
            { id: 'a', icon: { src: '/a.svg', alt: 'A', color: 'bg-cyan-800' }, title: 'First', subtitle: 'One', onClick: () => { } },
            { id: 'b', icon: { src: '/b.svg', alt: 'B' }, title: 'Second', onClick: () => { } },
        ]

        it('renders one list item per item', () => {
            const html = renderToStaticMarkup(<TotoList items={items} />)

            assert.equal(html.match(/<li class="tds-list-item/g)?.length, 2)
            assert.match(html, /First/)
            assert.match(html, /Second/)
        })

        it('renders the subtitle', () => {
            const html = renderToStaticMarkup(<TotoList items={items} />)

            assert.match(html, /tds-list-item__subtitle">One</)
        })

        it('passes the icon color class through', () => {
            const html = renderToStaticMarkup(<TotoList items={items} />)

            assert.match(html, /ttr-tinted-icon[^"]*bg-cyan-800/)
        })

        it('renders skeleton rows while loading', () => {
            const html = renderToStaticMarkup(<TotoList loading />)

            assert.match(html, /aria-busy="true"/)
            assert.match(html, /tds-list__skeleton/)
        })

        it('renders nothing when there are no items', () => {
            assert.equal(renderToStaticMarkup(<TotoList items={[]} />), '')
        })
    })

    describe('ToggleableMenuItem', () => {

        it('renders a switch that is on', () => {
            const html = renderToStaticMarkup(<ToggleableMenuItem label="Car mode" isActive onClick={() => { }} />)

            assert.match(html, /role="switch"[^>]*aria-checked="true"/)
            assert.match(html, />ON</)
        })

        it('renders a switch that is off with the custom text', () => {
            const html = renderToStaticMarkup(<ToggleableMenuItem label="Car mode" isActive={false} inactiveText="NO" onClick={() => { }} />)

            assert.match(html, /aria-checked="false"/)
            assert.match(html, />NO</)
        })
    })

    describe('SideMenu', () => {

        it('renders a closed menu with its fixed menu button', () => {
            const html = renderToStaticMarkup(<SideMenu items={[{ label: 'Home', onClick: () => { } }]} toggleableItems={[{ label: 'Car mode', isActive: false, onClick: () => { } }]} />)

            assert.match(html, /ttr-side-menu-trigger/)
            assert.match(html, /aria-label="Menu"/)
            assert.match(html, /tds-side-menu--overlay/)
            assert.match(html, /Home/)
            assert.match(html, /role="switch"/)
        })
    })
})
