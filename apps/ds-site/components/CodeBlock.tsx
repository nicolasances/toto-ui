/**
 * A block of source code, as shown under the examples and in the getting started steps.
 */
export function CodeBlock({ code }: { code: string }) {

    return <pre className="overflow-x-auto rounded-lg bg-state-hover p-4 text-base text-primary [scrollbar-width:none]">{code}</pre>
}
