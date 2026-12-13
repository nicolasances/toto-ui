import assert from 'node:assert/strict'
import { textAreaHeight } from '../../src/components/TextArea/textAreaHeight.js'

describe('textAreaHeight', () => {

    it('fits the content when it is between the minimum and the maximum rows', () => {
        assert.deepEqual(textAreaHeight({ contentHeight: 66, lineHeight: 22, rows: 1, maxRows: 6 }), { height: 66, scrolls: false })
    })

    it('is never lower than the minimum rows, even when empty', () => {
        assert.deepEqual(textAreaHeight({ contentHeight: 22, lineHeight: 22, rows: 3, maxRows: 6 }), { height: 66, scrolls: false })
    })

    it('stops at the maximum rows and scrolls beyond', () => {
        assert.deepEqual(textAreaHeight({ contentHeight: 300, lineHeight: 22, rows: 1, maxRows: 6 }), { height: 132, scrolls: true })
    })

    it('does not scroll when the content is exactly the maximum', () => {
        assert.deepEqual(textAreaHeight({ contentHeight: 132, lineHeight: 22, rows: 1, maxRows: 6 }), { height: 132, scrolls: false })
    })

    it('treats a maximum below the minimum as the minimum', () => {
        assert.deepEqual(textAreaHeight({ contentHeight: 300, lineHeight: 22, rows: 4, maxRows: 2 }), { height: 88, scrolls: true })
    })
})
