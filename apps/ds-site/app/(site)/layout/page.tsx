import Link from 'next/link'
import { LiveExample } from '../../../components/LiveExample'

export const metadata = { title: 'Layout - Toto design system' }

/** A device-sized iframe, scaled down to fit the page. The page inside has its own viewport, so media queries react to the frame size. */
function DeviceFrame({ title, src, width, height, scale }: { title: string, src: string, width: number, height: number, scale: number }) {

    return (
        <div>
            <h3 className="mb-2 text-xl font-semibold text-default">{title} ({width} x {height})</h3>
            <div style={{ width: width * scale, height: height * scale }}>
                <iframe title={title} src={src} style={{ width, height, transform: `scale(${scale})`, transformOrigin: 'top left' }} className="rounded-lg border border-light" />
            </div>
        </div>
    )
}

/**
 * The Layout page: AppShell in a phone-sized and a desktop-sized frame, and the layout primitives.
 */
export default function LayoutPage() {

    return (
        <main className="mx-auto max-w-5xl p-6">
            <h1 className="mb-2 text-4xl font-bold text-inverse">Layout</h1>
            <p className="mb-8 text-lg text-inverse">Every screen starts from AppShell. Inside it, Screen, Section, Stack and Row arrange the content. <Link href="/components/AppShell" className="underline">AppShell reference</Link></p>

            <section className="mb-10 rounded-lg bg-surface-light p-4">
                <h2 className="mb-4 text-3xl font-bold text-default">AppShell</h2>
                <div className="flex flex-wrap items-start gap-6">
                    <DeviceFrame title="Phone, header and footer" src="/layout/frame/basic" width={390} height={844} scale={0.6} />
                    <DeviceFrame title="Desktop, with the sidebar" src="/layout/frame/sidebar" width={1280} height={720} scale={0.5} />
                </div>
            </section>

            <section className="rounded-lg bg-surface-light p-4">
                <h2 className="mb-4 text-3xl font-bold text-default">Layout primitives</h2>
                <LiveExample title="Screen" file="ScreenBasic.tsx" />
                <LiveExample title="Section" file="SectionBasic.tsx" />
                <LiveExample title="Stack" file="StackBasic.tsx" />
                <LiveExample title="Row" file="RowBasic.tsx" />
            </section>
        </main>
    )
}
