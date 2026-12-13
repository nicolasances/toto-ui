import { Section, Stack } from 'toto-design'

/** Two sections, one with a title and one without. */
export default function SectionBasic() {

    return (
        <Stack gap="0">
            <Section title="Today">
                <span>Two lessons planned.</span>
            </Section>
            <Section>
                <span>A section without a heading.</span>
            </Section>
        </Stack>
    )
}
