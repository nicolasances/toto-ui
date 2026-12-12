import assert from 'node:assert/strict'
import { ColorClusterer } from '../../src/cluster/ColorClusterer.js'
import { ValueEntry } from '../../src/model/inventory.js'

/** Builds a color entry with the given count. Locations are not relevant to clustering. */
function color(value: string, count: number): ValueEntry {

    return { value, count, sources: ['css'], locations: [] }
}

describe('ColorClusterer', () => {

    it('groups colors closer than the threshold and picks the most used as representative', () => {
        const clusters = new ColorClusterer().cluster([color('#5ddef4', 2), color('#67e8f9', 5)], 3)

        assert.equal(clusters.length, 1)
        assert.equal(clusters[0].representative, '#67e8f9')
        assert.equal(clusters[0].count, 7)
        assert.deepEqual(clusters[0].members.map(member => [member.value, member.count]), [['#67e8f9', 5], ['#5ddef4', 2]])
    })

    it('gives the representative a distance of 0 and the others their distance to it', () => {
        const [cluster] = new ColorClusterer().cluster([color('#5ddef4', 2), color('#67e8f9', 5)], 3)

        assert.equal(cluster.members[0].deltaE, 0)
        assert.ok(cluster.members[1].deltaE > 0 && cluster.members[1].deltaE < 3)
    })

    it('keeps colors apart on the other side of the threshold', () => {
        const colors = [color('#5ddef4', 2), color('#67e8f9', 5)]

        assert.equal(new ColorClusterer().cluster(colors, 1).length, 0)
        assert.equal(new ColorClusterer().cluster(colors, 3).length, 1)
    })

    it('never groups colors that differ only in alpha', () => {
        const clusters = new ColorClusterer().cluster([color('rgb(0 0 0 / 0.5)', 4), color('rgb(0 0 0 / 0.7)', 3), color('#000000', 9)], 100)

        assert.deepEqual(clusters, [])
    })

    it('groups the same color written in different syntaxes when the alpha is the same', () => {
        const [cluster] = new ColorClusterer().cluster([color('#000000', 1), color('rgb(0 0 1)', 3)], 3)

        assert.equal(cluster.representative, 'rgb(0 0 1)')
        assert.equal(cluster.members.length, 2)
    })

    it('ignores colors it cannot read and lists no cluster of a single color', () => {
        const clusters = new ColorClusterer().cluster([color('hsl(var(--primary))', 3), color('transparent', 1), color('#123456', 1)], 3)

        assert.deepEqual(clusters, [])
    })

    it('is stable: same count falls back to the value order, and clusters are sorted by total count then representative', () => {
        const clusters = new ColorClusterer().cluster([color('#fffffe', 1), color('#ffffff', 1), color('#000001', 5), color('#000000', 4)], 3)

        assert.deepEqual(clusters.map(cluster => cluster.representative), ['#000001', '#fffffe'])
        assert.deepEqual(clusters[1].members.map(member => member.value), ['#fffffe', '#ffffff'])
    })
})
