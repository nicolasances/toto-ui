import { Icon, Row } from 'toto-design'

/** Icons take the current text color by default, or a text color token. Without a label they are decorative. */
export default function IconBasic() {

    return (
        <Row gap="4">
            <Icon src="/icons/arrow-right.svg" />
            <Icon src="/icons/check.svg" color="highlight" label="Done" />
            <Icon src="/icons/check.svg" size="s" color="brand" />
        </Row>
    )
}
