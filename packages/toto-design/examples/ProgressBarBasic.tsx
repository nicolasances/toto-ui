import { ProgressBar, Stack } from 'toto-design'

/** Both sizes. The number is hidden unless showValue is set. */
export default function ProgressBarBasic() {

    return (
        <Stack gap="4">
            <ProgressBar value={7} max={20} showValue label="Lessons completed" />
            <ProgressBar value={7} max={20} label="Lessons completed" />
            <ProgressBar value={12} max={20} size="s" label="Topic progress" />
        </Stack>
    )
}
