"use client";

import { useLayoutEffect, useRef, useState, useCallback } from "react";
import { Button, Icon, Row } from "toto-design";
import { MediaRecorderEvent, useVoiceRecording } from "../hooks/useVoiceRecording";
import { WhisperAPI } from "../api/WhisperAPI";
import { AudioVisualizer } from "./AudioVisualizer";


type VoiceRecordingState = 'idle' | 'recordingRequested' | 'recordingStarted' | 'stoppingRecording' | 'transcribing';

export interface ChatInputHandlers {
  onSendMessage: (message: string) => void | Promise<void>;
}

interface ChatInputProps {
  handlers: ChatInputHandlers;
  disabled?: boolean;
  whisperAPI?: WhisperAPI;
}

export default function ChatInput({ handlers, disabled = false, whisperAPI }: ChatInputProps) {
  const [message, setMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [voiceState, setVoiceState] = useState<VoiceRecordingState>('idle');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const onRecordingComplete = useCallback(async (audioBlob: Blob) => {
    if (!whisperAPI) return;
    setVoiceState('transcribing');
    try {
      const result = await whisperAPI.transcribeAudio(audioBlob, 'toto');
      if (result.text) {
        setMessage(result.text);
      }
    } catch (error) {
      console.error('Transcription error:', error);
    } finally {
      setVoiceState('idle');
    }
  }, [whisperAPI]);

  const onRecordingEvent = useCallback((event: MediaRecorderEvent) => {
    if (event === 'recordingStarted') setVoiceState('recordingStarted');
  }, []);

  const { startRecording, stopRecording, stream } = useVoiceRecording({
    onRecordingComplete,
    onEvent: onRecordingEvent,
  });

  useLayoutEffect(() => {
    if (!textareaRef.current) {
      return;
    }

    // The minimum and maximum heights are set in the CSS: the script only grows the textarea between them.
    const textarea = textareaRef.current;
    const { minHeight, maxHeight } = getComputedStyle(textarea);
    const maxTextAreaHeight = parseFloat(maxHeight);

    textarea.style.height = "auto";
    const newHeight = Math.min(textarea.scrollHeight, maxTextAreaHeight);
    textarea.style.height = `${newHeight}px`;
    textarea.style.overflowY = textarea.scrollHeight > maxTextAreaHeight ? "auto" : "hidden";
    setIsExpanded(newHeight > parseFloat(minHeight));
  }, [message]);

  const onChangeHandler = (event: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(event.target.value);
  };

  const onKeyDownHandler = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && (event.metaKey || event.ctrlKey)) {
      event.preventDefault();
      sendMessage();
    }
  };

  const sendMessage = async () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || isSending || disabled) {
      return;
    }

    setIsSending(true);
    setMessage("");

    try {
      await handlers.onSendMessage(trimmedMessage);
    } finally {
      setIsSending(false);
    }
  };

  const toggleRecording = async () => {
    if (voiceState === 'idle') {
      setVoiceState('recordingRequested');
      await startRecording();
    } else if (voiceState === 'recordingStarted') {
      setVoiceState('stoppingRecording');
      await stopRecording();
    }
  };

  const isVoiceBusy = voiceState !== 'idle';
  const isRecordingActive = voiceState === 'recordingStarted';

  return (
    <div className="ttr-chat-input">
      <div className={`ttr-chat-input__box ${isExpanded ? "ttr-chat-input__box--expanded" : ""}`}>
        <div className="ttr-chat-input__field">
          <textarea
            ref={textareaRef}
            onChange={onChangeHandler}
            onKeyDown={onKeyDownHandler}
            value={message}
            disabled={disabled || isVoiceBusy}
            className="ttr-chat-input__textarea"
            rows={1}
            aria-label="Message"
          ></textarea>
          {voiceState === 'transcribing' && <div className="ttr-chat-input__transcribing">Transcribing...</div>}
          <AudioVisualizer stream={stream} isRecording={isRecordingActive} height={32} />
        </div>
        <Row gap="2" justify="end" className="ttr-chat-input__actions">
          {!message && !isSending && !disabled && !isRecordingActive && whisperAPI && (
            <Button
              icon={<Icon src="/images/microphone.svg" />}
              aria-label="Talk"
              onClick={() => void toggleRecording()}
              size="s"
              variant="filled"
              disabled={voiceState === 'recordingRequested' || voiceState === 'stoppingRecording' || voiceState === 'transcribing'}
              loading={voiceState === 'transcribing'}
            />
          )}
          {isRecordingActive && (
            <Button icon={<Icon src="/images/stop-recording.svg" />} aria-label="Stop Recording" onClick={() => void toggleRecording()} size="s" variant="filled" />
          )}
          {!isSending && (
            <Button
              icon={<Icon src="/images/send.svg" />}
              aria-label="Send"
              onClick={() => void sendMessage()}
              size="s"
              disabled={disabled || message.trim().length === 0 || isVoiceBusy}
              variant="filled"
            />
          )}
        </Row>
      </div>
    </div>
  );
}
