import { Button, Icon, Row } from 'toto-design'

/** Disabled buttons are faded. Loading buttons show a ring, block clicks and keep their size. */
export default function ButtonStates() {

    return (
        <Row gap="4" wrap>
            <Button disabled icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Next" />
            <Button disabled label="Save" />
            <Button loading icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Next" />
            <Button loading label="Saving" />
        </Row>
    )
}
