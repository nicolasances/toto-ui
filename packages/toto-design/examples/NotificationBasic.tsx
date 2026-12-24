'use client'

import { useState } from 'react'
import { AppShell, Button, Icon, Notification } from 'toto-design'

/** The app decides when to show a notification, and stops rendering it in onClose. The slot of AppShell positions it. */
export default function NotificationBasic() {

    const [started, setStarted] = useState(false)

    return (
        <AppShell
            notification={started && (
                <Notification
                    title="Task started"
                    detail="ape-ui #7"
                    icon={<Icon src="/icons/play.svg" />}
                    action={{ label: 'View issue', href: '/issues/7' }}
                    onClose={() => setStarted(false)}
                />
            )}
            className='p-4'
        >
            <Button label="Start task" onClick={() => setStarted(true)} />
        </AppShell>
    )
}
