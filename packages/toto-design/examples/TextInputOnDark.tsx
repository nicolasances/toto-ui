import { Stack, TextArea, TextInput } from 'toto-design'

/** Inputs on a dark background, e.g. a dialog on an overlay: tone="on-dark" makes the label, text, placeholder, helper text and error readable. */
export default function TextInputOnDark() {

    return (
        <div className="bg-surface-accent p-4 rounded-lg">
            <Stack gap="6">
                <TextInput tone="on-dark" label="Base branch" placeholder="main" helperText="The branch the task starts from." />
                <TextInput tone="on-dark" label="Repository" required defaultValue="toto-ui/" error="Enter the name of a repository, like toto-ui." />
                <TextArea tone="on-dark" label="Notes" placeholder="Anything the agent should know" rows={3} />
            </Stack>
        </div>
    )
}
