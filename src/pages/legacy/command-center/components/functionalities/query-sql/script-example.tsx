import type { FC } from 'react'
import { IconCodePlus, IconTerminal2, IconDatabase } from '@tabler/icons-react'
import { IconMenuButton } from '@/components/common'
import { useCommandCenter } from '../../../context/command-center-context'
import { SCRIPT_COMMANDS, SCRIPT_PREFIX } from './constants'

interface ScriptExampleProps {
  onSelect: (query: string) => void
}

const ScriptExample: FC<ScriptExampleProps> = ({ onSelect }) => {
  const { querySQL } = useCommandCenter()

  const items = [
    ...SCRIPT_COMMANDS.map((script) => ({
      Icon: <IconTerminal2 size={14} />,
      label: script.example,
      fn: () => onSelect(script.example),
    })),
    ...querySQL.query.map((query) => ({
      Icon: query.startsWith(SCRIPT_PREFIX) ? (
        <IconTerminal2 size={14} />
      ) : (
        <IconDatabase size={14} />
      ),
      label: query,
      fn: () => onSelect(query),
    })),
  ]

  return (
    <IconMenuButton
      items={items}
      icon={<IconCodePlus size={18} />}
      tooltip="Modelos e histórico"
      size="lg"
      maxHeightClass="max-h-80"
    />
  )
}

export { ScriptExample }
