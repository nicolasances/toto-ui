import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { SearchInput, SearchInputProps } from '../../src/components/SearchInput/SearchInput.js'
import { isSearchShortcut, ShortcutKeyEvent, ShortcutPage } from '../../src/components/SearchInput/searchShortcut.js'

/** Renders a SearchInput to HTML. */
function render(props: Partial<SearchInputProps> = {}): string {

    return renderToStaticMarkup(createElement(SearchInput, { 'aria-label': 'Find a repository', ...props }))
}

/** A "/" key press that lands on the body, with nothing held. */
function slash(overrides: Partial<ShortcutKeyEvent> = {}): ShortcutKeyEvent {

    return { key: '/', ctrlKey: false, metaKey: false, altKey: false, target: { tagName: 'BODY' }, ...overrides }
}

/** A page with the given open modal selectors, or none. Matches the way the real page answers querySelector. */
function pageWith(...present: string[]): ShortcutPage {

    return { querySelector: selector => selector.split(',').map(part => part.trim()).some(part => present.includes(part)) ? {} : null }
}

describe('SearchInput', () => {

    it('is a real search input', () => {
        assert.match(render(), /<input[^>]* type="search"/)
    })

    it('says what it searches with the aria-label, as there is no visible label', () => {
        assert.match(render(), /<input[^>]* aria-label="Find a repository"/)
        assert.doesNotMatch(render(), /<label/)
    })

    it('shows "Search" while empty, or the placeholder it is given', () => {
        assert.match(render(), /placeholder="Search"/)
        assert.match(render({ placeholder: 'Find' }), /placeholder="Find"/)
    })

    it('has the magnifier built in, hidden from screen readers', () => {
        assert.match(render(), /<svg[^>]* class="tds-search-input__icon"[^>]* aria-hidden="true"/)
    })

    it('shows the "/" hint, hidden from screen readers, and announces the shortcut', () => {
        const html = render()

        assert.match(html, /<kbd class="tds-search-input__hint" aria-hidden="true">\/<\/kbd>/)
        assert.match(html, /aria-keyshortcuts="\/"/)
    })

    it('has no hint and announces no shortcut with shortcut={false}', () => {
        const html = render({ shortcut: false })

        assert.doesNotMatch(html, /tds-search-input__hint/)
        assert.doesNotMatch(html, /aria-keyshortcuts/)
    })

    it('has no hint and announces no shortcut while disabled, and fades', () => {
        const html = render({ disabled: true })

        assert.match(html, /<input[^>]* disabled=""/)
        assert.match(html, /tds-search-input--disabled/)
        assert.doesNotMatch(html, /tds-search-input__hint/)
        assert.doesNotMatch(html, /aria-keyshortcuts/)
    })

    it('puts className on the outer element', () => {
        assert.match(render({ className: 'w-full' }), /^<div class="tds-search-input w-full">/)
    })

    it('passes native input props to the input, controlled or not', () => {
        assert.match(render({ name: 'q', defaultValue: 'ape' }), /<input[^>]* name="q"[^>]* value="ape"/)
        assert.match(render({ value: 'toto', onChange: () => { } }), /<input[^>]* value="toto"/)
        assert.match(render({ role: 'combobox', 'aria-expanded': false, 'aria-controls': 'repos' }), /<input[^>]* role="combobox"[^>]* aria-expanded="false"[^>]* aria-controls="repos"/)
    })

    it('cannot be given another type', () => {
        assert.match(render({ type: 'text' } as unknown as SearchInputProps), /<input[^>]* type="search"/)
        assert.doesNotMatch(render({ type: 'text' } as unknown as SearchInputProps), /type="text"/)
    })
})

describe('isSearchShortcut', () => {

    it('is "/" on the page body', () => {
        assert.equal(isSearchShortcut(slash(), pageWith()), true)
    })

    it('is not any other key', () => {
        assert.equal(isSearchShortcut(slash({ key: 'k' }), pageWith()), false)
    })

    it('is ignored while the user types in an input, textarea or select', () => {
        for (const tagName of ['INPUT', 'TEXTAREA', 'SELECT', 'input']) {
            assert.equal(isSearchShortcut(slash({ target: { tagName } }), pageWith()), false, tagName)
        }
    })

    it('is ignored while the user types in a contenteditable element', () => {
        assert.equal(isSearchShortcut(slash({ target: { tagName: 'DIV', isContentEditable: true } }), pageWith()), false)
    })

    it('works from other elements, such as a button', () => {
        assert.equal(isSearchShortcut(slash({ target: { tagName: 'BUTTON' } }), pageWith()), true)
    })

    it('is ignored when Ctrl, Cmd or Alt is held', () => {
        for (const key of ['ctrlKey', 'metaKey', 'altKey'] as const) {
            assert.equal(isSearchShortcut(slash({ [key]: true }), pageWith()), false, key)
        }
    })

    it('is ignored while a text is being composed', () => {
        assert.equal(isSearchShortcut(slash({ isComposing: true }), pageWith()), false)
    })

    it('is ignored while a modal is open: aria-modal, or a modal dialog', () => {
        assert.equal(isSearchShortcut(slash(), pageWith('[aria-modal="true"]')), false)
        assert.equal(isSearchShortcut(slash(), pageWith('dialog:modal')), false)
    })

    it('still checks aria-modal in a browser that does not know :modal', () => {
        const old: ShortcutPage = { querySelector: selector => { if (selector.includes(':modal')) throw new SyntaxError('bad selector'); return selector === '[aria-modal="true"]' ? {} : null } }

        assert.equal(isSearchShortcut(slash(), old), false)
        assert.equal(isSearchShortcut(slash(), { querySelector: selector => { if (selector.includes(':modal')) throw new SyntaxError('bad selector'); return null } }), true)
    })

    it('handles a key press without a target', () => {
        assert.equal(isSearchShortcut(slash({ target: null }), pageWith()), true)
    })
})
