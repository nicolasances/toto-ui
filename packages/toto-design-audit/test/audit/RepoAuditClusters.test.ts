import assert from 'node:assert/strict'
import { resolve } from 'node:path'
import { RepoAudit } from '../../src/audit/RepoAudit.js'

const FIXTURE = resolve(import.meta.dirname, '../fixtures/problems-app')

describe('RepoAudit clusters, scales and problems', () => {

    it('clusters the near-identical cyans with their counts and distance, and keeps both in the values', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        const [cluster] = inventory.colorClusters.clusters

        assert.equal(inventory.colorClusters.threshold, 3)
        assert.equal(inventory.colorClusters.clusters.length, 1)
        assert.deepEqual([cluster.representative, cluster.count], ['#67e8f9', 3])
        assert.deepEqual(cluster.members.map(member => [member.value, member.count, member.deltaE]), [['#67e8f9', 2, 0], ['#5ddef4', 1, 2.78]])
        assert.deepEqual(inventory.values.color.filter(entry => ['#67e8f9', '#5ddef4'].includes(entry.value)).map(entry => [entry.value, entry.count]), [['#67e8f9', 2], ['#5ddef4', 1]])
    })

    it('splits the cluster when the threshold goes below their distance, and joins distant colors only with a huge one', async () => {
        const strict = await new RepoAudit().run(FIXTURE, { colorThreshold: 2.5 })
        const loose = await new RepoAudit().run(FIXTURE, { colorThreshold: 100 })

        assert.deepEqual(strict.colorClusters.clusters, [])
        assert.ok(loose.colorClusters.clusters.some(cluster => cluster.members.length > 2))
    })

    it('never clusters colors that differ in alpha, whatever the threshold', async () => {
        const inventory = await new RepoAudit().run(FIXTURE, { colorThreshold: 100 })

        const withAlpha = inventory.colorClusters.clusters.flatMap(cluster => cluster.members).filter(member => member.value.startsWith('rgb('))

        assert.deepEqual(inventory.values.color.filter(entry => entry.value.startsWith('rgb(')).map(entry => entry.value).sort(), ['rgb(0 0 0 / 0.5)', 'rgb(0 0 0 / 0.7)'])
        assert.equal(withAlpha.length, 0)
    })

    it('lists font sizes as a scale sorted by magnitude with counts', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.deepEqual(inventory.scales.fontSize, [{ value: '10px', count: 1 }, { value: '11px', count: 1 }, { value: '12px', count: 2 }, { value: '13px', count: 1 }])
    })

    it('flags the HSL triple used as a bare color, the unused variable and the unused .dark block, with locations', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.deepEqual(inventory.problems.map(problem => [problem.kind, problem.subject, problem.file, problem.line]), [
            ['invalid-color-variable', '--foreground', 'app/globals.css', 2],
            ['invalid-color-variable', '--foreground', 'app/globals.css', 8],
            ['unused-variable', '--spare', 'app/globals.css', 4],
            ['unused-theme-block', '.dark', 'app/globals.css', 7],
        ])
        assert.match(inventory.problems[0].explanation, /components\/Card\.tsx:3/)
    })

    it('does not flag --primary: it is only used inside hsl()', async () => {
        const inventory = await new RepoAudit().run(FIXTURE)

        assert.equal(inventory.problems.some(problem => problem.subject === '--primary'), false)
    })

    it('gives the same inventory on every run', async () => {
        const first = await new RepoAudit().run(FIXTURE)
        const second = await new RepoAudit().run(FIXTURE)

        assert.equal(JSON.stringify(second), JSON.stringify(first))
    })
})
