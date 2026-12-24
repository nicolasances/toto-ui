import { useCallback, useEffect, useRef, useState, type AnimationEvent } from 'react'
import { NotificationClose } from './notificationClose'
import { NotificationTimer } from './notificationTimer'

/** If the exit animation does not report its end (no stylesheet, hidden tab), the notification closes after this many ms anyway. */
const EXIT_FALLBACK_MS = 1000

const BROWSER_CLOCK = {
    setTimeout: (callback: () => void, ms: number) => window.setTimeout(callback, ms),
    clearTimeout: (handle: unknown) => window.clearTimeout(handle as number),
    now: () => Date.now(),
}

/** What the component gets: the closing flag, the handlers for its root element, and the close function. */
export interface NotificationLifecycle {
    closing: boolean
    requestClose: () => void
    rootHandlers: {
        onMouseEnter: () => void
        onMouseLeave: () => void
        onFocus: () => void
        onBlur: (event: { relatedTarget: unknown, currentTarget: { contains(node: never): boolean } }) => void
        onAnimationEnd: (event: AnimationEvent) => void
    }
}

/**
 * Runs the life of a notification: the timeout, pausing while hovered or focused, and closing once.
 *
 * @param {string} identity - The identity of the message. When it changes, the notification starts over.
 * @param {number | null} duration - Milliseconds until it closes by itself, or null for never.
 * @param {() => void} onClose - The app's callback. The latest one is always called, so an inline function does not restart anything.
 *
 * @returns {NotificationLifecycle} The state and handlers.
 */
export function useNotificationLifecycle(identity: string, duration: number | null, onClose: () => void): NotificationLifecycle {

    const [closing, setClosing] = useState(false)
    const onCloseRef = useRef(onClose)
    const timerRef = useRef<NotificationTimer | null>(null)
    const closeRef = useRef<NotificationClose | null>(null)
    const hoveredRef = useRef(false)
    const focusedRef = useRef(false)

    onCloseRef.current = onClose

    const requestClose = useCallback(() => {

        const close = closeRef.current

        if (!close) return

        timerRef.current?.cancel()

        const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false

        if (close.request(reducedMotion)) {
            setClosing(true)
            window.setTimeout(() => close.finish(), EXIT_FALLBACK_MS)
        }
    }, [])

    useEffect(() => {

        const close = new NotificationClose(() => onCloseRef.current())
        const timer = new NotificationTimer(duration, requestClose, BROWSER_CLOCK)

        closeRef.current = close
        timerRef.current = timer
        hoveredRef.current = false
        focusedRef.current = false
        setClosing(false)
        timer.start()

        return () => timer.cancel()

    }, [identity, duration, requestClose])

    const sync = () => hoveredRef.current || focusedRef.current ? timerRef.current?.pause() : timerRef.current?.start()

    const rootHandlers: NotificationLifecycle['rootHandlers'] = {
        onMouseEnter: () => { hoveredRef.current = true; sync() },
        onMouseLeave: () => { hoveredRef.current = false; sync() },
        onFocus: () => { focusedRef.current = true; sync() },
        onBlur: event => {
            if (event.relatedTarget && event.currentTarget.contains(event.relatedTarget as never)) return
            focusedRef.current = false
            sync()
        },
        onAnimationEnd: event => {
            if (event.target === event.currentTarget && closeRef.current?.closing) closeRef.current.finish()
        },
    }

    return { closing, requestClose, rootHandlers }
}
