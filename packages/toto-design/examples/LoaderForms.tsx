import { Loader, Stack } from 'toto-design'

/** The bar with its label, and the spinner in both sizes. Pass the label in the language of the app. */
export default function LoaderForms() {

    return (
        <Stack gap="6">
            <Loader label="Loading your lessons…" />
            <Loader form="spinner" size="m" label="Loading your lessons…" />
            <Loader form="spinner" size="s" label="Verifying…" />
        </Stack>
    )
}
