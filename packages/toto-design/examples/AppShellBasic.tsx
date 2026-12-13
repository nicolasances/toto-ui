import { AppShell, Screen, Stack } from 'toto-design'

/** A screen with a header and a footer. The content scrolls under the footer and fades out above it. */
export default function AppShellBasic() {

    return (
        <AppShell header={<Screen>Practice</Screen>} footer={<Screen>Footer</Screen>}>
            <Screen>
                <Stack gap="4">
                    {Array.from({ length: 20 }, (_, index) => <span key={index}>Lesson {index + 1}</span>)}
                </Stack>
            </Screen>
        </AppShell>
    )
}
