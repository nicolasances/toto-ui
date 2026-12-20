import Link from 'next/link'
import { Row, Screen, Stack } from 'toto-design'
import { LiveExample } from '../../../components/LiveExample'
import { PageTitle } from '../../../components/PageTitle'
import { Panel } from '../../../components/Panel'

export const metadata = { title: 'Layout - Toto Design System' }

/** A device-sized iframe, scaled down to fit the page. The page inside has its own viewport, so media queries react to the frame size. */
function DeviceFrame({ title, src, width, height, scale }: { title: string, src: string, width: number, height: number, scale: number }) {

    return (
        <Stack gap="2">
            <h3 className="text-xl font-semibold text-primary">{title} ({width} x {height})</h3>
            <div style={{ width: width * scale, height: height * scale }}>
                <iframe title={title} src={src} style={{ width, height, transform: `scale(${scale})`, transformOrigin: 'top left' }} className="rounded-lg border border-default" />
            </div>
        </Stack>
    )
}

/**
 * The Layout page: AppShell in a phone-sized and a desktop-sized frame, and the layout primitives.
 */
export default function LayoutPage() {

    return (
        <Screen>
            <Stack gap="6">
                <PageTitle title="Layout" icon={{src: "/icons/layout.svg", size: "xl"}}>Every screen starts from AppShell. Inside it, Screen, Section, Stack and Row arrange the content. <Link href="/components/AppShell" className="underline">AppShell reference</Link></PageTitle>

                <Panel title="AppShell">
                    <Row gap="6" align="start" wrap>
                        <DeviceFrame title="Phone, header and footer" src="/layout/frame/basic" width={390} height={844} scale={0.6} />
                        <DeviceFrame title="Desktop, with the sidebar" src="/layout/frame/sidebar" width={1280} height={720} scale={0.5} />
                    </Row>
                </Panel>

                <Panel title="Layout primitives">
                    <Stack gap="6">
                        <LiveExample title="Screen" file="ScreenBasic.tsx" />
                        <LiveExample title="Section" file="SectionBasic.tsx" />
                        <LiveExample title="Stack" file="StackBasic.tsx" />
                        <LiveExample title="Row" file="RowBasic.tsx" />
                    </Stack>
                </Panel>
            </Stack>
        </Screen>
    )
}
