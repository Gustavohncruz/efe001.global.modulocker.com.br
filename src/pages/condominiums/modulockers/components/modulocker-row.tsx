import {
  IconBuildingCommunity,
  IconWifi,
  IconWifiOff
} from '@tabler/icons-react'
import { CodeValue, TdItem } from '@/components/common'
import { useLoginStore } from '@/store'
import { useTheme } from '@/theme'
import { formatBoxDistribution, formatConnection } from '../transformers'
import type { ICondoModulockerResponse } from '../../types'

const Divider = () => {
  const { theme } = useTheme()
  return (
    <div className="col-span-12 mt-2.5 mb-0.5">
      <hr style={{ color: theme.border.secondary, opacity: 0.5 }} />
    </div>
  )
}

interface ConnectionBadgeProps {
  online: boolean
}

const ConnectionBadge = ({ online }: ConnectionBadgeProps) => {
  const { theme } = useTheme()
  const color = online ? theme.text.success : theme.text.error
  return (
    <span
      className="inline-flex items-center justify-center gap-1 rounded-md border px-2 py-0.5 text-[0.65rem] font-medium"
      style={{ borderColor: color, color }}
    >
      {online ? <IconWifi size={12} /> : <IconWifiOff size={12} />}
      {formatConnection(online)}
    </span>
  )
}

interface ModulockerRowProps {
  modulocker: ICondoModulockerResponse
  snapshot?: boolean
}

const ModulockerRow = ({ modulocker, snapshot }: ModulockerRowProps) => {
  /**
   * @param mobile classes do layout de celular
   * @param responsive classes com `md:`/`lg:`, descartadas no snapshot
   */
  const { theme } = useTheme()

  const span = (mobile: string, responsive: string) =>
    snapshot ? mobile : `${mobile} ${responsive}`

  const isBackoffice = useLoginStore().currentAccount?.type === 'backoffice'

  const condominiumButton = isBackoffice
    ? {
        path: `/condominiums/condominiums?search=${encodeURIComponent(modulocker.serialNumber)}`,
        icon: <IconBuildingCommunity size={16} color={theme.decoration.main} />,
        position: 'end' as const
      }
    : undefined

  return (
    <div className="grid flex-1 grid-cols-12 items-center gap-2">
      <TdItem
        attribute="Número de Série"
        value={
          <CodeValue valueType="code">
            {modulocker.serialNumber ?? '-'}
          </CodeValue>
        }
        colProps={span('col-span-7', 'md:col-span-10')}
      />
      <TdItem
        attribute="Código"
        value={
          <CodeValue valueType={snapshot ? 'code' : 'password'}>
            {modulocker.settingsCode ?? '-'}
          </CodeValue>
        }
        colProps={span('col-span-5', 'md:col-span-2')}
      />
      <Divider />
      <TdItem
        attribute="Condomínio"
        value={modulocker.mlGroup?.ownerDescription ?? '-'}
        itemButton={condominiumButton}
        colProps={span('col-span-12', 'md:col-span-5 lg:col-span-3')}
      />
      <TdItem
        attribute="Descrição"
        value={modulocker.description || '-'}
        colProps={span('col-span-8', 'md:col-span-5 lg:col-span-3')}
      />
      <TdItem
        attribute="Status"
        value={modulocker.state ? 'Ativo' : 'Inativo'}
        colProps={span('col-span-4', 'md:col-span-2 lg:col-span-1')}
      />
      <TdItem
        attribute="Configuração"
        value={formatBoxDistribution(modulocker.modules)}
        colProps={span('col-span-8', 'md:col-span-10 lg:col-span-3')}
      />
      <TdItem
        attribute="Operação"
        value={modulocker.activated ? 'Ativo' : 'Inativo'}
        colProps={span('col-span-4', 'md:col-span-2 lg:col-span-2')}
      />
      <Divider />
      <div className="col-span-12 flex gap-2">
        <ConnectionBadge online={modulocker.isOnline} />
      </div>
    </div>
  )
}

export { ModulockerRow }
