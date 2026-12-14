/**
 * Three bouncing dots that show the agent is working. Decorative: the container that shows them says what is going on.
 */
export function TypingDots() {

    return (
        <span className="ttr-typing-dots" aria-hidden="true">
            <span className="ttr-typing-dots__dot" />
            <span className="ttr-typing-dots__dot" />
            <span className="ttr-typing-dots__dot" />
        </span>
    );
}
