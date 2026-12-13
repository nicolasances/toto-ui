'use client'

import { Icon, List, ListItem } from 'toto-design'

const sources = [
    { id: '1', name: 'DR Nyheder: Vejret i weekenden', sentences: 12 },
    { id: '2', name: 'Podcast: Hvad er hygge egentlig, og hvorfor taler alle danskere om det?', sentences: 31 },
    { id: '3', name: 'YouTube: Danish for beginners, lesson 4', sentences: 8 },
]

/** Data mapped to ListItems in the app. Each row is clickable: a real button inside the list item. Long titles are cut with an ellipsis. */
export default function ListBasic() {

    return (
        <List>
            {sources.map(source => <ListItem key={source.id} icon={<Icon src="/icons/book.svg" />} title={source.name} subtitle={`${source.sentences} sentences`} onClick={() => window.alert(`Open ${source.name}`)} />)}
        </List>
    )
}
