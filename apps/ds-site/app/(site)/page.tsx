import Link from 'next/link'
import { Button, Screen, Stack } from 'toto-design'
import { CodeBlock } from '../../components/CodeBlock'
import { PageTitle } from '../../components/PageTitle'
import { Panel } from '../../components/Panel'
import { totoDesignVersion } from '../../lib/totoDesignPackage'

/** The getting started steps. Kept in step with the toto-design README. */
const STEPS = [
    { title: 'Install the package', code: 'npm install toto-design' },
    { title: 'Import the styles once, in the root layout', code: "import 'toto-design/styles.css'" },
    { title: 'Add the Tailwind preset, to style app code with the tokens', code: "// tailwind.config.js\nmodule.exports = {\n    presets: [require('toto-design/tailwind-preset')],\n    content: ['./app/**/*.{ts,tsx}'],\n}" },
    { title: 'Start every screen (layout.tsx) from AppShell', code: "import { AppShell, Screen } from 'toto-design'\n\n<AppShell header={<Screen>Title</Screen>}>\n    <Screen>Content</Screen>\n</AppShell>" },
]

/** The pages to explore from the home page. */
const PAGES = [
    { label: 'Tokens', href: '/tokens', description: 'Colors, type, spacing and the other values, with their CSS variables and Tailwind classes.' },
    { label: 'Components', href: '/components', description: 'Every component, with live examples, props and when to use it.' },
    { label: 'Layout', href: '/layout', description: 'AppShell on a phone and on a desktop, and the layout primitives.' },
]

/**
 * The home page: what the design system is, how to start using it, and where to go next.
 */
export default function HomePage() {

    return (
        <Screen>
            <Stack gap="6">
                <PageTitle title="Toto Design System" icon={{src: "/logos/fire-monkey.svg", size: "3xl"}}>
                    <div className='flex flex-col items-start'>
                        <span>Tokens and React Components for apps in the Toto Ecosystem.</span>
                        <div className='flex mt-2 bg-surface-accent rounded rounded-full text-sm px-4 py-1 text-accent'>toto-design v.{totoDesignVersion()}</div>
                    </div>
                </PageTitle>

                <Panel title="Getting started">
                    <ol className="flex list-decimal flex-col gap-4 pl-6 text-lg">
                        {STEPS.map(step => (
                            <li key={step.title}>
                                <p className="mb-2">{step.title}</p>
                                <CodeBlock code={step.code} />
                            </li>
                        ))}
                    </ol>
                </Panel>

                <Panel title="Explore">
                    <ul className="flex flex-col gap-3 text-lg">
                        {PAGES.map(page => (
                            <li key={page.href}>
                                <div className='flex items-center'>
                                    <Link href={page.href}><Button label={page.label} /></Link>
                                    <p className="ml-4">{page.description}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </Panel>
            </Stack>
        </Screen>
    )
}
