"use client";

import { useEffect, useRef } from "react";
import { Stack } from "toto-design";
import { TypingDots } from "./TypingDots";

export interface AgentConversationViewProps {
    messages: string[];
    isProcessing: boolean;
}

export function AgentConversationView({ messages, isProcessing }: AgentConversationViewProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isProcessing]);

    return (
        <div className="ttr-conversation">
            <Stack gap="3" className="ttr-conversation__messages">

                {messages.map((msg, i) => (
                    <div key={i} className={`ttr-conversation__message ${i === messages.length - 1 ? 'ttr-conversation__message--latest' : ''}`}>
                        {msg}
                    </div>
                ))}

                {isProcessing && (
                    <div className="ttr-conversation__processing" role="status" aria-label="The agent is working">
                        <TypingDots />
                    </div>
                )}

                <div ref={messagesEndRef} />

            </Stack>
        </div>
    );
}
