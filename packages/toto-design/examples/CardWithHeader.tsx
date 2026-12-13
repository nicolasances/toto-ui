import { Button, Card, CardHeader, Icon } from 'toto-design'

/** A header with an icon and trailing content, here a Button. The content below is free. */
export default function CardWithHeader() {

    return (
        <Card>
            <CardHeader title="Grammar: past tense" icon={<Icon src="/icons/book.svg" />} trailing={<Button size="s" variant="ghost" icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Open grammar" />} />
            <p>12 exercises, 4 done. Regular verbs add -ede or -te.</p>
        </Card>
    )
}
