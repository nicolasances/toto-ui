'use client'

/**
 * toto-react — the client components, hooks and contexts.
 *
 * Bundling drops module-level 'use client' directives, so everything that needs the browser lives behind this file, built as its own
 * entry: the directive stays at the top of dist/client.* and the main entry re-exports from there.
 */

export { AgentConversationView } from './components/AgentConversationView'
export type { AgentConversationViewProps } from './components/AgentConversationView'

export { AudioVisualizer } from './components/AudioVisualizer'
export type { AudioVisualizerProps, AudioVisualizerTheme } from './components/AudioVisualizer'

export { ChatDock } from './components/ChatDock'
export type { ChatDockProps } from './components/ChatDock'

export { default as ChatInput } from './components/ChatInput'
export type { ChatInputHandlers } from './components/ChatInput'

export { VoiceAgentDock } from './components/VoiceAgentDock'
export type { VoiceAgentDockProps } from './components/VoiceAgentDock'

export { default as SideMenu } from './compat/SideMenu'
export type { SideMenuItem } from './compat/SideMenu'

export { useAgentVoiceInteraction } from './hooks/useAgentVoiceInteraction'
export type { AgentVoiceState, UseAgentVoiceInteractionOptions, UseAgentVoiceInteractionResult } from './hooks/useAgentVoiceInteraction'

export { useSpeechRecognition } from './hooks/useSpeechRecognition'

export { useVoiceRecording } from './hooks/useVoiceRecording'
export type { MediaRecorderEvent } from './hooks/useVoiceRecording'

export { AudioProvider, useAudio } from './context/AudioContext'

export { CarModeContextProvider, useCarMode } from './context/CarModeContext'
