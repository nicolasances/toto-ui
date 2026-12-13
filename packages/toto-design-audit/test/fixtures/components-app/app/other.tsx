import { RoundButton } from '../components/RoundButton'
import { RoundButton as SharedRoundButton } from 'toto-react'
import * as Shared from 'toto-react'
import { Button } from '@/components/ui/button'
import { TopicProgressBar } from '@/components/TopicProgressBar'

export const Other = () => <div><RoundButton label="b" /><SharedRoundButton /><Button /><TopicProgressBar /></div>
