import assert from 'node:assert/strict'
import { DuplicateFinder } from '../../src/components/DuplicateFinder.js'
import { ComponentEntry } from '../../src/model/inventory.js'

const finder = new DuplicateFinder()

function entry(name: string, source: ComponentEntry['source'], file?: string): ComponentEntry {

    return { name, source, ...(file && { file }), importCount: 1, importedBy: ['a.tsx'] }
}

describe('DuplicateFinder', () => {

    it('groups a local component and a shared one with the same name', () => {
        const groups = finder.find([entry('RoundButton', 'local', 'components/RoundButton.tsx'), entry('RoundButton', 'toto-react')])

        assert.equal(groups.length, 1)
        assert.deepEqual(groups[0].members.map(member => [member.name, member.source]), [['RoundButton', 'local'], ['RoundButton', 'toto-react']])
    })

    it('groups the progress bars that share their last two words', () => {
        const groups = finder.find([entry('ProgressBar', 'local', 'a.tsx'), entry('SessionProgressBar', 'local', 'b.tsx'), entry('TopicProgressBar', 'local', 'c.tsx')])

        assert.deepEqual(groups.map(group => group.members.map(member => member.name)), [['ProgressBar', 'SessionProgressBar', 'TopicProgressBar']])
    })

    it('matches names whatever their casing style, so a shadcn file name meets a component name', () => {
        const groups = finder.find([entry('card-list', 'shadcn', 'components/ui/card-list.tsx'), entry('CardList', 'local', 'components/CardList.tsx')])

        assert.equal(groups.length, 1)
    })

    it('does not group different buttons only because both end with Button', () => {
        const groups = finder.find([entry('RoundButton', 'local', 'a.tsx'), entry('TextButton', 'local', 'b.tsx')])

        assert.deepEqual(groups, [])
    })

    it('does not make a group of a single component', () => {
        assert.deepEqual(finder.find([entry('Card', 'local', 'a.tsx')]), [])
    })

    it('sorts the groups by key and the members by source, name and file', () => {
        const groups = finder.find([entry('Card', 'toto-react'), entry('Button', 'toto-react'), entry('Card', 'local', 'z.tsx'), entry('Card', 'local', 'a.tsx'), entry('Button', 'local', 'b.tsx')])

        assert.deepEqual(groups.map(group => group.key), ['button', 'card'])
        assert.deepEqual(groups[1].members.map(member => [member.source, member.file]), [['local', 'a.tsx'], ['local', 'z.tsx'], ['toto-react', undefined]])
    })
})
