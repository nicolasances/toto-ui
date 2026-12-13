import { Stack, TextInput } from 'toto-design'

/** A labelled input with a helper text, and the underline variant. The label is tied to the input and the helper text describes it. */
export default function TextInputBasic() {

    return (
        <Stack gap="6">
            <TextInput label="Source URL" type="url" placeholder="https://" helperText="A web page or a YouTube video." />
            <TextInput variant="underline" label="Your answer" placeholder="Type the word" />
        </Stack>
    )
}
