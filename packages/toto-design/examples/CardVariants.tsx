import { Card, CardHeader, Stack } from 'toto-design'

/** The four variants. subtle is the default; filled stands out; outlined is the lightest; raised is lighter than the page. */
export default function CardVariants() {

    return (
        <Stack gap="4">
            <Card>
                <CardHeader title="Subtle" />
                <p>The default card: a faint fill and a faint border.</p>
            </Card>
            <Card variant="filled">
                <CardHeader title="Filled" />
                <p>A stronger fill, for the block that matters most on the screen.</p>
            </Card>
            <Card variant="raised">
                <CardHeader title="Raised" />
                <p>A surface lighter than the page, for a card that holds a list.</p>
            </Card>
            <Card variant="outlined" padding="6">
                <CardHeader title="Outlined, roomier" />
                <p>A border only, here with the larger padding.</p>
            </Card>
        </Stack>
    )
}
