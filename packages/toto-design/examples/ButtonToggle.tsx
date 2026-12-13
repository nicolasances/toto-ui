'use client'

import { useState } from 'react'
import { Button, Icon } from 'toto-design'

/** filled doubles as the selected state of a toggle. onClick needs a client component; Button itself does not. */
export default function ButtonToggle() {

    const [selected, setSelected] = useState(false)

    return <Button variant={selected ? 'filled' : 'primary'} icon={<Icon src="/icons/check.svg" />} aria-label="Mark as known" aria-pressed={selected} onClick={() => setSelected(!selected)} />
}
