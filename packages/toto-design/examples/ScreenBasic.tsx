import { Screen, Stack } from 'toto-design'

/** The content of a page, padded and centered. */
export default function ScreenBasic() {

    return (
        <Screen>
            <Stack gap="3">
                <span>Good morning</span>
                <span>You have two lessons today.</span>
            </Stack>
        </Screen>
    )
}
