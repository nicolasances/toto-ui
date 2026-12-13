import Link from 'next/link'
import { manifestsByFamily } from '../../../lib/componentManifests'

export const metadata = { title: 'Components - Toto design system' }

/**
 * The Components page. Generated at build time from the component manifests of toto-design.
 */
export default function ComponentsPage() {

    return (
        <main className="mx-auto max-w-5xl p-6">
            <h1 className="mb-2 text-4xl font-bold text-inverse">Components</h1>
            <p className="mb-8 text-lg text-inverse">Check here before writing any UI. Each component has its own page with live examples.</p>

            {manifestsByFamily().map(({ family, manifests }) => (
                <section key={family} className="mb-10">
                    <h2 className="text-3xl font-bold text-inverse">{family}</h2>
                    <ul className="mt-4 rounded-lg bg-surface-light p-4 text-default">
                        {manifests.map(manifest => (
                            <li key={manifest.name} className="py-2">
                                <Link href={`/components/${manifest.name}`} className="text-xl font-semibold underline">{manifest.name}</Link>
                                <p className="text-lg">{manifest.purpose}</p>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </main>
    )
}
