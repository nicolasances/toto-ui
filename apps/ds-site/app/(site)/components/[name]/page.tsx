import Link from 'next/link'
import { notFound } from 'next/navigation'
import { LiveExample } from '../../../../components/LiveExample'
import { BulletList, PropsTable } from '../../../../components/ManifestTables'
import { allManifests, manifestByName } from '../../../../lib/componentManifests'

export const dynamicParams = false

/** One page per manifest. */
export function generateStaticParams() {

    return allManifests().map(manifest => ({ name: manifest.name }))
}

export async function generateMetadata({ params }: { params: Promise<{ name: string }> }) {

    return { title: `${(await params).name} - Toto design system` }
}

/**
 * The page of one component. Generated at build time from its manifest.
 */
export default async function ComponentPage({ params }: { params: Promise<{ name: string }> }) {

    const manifest = manifestByName((await params).name)

    if (!manifest) notFound()

    return (
        <main className="mx-auto max-w-5xl p-6">
            <Link href="/components" className="text-lg text-inverse underline">Components</Link>
            <h1 className="mb-2 text-4xl font-bold text-inverse">{manifest.name}</h1>
            <p className="mb-8 text-lg text-inverse">{manifest.purpose}</p>

            <section className="mb-8 rounded-lg bg-surface-light p-4">
                <h2 className="mb-4 text-3xl font-bold text-default">Examples</h2>
                {manifest.examples.map(example => <LiveExample key={example.file} title={example.title} file={example.file} />)}
            </section>

            <section className="mb-8 rounded-lg bg-surface-light p-4">
                <h2 className="mb-4 text-3xl font-bold text-default">Props</h2>
                <PropsTable props={manifest.props} />
            </section>

            {manifest.variants.length > 0 && (
                <section className="mb-8 rounded-lg bg-surface-light p-4 text-default">
                    <h2 className="mb-4 text-3xl font-bold">Variants</h2>
                    <ul className="text-lg">{manifest.variants.map(variant => <li key={variant.name}><strong>{variant.name}</strong>: {variant.description}</li>)}</ul>
                </section>
            )}

            <section className="mb-8 grid gap-4 rounded-lg bg-surface-light p-4 text-default">
                <h2 className="text-3xl font-bold">Usage</h2>
                <BulletList title="When to use" items={manifest.whenToUse} />
                <BulletList title="When not to use" items={manifest.whenNotToUse.map(rule => `${rule.when} Use ${rule.useInstead}.`)} />
                <BulletList title="Do" items={manifest.dos} />
                <BulletList title="Don't" items={manifest.donts} />
            </section>
        </main>
    )
}
