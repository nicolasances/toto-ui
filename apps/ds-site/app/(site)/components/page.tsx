import Link from 'next/link'
import { Screen, Stack } from 'toto-design'
import { PageTitle } from '../../../components/PageTitle'
import { Panel } from '../../../components/Panel'
import { manifestsByFamily } from '../../../lib/componentManifests'

export const metadata = { title: 'Components - Toto Design System' }

/**
 * The Components page. Generated at build time from the component manifests of toto-design.
 */
export default function ComponentsPage() {

    return (
        <Screen>
            <Stack gap="6">
                <PageTitle title="Components" icon={{src: "/icons/puzzle.svg", size: "xl"}}>
                    Check here before writing any UI. Each component has its own page with live examples.
                </PageTitle>

                {manifestsByFamily().map(({ family, manifests }) => (
                    <Panel key={family} title={family}>
                        <ul className="flex flex-col gap-3 text-lg">
                            {manifests.map(manifest => (
                                <li key={manifest.name}>
                                    <Link href={`/components/${manifest.name}`} className="text-xl font-semibold text-secondary hover:text-highlight">{manifest.name}</Link>
                                    <p className='text-base'>{manifest.purpose}</p>
                                </li>
                            ))}
                        </ul>
                    </Panel>
                ))}
            </Stack>
        </Screen>
    )
}
