import { useState, type FC } from 'react'
import { IconTerminal2 } from '@tabler/icons-react'
import { FullScreenModal } from '@/components/common'
import { Shell } from '@/pages/condominiums/commands/functionalities/shell'
import { useTheme } from '@/theme'

const RemoteShell: FC<{ serialNumber: string; condominium?: string }> = ({
  serialNumber,
  condominium
}) => {
  const { theme } = useTheme()
  const [aberto, setAberto] = useState(false)

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        onFocus={() => setAberto(true)}
        className="flex min-h-[160px] w-full cursor-text flex-col gap-1 rounded-[13px] border p-4 text-left font-mono text-[12.5px]"
        style={{
          backgroundColor: theme.background.secondary,
          borderColor: theme.border.secondary,
          color: theme.text.opacity
        }}
      >
        <span
          className="flex items-center gap-2"
          style={{ color: theme.text.primary }}
        >
          <IconTerminal2 size={16} />
          {serialNumber}$ _
        </span>
        <span>
          Clique ou tecle Tab até aqui para abrir o shell em tela cheia.
        </span>
        <span>Os comandos vão para o equipamento e ficam no audit log.</span>
      </button>

      <FullScreenModal
        open={aberto}
        title={`Shell remoto · ${serialNumber}${condominium ? ` · ${condominium}` : ''}`}
        onClose={() => setAberto(false)}
      >
        <Shell serialNumber={serialNumber} />
      </FullScreenModal>
    </>
  )
}

export { RemoteShell }
