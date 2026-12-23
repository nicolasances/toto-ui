'use client'

import { useState } from 'react'
import { Row, SearchInput, SelectButton, Stack } from 'toto-design'

const repos = ['ape-ui', 'toto-ui', 'tome']

/** The app adds its own suggestions on top of the input props: combobox attributes and key handling go straight to the input. The dropdown itself is not part of SearchInput. */
export default function SearchInputWithSuggestions() {

    const [text, setText] = useState('')
    const [repo, setRepo] = useState<string | null>(null)
    const suggestions = text ? repos.filter(name => name.includes(text.toLowerCase())) : []

    return (
        <Stack gap="3">
            <Row gap="2" wrap>
                {repos.map(name => <SelectButton key={name} label={name} selected={repo === name} onClick={() => setRepo(name)} />)}
            </Row>
            <SearchInput
                aria-label="Find a repository"
                role="combobox"
                aria-expanded={suggestions.length > 0}
                aria-controls="repo-suggestions"
                value={text}
                onChange={event => setText(event.target.value)}
                onKeyDown={event => { if (event.key === 'Escape') setText('') }}
            />
            <ul id="repo-suggestions" role="listbox" aria-label="Suggestions" hidden={suggestions.length === 0}>
                {suggestions.map(name => <li key={name} role="option" aria-selected={repo === name}>{name}</li>)}
            </ul>
        </Stack>
    )
}
