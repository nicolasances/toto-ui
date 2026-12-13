/**
 * A block of source code, as shown under the examples and in the getting started steps.
 */
export function CodeBlock({ code }: { code: string }) {

    return <pre className="overflow-x-auto rounded-lg bg-surface-shade p-4 text-base text-default">{code}</pre>
}
