import { useState, type FC, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import {
  IconBrandAndroid,
  IconLayoutGrid,
  IconRefreshAlert,
  IconScreenShare,
  IconSettings,
  IconSql,
  IconTerminal2
} from '@tabler/icons-react'
import { FunctionalButton, ModalContainer } from '@/components/common'
import { Input } from '@/components/form'
import { useTheme } from '@/theme'
import { useServicesMlswCommands } from '../services'

type PendingAction = 'reset-app' | 'reset-android' | 'modules' | null

interface Tile {
  key: string
  label: string
  icon: ReactNode
  onClick: () => void
  /** Ação que exige o equipamento no ar */
  needsOnline?: boolean
}

interface ActionTilesProps {
  serialNumber: string
  online: boolean
  onOpenTerminal: () => void
  onOpenSql: () => void
  onOpenSettings: () => void
  onDone: () => void
}

const ActionTiles: FC<ActionTilesProps> = ({
  serialNumber,
  online,
  onOpenTerminal,
  onOpenSql,
  onOpenSettings,
  onDone
}) => {
  const { theme } = useTheme()
  const navigate = useNavigate()

  const [pending, setPending] = useState<PendingAction>(null)
  const [reason, setReason] = useState('')

  const { resetApp, resetAndroid, writeModules } =
    useServicesMlswCommands(serialNumber)

  const confirmations: Record<
    Exclude<PendingAction, null>,
    {
      title: string
      text: string
      needsReason: boolean
      run: () => Promise<unknown>
    }
  > = {
    'reset-app': {
      title: 'Reiniciar o aplicativo',
      text: 'O equipamento responde e reinicia em seguida. Quem estiver usando perde a tela.',
      needsReason: true,
      run: () => resetApp(reason)
    },
    'reset-android': {
      title: 'Reiniciar o Android',
      text: 'O equipamento reinicia por completo e leva alguns minutos para voltar.',
      needsReason: true,
      run: () => resetAndroid(reason)
    },
    modules: {
      title: 'Enviar a grade de boxes',
      text:
        'A grade é escrita uma vez. Equipamento que já tem configuração recusa; ' +
        'para reconfigurar, alguém precisa apagar a configuração no próprio equipamento.',
      needsReason: false,
      run: () => writeModules()
    }
  }

  const handleConfirm = () => {
    if (!pending) return

    const action = confirmations[pending]

    if (action.needsReason && !reason.trim()) {
      toast.error('Diga por que está fazendo isso')
      return
    }

    toast
      .promise(action.run(), {
        loading: 'Enviando...',
        success: 'Comando aceito pelo equipamento!',
        error: 'O equipamento recusou o comando.'
      })
      .then(() => {
        setPending(null)
        setReason('')
        onDone()
      })
  }

  const tiles: Tile[] = [
    {
      key: 'argus',
      label: 'Espelhar tela',
      icon: <IconScreenShare size={22} color={theme.text.secondary} />,
      onClick: () => navigate(`/mlsw/argus?serial=${serialNumber}`),
      needsOnline: true
    },
    {
      key: 'settings',
      label: 'Settings',
      icon: <IconSettings size={22} color={theme.text.secondary} />,
      onClick: onOpenSettings,
      needsOnline: true
    },
    {
      key: 'terminal',
      label: 'Terminal',
      icon: <IconTerminal2 size={22} color={theme.text.secondary} />,
      onClick: onOpenTerminal,
      needsOnline: true
    },
    {
      key: 'sql',
      label: 'SQL no banco',
      icon: <IconSql size={22} color={theme.text.secondary} />,
      onClick: onOpenSql,
      needsOnline: true
    },
    {
      key: 'modules',
      label: 'Enviar grade de boxes',
      icon: <IconLayoutGrid size={22} color={theme.text.secondary} />,
      onClick: () => setPending('modules'),
      needsOnline: true
    },
    {
      key: 'reset-app',
      label: 'Reiniciar app',
      icon: <IconRefreshAlert size={22} color={theme.text.secondary} />,
      onClick: () => setPending('reset-app'),
      needsOnline: true
    },
    {
      key: 'reset-android',
      label: 'Reiniciar Android',
      icon: <IconBrandAndroid size={22} color={theme.text.secondary} />,
      onClick: () => setPending('reset-android'),
      needsOnline: true
    }
  ]

  return (
    <>
      <span
        className="block text-center text-sm font-medium"
        style={{ color: theme.text.opacity }}
      >
        Ações no equipamento
      </span>

      <div className="flex flex-wrap justify-center gap-3">
        {tiles.map((tile) => (
          <FunctionalButton
            key={tile.key}
            label={tile.label}
            Icon={tile.icon}
            fn={tile.onClick}
            disabled={!!tile.needsOnline && !online}
          />
        ))}
      </div>

      <ModalContainer
        open={!!pending}
        title={pending ? confirmations[pending].title : ''}
        size="sm"
        onClose={() => setPending(null)}
        onConfirm={handleConfirm}
        confirmText="Confirmar"
      >
        <div className="flex flex-col gap-3">
          <span className="text-sm">
            {pending && confirmations[pending].text}
          </span>

          {pending && confirmations[pending].needsReason && (
            <div className="flex flex-col">
              <Input
                name="reason"
                label="Motivo"
                value={reason}
                onChange={(event) => setReason(event.target.value)}
              />
              <span className="text-xs" style={{ color: theme.text.opacity }}>
                Fica registrado na auditoria.
              </span>
            </div>
          )}
        </div>
      </ModalContainer>
    </>
  )
}

export { ActionTiles }
