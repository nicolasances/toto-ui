import { Stack, TextInput } from 'toto-design'

/** An error makes the input invalid: red border, message under it, announced by screen readers. Required and disabled inputs. */
export default function TextInputStates() {

    return (
        <Stack gap="6">
            <TextInput label="Email" type="email" defaultValue="anna@" error="Enter a full email address, like anna@example.com." />
            <TextInput label="Topic name" required placeholder="e.g. The French Revolution" />
            <TextInput label="Language" defaultValue="Danish" disabled helperText="Set when the topic was created." />
        </Stack>
    )
}
