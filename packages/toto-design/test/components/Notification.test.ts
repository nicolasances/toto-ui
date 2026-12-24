import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Notification, NotificationProps } from '../../src/components/Notification/Notification.js'
import { NotificationClose } from '../../src/components/Notification/notificationClose.js'
import { messageIdentity } from '../../src/components/Notification/notificationMessage.js'
import { NotificationTimer, TimerClock } from '../../src/components/Notification/notificationTimer.js'

/** A clock that only moves when the test says so. */
class FakeClock implements TimerClock {

    time = 0
    private next = 1
    private scheduled = new Map<number, { at: number, callback: () => void }>()

    setTimeout(callback: () => void, ms: number): unknown {
        const handle = this.next++
        this.scheduled.set(handle, { at: this.time + ms, callback })
        return handle
    }

    clearTimeout(handle: unknown): void {
        this.scheduled.delete(handle as number)
    }

    now(): number {
        return this.time
    }

    /** Moves time forward, firing what is due. */
    advance(ms: number): void {
        this.time += ms
        for (const [handle, entry] of [...this.scheduled]) {
            if (entry.at <= this.time) {
                this.scheduled.delete(handle)
                entry.callback()
            }
        }
    }
}

/** Renders a Notification to HTML. */
function render(props: Partial<NotificationProps> = {}): string {

    return renderToStaticMarkup(createElement(Notification, { title: 'Task started', onClose: () => { }, ...props }))
}

describe('NotificationTimer', () => {

    it('fires after the duration', () => {
        const clock = new FakeClock()
        let fired = 0
        new NotificationTimer(6000, () => fired++, clock).start()
        clock.advance(5999)
        assert.equal(fired, 0)
        clock.advance(1)
        assert.equal(fired, 1)
    })

    it('fires after a custom duration', () => {
        const clock = new FakeClock()
        let fired = 0
        new NotificationTimer(1000, () => fired++, clock).start()
        clock.advance(1000)
        assert.equal(fired, 1)
    })

    it('never fires with a null duration', () => {
        const clock = new FakeClock()
        let fired = 0
        new NotificationTimer(null, () => fired++, clock).start()
        clock.advance(1_000_000)
        assert.equal(fired, 0)
    })

    it('keeps the time that is left while paused', () => {
        const clock = new FakeClock()
        let fired = 0
        const timer = new NotificationTimer(6000, () => fired++, clock)
        timer.start()
        clock.advance(4000)
        timer.pause()
        clock.advance(60_000)
        assert.equal(fired, 0)
        timer.start()
        clock.advance(1999)
        assert.equal(fired, 0)
        clock.advance(1)
        assert.equal(fired, 1)
    })

    it('does not fire after cancel, and fires only once', () => {
        const clock = new FakeClock()
        let fired = 0
        const cancelled = new NotificationTimer(100, () => fired++, clock)
        cancelled.start()
        cancelled.cancel()
        clock.advance(1000)
        assert.equal(fired, 0)
        const once = new NotificationTimer(100, () => fired++, clock)
        once.start()
        clock.advance(100)
        once.start()
        clock.advance(1000)
        assert.equal(fired, 1)
    })
})

describe('NotificationClose', () => {

    it('with motion, waits for the exit animation, then calls onClose once', () => {
        let closed = 0
        const close = new NotificationClose(() => closed++)
        assert.equal(close.request(false), true)
        assert.equal(close.closing, true)
        assert.equal(closed, 0)
        close.finish()
        close.finish()
        assert.equal(closed, 1)
    })

    it('with reduced motion, calls onClose right away', () => {
        let closed = 0
        const close = new NotificationClose(() => closed++)
        assert.equal(close.request(true), false)
        assert.equal(closed, 1)
    })

    it('calls onClose once when several ways of closing overlap (timeout, button, action)', () => {
        let closed = 0
        const close = new NotificationClose(() => closed++)
        close.request(false)
        close.request(false)
        close.request(true)
        close.finish()
        close.request(true)
        assert.equal(closed, 1)
    })
})

describe('messageIdentity', () => {

    const base = { title: 'Task started', detail: 'ape-ui #7', variant: 'neutral', duration: 6000 }

    it('is the same for the same message, so a re-render does not restart the timer', () => {
        assert.equal(messageIdentity(base), messageIdentity({ ...base }))
    })

    it('treats the defaults as the same message', () => {
        assert.equal(messageIdentity({ title: 'Task started' }), messageIdentity({ title: 'Task started', variant: 'neutral', duration: 6000 }))
    })

    it('differs when the title, detail, variant, duration or action changes, so the timer restarts', () => {
        const identity = messageIdentity(base)
        assert.notEqual(messageIdentity({ ...base, title: 'Task done' }), identity)
        assert.notEqual(messageIdentity({ ...base, detail: 'ape-ui #8' }), identity)
        assert.notEqual(messageIdentity({ ...base, variant: 'danger' }), identity)
        assert.notEqual(messageIdentity({ ...base, duration: null }), identity)
        assert.notEqual(messageIdentity({ ...base, actionLabel: 'View issue' }), identity)
    })
})

describe('Notification markup', () => {

    it('has a title, a close button with an accessible label, and no badge without an icon', () => {
        const html = render()
        assert.match(html, /tds-notification__title">Task started</)
        assert.match(html, /<button[^>]* aria-label="Close notification"/)
        assert.doesNotMatch(html, /tds-notification__badge/)
        assert.match(html, /tds-notification--neutral/)
    })

    it('shows the detail only when given', () => {
        assert.doesNotMatch(render(), /tds-notification__detail/)
        assert.match(render({ detail: 'ape-ui #7' }), /tds-notification__detail">ape-ui #7</)
    })

    it('has a decorative default icon for success, danger and warning', () => {
        for (const variant of ['success', 'danger', 'warning'] as const) {
            assert.match(render({ variant }), new RegExp(`tds-notification--${variant}.*tds-notification__badge" aria-hidden="true"`))
        }
    })

    it('shows the given icon instead of the default', () => {
        const html = render({ variant: 'success', icon: createElement('i', { className: 'mine' }) })
        assert.match(html, /<i class="mine">/)
        assert.doesNotMatch(html, /<path d="M3.5/)
    })

    it('renders an action with href as a link', () => {
        assert.match(render({ action: { label: 'View issue', href: '/issues/7' } }), /<a href="\/issues\/7" class="tds-notification__action">View issue<\/a>/)
    })

    it('renders an action with the app\'s link component', () => {
        const Link = (props: { href: string, className?: string, children?: unknown }) => createElement('a', { 'data-app-link': true, href: props.href, className: props.className }, props.children as string)
        assert.match(render({ action: { label: 'View issue', href: '/issues/7', as: Link } }), /<a data-app-link="true" href="\/issues\/7"/)
    })

    it('renders an action with only onClick as a button', () => {
        assert.match(render({ action: { label: 'Retry', onClick: () => { } } }), /<button type="button" class="tds-notification__action">Retry<\/button>/)
    })
})
