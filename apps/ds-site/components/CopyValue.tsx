'use client'

import { useState } from 'react'

/**
 * A token name that is copied to the clipboard when clicked.
 */
export function CopyValue({ value }: { value: string }) {

    const [copied, setCopied] = useState(false)

    const copy = async () => {
        await navigator.clipboard.writeText(value)
        setCopied(true)
        setTimeout(() => setCopied(false), 1500)
    }

    return (
        <button type="button" onClick={copy} title="Copy" className="rounded-sm bg-surface-shade px-1-5 py-0-5 text-left text-sm font-medium text-default hover:bg-surface-subtle focus-visible:outline focus-visible:outline-2">
            {value}
            <span role="status" className="ml-1-5 text-secondary">{copied ? 'Copied' : ''}</span>
        </button>
    )
}
