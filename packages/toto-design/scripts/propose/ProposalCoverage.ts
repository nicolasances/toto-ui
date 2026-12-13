import type { InventoryValues } from './InventoryReader.js'

/** An inventory value the proposal does not mention. */
export interface MissingValue {
    kind: string
    value: string
}

/** Checks that every inventory value is either mapped to a token or listed as dropped: it must appear in backticks in the proposal. */
export class ProposalCoverage {

    missing(inventory: InventoryValues, proposal: string): MissingValue[] {

        const missing: MissingValue[] = []

        for (const [kind, entries] of Object.entries(inventory.values)) {
            for (const entry of entries) {
                if (!proposal.includes('`' + entry.value + '`')) missing.push({ kind, value: entry.value })
            }
        }

        return missing
    }
}
