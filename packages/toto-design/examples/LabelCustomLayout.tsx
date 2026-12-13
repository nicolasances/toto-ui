import { Label, Row, Stack, TextInput } from 'toto-design'

/** Label on its own, for a layout TextInput does not cover: one label for a group of small inputs. */
export default function LabelCustomLayout() {

    return (
        <Stack gap="2">
            <Label htmlFor="birth-day">Date of birth</Label>
            <Row gap="2">
                <TextInput id="birth-day" aria-label="Day" placeholder="DD" inputMode="numeric" maxLength={2} />
                <TextInput aria-label="Month" placeholder="MM" inputMode="numeric" maxLength={2} />
                <TextInput aria-label="Year" placeholder="YYYY" inputMode="numeric" maxLength={4} />
            </Row>
        </Stack>
    )
}
