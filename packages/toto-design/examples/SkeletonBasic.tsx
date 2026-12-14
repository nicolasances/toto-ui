import { Row, Skeleton, Stack } from 'toto-design'

/** The container is busy and named; the skeletons mirror the content they stand in for and are silent. */
export default function SkeletonBasic() {

    return (
        <div aria-busy="true" aria-label="Loading profile">
            <Row gap="3">
                <Skeleton shape="circle" className="h-10 w-10" />
                <Stack gap="2">
                    <Skeleton className="h-4 w-40" />
                    <Skeleton className="h-3 w-24" />
                </Stack>
            </Row>
        </div>
    )
}
