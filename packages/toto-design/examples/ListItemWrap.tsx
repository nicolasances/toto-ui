import { List, ListItem } from 'toto-design'

/** Rows outside a card. wrap lets a long title use as many lines as it needs. leading is at least 40px wide, so the titles line up whatever its text. */
export default function ListItemWrap() {

    return (
        <List dividers>
            <ListItem wrap leading="#8" title="Implement F02 New Coding Task (start mocked)" trailing="4 hours ago" />
            <ListItem wrap leading="#13" title="Show the task detail with the log of the agent, the commits it made, the pull request it opened and how long each step took" trailing="1 day ago" />
        </List>
    )
}
