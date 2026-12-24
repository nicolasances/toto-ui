import { Icon, Stack, TextInput } from 'toto-design'

/** The subtle variant, for a value that is already right most of the time. Prefill it, and show the error or disabled state like any other input. */
export default function TextInputSubtle() {

    return (
        <Stack gap="6">
            <TextInput variant="subtle" label="Base branch" defaultValue="main" leadingIcon={<Icon src="/icons/repo.svg" />} helperText="The repo's default branch. Type another one to override it." />
            <TextInput variant="subtle" label="Base branch" defaultValue="mian" leadingIcon={<Icon src="/icons/repo.svg" />} error="This branch does not exist in the repo." />
            <TextInput variant="subtle" label="Base branch" defaultValue="main" leadingIcon={<Icon src="/icons/repo.svg" />} disabled />
            <div className="bg-surface-accent p-4 rounded-lg">
                <TextInput variant="subtle" tone="on-dark" label="Base branch" defaultValue="main" leadingIcon={<Icon src="/icons/repo.svg" />} helperText="The repo's default branch." />
            </div>
        </Stack>
    )
}
