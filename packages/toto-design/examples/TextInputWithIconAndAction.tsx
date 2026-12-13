import { Button, Icon, TextInput } from 'toto-design'

/** A leading icon, and a Button in the trailing slot. Both sit inside the border. */
export default function TextInputWithIconAndAction() {

    return <TextInput label="Search sentences" type="search" placeholder="Search" leadingIcon={<Icon src="/icons/search.svg" />} trailing={<Button size="s" variant="ghost" icon={<Icon src="/icons/send.svg" />} aria-label="Search" />} />
}
