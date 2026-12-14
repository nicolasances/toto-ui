"use client";

import { useEffect, useState } from "react";
import { Button, Icon } from "toto-design";
import type { AgentVoiceState } from "../hooks/useAgentVoiceInteraction";
import { AudioVisualizer } from "./AudioVisualizer";

export interface VoiceAgentDockProps {
    state: AgentVoiceState;
    stream: MediaStream | null;
    onToggleRecording: () => Promise<void>;
}

export function VoiceAgentDock({ state, stream, onToggleRecording }: VoiceAgentDockProps) {
    const isRecordingActive = state === 'recordingStarted';
    const isRecordingLayout = state === 'recordingStarted' || state === 'stoppingRecording';

    if (state === 'agentProcessing') return null;

    return (
        <>
            {/* Fixed bottom: mic/stop button + audio visualizer */}
            {(state === 'idle' || state === 'recordingRequested' || state === 'recordingStarted' || state === 'stoppingRecording') && (
                <div className={`ttr-voice-dock ${isRecordingLayout ? 'ttr-voice-dock--recording' : ''}`}>
                    {/* AudioVisualizer: slides in from the left when recording starts */}
                    <div className="ttr-voice-dock__visualizer">
                        <AudioVisualizer stream={stream} isRecording={isRecordingActive} height={80} theme="dark" />
                    </div>

                    {/* Button: slides from center to bottom-right when recording starts */}
                    <div className="ttr-voice-dock__button">
                        {!isRecordingActive ? (
                            <Button icon={<Icon src="/images/microphone.svg" />} aria-label="Talk" variant="filled" onClick={() => void onToggleRecording()} disabled={state === 'recordingRequested' || state === 'stoppingRecording'} />
                        ) : (
                            <Button icon={<Icon src="/images/stop-recording.svg" />} aria-label="Stop Recording" variant="filled" onClick={() => void onToggleRecording()} />
                        )}
                    </div>
                </div>
            )}

            {/* Fixed bottom: Transcribing indicator */}
            {state === 'transcribing' && (
                <div className="ttr-voice-dock__transcribing">
                    <TranscribingIndicator />
                </div>
            )}
        </>
    );
}

function TranscribingIndicator() {
    const [dotCount, setDotCount] = useState(1);

    useEffect(() => {
        const interval = setInterval(() => {
            setDotCount(prev => (prev === 3 ? 1 : prev + 1));
        }, 500);
        return () => clearInterval(interval);
    }, []);

    return (
        <div className="ttr-voice-dock__transcribing-text" role="status">
            Transcribing{'.'.repeat(dotCount)}
        </div>
    );
}
