import type { ComponentType } from 'react'
import { exampleSource } from '../lib/componentManifests'

/**
 * Renders an example of toto-design live, in a box with a fixed height, with its source under it.
 * The example is the real file of the package: an example that does not compile breaks the build.
 */
export async function LiveExample({ title, file }: { title: string, file: string }) {

    const Example = ((await import(`../../../packages/toto-design/examples/${file}`)) as { default: ComponentType }).default

    return (
        <figure className="mb-6">
            <figcaption className="mb-2 text-lg font-semibold text-inverse">{title}</figcaption>
            <div className="ds-example relative h-96 overflow-hidden rounded-lg border border-light"><Example /></div>
            <pre className="mt-2 overflow-x-auto rounded-lg bg-surface-shade p-4 text-lg text-default">{exampleSource(file)}</pre>
        </figure>
    )
}
