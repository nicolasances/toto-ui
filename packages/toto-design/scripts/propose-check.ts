import { readFileSync } from 'node:fs'
import { InventoryReader } from './propose/InventoryReader.js'
import { ProposalCoverage } from './propose/ProposalCoverage.js'

/** Usage: tsx scripts/propose-check.ts <inventory.json> [tokens-proposal.md]. Validates the inventory version and, given a proposal, that it accounts for every value. */
function main(): void {

    const [inventoryPath, proposalPath] = process.argv.slice(2)

    if (!inventoryPath) {
        console.error('Usage: propose-check <inventory.json> [tokens-proposal.md]')
        process.exit(2)
    }

    const inventory = new InventoryReader().parse(readFileSync(inventoryPath, 'utf8'))

    if (!proposalPath) return console.log(`Inventory OK (schemaVersion ${inventory.schemaVersion}).`)

    const missing = new ProposalCoverage().missing(inventory, readFileSync(proposalPath, 'utf8'))

    if (missing.length === 0) return console.log('Proposal accounts for every inventory value.')

    console.error(`Proposal does not account for ${missing.length} value(s):`)
    missing.forEach(m => console.error(`  ${m.kind}: ${m.value}`))
    process.exit(1)
}

main()
