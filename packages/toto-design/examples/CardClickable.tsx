'use client'

import { Card, CardHeader, Icon } from 'toto-design'

/** With onClick the whole card is a button: it reacts to Enter and Space and shows a focus ring. It must not contain other buttons. */
export default function CardClickable() {

    return (
        <Card onClick={() => window.alert('Opening module 3')}>
            <CardHeader title="Module 3: At the café" icon={<Icon src="/icons/book.svg" />} as="h3" />
            <p>Order food and drinks, ask for the bill.</p>
        </Card>
    )
}
