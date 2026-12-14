import { Screen, Stack } from 'toto-design'
import { PageTitle } from '../../../components/PageTitle'
import { Panel } from '../../../components/Panel'
import { AgentConversationViewDemo, AudioVisualizerDemo, ChatDockDemo, ChatInputDemo, VoiceAgentDockDemo } from '../../../components/TotoReactDemos'

export const metadata = { title: 'toto-react - Toto Design System' }

/**
 * The toto-react page: the feature components of toto-react, with demo data. No API and no microphone are used.
 * These components have no manifests: they are not part of toto-design, they are built on it.
 */
export default function TotoReactPage() {

    return (
        <Screen>
            <Stack gap="6">
                <PageTitle title="toto-react">The feature components of toto-react, built on toto-design and shown with demo data. Nothing here calls an API or the microphone.</PageTitle>

                <Panel title="ChatDock">
                    <p>A chat input fixed at the bottom of the screen. Here it sits at the bottom of the box.</p>
                    <ChatDockDemo />
                </Panel>

                <Panel title="ChatInput">
                    <p>The text field with the send button. Enter with Cmd or Ctrl sends. The field grows with the text.</p>
                    <ChatInputDemo />
                </Panel>

                <Panel title="VoiceAgentDock">
                    <p>Idle, recording and transcribing, from the top.</p>
                    <VoiceAgentDockDemo />
                </Panel>

                <Panel title="AgentConversationView">
                    <p>The messages of a conversation with the agent. The latest one is darker.</p>
                    <AgentConversationViewDemo />
                </Panel>

                <Panel title="AudioVisualizer">
                    <p>The bars of the microphone level, in each theme. They show only while recording.</p>
                    <AudioVisualizerDemo />
                </Panel>
            </Stack>
        </Screen>
    )
}
