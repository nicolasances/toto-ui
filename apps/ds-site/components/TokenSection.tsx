import type { ReactNode } from 'react'

/**
 * A titled block of the Tokens page.
 */
export function TokenSection({ id, title, note, children }: { id: string, title: string, note?: string, children: ReactNode }) {

    return (
        <section id={id} className="mb-10 scroll-mt-6">
            <h2 className="text-3xl font-bold text-inverse">{title}</h2>
            {note && <p className="mt-1 text-lg text-inverse">{note}</p>}
            <div className="mt-4 overflow-x-auto rounded-lg bg-surface-light p-4 text-default">{children}</div>
        </section>
    )
}
