import { notFound } from 'next/navigation'
import AppShellBasic from '../../../../../../../packages/toto-design/examples/AppShellBasic'
import AppShellWithSidebar from '../../../../../../../packages/toto-design/examples/AppShellWithSidebar'

const EXAMPLES = { basic: AppShellBasic, sidebar: AppShellWithSidebar }

export const dynamicParams = false

export function generateStaticParams() {

    return Object.keys(EXAMPLES).map(example => ({ example }))
}

/**
 * An AppShell example on its own, full viewport. The Layout page shows it in iframes, so that the viewport (and with it the lg breakpoint) is the size of the frame.
 */
export default async function FramePage({ params }: { params: Promise<{ example: string }> }) {

    const Example = EXAMPLES[(await params).example as keyof typeof EXAMPLES]

    if (!Example) notFound()

    return <Example />
}
