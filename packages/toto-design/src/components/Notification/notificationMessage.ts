/** The parts of a notification that make it "a message". A new message restarts the timer; the same one does not. */
export interface MessageParts {
    title: string
    detail?: string
    variant?: string
    duration?: number | null
    actionLabel?: string
}

/**
 * Gives the identity of a message. Two renders with the same identity are the same message, even when onClose or the icon are new objects.
 *
 * @param {MessageParts} parts - What the notification shows.
 *
 * @returns {string} A string that is equal for equal messages.
 */
export function messageIdentity(parts: MessageParts): string {

    return JSON.stringify([parts.title, parts.detail ?? null, parts.variant ?? 'neutral', parts.duration === undefined ? 6000 : parts.duration, parts.actionLabel ?? null])
}
