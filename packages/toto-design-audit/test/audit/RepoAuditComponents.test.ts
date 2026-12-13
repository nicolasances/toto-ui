import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { RepoAudit } from '../../src/audit/RepoAudit.js'
import { ComponentEntry } from '../../src/model/inventory.js'

const FIXTURE = resolve(import.meta.dirname, '../fixtures/components-app')

async function candidates(): Promise<ComponentEntry[]> {

    return (await new RepoAudit().run(FIXTURE)).components.candidates
}

function find(entries: ComponentEntry[], name: string, source: string): ComponentEntry | undefined {

    return entries.find(entry => entry.name === name && entry.source === source)
}

describe('RepoAudit components', () => {

    it('counts the files importing a local component, through relative and aliased paths, ignoring type-only imports', async () => {
        const roundButton = find(await candidates(), 'RoundButton', 'local')

        assert.deepEqual([roundButton?.file, roundButton?.importCount, roundButton?.importedBy], ['components/RoundButton.tsx', 2, ['app/other.tsx', 'app/page.tsx']])
    })

    it('counts the imports of a default exported local component under its own name', async () => {
        const textButton = find(await candidates(), 'TextButton', 'local')

        assert.deepEqual([textButton?.importCount, textButton?.importedBy], [1, ['app/page.tsx']])
    })

    it('lists a local component nobody imports with zero imports', async () => {
        const unused = find(await candidates(), 'Unused', 'local')

        assert.deepEqual([unused?.importCount, unused?.importedBy], [0, []])
    })

    it('lists components imported from toto-react by their original name, once per importing file', async () => {
        const entries = await candidates()
        const shared = find(entries, 'RoundButton', 'toto-react')

        assert.deepEqual([shared?.file, shared?.importCount, shared?.importedBy], [undefined, 2, ['app/other.tsx', 'app/page.tsx']])
        assert.equal(find(entries, 'useTheme', 'toto-react'), undefined)
    })

    it('lists the files of the shadcn ui folder as shadcn components, not as local ones, with their import counts', async () => {
        const entries = await candidates()

        assert.deepEqual(['button', 'card'].map(name => [find(entries, name, 'shadcn')?.file, find(entries, name, 'shadcn')?.importCount]), [['components/ui/button.tsx', 2], ['components/ui/card.tsx', 1]])
        assert.equal(entries.some(entry => entry.source === 'local' && entry.file?.startsWith('components/ui/')), false)
    })

    it('sorts the candidates by number of importing files, then name', async () => {
        const entries = await candidates()

        assert.deepEqual(entries.map(entry => [entry.name, entry.source, entry.importCount]).slice(0, 3), [['RoundButton', 'local', 2], ['RoundButton', 'toto-react', 2], ['button', 'shadcn', 2]])
    })

    it('flags both RoundButtons and the progress bars as duplicate groups, and not the two different buttons', async () => {
        const { duplicateGroups } = (await new RepoAudit().run(FIXTURE)).components

        assert.deepEqual(duplicateGroups.map(group => [group.key, group.members.map(member => `${member.source}:${member.name}`)]), [
            ['progress bar', ['local:SessionProgressBar', 'local:TopicProgressBar']],
            ['round button', ['local:RoundButton', 'toto-react:RoundButton']],
        ])
    })

    it('finds no shadcn component without a components.json', async () => {
        const inventory = await new RepoAudit().run(resolve(import.meta.dirname, '../fixtures/basic-app'))

        assert.equal(inventory.components.candidates.some(entry => entry.source === 'shadcn'), false)
    })
})
