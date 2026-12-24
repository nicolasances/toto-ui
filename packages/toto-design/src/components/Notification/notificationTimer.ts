/** What the timer needs from the clock. The browser's setTimeout, clearTimeout and Date.now fit. */
export interface TimerClock {
    setTimeout(callback: () => void, ms: number): unknown
    clearTimeout(handle: unknown): void
    now(): number
}

/**
 * Counts down to the moment a notification closes by itself. It can be paused, and keeps the time that is left while paused.
 *
 * With a null duration it never fires.
 */
export class NotificationTimer {

    private remaining: number | null
    private handle: unknown = null
    private startedAt = 0
    private running = false

    /**
     * @param {number | null} duration - Milliseconds until it fires. Null turns the timer off.
     * @param {() => void} onExpire - Called once, when the time is up.
     * @param {TimerClock} clock - The clock to use.
     */
    constructor(duration: number | null, private readonly onExpire: () => void, private readonly clock: TimerClock) {

        this.remaining = duration
    }

    /** Starts counting, or continues after a pause. Does nothing when it already runs, is off, or has fired. */
    start(): void {

        if (this.running || this.remaining === null) return

        this.running = true
        this.startedAt = this.clock.now()
        this.handle = this.clock.setTimeout(() => this.expire(), this.remaining)
    }

    /** Stops counting and keeps the time that is left. */
    pause(): void {

        if (!this.running || this.remaining === null) return

        this.clock.clearTimeout(this.handle)
        this.remaining = Math.max(0, this.remaining - (this.clock.now() - this.startedAt))
        this.running = false
    }

    /** Stops for good, without firing. */
    cancel(): void {

        if (this.running) this.clock.clearTimeout(this.handle)

        this.running = false
        this.remaining = null
    }

    /** Fires, once. */
    private expire(): void {

        this.running = false
        this.remaining = null
        this.onExpire()
    }
}
