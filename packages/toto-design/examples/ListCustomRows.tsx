import { Button, Icon, List, ListItem } from 'toto-design'

/** Non-clickable rows can hold their own actions (here a Button in trailing), free content under the text, and dividers between rows. */
export default function ListCustomRows() {

    return (
        <List dividers>
            <ListItem icon={<Icon src="/icons/check.svg" />} title="Hej" subtitle="Hello" trailing={<Button size="s" variant="ghost" icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Practise hej" />} />
            <ListItem icon={<Icon src="/icons/check.svg" />} title="Tak for mad" subtitle="Thanks for the food" trailing={<Button size="s" variant="ghost" icon={<Icon src="/icons/arrow-right.svg" />} aria-label="Practise tak for mad" />}>
                <em>Said to the host after a meal.</em>
            </ListItem>
            <ListItem title="Undskyld" subtitle="Sorry, excuse me" trailing="New" />
        </List>
    )
}
