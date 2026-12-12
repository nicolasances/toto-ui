import { RoundButton } from '@/components/RoundButton'
import { RoundButton as SharedRoundButton, useTheme } from 'toto-react'
import { Button } from '@/components/ui/button'
import { Card, CardHeader } from '../components/ui/card'
import TextButton from '../components/TextButton'
import { SessionProgressBar } from '../components/SessionProgressBar'
import type { Props } from '../components/RoundButton'

export default function Page() {
    return <main><RoundButton label="a" /><SharedRoundButton /><Button /><Card /><CardHeader /><TextButton /><SessionProgressBar /></main>
}
