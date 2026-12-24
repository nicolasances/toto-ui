/**
 * Makes sure a notification calls onClose once, however it was closed: by the timeout, the close button or the action.
 *
 * With motion, closing first plays the exit animation, and onClose is called when it has ended. With reduced motion it is called at once.
 */
export class NotificationClose {

    private state: 'open' | 'closing' | 'closed' = 'open'

    /** @param {() => void} onClose - The app's callback. */
    constructor(private readonly onClose: () => void) { }

    /** Whether the exit animation is playing. */
    get closing(): boolean {

        return this.state === 'closing'
    }

    /**
     * Asks the notification to close.
     *
     * @param {boolean} reducedMotion - Whether the user asked for no animation.
     *
     * @returns {boolean} True when the exit animation must play. False when it closed at once, or was already closing or closed.
     */
    request(reducedMotion: boolean): boolean {

        if (this.state !== 'open') return false

        if (reducedMotion) {
            this.finish()
            return false
        }

        this.state = 'closing'

        return true
    }

    /** Ends the closing: called when the exit animation has ended. Calls onClose, only the first time. */
    finish(): void {

        if (this.state === 'closed') return

        this.state = 'closed'
        this.onClose()
    }
}
