import { Row } from 'toto-design'

/** Items in a line, pushed to both ends, wrapping on narrow screens. */
export default function RowBasic() {

    return (
        <Row gap="3" justify="between" wrap>
            <span>Lesson 4</span>
            <span>12 minutes</span>
        </Row>
    )
}
