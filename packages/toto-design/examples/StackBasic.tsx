import { Stack } from 'toto-design'

/** Three lines of text one under the other, with a gap from the spacing scale. */
export default function StackBasic() {

    return (
        <Stack gap="2">
            <span>Warm up</span>
            <span>Practice</span>
            <span>Review</span>
        </Stack>
    )
}
