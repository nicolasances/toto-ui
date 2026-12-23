'use client'

import { useState } from 'react'
import { List, ListItem, SearchInput, Stack } from 'toto-design'

const repos = ['ape-ui', 'toto-ui', 'tome', 'toto-react']

/** A search field that filters a list. The app owns the text; pressing "/" anywhere on the page focuses the field. */
export default function SearchInputBasic() {

    const [text, setText] = useState('')
    const matches = repos.filter(name => name.includes(text.trim().toLowerCase()))

    return (
        <Stack gap="4">
            <SearchInput aria-label="Find a repository" value={text} onChange={event => setText(event.target.value)} />
            <List>
                {matches.map(name => <ListItem key={name} title={name} />)}
            </List>
        </Stack>
    )
}
