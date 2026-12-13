import { AppShell, Screen } from 'toto-design'

/** With a sidebar, the shell shows it as a left column from the lg breakpoint up and hides the header there. */
export default function AppShellWithSidebar() {

    return (
        <AppShell header={<Screen>Practice</Screen>} sidebar={<Screen>Menu</Screen>}>
            <Screen>Content next to the sidebar.</Screen>
        </AppShell>
    )
}
