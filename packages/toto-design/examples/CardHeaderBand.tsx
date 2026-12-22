import { Card, CardHeader, Icon } from 'toto-design'

/** A band header with a subtitle, on content that is not a list. The band stretches to the edges of the card; the text below keeps the normal padding. */
export default function CardHeaderBand() {

    return (
        <Card variant="outlined">
            <CardHeader band title="Grammar: past tense" subtitle="12 exercises" icon={<Icon src="/icons/book.svg" />} />
            <p>4 done. Regular verbs add -ede or -te.</p>
        </Card>
    )
}
