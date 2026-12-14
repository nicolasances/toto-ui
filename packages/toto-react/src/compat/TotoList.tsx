import { List, ListItem } from 'toto-design'
import { ClassTintedIcon } from './ClassTintedIcon'
import { deprecationWarnings } from './DeprecationWarnings'

/** An item of a TotoList. */
export interface TotoListItem {
    id: string                      // Identifies the item in the list.
    icon: {
        src: string                 // The URL of the SVG file.
        alt: string                 // What the icon means.
        color?: string              // Tailwind background color classes for the icon.
    }
    title: string                   // The main text.
    subtitle?: string               // A second, smaller line.
    onClick: () => void             // Called when the item is clicked.
}

/** Props of TotoList. */
export interface TotoListProps {
    items?: TotoListItem[]          // The items. Without any, the list is empty.
    loading?: boolean               // Shows placeholder rows instead of the items.
}

/**
 * A list of items with an icon, a title and a subtitle, now a toto-design List.
 *
 * @deprecated Use List and ListItem from toto-design (see the migration tables in List.json and ListItem.json). Removed in toto-react 2.0.0.
 */
export function TotoList({ items = [], loading = false }: TotoListProps) {

    deprecationWarnings.warn('TotoList', 'List and ListItem')

    return (
        <List loading={loading}>
            {items.map(item => <ListItem key={item.id} icon={<ClassTintedIcon src={item.icon.src} color={item.icon.color} />} title={item.title} subtitle={item.subtitle} onClick={item.onClick} />)}
        </List>
    )
}
