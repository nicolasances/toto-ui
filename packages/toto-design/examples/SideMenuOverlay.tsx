'use client'

import { useState } from 'react'
import { Button, Icon, SideMenu, SideMenuItem, SideMenuSpacer, SideMenuToggle } from 'toto-design'

/** On phones: a menu Button (in AppShell's header) opens the overlay. Escape, a click on the backdrop or an item click close it; a toggle keeps it open. */
export default function SideMenuOverlay() {

    const [open, setOpen] = useState(false)
    const [active, setActive] = useState('Home')
    const [carMode, setCarMode] = useState(false)

    return (
        <>
            <Button icon={<Icon src="/icons/menu.svg" />} aria-label="Menu" variant="ghost" onClick={() => setOpen(true)} />
            <SideMenu label="Main" variant="overlay" open={open} onClose={() => setOpen(false)}>
                <SideMenuItem icon={<Icon src="/icons/home.svg" />} label="Home" active={active === 'Home'} onClick={() => setActive('Home')} />
                <SideMenuItem icon={<Icon src="/icons/book.svg" />} label="Modules" active={active === 'Modules'} onClick={() => setActive('Modules')} />
                <SideMenuSpacer />
                <SideMenuToggle icon={<Icon src="/icons/car.svg" />} label="Car mode" on={carMode} onClick={() => setCarMode(!carMode)} />
                <SideMenuItem icon={<Icon src="/icons/settings.svg" />} label="Settings" active={active === 'Settings'} onClick={() => setActive('Settings')} />
            </SideMenu>
        </>
    )
}
