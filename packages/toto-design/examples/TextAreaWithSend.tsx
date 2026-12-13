'use client'

import { useState } from 'react'
import { Button, Icon, TextArea } from 'toto-design'

/** A send Button in the trailing slot stays next to the last line. Sending on Enter is app behavior, written by the app. */
export default function TextAreaWithSend() {

    const [text, setText] = useState('')

    return <TextArea aria-label="Translation" placeholder="Type the translation" value={text} onChange={event => setText(event.target.value)} trailing={<Button size="s" variant="ghost" icon={<Icon src="/icons/send.svg" />} aria-label="Send" disabled={!text.trim()} onClick={() => setText('')} />} />
}
