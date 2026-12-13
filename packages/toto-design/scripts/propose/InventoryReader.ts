/** The inventory schema version this reader understands. Must match SCHEMA_VERSION of toto-design-audit. */
export const SUPPORTED_SCHEMA_VERSION = 4

/** A value of the inventory, reduced to what the proposal needs. */
export interface InventoryValue {
    value: string
    count: number
}

/** The part of inventory.json the proposal depends on. Extra fields are kept as they are. */
export interface InventoryValues {
    schemaVersion: number
    values: Record<string, InventoryValue[]>
}

/** The inventory has a schemaVersion this reader does not know. */
export class UnknownSchemaVersionError extends Error {

    constructor(found: unknown) {
        super(`Cannot read this inventory: schemaVersion is ${String(found)}, this skill supports schemaVersion ${SUPPORTED_SCHEMA_VERSION}. Update the propose-tokens skill or re-run toto-design-audit.`)
        this.name = new.target.name
    }
}

/** Parses inventory.json and refuses versions it does not know. */
export class InventoryReader {

    parse(json: string): InventoryValues {

        const inventory = JSON.parse(json) as InventoryValues

        if (inventory.schemaVersion !== SUPPORTED_SCHEMA_VERSION) throw new UnknownSchemaVersionError(inventory.schemaVersion)

        return inventory
    }
}
