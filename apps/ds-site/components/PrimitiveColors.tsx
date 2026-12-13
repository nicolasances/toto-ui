import { primitiveColorGroups, shortName } from '../lib/tokenCatalog'

/**
 * The primitive palette. Apps cannot use these, so there are no names to copy.
 */
export function PrimitiveColors() {

    return (
        <div>
            <p className="mb-4 inline-block rounded-md bg-surface-highlight px-2 py-1 font-semibold">Not available to apps: use the semantic colors above.</p>
            {primitiveColorGroups().map(({ group, entries }) => (
                <div key={group} className="mb-4 last:mb-0">
                    <h3 className="mb-2 text-xl font-semibold">{group}</h3>
                    <ul className="grid grid-cols-3 gap-3 md:grid-cols-6 lg:grid-cols-8">
                        {entries.map(entry => (
                            <li key={entry.name} className="text-sm">
                                <span aria-hidden className="block h-10 rounded-md border border-default" style={{ background: entry.value }} />
                                <span className="mt-1 block font-semibold">{shortName(entry)}</span>
                                <span className="block break-all text-secondary">{entry.value}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            ))}
        </div>
    )
}
