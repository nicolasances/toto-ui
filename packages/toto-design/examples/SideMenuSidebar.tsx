'use client'

import { useState } from 'react'
import { Icon, SideMenu, SideMenuFooter, SideMenuHeader, SideMenuItem, SideMenuSpacer, SideMenuToggle } from 'toto-design'

/** A sidebar like tome's: the app's brand block, the main items, a spacer, a setting and Settings at the bottom, then the app's user block. */
export default function SideMenuSidebar() {

    const [active, setActive] = useState('Home')
    const [carMode, setCarMode] = useState(false)

    return (
        <SideMenu label="Main">
            <SideMenuHeader>
                <strong>Tome</strong>
                <div>Danish · B1</div>
            </SideMenuHeader>
            <SideMenuItem icon={<Icon src="/icons/home.svg" />} label="Home" active={active === 'Home'} onClick={() => setActive('Home')} />
            <SideMenuItem icon={<Icon src="/icons/book.svg" />} label="Modules" active={active === 'Modules'} onClick={() => setActive('Modules')} />
            <SideMenuItem icon={<Icon src="/icons/search.svg" />} label="Analyze" active={active === 'Analyze'} onClick={() => setActive('Analyze')} />
            <SideMenuSpacer />
            <SideMenuToggle icon={<Icon src="/icons/car.svg" />} label="Car mode" on={carMode} onClick={() => setCarMode(!carMode)} />
            <SideMenuItem icon={<Icon src="/icons/settings.svg" />} label="Settings" active={active === 'Settings'} onClick={() => setActive('Settings')} />
            <SideMenuFooter>Signed in as Maja</SideMenuFooter>
        </SideMenu>
    )
}
