'use client'

import { useState } from 'react'
import { Icon, Row, SelectButton } from 'toto-design'

const repos = ['ape-ui', 'toto-ui', 'tome']

/** A row of options where one is selected. The app owns the selection; clicking the selected one here deselects it. onClick needs a client component; SelectButton itself does not. */
export default function SelectButtonRow() {

    const [repo, setRepo] = useState<string | null>('ape-ui')

    return (
        <Row gap="2" wrap>
            {repos.map(name => <SelectButton key={name} label={name} icon={<Icon src="/icons/repo.svg" />} selected={repo === name} onClick={() => setRepo(repo === name ? null : name)} />)}
        </Row>
    )
}
