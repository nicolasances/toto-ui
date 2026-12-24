'use client'

import { Icon, Notification, Stack } from 'toto-design'

/** The four variants. They stay on screen here (duration null) so they can be compared. In an app, only one is shown at a time. */
export default function NotificationVariants() {

    return (
        <Stack gap="3">
            <Notification title="Task started" detail="ape-ui #7" icon={<Icon src="/icons/play.svg" />} duration={null} onClose={() => { }} />
            <Notification variant="success" title="Task done" detail="ape-ui #7" duration={null} onClose={() => { }} />
            <Notification variant="danger" title="Couldn't refresh" icon={<Icon src="/icons/refresh.svg" />} action={{ label: 'Try again', onClick: () => { } }} duration={null} onClose={() => { }} />
            <Notification variant="warning" title="Offline" detail="Changes are saved on this device" duration={null} onClose={() => { }} />
        </Stack>
    )
}
