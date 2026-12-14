import { Icon, SideMenu, SideMenuGroup, SideMenuItem } from 'toto-design'

/** Navigation made of links, with a group. In a Next app, pass as={Link} so navigation stays inside the app; here plain links are used. */
export default function SideMenuLinks() {

    return (
        <SideMenu label="Documentation">
            <SideMenuItem icon={<Icon src="/icons/home.svg" />} label="Home" href="/" />
            <SideMenuGroup label="Components">
                <SideMenuItem label="Button" href="/components/Button" />
                <SideMenuItem label="SideMenu" href="/components/SideMenu" active />
                <SideMenuItem label="TextInput" href="/components/TextInput" />
            </SideMenuGroup>
        </SideMenu>
    )
}
