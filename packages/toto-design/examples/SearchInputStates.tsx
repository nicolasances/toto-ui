import { SearchInput, Stack } from 'toto-design'

/** The states: the default, a changed placeholder, a second field on the same page without the shortcut, and disabled. */
export default function SearchInputStates() {

    return (
        <Stack gap="4">
            <SearchInput aria-label="Find a repository" />
            <SearchInput aria-label="Find a branch" placeholder="Find a branch" shortcut={false} />
            <SearchInput aria-label="Find a repository" defaultValue="toto" shortcut={false} />
            <SearchInput aria-label="Find a repository" disabled />
        </Stack>
    )
}
