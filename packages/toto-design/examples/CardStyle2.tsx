import { Card, CardHeader, Icon, List, ListItem } from 'toto-design'

const issues = [
    { number: 8, title: 'Implement F02 New Coding Task (start mocked)', age: '4 hours ago' },
    { number: 9, title: 'Show the task detail with the log of the agent, the commits it made, the pull request it opened and how long each step took', age: '1 day ago' },
    { number: 5, title: 'Add a dark theme', age: '12 days ago' },
]

/** A raised Card, a band CardHeader with icon, subtitle and link, and a List with dividers. Titles wrap and line up after the leading number. */
export default function CardStyle2() {

    return (
        <Card variant="raised" style='compressed'>
            <CardHeader
                band
                as="h3"
                title="ape-ui"
                subtitle="3 issues"
                icon={<Icon src="/icons/book.svg" size='s' />}
                trailing={<a href="https://github.com/nicolasances/ape-ui" aria-label="Open ape-ui on GitHub"><Icon src="/icons/external-link.svg" size='s' /></a>}
            />
            <List dividers>
                {issues.map(issue => <ListItem key={issue.number} wrap leading={`#${issue.number}`} title={issue.title} trailing={issue.age} />)}
            </List>
        </Card>
    )
}
