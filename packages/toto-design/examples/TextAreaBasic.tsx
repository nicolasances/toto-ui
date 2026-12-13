import { Stack, TextArea } from 'toto-design'

/** Grows with its content from rows to maxRows, then scrolls. With autoGrow off it keeps its rows. */
export default function TextAreaBasic() {

    return (
        <Stack gap="6">
            <TextArea label="Your answer" rows={3} maxRows={10} placeholder="Explain it in your own words" helperText="It grows as you type." />
            <TextArea label="Notes" rows={4} autoGrow={false} defaultValue="A fixed-height text area keeps its four rows and scrolls when the text is longer." />
            <TextArea label="Summary" error="Write at least one sentence." />
        </Stack>
    )
}
