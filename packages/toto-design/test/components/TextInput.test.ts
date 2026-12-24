import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { TextInput, TextInputProps } from '../../src/components/TextInput/TextInput.js'

/** Renders a TextInput to HTML. */
function render(props: TextInputProps): string {

    return renderToStaticMarkup(createElement(TextInput, props))
}

/** The value of an attribute of the first element that has it. */
function attribute(html: string, element: string, name: string): string | undefined {

    return new RegExp(`<${element}[^>]* ${name}="([^"]*)"`).exec(html)?.[1]
}

describe('TextInput', () => {

    it('is a native text input by default', () => {
        assert.match(render({}), /<input[^>]* type="text"/)
    })

    it('takes another input type', () => {
        assert.match(render({ type: 'email' }), /<input[^>]* type="email"/)
    })

    it('ties its label to the input', () => {

        const html = render({ label: 'Source URL' })

        assert.ok(attribute(html, 'input', 'id'))
        assert.equal(attribute(html, 'label', 'for'), attribute(html, 'input', 'id'))
    })

    it('uses the id it is given', () => {
        assert.equal(attribute(render({ id: 'url', label: 'Source URL' }), 'label', 'for'), 'url')
    })

    it('describes the input with its helper text', () => {

        const html = render({ label: 'Source URL', helperText: 'A web page or a YouTube video' })
        const describedBy = attribute(html, 'input', 'aria-describedby')

        assert.match(html, new RegExp(`<p id="${describedBy}" class="tds-field__message">A web page or a YouTube video</p>`))
    })

    it('is invalid when it has an error, shown as text and announced', () => {

        const html = render({ label: 'Source URL', error: 'Enter a full URL' })
        const describedBy = attribute(html, 'input', 'aria-describedby')

        assert.equal(attribute(html, 'input', 'aria-invalid'), 'true')
        assert.match(html, new RegExp(`<p id="${describedBy}" class="tds-field__message tds-field__message--error">Enter a full URL</p>`))
        assert.match(html, /tds-field__control--invalid/)
    })

    it('shows the error instead of the helper text', () => {
        assert.doesNotMatch(render({ helperText: 'A web page', error: 'Enter a full URL' }), /A web page/)
    })

    it('is neither invalid nor described when it has no message', () => {

        const html = render({ label: 'Name' })

        assert.doesNotMatch(html, /aria-invalid|aria-describedby/)
        assert.doesNotMatch(html, /tds-field__message/)
    })

    it('is a box by default and can be an underline', () => {
        assert.match(render({}), /tds-field__control tds-field__control--box/)
        assert.match(render({ variant: 'underline' }), /tds-field__control tds-field__control--underline/)
    })

    it('shows a leading icon and a trailing element around the input', () => {
        const html = render({ leadingIcon: createElement('i', { id: 'lead' }), trailing: createElement('b', { id: 'trail' }) })

        assert.match(html, /<span class="tds-field__leading"><i id="lead"><\/i><\/span><input[^>]*><span class="tds-field__trailing"><b id="trail"><\/b><\/span>/)
    })

    it('marks the label and the input when required', () => {

        const html = render({ label: 'Name', required: true })

        assert.match(html, /<input[^>]* required=""/)
        assert.match(html, /tds-label__required/)
    })

    it('passes native input props through', () => {

        const html = render({ name: 'url', placeholder: 'https://', defaultValue: 'https://dr.dk', disabled: true })

        assert.match(html, /name="url"/)
        assert.match(html, /placeholder="https:\/\/"/)
        assert.match(html, /value="https:\/\/dr.dk"/)
        assert.match(html, /<input[^>]* disabled=""/)
    })

    it('puts its class names on the field, not on the input', () => {
        assert.match(render({ className: 'my-field' }), /^<div class="tds-field my-field">/)
    })

    it('has the default tone unless told otherwise', () => {
        assert.doesNotMatch(render({ label: 'Base branch' }), /on-dark/)
    })

    it('can be read on a dark background, and its label follows', () => {

        const html = render({ label: 'Base branch', required: true, tone: 'on-dark' })

        assert.match(html, /<div class="tds-field tds-field--on-dark"/)
        assert.match(html, /<label class="tds-label tds-label--on-dark"/)
    })

    describe('subtle variant', () => {

        it('is a subtle control, and the other variants stay as they are', () => {
            assert.match(render({ variant: 'subtle' }), /tds-field__control tds-field__control--subtle/)
            assert.match(render({}), /tds-field__control--box/)
        })

        it('is tied to its label and helper text like the other variants', () => {

            const html = render({ variant: 'subtle', label: 'Base branch', helperText: 'The default branch.' })
            const describedBy = attribute(html, 'input', 'aria-describedby')

            assert.equal(attribute(html, 'label', 'for'), attribute(html, 'input', 'id'))
            assert.match(html, new RegExp(`<p id="${describedBy}" class="tds-field__message">The default branch.</p>`))
        })

        it('shows an error instead of the helper text, and is invalid', () => {

            const html = render({ variant: 'subtle', helperText: 'The default branch.', error: 'Branch not found' })

            assert.equal(attribute(html, 'input', 'aria-invalid'), 'true')
            assert.match(html, /tds-field__control--subtle tds-field__control--invalid/)
            assert.match(html, /tds-field__message--error">Branch not found/)
            assert.doesNotMatch(html, /The default branch/)
        })

        it('can be disabled', () => {

            const html = render({ variant: 'subtle', disabled: true })

            assert.match(html, /tds-field__control--subtle tds-field__control--disabled/)
            assert.match(html, /<input[^>]* disabled=""/)
        })

        it('supports the on-dark tone', () => {

            const html = render({ variant: 'subtle', label: 'Base branch', tone: 'on-dark', error: 'Branch not found' })

            assert.match(html, /<div class="tds-field tds-field--on-dark"/)
            assert.match(html, /tds-field__control--subtle tds-field__control--invalid/)
        })

        it('shows a leading icon', () => {
            assert.match(render({ variant: 'subtle', leadingIcon: createElement('i', { id: 'lead' }) }), /<span class="tds-field__leading"><i id="lead"><\/i><\/span><input/)
        })
    })
})
