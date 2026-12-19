import type { ComponentType } from 'react'
import { exampleSource } from '../lib/componentManifests'
import { CodeBlock } from './CodeBlock'

/**
 * Renders an example of toto-design live, in a box with a fixed height, with its source under it.
 * The example is the real file of the package: an example that does not compile breaks the build.
 */
export async function LiveExample({ title, file }: { title: string, file: string }) {

    const Example = ((await import(`../../../packages/toto-design/examples/${file}`)) as { default: ComponentType }).default

    return (
        <figure className="flex flex-col gap-2">
            <figcaption className="text-lg font-semibold text-primary">{title}</figcaption>
            <div className="ds-example relative overflow-hidden rounded-lg border border-default"><Example /></div>
            <CodeBlock code={exampleSource(file)} />
        </figure>
    )
}
