'use client'

import { useState, type ReactNode } from 'react'
import { AgentConversationView, AudioVisualizer, ChatDock, ChatInput, VoiceAgentDock, type AudioVisualizerTheme } from 'toto-react'

/** The themes of AudioVisualizer, in the order they are shown. */
const VISUALIZER_THEMES: AudioVisualizerTheme[] = ['default', 'dark', 'light', 'accent']

/** Demo conversation: realistic messages, so wrapping and the latest-message color show. */
const CONVERSATION = [
    'Good morning! You have two practice sessions waiting for you today.',
    'Last time we worked on ordering food in a restaurant. Shall we continue with paying the bill?',
    'Great, let us start. How would you ask the waiter for the bill?',
]

/**
 * A box that holds the fixed docks: the transform makes it their containing block, so a dock sits at the bottom of the box and not of the page.
 */
function DemoFrame({ height, children }: { height: string, children: ReactNode }) {

    return <div className={`relative transform overflow-hidden rounded-lg bg-surface-page ${height}`}>{children}</div>
}

/** ChatInput, with a handler that does nothing: no API is called. */
export function ChatInputDemo() {

    return (
        <div className="rounded-lg bg-surface-page p-4">
            <ChatInput handlers={{ onSendMessage: async () => { } }} />
        </div>
    )
}

/** ChatDock, whose messages are answered locally: no API is called, and there is no microphone. */
export function ChatDockDemo() {

    const [dockHeight, setDockHeight] = useState(0)

    return (
        <DemoFrame height="h-64">
            <div style={{ paddingBottom: dockHeight }} className="p-4 text-on-accent">Page content. The dock reports its height, so the content can keep clear of it.</div>
            <ChatDock sendMessage={async () => 'demo-conversation'} onHeightChange={setDockHeight} />
        </DemoFrame>
    )
}

/** VoiceAgentDock idle and recording, without a stream: no microphone is used. */
export function VoiceAgentDockDemo() {

    return (
        <div className="flex flex-col gap-4">
            <DemoFrame height="h-32"><VoiceAgentDock state="idle" stream={null} onToggleRecording={async () => { }} /></DemoFrame>
            <DemoFrame height="h-32"><VoiceAgentDock state="recordingStarted" stream={null} onToggleRecording={async () => { }} /></DemoFrame>
            <DemoFrame height="h-32"><VoiceAgentDock state="transcribing" stream={null} onToggleRecording={async () => { }} /></DemoFrame>
        </div>
    )
}

/** AgentConversationView with demo messages, processing a new one. */
export function AgentConversationViewDemo() {

    return (
        <DemoFrame height="h-72">
            <div className="flex h-full flex-col overflow-y-auto py-4"><AgentConversationView messages={CONVERSATION} isProcessing /></div>
        </DemoFrame>
    )
}

/** AudioVisualizer in each theme. Bars appear only while a microphone stream is recording, so here the boxes are empty. */
export function AudioVisualizerDemo() {

    return (
        <div className="flex flex-col gap-2">
            {VISUALIZER_THEMES.map(theme => (
                <div key={theme} className="relative rounded-lg bg-surface-page">
                    <div className="h-8 p-2 text-sm text-on-accent">{theme}</div>
                    <AudioVisualizer stream={null} isRecording={false} height={32} theme={theme} />
                </div>
            ))}
        </div>
    )
}
