import { List, Stack } from 'toto-design'

/** While loading, skeleton rows replace the items and the list is announced as busy. With no items, the empty state shows. */
export default function ListStates() {

    return (
        <Stack gap="6">
            <List loading loadingLabel="Loading sources" />
            <List empty="No sources yet. Add a web page or a video to start." />
        </Stack>
    )
}
