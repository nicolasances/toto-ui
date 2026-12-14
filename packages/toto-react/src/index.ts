/**
 * toto-react — client-side barrel
 *
 * Re-exports all client-side components, hooks, contexts, and API clients.
 */

// Client components, hooks and contexts (see client.ts)
export { AgentConversationView, AudioVisualizer, ChatDock, ChatInput, VoiceAgentDock, SideMenu, useAgentVoiceInteraction, useSpeechRecognition, useVoiceRecording, AudioProvider, useAudio, CarModeContextProvider, useCarMode } from './client';
export type { AgentConversationViewProps, AudioVisualizerProps, AudioVisualizerTheme, ChatDockProps, ChatInputHandlers, VoiceAgentDockProps, SideMenuItem, AgentVoiceState, UseAgentVoiceInteractionOptions, UseAgentVoiceInteractionResult, MediaRecorderEvent } from './client';

// Deprecated compatibility exports, built on toto-design. Removed in 2.0.0.
export { MaskedSvgIcon } from './compat/MaskedSvgIcon';
export type { MaskedSvgIconProps } from './compat/MaskedSvgIcon';

export { TotoList } from './compat/TotoList';
export type { TotoListItem, TotoListProps } from './compat/TotoList';

export { default as ToggleableMenuItem } from './compat/ToggleableMenuItem';
export type { ToggleableMenuItemProps, SideMenuToggleableItem } from './compat/ToggleableMenuItem';

export { default as RoundButton } from './compat/RoundButton';
export type { RoundButtonProps } from './compat/RoundButton';

// API clients
export { TotoAPI, cid } from './api/TotoAPI';
export type { EndpointResolver } from './api/TotoAPI';
export { GaleBrokerAPI } from './api/GaleBrokerAPI';
export { GoogleSTTAPI } from './api/GoogleSTTAPI';
export { GoogleTTSAPI } from './api/GoogleTTSAPI';
export { WhisperAPI } from './api/WhisperAPI';
