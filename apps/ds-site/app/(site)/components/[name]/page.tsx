import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Screen, Stack } from 'toto-design'
import { LiveExample } from '../../../../components/LiveExample'
import { BulletList, MigrationTable, PropsTable } from '../../../../components/ManifestTables'
import { PageTitle } from '../../../../components/PageTitle'
import { Panel } from '../../../../components/Panel'
import { allManifests, manifestByName } from '../../../../lib/componentManifests'

export const dynamicParams = false

/** One page per manifest. */
export function generateStaticParams() {

    return allManifests().map(manifest => ({ name: manifest.name }))
}

export async function generateMetadata({ params }: { params: Promise<{ name: string }> }) {

    return { title: `${(await params).name} - Toto Design System` }
}

/**
 * The page of one component. Generated at build time from its manifest.
 */
export default async function ComponentPage({ params }: { params: Promise<{ name: string }> }) {

    const manifest = manifestByName((await params).name)

    if (!manifest) notFound()

    return (
        <Screen>
            <Stack gap="6">
                <Stack gap="2">
                    <div className="flex"><Link href="/components" className="text-base text-on-accent bg-surface-accent hover:bg-surface-highlight hover:text-primary px-4 py-1 rounded-full">Components</Link></div>
                    <PageTitle title={manifest.name}>{manifest.purpose}</PageTitle>
                </Stack>

                <Panel title="Examples">
                    <Stack gap="6">{manifest.examples.map(example => <LiveExample key={example.file} title={example.title} file={example.file} />)}</Stack>
                </Panel>

                <Panel title="Props"><PropsTable props={manifest.props} /></Panel>

                {manifest.variants.length > 0 && (
                    <Panel title="Variants">
                        <ul className="text-lg">{manifest.variants.map(variant => <li key={variant.name}><strong>{variant.name}</strong>: {variant.description}</li>)}</ul>
                    </Panel>
                )}

                {manifest.migration && manifest.migration.length > 0 && (
                    <Panel title="Migrating from older components"><MigrationTable rules={manifest.migration} /></Panel>
                )}

                <Panel title="Usage">
                    <BulletList title="When to use" items={manifest.whenToUse} />
                    <BulletList title="When not to use" items={manifest.whenNotToUse.map(rule => `${rule.when} Use ${rule.useInstead}.`)} />
                    <BulletList title="Do" items={manifest.dos} />
                    <BulletList title="Don't" items={manifest.donts} />
                </Panel>
            </Stack>
        </Screen>
    )
}
