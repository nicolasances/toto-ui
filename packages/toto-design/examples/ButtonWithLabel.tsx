import { Button, Icon, Row, Stack } from 'toto-design'

/** With a label the button is a pill. The icon goes before the label, and a pill is as high as a round button of the same size. */
export default function ButtonWithLabel() {

    return (
        <Stack gap="4">
            <Row gap="4">
                <Button label="New review" icon={<Icon src="/icons/arrow-right.svg" />} />
                <Button variant="filled" label="Done" icon={<Icon src="/icons/check.svg" />} />
                <Button variant="ghost" label="Skip" />
                <Button icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Next" />
            </Row>
            <Row gap="4">
                <Button size="s" label="New review" icon={<Icon src="/icons/arrow-right.svg" />} />
                <Button size="s" variant="filled" label="Done" />
                <Button size="s" icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Next" />
            </Row>
        </Stack>
    )
}
