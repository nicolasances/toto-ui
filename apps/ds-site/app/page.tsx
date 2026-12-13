import Link from 'next/link'
import * as totoDesign from 'toto-design'

/**
 * Placeholder home page. Proves that toto-design resolves through the workspace link.
 */
export default function HomePage() {

    const exportCount = Object.keys(totoDesign).length

    return (
        <main>
            <h1>Toto design system</h1>
            <p>toto-design is linked from the workspace and currently exports {exportCount} components.</p>
            <Link href="/tokens">Tokens</Link>{' '}
            <Link href="/components">Components</Link>{' '}
            <Link href="/layout">Layout</Link>
        </main>
    )
}
