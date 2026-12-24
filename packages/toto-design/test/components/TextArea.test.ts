import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { TextArea, TextAreaProps } from '../../src/components/TextArea/TextArea.js'

/** Renders a TextArea to HTML. */
function render(props: TextAreaProps): string {

    return renderToStaticMarkup(createElement(TextArea, props))
}

describe('TextArea', () => {

    it('is a native textarea, one row high by default before it grows', () => {
        assert.match(render({}), /<textarea[^>]* rows="1"/)
    })

    it('starts at its minimum rows, so it has the right height before the page is interactive', () => {
        assert.match(render({ rows: 3 }), /<textarea[^>]* rows="3"/)
    })

    it('grows by default, and has a fixed height when autoGrow is off', () => {
        assert.match(render({}), /tds-field__textarea--grow/)
        assert.doesNotMatch(render({ autoGrow: false }), /tds-field__textarea--grow/)
    })

    it('ties its label and its error to the textarea', () => {

        const html = render({ label: 'Your answer', error: 'Write at least one sentence.' })
        const id = /<textarea[^>]* id="([^"]+)"/.exec(html)?.[1]

        assert.match(html, new RegExp(`<label class="tds-label" for="${id}">Your answer</label>`))
        assert.match(html, /<textarea[^>]* aria-invalid="true"/)
        assert.match(html, new RegExp(`<textarea[^>]* aria-describedby="${id}-message"`))
    })

    it('passes native textarea props through', () => {
        assert.match(render({ name: 'answer', placeholder: 'Type here', defaultValue: 'Hej' }), /<textarea[^>]* name="answer"[^>]* placeholder="Type here"[^>]*>Hej<\/textarea>/)
    })

    it('has the default tone unless told otherwise', () => {
        assert.doesNotMatch(render({ label: 'Base branch' }), /on-dark/)
    })

    it('can be read on a dark background, and its label follows', () => {

        const html = render({ label: 'Base branch', required: true, tone: 'on-dark' })

        assert.match(html, /<div class="tds-field tds-field--on-dark"/)
        assert.match(html, /<label class="tds-label tds-label--on-dark"/)
    })

    it('does not accept the subtle variant, which is only for TextInput', () => {

        // @ts-expect-error 'subtle' is not a TextArea variant: the typecheck fails if it becomes one.
        const props: TextAreaProps = { variant: 'subtle' }

        assert.ok(props)
    })
})
