import { Button, Icon, Row, Stack } from 'toto-design'

/** The three variants, round, in both sizes. An icon-only button always has an aria-label. */
export default function ButtonVariants() {

    return (
        <Stack gap="4">
            <Row gap="4">
                <Button icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Next" />
                <Button variant='secondary' icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Next" />
                <Button variant="filled" icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Next" />
                <Button variant="ghost" icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Next" />
            </Row>
            <Row gap="4">
                <Button size="s" icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Next" />
                <Button size="s" variant="secondary" icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Next" />
                <Button size="s" variant="filled" icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Next" />
                <Button size="s" variant="ghost" icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Next" />
            </Row>
        </Stack>
    )
}
